import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { ComputeBudgetProgram, PublicKey, Transaction } from '@solana/web3.js'
import bs58 from 'bs58'
import {
  addresses, CONFIG, createLaunch, INIT_V2, metadataUri, PLATFORM, PROGRAM, publicWallet, QUOTE, poolStage,
  SALE, SUPPLY, TARGET, validateToken, verifyPool
} from '../src/protocol.ts'
import { matchReceipt } from '../src/receipt.ts'

// Deterministic public bytes. No signing keys, historical tokens, RPC or connected wallets.
function key(label:string) {
  for(let i=0;;i++){
    const b=createHash('sha256').update(label+String(i)).digest()
    if(PublicKey.isOnCurve(b))return new PublicKey(b)
  }
}
const payer=key('payer'), mint=key('mint'), creator=key('creator'), blockhash=String(key('block'))
const draft={name:'Orbit ☼',symbol:'ORB',uri:'https://example.com/orbit.json',creator:String(creator)}
const a=addresses(mint)

test('payer and mint are the only required signatures, B is read-only, no purchase',()=>{
  const {tx,pool,metadata}=createLaunch(draft,payer,mint,blockhash)
  assert.deepEqual(tx.instructions.map(i=>String(i.programId)),[ComputeBudgetProgram.programId,ComputeBudgetProgram.programId,PROGRAM].map(String))
  assert.equal(String(pool),String(a.pool))
  assert.equal(String(metadata),String(a.metadata))
  const ix=tx.instructions[2]
  assert.equal(ix.keys.length,18)
  assert.deepEqual(ix.keys.slice(0,4).map(k=>String(k.pubkey)),[payer,creator,CONFIG,PLATFORM].map(String))
  assert.equal(ix.keys[1].isSigner,false)
  assert.equal(ix.keys[1].isWritable,false)
  assert.deepEqual(ix.keys.filter(k=>k.isSigner).map(k=>String(k.pubkey)),[payer,mint].map(String))
  const wire=tx.serialize({requireAllSignatures:false,verifySignatures:false})
  assert.ok(wire.length<=1232)
  const parsed=Transaction.from(wire)
  assert.equal(String(parsed.feePayer),String(payer))
  assert.ok(parsed.signatures.every(s=>s.signature===null))
  const msg=parsed.compileMessage()
  const b=msg.accountKeys.findIndex(k=>k.equals(creator))
  assert.ok(b>=msg.header.numRequiredSignatures && !msg.isAccountWritable(b))
})

test('initialize_v2 uses the given UTF-8 metadata, fixed amounts, CPMM and no vesting',()=>{
  const d=createLaunch(draft,payer,mint,blockhash).tx.instructions[2].data
  assert.deepEqual(d.subarray(0,8),createHash('sha256').update('global:initialize_v2').digest().subarray(0,8))
  assert.equal(d[8],6)
  let i=9
  for(const text of [draft.name,draft.symbol,draft.uri]){
    const length=d.readUInt32LE(i)
    i+=4
    assert.equal(d.toString('utf8',i,i+length),text)
    i+=length
  }
  assert.equal(d[i++],0)
  for(const n of [1_000_000_000_000_000n,793_100_000_000_000n,85_000_000_000n]){
    assert.equal(d.readBigUInt64LE(i),n)
    i+=8
  }
  assert.equal(d[i++],1)
  assert.deepEqual(d.subarray(i),Buffer.alloc(25))
})

test('distinct identities, public addresses and byte limits are enforced',()=>{
  for(const b of [String(payer),String(mint),String(CONFIG),String(creator)+'111','',String(PublicKey.default)]){
    assert.throws(()=>createLaunch({...draft,creator:b},payer,mint,blockhash))
  }
  assert.throws(()=>publicWallet('z'.repeat(44)))
  assert.throws(()=>validateToken({...draft,name:'👋'.repeat(9)},payer))
  assert.throws(()=>validateToken({...draft,symbol:'BAD TICKER'},payer))
  assert.throws(()=>validateToken({...draft,symbol:'€'.repeat(4)},payer))
  assert.throws(()=>validateToken(draft,a.pool))
})

