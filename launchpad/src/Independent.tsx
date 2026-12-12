import {useEffect,useRef,useState} from 'react'
import {ArrowRight,ArrowUpRight,Coins,FolderOpen,ImagePlus,LoaderCircle,Plus,RefreshCw,ShieldCheck,WalletCards} from 'lucide-react'
import type {Session} from './wallet.ts'
import {check,publicWallet,validateToken} from './protocol.ts'
import {environment,loadCurve,prepareAction,sampleAddress} from './curveClient.ts'
import type {Environment,ActionReview} from './curveClient.ts'
import type {Action,Curve} from './curve.ts'
import {Orbit} from './Orbit.tsx'
import {Address,Notice,Pair,short,errorText} from './shared.tsx'
import {Metadata,TokenFields} from './Metadata.tsx'
import type {Artwork} from './Metadata.tsx'
import {CurveReview} from './CurveReview.tsx'
import {CurveControls} from './CurveControls.tsx'
import {Deploy} from './Deploy.tsx'
import './independent.css'

const blank={name:'',symbol:'',uri:'',creator:''}
const localUri='https://example.com/relay-local.json'
function session(key:string,value?:string) {
  try{
    if(value!==undefined)sessionStorage.setItem(key,value)
    return sessionStorage.getItem(key)||''
  }catch{return ''}
}
function localOperator(){
  try{return publicWallet(session('relay.vm.payer'))}catch{
    const address=sampleAddress()
    session('relay.vm.payer',String(address))
    return address
  }
}
type Props={wallet:Session|null;onConnect:()=>void;upload:boolean;previewOnly:boolean}
export function Independent({wallet,onConnect,upload,previewOnly}:Props){
  const [setup,setSetup]=useState(false)
  const [env,setEnv]=useState<Environment|null>(null)
  const [operator]=useState(localOperator)
  const [draft,setDraft]=useState(blank)
  const [rate,setRate]=useState('100')
  const [art,setArt]=useState<Artwork|null>(null)
  const [metadata,setMetadata]=useState(false)
  const [pool,setPool]=useState<Curve|null>(null)
  const [lookup,setLookup]=useState(false)
  const [mint,setMint]=useState('')
  const [review,setReview]=useState<ActionReview|null>(null)
  const [busy,setBusy]=useState('')
  const [error,setError]=useState('')
  const [receipt,setReceipt]=useState<{mint:string;signature:string;finalized?:boolean}|null>(null)
  const locked=useRef(false)
  const alive=useRef(true)
  const payer=env?.local?operator:wallet?.key
  useEffect(()=>{
    alive.current=true
    void environment(previewOnly).then(config=>{
      if(!alive.current)return
      if(config==='setup'){setSetup(true);return}
      setEnv(config)
      setMint(session('relay.mint.'+config.id))
      if(config.local)setDraft({...blank,uri:localUri,creator:String(sampleAddress())})
      else {
        const saved=session('relay.submission.'+config.id)
        if(saved)try{
          const item=JSON.parse(saved)
          if(typeof item.signature==='string'&&/^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(item.signature))
            setReceipt({mint:String(publicWallet(item.mint)),signature:item.signature})
        }catch{/* Ignore malformed browser storage. */}
      }
    }).catch(err=>setError(errorText(err)))
    return ()=>{alive.current=false}
  },[previewOnly])
  useEffect(()=>{if(error)document.querySelector('.independent [role=alert]')?.scrollIntoView({block:'center'})},[error])

  function edit(key:'name'|'symbol',value:string){
    setDraft({...draft,[key]:value,uri:art?'':draft.uri})
    setArt(null)
  }
  async function run(label:string,work:()=>Promise<void>){
    if(locked.current)return
    locked.current=true
    setError('');setBusy(label)
    try{await work()}catch(err){setError(errorText(err))}
    finally{locked.current=false;setBusy('')}
  }
  if(setup)return <Deploy key={wallet?.key.toBase58()} wallet={wallet} onConnect={onConnect}/>
  if(!env)return <main className="independent"><h1>Independent launchpad<span>.</span></h1>
    {error?<><Notice message={error}/><button className="small-btn space" onClick={()=>location.reload()}>Check again</button></>:<p className="sub">Checking the program…</p>}</main>
  const config=env
  const {local}=config
  const key='relay.mint.'+config.id
  function remember(address:string){
    session(key,address);setMint(address)
  }
  function open(address:string){
    void run('Loading',async()=>{
      const state=await loadCurve(config,publicWallet(address))
      setPool(state);remember(String(state.mint));setLookup(false)
      if(receipt?.mint!==String(state.mint))setReceipt(null)
    })
  }
  function preview(make:()=>Action){
    if(!payer){onConnect();return}
    void run('Simulating',async()=>{
      const action=make()
      setReview(await prepareAction(config,payer,action,action.kind==='launch'?undefined:pool??undefined))
    })
  }
  function launch(){
    preview(()=>{
      check(/^\d{1,3}$/.test(rate)&&Number(rate)<=200,'Use a whole number from 0 to 200 basis points.')
      return {kind:'launch',draft:validateToken(draft,payer!),bps:Number(rate)}
    })
  }
  function execute(r:ActionReview){
    void run(local?'Applying':'Waiting for wallet',async()=>{
      try{
        check(alive.current&&location.hash===(local?'#vm':'#independent'),'Reopen the independent launchpad.')
        const signature=await r.apply(local?null:wallet)
        remember(String(r.mint))
        if(signature){
          setReceipt({mint:String(r.mint),signature})
          session('relay.submission.'+config.id,JSON.stringify({mint:String(r.mint),signature}))
          setBusy('Verifying finality')
          await r.finalized(signature)
          setReceipt({mint:String(r.mint),signature,finalized:true})
        }
        const state=await loadCurve(config,r.mint)
        setPool(state);setLookup(false)
        if(r.action.kind==='launch'||r.action.kind==='graduate')window.scrollTo(0,0)
      }finally{setReview(null)}
    })
  }
  function reset(){
    setPool(null);setLookup(false);setReceipt(null);setError('');setArt(null)
    setDraft(local?{...blank,uri:localUri,creator:String(sampleAddress())}:blank)
    setRate('100')
  }
  return <main className="independent">
    <div className="hero">
      <div><h1>{pool?'Manage token':'Independent launch'}<span>.</span></h1>
        <p>{local?'Local VM · Simulated SOL only. Mints are private to this server and clear on restart.':'Solana mainnet · Real SOL. This independent program is unaudited.'}</p></div>
      <div className="curve-actions">
        {pool&&<button className="small-btn" disabled={!!busy} onClick={()=>open(String(pool.mint))}><RefreshCw/>Refresh</button>}
        <button className="small-btn" disabled={!!busy} onClick={()=>{setLookup(!lookup);setError('')}}><FolderOpen/>Open mint</button>
        {pool&&<button className="small-btn" disabled={!!busy} onClick={reset}><Plus/>New</button>}
      </div>
    </div>
    {lookup&&<form className="card lookup" onSubmit={e=>{e.preventDefault();open(mint)}}>
      <label htmlFor="lookup">Independent mint · {local?'Local VM':'Mainnet'}</label>
      <div><input id="lookup" value={mint} onChange={e=>setMint(e.target.value.trim())} placeholder="Mint address" spellCheck={false}/><button className="small-btn" disabled={!!busy}>Load token</button></div>
    </form>}
    {receipt&&<div className="card lookup">
      <Address label={receipt.finalized?'Finalized transaction · Mint':'Submitted mint · Check finality before retrying'} value={receipt.mint}/>
      <a className="accent" href={'https://solscan.io/tx/'+receipt.signature} rel="noreferrer" target="_blank">View transaction <ArrowUpRight/></a>
    </div>}
    <Notice message={error}/>
    {busy&&!review&&<div role="status" className="status"><LoaderCircle className="spin"/>{busy}…</div>}
    <fieldset disabled={!!busy}>
      {pool?<CurveControls key={[pool.mint,pool.sold,pool.beneficiary,pool.pending,pool.stage].join('.')} pool={pool} local={local} operator={String(payer||'')} preview={preview}/>:
      <div className="layout">
        <div className="form card">
          <section>
            <div className="field-top"><h2><Coins/>Token details</h2>
              {local&&<button className="accent" onClick={()=>setDraft({...draft,name:'Solar Drift',symbol:'DRIFT',uri:localUri})}>Fill example</button>}</div>
            <TokenFields name={draft.name} symbol={draft.symbol} edit={edit}/>
            {!local&&<button className="upload-entry" onClick={()=>setMetadata(true)}>
              {art?<img src={art.preview} alt="Token artwork"/>:<ImagePlus/>}
              <span>{upload?'Upload image & metadata':'Create metadata'}<span>Use your own token artwork</span></span><ArrowRight/>
            </button>}
            <label htmlFor="metadata">Metadata URI</label>
            <input id="metadata" value={draft.uri} spellCheck={false} onChange={e=>{setArt(null);setDraft({...draft,uri:e.target.value.trim()})}} placeholder="https://…/metadata.json or ipfs://…"/>
            <p className="hint">{local?'The VM records the URL without uploading or fetching a file.':'Permanent public JSON. Changing published details clears the link.'}</p>
          </section>
          <section>
            <h2><WalletCards/>Wallet roles</h2>
            <div className="role-row"><span className="tag">A</span><div><strong>{local?'Simulated payer':'Deployment wallet'}</strong><p className="hint">Pays and controls reward changes</p></div>
              {local?<code title={String(operator)}>{short(String(operator))}</code>:<button className="small-btn" onClick={onConnect}>{payer?short(String(payer)):'Connect'} <ArrowUpRight/></button>}
            </div>
            <label className="b-label" htmlFor="creator"><span className="tag b">B</span>Creator & recipient<span className="quiet-label">No signature</span></label>
            <input id="creator" value={draft.creator} spellCheck={false} placeholder="Wallet B’s public address" onChange={e=>setDraft({...draft,creator:e.target.value.trim()})}/>
            <p className="hint">{local?'A sample address is prefilled. ':''}B receives curve rewards and appears as an unverified metadata creator. Use an authorized wallet.</p>
            <div className="field-top space"><label htmlFor="rate">Reward fee in basis points</label><span className="hint">0–200 bps</span></div>
            <input id="rate" value={rate} inputMode="numeric" maxLength={3} onChange={e=>setRate(e.target.value.trim())}/>
          </section>
        </div>
        <aside className="summary card">
          <div className="artbox"><Orbit image={art?.preview||''} symbol={draft.symbol}/><span className="preview-label">{local?'LOCAL PREVIEW':'MAINNET'}</span></div>
          <div className="summary-inner">
            <div className="token-name"><h2>{draft.name.trim()||'Your token'}</h2><span>${draft.symbol||'SYMBOL'}</span></div>
            <div className="numbers">
              <Pair label="Total supply">1,000,000,000</Pair>
              <Pair label="Graduation target">85 SOL</Pair>
              <Pair label="Migration">Raydium AMM V4</Pair>
              <Pair label="Curve reward fee">{/^\d{1,3}$/.test(rate)&&Number(rate)<=200?Number(rate)/100+'%':'—'}</Pair>
            </div>
            <div className="fee-note"><ShieldCheck/><span>Pump.fun controls its DEV label. After graduation, only voluntary contributions fund rewards.</span></div>
            <button className="primary" onClick={launch}>{payer?'Review launch':'Connect Wallet A'}<ArrowRight/></button>
            <p className="bottom-note">{local?'Runs in the local VM only':'Review the simulation before signing'}</p>
          </div>
        </aside>
      </div>}
    </fieldset>
    <footer><span>Relay Curve · {local?'Local VM':'Mainnet'}</span><code title={String(config.id)}>{short(String(config.id))}</code></footer>
    {metadata&&!local&&<Metadata name={draft.name} symbol={draft.symbol} edit={edit} artwork={art} upload={upload} close={()=>setMetadata(false)}
      onReady={(uri,asset)=>{setDraft({...draft,uri});setArt(asset);setMetadata(false)}}/>}
    {review&&<CurveReview review={review} program={String(config.id)} busy={busy} close={()=>setReview(null)} apply={()=>execute(review)}/>}
  </main>
}
