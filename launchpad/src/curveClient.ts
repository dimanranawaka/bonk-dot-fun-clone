import {Buffer} from 'buffer'
import {Keypair, PublicKey, Transaction} from '@solana/web3.js'
import {api,checkChain,rpc} from './mainnet.ts'
import type {Context} from './mainnet.ts'
import {check} from './protocol.ts'
import type {Account} from './protocol.ts'
import {curveAddresses,decodeCurve,instructions,LOCAL_PROGRAM,marketAccounts,quoteTrade} from './curve.ts'
import type {Action,Curve} from './curve.ts'
import type {Session} from './wallet.ts'

type Config={mode:'local'|'setup'}|{mode:'unavailable';reason:string}|{mode:'mainnet';id:string;sha:string;bytes:number;authority?:string}
export type Environment={id:PublicKey;local:true}|{id:PublicKey;local:false;sha:string;bytes:number;authority?:string}
const loader='BPFLoaderUpgradeab1e11111111111111111111111'
const getAccount=async(key:PublicKey)=>(await rpc<Context<Account|null>>('getAccountInfo',[
  key.toBase58(),{commitment:'finalized',encoding:'base64'}])).value

export async function verifyProgram(env:Environment){
  if(env.local)return
  await checkChain()
  check(!env.id.equals(LOCAL_PROGRAM),'The local identifier cannot authorize a mainnet transaction.')
  const program=await getAccount(env.id)
  check(program?.executable&&program.owner===loader&&program.data[1]==='base64','The expected mainnet program is not deployed.')
  const info=Buffer.from(program.data[0],'base64')
  check(info.length===36 && info.readUInt32LE()===2,'Unsupported program loader layout.')
  const address=new PublicKey(info.subarray(4,36))
  const [expected]=PublicKey.findProgramAddressSync([env.id.toBuffer()],new PublicKey(loader))
  check(address.equals(expected),'Unexpected program data address.')
  const code=await getAccount(address)
  check(code&&!code.executable&&code.owner===loader&&code.data[1]==='base64','Program data is unavailable.')
  const bytes=Buffer.from(code.data[0],'base64')
  check(Number.isSafeInteger(env.bytes)&&env.bytes>0&&bytes.length>=45+env.bytes && bytes.readUInt32LE()===3 &&
    (bytes[12]===0||bytes[12]===1)&&bytes.subarray(45+env.bytes).every(b=>b===0),
    'Unexpected program byte length.')
  const digest=await crypto.subtle.digest('SHA-256',new Uint8Array(bytes.subarray(45,45+env.bytes)))
  check(Buffer.from(digest).toString('hex')===env.sha,'Deployed code differs from the approved program hash.')
  if(env.authority)check(bytes[12]===1&&new PublicKey(bytes.subarray(13,45)).toBase58()===env.authority,
    'Upgrade authority changed. Review the mainnet configuration.')
}
export async function environment(preview=false):Promise<Environment|'setup'>{
  const config=await api<Config>(preview?'preview-config':'curve-config')
  if(config.mode==='unavailable')throw Error(config.reason)
  if(config.mode==='setup')return 'setup'
  if(config.mode==='local'){
    check(preview,'Open the local VM explicitly.')
    return {id:LOCAL_PROGRAM,local:true}
  }
  check(!preview&&config.mode==='mainnet','The local VM is unavailable.')
  const env={local:false as const,id:new PublicKey(config.id),sha:config.sha,bytes:config.bytes,authority:config.authority}
  await verifyProgram(env)
  return env
}
export function sampleAddress(){
  for(;;){
    const raw=crypto.getRandomValues(new Uint8Array(32))
    if(PublicKey.isOnCurve(raw))return new PublicKey(raw)
  }
}
export async function loadCurve(env:Environment,mint:PublicKey){
  const curve=env.local?(await api<{curve:Account|null}>('local-curve',{op:'read',mint:String(mint)})).curve:
    await getAccount(curveAddresses(env.id,mint).curve)
  check(curve,'No independent curve found for this mint in the selected environment.')
  return decodeCurve(curve,env.id,mint)
}

