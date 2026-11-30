import {DatabaseSync} from 'node:sqlite'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import worker from '../dist/server/index.js'

const sqlite=new DatabaseSync(':memory:')
sqlite.exec(await readFile(new URL('../drizzle/0000_register.sql',import.meta.url),'utf8'))
const db={
  prepare(sql) {
    const indices=[]
    const query=sql.replace(/\?(\d+)/g,(_,i)=>{indices.push(Number(i)-1);return '?'})
    const statement=sqlite.prepare(query)
    const bound=(...values)=>{
      const args=indices.length?indices.map(i=>values[i]):values
      return {
        first:async()=>statement.get(...args)??null,
        all:async()=>({results:statement.all(...args)})
      }
    }
    return {...bound(), bind:bound}
  },
  async batch(steps) {
    sqlite.exec('BEGIN')
    try {
      const results=[]
      for(const step of steps) results.push(await step.all())
      sqlite.exec('COMMIT')
      return results
    } catch(error) { sqlite.exec('ROLLBACK'); throw error }
  }
}
const env={DB:db,TME_OWNER_EMAIL:'owner@example.test',TME_IMPORT_KEY:'example-import-key'}
const url='https://register.example.test'
const owner={'oai-authenticated-user-id':'opaque-owner','oai-authenticated-user-email':'owner@example.test'}
const outsider={'oai-authenticated-user-id':'opaque-outsider','oai-authenticated-user-email':'outsider@example.test'}
const request=(path,{identity={},method='GET',data,origin=url}={})=>worker.fetch(new Request(url+path,{
  method, headers:{...identity,...(data===undefined?{}:{'content-type':'application/json',origin})}, body:data===undefined?undefined:JSON.stringify(data)
}),env)
assert.equal((await request('/')).status,200)
assert.equal((await request('/api/licenses')).status,401)
assert.equal((await request('/api/licenses',{identity:outsider})).status,403)
assert.equal((await request('/api/session',{identity:owner})).status,200)
const records=Array.from({length:45},(_,i)=>({
  id:'word-1-'+(i+2),company:'Example Company '+i%6,site:'Example Site',type:'Retail',number:'EX-'+i,
  authority:'Example Office',channel:'Counter',start:'2026-01-01',expiry:'2027-12-31',target:'2027-11-01',
  archive:i<9?{date:'',reason:'Archived fixture'}:null, source:{note:'Sample note'}
}))
const bootstrap={identity:{'x-tme-import':'example-import-key'},method:'POST',data:{records}}
assert.equal((await request('/api/bootstrap',{...bootstrap,identity:outsider})).status,404)
const saved=await request('/api/bootstrap',bootstrap)
assert.equal(saved.status,201)
assert.deepEqual(await saved.json(),{records:45,companies:6,archived:9})
assert.equal((await request('/api/bootstrap',bootstrap)).status,409)
let register=await (await request('/api/licenses',{identity:owner})).json()
assert.equal(register.licenses.length,45)
const id='word-1-11'
const update={method:'POST',data:{version:1,action:'prepare',data:{}}}
assert.equal((await request('/api/licenses/'+id,{identity:outsider,...update})).status,403)
assert.equal((await request('/api/licenses/'+id,{identity:owner,...update,origin:'https://other.example.test'})).status,404)
const changed=await request('/api/licenses/'+id,{identity:owner,...update})
assert.equal(changed.status,200)
const changedDoc=await changed.json()
assert.equal(changedDoc.progress,'preparing')
assert.equal(changedDoc.activity[0].by,'owner@example.test')
assert.equal((await request('/api/licenses/'+id,{identity:owner,...update})).status,409)
const more={...records[20],number:'EX-200'}
let extra=await request('/api/licenses',{method:'POST',identity:owner,data:{records:[more,more],batch:true}})
assert.equal(extra.status,201)
const added=await extra.json()
assert.equal(added.licenses.length,1)
assert.equal(added.batches[0].skipped,1)
register=await (await request('/api/licenses',{identity:owner})).json()
assert.equal(register.licenses.length,46)
console.log('Verified owner-only read/write, origin checks, durable import transaction, workflow, audit, conflicts and duplicate handling.')
