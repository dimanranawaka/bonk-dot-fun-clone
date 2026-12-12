import {useState} from 'react'
import {ArrowUpRight,Coins,WalletCards} from 'lucide-react'
import {amount,decimal,quoteTrade,STAGES} from './curve.ts'
import type {Action,Curve} from './curve.ts'
import {sampleAddress} from './curveClient.ts'
import {SALE,publicWallet} from './protocol.ts'
import {Address,Pair} from './shared.tsx'
import {ListingCheck} from './ReceiptView.tsx'

type Controls={pool:Curve;local:boolean;operator:string;preview:(make:()=>Action)=>void}
export function CurveControls({pool:p,local,operator,preview}:Controls){
  const [buy,setBuy]=useState(true)
  const [qty,setQty]=useState('')
  const [next,setNext]=useState('')
  const [gift,setGift]=useState('')
  const remaining=decimal(SALE-p.sold,6)
  const controller=String(p.deployer)===operator
  function trade():Action {
    const units=amount(qty,6)
    return {kind:buy?'buy':'sell',units,limit:quoteTrade(p.sold,buy,units,p.bps).user}
  }
  let cost=''
  if(p.stage===0&&qty)try {cost=decimal(quoteTrade(p.sold,buy,amount(qty,6),p.bps).user)+' SOL'}catch{/* Full validation on review. */}
  return <div className="layout">
    <div className="form card">
      <section>
        <div className="field-top"><h2><Coins/>{STAGES[p.stage]}</h2><span className="vm-chip">{p.stage===2?'AMM V4':decimal(p.reserve)+' / 85 SOL'}</span></div>
        <div className="sale-bar"><span style={{width:Number(p.sold*10000n/SALE)/100+'%'}}/></div>
        <p className="hint">{decimal(p.sold,6)} of 793,100,000 tokens sold</p>
        {p.stage===0&&<>
          <div className="trade-switch">{['Buy','Sell'].map((side,i)=><button key={side} aria-pressed={buy===(i===0)} onClick={()=>{setBuy(i===0);setQty('')}}>{side}</button>)}</div>
          <div className="field-top"><label htmlFor="amount">Token amount</label>{buy&&<button className="accent" onClick={()=>setQty(remaining)}>Fill remaining</button>}</div>
          <input id="amount" inputMode="decimal" value={qty} onChange={e=>setQty(e.target.value.trim())} placeholder="0.00"/>
          <p className="hint">{cost?(buy?'Maximum cost · ':'Minimum proceeds · ')+cost+' before network fees and rent':'Enter the number of tokens to '+(buy?'buy':'sell')+'.'} Curve fee {p.bps/100}%.</p>
          <button className="primary" onClick={()=>preview(trade)}>Review {buy?'buy':'sell'}</button>
        </>}
        {p.stage===1&&<>
          <h3>Graduate to Raydium AMM V4</h3>
          <p className="sub">Move 206.9 million tokens and 85 WSOL into a new pool. All received LP tokens burn permanently. Graduation requires a sponsor to cover up to 0.4 SOL plus network fees and token account rent.</p>
          <button className="primary" onClick={()=>preview(()=>({kind:'graduate',market:sampleAddress(),budget:400_000_000n}))}>Review graduation</button>
        </>}
        {p.stage===2&&<>
          <Address label="Raydium AMM V4 pool" value={String(p.amm)}/>
          <p className="hint">The curve is closed. LP tokens were burned. The reward account still accepts voluntary contributions. Raydium trades do not automatically fund it.</p>
          {!local&&<a className="secondary" target="_blank" rel="noreferrer" href={'https://raydium.io/swap/?inputMint=sol&outputMint='+p.mint}>Open Raydium <ArrowUpRight/></a>}
        </>}
      </section>
      <section>
        <h2><WalletCards/>Rewards</h2>
        <Pair label="Pending payout">{decimal(p.pending)} SOL</Pair>
        <Address label="Current recipient" value={String(p.beneficiary)}/>
        <button className="secondary" disabled={!p.pending} onClick={()=>preview(()=>({kind:'settle'}))}>Review payout</button>
        <div className="field-top space"><label htmlFor="recipient">New reward recipient</label>
          {local&&controller&&<button className="accent" onClick={()=>setNext(String(sampleAddress()))}>Use example</button>}</div>
        <input id="recipient" disabled={!controller} value={next} onChange={e=>setNext(e.target.value.trim())} spellCheck={false} placeholder="New wallet address"/>
        <p className="hint">{controller?'A pays all pending rewards to the current recipient before redirecting future rewards. B stays the original creator.':'Only the original deployer can change the reward recipient.'}</p>
        <button className="secondary" disabled={!controller||!next} onClick={()=>preview(()=>({kind:'reassign',next:publicWallet(next)}))}>Review reassignment</button>
        <div className="field-top space"><label htmlFor="contribution">Voluntary contribution in SOL</label></div>
        <input id="contribution" inputMode="decimal" placeholder="0.00" value={gift} onChange={e=>setGift(e.target.value.trim())}/>
        <button className="secondary" disabled={!gift} onClick={()=>preview(()=>({kind:'fund_rewards',lamports:amount(gift,9)}))}>Review contribution</button>
      </section>
    </div>
    <aside className="summary card"><div className="summary-inner">
      <h2>Launch record</h2>
      <Address label="Mint" value={String(p.mint)}/>
      <Address label="A · Deployer and reward controller" value={String(p.deployer)}/>
      <Address label="B · Original creator (unverified)" value={String(p.creator)}/>
      <div className="numbers">
        <Pair label="Total supply">1,000,000,000</Pair>
        <Pair label="Curve reward fee">{p.bps/100}%</Pair>
        <Pair label="Beneficiary">{p.beneficiary.equals(p.creator)?'Original creator':'Reassigned'}</Pair>
      </div>
      {local?<p className="fee-note">This mint exists only in the local VM. Pump.fun cannot index it. Restarting Relay clears local balances and mints.</p>:
        <ListingCheck item={{mint:String(p.mint),payer:String(p.deployer),creator:String(p.creator)}}/>}
    </div></aside>
  </div>
}
