import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// Runs against the actual local app in a clean browser with no wallet or upload.
const root='http://127.0.0.1:'+Number(process.env.PORT||4173)
const browser=await chromium.launch({channel:'chrome',headless:true})
try {
  const page=await browser.newPage({viewport:{width:1400,height:990}})
  page.setDefaultTimeout(12000)
  const errors=[]
  const methods=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',req=>{
    if(req.method()==='POST' && new URL(req.url()).origin===root){
      methods.push(req.url()===root+'/api/rpc'?req.postDataJSON().method:new URL(req.url()).pathname)
    }
  })
  await page.goto(root)
  await page.locator('.dot.online').waitFor({timeout:40000})
  const btn=name=>page.getByRole('button',{name,exact:true})
  for(const id of ['name','symbol','metadata','creator'])assert.equal(await page.locator('#'+id).inputValue(),'')
  await btn('Connect Wallet A').click()
  await page.getByText(/No compatible extension detected/).waitFor()
  await btn('Close').click()
  await page.locator('#creator').fill('x'.repeat(45))
  assert.equal(await page.locator('#creator').inputValue(),'')
  await page.getByText(/Wallet B is too long/).waitFor()
  await page.locator('#name').fill('Orbit')
  await page.locator('#symbol').fill('orb')
  await btn('Create metadata').click()
  if(await btn('Export JSON').count()) await btn('Export JSON').click()
  const image='https://example.com/orbit.png'
  await page.getByLabel('Public image URL').fill(image)
  await page.getByLabel('Description').fill('Orbit description')
  const dl=page.waitForEvent('download')
  await btn('Download metadata.json').click()
  const artifact=await dl
  assert.deepEqual(JSON.parse(await readFile(await artifact.path(),'utf8')),
    {name:'Orbit',symbol:'ORB',description:'Orbit description',image})
  await btn('Return to launch').click()
  await btn('How it works').click()
  console.log((await page.locator('dialog .numbers').innerText()).replaceAll('\n',' '))
  await btn('Close').click()
  for(const width of [1440,390,320]){
    await page.setViewportSize({width,height:860})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow at '+width)
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(methods,['getGenesisHash','getMultipleAccounts'])
  const request=(origin,method)=>page.request.post(root+'/api/rpc',{
    headers:{origin,'X-Relay':'launchpad'},data:{method,params:[]}
  })
  assert.equal((await request('https://example.com','getGenesisHash')).status(),403)
  assert.equal((await request(root,'unsupportedMethod')).status(),400)
  console.log('OK • blank form, wallet detection, address length, JSON export, mainnet configuration, layout, RPC restrictions')
} finally {
  await browser.close()
}
