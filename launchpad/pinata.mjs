import { readFile } from 'node:fs/promises'
import { parseEnv } from 'node:util'

export class PinataError extends Error {}

// Read only the Pinata options. Never merge unrelated local secrets into process.env.
export async function pinataToken(env=process.env, read=readFile) {
  const configured = source => source.LAUNCHPAD_PINATA_JWT?.trim() || source.PINATA_JWT?.trim()
  let token = configured(env)
  for (const path of ['./.env.local','../.env.local']) {
    if (token) break
    try {
      token = configured(parseEnv(await read(new URL(path,import.meta.url),'utf8')))
    } catch (error) {
      if (error.code !== 'ENOENT') throw new PinataError('Could not read the local Pinata configuration.')
    }
  }
  const jwt = token?.replace(/^Bearer\s+/i,'')
  return jwt && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(jwt) ? jwt : undefined
}

async function pin(file,token,request) {
  const form = new FormData()
  form.append('file',file)
  form.append('network','public')
  const response = await request('https://uploads.pinata.cloud/v3/files',{
    method:'POST', headers:{Authorization:'Bearer '+token}, body:form,redirect:'error',signal:AbortSignal.timeout(45000)
  })
  if (response.status===401) throw new PinataError('Pinata rejected the JWT. Check the local Pinata configuration.')
  if (response.status===403) throw new PinataError('Pinata denied this upload. Check the key’s file upload permissions.')
  if (response.status===429) throw new PinataError('Pinata rate limited the upload. Wait a moment, then retry.')
  if (!response.ok) throw new PinataError('Pinata could not store the file. Check your storage quota and try again.')
  const cid = (await response.json()).data?.cid
  if (typeof cid!=='string' || !/^[a-zA-Z0-9]{40,110}$/.test(cid)) throw new PinataError('Pinata did not return a valid CID.')
  return 'https://ipfs.io/ipfs/'+cid
}

export async function publishMetadata(input,token,request=fetch) {
  if (!token) throw new PinataError('Set PINATA_JWT in .env.local and refresh the launchpad.')
  const {image,name,symbol,description,confirm} = input
  if (confirm!==true) throw new PinataError('Confirm public publication before uploading.')
  if (typeof name!=='string' || !name.trim() || Buffer.byteLength(name)>32 || /[\u0000-\u001f\u007f]/.test(name) ||
    typeof symbol!=='string' || !symbol || Buffer.byteLength(symbol)>10 || /[\s\u0000-\u001f\u007f]/.test(symbol) ||
    typeof description!=='string' || description.length>500) throw new PinataError('Check the token name, symbol and description.')
  if (typeof image!=='string' || image.length>4*1024*1024 || !/^[A-Za-z0-9+/]+={0,2}$/.test(image))
    throw new PinataError('Invalid image. Select a file up to 3 MB.')
  const buf = Buffer.from(image,'base64')
  const format = buf.subarray(0,8).toString('hex')==='89504e470d0a1a0a' ? 'png'
    : buf.subarray(0,3).toString('hex')==='ffd8ff' ? 'jpeg'
    : buf.toString('latin1',0,4)==='RIFF' && buf.toString('latin1',8,12)==='WEBP' ? 'webp' : null
  if (!format || buf.length>3*1024*1024 || buf.toString('base64')!==image)
    throw new PinataError('Choose a PNG, JPEG or WebP image up to 3 MB.')
  let imageUrl
  try {
    imageUrl=await pin(new File([buf],'image.'+format,{type:'image/'+format}),token,request)
    const json=JSON.stringify({name:name.trim(),symbol,description,image:imageUrl})
    const uri=await pin(new File([json],'metadata.json',{type:'application/json'}),token,request)
    return {uri,image:imageUrl}
  } catch(error) {
    const reason=error instanceof PinataError ? error.message : 'Could not confirm the Pinata upload. Check your Pinata files before retrying.'
    // Expose only the public image URL if the second upload fails.
    if (imageUrl) throw new PinataError('The image is public at '+imageUrl+'. Metadata upload failed. '+reason)
    throw new PinataError(reason)
  }
}
