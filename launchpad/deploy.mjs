import {PublicKey, Transaction} from '@solana/web3.js'
import {createHash,randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises'
import {existsSync,readFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import bs58 from 'bs58'
import {MAINNET} from './src/protocol.ts'
import {CAP,CHUNK,FEE,BATCH,LOADER,releasePlan,messages} from './src/loader.ts'
import {buildRelease} from './release.mjs'

const dir=fileURLToPath(new URL('../independent/target/relay-mainnet/',import.meta.url))
const active=join(dir,'active.json')
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const commitment={commitment:'confirmed'}
const finalized={commitment:'finalized'}
export function activated(){
  if(!existsSync(active))return null
  try{
    const {id,bytes,sha,authority}=JSON.parse(readFileSync(active,'utf8'))
    check(Number.isInteger(bytes)&&bytes>0&&/^[0-9a-f]{64}$/.test(sha),'Invalid manifest')
    return {mode:'mainnet',id:String(new PublicKey(id)),bytes,sha,authority:String(new PublicKey(authority))}
  }catch{return {mode:'unavailable',reason:'Could not verify the saved mainnet release settings.'}}
}
async function save(path,record){
  await mkdir(dir,{recursive:true})
  const temp=path+'.'+randomUUID()
  await writeFile(temp,JSON.stringify(record),{flag:'wx'})
  await rename(temp,path)
}
export async function quote(rpc,bytes){
  check(await rpc('getGenesisHash',[])===MAINNET,'RPC is not Solana mainnet.')
  const rent=async size=>rpc('getMinimumBalanceForRentExemption',[size,finalized])
  const [program,data,buffer]=await Promise.all([rent(36),rent(bytes+45),rent(bytes+37)])
  check([program,data,buffer].every(n=>Number.isSafeInteger(n)&&n>0)&&buffer<=data,'Invalid rent estimate.')
  const count=Math.ceil(bytes/CHUNK)+2
  return {rent:{program,data,buffer},bytes,count,estimated:program+data+FEE*count}
}
export function verifyDeployment(plan,program,data){
  const ok=program?.owner===String(LOADER)&&program?.executable&&data?.owner===String(LOADER)&&!data?.executable
  check(ok,'The program address is occupied by an unexpected account.')
  const p=Buffer.from(program.data[0],'base64'),d=Buffer.from(data.data[0],'base64')
  check(p.length===36&&p.readUInt32LE()===2&&p.subarray(4).equals(plan.data.toBuffer())&&
    d.length===45+plan.release.bytes&&d.readUInt32LE()===3&&d[12]===1&&d.subarray(13,45).equals(plan.payer.toBuffer())&&
    createHash('sha256').update(d.subarray(45)).digest('hex')===plan.release.sha,
    'The deployed code or upgrade authority differs from this release.')
}
export function checkedWires(plan,approval,wires){
  const expected=messages(plan,approval)
  check(Array.isArray(wires)&&wires.length===expected.length,'Incomplete wallet approval.')
  return wires.map((wire,i)=>{
    check(typeof wire==='string'&&wire.length<=1644,'Invalid signed packet.')
    const raw=Buffer.from(wire,'base64'),tx=Transaction.from(raw)
    check(tx.serializeMessage().equals(expected[i].serializeMessage())&&tx.signatures.length===1&&
      tx.verifySignatures()&&raw.equals(tx.serialize()),'Wallet signature or reviewed instructions changed.')
    return {wire,signature:bs58.encode(tx.signature)}
  })
}

// Reserve fees before transmission. Failed or interrupted attempts stay charged against the cap.
export function budget(rent,fees,held,missing,funded){
  check(Number.isSafeInteger(fees)&&fees>=0,'Invalid fee history.')
  const remainingFees=(missing+1+(funded?0:1))*FEE
  const total=rent.program+rent.data+fees+remainingFees
  return {estimated:total,remaining:Math.max(0,rent.program+rent.data-held)+remainingFees}
}

export function deploymentService(rpc){
  let plan,approval,ledger,ledgerPath,rent,busy=false
  const query=async(keys,level)=>rpc('getMultipleAccounts',[keys.map(String),{...level,encoding:'base64'}])
  async function status(){
    const {id,buffer,data,payer,release}=plan
    const {context,value}=await query([id,data,buffer,payer],commitment)
    const [program,stored,buf,wallet]=value
    const balance=wallet?.lamports||0
    check(!wallet||(wallet.owner===String(PublicKey.default)&&!wallet.executable&&wallet.data[0]===''),'Use a regular SOL payer.')
    let step,waiting=false,offsets=[]
    if(program||stored){
      verifyDeployment(plan,program,stored)
      const final=await query([id,data],finalized)
      if(final.value[0]){
        verifyDeployment(plan,...final.value)
        await save(active,{id:String(id),sha:release.sha,bytes:release.bytes,authority:String(payer),slot:final.context.slot})
        step='live'
      }else step='finalizing'
    }else{
      offsets=plan.remaining(buf)
      step=!buf?'start':offsets.length?'upload':'finish'
      if(ledger.pending?.length){
        const result=await rpc('getSignatureStatuses',[ledger.pending])
        const done=result.value.every(s=>s&&['confirmed','finalized'].includes(s.confirmationStatus))
        if(!done&&await rpc('getBlockHeight',[commitment])<=ledger.expires)waiting=true
        else{
          ledger.pending=[]
          await save(ledgerPath,ledger)
          if(done)return status()
        }
      }
    }
    const held=buf?.lamports||0
    return {step,offsets,slot:context.slot,balance,rent,held,missing:offsets.length,waiting,funded:!!buf,
      feesReserved:ledger.fees,...budget(rent,ledger.fees,held,offsets.length,!!buf)}
  }
  async function prepare(input){
    approval=undefined
    const state=await status()
    const step=input.recover?'recover':state.step
    check(!state.waiting&&['start','upload','finish','recover'].includes(step),'Wait for the prior request to confirm.')
    check(step!=='recover'||(state.funded&&['upload','finish'].includes(state.step)),'No temporary balance to recover.')
    const count=Number(input.count)
    check(Number.isInteger(count)&&count>=1&&count<=BATCH,'Invalid batch size.')
    const refreshed=await quote(rpc,plan.release.bytes)
    check(JSON.stringify(rent)===JSON.stringify(refreshed.rent),'Rent changed. Build a fresh estimate.')
    if(step!=='recover'){
      check(state.estimated+FEE<=CAP,'Deployment exceeds the 0.80 SOL cap including a recovery fee.')
      check(state.balance>=state.remaining+FEE,'Wallet A has insufficient SOL for this deployment.')
    }else check(ledger.fees+FEE<=CAP&&state.balance>=FEE,'Insufficient recovery fee.')
    const {blockhash:hash,lastValidBlockHeight:expires}=(await rpc('getLatestBlockhash',[commitment])).value
    const offsets=step==='upload'?state.offsets.slice(0,count):[]
    const review={step,offsets,hash,rent,expires,ticket:randomUUID(),fee:FEE*Math.max(1,offsets.length)}
    const [first]=messages(plan,review)
    const fee=(await rpc('getFeeForMessage',[first.serializeMessage().toString('base64'),commitment])).value
    check(fee===FEE,'Unexpected network fee. No approval was requested.')
    const wire=first.serialize({requireAllSignatures:false,verifySignatures:false}).toString('base64')
    const sim=(await rpc('simulateTransaction',[wire,{...commitment,sigVerify:false,encoding:'base64'}])).value
    check(sim.err===null,'Mainnet simulation rejected this step. Refresh and check your balance.')
    approval=review
    return review
  }
  async function submit(input){
    const review=approval
    check(review&&review.ticket===input.ticket,'Expired deployment approval. Review again.')
    const packets=checkedWires(plan,review,input.wires)
    approval=undefined
    const current=await quote(rpc,plan.release.bytes)
    check(JSON.stringify(current.rent)===JSON.stringify(review.rent),'Rent changed. Refresh the release.')
    check(review.expires-await rpc('getBlockHeight',[commitment])>30,'Review expired. No packets were sent.')
    // This public binary lets a restart resume the exact same release even after a source change.
    await save(join(dir,plan.release.id+'.release.json'),plan.release)
    ledger={fees:ledger.fees+review.fee,expires:review.expires,pending:packets.map(p=>p.signature)}
    ledger.sha=plan.release.sha
    await save(ledgerPath,ledger)
    for(const [i,packet] of packets.entries()){
      if(i)await wait(360)
      const sig=await rpc('sendTransaction',[packet.wire,{encoding:'base64',skipPreflight:false,preflightCommitment:'confirmed',maxRetries:2}])
      check(sig===packet.signature,'RPC returned an unexpected signature. Verify the buffer before retrying.')
    }
    return {signatures:ledger.pending}
  }
  return async input=>{
    check(!busy,'Another deployment operation is in progress.')
    busy=true
    try{
      if(input.op==='estimate')return await quote(rpc,307368)
      if(input.op==='build'){
        check(!activated(),'A release is already registered. Reload Relay.')
        approval=undefined
        check(typeof input.payer==='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(input.payer),'Invalid public address.')
        const key=new PublicKey(input.payer)
        check(PublicKey.isOnCurve(key.toBytes())&&!key.equals(PublicKey.default),'Invalid public address.')
        const id=await PublicKey.createWithSeed(key,'relay-curve-v1',LOADER)
        const path=join(dir,id+'.json')
        const cached=join(dir,id+'.release.json')
        const history=existsSync(path)?JSON.parse(await readFile(path,'utf8')):{fees:0}
        const release=history.sha&&existsSync(cached)?JSON.parse(await readFile(cached,'utf8')):await buildRelease(input.payer)
        const next=await releasePlan(key,release)
        const terms=await quote(rpc,release.bytes)
        check(!history.sha||history.sha===release.sha,'Another build is already associated with this program address.')
        plan=next;rent=terms.rent;ledgerPath=path;ledger={...history,sha:release.sha}
        return {release,state:await status()}
      }
      check(plan&&input.id===String(plan.id),'Rebuild with the same Wallet A to resume.')
      if(input.op==='state')return await status()
      check(!activated(),'Deployment already completed. Reload Relay.')
      if(input.op==='review')return await prepare(input)
      if(input.op==='submit')return await submit(input)
      throw Error('Unknown deployment operation.')
    }finally{busy=false}
  }
}
