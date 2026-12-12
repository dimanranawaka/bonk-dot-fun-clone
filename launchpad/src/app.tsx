import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, ArrowUpRight, ChevronDown, CircleHelp, Coins, CopyPlus, Fingerprint, History, ImagePlus, LoaderCircle, Plus, ShieldCheck, Wallet, WalletCards, Zap } from 'lucide-react'
import { PublicKey } from '@solana/web3.js'
import '@fontsource-variable/manrope/index.css'
import '@fontsource-variable/space-grotesk/index.css'
import './style.css'
import { PLATFORM, publicWallet, validateToken } from './protocol.ts'
import { api, preview, readRoute } from './mainnet.ts'
import type { Review } from './mainnet.ts'
import { available, watchWallets } from './wallet.ts'
import type { Choice, Session } from './wallet.ts'
import { Mark, Orbit } from './Orbit.tsx'
import { Address, Modal, Notice, Pair, errorText, short } from './shared.tsx'
import { Metadata, TokenFields } from './Metadata.tsx'
import type { Artwork } from './Metadata.tsx'
import { LaunchReview } from './Review.tsx'
import { ReceiptView, receipts, remember, forget } from './ReceiptView.tsx'
import type { Receipt } from './receipt.ts'
import { Independent } from './Independent.tsx'

