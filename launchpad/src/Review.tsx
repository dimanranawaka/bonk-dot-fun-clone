import { useEffect, useState } from 'react'
import { ArrowUpRight, RefreshCw } from 'lucide-react'
import type { Review } from './mainnet.ts'
import { PLATFORM } from './protocol.ts'
import { Address, Modal, Notice, Pair, fmt, short } from './shared.tsx'

export function LaunchReview({review,busy,error,close,onSend,refresh}:{
  review:Review;busy:boolean;error:string;close:()=>void;onSend:()=>void;refresh:()=>void
}) {
  const [consent,setConsent]=useState(false)
  const [expired,setExpired]=useState(false)
  useEffect(()=>{
    const timer=window.setTimeout(()=>setExpired(true),42000)
    return ()=>clearTimeout(timer)
  },[])
  return <Modal title="Review mainnet launch" close={busy?undefined:close}>
    <p className="sub">One public launch · No initial buy · Simulation slot {review.slot}</p>
    <Pair label="Token">{review.draft.name} · ${review.draft.symbol}</Pair>
    <div className="route-summary">
      <Pair label="Instruction">initialize_v2</Pair>
      <Pair label="Platform">letsbonk.fun · {short(PLATFORM.toBase58())}</Pair>
      <Pair label="At launch">On curve · 85 SOL target</Pair>
      <Pair label="Migration">CPMM only</Pair>
    </div>
    <Address label="Wallet A · Fee payer & signer" value={review.payer.toBase58()}/>
    <Address label="Wallet B · Recorded creator" value={review.draft.creator}/>
    <p className="hint warn">Pump.fun may show Wallet A as DEV. The launch cannot select its data source or guarantee a DEV label for B.</p>
    <Address label="New token mint" value={review.mint.toBase58()}/>
    <Address label="Public metadata URI" value={review.draft.uri}/>
    <div className="numbers">
      <Pair label="Wallet A balance">{fmt(review.balance)}</Pair>
      <Pair label="Accounts & metadata">{fmt(review.funding)}</Pair>
      <Pair label="Network + priority fee">{fmt(review.fee)}</Pair>
      <Pair label="Estimated total">{fmt(review.debit)}</Pair>
    </div>
    <p className="hint">Curve fees · Platform {review.fees.platform/10000}% · Protocol {review.fees.protocol/10000}% · Creator {review.fees.creator/10000}%</p>
    <p className="hint">The current estimate uses mainnet state. Account costs can change. A failed transaction may still incur a network fee. Wallet B will not sign or automatically receive creator rewards.</p>
    <label className="consent"><input type="checkbox" checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)}/>I control Wallet B or have permission to name it as creator. I verified the public metadata and authorize a permanent mainnet launch with real SOL.</label>
    <Notice message={error}/>
    {expired || error ? <button className="primary" disabled={busy} onClick={refresh}><RefreshCw/>Refresh review</button>:
      <button className="primary" disabled={busy||!consent} onClick={onSend}>{busy?'Waiting for wallet…':'Launch on mainnet'}<ArrowUpRight/></button>}
  </Modal>
}
