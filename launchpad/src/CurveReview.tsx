import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { decimal } from './curve.ts'
import type { ActionReview } from './curveClient.ts'
import { Address, Modal, Pair, fmt } from './shared.tsx'

const titles={launch:'launch',buy:'buy',sell:'sell',graduate:'graduation',settle:'payout',fund_rewards:'contribution',reassign:'reassignment'}

export function CurveReview({review,program,close,apply,busy}:{review:ActionReview;program:string;close:()=>void;apply:()=>void;busy:string}){
  const [consent,setConsent]=useState(false)
  const {local,action:a,next,old,payer,debit}=review
  return <Modal title={'Review '+titles[a.kind]} close={busy?undefined:close}>
    <p className="sub">{local?'Local VM · Synthetic SOL only. No wallet or public listing.':'Solana mainnet · Approval submits a real transaction. A program upgrade can change behavior after review.'}</p>
    {a.kind==='launch'&&<><h3>{a.draft.name} · ${a.draft.symbol}</h3><p className="hint break">{a.draft.uri}</p></>}
    <Address label="Mint" value={String(next.mint)}/>
    <Address label={a.kind==='launch'?'A · Payer and reward controller':'Transaction payer'} value={String(payer)}/>
    <Address label="B · Original creator (unverified)" value={String(next.creator)}/>
    {a.kind==='reassign'&&old&&<Address label="Current recipient · Paid first" value={String(old.beneficiary)}/>}
    <Address label={a.kind==='reassign'?'New reward recipient':'Reward recipient'} value={String(next.beneficiary)}/>
    {a.kind==='graduate'&&<Address label="Raydium AMM V4 pool" value={String(next.amm)}/>}
    {!local&&<Address label="Program" value={program}/>}
    <div className="numbers">
      {a.kind==='launch'&&<><Pair label="Supply">1,000,000,000</Pair><Pair label="Curve reward fee">{next.bps/100}%</Pair></>}
      {(a.kind==='buy'||a.kind==='sell')&&old&&<>
        <Pair label="Token amount">{decimal(a.units,6)}</Pair>
        <Pair label="Reward fee">{decimal(next.pending-old.pending)} SOL</Pair>
        <Pair label={a.kind==='buy'?'Maximum trade cost':'Minimum proceeds'}>{decimal(a.limit)} SOL</Pair>
      </>}
      {a.kind==='graduate'&&<><Pair label="Liquidity">206.9M + 85 WSOL</Pair><Pair label="Sponsor cap before ATA and fees">{decimal(a.budget)} SOL</Pair></>}
      {a.kind==='fund_rewards'&&<Pair label="Voluntary contribution">{decimal(a.lamports)} SOL</Pair>}
      {(a.kind==='reassign'||a.kind==='settle')&&old&&<Pair label="Current payout estimate">{decimal(old.pending)} SOL</Pair>}
      <Pair label="Rewards after action">{decimal(next.pending)} SOL</Pair>
      <Pair label={debit>=0?'Estimated payer cost':'Estimated payer credit'}>{fmt(Math.abs(debit))}</Pair>
    </div>
    {a.kind==='launch'&&<p className="hint">A retains sole control over reward changes. B gives no signature. Use an authorized address. Pump.fun decides its own DEV label.</p>}
    {a.kind==='graduate'&&<p className="hint warn">Burns every LP token received permanently. Unused budget returns to the sponsor. AMM swaps do not automatically pay B.</p>}
    {a.kind==='reassign'&&<p className="hint">The full pending balance goes to the old recipient at execution. Creator history stays unchanged.</p>}
    {!local&&<label className="consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>I authorize this action and the displayed wallet roles on mainnet.</label>}
    <button className="primary" disabled={!!busy||(!local&&!consent)} onClick={apply}>{busy?<><LoaderCircle className="spin"/>{busy}…</>:local?'Apply in local VM':'Sign and send with wallet'}</button>
  </Modal>
}
