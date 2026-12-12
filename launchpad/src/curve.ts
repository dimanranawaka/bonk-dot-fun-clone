import {Buffer} from 'buffer'
import {ComputeBudgetProgram,PublicKey,SystemProgram,SYSVAR_RENT_PUBKEY,TransactionInstruction} from '@solana/web3.js'
import {check, data, METADATA, TOKEN, QUOTE, SALE, TARGET, validateToken} from './protocol.ts'
import type {Account,TokenDraft} from './protocol.ts'

export const LOCAL_PROGRAM=new PublicKey('2nMSesGxkMrD3oShKZ3v8uEDEqymM7q4xMdHBxp7oVMC')
export const AMM=new PublicKey('675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8')
export const CFG=new PublicKey('9DCxsMizn3H1hprZ7xWe6LDzeUeZBksYFpBWBtSf1PQX')
export const DEST=new PublicKey('7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5')
export const ATA=new PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL')
const SYS=SystemProgram.programId
export const ID={launch:'99f15de116454a3d',trade:'b2901ad8f1bbce82',settle:'af2ab957908366d4',
  reassign:'d74bf1e7b5db7463',fund_rewards:'7240a370afa71379',graduate:'2debe1b511da4082',Curve:'bfb4f942b44733b6'}
export const STAGES=['Trading','Ready to graduate','Graduated'] as const
const pda=(program:PublicKey,...args:(string|PublicKey)[])=>PublicKey.findProgramAddressSync(
  args.map(x=>typeof x==='string'?Buffer.from(x):x.toBuffer()),program)[0]
export const ata=(owner:PublicKey,mint:PublicKey)=>pda(ATA,owner,TOKEN,mint)
export function curveAddresses(id:PublicKey,mint:PublicKey){
  const cash=pda(id,'cash',mint)
  return {curve:pda(id,'curve',mint),cash,inventory:pda(id,'inventory',mint),metadata:pda(METADATA,'metadata',METADATA,mint),wrapped:ata(cash,QUOTE)}
}
export function marketAccounts(market:PublicKey,cash:PublicKey){
  const derived=(label:string)=>pda(AMM,AMM,market,label)
  const lp=derived('lp_mint_associated_seed')
  return {amm:derived('amm_associated_seed'),authority:pda(AMM,'amm authority'),lp,coin:derived('coin_vault_associated_seed'),
    quote:derived('pc_vault_associated_seed'),target:derived('target_associated_seed'),lpTokens:ata(cash,lp)}
}
const read=(pubkey:PublicKey)=>({pubkey,isWritable:false,isSigner:false})
const write=(pubkey:PublicKey)=>({...read(pubkey),isWritable:true})
const signer=(pubkey:PublicKey)=>({...write(pubkey),isSigner:true})
const u64=(n:bigint)=>{const b=Buffer.alloc(8);b.writeBigUInt64LE(n);return b}
const str=(s:string)=>{const b=Buffer.alloc(4);b.writeUInt32LE(Buffer.byteLength(s));return Buffer.concat([b,Buffer.from(s)])}
const ix=(programId:PublicKey,keys:ReturnType<typeof read>[],tag:string,...args:Buffer[])=>new TransactionInstruction({
  programId,keys,data:Buffer.concat([Buffer.from(tag,'hex'),...args])})
const ensureATA=(payer:PublicKey,owner:PublicKey,mint:PublicKey)=>ix(ATA,
  [signer(payer),write(ata(owner,mint)),read(owner),read(mint),read(SYS),read(TOKEN)],'01')

