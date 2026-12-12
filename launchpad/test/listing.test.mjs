import test from 'node:test'
import assert from 'node:assert/strict'
import bs58 from 'bs58'
import {listingFields,readListing} from '../pump.mjs'

const key=i=>bs58.encode(new Uint8Array(32).fill(i))
const mint=key(21),dev=key(22)
const record={mint,name:'example }',additional:{field:'{'},creator:dev,source:'indexed',program:'raydium_launchpad',platform:'bonk'}
const page=(row,link=dev)=>'<a data-testid="coin-header-dev" href="/profile/'+link+'"></a>'
  +'<script>self.__next_f.push('+JSON.stringify([1,JSON.stringify({coin:row})])+')</script>'

test('public attribution requires the exact mint and a matching DEV profile link',()=>{
  assert.deepEqual(listingFields(page(record),mint),{mint,dev,source:record.source,program:record.program,platform:record.platform})
  assert.equal(listingFields(page(record),key(23)),null)
  assert.equal(listingFields(page(record,key(24)),mint),null)
  assert.equal(listingFields(page({...record,source:null}),mint),null)
  assert.equal(listingFields('<html>Missing page</html>',mint),null)
  assert.equal(listingFields(page({...record,platform:'<invalid>'}),mint).platform,null)
})
test('the listing check reads one public Pump.fun URL with no redirects or credentials',async()=>{
  let requests=0
  const stub=async(url,options)=>{
    requests++
    assert.equal(url,'https://pump.fun/coin/'+mint)
    assert.equal(options.redirect,'error')
    assert.deepEqual(options.headers,{accept:'text/html'})
    return new Response(page({...record,source:'vendor',platform:'non_launchpad'}),{headers:{'content-type':'text/html; charset=utf-8'}})
  }
  assert.equal(await readListing('../unexpected',stub),null)
  const listing=await readListing(mint,stub)
  assert.equal(listing.source,'vendor')
  assert.equal(listing.dev,dev)
  assert.equal(requests,1)
})
