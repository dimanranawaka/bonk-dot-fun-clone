import { useEffect, useState } from 'react'
import { ArrowUpRight, CheckCircle2, RefreshCw } from 'lucide-react'
import { verifyLaunch } from './receipt.ts'
import type { Receipt, Verification } from './receipt.ts'
import { Address, Modal, errorText } from './shared.tsx'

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
    {sig&&<Address label="Signature" value={sig}/>}
    <div className="links">
      {sig&&<a href={'https://solscan.io/tx/'+sig} target="_blank" rel="noreferrer">View transaction <ArrowUpRight/></a>}
      <a href={'https://solscan.io/token/'+item.mint} target="_blank" rel="noreferrer">Solscan token <ArrowUpRight/></a>
      <a href={'https://launch-mint-v1.raydium.io/get/by/mints?ids='+item.mint} target="_blank" rel="noreferrer">Raydium creator record <ArrowUpRight/></a>
    </div>
    {result.state!=='verified'&&<button className="secondary" disabled={busy} onClick={()=>setAttempt(n=>n+1)}><RefreshCw className={busy?'spin':''}/>{busy?'Checking mainnet…':'Check again'}</button>}
    <p className="hint">Explorer labels and indexing times differ. Final verification checks the signed initialization and LaunchLab pool.</p>
  </Modal>
}
