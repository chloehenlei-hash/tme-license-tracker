'use strict'

const iconSources = {home:'data:image/png;base64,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',
register:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAYAAAByDd+UAAAAAXNSR0IArs4c6QAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAHKADAAQAAAABAAAAHAAAAABHddaYAAADuElEQVRIDd1WvWtUQRCf2ffOnIkhEBG0EL8vYptKyIf+A6IIWilWVmJhI1iIIqKlIFhYiZXaWYiFIIkRbS0UNBqxslAIkWhyd+/tjr/Z93FvLwFDThsH3u3c7szszsxvZpfofyde1cGJPdv7JD7OLFv9upAjJlPIirDqZbos2bzgP5OQsFM56FodRWSexD5uvfw86+f1p0obxhrH2PAjWIur873yOMXJ9osPardD8eTeg7FEr3TGCV02JK9S65bgDw6aeaS8Ht9rifFelBYMvIUSpS4SMjWKhMEcgPxNuD+UkpsMvIhcdCEzK1fbM7PXSkM9MCnRi/p4w8LuXZznTJmX3OYmPzJP97DHClVr6I1OIpzD4YYskZd2ORBWqK5vQsTWvCaAF4S0NGcypJX/lRndPUTUTGjwa5sWcdhB5GoKH4CYyzGNIoODOwdo6stCPucH+JFmqVojEutjjbOohNvE8RLbRkL9sOM4pQmUS0Z5pMSJ5S00PnKrNfPhYr6mso6y2HVBX1iTS2RtcepMh6UNpL0F0prk607BJxod4NXrOPiJTXWd5uH0t3IzZTiFPYijnlcNadoV0ubMx3tQ0+/PdAiWpwjgrJDEZfl1gyb0rKKzZrZ7M1WMJd9QutCoLexfEneHlJGPVag+MbILrh9B+0n8clE++R8kyesx8C+GN1KSPmm9nvtUmkrRmRQ06LNhDn0DK8Ndyjsnp43hK2SKtWIsRTIGfU9XXGS0gVwvV3PQAGFdGxYSuA4K1o+WHjpDTST8uyPbIjJoi0WtwoYxhpxzwGnLOBpqt5KngX7Ze8mGHiLGKhijPVdh1n49+x7T+q2PtMmrC9g4RGlhjk1epsVEbyObNAPjijrU4g2D2dlpfMc2aiL5Bp9DyHU0SUJmIKGFeaF6zdGPfkt9fULv3rU7iuAUNBpLXMphSClvQPndVyjVxhqnIub7tLGYyUahWgvn+0mbhxeBtzm0vGXiZC9N7jvfmv74rJSOsnzjjvXtqZwH4/3DfsFBcId8QXanhGUZIimuY8ixZeY2eKSbHSbm8A5JcT8nVtyvqlFKASXcFwB5aLgjFKI3nZ6dgdXDnfX1cephCJr8oSR/GTQUo6hAKFPcxVXKXmOIq6tWRVWiR57TcEMFAAi5OdGj5UAdLXs0n1CQdag+OXIYd9ZznUG471hLD9gAAAZ1qS+xHL3ly80XtN51uNELsghfJEYcb6AoMriY9sPYNYRtG3J4NNhQdfrGG+fg4e1C/2+NTuQSXoI3fgNEdWZ92jQXYwAAAABJRU5ErkJggg==',
review:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB8AAAAfCAYAAAAfrhY5AAAAAXNSR0IArs4c6QAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAH6ADAAQAAAABAAAAHwAAAABTT/fMAAAFBElEQVRIDeVWXWwUVRQ+997d2VVjiDRgJFgVd7cmioomSkt3a4po4m8xhociwRfFB0l8MjHEPyQmxKBPasKLSnyQB0ETlUSQhHYFKxKVCIRti5X/WrdN1DYzOztz/M60Y3en27ItLyaeZObce/7Pufeee4n+r6AuI3FF9960kBLaItcZpUNnh2dra1bOE7klaeb4aqW4DY5WKFLzJh3yIJH6xmfaU/LKX9PB/t8nebVH9TlvuXlhIhbbDOENoRkmcoj4PDGNkVIWxgurgvFpiz0yvJWODf0d6kTxJZ1buaY1mmjnhGKRff6ENe9XvveLU3KKZJdtuuJqQwmel/RiKTLUzsRPIpBbmMlVzA/Z+cK+qGOZz+jcymZe0Uq9LoIwuJ1c7y3nUH+fzGeEbGqBReY5RfyaUkp7Pq9384UdM+pUMpPZ9OZkrokTuYydyKY3VvLqHSdWpFdB/4TYsVrTnVG9mpkj4w5kvFuEfebVpe7CZ1HFeufx5tQyEzd7mfkan7173Hz/kVAXyzkVUKq3hQqFjZfjWGy4h/p+ZI/XSfmNNu8JLQQTDkKMEm1BOR6D6++c7sK/uzvkzwV7Z4p9prFhMQJ41Fw/f8Q7PdwjdqKZaxyhx4Xh+d7zgucMqVSiUtfXtD2Ya/0MTfCqnCdamx5A1rdB6IfKtak0Us84mc3sSC4ytpVbsjSUdw8UDmMZ94n9xLW6XehVzpXm5UJk9ncIngvA8QdoOutg5WzJjVW3XKW+EJvKqBbBMfmFgKZwp0JonqKfQ9pscDLb9DE6x1pxbDt+M/X0navW904QuhCgSX7VmStaJETjafTpGoA2W4MakHCeP51w/Af75ZVwfDYq63tmvBJMC4Q36fxuimOzXSVEh0u24EoImk4sNhjPZdZX0mWcyGZ2o50+gYyHfFYrnfypQlQmmCt2J3ASWE86P0IuemjAtIwJgqg04Hm0C/OLhtSH0nZDHjLehSPUAceDftlrL3WfPBrypmBW8Qma+PGr1hxbYUSYik0j0HEZh+Ae7P2JWtMdRuk90u+tbJON/bEEW2Q1ZC6g1PeVDk6T8YQRbRjLho7PKrhuJzOHAMgDIgfcJjgKbr63x+PyKimvVrQVjjegWufZLeemLXWlEeZbZQr7JwVXOcfNFXQeUJ8SZi2Q8++5/oNSZnxnbFVeXtdNB2OKNJYHWr4/tcM5pTIuE8YuVYtR1qDT1QxA+rVfztn26DLq6j9TSyZKS7Zm7of3FiTY59hjwf1elTn1/DqIHf+5KGI934gaqJwHZf7+XLGSNtOYNb0U8BnvgiPnx2Rc7RwEZ7S8CQH0Yj2X4ghtCxQu85fMZV7FUcQLhwacsdF3Q3NTbjW6MOLEGuefwvHpxNdsbmwY8n4rHg4VZouTbZlnUcfxJDzu9HoG0OXGYapz0HHl9Zob5l9EtI/gezjW2GCVTxf3h0r1YiuX3oRN9o7I47540cn3flSpi+pOD3g8rlVM27H+V8pSwMQLTlfhq+k1xjmxllSzMfp9VO4OoeA1tAmPkjejejM6F+FYGwyxxgNDtcsc1+KfCGQbGk0eD8MiXrEeG2VpXzWQUbejxE/DqFzLaAHUi939cqmrsFPmUbik81AhkUvjVaPXwGQbAqm5XKEsAjyOIL50fJyYb0/+FdKjuG7noWI8m7pLk27BmcVDQV2HYJJIsQT+BWR6Ct3rqDNs7aVjx4T234V/AOc64zAaEwSyAAAAAElFTkSuQmCC',
imports:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAAAXNSR0IArs4c6QAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAHqADAAQAAAABAAAAHgAAAADpiRU/AAADaklEQVRIDe1W3UsUURQ/5951Z0sICYIwQ8lNAykMjVi/EpKixyB67Ln3/oUeeqr3CCp8ifoHAolsV7SIpBBBVw37IPuAiEra2dmd0+/O7OrONOqsPkTQeZi599xzzu983HvuJfpP/0oGrMH02e34qrajVNWxhjoeMeuH1mDngyov7p/jCgbkhttSlpucYuJuIbHxt4TosZ2dH4GcG5DdYFI/cHdbk7Un+Rxg6QibUwVn9TRNvf8VsRZg1Qfc39mc0vKUiA+KyBIzpTA+QGR4pDE+gchnbGd1GOBfA0ihSewaJzMdRywtswYUQO+E1XlX6KaxByeuFtzSBaT9JSI5mko0TtNQO+Q2pljAib50hhP8AultEqHpQqncW8zOzcCJgjENsH008fqtrYrnEPECGK0p0pNWpj2qHJ43sYC1VreQ1t2IaMzOzffQ5NJnT5vdBvMXUru8+fjyR1sKp4xzcKeFGxJj1NWV9NZCn1jASOk15POenc2fCegLI8AQ5d6s2NruR/pfwaUszc4WQxLeNBHFDPOcifyoQzQa5iMqbCgQUzCq8eWCTdT9p/w6J1bE6+LBkWLx9V3kpE7aETDgfEDF5TpxaUfAiqRSKo5VslrnAgoNA+09Wunr5MqdwsTC7VrBTcdSSfmmQkTo7VcgctkWty8QsVJ6GDtlSBT3bmHDX2ZVX+cTajWt1hI+GQAG81vFYikWsFQ2lUjMGjM2O0hJMQCMs+rPhbzGsBU4Ggd6tTEUOk4bKlbslykVAJbquSSJBYwGsYIu9cMl/rIhVmCBvStTFCjAN60AJMxhfkjMn9q5/A27WG5xsvm7kQIhJnOlJDj/kQA4Jn5HCilGTp8tfo/kRzCRHT+TrtIh4Po7UIT9zVhrpyAE7OuIcONm2ttdwx5q8nQVBWsJwE9mAVfggDV06PB2AaL0koOdxxCl9yJlcVfXQq8KW4MdY8w84s2FPqAZ/8SWQ20wktqHHJeIUTWP2MGag83jnX8wIY82KmQZXYCY+3q/b1MmCrn8cKBlmgVc5BctSt33wJma1z3DqDIBnAPQapMBF1D+t+qIv4n8F6cyTKOKO2UOdi9hWK6YwjBEDZn0cZ1Qe0ncMiqioYX4zEHDWQSvxAathlzlP2u1rNlMuGgYWjOVRZfYdUq5xSc1Gn9n+BtYWx9MAG/T0QAAAABJRU5ErkJggg==',
calendar:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB8AAAAfCAYAAAAfrhY5AAAAAXNSR0IArs4c6QAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAH6ADAAQAAAABAAAAHwAAAABTT/fMAAADvklEQVRIDe1XO2sUURQ+Zza7Oz6iiBrRaALR7PoAGytjdsXCQjtFNKCNIKJgbylYiPkBlqJW/gQ7IQmCD2wsIoliF0VEUGPMrDszx+/cO7M7M5tslEw6D2Hvued5z+veCdF/6J6BQrlemXbrlUfdxdpct1Z5vJK80xbvgo3s3crEB0j4ZLk+NNxFss1iHhPhc6Va9XCbmMb+ynmPU6gYNZaiSHFd2kTnrnx0776IWhQSt1PCUngpBlJ2h5ividAG8BuEsCG4MZL9SiSLQryZRRaJ2AfdF5bA8vknC22CzqDdyxesIbKwHnoToUO3mxOzr5TX4Rx1mgS5ZhXX6FfCy97Uu4eptJdr1evqGKkKcNa7PoXHQ2oeDoVu6jFAb4REl7yFec3IkNcI9njBr36zKk7+gBc2B0nkqgBUByHfUr6EdAoWXiqN2HngjlaGUpG79eozsEbg5Eljcva0EYx+wFNjc97kzO4kfTkcpfuM0mxsTM3oQVsQ2dFA7vW0qEBA6EN5FZlL0hX3Auon/3dU1yy3c+8Tn0U7mOiTXPh4ayaHaFfKOZw6tgv4W1LB4M9mPnbQuhD8qRnNYicIlYwPoWKq5sxs9szS16mVE4V5R2wpHXlERa0uoPnO6JZJPAwaFmTFgCCjjL5TaI1XwW4FmbMBRFkM0XzaefMw9BvW3MTIUso5pBo60Pgr46dsDBL3mhXEaB8jWFvEiJXYxygMAt2eUIrRIOWcGAMBUe32QMJx3GyO+OIKk9s6TBw1YiIO2g0lhdhdbJxMB4VhAdmAHC9CYCeyNY5EbsK+mXYOa6qJDDz3p95P6NWVN7i16hXYPKKFTDVc7MjhuL4xJceVcV0DkN1C2jkuYGUg956uawS2PMK45pcAVMicbglWDiRMCwBtEGScc6YHcvCVMYEuta0k7GecS9HISjy/Gc1ctjZyVD2ddkzkmkeOhNvxzHQ75lHsTZVLhCsYQbtn0h5djexk6CsY+ie2nShVWUMny5yo9UakneODJR6x0DbeMvqrIaOvWh+Uycgx/HEnOks9BKvx2dZlOqgbJL+RdB7C+ydlYL1YOlrZr3ieUKpXz8PeFmuTp+1VF3lwj1VPUIGe6lZLAOYbvMY/cJro/VYGHh98M0MAa/yuKx00Kwce6Do5+FqBTAl2emFvG9Zhta2Ab0F9vdNQqlXGHObHaWquuzlvoXmIXn/43uHcuBkdGihz8YY5Ld54vDemPDiqvuJNhJn4mjEaiDZxK5pPAuSBGdGbcdb/cgTv+AtEfD8O5Q+bwUTffNlYHQAAAABJRU5ErkJggg==',
expired:'data:image/png;base64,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',
today:'data:image/png;base64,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',
overdue:'data:image/png;base64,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',
needsReview:'data:image/png;base64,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'}
const labels = {ready:'To prepare', preparing:'Preparing', submitted:'Submitted', supplement:'Needs documents', rejected:'Rejected', review:'Awaiting approval', renewed:'Renewed', ended:'Closed'}
const dayFormat = new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'})
const days = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'})
const content = document.querySelector('#content')
const dialog = document.querySelector('#dialog')
const editor = document.querySelector('#editor')
const toast = document.querySelector('#toast')
const filenames = ['company','site','type','number','authority','channel','start','expiry','target','owner']
const emptySample = filenames.join(',') + '\nSample Foods,Store X,Office license,DEMO-101,Local council,Online,2026-01-01,2026-12-31,2026-12-01,Mei\n'
const parts = Object.fromEntries(days.formatToParts().map(({type,value})=>[type,value]))
const today = [parts.year,parts.month,parts.day].join('-')
let query = {view:'overview', scope:'Team', company:'', filter:'', search:'', archived:false, license:null}
let importPreview = null
let toastTimeout
let user = null
let state = {licenses:[],batches:[]}

