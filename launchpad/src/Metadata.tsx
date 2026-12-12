import { useRef, useState } from 'react'
import { Download, LoaderCircle, UploadCloud } from 'lucide-react'
import { api } from './mainnet.ts'
import { bytes, check, metadataUri, publicUri } from './protocol.ts'
import { Modal, Notice, errorText } from './shared.tsx'

export type Artwork = {preview:string; filename:string; description:string; publicImage:string}
type Details = {name:string;symbol:string;edit:(field:'name'|'symbol',value:string)=>void}

export function TokenFields({name,symbol,edit,prefix=''}:Details & {prefix?:string}) {
  return <div className="fields">
    <label htmlFor={prefix+'name'}>Token name <small className={bytes(name)>32?'warn':''}>{bytes(name)}/32</small>
      <input id={prefix+'name'} value={name} onChange={e=>edit('name',e.target.value)} autoComplete="off" placeholder="e.g. Solar Drift" maxLength={32}/></label>
    <label htmlFor={prefix+'symbol'}>Symbol
      <span className="symbol"><i>$</i><input id={prefix+'symbol'} value={symbol} onChange={e=>edit('symbol',e.target.value.toUpperCase().replace(/^[\s$]+/,''))} autoComplete="off" placeholder="DRIFT" maxLength={10}/></span></label>
  </div>
}

export function Metadata({name,symbol,edit,artwork,onReady,close,upload}:Details & {
  artwork:Artwork|null;upload:boolean;onReady:(uri:string,artwork:Artwork)=>void;close:()=>void
}){
  const [description,setDescription]=useState(artwork?.description||'')
  const [image,setImage]=useState(artwork?.preview||'')
  const [filename,setFilename]=useState(artwork?.filename||'')
  const [link,setLink]=useState(artwork?.publicImage||'')
  const [confirm,setConfirm]=useState(false)
  const [publish,setPublish]=useState(upload)
  const [busy,setBusy]=useState(false)
  const [reading,setReading]=useState(false)
  const [dragging,setDragging]=useState(false)
  const [error,setError]=useState('')
  const [done,setDone]=useState(false)
  const selection=useRef(0)
  function changed(){
    setConfirm(false);setDone(false);setError('')
  }
  function pick(file?:File) {
    if(!file || busy)return
    const id=++selection.current
    changed();setImage('');setFilename('');setLink('');setReading(false)
    if(!file.size || file.size>3*1024*1024 || !['image/png','image/jpeg','image/webp'].includes(file.type)){
      setError('Choose a PNG, JPEG or WebP up to 3 MB.');return
    }
    setReading(true)
    const r=new FileReader()
    const failed=()=>{if(id===selection.current){setReading(false);setError('This image could not be opened. Choose another file.')}}
    r.onerror=failed
    r.onload=async()=>{
      const preview=new Image()
      preview.src=String(r.result)
      try {
        await preview.decode()
        if(id!==selection.current)return
        setImage(preview.src);setFilename(file.name);setReading(false)
      } catch {failed()}
    }
    r.readAsDataURL(file)
  }
  async function save(){
    if(busy || reading)return
    setError('')
    try {
      const token={name:name.trim(),symbol:symbol.trim(),description}
      check(token.name && bytes(token.name)<=32 && token.symbol && bytes(token.symbol)<=10 && !/\s/.test(token.symbol),
        'Enter a name of up to 32 bytes and a symbol of up to 10 bytes without spaces.')
      if(publish) {
        check(image && confirm,'Choose an image and confirm the public upload.')
        setBusy(true)
        const result=await api<{uri:string;image:string}>('publish',{...token,image:image.split(',')[1],confirm})
        publicUri(result.image)
        onReady(metadataUri(result.uri),{preview:image,filename,description,publicImage:result.image})
      }else{
        publicUri(link)
        const blob=new Blob([JSON.stringify({...token,image:link},null,2)],{type:'application/json'})
        const a=document.createElement('a')
        a.href=URL.createObjectURL(blob);a.download='metadata.json';a.click()
        setTimeout(()=>URL.revokeObjectURL(a.href),5000);setDone(true)
      }
    } catch(err){setError(errorText(err))}
    finally{setBusy(false)}
  }
  return <Modal title={upload?'Image & metadata':'Create metadata'} close={busy?undefined:close}>
    {upload&&<div className="switch">
      <button disabled={busy} aria-pressed={publish} className={publish?'selected':''} onClick={()=>{changed();setPublish(true)}}>Publish to IPFS</button>
      <button disabled={busy} aria-pressed={!publish} className={!publish?'selected':''} onClick={()=>{changed();setPublish(false)}}>Export JSON</button></div>}
    <fieldset disabled={busy}>
      <TokenFields name={name} symbol={symbol} prefix="meta-" edit={(key,value)=>{changed();edit(key,value)}}/>
      {publish?<label className={'drop'+(dragging?' dragging':'')}
        onDragOver={e=>{e.preventDefault();if(!busy)setDragging(true)}}
        onDragLeave={()=>setDragging(false)}
        onDrop={e=>{e.preventDefault();setDragging(false);pick(e.dataTransfer.files[0])}}>
        {image?<img src={image} width="70" height="70" alt="Selected token"/>:<UploadCloud size={26}/>}
        <span>{reading?'Loading preview…':image?filename:'Drop an image or choose a file'}</span>
        <span className="hint">{image?'Click to replace image':'PNG, JPEG or WebP · Up to 3 MB'}</span>
        <input aria-label="Choose token image" type="file" accept="image/png,image/jpeg,image/webp"
          onChange={e=>{pick(e.target.files?.[0]);e.target.value=''}}/>
      </label>:<label>Public image URL<input type="url" placeholder="https://…/logo.png" autoComplete="off" value={link} onChange={e=>{changed();setLink(e.target.value.trim())}}/></label>}
      <label>Description<small>{description.length}/500</small><textarea aria-label="Description" rows={3} maxLength={500} value={description}
        onChange={e=>{changed();setDescription(e.target.value)}} placeholder="Describe your token"/></label>
      {!publish && <p className="hint">Host the downloaded JSON on IPFS or your own HTTPS site, then paste its public link into the form. {upload?'':'Set PINATA_JWT in .env.local and refresh to enable direct uploads.'}</p>}
      {publish && <label className="consent"><input type="checkbox" checked={confirm} disabled={!image} onChange={e=>setConfirm(e.target.checked)}/>Publish my original image and token details publicly on IPFS using my Pinata storage. This step only creates the metadata link.</label>}
      <Notice message={error}/>
      <button className="primary" disabled={busy||reading||(publish&&(!image||!confirm))} onClick={save}>
        {busy?<LoaderCircle className="spin"/>:publish?<UploadCloud/>:<Download/>}
        {busy?'Publishing to Pinata…':publish?'Publish image & metadata':'Download metadata.json'}</button>
      {done && <button className="secondary" onClick={close}>Return to launch</button>}
    </fieldset>
  </Modal>
}
