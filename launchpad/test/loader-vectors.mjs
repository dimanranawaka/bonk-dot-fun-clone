import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {PublicKey} from '@solana/web3.js'
import {releasePlan} from '../src/loader.ts'

const [binary,payer,program,amounts]=process.argv.slice(2)
const rent=JSON.parse(amounts)
const code=await readFile(binary)
const plan=await releasePlan(new PublicKey(payer),{id:program,code:code.toString('base64'),bytes:code.length,
  sha:createHash('sha256').update(code).digest('hex')})
const wire=tx=>tx.serialize({requireAllSignatures:false,verifySignatures:false}).toString('base64')
const hash=String(PublicKey.default)
console.log(JSON.stringify({buffer:String(plan.buffer),data:String(plan.data),start:wire(plan.start(hash,rent)),
  chunks:plan.offsets.map(o=>wire(plan.upload(hash,o))),finish:wire(plan.finish(hash,rent)),refund:wire(plan.recover(hash))}))