function verifyOutcome(next:Curve,payer:PublicKey,action:Action,env:Environment,old?:Curve){
  if(action.kind==='launch'){
    check(next.creator.toBase58()===action.draft.creator.trim() && next.beneficiary.equals(next.creator) &&
      next.deployer.equals(payer)&&next.bps===action.bps&&next.sold===0n&&next.pending===0n,'Initial wallet roles or fees did not match.')
    return
  }
  check(old && old.creator.equals(next.creator)&&old.deployer.equals(next.deployer)&&old.bps===next.bps,
    'Historical creator or authority changed.')
  const recipient=action.kind==='reassign'?action.next:old.beneficiary
  check(next.beneficiary.equals(recipient),'Unexpected payout recipient.')
  if(action.kind==='buy'||action.kind==='sell'){
    const q=quoteTrade(old.sold,action.kind==='buy',action.units,old.bps)
    check(next.sold===q.next&&next.reserve===q.reserve&&next.pending===old.pending+q.fee,'Price changed. Reload the curve.')
  }else{
    const pending=action.kind==='fund_rewards'?old.pending+action.lamports:action.kind==='graduate'?old.pending:0n
    check(next.pending===pending&&next.sold===old.sold,'Pending rewards or supply changed. Reload the curve.')
    if(action.kind==='graduate'){
      const cash=curveAddresses(env.id,next.mint).cash
      check(next.stage===2 && next.amm.equals(marketAccounts(action.market,cash).amm),'Wrong migration pool.')
    }else check(old.stage===next.stage&&old.amm.equals(next.amm),'The pool migrated. Refresh before reviewing again.')
  }
}
export async function prepareAction(env:Environment,payer:PublicKey,action:Action,old?:Curve){
  await verifyProgram(env)
  const signer=action.kind==='launch'&&!env.local?Keypair.generate():null
  const mint=action.kind==='launch'?(signer?.publicKey??sampleAddress()):old!.mint
  const {curve}=curveAddresses(env.id,mint)
  const latest=env.local?{blockhash:String(sampleAddress()),lastValidBlockHeight:0}:
    (await rpc<Context<{blockhash:string;lastValidBlockHeight:number}>>('getLatestBlockhash',[{commitment:'confirmed'}])).value
  const build=()=>new Transaction({feePayer:payer,recentBlockhash:latest.blockhash})
    .add(...instructions(env.id,payer,mint,action,old))
  const tx=build()
  const message=tx.serializeMessage()
  const wire=tx.serialize({requireAllSignatures:false,verifySignatures:false}).toString('base64')
  let next:Curve, debit:number, units:number, ticket:string|undefined
  if(env.local){
    const result=await api<{curve:Account;debit:number;units:number;ticket:string}>('local-curve',
      {op:'simulate',mint:String(mint),wire})
    next=decodeCurve(result.curve,env.id,mint)
    debit=result.debit;units=result.units;ticket=result.ticket
  }else{
    const source=await getAccount(payer)
    check(source,'The operator needs SOL for fees.')
    const result=(await rpc<Context<{err:unknown;accounts:(Account|null)[];unitsConsumed:number;logs:string[]}>>(
      'simulateTransaction',[wire,{commitment:'confirmed',encoding:'base64',sigVerify:false,
        accounts:{addresses:[String(payer),String(curve)],encoding:'base64'}}])).value
    check(!result.err,'Simulation failed. '+(result.logs?.find(l=>l.includes('Error Message:'))?.slice(-150)||'Reload the curve and check your balance.'))
    check(result.accounts?.[0]&&result.accounts[1],'Mainnet preview did not return account state.')
    next=decodeCurve(result.accounts[1],env.id,mint)
    debit=source.lamports-result.accounts[0].lamports; units=result.unitsConsumed
  }
  verifyOutcome(next,payer,action,env,old)
  const limit=action.kind==='launch'?60_000_000n:action.kind==='graduate'?action.budget+5_000_000n:
    action.kind==='fund_rewards'?action.lamports+1_000_000n:action.kind==='buy'?action.limit+5_000_000n:1_000_000n
  check(Number.isSafeInteger(debit)&&BigInt(debit)<=limit,'Estimated expense exceeds the action limit. Refresh and review again.')
  return {mint,payer,action,old,next,debit,units,local:env.local,
    async apply(wallet:Session|null){
      if(env.local){
        check(ticket,'Review the VM message again.')
        const result=await api<{local:boolean}>('local-curve',{op:'apply',ticket})
        check(result.local,'Local state update failed.')
        return undefined
      }
      check(wallet&&wallet.active()&&wallet.key.equals(payer),'Reconnect the reviewed payer.')
      await verifyProgram(env)
      const height=await rpc<number>('getBlockHeight',[{commitment:'confirmed'}])
      check(latest.lastValidBlockHeight-height>=25,'Preview expired. Review the action again.')
      const rebuilt=build()
      check(rebuilt.serializeMessage().equals(message),'The message changed after review.')
      if(signer){rebuilt.partialSign(signer);check(rebuilt.verifySignatures(false),'Mint signature could not be verified.')}
      check(wallet.active(),'Wallet changed. Connect again.')
      return await wallet.send(rebuilt)
    },
    async finalized(signature:string){
      check(!env.local,'Local previews have no transaction signature.')
      for(let attempt=0;attempt<24;attempt++){
        const result=await rpc<{meta:{err:unknown};transaction:[string,string]}|null>('getTransaction',
          [signature,{encoding:'base64',commitment:'finalized',maxSupportedTransactionVersion:0}])
        if(result){
          check(result.meta&&!result.meta.err,'The transaction failed on-chain. A network fee may have been charged.')
          const landed=Transaction.from(Buffer.from(result.transaction[0],'base64'))
          check(landed.serializeMessage().equals(message)&&landed.verifySignatures(),'The finalized transaction differs from the preview.')
          return
        }
        await new Promise(resolve=>setTimeout(resolve,2500))
      }
      throw Error('Still waiting for finality. Check the transaction and mint before retrying.')
    }
  }
}
export type ActionReview=Awaited<ReturnType<typeof prepareAction>>
