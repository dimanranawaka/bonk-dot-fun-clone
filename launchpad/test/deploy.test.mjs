import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {PublicKey} from '@solana/web3.js'
import {MAINNET} from '../src/protocol.ts'
import {CAP,FEE,LOADER,CHUNK,releasePlan,messages} from '../src/loader.ts'
import {checkedWires,budget,quote,verifyDeployment} from '../deploy.mjs'

const payer=new PublicKey(Buffer.alloc(32,1))
const id=await PublicKey.createWithSeed(payer,'relay-curve-v1',LOADER)
const code=Buffer.concat([Buffer.from('7f454c46','hex'),Buffer.alloc(CHUNK*3,5)])
const release={id:String(id),code:code.toString('base64'),bytes:code.length,sha:createHash('sha256').update(code).digest('hex')}
const plan=await releasePlan(payer,release)
const rent={program:422300,data:791918075,buffer:791897475}
const account=(bytes,executable=false)=>({owner:String(LOADER),executable,lamports:rent.buffer,data:[bytes.toString('base64'),'base64']})

test('mainnet rent and base fees are counted once, with retry fees kept against the limit',async()=>{
  const fees=Object.fromEntries([[36,rent.program],[307413,rent.data],[307405,rent.buffer]])
  const q=await quote(async(method,params)=>method==='getGenesisHash'?MAINNET:fees[params[0]],307368)
  assert.equal(q.count,316)
  assert.equal(q.estimated,793920375)
  assert.equal(budget(rent,0,0,314,false).remaining,q.estimated)
  assert.equal(budget(rent,FEE,rent.buffer,314,true).estimated,q.estimated)
  assert.equal(budget(rent,FEE,rent.buffer,314,true).remaining,q.estimated-rent.buffer-FEE)
  assert.ok(budget(rent,8_000_000,rent.buffer,0,true).estimated+FEE>CAP)
  await assert.rejects(quote(async()=> 'different chain',307368),/mainnet/)
  assert.throws(()=>budget(rent,-1,0,0,false))
})
test('release is bound to the payer, public ID, ELF bytes and hash',async()=>{
  await assert.rejects(releasePlan(PublicKey.default,release),/belong/)
  await assert.rejects(releasePlan(payer,{...release,sha:'0'.repeat(64)}),/digest/)
  await assert.rejects(releasePlan(payer,{...release,bytes:1}),/Invalid compiled/)
})
test('resume skips identical chunks and rejects a substituted buffer authority',()=>{
  const header=Buffer.alloc(37)
  header.writeUInt32LE(1);header[4]=1;payer.toBuffer().copy(header,5)
  const raw=Buffer.concat([header,code])
  assert.deepEqual(plan.remaining(null),plan.offsets)
  assert.deepEqual(plan.remaining(account(raw)),[])
  raw[37+CHUNK]^=1
  assert.deepEqual(plan.remaining(account(raw)),[CHUNK])
  raw[5]^=1
  assert.throws(()=>plan.remaining(account(raw)),/authority/)
})
test('only the exact reviewed messages with Wallet A signatures may leave the server',()=>{
  for(const step of ['start','upload','finish','recover']){
    const a={step,hash:String(PublicKey.default),offsets:[0],rent}
    const tx=messages(plan,a)[0]
    const bytes=tx.serialize({verifySignatures:false,requireAllSignatures:false})
    assert.ok(bytes.length<=1232)
    assert.equal(tx.compileMessage().header.numRequiredSignatures,1)
    assert.ok(tx.feePayer.equals(payer))
    assert.throws(()=>checkedWires(plan,a,[bytes.toString('base64')]),/signature/)
    assert.throws(()=>checkedWires(plan,{...a,hash:String(id)},[bytes.toString('base64')]),/changed/)
    assert.throws(()=>checkedWires(plan,a,[]),/Incomplete/)
  }
  assert.throws(()=>plan.upload(String(id),2),/position/)
})
test('binding a live release requires finalized loader data, authority and exact code',()=>{
  const program=account(Buffer.concat([Buffer.from([2,0,0,0]),plan.data.toBuffer()]),true)
  const bytes=Buffer.concat([Buffer.alloc(45),code])
  bytes.writeUInt32LE(3);bytes[12]=1;payer.toBuffer().copy(bytes,13)
  verifyDeployment(plan,program,account(bytes))
  bytes[13]^=1
  assert.throws(()=>verifyDeployment(plan,program,account(bytes)),/authority/)
  bytes[13]^=1;bytes[45]^=1
  assert.throws(()=>verifyDeployment(plan,program,account(bytes)),/deployed code/)
})