const login = document.querySelector('#sign-in')
const loginForm = document.querySelector('#login-form')
const loginError = document.querySelector('#login-error')
const app = document.querySelector('#register-app')
const isAdmin = () => user?.role === 'admin'

function signedOut(message='') {
  user = null
  state = {licenses:[],batches:[]}
  importPreview = null
  content.replaceChildren()
  if (dialog.open) dialog.close()
  login.hidden = false
  app.hidden = true
  loginForm.reset()
  loginError.textContent = message
}
async function api(path, method='GET', data) {
  const response = await fetch(path, {
    method, headers:data===undefined ? {} : {'Content-Type':'application/json'},
    body:data===undefined ? undefined : JSON.stringify(data)
  })
  const result = await response.json()
  if (!response.ok) {
    if (response.status===401 && user) signedOut('Your session ended. Sign in again.')
    throw new Error(result.error || 'Unable to complete this request.')
  }
  return result
}
async function showRegister(account) {
  user = account
  state = await api('/api/licenses')
  document.querySelector('#account').textContent = account.display_name + (isAdmin() ? ' · Admin' : '')
  document.querySelector('[data-view="imports"]').hidden = !isAdmin()
  login.hidden = true
  app.hidden = false
  query.company = ''
  query.scope = 'Team'
  serveView('overview')
}
function notice(message) {
  toast.textContent = message
  clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => toast.textContent = '',4500)
}
async function changeLicense(item, action, data={}) {
  const updated = await api('/api/licenses/'+encodeURIComponent(item.id),'POST',{version:item.version,action,data})
  state.licenses = state.licenses.map(record=>record.id===item.id ? updated : record)
}
async function saveNew(records, batch=false, skipped=0) {
  const result = await api('/api/licenses','POST',{records,batch,skipped})
  state.licenses.unshift(...result.licenses)
  state.batches = result.batches
  return result.licenses
}
function serveView(view) {
  if (!user || (view==='imports' && !isAdmin())) return
  query = {...query,view,filter:'',search:'',archived:false,license:null}
  render()
  window.scrollTo(0,0)
}
function openLicense(id) {
  query.license = id
  render()
  window.scrollTo(0,0)
}
function closeLicense() {
  query.license = null
  render()
}
const e = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const date = value => value ? dayFormat.format(new Date(value+'T00:00:00Z')) : '—'
const pill = (text, style='') => '<span class="pill '+style+'">'+e(text)+'</span>'
const icon = (name) => iconSources[name] ? '<img class="ui-icon" src="'+iconSources[name]+'" alt="">' : ''
const button = (text, action, type='', id='') => '<button type="button" class="btn '+type+'" data-action="'+action+'"'+(id ? ' data-id="'+e(id)+'"' : '')+'>'+e(text)+'</button>'
const option = (value,label,selected) => '<option value="'+e(value)+'"'+(value===selected?' selected':'')+'>'+e(label)+'</option>'
const field = (name,label,value='',type='text',required=false) => '<label>'+e(label)+'<input type="'+type+'" name="'+name+'" value="'+e(value)+'"'+(required?' required':'')+'></label>'
const area = (name,label,value='',required=false) => '<label class="wide">'+e(label)+'<textarea name="'+name+'" rows="3"'+(required?' required':'')+'>'+e(value)+'</textarea></label>'

