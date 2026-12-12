import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { Buffer } from 'node:buffer'

const port = Number(process.env.PORT || 4173)
const hosts = new Set(['127.0.0.1:' + port, 'localhost:' + port])
const endpoint = process.env.LAUNCHPAD_RPC_URL || 'https://api.mainnet-beta.solana.com'
if (new URL(endpoint).protocol !== 'https:') throw Error('Use an HTTPS mainnet RPC endpoint.')
const pinata = process.env.LAUNCHPAD_PINATA_JWT
const methods = new Set(['getGenesisHash','getLatestBlockhash','getBlockHeight','getFeeForMessage',
  'getMultipleAccounts','getAccountInfo','simulateTransaction','getSignatureStatuses',
  'getSignaturesForAddress','getTransaction'])
const types = {html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',woff2:'font/woff2',txt:'text/plain'}
class RequestError extends Error {}
function ensure(ok, error) { if (!ok) throw new RequestError(error) }

async function body(req, limit) {
  ensure(req.headers['content-type']?.split(';')[0] === 'application/json','Expected JSON.')
  const parts = []
  let n = 0
  for await (const part of req) {
    n += part.length
    ensure(n <= limit, 'Request too large.')
    parts.push(part)
  }
  let value
  try { value = JSON.parse(Buffer.concat(parts).toString()) } catch { throw new RequestError('Invalid JSON.') }
  ensure(value && typeof value === 'object' && !Array.isArray(value), 'Expected an object.')
  return value
}

async function rpc(req) {
  const {method, params} = await body(req, 16384)
  ensure(methods.has(method) && Array.isArray(params),'Unsupported RPC request.')
  if (method === 'simulateTransaction') {
    const [wire, flags] = params
    ensure(typeof wire === 'string' && wire.length <= 1644 && flags?.encoding === 'base64' &&
      flags.sigVerify === false && flags.accounts?.addresses?.length <= 8, 'Invalid preview request.')
  }
  const resp = await fetch(endpoint, {
    method:'POST', headers:{'content-type':'application/json'},redirect:'error',signal:AbortSignal.timeout(18000),
    body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})
  })
  if (resp.status === 429) throw new RequestError('Mainnet RPC rate limited this request. Wait a few seconds and retry.')
  ensure(resp.ok, 'Mainnet RPC unavailable. Check your connection or RPC endpoint.')
  const reply = await resp.json()
  if (reply.error) throw new RequestError('Mainnet RPC rejected ' + method + ' (' + reply.error.code + ').')
  return {result:reply.result}
}

async function pin(file) {
  const form = new FormData()
  form.append('file',file)
  form.append('network','public')
  const response = await fetch('https://uploads.pinata.cloud/v3/files',{
    method:'POST', headers:{Authorization:'Bearer ' + pinata}, body:form,redirect:'error',signal:AbortSignal.timeout(45000)
  })
  ensure(response.ok, 'IPFS publication failed. Check Pinata permissions or use a hosted metadata link.')
  const cid = (await response.json()).data?.cid
  ensure(typeof cid === 'string' && /^[a-zA-Z0-9]{40,110}$/.test(cid), 'Pinata did not return a valid CID.')
  return 'https://ipfs.io/ipfs/' + cid
}

async function publish(req) {
  ensure(pinata, 'No Pinata credential is configured on this computer.')
  const {image,name,symbol,description,confirm} = await body(req, 4_300_000)
  ensure(confirm === true && typeof image === 'string' && typeof name === 'string' && name.trim() &&
    Buffer.byteLength(name) <= 32 && typeof symbol === 'string' && symbol.trim() && Buffer.byteLength(symbol) <= 10 &&
    typeof description === 'string' && description.length <= 500,'Check the image and token details.')
  const buf = Buffer.from(image,'base64')
  const format = buf.subarray(0,8).toString('hex')==='89504e470d0a1a0a' ? 'png'
    : buf.subarray(0,3).toString('hex')==='ffd8ff' ? 'jpeg'
    : buf.toString('ascii',0,4)==='RIFF' && buf.toString('ascii',8,12)==='WEBP' ? 'webp' : null
  ensure(format && buf.length <= 3*1024*1024, 'Choose a PNG, JPEG or WebP image up to 3 MB.')
  const imageUrl = await pin(new File([buf], 'image.'+format,{type:'image/'+format}))
  const json = JSON.stringify({name,symbol,description,image:imageUrl})
  const uri = await pin(new File([json],'metadata.json',{type:'application/json'}))
  return {uri,image:imageUrl}
}

const server = createServer(async (req,res) => {
  res.setHeader('Content-Security-Policy', "default-src 'self'; object-src 'none'; img-src 'self' data: blob:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; connect-src 'self'; style-src 'self' 'unsafe-inline'")
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('Cache-Control','no-store')
  function json(status,obj) {
    res.writeHead(status,{'Content-Type':'application/json'})
    res.end(JSON.stringify(obj))
  }
  try {
    const host = req.headers.host
    if (!hosts.has(host)) return json(403,{error:'Localhost only.'})
    if (req.method==='POST') {
      if (req.headers.origin !== 'http://'+host || req.headers['x-relay']!=='launchpad')
        return json(403,{error:'Open the application on localhost.'})
      if (req.url==='/api/rpc') return json(200,await rpc(req))
      if (req.url==='/api/publish') return json(200,await publish(req))
    }
    if (req.method==='GET' && req.url==='/api/features') return json(200,{upload:Boolean(pinata)})
    const filename = req.url==='/' ? 'index.html' : req.url.slice(1)
    if (req.method!=='GET' || !/^[a-z0-9._-]+\.(js|css|html|woff2|txt)$/i.test(filename)) return json(404,{error:'Not found.'})
    const file = await readFile(new URL('dist/'+filename,import.meta.url))
    res.writeHead(200,{'Content-Type':types[filename.split('.').pop()]})
    res.end(file)
  } catch (error) {
    if (error.code==='ENOENT') return json(404,{error:'Not found.'})
    if (error instanceof RequestError) return json(400,{error:error.message})
    json(502,{error:'Network request failed. Check the connection and retry.'})
  }
})
server.listen(port,'127.0.0.1',()=>console.log('Relay • Solana mainnet • http://127.0.0.1:' + port))
