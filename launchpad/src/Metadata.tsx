import { useState } from 'react'
import { Download, UploadCloud } from 'lucide-react'
import { api } from './mainnet.ts'
import { bytes, check, publicUri } from './protocol.ts'
import { Modal, Notice, errorText } from './shared.tsx'

export function Metadata({name,symbol,onReady,close,upload}:{
  name:string;symbol:string;upload:boolean;onReady:(uri:string,preview:string)=>void;close:()=>void
}){
  const [desc,setDesc]=useState('')
  const [image,setImage]=useState('')
  const [link,setLink]=useState('')
  const [confirm,setConfirm]=useState(false)
  const [publish,setPublish]=useState(upload)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [done,setDone]=useState(false)
  function pick(file?:File) {
    setError('');setImage('');setConfirm(false)
    if(!file)return
    if(file.size>3*1024*1024 || !['image/png','image/jpeg','image/webp'].includes(file.type)){
      setError('Choose a PNG, JPEG or WebP up to 3 MB.');return
    }
    const r=new FileReader()
    r.onload=()=>setImage(String(r.result));r.onerror=()=>setError('Unable to read this image.')
    r.readAsDataURL(file)
  }
  async function save(){
    setError('')
    try {
      check(name && bytes(name)<=32 && symbol && bytes(symbol)<=10,'First enter the token name and symbol in the launch form.')
      if(publish) {
        check(image && confirm,'Choose an image and confirm the public upload.')
        setBusy(true)
        const {uri}=await api<{uri:string}>('publish',{name,symbol,description:desc,image:image.split(',')[1],confirm})
        onReady(uri,image)
      }else{
        publicUri(link)
        const blob=new Blob([JSON.stringify({name,symbol,description:desc,image:link},null,2)],{type:'application/json'})
        const a=document.createElement('a')
        a.href=URL.createObjectURL(blob);a.download='metadata.json';a.click()
        setTimeout(()=>URL.revokeObjectURL(a.href),5000);setDone(true)
      }
    } catch(err){setError(errorText(err))}
    finally{setBusy(false)}
  }
  return <Modal title="Create metadata" close={busy?undefined:close}>
    <p className="sub">The public JSON describes your token and links to its artwork. The launch stores its URI on-chain.</p>
    {upload&&<div className="switch">
      <button disabled={busy} className={publish?'selected':''} onClick={()=>setPublish(true)}>Publish to IPFS</button>
      <button disabled={busy} className={!publish?'selected':''} onClick={()=>setPublish(false)}>Export JSON</button></div>}
    <fieldset disabled={busy}>
      <PairLabel name={name} symbol={symbol}/>
      {publish?<label className="drop">
        {image?<img src={image} width="54" height="54" alt="Selected token"/>:<UploadCloud size={22}/>}
        Choose token image <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>pick(e.target.files?.[0])}/>
      </label>:<label>Public image URL<input type="url" placeholder="https://…/logo.png" autoComplete="off" value={link} onChange={e=>setLink(e.target.value.trim())}/></label>}
      <label>Description<textarea rows={3} maxLength={500} value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Describe your token"/></label>
      {!publish && <p className="hint">Upload your image first. Download the JSON here, host it on IPFS or your own HTTPS site, then paste its public link into the form. {upload?'':'Direct IPFS uploads can be enabled with Pinata in the server settings.'}</p>}
      {publish && <label className="consent"><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/>I want to publish this image and metadata publicly on IPFS through Pinata. This can use my storage quota.</label>}
      <Notice message={error}/>
      <button className="primary" onClick={save}>{publish?<UploadCloud/>:<Download/>}{busy?'Publishing…':publish?'Publish metadata':'Download metadata.json'}</button>
      {done && <button className="secondary" onClick={close}>Return to launch</button>}
    </fieldset>
  </Modal>
}
function PairLabel({name,symbol}:{name:string;symbol:string}){
  return <div className="token-mini">{name&&symbol?name+' · $'+symbol:'Enter a name and symbol in the launch form first.'}</div>
}