function expiryStatus(item) {
  if (item.archive) return ['Archived','']
  const isCovered = period => period?.start && period.expiry && period.start <= today && today <= period.expiry
  if (item.progress === 'renewed' && isCovered(item.next)) return item.next.expiry === today ? ['Expires today','today'] : ['Valid','valid']
  if (isCovered(item)) return item.expiry === today ? ['Expires today','today'] : ['Valid','valid']
  if (!item.start || !item.expiry) return ['Validity needs review','review']
  if (item.start > today) return ['Not yet effective','']
  const latestExpiry = item.progress === 'renewed' && item.next?.expiry && item.next.expiry < today && item.next.expiry > item.expiry ? item.next.expiry : item.expiry
  return today > latestExpiry ? ['Expired','expired'] : ['Validity needs review','review']
}
function activePeriod(item) {
  return item.progress === 'renewed' && item.next && item.next.start <= today ? item.next : item
}
function progress(item) {
  return labels[item.progress] || labels.ready
}
function actionFor(item) {
  if (item.progress === 'supplement') {
    const due = [item.followup,item.supplementDue].filter(Boolean).sort()[0]
    return ['Provide documents',due || '']
  }
  if (item.progress === 'submitted') return ['Check application',item.followup]
  if (item.progress === 'review') return ['Approve new license',item.followup]
  if (item.progress === 'rejected') return ['Review rejection',item.followup]
  if (item.progress === 'ended') return ['—','']
  if (item.progress === 'renewed') return item.next?.start <= today ? ['Prepare next renewal',item.next.target] : ['—','']
  if (item.reviewReason) return ['Verify source details','']
  return [item.progress === 'preparing' ? 'Submit application' : 'Prepare renewal',item.target]
}
function hasOverdue(item) {
  const due = actionFor(item)[1]
  return Boolean(due && due < today)
}
function urgency(item) {
  const validity = expiryStatus(item)[1]
  const due = actionFor(item)[1]
  if (validity === 'expired') return 0
  if (validity === 'today') return 1
  if (hasOverdue(item)) return 2
  if (due === today) return 3
  if (item.reviewReason) return 4
  return 5
}
function activeQueue() {
  return state.licenses.filter(item => !item.archive &&
    (!query.company || item.company === query.company) &&
    (query.scope !== 'Unassigned' || !item.owner))
}
function selectCompany() {
  const companies = [...new Set(state.licenses.map(item => item.company))].sort()
  return '<label class="filter-label">Company<select id="company-filter">'+option('','All companies',query.company)+companies.map(company=>option(company,company,query.company)).join('')+'</select></label>'
}
function stat(title,key,count,iconName) {
  return '<button class="stat" type="button" data-action="stat" data-id="'+key+'" data-filter="'+key+'" aria-pressed="'+(query.filter===key)+'">'+icon(iconName)+'<span>'+title+'<strong>'+count+'</strong></span></button>'
}
function table(headers,rows,empty,extra='') {
  if (!rows.length) return '<div class="table-wrap"><p class="empty">'+e(empty)+'</p></div>'
  return '<div class="table-wrap" tabindex="0" role="region" aria-label="License records"><table class="'+extra+'"><thead><tr>'+headers.map(head=>'<th scope="col">'+e(head)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'
}
function overview() {
  const queue = activeQueue()
  const filters = {expired:item=>expiryStatus(item)[1]==='expired', today:item=>expiryStatus(item)[1]==='today', overdue:hasOverdue, review:item=>Boolean(item.reviewReason)}
  const items = queue.filter(item=> !query.filter || filters[query.filter](item)).sort((a,b)=>urgency(a)-urgency(b) || (actionFor(a)[1] || '9999').localeCompare(actionFor(b)[1] || '9999'))
  const rows = items.map((item,index) => {
    const [status,color] = expiryStatus(item)
    const [action,due] = actionFor(item)
    const period = activePeriod(item)
    const dueLabel = due && due === today ? 'Action due today' : due && due < today ? 'Action overdue' : ''
    return '<tr class="'+(index===0?'highlight':'')+'"><td><div class="record-title">'+e(item.type)+' · '+e(item.site==='—'?item.company:item.site)+'</div>'+pill(status,color)+'</td><td>'+e(action)+(dueLabel?'<br>'+pill(dueLabel,due<today?'overdue':'valid'):'')+'</td><td class="mono">'+(!due&&item.reviewReason?pill('Needs review','review'):date(due))+'</td><td class="mono">'+date(period.expiry)+'</td><td>'+e(item.owner||'Unassigned')+'</td><td>'+button('Open license','open',index===0?'primary':'quiet',item.id)+'</td></tr>'
  })
  return '<h1>Renewal overview</h1><div class="stats">'+stat('Expired','expired',queue.filter(filters.expired).length,'expired')+stat('Expires today','today',queue.filter(filters.today).length,'today')+stat('Action overdue','overdue',queue.filter(filters.overdue).length,'overdue')+stat('Needs review','review',queue.filter(filters.review).length,'needsReview')+'</div><div class="heading"><h2>Renewal queue</h2></div><div class="toolbar"><div class="segment" aria-label="Queue scope">'+['Unassigned','Team'].map(scope=>'<button type="button" data-action="scope" data-id="'+scope+'" aria-pressed="'+(query.scope===scope)+'">'+scope+'</button>').join('')+'</div>'+selectCompany()+(query.filter?button('Clear status filter','clear','quiet'):'')+'</div>'+table(['License','Next action','Action date','Expiry date','Owner',''],rows,'No licenses match these filters.','overview-table')+'<p class="results">'+items.length+' '+(items.length===1?'license':'licenses')+'</p>'
}
function register() {
  const match = query.search.trim().toLowerCase()
  const items = state.licenses.filter(item=>(query.archived||!item.archive) && (!query.company||item.company===query.company) &&
    [item.type,item.number,item.company,item.site,item.authority,item.owner,item.source?.folio,item.source?.reportingName,item.next?.number].join(' ').toLowerCase().includes(match))
  const rows = items.map(item=>'<tr><td><div class="record-title">'+e(item.type)+'</div><span class="muted fine">'+e(activePeriod(item).number)+'</span></td><td>'+e(item.company)+' · '+e(item.site)+'</td><td class="mono">'+date(activePeriod(item).target)+'</td><td class="mono">'+date(activePeriod(item).expiry)+'</td><td>'+pill(...expiryStatus(item))+'</td><td>'+e(progress(item))+'</td><td>'+button('Open license','open','quiet',item.id)+'</td></tr>')
  return '<div class="heading"><h1 class="heading-title">License register</h1>'+(isAdmin()?'<div class="actions">'+button('Import licenses','imports')+button('Add license','add','primary')+'</div>':'')+'</div><div class="toolbar"><label><input type="search" id="search" aria-label="Search licenses" placeholder="Search licenses or file numbers" value="'+e(query.search)+'"></label>'+selectCompany()+'<label><input type="checkbox" id="archive-filter"'+(query.archived?' checked':'')+'> Include archived</label></div><div id="register-results">'+table(['License','Company / site','Renewal target','Expiry date','Validity','Progress',''],rows,'No licenses found.')+'<p class="results">'+items.length+' records</p></div>'
}
function reviewQueue() {
  const hasIssue = item=>item.reviewReason||['review','rejected'].includes(item.progress)
const items = state.licenses.filter(item=>!item.archive && (
  (!query.filter||query.filter==='data') ? hasIssue(item) : query.filter==='owner' ? !item.owner : hasIssue(item)||!item.owner
))
  const rows = items.map(item=>{
    const reasons = [item.reviewReason,!item.owner?'Unassigned':'',item.progress==='review'?'New license awaits approval':'',item.progress==='rejected'?'Application rejected':''].filter(Boolean)
    return '<tr><td><div class="record-title">'+e(item.type)+'</div><span class="muted fine">'+e(item.company)+' · '+e(item.site)+'</span></td><td>'+reasons.map(reason=>e(reason)).join('<br>')+'</td><td>'+e(item.owner||'Unassigned')+'</td><td>'+button('Open license','open','primary',item.id)+'</td></tr>'
  })
  return '<h1>Review queue</h1><p class="page-note">Resolve date conflicts, assign owners and review renewal outcomes.</p><div class="toolbar"><label>Show<select id="review-filter">'+option('data','Data and renewal reviews',query.filter||'data')+option('owner','Unassigned licenses',query.filter)+option('all','All open items',query.filter)+'</select></label></div>'+table(['License','Reason for review','Owner',''],rows,'No outstanding reviews.')
}
function detail(item) {
  const [validity,color] = expiryStatus(item)
  const period = activePeriod(item)
  const [action,due] = actionFor(item)
  const data = [['Company / site',item.company+' · '+item.site],['License number',period.number],['Authority',item.authority],
    ['Channel',item.channel],['Owner',item.owner||'Unassigned'],['Valid from',date(period.start)],
    ['License expiry',date(period.expiry)],['Renewal target',date(period.target)],['Next action',action],['Action date',date(due)]]
  const details = data.map(([name,value])=>'<div><dt>'+e(name)+'</dt><dd>'+e(value)+'</dd></div>').join('')
  const timeline = item.activity.length ? '<ol class="timeline">'+item.activity.map(event=>'<li><strong>'+e(event.title)+'</strong> <small class="muted">'+date(event.date)+(event.by?' · '+e(event.by):'')+'</small><span>'+e(event.text)+'</span></li>').join('')+'</ol>' : '<p class="muted">No activity recorded.</p>'
  const history = item.history.length ? item.history.map(entry=>'<p class="panel-line"><strong>'+e(entry.number)+'</strong> · '+date(entry.start)+' to '+date(entry.expiry)+'</p>').join('') : '<p class="muted">No previous license periods.</p>'
  const newLicense = item.next ? '<div class="card"><h3>'+(item.progress==='review'?'Pending license':'Approved license')+'</h3><p>'+e(item.next.number)+' · '+date(item.next.start)+' to '+date(item.next.expiry)+'</p><p class="muted">Renewal target '+date(item.next.target)+'</p><p>'+e(item.next.evidence)+'</p></div>' : ''
  let actions = ''
  if (item.archive) actions = isAdmin() ? button('Restore license','restore') : ''
  else {
    const transitionButtons = {
      ready:[['Start preparing','prepare'],['Record submission','submit']],
      preparing:[['Record submission','submit']],
      submitted:[['Record new license','new-period'],['Request documents','supplement'],['Record rejection','reject'],['Set follow-up','followup']],
      supplement:[['Record resubmission','submit'],['Record rejection','reject'],['Set follow-up','followup']],
      rejected:[['Prepare again','prepare'],['Close renewal','end']],
      review:[['Approve new license','approve'],['Return for correction','return']],
      renewed:item.next?.start <= today ? [['Start next renewal','roll']] : [],
      ended:[['Reopen renewal','prepare']]
    }
    actions = (transitionButtons[item.progress]||[]).filter(([,action])=>isAdmin() || !['approve','return','end'].includes(action)).map(([label,act],i)=>button(label,act,i===0?'primary':'')).join('')
    actions += button('Edit details','edit')+(isAdmin()?button('Archive','archive','quiet'):'')
  }
  const needsReview = item.reviewReason ? '<div class="notice"><strong>Needs review</strong><p>'+e(item.reviewReason)+'</p><p class="fine">Original date '+date(item.sourceTarget)+' · Candidate '+date(item.candidateTarget)+'</p>'+button('Verify renewal target','verify-date')+'</div>' : ''
const source = item.source
const sourceFields = source ? [
  ['Company / site as written',source.reportingName],['File number as written',source.rawNumber],
  ['Period as written',source.period],['Portal / office as written',source.portal],
  ['Listed lead time',source.leadDays ? source.leadDays+' days' : '—'],
  ['Renewal date as written',date(item.sourceTarget)],['Calculated renewal date',date(item.candidateTarget)]
] : []
const sourceCard = source ? '<div class="card"><h3>Source record</h3><p class="muted">'+e(source.name || 'Imported license list')+' · '+e(source.folio?'Folio '+source.folio:'Unnumbered')+' · Table row '+e(source.row)+'</p><dl class="fields source-fields">'+sourceFields.map(([label,value])=>'<div><dt>'+e(label)+'</dt><dd>'+e(value)+'</dd></div>').join('')+'</dl><p class="panel-line">'+e(source.note)+'</p></div>' : ''
const archiveNote = item.archive ? '<div class="notice"><strong>Archived'+(item.archive.date?' '+date(item.archive.date):'')+'</strong><p>'+e(item.archive.reason)+'</p></div>' : ''
  return '<div class="toolbar">'+button('Back to '+({overview:'overview',register:'register',review:'review queue',imports:'imports'}[query.view]),'back','quiet')+'</div><div class="heading"><h1 class="heading-title">'+e(item.type)+'</h1><div class="actions">'+pill(validity,color)+pill(progress(item),item.progress)+'</div></div>'+needsReview+archiveNote+'<div class="card"><h3>License details</h3><dl class="fields">'+details+'</dl></div><div class="toolbar">'+actions+'</div>'+newLicense+'<div class="grid"><div class="card"><h3>Renewal activity</h3>'+timeline+'</div><div class="card"><h3>Previous license periods</h3>'+history+'</div></div>'+sourceCard
}
function imports() {
  const batches = state.batches.map(batch=>'<tr><td>'+date(batch.date)+'</td><td>'+batch.added+'</td><td>'+batch.review+'</td><td>'+batch.skipped+'</td></tr>')
  const result = importPreview ? importPreview.map(entry=>'<tr><td>'+entry.line+'</td><td>'+e(entry.record?.type||'—')+'</td><td>'+pill(entry.status,entry.status==='Add for review'?'review':'')+'</td><td>'+e(entry.reason)+'</td></tr>') : []
  const addable = importPreview?.some(entry=>entry.status.startsWith('Add'))
  return '<h1>License imports</h1><p class="page-note">Import CSV records into the shared register.</p><div class="card import-input stack"><h3>Preview a CSV</h3><p class="muted">Use one row per license and dates in YYYY-MM-DD. Leave the target blank to send it for review.</p><div class="actions">'+button('Download sample CSV','sample-csv')+'<input id="csv-file" aria-label="Choose a CSV file" type="file" accept=".csv,text/csv"></div><form id="csv-form" class="stack"><label for="csv-text" class="strong">CSV content</label><textarea rows="5" id="csv-text" placeholder="'+e(filenames.join(','))+'" required></textarea><p class="error" id="csv-error" role="alert"></p><button class="btn primary">Preview import</button></form></div>'+(importPreview?'<div class="card stack"><h3>Import preview</h3>'+table(['Row','License','Result','Details'],result,'No rows to import.')+'<div class="actions"><button type="button" class="btn primary" data-action="confirm-import"'+(addable?'':' disabled')+'>Confirm import</button>'+button('Discard preview','discard-import','quiet')+'</div></div>':'')+'<div class="card"><h3>Import history</h3>'+table(['Imported on','Added','Added for review','Skipped'],batches,'No completed imports.')+'</div>'
}
function render() {
  document.querySelector('#today-label').dateTime = today
  document.querySelector('#today-label').textContent = date(today)
  document.querySelectorAll('[data-view]').forEach(nav=>nav.dataset.view===query.view?nav.setAttribute('aria-current','page'):nav.removeAttribute('aria-current'))
  const item = state.licenses.find(record=>record.id===query.license)
  content.innerHTML = item ? detail(item) : ({overview,register,review:reviewQueue,imports}[query.view])()
}
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(value+'T00:00:00Z')
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0,10) === value
}
function datesError(data,requireTarget=false) {
  if (!validDate(data.start)||!validDate(data.expiry)) return 'Enter a valid start date and expiry date.'
  if (data.start > data.expiry) return 'The expiry date must be on or after the start date.'
  if ((requireTarget||data.target) && !validDate(data.target)) return 'Enter a valid renewal target.'
  if (data.target && data.target > data.expiry) return 'The renewal target must be on or before the expiry date.'
  return ''
}
function values(form) {
  return Object.fromEntries([...new FormData(form)].map(([name,value])=>[name,String(value).trim()]))
}
function promptForm(title,formFields,submitLabel,handler) {
  document.querySelector('#dialog-title').textContent = title
  editor.innerHTML = '<div class="form-grid">'+formFields+'</div><p class="error" role="alert"></p><div class="actions"><button type="submit" class="btn primary">'+e(submitLabel)+'</button></div>'
editor.onsubmit = async event => {
  event.preventDefault()
  const submit = editor.querySelector('button[type=submit]')
  if (submit.disabled) return
  submit.disabled = true
  const error = editor.querySelector('.error')
  error.textContent = ''
  try {
    await handler(values(editor))
    if (dialog.open) dialog.close()
    render()
    notice(title+' saved.')
  } catch (problem) {
    error.textContent = problem.message
  } finally {
    submit.disabled = false
  }
}
dialog.showModal()
}
function licenseFields(item={}) {
  return field('company','Company',item.company,'text',true)+field('site','Site',item.site,'text',true)+field('type','License type',item.type,'text',true)+field('number','License / file number',item.number,'text',true)+field('authority','Authority',item.authority,'text',true)+field('channel','Submission channel',item.channel,'text',true)+field('start','Start date',item.start,'date',true)+field('expiry','Expiry date',item.expiry,'date',true)+field('target','Renewal target',item.target,'date')+field('owner','Owner (optional)',item.owner)
}
function required(data,names) {
  return names.some(name=>!data[name]) ? 'Complete the required fields.' : ''
}
function key(item) {
  return ['company','site','authority','number'].map(name=>item[name].toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')).concat(item.start,item.expiry).join('|')
}
function matchingPeriod(item,record) {
  if (key(item)===key(record)) return item
  if (item.next && key({...item,...item.next})===key(record)) return {...item,...item.next}
  return item.history.find(period=>key({...item,...period})===key(record))
}
function addOrEdit(item) {
  if (!item && !isAdmin()) return
  const period = item ? activePeriod(item) : null
  const current = {...item,...period}
  promptForm(item?'Edit license details':'Add license',licenseFields(current),item?'Save changes':'Add license',async data=>{
    if (item) {
      await changeLicense(item,'edit',data)
    } else {
      const [record] = await saveNew([data])
      query.license = record.id
    }
  })
  if (item) {
    const readOnly = ['company','site'].concat(isAdmin()?[]:['number','authority','start','expiry'])
    for (const name of readOnly) editor.elements.namedItem(name).readOnly = true
  }
}
async function handleLicenseAction(action,item) {
  if (!item || (item.archive && action!=='restore')) return
  if (action==='edit') return addOrEdit(item)
  const simple = {prepare:'Preparation started',roll:'Next renewal started',restore:'License restored'}
  if (Object.hasOwn(simple,action)) {
    try {
      await changeLicense(item,action)
      render()
      notice(simple[action]+'.')
    } catch (error) { notice(error.message) }
    return
  }
  const receipt = field('reference','Receipt / reference','','text',true)
  const follow = field('followup','Next follow-up','','date',true)
  const reason = area('reason','Reason / details','',true)
  const forms = {
    'verify-date': ['Verify renewal target',field('target','Confirmed renewal target','','date',true)+area('reason','Source or verification notes','',true),'Save verified date'],
    submit: ['Record submission',field('submitted','Submission date',today,'date',true)+receipt+follow,'Save submission'],
    supplement: ['Request documents',field('due','Document deadline','','date',true)+follow+reason,'Save request'],
    followup: ['Set follow-up',field('followup','Next follow-up',item.followup,'date',true),'Save follow-up'],
    reject: ['Record rejection',reason+follow,'Save decision'],
    end: ['Close renewal',reason,'Close renewal'],
    'new-period': ['Record new license',field('number','New license number',item.number,'text',true)+field('start','Start date','','date',true)+field('expiry','Expiry date','','date',true)+field('target','Next renewal target','','date',true)+area('evidence','New certificate reference / document name','',true)+area('overlap','Reason if dates overlap'),'Send for review'],
    approve: ['Approve new license','<p class="wide">Approve the new period and preserve the previous one.</p>'+area('reason','Approval notes'),'Approve and preserve history'],
    return: ['Return for correction',reason+follow,'Return application'],
    archive: ['Archive license',reason,'Archive license']
  }
  if (!Object.hasOwn(forms,action)) return
  const [title,fields,submitLabel] = forms[action]
  promptForm(title,fields,submitLabel,data=>changeLicense(item,action,data))
}
function parseCsv(input) {
  input = input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
  const rows = []
  let row = [], cell = '', inQuotes = false, quoted = false
  for (let index=0;index<input.length;index++) {
    const char = input[index]
    if (inQuotes) {
      if (char==='"' && input[index+1]==='"') { cell += '"'; index++ }
      else if (char==='"') inQuotes = false
      else cell += char
      continue
    }
    if (char==='"' && !cell && !quoted) { inQuotes = true; quoted = true; continue }
    if (char===',' || char==='\n') {
      row.push(cell.trim())
      cell = ''
      quoted = false
      if (char==='\n') { rows.push(row); row = [] }
      continue
    }
    if (quoted || char==='"') throw new Error('Check the quoting of your CSV fields.')
    cell += char
  }
  if (inQuotes) throw new Error('A quoted field is incomplete.')
  row.push(cell.trim())
  rows.push(row)
  return rows
}
function previewCsv(input) {
  const rows = parseCsv(input)
  const headers = rows.shift().map(name=>name.toLowerCase())
  if (headers.length!==filenames.length || new Set(headers).size!==filenames.length || !filenames.every(name=>headers.includes(name))) {
    throw new Error('Use the column names in the sample CSV. Remove all additional columns.')
  }
  if (!rows.some(row=>row.some(Boolean))) throw new Error('Add at least one data row.')
  if (rows.length>501) throw new Error('Import at most 500 data rows per batch.')
  const seen = new Set()
  const known = state.licenses.map(item=>item.number.toLowerCase())
  return rows.map((row,index)=>{
    if (!row.some(Boolean)) return null
    const line = index+2
    const record = Object.fromEntries(headers.map((header,i)=>[header,row[i]||'']))
    const skipped = reason=>({line,record,status:'Skip',reason})
    if (row.length!==headers.length) return skipped('Wrong number of columns.')
    const issue = required(record,filenames.slice(0,8)) || datesError({...record,target:''})
    if (issue) return skipped(issue)
    const recordKey = key(record)
    const matches = state.licenses.map(item=>matchingPeriod(item,record)).filter(Boolean)
    if (matches.some(item=>filenames.every(name=>(item[name]||'')===record[name]))) return skipped('Identical license period.')
    if (matches.length) return skipped('Existing period differs. Open it in the register to review changes.')
    if (seen.has(recordKey)) return skipped('Duplicate period within this batch.')
    seen.add(recordKey)
    const targetProblem = !record.target ? 'Renewal target is missing.' : datesError(record)
    const numberProblem = known.includes(record.number.toLowerCase()) ? 'This number is already in use. Verify the license identity.' : ''
    known.push(record.number.toLowerCase())
    const reason = [targetProblem,numberProblem].filter(Boolean).join(' ')
    return {line,record,status:reason?'Add for review':'Add',reason}
  }).filter(Boolean)
}
async function confirmImport(control) {
  if (!isAdmin() || !importPreview || control.disabled) return
  control.disabled = true
  const records = importPreview.filter(entry=>entry.status.startsWith('Add')).map(({record,reason})=>
    reason ? {...record,reviewReason:reason,sourceTarget:validDate(record.target)?record.target:'',target:''} : record
  )
  try {
    const created = await saveNew(records,true,importPreview.length-records.length)
    importPreview = null
    render()
    notice(created.length+' license records imported.')
  } catch (error) {
    control.disabled = false
    notice(error.message)
  }
}
function downloadSample() {
  const url = URL.createObjectURL(new Blob([emptySample],{type:'text/csv;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'tme-sample-import.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}

document.addEventListener('click',event=>{
  const control = event.target.closest('button')
  if (!control) return
  if (control.dataset.view) return serveView(control.dataset.view)
  const {action,id} = control.dataset
  if (action==='scope') { query.scope = id; render(); return }
  if (action==='stat') { query.filter = query.filter===id?'':id; render(); return }
  if (action==='clear') { query.filter = ''; render(); return }
  if (action==='open') return openLicense(id)
  if (action==='back') return closeLicense()
  if (action==='imports') return serveView('imports')
  if (action==='add') return addOrEdit()
  if (action==='sample-csv') return downloadSample()
  if (action==='discard-import') { importPreview = null; render(); return }
  if (action==='confirm-import') return confirmImport(control)
if (action==='refresh') {
  control.disabled = true
  return api('/api/licenses').then(data=>{
    state = data
    if (query.license && !state.licenses.some(item=>item.id===query.license)) query.license = null
    render()
    notice('Register refreshed.')
  }).catch(error=>notice(error.message)).finally(()=>control.disabled=false)
}
if (action==='logout') return api('/api/logout','POST',{}).then(()=>signedOut()).catch(error=>notice(error.message))
  if (action) handleLicenseAction(action,state.licenses.find(item=>item.id===query.license))
})
document.addEventListener('change',async event=>{
  const input = event.target
  if (input.id==='company-filter') { query.company = input.value; render() }
  if (input.id==='review-filter') { query.filter = input.value; render() }
  if (input.id==='archive-filter') { query.archived = input.checked; render() }
  if (input.id==='csv-file' && input.files.length) {
    const file = input.files[0]
    const error = document.querySelector('#csv-error')
    if (file.size>1000000) { error.textContent = 'Choose a CSV under 1 MB.'; return }
    try {
      const csv = document.querySelector('#csv-text')
      csv.value = await file.text()
      error.textContent = ''
    } catch { error.textContent = 'Could not read the file.' }
  }
})
document.addEventListener('input',event=>{
  if (event.target.id==='search') {
    query.search = event.target.value
    const next = document.createElement('template')
    next.innerHTML = register()
    document.querySelector('#register-results').replaceWith(next.content.querySelector('#register-results'))
  }
})
document.addEventListener('submit',event=>{
  if (event.target.id!=='csv-form') return
  event.preventDefault()
  const textInput = document.querySelector('#csv-text')
  try {
    importPreview = previewCsv(textInput.value)
    const text = textInput.value
    render()
    document.querySelector('#csv-text').value = text
    notice('Import preview ready.')
  } catch (err) {
    importPreview = null
    const text = textInput.value
    render()
    document.querySelector('#csv-text').value = text
    document.querySelector('#csv-error').textContent = err.message
  }
})
document.querySelector('#close-dialog').onclick = ()=>dialog.close()
document.querySelectorAll('[data-icon]').forEach(img=>{
  const source = iconSources[img.dataset.icon]
  if (source) img.src = source
  else img.remove()
})
loginForm.addEventListener('submit',async event=>{
  event.preventDefault()
  const submit = loginForm.querySelector('button')
  if (submit.disabled) return
  submit.disabled = true
  loginError.textContent = ''
  const credentials = Object.fromEntries(new FormData(loginForm))
  try {
    const account = await api('/api/login','POST',credentials)
    await showRegister(account)
  } catch (error) {
    signedOut(error.message)
  } finally {
    loginForm.elements.namedItem('password').value = ''
    submit.disabled = false
  }
})
api('/api/session').then(showRegister).catch(()=>signedOut())