test('reject private, image-only, credential-bearing and overlong JSON links',()=>{
  for(const u of ['javascript:0','http://example.com','https://127.0.0.1/t','https://192.168.1.1/t',
    'https://user@example.com/t','https://x.com/t?access_token=','https://x.com/t.png',
    'https://x.com/t#part','https://x.com/'+'a'.repeat(200)]){
    assert.throws(()=>metadataUri(u))
  }
  assert.equal(metadataUri(draft.uri),draft.uri)
  const uri='ipfs://bafy'+'a'.repeat(55)+'/metadata.json'
  assert.equal(metadataUri(uri),uri)
})

function poolData(){
  const d=Buffer.alloc(429)
  Buffer.from('f7ede3f5d7c3de46','hex').copy(d)
  d[18]=6;d[20]=1
  d.writeBigUInt64LE(SUPPLY,21);d.writeBigUInt64LE(SALE,29);d.writeBigUInt64LE(TARGET,69)
  ;[CONFIG,PLATFORM,mint,QUOTE,a.base,a.quote,creator].forEach((k,i)=>k.toBuffer().copy(d,141+i*32))
  return {owner:String(PROGRAM),data:[d.toString('base64'),'base64'] as [string,'base64'],executable:false,lamports:1}
}
test('pool proof binds the selected creator, mint, program, vaults and route',()=>{
  const pool=poolData()
  assert.equal(verifyPool(pool,mint,creator),String(creator))
  assert.throws(()=>verifyPool(pool,mint,payer))
  assert.throws(()=>verifyPool(pool,payer,creator))
  assert.throws(()=>verifyPool({...pool,owner:String(payer)},mint,creator))
  for(const i of [0,18,20,21,29,69,141,173,205,237,269,301,333]){
    const d=Buffer.from(pool.data[0],'base64')
    d[i]^=1
    assert.throws(()=>verifyPool({...pool,data:[d.toString('base64'),'base64']},mint,creator))
  }
})

test('graduation is read from pool status independently of the migration destination',()=>{
  const pool=poolData()
  const bytes=Buffer.from(pool.data[0],'base64')
  for(const [i,value] of ['On curve','Awaiting migration','Graduated','Unknown'].entries()){
    bytes[17]=i
    assert.equal(poolStage({...pool,data:[bytes.toString('base64'),'base64']}),value)
  }
  assert.throws(()=>poolStage(null))
})

test('receipt requires transaction success, matching signature, LaunchLab roles and pool proof',()=>{
  const receipt={mint:String(mint),payer:String(payer),creator:String(creator),symbol:draft.symbol,
    signature:'synthetic-receipt',lastValidBlockHeight:100}
  const ix=createLaunch(draft,payer,mint,blockhash).tx.instructions[2]
  const accountKeys=ix.keys.map(k=>({pubkey:String(k.pubkey),signer:k.isSigner,writable:k.isWritable}))
  const init={programId:String(PROGRAM),accounts:accountKeys.map(k=>k.pubkey),data:bs58.encode(INIT_V2)}
  const v={slot:90,meta:{err:null},transaction:{signatures:[receipt.signature],message:{accountKeys,instructions:[init]}}}
  assert.equal(matchReceipt(v,receipt,poolData()),90)
  for(const i of [2,3]){
    const old=init.accounts[i]
    init.accounts[i]=String(payer)
    assert.throws(()=>matchReceipt(v,receipt,poolData()))
    init.accounts[i]=old
  }
  assert.throws(()=>matchReceipt({...v,meta:{err:'failed'}},receipt,poolData()))
  assert.throws(()=>matchReceipt(v,{...receipt,signature:'another'},poolData()))
  assert.throws(()=>matchReceipt(v,receipt,null))
  accountKeys[1].signer=true
  assert.throws(()=>matchReceipt(v,receipt,poolData()))
  accountKeys[1].signer=false
  init.accounts[1]=String(payer)
  assert.throws(()=>matchReceipt(v,receipt,poolData()))
})
