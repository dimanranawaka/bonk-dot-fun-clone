import {useEffect,useRef,useState} from 'react'
import {ArrowRight,ArrowUpRight,Box,Check,ChevronRight,Layers,LoaderCircle,RefreshCw,ShieldCheck,Wallet} from 'lucide-react'
import {api} from './mainnet.ts'
import {check} from './protocol.ts'
import {BATCH,CAP,FEE,messages,releasePlan} from './loader.ts'
import type {Approval,DeploymentState,Plan,Release,Rent} from './loader.ts'
import {verifyProgram} from './curveClient.ts'
import {Address,Modal,Notice,Pair,fmt,errorText,short} from './shared.tsx'
import type {Session} from './wallet.ts'

type Quote={rent:Rent;bytes:number;count:number;estimated:number}
const program=<T,>(op:string,values:object={})=>api<T>('program',{op,...values})
const steps=[
  ['Prepare release','Build the program for Wallet A and check the cost.'],
  ['Fund temporary account','Reserve SOL for the program code.'],
  ['Upload program','Approve the code in resumable batches.'],
  ['Deploy and verify','Match the finalized code and upgrade authority.']
]
const titles={start:'Fund temporary account',upload:'Upload program',finish:'Deploy program',recover:'Recover temporary balance'}
const explorer='https://solscan.io/'
export function Deploy({wallet,onConnect}:{wallet:Session|null;onConnect:()=>void}){
  const [quote,setQuote]=useState<Quote|null>(null)
  const [plan,setPlan]=useState<Plan|null>(null)
  const [state,setState]=useState<DeploymentState|null>(null)
  const [review,setReview]=useState<Approval|null>(null)
  const [agreed,setAgreed]=useState(false)
  const [count,setCount]=useState(BATCH)
  const [busy,setBusy]=useState('')
  const [error,setError]=useState('')
  const [last,setLast]=useState('')
  const locked=useRef(false),active=useRef(true)
  useEffect(()=>{
    active.current=true
    void program<Quote>('estimate').then(setQuote).catch(e=>setError(errorText(e)))
    return ()=>{active.current=false}
  },[])
  async function run(label:string,fn:()=>Promise<void>){
    if(locked.current)return
    locked.current=true;setBusy(label);setError('')
    try{await fn()}catch(e){setError(errorText(e))}
    finally{locked.current=false;setBusy('')}
  }
  async function update(p:Plan,s:DeploymentState){
    if(!active.current)return
    setState(s)
    if(s.step==='live'){
      await verifyProgram({local:false,id:p.id,sha:p.release.sha,bytes:p.release.bytes,authority:String(p.payer)})
      if(active.current)location.reload()
    }
  }
  function build(){
    if(!wallet){onConnect();return}
    void run('Building and verifying',async()=>{
      check(wallet.active(),'Reconnect Wallet A.')
      const {release,state}=await program<{release:Release;state:DeploymentState}>('build',{payer:String(wallet.key)})
      const p=await releasePlan(wallet.key,release)
      setPlan(p);await update(p,state)
    })
  }
  async function refresh(p:Plan,poll=false){
    for(let i=0;i<(poll?26:1)&&active.current;i++){
      const state=await program<DeploymentState>('state',{id:String(p.id)})
      await update(p,state)
      if(!state.waiting&&state.step!=='finalizing')return
      await new Promise(resolve=>setTimeout(resolve,2300))
    }
  }
  function prepare(recover=false){
    if(!wallet||!plan||!state)return
    void run('Simulating on mainnet',async()=>{
      check(wallet.active()&&wallet.signBatch,'Connect a wallet with transaction signing support.')
      const review=await program<Approval>('review',{id:String(plan.id),count,recover})
      check(review.step===(recover?'recover':state.step),'Deployment changed. Refresh and review again.')
      check(review.fee===FEE*messages(plan,review).length&&review.rent.buffer===state.rent.buffer&&
        review.rent.program===state.rent.program&&review.rent.data===state.rent.data,'Quote changed. Refresh the release.')
      check(recover||state.estimated+FEE<=CAP,'Deployment exceeds the 0.80 SOL limit.')
      setAgreed(false);setReview(review)
    })
  }
  function approve(r:Approval,p:Plan){
    void run('Waiting for Wallet A',async()=>{
      try{
        check(wallet?.signBatch&&wallet.active()&&wallet.key.equals(p.payer)&&agreed,'Reconnect the reviewed wallet.')
        const txs=messages(p,r)
        const expected=txs.map(tx=>tx.serializeMessage())
        const signed=await wallet.signBatch(txs)
        check(active.current&&wallet.active()&&location.hash==='#independent','Wallet or route changed. No submission.')
        check(signed.length===expected.length&&signed.every((tx,i)=>tx.serializeMessage().equals(expected[i])&&tx.verifySignatures()),
          'The signed messages differ from the review. No submission.')
        setBusy('Submitting approved messages')
        const {signatures}=await program<{signatures:string[]}>('submit',{id:String(p.id),ticket:r.ticket,
          wires:signed.map(tx=>tx.serialize().toString('base64'))})
        setLast(signatures[signatures.length-1]);setReview(null);setBusy('Checking confirmation')
        await refresh(p,true)
      }catch(e){
        setReview(null)
        try{await refresh(p)}catch{/* Keep the original error. */}
        throw e
      }
    })
  }
  const step=state?.step
  const index=!step?0:step==='start'?1:step==='upload'?2:3
  const size=plan?.release.bytes??quote?.bytes
  const rent=state?.rent??quote?.rent
  const n=plan?.offsets.length||0
  const sent=state?n-state.missing:0
  const estimated=state?.estimated??quote?.estimated
  const wait=!!state?.waiting||step==='finalizing'||step==='live'
  const shortfall=state?Math.max(0,state.remaining+FEE-state.balance):0
  const blocked=!!state&&(!!shortfall||state.estimated+FEE>CAP||!wallet?.signBatch)
  const label=!wallet?'Connect Wallet A':!state?'Prepare release':wait?'Check confirmation':step==='upload'?
    'Review next '+Math.min(count,state.missing)+' writes':step==='finish'?'Review deployment':'Review funding'
  return <main className="independent deploy">
    <div className="hero">
      <div><h1>Deploy to mainnet<span>.</span></h1>
        <p>Set up the independent launchpad once. Launch tokens separately afterward.</p></div>
      <a className="small-btn" href="#vm">Local preview <ArrowUpRight/></a>
    </div>
    <div className="layout">
      <div className="card form">
        <section>
          <div className="field-top"><h2><Layers/>Program deployment</h2><span className="vm-chip">{wait?'Confirming':state?.funded?'In progress':'Not deployed'}</span></div>
          <ol className="deploy-steps">{steps.map(([name,detail],i)=><li key={name} className={index===i?'current':index>i?'done':''}>
            <span>{index>i?<Check size={16}/>:i+1}</span>
            <div><strong>{name}</strong><p className="hint">{detail}</p>
              {i===2&&state?.funded&&<>
                <div className="sale-bar"><span style={{width:100*sent/n+'%'}}/></div>
                <div className="field-top"><p className="hint">{sent} / {n} writes confirmed</p>
                  <select aria-label="Writes per approval" disabled={!!busy} value={count} onChange={e=>setCount(Number(e.target.value))}>
                    {[1,4,8,BATCH].map(v=><option key={v} value={v}>{v} per approval</option>)}</select></div>
              </>}
            </div>
          </li>)}</ol>
        </section>
        <section>
          <h2><Wallet/>Authority</h2>
          {wallet?<Address label="Wallet A · Payer and upgrade authority" value={String(wallet.key)}/>:
            <p className="sub">Wallet A controls future upgrades. Connecting only shares its public address. Wallet B is selected when a token launches.</p>}
          {plan&&<><Address label="Program address" value={String(plan.id)}/>
            <details><summary>Release details</summary><Address label="SHA-256" value={plan.release.sha}/>
              <Address label="Temporary account" value={String(plan.buffer)}/><p className="hint">Mainnet slot {state?.slot}</p></details></>}
          {last&&<a className="accent" href={explorer+'tx/'+last} target="_blank" rel="noreferrer">Last submission {short(last)} <ArrowUpRight/></a>}
        </section>
      </div>
      <aside className="card summary">
        <div className="summary-inner">
          <h2><Box/>Deployment cost</h2>
          <div className="cost"><strong>{estimated===undefined?'—':(estimated/1e9).toFixed(6)}</strong> SOL</div>
          <p className="hint">{plan?'Wallet-specific estimate':'Estimate for the optimized build'} · 0.80 SOL limit</p>
          <div className="numbers">
            <Pair label="Program size">{size?size.toLocaleString('en-US')+' bytes':'—'}</Pair>
            <Pair label="Rent deposit">{rent?fmt(rent.data+rent.program):'—'}</Pair>
            <Pair label="Estimated network fees">{estimated&&rent?fmt(estimated-rent.data-rent.program):'—'}</Pair>
            <Pair label="Transactions for a fresh release">{plan?n+2:quote?.count??'—'}</Pair>
            {state&&<><Pair label="Wallet balance">{fmt(state.balance)}</Pair>
              <Pair label="In temporary account">{fmt(state.held)}</Pair>
              <Pair label="Estimated remaining">{fmt(state.remaining)}</Pair></>}
          </div>
          <div className="fee-note"><ShieldCheck/><span>Temporary funds go toward the final rent deposit. You can recover them before deployment. Network fees are spent. The program is unaudited.</span></div>
          {state&&!wait&&!!shortfall&&<Notice message={'Wallet A needs '+fmt(shortfall)+' more to proceed.'}/>}
          {state&&state.estimated+FEE>CAP&&<Notice message="The estimate exceeds your limit. Deployment is blocked."/>}
          {wallet&&!wallet.signBatch&&<Notice message="This wallet lacks transaction signing support. Use a compatible Solana browser wallet."/>}
          <Notice message={error}/>
          <button className="primary" disabled={!!busy||(!wait&&blocked)} onClick={()=>!plan?build():wait?void run('Checking',()=>refresh(plan,true)):prepare()}>
            {busy?<><LoaderCircle className="spin"/>{busy}…</>:<>{label}<ArrowRight/></>}</button>
          {plan&&<div className="deploy-options">
            <button className="accent" onClick={()=>void run('Checking',()=>refresh(plan))} disabled={!!busy}><RefreshCw/>Refresh</button>
            {state?.funded&&!wait&&<button className="accent" disabled={!!busy} onClick={()=>prepare(true)}>Recover balance <ChevronRight/></button>}
          </div>}
          <p className="bottom-note">{!state?'No payment during preparation':'Each batch requires your wallet approval'}</p>
        </div>
      </aside>
    </div>
    <footer><span>Relay Curve · Solana mainnet</span><a href="https://solana.com/docs/core/programs/program-deployment" rel="noreferrer" target="_blank">Deployment guide <ArrowUpRight/></a></footer>
    {review&&plan&&state&&<Modal title={titles[review.step]} close={busy?undefined:()=>setReview(null)}>
      <p className="sub">Solana mainnet · {review.step==='finish'?'Publishes the program. Wallet A retains upgrade authority. This does not mint a token.':
        review.step==='recover'?'Closes the temporary account and returns its balance to A. Uploaded progress will be lost.':
        review.step==='upload'?'Writes verified program bytes to the existing temporary account.':'Creates a temporary program account controlled by Wallet A.'}</p>
      <Address label="Wallet A" value={String(plan.payer)}/>
      <Address label="Program ID" value={String(plan.id)}/>
      <Address label="Temporary account" value={String(plan.buffer)}/>
      <div className="numbers">
        <Pair label="Transactions">{Math.max(1,review.offsets.length)}</Pair>
        <Pair label="Network fees">{fmt(review.fee)}</Pair>
        {review.step==='start'&&<Pair label="Deposit">{fmt(review.rent.buffer)}</Pair>}
        {review.step==='recover'&&<Pair label="Return before fees">{fmt(state.held)}</Pair>}
        {review.step==='finish'&&<Pair label="Additional rent">{fmt(Math.max(0,review.rent.program+review.rent.data-state.held))}</Pair>}
        {review.step!=='recover'&&<Pair label="Estimated total">{fmt(state.estimated)}</Pair>}
      </div>
      <label className="consent"><input type="checkbox" checked={agreed} onChange={e=>setAgreed(e.target.checked)}/>I approve this step on mainnet with Wallet A.</label>
      <button className="primary" disabled={!agreed||!!busy} onClick={()=>approve(review,plan)}>{busy?busy+'…':'Sign and submit this step'}</button>
    </Modal>}
  </main>
}
