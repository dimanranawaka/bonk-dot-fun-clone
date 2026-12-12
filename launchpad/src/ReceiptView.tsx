import { useEffect, useState } from 'react'
import { ArrowUpRight, CheckCircle2, RefreshCw } from 'lucide-react'
import { verifyLaunch } from './receipt.ts'
import type { Receipt, Verification } from './receipt.ts'
import { Address, Modal, Notice, Pair, errorText, short } from './shared.tsx'
import { PLATFORM } from './protocol.ts'
import { api } from './mainnet.ts'

export const historyKey = 'relay.mainnet.launches.v1'
export function receipts():Receipt[] {
  try {
    const rows = JSON.parse(localStorage.getItem(historyKey)||'[]')
    return Array.isArray(rows)?rows.filter(r=>r && typeof r.symbol==='string' &&
      [r.mint,r.payer,r.creator].every(k=>typeof k==='string' && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(k)) &&
      (!r.signature || /^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(r.signature))):[]
  } catch {return []}
}
export function remember(r:Receipt){
  const list=[r,...receipts().filter(x=>x.mint!==r.mint)].slice(0,30)
  localStorage.setItem(historyKey,JSON.stringify(list))
}
export function forget(mint:string){
  localStorage.setItem(historyKey,JSON.stringify(receipts().filter(x=>x.mint!==mint)))
}

type Listing = {mint:string;dev:string;source:string;program:string|null;platform:string|null;observedAt:string}
export function ListingCheck({item}:{item:Pick<Receipt,'mint'|'payer'|'creator'>}){
  const [listing,setListing]=useState<Listing|null>(null)
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState('')
  async function lookup(){
    if(loading)return
    setLoading(true);setError('');setListing(null)
    try{
      const fields=await api<Listing>('listing',{mint:item.mint})
      if(fields.mint!==item.mint)throw Error('The provider returned a different mint.')
      setListing(fields)
    }catch(e){setError(errorText(e))}
    finally{setLoading(false)}
  }
  return <>
    <button type="button" className="secondary" disabled={loading} onClick={lookup}>
      <RefreshCw className={loading?'spin':''}/>{loading?'Checking listing…':listing?'Refresh Pump.fun':'Check Pump.fun'}
    </button>
    <Notice message={error}/>
    {listing?<div className="route-summary" aria-live="polite">
      <Pair label="Pump.fun DEV">{listing.dev===item.creator?'Wallet B · Creator':listing.dev===item.payer?'Wallet A · Payer':'Other address'}</Pair>
      <Address label="Profile address" value={listing.dev}/>
      <Pair label="Source">{listing.source}</Pair>
      <Pair label="Program">{listing.program||'Unavailable'}</Pair>
      <Pair label="Platform">{listing.platform||'Unavailable'}</Pair>
      <p className="bottom-note">Observed {new Date(listing.observedAt).toLocaleString()}</p>
    </div>:<p className="hint">Look up the public mint on Pump.fun to compare its DEV label with the two wallets. No signature required.</p>}
  </>
}

export function ReceiptView({item,close}:{item:Receipt;close:()=>void}) {
  const [attempt,setAttempt]=useState(0)
  const [result,setResult]=useState<Verification>({state:'waiting',detail:'Checking Solana mainnet…'})
  const [busy,setBusy]=useState(true)
  useEffect(()=>{
    let cancel=false, timer:number|undefined
    let current=item
    async function poll(n:number){
      try {
        const v = await verifyLaunch(current)
        if(cancel)return
        if(v.signature && !current.signature){
          current={...item,signature:v.signature}
          try{remember(current)}catch{ /* Keep the receipt visible even if storage is unavailable. */ }
        }
        setResult(v)
        if(v.state==='waiting' && n<30) {timer=window.setTimeout(()=>poll(n+1),4000);return}
      } catch(err) {
        if(cancel)return
        setResult({state:'waiting',detail:errorText(err)+' Check the mint before retrying.',signature:current.signature})
      }
      setBusy(false)
    }
    setBusy(true);void poll(0)
    return ()=>{cancel=true;clearTimeout(timer)}
  },[item,attempt])
  const sig=result.signature||item.signature
  return <Modal title={result.state==='verified'?'Launch verified':'Launch receipt'} close={close}>
    <p className={'status '+result.state}>{result.state==='verified'?<CheckCircle2 size={19}/>:null}{result.detail}</p>
    <p className="sub">${item.symbol} · Solana mainnet {result.slot?'· Slot '+result.slot:''}</p>
    <Address label="Token mint" value={item.mint}/>
    <Address label="Wallet A · Payer" value={item.payer}/>
    <Address label="Wallet B · LaunchLab creator" value={item.creator}/>
    {result.state==='verified'&&<div className="route-summary">
      <Pair label="Instruction">initialize_v2</Pair>
      <Pair label="Platform">letsbonk.fun · {short(PLATFORM.toBase58())}</Pair>
      <Pair label="Wallet B signed">No</Pair>
      <Pair label="Migration">CPMM</Pair>
      <Pair label="Pool status">{result.stage}</Pair>
      <Pair label="Pool read slot">{result.poolSlot}</Pair>
    </div>}
    {sig&&<Address label="Signature" value={sig}/>}
    {result.state==='verified'&&<ListingCheck key={item.mint} item={item}/>}
    <div className="links">
      {sig&&<a href={'https://solscan.io/tx/'+sig} target="_blank" rel="noreferrer">View transaction <ArrowUpRight/></a>}
      <a href={'https://solscan.io/token/'+item.mint} target="_blank" rel="noreferrer">Solscan token <ArrowUpRight/></a>
      <a href={'https://launch-mint-v1.raydium.io/get/by/mints?ids='+item.mint} target="_blank" rel="noreferrer">Raydium creator record <ArrowUpRight/></a>
      {result.state==='verified'&&<a href={'https://pump.fun/coin/'+item.mint} target="_blank" rel="noreferrer">View on Pump.fun <ArrowUpRight/></a>}
    </div>
    {result.state!=='verified'&&<button className="secondary" disabled={busy} onClick={()=>setAttempt(n=>n+1)}><RefreshCw className={busy?'spin':''}/>{busy?'Checking mainnet…':'Check again'}</button>}
    <p className="hint">Explorer labels and indexing times differ. Final verification checks the signed initialization and LaunchLab pool.</p>
  </Modal>
}
