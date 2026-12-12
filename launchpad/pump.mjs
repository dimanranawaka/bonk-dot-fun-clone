import bs58 from 'bs58'

// Read a public listing only on demand. A page label has no authority over a launch.
const account=s=>typeof s==='string' && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s) && bs58.decode(s).length===32
const tag=s=>typeof s==='string' && /^[a-zA-Z0-9_-]{1,64}$/.test(s)?s:null

// Extract complete JSON objects from the public page data without executing any page scripts.
function objectAt(s,start) {
  let depth=0,quoted=false
  for(let i=start;i<s.length && i-start<65536;i++){
    const c=s[i]
    if(quoted && c==='\\'){i++;continue}
    if(c==='"')quoted=!quoted
    if(quoted)continue
    if(c==='{')depth++
    if(c==='}' && --depth===0){
      try{return JSON.parse(s.slice(start,i+1))}catch{return null}
    }
  }
  return null
}
export function listingFields(html,mint){
  if(!account(mint))return null
  const devTag=html.match(/<a\b[^>]*\bdata-testid="coin-header-dev"[^>]*>/i)?.[0]
  const dev=devTag?.match(/\bhref="\/profile\/([A-Za-z0-9]+)"/)?.[1]
  if(!account(dev))return null
  const needle='"mint":"'+mint+'"'
  for(const part of html.matchAll(/<script[^>]*>self\.__next_f\.push\((\[.*?\])\)<\/script>/gs)){
    let text
    try{text=JSON.parse(part[1])[1]}catch{continue}
    if(typeof text!=='string')continue
    let index=text.indexOf(needle)
    while(index!==-1){
      const start=text.lastIndexOf('{',index)
      const row=start>=0 && objectAt(text,start)
      if(row?.mint===mint && row.creator===dev && tag(row.source)){
        return {mint,dev,source:row.source,program:tag(row.program),platform:tag(row.platform)}
      }
      index=text.indexOf(needle,index+needle.length)
    }
  }
  return null
}

export async function readListing(mint,request=fetch) {
  if(!account(mint))return null
  const response=await request('https://pump.fun/coin/'+mint,{
    redirect:'error',signal:AbortSignal.timeout(12000),headers:{accept:'text/html'}
  })
  if(!response.ok || !response.body || !response.headers.get('content-type')?.includes('text/html'))return null
  const chunks=[]
  let size=0
  for await(const chunk of response.body){
    size+=chunk.length
    if(size>4_000_000)return null
    chunks.push(chunk)
  }
  const fields=listingFields(Buffer.concat(chunks).toString('utf8'),mint)
  return fields?{...fields,observedAt:new Date().toISOString()}:null
}