export function reserve(sold:bigint){
  check(sold>=0n&&sold<=SALE,'Quantity exceeds available curve inventory.')
  const denominator=115n*SALE-85n*sold
  return (30_000_000_000n*85n*sold+denominator-1n)/denominator
}
export function quoteTrade(sold:bigint,buy:boolean,units:bigint,bps:number){
  check(Number.isInteger(bps)&&bps>=0&&bps<=200&&units>0n,'Invalid quantity or fee rate.')
  const next=sold+(buy?units:-units)
  const delta=(reserve(next)-reserve(sold))*(buy?1n:-1n)
  const fee=(delta*BigInt(bps)+9999n)/10000n
  const user=delta+(buy?fee:-fee)
  check(delta>0n&&user>0n,'Quantity is too small.')
  return {next,fee,user,reserve:reserve(next)}
}
export function amount(text:string,decimals:number){
  check(/^\d{1,12}(\.\d+)?$/.test(text),'Use a positive decimal quantity.')
  const [whole,fraction='']=text.split('.')
  check(fraction.length<=decimals,'At most '+decimals+' decimal places are allowed.')
  const raw=BigInt(whole+fraction.padEnd(decimals,'0'))
  check(raw>0n&&raw<=18446744073709551615n,'Amount is out of range.')
  return raw
}
export function decimal(raw:bigint,places=9){
  const s=raw.toString().padStart(places+1,'0')
  return s.slice(0,-places)+(('.'+s.slice(-places)).replace(/\.?0+$/,''))
}
export function decodeCurve(account:Account|null,id:PublicKey,mint:PublicKey){
  const d=data(account,id,229)
  const key=(offset:number)=>new PublicKey(d.subarray(offset,offset+32))
  const c={mint:key(8),deployer:key(40),creator:key(72),beneficiary:key(104),market:key(136),amm:key(168),
    sold:d.readBigUInt64LE(200),reserve:d.readBigUInt64LE(208),pending:d.readBigUInt64LE(216),bps:d.readUInt16LE(224),stage:d[226]}
  check(!account?.executable&&d.subarray(0,8).toString('hex')===ID.Curve&&c.mint.equals(mint)&&c.stage<=2&&c.bps<=200&&
    !c.creator.equals(c.deployer)&&[c.creator,c.beneficiary].every(k=>!k.equals(SYS)&&PublicKey.isOnCurve(k.toBytes()))&&
    c.reserve===(c.stage===2?0n:reserve(c.sold))&&(c.stage===0?c.sold<SALE:c.sold===SALE)&&
    (c.stage===2?marketAccounts(c.market,curveAddresses(id,mint).cash).amm.equals(c.amm):c.amm.equals(SYS)&&c.market.equals(SYS)),
    'Unrecognized independent curve state.')
  return c
}
export type Curve=ReturnType<typeof decodeCurve>
export type Action=
  | {kind:'launch';draft:TokenDraft;bps:number}
  | {kind:'buy'|'sell';units:bigint;limit:bigint}
  | {kind:'settle'}
  | {kind:'reassign';next:PublicKey}
  | {kind:'fund_rewards';lamports:bigint}
  | {kind:'graduate';market:PublicKey;budget:bigint}

export function instructions(id:PublicKey,payer:PublicKey,mint:PublicKey,action:Action,state?:Curve){
  const {curve,cash,inventory,metadata,wrapped}=curveAddresses(id,mint)
  const units=action.kind==='graduate'?750000:action.kind==='launch'?400000:160000
  const list=[ComputeBudgetProgram.setComputeUnitLimit({units}),ComputeBudgetProgram.setComputeUnitPrice({microLamports:10000})]
  if(action.kind==='launch'){
    const d=validateToken(action.draft,payer),creator=new PublicKey(d.creator)
    check(PublicKey.isOnCurve(creator.toBytes())&&!creator.equals(mint)&&!payer.equals(mint),'Use a separate regular creator wallet.')
    check(Number.isInteger(action.bps)&&action.bps>=0&&action.bps<=200,'Fee must be 0–200 basis points.')
    const rate=Buffer.alloc(2);rate.writeUInt16LE(action.bps)
    list.push(ix(id,[signer(payer),read(creator),signer(mint),write(curve),write(cash),write(inventory),write(metadata),
      read(METADATA),read(TOKEN),read(SYS),read(SYSVAR_RENT_PUBKEY)],ID.launch,str(d.name),str(d.symbol),str(d.uri),rate))
    return list
  }
  check(state&&state.mint.equals(mint),'Load this mint before continuing.')
  switch(action.kind){
    case 'buy':case 'sell': {
      check(state.stage===0,'The curve has closed.')
      const buy=action.kind==='buy'
      if(buy)list.push(ensureATA(payer,payer,mint))
      list.push(ix(id,[signer(payer),write(curve),write(cash),write(inventory),write(ata(payer,mint)),read(TOKEN),read(SYS)],
        ID.trade,Buffer.from([buy?1:0]),u64(action.units),u64(action.limit)))
      break
    }
    case 'settle':
      check(state.pending>0n,'No pending rewards.')
      list.push(ix(id,[write(curve),write(cash),write(state.beneficiary),read(SYS)],ID.settle));break
    case 'reassign':
      check(payer.equals(state.deployer),'Only the recorded deployer can reassign rewards.')
      check(PublicKey.isOnCurve(action.next.toBytes())&&!state.beneficiary.equals(action.next),'Choose a different regular wallet.')
      list.push(ix(id,[{...read(payer),isSigner:true},write(curve),write(cash),write(state.beneficiary),read(action.next),read(SYS)],ID.reassign));break
    case 'fund_rewards':
      list.push(ix(id,[signer(payer),write(curve),write(cash),read(SYS)],ID.fund_rewards,u64(action.lamports),state.beneficiary.toBuffer()));break
    case 'graduate': {
      check(state.stage===1&&state.reserve===TARGET,'The curve has not reached 85 SOL.')
      check(action.budget>0n&&action.budget<=500_000_000n,'Pool creation budget exceeds the cap.')
      const r=marketAccounts(action.market,cash)
      list.push(ensureATA(payer,cash,QUOTE))
      list.push(ix(id,[signer(payer),write(curve),write(cash),write(inventory),write(wrapped),read(mint),read(QUOTE),
        read(AMM),read(action.market),write(r.amm),read(r.authority),write(r.lp),write(r.coin),write(r.quote),write(r.target),
        read(CFG),write(DEST),write(r.lpTokens),read(TOKEN),read(ATA),read(SYS),read(SYSVAR_RENT_PUBKEY)],
        ID.graduate,u64(action.budget)));break
    }
  }
  return list
}
