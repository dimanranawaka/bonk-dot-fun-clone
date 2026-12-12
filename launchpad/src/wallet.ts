import { getWallets } from '@wallet-standard/app'
import type { Wallet, WalletAccount } from '@wallet-standard/base'
import { PublicKey, Transaction } from '@solana/web3.js'
import bs58 from 'bs58'
import { check } from './protocol.ts'

const chain = 'solana:mainnet'
const sendFeature = 'solana:signAndSendTransaction'
const options = {skipPreflight:false,preflightCommitment:'confirmed',maxRetries:3} as const

export interface Session {
  name:string
  key:PublicKey
  active:()=>boolean
  onChange:(fn:()=>void)=>()=>void
  disconnect:()=>Promise<void>
  send:(tx:Transaction)=>Promise<string>
  signBatch?:(txs:Transaction[])=>Promise<Transaction[]>
}
export type Choice = {name:string;connect:()=>Promise<Session>}
type Features = {
  'standard:connect':{connect:()=>Promise<{accounts:WalletAccount[]}>}
  'standard:disconnect'?:{disconnect:()=>Promise<void>}
  'standard:events':{on:(event:'change',fn:()=>void)=>()=>void}
  'solana:signTransaction'?:{
    signTransaction:(...requests:{account:WalletAccount;chain:string;transaction:Uint8Array}[])=>Promise<{signedTransaction:Uint8Array}[]>
  }
  'solana:signAndSendTransaction':{
    signAndSendTransaction:(request:{account:WalletAccount;chain:string;transaction:Uint8Array;options:typeof options})=>Promise<{signature:Uint8Array}[]>
  }
}
function standard(w:Wallet):Choice {
  return {name:w.name,async connect(){
    const f = w.features as unknown as Features
    const { accounts } = await f['standard:connect'].connect()
    const account = accounts.find(a=>a.chains.includes(chain) && a.features.includes(sendFeature))
    check(account, 'Select a mainnet account that supports signing and sending.')
    const key = new PublicKey(account.publicKey)
    check(key.toBase58()===account.address,'Wallet provided an inconsistent address.')
    const active = ()=>w.accounts.some(a=>a.address===account.address && a.chains.includes(chain))
    const signing=f['solana:signTransaction']
    return {name:w.name,key,active,
      signBatch:signing&&account.features.includes('solana:signTransaction')?async txs=>{
        check(active()&&txs.every(t=>t.feePayer?.equals(key)),'Reconnect Wallet A.')
        const signed=await signing.signTransaction(...txs.map(tx=>({account,chain,
          transaction:new Uint8Array(tx.serialize({requireAllSignatures:false,verifySignatures:false}))})))
        return signed.map(item=>Transaction.from(item.signedTransaction))
      }:undefined,
      onChange:fn=>f['standard:events'].on('change',()=>{if(!active()) fn()}),
      disconnect:async()=>{await f['standard:disconnect']?.disconnect()},
      async send(tx){
        check(active() && tx.feePayer?.equals(key),'Reconnect the reviewed payer.')
        const [result] = await f[sendFeature].signAndSendTransaction({
          account,chain,transaction:new Uint8Array(tx.serialize({requireAllSignatures:false})),options
        })
        check(result?.signature?.length===64,'Wallet returned no transaction signature.')
        return bs58.encode(result.signature)
      }
    }
  }}
}

type Provider = {
  isPhantom?:boolean;publicKey?:PublicKey
  signAllTransactions?:(txs:Transaction[])=>Promise<Transaction[]>
  connect:()=>Promise<unknown>; disconnect:()=>Promise<void>
  on?:(event:string,fn:()=>void)=>void; removeListener?:(event:string,fn:()=>void)=>void
  signAndSendTransaction:(tx:Transaction,opts:typeof options)=>Promise<{signature:string}|string>
}
function injected(name:string,p:Provider):Choice {
  return {name,async connect(){
    await p.connect()
    check(p.publicKey, 'Please unlock your wallet and connect an account.')
    const key = new PublicKey(p.publicKey.toString())
    const active = ()=>p.publicKey?.toString()===key.toString()
    return {name,key,active,disconnect:async()=>{await p.disconnect()},
      signBatch:p.signAllTransactions?async txs=>{
        check(active()&&txs.every(t=>t.feePayer?.equals(key)),'Reconnect Wallet A.')
        return p.signAllTransactions!(txs)
      }:undefined,
      onChange(fn){
        p.on?.('accountChanged',fn);p.on?.('disconnect',fn)
        return ()=>{p.removeListener?.('accountChanged',fn);p.removeListener?.('disconnect',fn)}
      },
      async send(tx){
        check(active() && tx.feePayer?.equals(key),'Reconnect the reviewed payer.')
        const result = await p.signAndSendTransaction(tx,options)
        const signature = typeof result==='string' ? result : result?.signature
        check(signature && bs58.decode(signature).length===64,'Wallet did not return a valid signature.')
        return signature
      }
    }
  }}
}

export function available():Choice[] {
  const found = getWallets().get().filter(w=>w.chains.includes(chain) && w.features[sendFeature] &&
    w.features['standard:connect'] && w.features['standard:events']).map(standard)
  const w = window as unknown as {phantom?:{solana?:Provider};solana?:Provider;solflare?:Provider;backpack?:Provider}
  const candidates:[string,Provider|undefined][] = [
    ['Phantom',w.phantom?.solana ?? (w.solana?.isPhantom ? w.solana : undefined)],
    ['Solflare',w.solflare],['Backpack',w.backpack]
  ]
  for(const [name,provider] of candidates) {
    if(provider?.signAndSendTransaction && !found.some(c=>c.name.toLowerCase()===name.toLowerCase()))
      found.push(injected(name,provider))
  }
  return found
}
export function watchWallets(fn:()=>void) {
  const w = getWallets()
  const off = [w.on('register',fn),w.on('unregister',fn)]
  return ()=>off.forEach(remove=>remove())
}
