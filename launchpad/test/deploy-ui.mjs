import {chromium} from 'playwright-core'
import {PublicKey} from '@solana/web3.js'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {LOADER,CHUNK} from '../src/loader.ts'

const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage()
page.setDefaultTimeout(6500)
const root='http://127.0.0.1:'+Number(process.env.PORT||4173)
const payer=new PublicKey(Buffer.alloc(32,1))
const id=String(await PublicKey.createWithSeed(payer,'relay-curve-v1',LOADER))
const code=Buffer.alloc(307368,1)
Buffer.from('7f454c46','hex').copy(code)
const release={id,sha:createHash('sha256').update(code).digest('hex'),code:code.toString('base64'),bytes:code.length}
const rent={program:422300,data:791918075,buffer:791897475}
const quote={rent,bytes:code.length,count:316,estimated:793920375}
const state={rent,step:'start',balance:239360000,missing:314,held:0,estimated:quote.estimated,
  remaining:quote.estimated,waiting:false,slot:1,funded:false,feesReserved:0}
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
// This browser has no extension, private key or route to an RPC. Reject all signing requests.
await page.addInitScript(key=>{
  window.phantom={solana:{isPhantom:true,publicKey:key,connect:async()=>{},disconnect:async()=>{},
    signAllTransactions:async()=>{throw Error('Fixture rejected the approval.')},
    signAndSendTransaction:async()=>{throw Error('Unexpected submission')}}}
},String(payer))
await page.route('**/*',route=>{
  const req=route.request(),url=new URL(req.url())
  if(url.origin!==root)return route.abort()
  if(!url.pathname.startsWith('/api/'))return route.continue()
  const reply=json=>route.fulfill({json})
  if(url.pathname==='/api/features')return reply({upload:false})
  if(url.pathname==='/api/curve-config')return reply({mode:'setup'})
  if(url.pathname==='/api/program'){
    const body=req.postDataJSON()
    if(body.op==='estimate')return reply(quote)
    if(body.op==='build'&&body.payer===String(payer))return reply({release,state})
    if(body.op==='state')return reply(state)
    if(body.op==='review'){
      const step=body.recover?'recover':state.step
      return reply({step,rent,hash:String(PublicKey.default),ticket:'offline',expires:1,fee:5000,
        offsets:step==='upload'?[CHUNK]:[]})
    }
  }
  errors.push('Unexpected request '+url.pathname)
  return route.abort()
})
const btn=name=>page.getByRole('button',{name,exact:true})
const click=name=>btn(name).click()
const approve='Sign and submit this step'
try{
  await page.goto(root+'/#independent')
  await page.getByText('0.793920',{exact:true}).waitFor()
  await click('Connect Wallet A')
  await click('Phantom')
  await click('Prepare release')
  await page.getByText(/Wallet A needs/).waitFor()
  assert.ok(await btn('Review funding').isDisabled())
  state.balance=1_000_000_000
  state.estimated=801000000
  await click('Refresh')
  await page.getByText(/estimate exceeds/).waitFor()
  assert.ok(await btn('Review funding').isDisabled())
  state.estimated=quote.estimated
  await click('Refresh')
  await click('Review funding')
  assert.ok(await btn(approve).isDisabled())
  await page.getByRole('checkbox').check()
  await click(approve)
  await page.getByText('Fixture rejected the approval.').waitFor()
  Object.assign(state,{step:'upload',held:rent.buffer,missing:1,funded:true,remaining:450000})
  await click('Refresh')
  await click('Recover balance')
  await page.getByText('Return before fees').waitFor()
  await click('Close')
  await click('Review next 1 writes')
  await click('Close')
  Object.assign(state,{step:'finish',missing:0})
  await click('Refresh')
  await click('Review deployment')
  await page.getByText('Additional rent').waitFor()
  await click('Close')
  for(const width of [320,390,751,1024,1440]){
    await page.setViewportSize({width,height:900})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width)
  }
  assert.deepEqual(errors,[])
  console.log('Passed · isolated public wallet fixture, quote, funding gap, cap, declined approval, resume, recovery, final review and responsive layout.')
}finally{await browser.close()}
