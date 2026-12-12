import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Check, Copy, X, AlertCircle } from 'lucide-react'
export const short = (s:string)=>s.length>15?s.slice(0,6)+'…'+s.slice(-5):s
export const fmt = (n:number)=>(n/1e9).toFixed(9).replace(/\.?0+$/,'')+' SOL'
export const errorText = (err:unknown)=>err instanceof Error?err.message:'Unable to complete this action.'
export function Notice({message}:{message:string}){
  if(!message) return null
  return <div className="notice" role="alert"><AlertCircle size={16}/><span>{message}</span></div>
}
export function Modal({title,close,children}:{title:string;close?:(()=>void);children:ReactNode}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const el=ref.current!
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog ref={ref} aria-label={title} onCancel={e=>{e.preventDefault(); close?.()}}>
    <div className="modal-body"><div className="modal-heading"><h2>{title}</h2>
      {close && <button type="button" className="icon-btn" aria-label="Close" onClick={close}><X size={20}/></button>}
    </div>{children}</div>
  </dialog>
}
export function Address({label,value}:{label:string;value:string}){
  const [copied,setCopied]=useState(false)
  return <div className="address"><span>{label}</span><div><code>{value}</code>
    <button type="button" aria-label={'Copy '+label} className="icon-btn" onClick={async()=>{
      try {await navigator.clipboard.writeText(value);setCopied(true);setTimeout(()=>setCopied(false),1500)}
      catch {setCopied(false)}
    }}>{copied?<Check size={15}/>:<Copy size={15}/>}</button></div></div>
}
export function Pair({label,children}:{label:string;children:ReactNode}){
  return <div className="pair"><span>{label}</span><strong>{children}</strong></div>
}
