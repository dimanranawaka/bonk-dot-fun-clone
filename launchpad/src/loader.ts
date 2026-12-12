import {Buffer} from 'buffer'
import {PublicKey,SystemProgram,SYSVAR_CLOCK_PUBKEY,SYSVAR_RENT_PUBKEY,Transaction,TransactionInstruction} from '@solana/web3.js'
import {check} from './protocol.ts'
import type {Account} from './protocol.ts'
import {LOCAL_PROGRAM} from './curve.ts'

export const LOADER=new PublicKey('BPFLoaderUpgradeab1e11111111111111111111111')
export const CHUNK=980
export const BATCH=16
export const FEE=5000
export const CAP=800_000_000
const read=(pubkey:PublicKey)=>({pubkey,isSigner:false,isWritable:false})
const write=(key:PublicKey)=>({...read(key),isWritable:true})
const u32=(n:number)=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
const u64=(n:number)=>{const b=Buffer.alloc(8);b.writeBigUInt64LE(BigInt(n));return b}
const ix=(keys:TransactionInstruction['keys'],tag:number,...rest:Buffer[])=>new TransactionInstruction({
  programId:LOADER,keys,data:Buffer.concat([u32(tag),...rest])})
export type Release={id:string;sha:string;bytes:number;code:string}
export type Rent={program:number;data:number;buffer:number}
export async function releasePlan(payer:PublicKey,release:Release){
  const id=await PublicKey.createWithSeed(payer,'relay-curve-v1',LOADER)
  check(String(id)===release.id&&!id.equals(LOCAL_PROGRAM),'Release does not belong to this wallet.')
  const code=Buffer.from(release.code,'base64')
  check(code.length===release.bytes&&code.length<=600000&&code.subarray(0,4).toString('hex')==='7f454c46','Invalid compiled program.')
  const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new Uint8Array(code))).toString('hex')
  check(hash===release.sha,'Release digest differs from the compiled file.')
  const bufferSeed='relay-'+hash.slice(0,26)
  const buffer=await PublicKey.createWithSeed(payer,bufferSeed,LOADER)
  const [data]=PublicKey.findProgramAddressSync([id.toBuffer()],LOADER)
  const authority={...read(payer),isSigner:true}
  const tx=(blockhash:string)=>new Transaction({feePayer:payer,recentBlockhash:blockhash})
  const create=(key:PublicKey,seed:string,space:number,lamports:number)=>SystemProgram.createAccountWithSeed({
    fromPubkey:payer,basePubkey:payer,seed,newAccountPubkey:key,space,lamports,programId:LOADER})
  const offsets=Array.from({length:Math.ceil(code.length/CHUNK)},(_,i)=>i*CHUNK)
  const slice=(offset:number)=>code.subarray(offset,offset+CHUNK)
  function remaining(account:Account|null){
    if(!account)return offsets
    const raw=Buffer.from(account.data[0],'base64')
    check(account.owner===String(LOADER)&&!account.executable&&account.data[1]==='base64'&&raw.length===code.length+37&&
      raw.readUInt32LE()===1&&raw[4]===1&&raw.subarray(5,37).equals(payer.toBuffer()),'Unexpected deployment buffer or authority.')
    return offsets.filter(o=>!slice(o).equals(raw.subarray(o+37,o+37+slice(o).length)))
  }
  return {payer,id,data,buffer,offsets,remaining,release,
    start:(hash:string,rent:Rent)=>tx(hash).add(create(buffer,bufferSeed,37+code.length,rent.buffer),ix([write(buffer),read(payer)],0)),
    upload(hash:string,offset:number){
      check(offsets.includes(offset),'Invalid write position.')
      const bytes=slice(offset)
      return tx(hash).add(ix([write(buffer),authority],1,u32(offset),u64(bytes.length),bytes))
    },
    finish:(hash:string,rent:Rent)=>tx(hash).add(create(id,'relay-curve-v1',36,rent.program),ix([
      {...authority,isWritable:true},write(data),write(id),write(buffer),read(SYSVAR_RENT_PUBKEY),read(SYSVAR_CLOCK_PUBKEY),
      read(SystemProgram.programId),authority],2,u64(code.length))),
    recover:(hash:string)=>tx(hash).add(ix([write(buffer),write(payer),authority],5))
  }
}
export type Plan=Awaited<ReturnType<typeof releasePlan>>
export type Step='start'|'upload'|'finish'|'recover'
export type Approval={step:Step;offsets:number[];hash:string;rent:Rent;expires:number;ticket:string;fee:number}
export type DeploymentState={step:Step|'live'|'finalizing';slot:number;balance:number;rent:Rent;held:number;
  missing:number;feesReserved:number;estimated:number;remaining:number;waiting:boolean;funded:boolean}
export function messages(plan:Plan,review:Approval){
  const {step,hash,rent,offsets}=review
  if(step==='start')return [plan.start(hash,rent)]
  if(step==='finish')return [plan.finish(hash,rent)]
  if(step==='recover')return [plan.recover(hash)]
  check(step==='upload'&&offsets.length>0&&offsets.length<=BATCH,'Unexpected deployment batch.')
  return offsets.map(o=>plan.upload(hash,o))
}
