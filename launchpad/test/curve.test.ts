import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {PublicKey} from '@solana/web3.js'
import {MAINNET,SALE,TARGET} from '../src/protocol.ts'
import type {Account} from '../src/protocol.ts'
import {curveAddresses,decodeCurve,amount,decimal,quoteTrade,reserve,ID,LOCAL_PROGRAM,instructions} from '../src/curve.ts'
import {sampleAddress,verifyProgram} from '../src/curveClient.ts'

test('exact curve units, endpoints, fee rounding and round trips',()=>{
  assert.equal(amount('793100000',6),SALE)
  assert.equal(decimal(amount('0.000000001',9)),'0.000000001')
  for(const invalid of ['1e3','-1','0','1.0000001','1234567890123'])assert.throws(()=>amount(invalid,6))
  assert.equal(reserve(0n),0n)
  assert.equal(reserve(SALE),TARGET)
  assert.equal(quoteTrade(0n,true,SALE,100).user,85_850_000_000n)
  assert.throws(()=>quoteTrade(SALE,true,1n,0))
  assert.throws(()=>quoteTrade(0n,false,1n,0))
  assert.throws(()=>quoteTrade(0n,true,SALE,201))
  for(const rate of [0,1,100,200]){
    for(let i=0n;i<100n;i++){
      const start=i*SALE/100n
      const buy=quoteTrade(start,true,SALE/100n,rate)
      const sell=quoteTrade(buy.next,false,SALE/100n,rate)
      assert.equal(sell.next,start)
      assert.equal(buy.user-sell.user,buy.fee+sell.fee)
      assert.equal(buy.fee,((reserve(buy.next)-reserve(start))*BigInt(rate)+9999n)/10000n)
    }
  }
})

test('independent launch keeps B passive and distinct from the payer and mint',()=>{
  const a=sampleAddress(), b=sampleAddress(), mint=sampleAddress()
  const build=(creator:PublicKey,bps=100)=>instructions(LOCAL_PROGRAM,a,mint,{kind:'launch',bps,
    draft:{name:'Solar Drift',symbol:'DRIFT',uri:'https://example.com/token.json',creator:String(creator)}})
  const launch=build(b).at(-1)!
  assert.deepEqual(launch.keys.filter(k=>k.isSigner).map(k=>String(k.pubkey)),[String(a),String(mint)])
  assert.deepEqual(launch.keys[1],{pubkey:b,isSigner:false,isWritable:false})
  assert.throws(()=>build(a))
  assert.throws(()=>build(mint))
  assert.throws(()=>build(curveAddresses(LOCAL_PROGRAM,mint).cash))
  assert.throws(()=>build(b,201))
})

test('curve record rejects inconsistent wallet roles, stage, reserves and pool',()=>{
  const [mint,a,b]=[sampleAddress(),sampleAddress(),sampleAddress()]
  const raw=Buffer.alloc(229)
  Buffer.from(ID.Curve,'hex').copy(raw)
  for(const [i,key] of [mint,a,b,b].entries())key.toBuffer().copy(raw,8+i*32)
  const decode=(d:Buffer,owner=LOCAL_PROGRAM)=>decodeCurve({owner:String(owner),lamports:1,executable:false,
    data:[d.toString('base64'),'base64']},LOCAL_PROGRAM,mint)
  const c=decode(raw)
  assert.ok(c.deployer.equals(a)&&c.creator.equals(b)&&c.beneficiary.equals(b))
  assert.throws(()=>decode(raw,a))
  for(const offset of [0,8,136,168,208,226]){
    const modified=Buffer.from(raw)
    modified[offset]^=1
    assert.throws(()=>decode(modified))
  }
  const self=Buffer.from(raw)
  a.toBuffer().copy(self,72)
  assert.throws(()=>decode(self))
  assert.throws(()=>instructions(LOCAL_PROGRAM,b,mint,{kind:'reassign',next:sampleAddress()},c))
  assert.throws(()=>instructions(LOCAL_PROGRAM,a,mint,{kind:'graduate',market:sampleAddress(),budget:400_000_000n},c))
})

test('only approved deployed bytes on the expected chain can open the wallet path',async t=>{
  const id=sampleAddress(),loader=new PublicKey('BPFLoaderUpgradeab1e11111111111111111111111')
  const [address]=PublicKey.findProgramAddressSync([id.toBuffer()],loader)
  const binary=Buffer.from('offline fixture')
  const env={local:false as const,id,bytes:binary.length,sha:createHash('sha256').update(binary).digest('hex')}
  let network=MAINNET
  const account=(bytes:Buffer,executable:boolean):Account=>({owner:String(loader),lamports:1,executable,data:[bytes.toString('base64'),'base64']})
  const program=Buffer.concat([Buffer.from([2,0,0,0]),address.toBuffer()])
  const data=Buffer.concat([Buffer.alloc(45),binary,Buffer.alloc(5)])
  data.writeUInt32LE(3)
  t.mock.method(globalThis,'fetch',async(url:string,init:RequestInit)=>{
    assert.equal(url,'/api/rpc')
    const {method,params}=JSON.parse(String(init.body))
    if(method==='getGenesisHash')return Response.json({result:network})
    assert.equal(method,'getAccountInfo')
    assert.equal(params[1].commitment,'finalized')
    const value=params[0]===String(id)?account(program,true):params[0]===String(address)?account(data,false):null
    return Response.json({result:{value}})
  })
  await verifyProgram(env)
  await assert.rejects(verifyProgram({...env,id:LOCAL_PROGRAM}),/local identifier/)
  await assert.rejects(verifyProgram({...env,sha:'0'.repeat(64)}),/hash/)
  data[data.length-1]=1
  await assert.rejects(verifyProgram(env),/length/)
  data[data.length-1]=0
  program[4]^=1
  await assert.rejects(verifyProgram(env),/address/)
  network='wrong'
  await assert.rejects(verifyProgram(env),/network mismatch/)
})
