import {PublicKey} from '@solana/web3.js'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'

const root=fileURLToPath(new URL('../',import.meta.url))
const portable=join(root,'.local-tools')
const loader=new PublicKey('BPFLoaderUpgradeab1e11111111111111111111111')
const run=promisify(execFile)
const windows=process.platform==='win32'
const binary=join(root,'independent','target','compact','sbpf-solana-solana','release','relay_curve.so')
let building=false

function buildEnvironment(id){
  const env={RELAY_BUILD_PROGRAM_ID:id,CARGO_BUILD_JOBS:'5',CARGO_PROFILE_RELEASE_OPT_LEVEL:'z',
    CARGO_PROFILE_RELEASE_STRIP:'symbols',CARGO_PROFILE_RELEASE_PANIC:'abort',
    PYTHONDONTWRITEBYTECODE:'1',PYTHONPATH:join(portable,'vm')}
  for(const name of ['PATH','SystemRoot','USERPROFILE','LOCALAPPDATA','TEMP','TMP','HOME','LIB','CARGO_HOME','RUSTUP_HOME','VIRTUAL_ENV']){
    if(process.env[name])env[name]=process.env[name]
  }
  if(windows&&existsSync(join(portable,'anza','rust','bin','cargo.exe'))){
    env.PATH=[join(portable,'anza','rust','bin'),join(portable,'anza','llvm','bin'),env.PATH].join(';')
    env.CARGO_HOME=join(portable,'cargo')
    env.CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER='lld-link.exe'
    env.RUSTC_BOOTSTRAP='1'
    env.LIB=['Contents/VC/Tools/MSVC/14.44.35207/lib/x64','mscrt/Contents/VC/Tools/MSVC/14.44.35207/lib/x64',
      'c/ucrt/x64','c/um/x64'].map(p=>join(portable,'ms',p)).join(';')
  }
  return env
}

// Fixed compiler inputs. The only request parameter is a public wallet address.
export async function buildRelease(payer){
  if(building)throw Error('A release build is already running.')
  if(typeof payer!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(payer))throw Error('Invalid public payer address.')
  let key
  try{key=new PublicKey(payer)}catch{throw Error('Invalid public payer address.')}
  if(key.equals(PublicKey.default)||!PublicKey.isOnCurve(key.toBytes()))throw Error('Use a regular wallet address.')
  const id=String(await PublicKey.createWithSeed(key,'relay-curve-v1',loader))
  if(building)throw Error('A release build is already running.')
  building=true
  try{
    const env=buildEnvironment(id)
    const opts={env,cwd:root,windowsHide:true,timeout:240000,maxBuffer:512000}
    const cargo=windows&&existsSync(join(portable,'anza','rust','bin','cargo.exe'))?
      join(portable,'anza','rust','bin','cargo.exe'):'cargo'
    const {stderr}=await run(cargo,['build','--locked','--offline','--quiet','--manifest-path','independent/Cargo.toml',
      '--target','sbpf-solana-solana','--release','--target-dir','independent/target/compact','--features',
      'mainnet,no-log-ix-name','--config','profile.release.package.crypto-common.opt-level=3'],opts)
    if(/Error:|overflows the maximum|exceeded max offset/i.test(stderr))throw Error('SBF build warning')
    const code=await readFile(binary)
    const sha=createHash('sha256').update(code).digest('hex')
    const test=async(name,...args)=>run(windows?'py.exe':'python3',
      [...(windows?['-3']:[]),'independent/test/'+name+'.py',binary,...args],opts)
    await test('vm',id)
    await test('loader',payer,id)
    if(!(await readFile(binary)).equals(code))throw Error('File changed during verification')
    return {id,sha,bytes:code.length,code:code.toString('base64')}
  }catch{
    throw Error('Release build or VM verification failed. Check the SBF toolchain, dependencies and local fixtures.')
  }finally{building=false}
}
