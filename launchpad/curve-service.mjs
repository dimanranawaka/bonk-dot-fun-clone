import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

const root=fileURLToPath(new URL('../',import.meta.url))
const script=join(root,'independent','test','preview.py')
export function curveConfig(){
  const {RELAY_PROGRAM_ID:id,RELAY_PROGRAM_SHA256:sha,RELAY_PROGRAM_BYTES:size}=process.env
  if(id||sha||size){
    if(!id||!/^[a-fA-F0-9]{64}$/.test(sha||'')||!Number.isSafeInteger(Number(size))||Number(size)<1)
      return {mode:'unavailable',reason:'The deployment configuration is incomplete.'}
    return {mode:'mainnet',id,sha:sha.toLowerCase(),bytes:Number(size)}
  }
  const ready=['fixtures/snapshot.json','sbpf-solana-solana/release/relay_curve.so'].every(
    path=>existsSync(join(root,'independent','target',path)))
  return ready ? {mode:'local'} : {mode:'unavailable',reason:'Build the independent program and download the public VM fixtures first.'}
}

// No deployment credentials or other server settings are inherited by the offline VM.
let child, current
function start(){
  const env={PYTHONPATH:join(root,'.local-tools','vm'),PYTHONDONTWRITEBYTECODE:'1'}
  for(const name of ['PATH','SystemRoot','USERPROFILE','LOCALAPPDATA','TEMP','TMP','HOME']){
    if(process.env[name])env[name]=process.env[name]
  }
  const windows=process.platform==='win32'
  const worker=spawn(windows?'py.exe':'python3',windows?['-3',script]:[script],{
    cwd:root,env,stdio:['pipe','pipe','ignore'],windowsHide:true
  })
  child=worker
  function fail(){
    if(child!==worker)return
    child=undefined
    if(current)current({error:'Local VM unavailable. Check Python, solders and the compiled program.'})
  }
  worker.on('error',fail)
  worker.stdin.on('error',fail)
  worker.on('exit',fail)
  createInterface({input:worker.stdout}).on('line',line=>{
    if(child!==worker||!current)return
    try{current(JSON.parse(line))}catch{fail()}
  })
}
export async function localCurve(req){
  if(curveConfig().mode!=='local')return {error:'Local VM mode is disabled.'}
  if(current)return {error:'The local VM is busy. Try again shortly.'}
  if(!child)start()
  return new Promise(resolve=>{
    const timer=setTimeout(()=>{
      child?.kill()
      child=undefined
      current?.({error:'Local VM did not respond. Retry with a fresh preview.'})
    },18000)
    current=result=>{clearTimeout(timer);current=undefined;resolve(result)}
    child.stdin.write(JSON.stringify(req)+'\n')
  })
}
