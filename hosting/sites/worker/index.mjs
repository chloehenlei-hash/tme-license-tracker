const titles = {prepare:'Preparation started', submit:'Recorded submission', supplement:'Requested additional documents',
  followup:'Set follow-up', reject:'Recorded rejection', end:'Closed renewal', 'new-period':'Recorded a new license',
  approve:'Approved new license', return:'Returned for correction', roll:'Started next renewal',
  archive:'Archived license', restore:'Restored license', edit:'Updated license details', 'verify-date':'Verified renewal target'}
const stages = {
  prepare:['ready','rejected','ended'], submit:['ready','preparing','supplement'], supplement:['submitted'],
  followup:['submitted','supplement'], reject:['submitted','supplement'], end:['rejected'], 'new-period':['submitted'],
  approve:['review'], return:['review'], roll:['renewed']
}
const fields = ['company','site','type','number','authority','channel','start','expiry','target','owner']
const mime = {'/':'text/html; charset=utf-8','/app.js':'text/javascript; charset=utf-8','/app.css':'text/css; charset=utf-8'}
const headers = {
  'Cache-Control':'no-store',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff'
}
const today = () => new Date(Date.now()+8*60*60*1000).toISOString().slice(0,10)
const result = (status,body) => Response.json(body,{status,headers})
class HttpError extends Error {
  constructor(status,message) { super(message); this.status=status }
}
function fail(status,message) { throw new HttpError(status,message) }
function validDate(value) {
  if (typeof value!=='string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false
  const parsed=new Date(value+'T00:00:00Z')
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0,10)===value
}
function readText(data,key,max=300,required=false) {
  const raw=data[key]??''
  if (typeof raw!=='string' || raw.includes('\0')) fail(422,'Invalid '+key+'.')
  const value=raw.trim()
  if (value.length>max || (required && !value)) fail(422,'Invalid '+key+'.')
  return value
}
function date(data,key,required=true) {
  const value=readText(data,key,10)
  if ((required||value) && !validDate(value)) fail(422,'Enter a valid '+key+' date.')
  return value
}
function checkPeriod(data,{missingStart=false,requireTarget=false}={}) {
  const start=date(data,'start',!missingStart)
  const expiry=date(data,'expiry')
  const target=date(data,'target',requireTarget)
  if ((start && start>expiry) || (target && target>expiry)) fail(422,'Check the validity and renewal dates.')
}
function identity(data,missingStart=false) {
  const doc=Object.fromEntries(fields.map((name,i)=>[name,readText(data,name,300,i<6)]))
  checkPeriod(doc,{missingStart})
  return doc
}
function key(doc) {
  return JSON.stringify(['company','site','authority','number'].map(name=>doc[name].toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')).concat(doc.start,doc.expiry))
}
function unusedKey(test,excluded) {
  return "NOT EXISTS (SELECT 1 FROM licenses previous WHERE previous.id<>"+excluded+
    " AND (previous.period_key="+test+" OR json_extract(previous.document,'$.next.periodKey')="+test+
    " OR EXISTS (SELECT 1 FROM json_each(previous.document,'$.history') WHERE json_extract(value,'$.periodKey')="+test+")))"
}
function event(actor,title,text='') {
  return {date:today(),at:new Date().toISOString(),by:actor?.email,title,text}
}
function base(data) {
  return {id:crypto.randomUUID(),owner:'',progress:'ready',reviewReason:'',sourceTarget:'',candidateTarget:'',
    followup:'',supplementDue:'',archive:null,next:null,history:[],activity:[],...data}
}
function firstPeriod(doc) {
  return doc.progress==='renewed' && doc.next && doc.next.start<=today() ? doc.next : doc
}
function apply(doc,action,data) {
  if (!Object.hasOwn(titles,action)) fail(400,'Unknown renewal action.')
  if (doc.archive && action!=='restore') fail(409,'Restore this license before updating it.')
  if (Object.hasOwn(stages,action) && !stages[action].includes(doc.progress)) fail(409,'This action does not match the current renewal stage.')
  const reason=(required=true)=>readText(data,'reason',2000,required)
  const follow=()=>date(data,'followup')
  switch(action) {
    case 'edit': {
      const current=firstPeriod(doc)
      const edited=identity(data)
      if (edited.company!==doc.company || edited.site!==doc.site) fail(403,'A license cannot be moved to another company or site.')
      if (doc.reviewReason && edited.target!==current.target) fail(422,'Verify the renewal target before editing it.')
      for(const [name,value] of Object.entries(edited)) (['number','start','expiry','target'].includes(name)?current:doc)[name]=value
      if (!edited.target && !doc.reviewReason) doc.reviewReason='Renewal target is missing.'
      if (doc.next) doc.next.periodKey=key({...doc,...doc.next})
      return ''
    }
    case 'verify-date': {
      const verified=date(data,'target')
      const current=firstPeriod(doc)
      if (verified>current.expiry) fail(422,'Renewal target must be on or before expiry.')
      current.target=verified
      doc.reviewReason=''
      return verified+' · '+reason()
    }
    case 'prepare':
      Object.assign(doc,{progress:'preparing',followup:'',supplementDue:''})
      return ''
    case 'submit': {
      const submitted=date(data,'submitted')
      const followup=follow()
      const reference=readText(data,'reference',800,true)
      if(submitted>today() || followup<submitted) fail(422,'Check the submission and follow-up dates.')
      Object.assign(doc,{progress:'submitted',followup,supplementDue:''})
      return submitted+' · '+reference
    }
    case 'supplement': {
      const due=date(data,'due')
      Object.assign(doc,{progress:'supplement',followup:follow(),supplementDue:due})
      return due+' · '+reason()
    }
    case 'followup':
      doc.followup=follow()
      return doc.followup
    case 'reject':
      Object.assign(doc,{progress:'rejected',followup:follow(),supplementDue:''})
      return reason()
    case 'end':
      Object.assign(doc,{progress:'ended',followup:'',supplementDue:''})
      return reason()
    case 'new-period': {
      const record=Object.fromEntries(['number','start','expiry','target','evidence','overlap'].map(name=>
        [name,readText(data,name,2000,name!=='overlap')]))
      checkPeriod(record,{requireTarget:true})
      if (record.expiry<=doc.expiry) fail(422,'The new expiry must be later than the current expiry.')
      if(record.start<=doc.expiry && !record.overlap) fail(422,'Explain the overlap before sending this license for approval.')
      record.periodKey=key({...doc,...record})
      Object.assign(doc,{progress:'review',next:record,followup:today()})
      return record.evidence
    }
    case 'approve':
      doc.history.unshift({number:doc.number,start:doc.start,expiry:doc.expiry,target:doc.target,periodKey:key(doc)})
      Object.assign(doc,{progress:'renewed',followup:'',supplementDue:'',reviewReason:''})
      return reason(false)
    case 'return':
      Object.assign(doc,{progress:'submitted',next:null,followup:follow()})
      return reason()
    case 'roll':
      if (!doc.next || doc.next.start>today()) fail(422,'The new period is not effective yet.')
      for (const name of ['number','start','expiry','target']) doc[name]=doc.next[name]
      Object.assign(doc,{progress:'ready',next:null,followup:'',supplementDue:''})
      return ''
    case 'archive': {
      const why=reason()
      doc.archive={date:today(),reason:why}
      return why
    }
    case 'restore':
      if (!doc.archive) fail(409,'This license is already active.')
      doc.archive=null
      return ''
  }
}
function unpack({document,version}) { return {...JSON.parse(document),version} }
async function listBatches(db) {
  const rows=await db.prepare('SELECT document FROM import_batches ORDER BY id DESC').all()
  return rows.results.map(row=>JSON.parse(row.document))
}
function insert(db,doc) {
  const duplicate=unusedKey('?3','?1')
  return db.prepare('INSERT INTO licenses(id,document,period_key) SELECT ?1,?2,?3 WHERE '+duplicate+' ON CONFLICT DO NOTHING RETURNING document,version')
    .bind(doc.id,JSON.stringify(doc),key(doc))
}
async function addLicenses(db, body, actor) {
  const {records,batch=false,skipped=0}=body
  if(!Array.isArray(records) || !records.length || records.length>500 || (!batch && records.length!==1)) fail(422,'Choose between 1 and 500 licenses for a batch.')
  if (!Number.isInteger(skipped) || skipped<0 || skipped>500) fail(422,'Invalid skipped count.')
  const pending=records.map(data=>{
    if(!data || typeof data!=='object' || Array.isArray(data)) fail(422,'Invalid license.')
    const doc=base(identity(data))
    doc.reviewReason=readText(data,'reviewReason',800) || (doc.target?'':'Renewal target is missing.')
    doc.sourceTarget=date(data,'sourceTarget',false)
    doc.activity=[event(actor,batch?'License imported':'License added')]
    return doc
  })
  const commands=pending.map(doc=>insert(db,doc))
  if (batch) {
    const ids=pending.map(doc=>doc.id)
    // Each insert runs in the same batch. A short bound JSON array keeps the count query below D1's parameter limit.
    commands.push(db.prepare("INSERT INTO import_batches(document) SELECT json_object('date',?1,'added',count(*) FILTER (WHERE json_extract(document,'$.reviewReason')=''),'review',count(*) FILTER (WHERE json_extract(document,'$.reviewReason')<>''),'skipped',?2-count(*)) FROM licenses WHERE id IN (SELECT value FROM json_each(?3))")
      .bind(today(),skipped+ids.length,JSON.stringify(ids)))
  }
  const outcomes=await db.batch(commands)
  const created=outcomes.slice(0,pending.length).flatMap(step=>step.results||[]).map(unpack)
  if(!batch && created.length===0) fail(409,'This license period already exists.')
  return {licenses:created,batches:await listBatches(db)}
}
async function update(db,id,body,actor) {
  const {version,action,data}=body
  if (!Number.isInteger(version) || !data || typeof data!=='object' || Array.isArray(data)) fail(422,'Invalid renewal update.')
  const row=await db.prepare('SELECT document,version FROM licenses WHERE id=?').bind(id).first()
  if(!row) fail(404,'License not found.')
  if(row.version!==version) fail(409,'This license was updated. Refresh the register and try again.')
  const original=JSON.parse(row.document)
  const doc=structuredClone(original)
  const description=apply(doc,action,data)
  const audit=event(actor,titles[action],description)
  audit.changes=Object.fromEntries(
    Object.keys(doc).filter(name=>!['activity','history','source'].includes(name) && JSON.stringify(doc[name])!==JSON.stringify(original[name]))
      .map(name=>[name,[original[name],doc[name]]])
  )
  doc.activity.unshift(audit)
  const periodKey=key(doc)
  const rowAfter=await db.prepare('UPDATE licenses SET document=?1, period_key=?2, version=version+1 WHERE id=?3 AND version=?4 AND '+
    unusedKey('?2','?3')+' AND (?5 IS NULL OR '+unusedKey('?5','?3')+') RETURNING document,version')
    .bind(JSON.stringify(doc),periodKey,id,version,doc.next?.periodKey??null).first()
  if(!rowAfter) fail(409,'The license changed or the period already exists.')
  return unpack(rowAfter)
}
async function payload(request) {
  if(!request.headers.get('content-type')?.startsWith('application/json')) fail(415,'Send application/json.')
  if(Number(request.headers.get('content-length'))>512*1024) fail(413,'Request too large.')
  const text=await request.text()
  if(text.length>512*1024) fail(413,'Request too large.')
  try {
    const data=JSON.parse(text)
    if (!data || typeof data!=='object' || Array.isArray(data)) fail(400,'Invalid JSON request.')
    return data
  } catch(error) {
    if(error instanceof HttpError) throw error
    fail(400,'Invalid JSON request.')
  }
}
async function authorizeBootstrap(request,env) {
  const supplied=request.headers.get('x-tme-import')||''
  const stored=env.TME_IMPORT_KEY||''
  if(!stored || supplied.length!==stored.length) fail(404,'Not found.')
  const hash=async text=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))
  const a=await hash(supplied), b=await hash(stored)
  if(a.reduce((diff,byte,i)=>diff|(byte^b[i]),0)!==0) fail(404,'Not found.')
}
async function bootstrap(request,env) {
  await authorizeBootstrap(request,env)
  const db=env.DB
  const stamp='word-2026-11-13'
  const applied=await db.prepare('SELECT 1 AS applied FROM bootstrap_state WHERE name=?').bind(stamp).first()
  if(applied) fail(409,'The source register was already imported.')
  const {records}=await payload(request)
  if(!Array.isArray(records) || records.length!==45 || new Set(records.map(doc=>doc.company)).size!==6 ||
    new Set(records.map(doc=>doc.id)).size!==45 || records.filter(doc=>doc.archive).length!==9 ||
    records.some(doc=>!/^word-\d+-\d+$/.test(doc.id) || /\b(?:pw|password|id)\s*:/i.test(doc.source?.note||''))) fail(422,'The prepared source register did not match the expected import.')
  const now=new Date().toISOString()
  const steps=[db.prepare('INSERT INTO bootstrap_state(name,applied_at) VALUES(?,?)').bind(stamp,now)]
  for(const data of records) {
    const clean=base({...data,...identity(data,Boolean(data.archive)),activity:data.activity??[event(null,'Imported from Word')]})
    steps.push(db.prepare('INSERT INTO licenses(id,document,period_key) VALUES(?,?,?)').bind(clean.id,JSON.stringify(clean),key(clean)))
  }
  await db.batch(steps)
  const totals=await db.prepare("SELECT count(*) AS records,count(DISTINCT json_extract(document,'$.company')) AS companies,count(*) FILTER (WHERE json_type(document,'$.archive')='object') AS archived FROM licenses").first()
  return result(201,totals)
}
function owner(request,env) {
  const id=request.headers.get('oai-authenticated-user-id')
  const email=request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()
  if (!id || !email) fail(401,'Sign in with ChatGPT to open the register.')
  if(!env.TME_OWNER_EMAIL || email!==env.TME_OWNER_EMAIL.trim().toLowerCase()) fail(403,'This register is available only to its owner.')
  return {email,display_name:email,role:'admin'}
}
async function handle(request,env) {
  const url=new URL(request.url)
  const path=url.pathname
  if(request.method==='GET' && Object.hasOwn(assets,path)) {
    return new Response(assets[path],{headers:{...headers,'Content-Type':mime[path]}})
  }
  if(path==='/api/bootstrap' && request.method==='POST') return bootstrap(request,env)
  if(!path.startsWith('/api/')) fail(404,'Not found.')
  const actor=owner(request,env)
  if(request.method==='GET' && path==='/api/session') return result(200,actor)
  const db=env.DB
  if(!db) fail(503,'The register database is unavailable.')
  if(request.method==='GET' && path==='/api/licenses') {
    const {results}=await db.prepare('SELECT document,version FROM licenses ORDER BY rowid').all()
    return result(200,{licenses:results.map(unpack),batches:await listBatches(db)})
  }
  if(request.method==='POST' && request.headers.get('origin')===url.origin) {
    if(path==='/api/licenses') return result(201,await addLicenses(db,await payload(request),actor))
    const match=path.match(/^\/api\/licenses\/([a-zA-Z0-9_-]{1,80})$/)
    if(match) return result(200,await update(db,match[1],await payload(request),actor))
  }
  fail(404,'Not found.')
}
export default {
  async fetch(request,env) {
    try {
      return await handle(request,env)
    } catch(error) {
      if(error instanceof HttpError) return result(error.status,{error:error.message})
      console.error('Register request failed',error?.name||'Error')
      return result(500,{error:'The register could not complete this request.'})
    }
  }
}
