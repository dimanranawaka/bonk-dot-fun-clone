import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {PublicKey} from '@solana/web3.js'
import {chromium} from 'playwright-core'
import {MAINNET} from '../src/protocol.ts'
import {ID,curveAddresses} from '../src/curve.ts'
import {sampleAddress} from '../src/curveClient.ts'

const root='http://127.0.0.1:'+Number(process.env.PORT||4173)
const config=await (await fetch(root+'/api/preview-config')).json()
assert.equal(config.mode,'local','This test requires the offline Relay VM.')
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage()
page.setDefaultTimeout(8500)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.route('**/*',route=>{
  const url=new URL(route.request().url())
  if(url.origin===root&&(!url.pathname.startsWith('/api/')||['/api/features','/api/local-curve','/api/preview-config'].includes(url.pathname)))return route.continue()
  // Some Windows browsers inject a security script. Keep it blocked, outside the app request count.
  if(url.hostname==='gc.kis.v2.scr.kaspersky-labs.com'&&route.request().resourceType()==='script'&&route.request().method()==='GET')return route.abort()
  errors.push('Unexpected request '+url.pathname)
  return route.abort()
})
const btn=name=>page.getByRole('button',{name,exact:true})
const visible=text=>page.getByText(text,{exact:true}).first().waitFor()
const value=label=>page.locator('.address').filter({hasText:label}).locator('code').first().innerText()
const apply=async action=>{
  await btn('Review '+action).click()
  await btn('Apply in local VM').click()
  await page.locator('dialog').waitFor({state:'detached'})
  assert.equal(await page.getByRole('alert').count(),0)
}
const layout=async()=>{
  for(const width of [320,390,751,1280]){
    await page.setViewportSize({width,height:900})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at width '+width)
  }
}

// Read-only fixture in a browser with no wallet. Intercept all API traffic, including the listing.
async function checkListingDisplay(){
  const [id,mint,payer,creator,recipient]=Array.from({length:5},()=>sampleAddress())
  const loader=new PublicKey('BPFLoaderUpgradeab1e11111111111111111111111')
  const [address]=PublicKey.findProgramAddressSync([id.toBuffer()],loader)
  const code=Buffer.from('display test')
  const sha=createHash('sha256').update(code).digest('hex')
  const account=(owner,data,executable=false)=>({owner:String(owner),lamports:1,executable,data:[data.toString('base64'),'base64']})
  const data=Buffer.concat([Buffer.alloc(45),code])
  data.writeUInt32LE(3)
  const curve=Buffer.alloc(229)
  Buffer.from(ID.Curve,'hex').copy(curve)
  for(const [i,key] of [mint,payer,creator,recipient].entries())key.toBuffer().copy(curve,8+32*i)
  const accounts={
    [id]:account(loader,Buffer.concat([Buffer.from([2,0,0,0]),address.toBuffer()]),true),
    [address]:account(loader,data),
    [curveAddresses(id,mint).curve]:account(id,curve)
  }
  let dev=creator,listed=mint
  await page.route(root+'/api/**',route=>{
    const req=route.request()
    const reply=json=>route.fulfill({json})
    switch(new URL(req.url()).pathname){
      case '/api/features':return reply({upload:false})
      case '/api/curve-config':return reply({mode:'mainnet',id:String(id),sha,bytes:code.length})
      case '/api/rpc':{
        const {method,params}=req.postDataJSON()
        if(method==='getGenesisHash')return reply({result:MAINNET})
        if(method==='getAccountInfo')return reply({result:{value:accounts[params[0]]||null}})
        break
      }
      case '/api/listing':
        if(req.postDataJSON().mint===String(mint))return reply({mint:String(listed),dev:String(dev),
          source:'fixture',program:null,platform:null,observedAt:new Date().toISOString()})
    }
    errors.push('Unexpected call during the listing display test')
    return route.abort()
  })
  await page.goto(root+'/#independent')
  await btn('Open mint').click()
  await page.fill('#lookup',String(mint))
  await btn('Load token').click()
  await visible('Reassigned')
  await btn('Check Pump.fun').click()
  await visible('Wallet B · Creator')
  dev=payer
  await btn('Refresh Pump.fun').click()
  await visible('Wallet A · Payer')
  dev=recipient
  await btn('Refresh Pump.fun').click()
  await visible('Other address')
  listed=sampleAddress()
  await btn('Refresh Pump.fun').click()
  await visible('The provider returned a different mint.')
  assert.equal(await page.getByText('Other address',{exact:true}).count(),0)
}
try{
  await page.goto(root+'/#vm')
  await visible('Fill example')
  await page.evaluate(()=>document.fonts.ready)
  await layout()
  assert.equal(await btn('Connect wallet').count(),0)
  assert.equal(await btn('Upload image & metadata').count(),0)
  await btn('Fill example').click()
  const b=await page.inputValue('#creator')
  await page.fill('#rate','201')
  await btn('Review launch').click()
  await page.getByRole('alert').waitFor()
  await page.fill('#rate','100')
  await btn('Review launch').click()
  await visible('Apply in local VM')
  await btn('Close').click()
  await apply('launch')
  await visible('Trading')
  const mint=await value('Mint')
  const a=await value('Deployer')
  assert.notEqual(a,b)
  assert.equal(await value('Original creator'),b)
  assert.equal(await value('Current recipient'),b)
  assert.equal(await btn('Review graduation').count(),0)
  assert.equal(await btn('Check Pump.fun').count(),0)
  await layout()
  await page.fill('#amount','10000000')
  await apply('buy')
  await btn('Sell').click()
  await page.fill('#amount','1000000')
  await apply('sell')
  assert.equal(await btn('Review payout').isEnabled(),true)
  await btn('Use example').click()
  const next=await page.inputValue('#recipient')
  await apply('reassignment')
  assert.equal(await value('Current recipient'),next)
  assert.equal(await value('Original creator'),b)
  assert.equal(await btn('Review payout').isDisabled(),true)
  await btn('Fill remaining').click()
  await apply('buy')
  await visible('Ready to graduate')
  await apply('graduation')
  await visible('Graduated')
  assert.equal(await btn('Review buy').count(),0)
  const amm=await value('Raydium AMM V4 pool')
  assert.notEqual(amm,mint)
  await apply('payout')
  await page.fill('#contribution','0.01')
  await apply('contribution')
  await visible('0.01 SOL')
  await apply('payout')
  await page.reload()
  await btn('Open mint').click()
  assert.equal(await page.inputValue('#lookup'),mint)
  await btn('Load token').click()
  await visible('Graduated')
  assert.equal(await value('Raydium AMM V4 pool'),amm)
  assert.equal(await value('Current recipient'),next)
  assert.equal(await value('Original creator'),b)
  assert.equal(await value('Deployer'),a)
  assert.equal(await btn('Review payout').isDisabled(),true)
  await layout()
  assert.deepEqual(errors,[])
  console.log('Passed · local launch, cancellation, trades, fee redirection, AMM V4, two payouts, contribution, reload, layout and network isolation.')
  await checkListingDisplay()
  assert.deepEqual(errors,[])
  console.log('Passed · mocked Pump.fun comparison for A, B, another address and a rejected mint mismatch.')
}catch(e){
  console.error('Page errors',errors,'Alert',await page.getByRole('alert').allInnerTexts())
  throw e
}finally{await browser.close()}
