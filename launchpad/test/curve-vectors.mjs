// Offline browser ABI vectors. No signing key and no network transport.
import {PublicKey,Transaction} from '@solana/web3.js'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {LOCAL_PROGRAM, curveAddresses, marketAccounts, instructions, ata, quoteTrade, ID} from '../src/curve.ts'
const id=process.argv[2]?new PublicKey(process.argv[2]):LOCAL_PROGRAM
import {SALE,TARGET} from '../src/protocol.ts'
const pk=label=>{
  for(let i=0;;i++){
    const key=createHash('sha256').update('relay-fixture-'+label+i).digest()
    if(PublicKey.isOnCurve(key))return new PublicKey(key)
  }
}
for(const [name,tag] of Object.entries(ID)){
  const namespace=name==='Curve'?'account:':'global:'
  assert.equal(createHash('sha256').update(namespace+name).digest('hex').slice(0,16),tag)
}
const [a,b,c,user,mint,market]=['a','b','c','user','mint','market'].map(pk)
const accounts=curveAddresses(id,mint), ray=marketAccounts(market,accounts.cash)
const keys={a,b,c,user,mint,market,id,...accounts,...ray,userTokens:ata(user,mint)}
const state={mint,deployer:a,beneficiary:b,pending:1n,stage:0,reserve:0n}
const wires={}
function vector(name,payer,action,overrides={},modify=()=>{}){
  const ops=instructions(id,payer,mint,action,{...state,...overrides})
  modify(ops.at(-1))
  const tx=new Transaction({feePayer:payer,recentBlockhash:pk(name).toBase58()}).add(...ops)
  const wire=tx.serialize({verifySignatures:false,requireAllSignatures:false})
  assert.ok(tx.signatures.every(s=>!s.signature)&&wire.length<=1232)
  wires[name]=wire.toString('base64')
}
const launch={kind:'launch',draft:{name:'Relay Example',symbol:'REL',creator:String(b),uri:'https://example.com/metadata.json'},bps:100}
vector('launch',a,launch)
vector('sameRole',a,launch,{},ix=>{ix.keys[1].pubkey=a})
const count=100_000_000_000_000n,sell=25_000_000_000_000n
const buyQuote=quoteTrade(0n,true,count,100)
const sellQuote=quoteTrade(count,false,sell,100)
const remaining=SALE-(count-sell)
const finalQuote=quoteTrade(count-sell,true,remaining,100)
const buy={kind:'buy',units:count,limit:buyQuote.user}
vector('buy',user,buy)
vector('lowLimit',user,{...buy,limit:buy.limit-1n})
vector('sell',user,{kind:'sell',units:sell,limit:sellQuote.user})
vector('wrongTo',user,{kind:'settle'},{},ix=>{ix.keys[2].pubkey=user})
vector('notAdmin',user,{kind:'reassign',next:c},{deployer:user})
vector('change',a,{kind:'reassign',next:c})
const next={beneficiary:c}
vector('finalBuy',user,{kind:'buy',units:remaining,limit:finalQuote.user},next)
vector('payout',user,{kind:'settle'},next)
vector('deposit',user,{kind:'fund_rewards',lamports:10_000_000n},next)
const grad={kind:'graduate',budget:400_000_000n,market}
const ready={...next,stage:1,reserve:TARGET}
vector('graduate',user,grad,ready)
vector('fakeAmm',user,grad,ready,ix=>{ix.keys[7].pubkey=ix.keys[18].pubkey})
vector('wrongFee',user,grad,ready,ix=>{ix.keys[16].pubkey=a})
vector('tinyBudget',user,{...grad,budget:1n},ready)
console.log(JSON.stringify({keys,wires,buyQuote,sellQuote,finalQuote},(_,v)=>typeof v==='bigint'?Number(v):v))
