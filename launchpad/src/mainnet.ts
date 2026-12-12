import { Buffer } from 'buffer'
import { Keypair, PublicKey, SystemProgram } from '@solana/web3.js'
import { addresses, check, CONFIG, createLaunch, data, inspectRoute, MAINNET, MAX_DEBIT, METADATA, PLATFORM, poolStage, TOKEN, validateToken, verifyPool } from './protocol.ts'
import type { Account, TokenDraft } from './protocol.ts'

export async function api<T>(path:string, body?:object):Promise<T> {
  const r = await fetch('/api/'+path,body ? {method:'POST',headers:{'Content-Type':'application/json','X-Relay':'launchpad'},body:JSON.stringify(body)} : {})
  const result = await r.json()
  if (!r.ok) throw new Error(result.error || 'Local service unavailable.')
  return result
}
export async function rpc<T>(method:string,params:unknown[]=[]):Promise<T>{
  return (await api<{result:T}>('rpc',{method,params})).result
}
export type Context<T> = {context:{slot:number};value:T}
type Simulation = {err:unknown;logs:string[]|null;accounts:(Account|null)[]|null;unitsConsumed?:number}
const confirmed = {commitment:'confirmed'}
export async function checkChain(){
  check(await rpc<string>('getGenesisHash') === MAINNET,'RPC network mismatch. Only Solana mainnet is supported.')
}
export async function readRoute() {
  await checkChain()
  const r = await rpc<Context<Account[]>>('getMultipleAccounts',[[CONFIG,PLATFORM].map(String),{encoding:'base64',...confirmed}])
  return {fees:inspectRoute(r.value[0],r.value[1]),slot:r.context.slot}
}

export async function preview(payer:PublicKey, input:TokenDraft) {
  const draft = validateToken(input,payer)
  await checkChain()
  const mintSigner = Keypair.generate()
  const mint = mintSigner.publicKey
  const [state,latest] = await Promise.all([
    rpc<Context<(Account|null)[]>>('getMultipleAccounts',[[CONFIG,PLATFORM,payer,draft.creator,mint].map(String),{encoding:'base64',...confirmed}]),
    rpc<Context<{blockhash:string;lastValidBlockHeight:number}>>('getLatestBlockhash',[confirmed])
  ])
  const [global,platform,source,creatorAccount,existing] = state.value
  const fees = inspectRoute(global,platform)
  check(!existing,'Mint address is in use. Refresh the preview.')
  check(!creatorAccount || (!creatorAccount.executable && creatorAccount.owner === SystemProgram.programId.toBase58() && !creatorAccount.data[0]),'Wallet B must be a regular Solana wallet.')
  check(source && source.owner === SystemProgram.programId.toBase58() && !source.executable && !source.data[0] && source.lamports>0,'Wallet A needs SOL on mainnet to pay for account creation and network fees.')
  const {blockhash,lastValidBlockHeight} = latest.value
  const {tx,pool,creator} = createLaunch(draft,payer,mint,blockhash)
  const message = tx.serializeMessage()
  const wire = tx.serialize({requireAllSignatures:false,verifySignatures:false})
  const a = addresses(mint)
  const [estimate,sim] = await Promise.all([
    rpc<Context<number|null>>('getFeeForMessage',[message.toString('base64'),confirmed]),
    rpc<Context<Simulation>>('simulateTransaction',[wire.toString('base64'),{
      encoding:'base64',sigVerify:false,commitment:'confirmed',minContextSlot:state.context.slot,
      accounts:{encoding:'base64',addresses:[payer,pool,mint,a.base,a.quote,a.metadata].map(String)}
    }])
  ])
  const fee = estimate.value
  check(fee!==null,'Blockhash expired. Review a fresh launch.')
  if (sim.value.err) {
    const reason = sim.value.logs?.find(l=>/insufficient lamports|Error Message:|insufficient funds/i.test(l))
    throw new Error('Mainnet simulation failed. '+(reason || JSON.stringify(sim.value.err)).slice(0,250))
  }
  const accounts = sim.value.accounts
  check(accounts?.length===6 && accounts.every(a=>a!==null),'RPC did not return the simulated accounts. Try a different RPC.')
  verifyPool(accounts[1],mint,creator)
  check(poolStage(accounts[1])==='On curve','Unexpected initial pool status. Refresh the preview.')
  data(accounts[2],TOKEN,82)
  data(accounts[3],TOKEN,165)
  data(accounts[4],TOKEN,165)
  check(accounts[5]?.owner===METADATA.toBase58(),'Metadata creation was not verified.')
  const funding = accounts.slice(1).reduce((n,x)=>n+x!.lamports,0)
  const debit = funding + fee
  check(source.lamports-accounts[0]!.lamports===debit,'The payer balance changed or contains unexpected costs. Refresh the preview.')
  check(Number.isSafeInteger(debit) && debit>0 && debit<=MAX_DEBIT,'Calculated debit is outside the 0.04 SOL application limit.')
  return {
    draft, mint, pool, payer, fees, debit, funding, fee, balance:source.lamports, slot:sim.context.slot, lastValidBlockHeight,
    async prepare(current:PublicKey) {
      check(current.equals(payer),'Wallet changed. Review a new launch.')
      const [height,route] = await Promise.all([rpc<number>('getBlockHeight',[confirmed]),readRoute()])
      check(lastValidBlockHeight-height>=25,'Review expired. Refresh before signing.')
      check(JSON.stringify(route.fees)===JSON.stringify(fees),'LaunchLab fees changed. Refresh the review.')
      const rebuilt = createLaunch(draft,current,mint,blockhash)
      check(message.equals(rebuilt.tx.serializeMessage()),'Transaction changed after review.')
      rebuilt.tx.partialSign(mintSigner)
      check(rebuilt.tx.verifySignatures(false),'Mint signature failed validation.')
      return rebuilt.tx
    }
  }
}
export type Review = Awaited<ReturnType<typeof preview>>
