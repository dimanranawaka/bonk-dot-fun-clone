import test from 'node:test'
import assert from 'node:assert/strict'
import { pinataToken, publishMetadata } from '../pinata.mjs'

// Supply all file reads and HTTP responses locally. These checks never use live credentials.
const token=['local','fixture','only'].join('.')
const image=Buffer.from('89504e470d0a1a0a','hex').toString('base64')
const fields={name:'Orbit',symbol:'ORB',description:'An orbit',image,confirm:true}
const imageCID='bafy'+'a'.repeat(55)
const metadataCID='bafy'+'b'.repeat(55)
const reply=cid=>Response.json({data:{cid}})
const unavailable=async()=>{throw Object.assign(new Error('Missing'),{code:'ENOENT'})}

test('reads only Pinata values, supports the repo root, respects environment overrides',async()=>{
  const seen=[]
  const read=async path=>{
    seen.push(path.href)
    if(seen.length===1)return unavailable()
    return 'OTHER_SETTING=ignored\nPINATA_JWT="'+token+'"\n'
  }
  assert.equal(await pinataToken({},read),token)
  assert.deepEqual(seen.map(s=>new URL(s).href),[
    new URL('../.env.local',import.meta.url).href,new URL('../../.env.local',import.meta.url).href
  ])
  assert.equal(await pinataToken({LAUNCHPAD_PINATA_JWT:'Bearer '+token},unavailable),token)
  assert.equal(await pinataToken({PINATA_JWT:token},unavailable),token)
  assert.equal(await pinataToken({},unavailable),undefined)
  assert.equal(await pinataToken({},async()=>'PINATA_JWT=invalid'),undefined)
})

test('public image uploads first and metadata links only to its confirmed CID',async()=>{
  const files=[]
  const result=await publishMetadata(fields,token,async(url,options)=>{
    assert.equal(url,'https://uploads.pinata.cloud/v3/files')
    assert.equal(options.redirect,'error')
    assert.equal(options.method,'POST')
    assert.equal(options.headers.Authorization,'Bearer '+token)
    assert.equal(options.body.get('network'),'public')
    files.push(options.body.get('file'))
    return reply(files.length===1?imageCID:metadataCID)
  })
  assert.equal(files.length,2)
  assert.equal(files[0].type,'image/png')
  assert.equal(files[0].name,'image.png')
  assert.equal(Buffer.from(await files[0].arrayBuffer()).toString('base64'),image)
  assert.deepEqual(result,{uri:'https://ipfs.io/ipfs/'+metadataCID,image:'https://ipfs.io/ipfs/'+imageCID})
  assert.equal(files[1].name,'metadata.json')
  assert.equal(files[1].type,'application/json')
  assert.deepEqual(JSON.parse(await files[1].text()),{name:fields.name,symbol:fields.symbol,description:fields.description,image:result.image})
  assert.equal(JSON.stringify(result).includes(token),false)
})

test('no Pinata calls before consent, a configured token and valid metadata and artwork',async()=>{
  let calls=0
  const unexpected=async()=>{calls++;throw new Error('No upload expected')}
  await assert.rejects(publishMetadata(fields,undefined,unexpected))
  for(const change of [{confirm:false},{confirm:'true'},{image:'invalid'},{image:'a'.repeat(4194305)},
      {symbol:'A B'},{description:'x'.repeat(501)},{name:' '}]){
    await assert.rejects(publishMetadata({...fields,...change},token,unexpected))
  }
  assert.equal(calls,0)
})

test('provider errors are sanitized and a partial upload identifies its public image',async()=>{
  let calls=0
  await assert.rejects(publishMetadata(fields,token,async()=>{
    calls++
    return calls===1?reply(imageCID):new Response(token,{status:403})
  }),err=>err.message.includes(imageCID)&&err.message.includes('permissions')&&!err.message.includes(token))
  assert.equal(calls,2)
  await assert.rejects(publishMetadata(fields,token,async()=>{throw new Error(token)}),err=>!err.message.includes(token))
  await assert.rejects(publishMetadata(fields,token,async()=>reply('../bad')),/valid CID/)
})
