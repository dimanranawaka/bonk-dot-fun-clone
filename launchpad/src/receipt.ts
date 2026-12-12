import { Buffer } from 'buffer'
import { PublicKey } from '@solana/web3.js'
import bs58 from 'bs58'
import { addresses, check, CONFIG, INIT_V2, PLATFORM, poolStage, PROGRAM, verifyPool } from './protocol.ts'
import type { Account } from './protocol.ts'
import { checkChain,rpc } from './mainnet.ts'
import type { Context } from './mainnet.ts'

export type Receipt = {
  payer:string; creator:string; mint:string; signature?:string; symbol:string; lastValidBlockHeight:number
}
export type Verification = {state:'waiting'|'failed'|'expired'|'verified';detail:string;signature?:string;slot?:number;stage?:string;poolSlot?:number}
type Parsed = {slot:number;meta:{err:unknown};transaction:{signatures:string[];message:{
  accountKeys:{pubkey:string;signer:boolean;writable:boolean}[];
  instructions:{programId:string;accounts?:string[];data?:string}[]
}}}
export function matchReceipt(v:Parsed,receipt:Receipt,account:Account|null) {
  const mint = new PublicKey(receipt.mint), creator = new PublicKey(receipt.creator)
  const pool = addresses(mint).pool.toBase58()
  const {accountKeys:keys,instructions} = v.transaction.message
  const b = keys.find(k=>k.pubkey===receipt.creator)
  check(v.meta && !v.meta.err && v.transaction.signatures[0]===receipt.signature,'Finalized transaction did not match this receipt.')
  check(keys[0].pubkey===receipt.payer && keys[0].signer && keys.some(k=>k.pubkey===receipt.mint && k.signer)
    && b && !b.signer && !b.writable, 'Finalized wallet roles differ from the launch.')
  const init = instructions.find(i=>i.programId===PROGRAM.toBase58())
  check(init?.data && Buffer.from(bs58.decode(init.data)).subarray(0,8).equals(INIT_V2)
    && init.accounts?.[0]===receipt.payer && init.accounts[1]===receipt.creator
    && init.accounts[2]===CONFIG.toBase58() && init.accounts[3]===PLATFORM.toBase58() && init.accounts[5]===pool
    && init.accounts[6]===receipt.mint, 'LaunchLab initialization could not be verified.')
  verifyPool(account,mint,creator)
  return v.slot
}

export async function verifyLaunch(receipt:Receipt):Promise<Verification>{
  await checkChain()
  let signature = receipt.signature
  if (!signature) {
    const rows = await rpc<{signature:string}[]>('getSignaturesForAddress',[receipt.mint,{limit:1000,commitment:'confirmed'}])
    if(rows.length===1000) return {state:'waiting',detail:'This mint has a long history. Check the original transaction in Solscan before retrying.'}
    signature = rows.at(-1)?.signature
  }
  if (signature) {
    const status = (await rpc<Context<({err:unknown;confirmationStatus:string}|null)[]>>('getSignatureStatuses',[[signature],{searchTransactionHistory:true}])).value[0]
    if (status?.err) return {state:'failed',signature,detail:'Transaction failed on-chain. A network fee may have been charged.'}
    if (status?.confirmationStatus==='finalized') {
      const pool = addresses(new PublicKey(receipt.mint)).pool
      const [v,a] = await Promise.all([
        rpc<Parsed|null>('getTransaction',[signature,{encoding:'jsonParsed',commitment:'finalized',maxSupportedTransactionVersion:0}]),
        rpc<Context<Account|null>>('getAccountInfo',[pool.toBase58(),{commitment:'finalized',encoding:'base64'}])
      ])
      if (v && a.value) return {state:'verified',detail:'Finalized on Solana. The payer, mint and recorded creator match.',
        signature,slot:matchReceipt(v,{...receipt,signature},a.value),stage:poolStage(a.value),poolSlot:a.context.slot}
    }
    if (status) return {state:'waiting',signature,detail:'Transaction found. Waiting for mainnet finality.'}
  }
  const height = await rpc<number>('getBlockHeight',[{commitment:'finalized'}])
  if(height > receipt.lastValidBlockHeight+20) return {state:'expired',signature,detail:'The blockhash expired without a verified result. Check the mint in Solscan before trying again.'}
  return {state:'waiting',signature,detail:'Checking mainnet for this mint. Do not submit another launch.'}
}