const blank = {name:'',symbol:'',creator:'',uri:''}
type Panel = 'wallet'|'metadata'|'help'|'history'|'review'|'receipt'|null
const percent=(ppm:number)=>(ppm/10000)+'%'
function App() {
  const [draft,setDraft] = useState(blank)
  const [artwork,setArtwork]=useState<Artwork|null>(null)
  const [published,setPublished]=useState(false)
  const [wallet,setWallet]=useState<Session|null>(null)
  const [choices,setChoices]=useState<Choice[]>([])
  const [panel,setPanel]=useState<Panel>(null)
  const [history,setHistory]=useState(receipts)
  const [selected,setSelected]=useState<Receipt|null>(null)
  const [allowUpload,setAllowUpload]=useState(false)
  const [network,setNetwork]=useState<Awaited<ReturnType<typeof readRoute>>|null>(null)
  const [networkError,setNetworkError]=useState('')
  const [review,setReview]=useState<Review|null>(null)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState('')
  const [route,setRoute]=useState(location.hash)
  const independent=route==='#independent'||route==='#vm'
  const localCurve=route==='#vm'
  useEffect(()=>{
    const change=()=>{setRoute(location.hash);setPanel(null);setReview(null)}
    window.addEventListener('hashchange',change)
    return ()=>window.removeEventListener('hashchange',change)
  },[])
  const locked = useRef(false)
  const currentSession=useRef<Session|null>(null)
  currentSession.current=wallet
  function show(next:Panel){
    if(locked.current)return
    setError('');setPanel(next)
    if(next!=='review')setReview(null)
  }
  function load(){
    setNetworkError('')
    void readRoute().then(setNetwork).catch(err=>{setNetwork(null);setNetworkError(errorText(err))})
  }
  useEffect(()=>{if(!independent)load()},[independent])
  useEffect(()=>{
    void api<{upload:boolean}>('features').then(f=>setAllowUpload(f.upload)).catch(()=>{})
    const sync=()=>setChoices(available())
    sync()
    const unwatch=watchWallets(sync)
    const syncHistory=()=>setHistory(receipts())
    window.addEventListener('storage',syncHistory)
    return ()=>{unwatch();window.removeEventListener('storage',syncHistory)}
  },[])
  useEffect(()=>wallet?.onChange(()=>{
    currentSession.current=null
    setWallet(null);setReview(null)
    setPanel(p=>p==='review'?null:p)
    setError('The connected wallet changed. Connect Wallet A again.')
  }),[wallet])

  async function connect(option:Choice){
    if(locked.current)return
    locked.current=true;setBusy('Connecting');setError('')
    try {
      const session=await option.connect()
      setWallet(session);setPanel(null)
    }catch(err){setError(errorText(err))}
    finally{locked.current=false;setBusy('')}
  }
  async function disconnect(){
    if(!wallet || locked.current)return
    setPanel(null);setWallet(null);setReview(null);setError('')
    try{await wallet.disconnect()}catch{setError('Disconnected from this page. Manage app access in your wallet.')}
  }
  function edit(k:keyof typeof blank,v:string){
    if(k==='creator' && v.length>44){
      setDraft({...draft,creator:''})
      setError('Wallet B is too long. Paste only its public address, up to 44 characters.')
      return
    }
    const invalidate=published && ['name','symbol'].includes(k)
    setDraft({...draft,...(invalidate?{uri:''}:{}),[k]:v})
    if(k==='uri')setArtwork(null)
    if(invalidate || k==='uri')setPublished(false)
    setError(invalidate?'Details changed. Update the public metadata before continuing.':'')
  }
  function openWallet(){
    setChoices(available());show('wallet')
  }
  async function start(){
    if(locked.current)return
    if(!wallet){openWallet();return}
    locked.current=true;setError('');setBusy('Simulating');setReview(null);setPanel(null)
    try{
      if(!wallet.active())throw Error('Reconnect Wallet A.')
      const input=validateToken(draft,wallet.key)
      const result=await preview(wallet.key,input)
      if(!wallet.active()||currentSession.current!==wallet)throw Error('Wallet changed. Reconnect and try again.')
      setNetwork({fees:result.fees,slot:result.slot});setReview(result);setPanel('review')
    }catch(err){setError(errorText(err))}
    finally{locked.current=false;setBusy('')}
  }
  function openReceipt(item:Receipt) {
    setSelected(item);setHistory(receipts());setPanel('receipt');setReview(null)
  }
  async function submit(){
    if(!wallet||!review||locked.current) return
    locked.current=true;setBusy('Waiting for wallet');setError('')
    const item:Receipt={payer:review.payer.toBase58(),creator:review.draft.creator,
      mint:review.mint.toBase58(),lastValidBlockHeight:review.lastValidBlockHeight,symbol:review.draft.symbol}
    let prompted=false
    try {
      const tx=await review.prepare(wallet.key)
      if(!wallet.active()||currentSession.current!==wallet)throw Error('Wallet changed. Reconnect before signing.')
      // Persist only public identifiers. An interrupted wallet prompt must be recoverable by mint.
      remember(item)
      prompted=true
      item.signature=await wallet.send(tx)
      try{remember(item)}catch{/* The mint is already stored locally. */}
      setDraft(blank);setArtwork(null);setPublished(false)
      openReceipt(item)
    }catch(err){
      if(prompted && (err as {code?:number})?.code===4001){
        try{forget(item.mint)}catch{/* No funds moved on an explicit rejection. */}
        setReview(null);setPanel(null);setError('Wallet approval cancelled. Your form is still here.')
      }else if(prompted){
        // The wallet may have broadcast even though we lost the response.
        setDraft(blank);setArtwork(null);setPublished(false)
        openReceipt(item)
      }else{setError(errorText(err))}
    }finally{locked.current=false;setBusy('')}
  }
  const {name,symbol,uri,creator}=draft
  let vault=false,bError=''
  try {
    if(creator){
      const b=publicWallet(creator)
      vault=!PublicKey.isOnCurve(b.toBytes())
      if(wallet?.key.equals(b))bError='Choose an address different from Wallet A.'
    }
  }catch(e){bError=errorText(e)}
  const fees=network?.fees
  return <>
    <header><div className="header-inner">
      <div className="brand"><Mark/>Relay</div>
      <nav><button className={!independent?'active':''} disabled={!!busy} onClick={()=>{location.hash='launchlab'}}><Plus/>LaunchLab</button>
        <button className={independent?'active':''} disabled={!!busy} onClick={()=>{location.hash='independent'}}><Coins/>Independent</button>
        {!independent&&<button onClick={()=>{setHistory(receipts());show('history')}}><History/>Launches</button>}
      </nav>
      <div className="tools">
        {independent&&localCurve?<span className="vm-chip">Local · No real SOL</span>:<>
        {independent?<span className="network">Mainnet</span>:<button type="button" className="network" onClick={()=>show('help')} title="Mainnet details"><span className={'dot '+(network?'online':'')}/>Mainnet</button>}
        <button type="button" className="connect" onClick={openWallet} disabled={!!busy}><Wallet/>{wallet?short(wallet.key.toBase58()):'Connect wallet'}{wallet&&<ChevronDown/>}</button>
        </>}
      </div>
    </div></header>
    {independent?<Independent key={route} wallet={wallet} onConnect={openWallet} upload={allowUpload} previewOnly={localCurve}/>:<main>
      <div className="hero">
        <div><h1>Launch a token<span>.</span></h1><p>Create on Solana with a separate payer and creator.</p></div>
        <button className="quiet" onClick={()=>show('help')}><CircleHelp/>How it works</button>
      </div>
      <div className="layout">
        <form className="form card" onSubmit={e=>{e.preventDefault();void start()}}>
          <fieldset disabled={!!busy}>
            <section>
              <h2><Coins/>Token details</h2>
              <TokenFields name={name} symbol={symbol} edit={edit}/>
              {allowUpload&&<button type="button" className="upload-entry" aria-label={published?'Edit image & metadata':'Upload image & metadata'} onClick={()=>show('metadata')}>
                {artwork?<img src={artwork.preview} alt="Token artwork"/>:<ImagePlus/>}
                <span>{published?'Image & metadata on IPFS':'Upload image & metadata'}
                  <span>{published?'Edit and publish a new version':'PNG, JPEG or WebP · Up to 3 MB'}</span></span>
                <ArrowRight/>
              </button>}
              <div className="field-top">
                <label htmlFor="metadata">Metadata URI</label>
                {published&&artwork?<span className="asset-links">
                  <a className="accent" href={artwork.publicImage} target="_blank" rel="noreferrer">Image <ArrowUpRight/></a>
                  <a className="accent" href={uri} target="_blank" rel="noreferrer">JSON <ArrowUpRight/></a>
                </span>:!allowUpload&&<button type="button" className="accent" onClick={()=>show('metadata')}><ImagePlus/>Create metadata</button>}
              </div>
              <input id="metadata" type="text" autoComplete="off" spellCheck={false} value={uri} placeholder="https://…/metadata.json or ipfs://…" onChange={e=>edit('uri',e.target.value.trim())}/>
              <p className="hint">{published?'Published to IPFS. Editing the name or symbol clears this link.':allowUpload?'Filled automatically after publishing, or paste an existing public JSON link.':'Public JSON with the token name, symbol, description and image.'}</p>
            </section>
            <section>
              <h2><WalletCards/>Wallet roles</h2>
              <div className="role-row"><span className="tag">A</span><div><strong>Deployment wallet</strong><p className="hint">Signs and pays for the launch</p></div>
                <button type="button" onClick={openWallet} className="small-btn">{wallet?short(wallet.key.toBase58()):'Connect'} <ArrowUpRight/></button>
              </div>
              <label htmlFor="creator" className="b-label"><span className="tag b">B</span>Creator wallet<span className="quiet-label">No signature</span></label>
              <input id="creator" autoComplete="off" spellCheck={false} placeholder="Paste Wallet B’s public address" value={creator} onChange={e=>edit('creator',e.target.value.trim())}/>
              <p className={'hint '+(bError||vault?'warn':'')}>{bError|| (vault?'Off-curve address. Confirm you control this vault through its program.':'LaunchLab records B as creator. Pump.fun may display A as DEV.')}</p>
            </section>
          </fieldset>
        </form>
        <aside>
          <div className="summary card">
            <div className="artbox"><Orbit image={artwork?.preview||''} symbol={symbol}/><span className="preview-label">PREVIEW</span></div>
            <div className="summary-inner">
              <div className="token-name"><h2>{name.trim()||'Your token'}</h2><span>${symbol||'SYMBOL'}</span></div>
              <div className="numbers">
                <Pair label="Launch protocol"><span className="ray">⬡</span> Raydium LaunchLab</Pair>
                <Pair label="Migration">CPMM after graduation</Pair>
                <Pair label="Total supply">1,000,000,000</Pair>
                <Pair label="Graduation target">85 SOL</Pair>
                <Pair label="First buy">None</Pair>
                <Pair label="Curve creator fee">{fees?percent(fees.creator):'—'}</Pair>
              </div>
              <div className="fee-note"><Fingerprint size={18}/><span>Creator attribution is separate from reward payments. <button onClick={()=>show('help')}>View fees</button></span></div>
              {networkError&&<><Notice message={networkError}/><button className="accent" onClick={load}>Retry connection</button></>}
              {!panel&&<Notice message={error}/>}
              <button className="primary" disabled={!!busy} onClick={start}>
                {busy?<><LoaderCircle className="spin"/>{busy}…</>:wallet?<>Review launch<ArrowRight/></>:<><Wallet/>Connect Wallet A</>}
              </button>
              <p className="bottom-note"><ShieldCheck/>Review the SOL cost before signing</p>
            </div>
          </div>
        </aside>
      </div>
      <footer><span><Zap size={14}/>Powered by Raydium LaunchLab</span><a href={'https://solscan.io/account/'+PLATFORM.toBase58()} target="_blank" rel="noreferrer">Platform on Solscan <ArrowUpRight/></a></footer>
    </main>}
    {panel==='wallet'&&<Modal title={wallet?'Deployment wallet':'Connect Wallet A'} close={busy?undefined:()=>show(null)}>
      {wallet?<><p className="sub">{wallet.name} · Solana mainnet</p><Address label="Payer" value={wallet.key.toBase58()}/><button className="secondary" onClick={disconnect}>Disconnect</button></>:
      <><p className="sub">Choose a browser wallet. Only A connects. Keep your recovery phrase and private keys in your wallet.</p>
        {choices.map((c,i)=><button key={c.name+i} disabled={!!busy} className="choice" onClick={()=>connect(c)}><Wallet/>{c.name}<ArrowRight/></button>)}
        {!choices.length&&<><p className="status">No compatible extension detected. Open this page in a browser with a Solana wallet that supports signing and sending.</p>
          <div className="links"><a href="https://phantom.com/download" target="_blank" rel="noreferrer">Get Phantom <ArrowUpRight/></a><a href="https://www.solflare.com/" target="_blank" rel="noreferrer">Get Solflare <ArrowUpRight/></a></div>
          <button className="secondary" onClick={()=>setChoices(available())}>Check again</button></>}
        <Notice message={error}/></>}
    </Modal>}
    {panel==='metadata'&&<Metadata upload={allowUpload} artwork={artwork} name={name} symbol={symbol} edit={edit} close={()=>show(null)}
      onReady={(uri,asset)=>{setDraft({...draft,uri});setArtwork(asset);setPublished(true);show(null)}}/>}
    {panel==='review'&&review&&<LaunchReview review={review} busy={!!busy} error={error} close={()=>show(null)} refresh={start} onSend={submit}/>}
    {panel==='history'&&<Modal title="Launches" close={()=>show(null)}>
      <p className="sub">The last 30 wallet submissions on this browser. Reopen a receipt to verify its mainnet status.</p>
      {history.length?history.map(r=><button key={r.mint} className="choice" onClick={()=>openReceipt(r)}><Coins/>${r.symbol} <code>{short(r.mint)}</code><ArrowRight/></button>):
        <div className="empty"><CopyPlus size={30}/><strong>No launches yet</strong><button className="secondary" onClick={()=>show(null)}>Create a token</button></div>}
    </Modal>}
    {panel==='receipt'&&selected&&<ReceiptView item={selected} close={()=>show(null)}/>}
    {panel==='help'&&<Modal title="How it works" close={()=>show(null)}>
      <p className="sub">Relay is an independent interface to the letsbonk.fun configuration on Raydium LaunchLab. Launches are real and public.</p>
      <h3>1. Set your token details</h3><p className="sub">Publish your image and metadata with Pinata or enter a permanent public JSON link. The metadata URI is written on-chain and cannot be edited here.</p>
      <h3>2. Choose the two wallets</h3><p className="sub">A funds creation. B is the creator at initialization and stays disconnected. This does not set a CTO delegate. Pump.fun can show A as DEV. The launch cannot set its data source, program label, platform label or DEV profile.</p>
      <h3>3. Review and sign</h3><p className="sub">A new mint key is generated in this tab. After a mainnet simulation, review the cost. The app signs only for the new mint. Your wallet authorizes and broadcasts the launch. No automatic purchase.</p>
      <div className="numbers">
        <Pair label="Platform fee on curve">{fees?percent(fees.platform):'—'}</Pair>
        <Pair label="Protocol fee on curve">{fees?percent(fees.protocol):'—'}</Pair>
        <Pair label="Creator fee on curve">{fees?percent(fees.creator):'—'}</Pair>
        <Pair label="Sale / migration">79.31% / 20.69%</Pair>
        <Pair label="Launch instruction">initialize_v2</Pair>
        <Pair label="Migration">Raydium CPMM</Pair>
      </div>
      <p className="hint">New launches start on the curve. LaunchLab disabled the original initialize instruction and AMM V4 for new tokens. <a className="accent" href="https://docs.raydium.io/products/launchlab/instructions" rel="noreferrer" target="_blank">Raydium rules ↗</a></p>
      <p className="hint">Six decimals · fixed supply · no vesting. No guarantee of royalties, listing or a specific explorer label. {network?'Config read at slot '+network.slot+'.':''}</p>
      <Address label="Platform configuration" value={PLATFORM.toString()}/>
    </Modal>}
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
