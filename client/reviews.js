import { createHmac,randomUUID,scrypt,timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { get,put } from '@vercel/blob'

const derive=promisify(scrypt)
const cookie='__Host-omcif-review'
const options={access:'private',addRandomSuffix:false,contentType:'application/json'}
export const sample = 'OMCIF SAMPLE | FICTIONAL SAMPLE ID | ALEX EXAMPLE | SAMPLE-0001'
const path='portfolio/access.json'
const equal=(a,b)=>a.length===b.length && timingSafeEqual(a,b)
const configured=()=>Boolean(process.env.BLOB_READ_WRITE_TOKEN && process.env.REVIEW_ADMIN_USER && /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(process.env.REVIEW_ADMIN_HASH||''))
function sign(text){
  return createHmac('sha256',process.env.REVIEW_ADMIN_HASH).update('review:'+text).digest('hex')
}
function valid(req){
  const value=(req.headers.cookie||'').split('; ').find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)||''
  const [expires,nonce,signature]=value.split('.')
  return Number(expires)>Date.now() && nonce && signature && equal(Buffer.from(signature),Buffer.from(sign(expires+'.'+nonce)))
}
async function read(storage={get}){
  const file=await storage.get(path,{access:'private',useCache:false})
  if(!file)return {rows:{}}
  return {rows:await new Response(file.stream).json(),etag:file.blob.etag}
}
export async function reviewService(req,res,members,member,storage={get,put}){
  res.setHeader('Cache-Control','private, no-store')
  const reply=(status,body)=>res.status(status).json(body)
  const action=req.body?.action
  if(req.method==='POST' && (!req.headers['content-type']?.startsWith('application/json') || (req.headers.origin && req.headers.origin!=='https://'+req.headers.host)))return reply(403,{})
  if(req.method==='POST' && action==='logout'){
    res.setHeader('Set-Cookie',cookie+'=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0')
    return reply(200,{ok:true})
  }
  if(!configured()) return reply(503,{error:'Administrator setup pending. Review access is locked.'})
  if(req.method==='POST' && action==='login'){
    const {username,password}=req.body
    if(typeof password!=='string'||password.length>256)return reply(401,{})
    const [salt,hash]=process.env.REVIEW_ADMIN_HASH.split(':')
    const digest=await derive(password,Buffer.from(salt,'hex'),64,{N:32768,maxmem:67108864})
    if(!equal(digest,Buffer.from(hash,'hex'))||username!==process.env.REVIEW_ADMIN_USER)return reply(401,{})
    const text=(Date.now()+1800000)+'.'+randomUUID()
    res.setHeader('Set-Cookie',cookie+'='+text+'.'+sign(text)+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=1800')
    return reply(200,{ok:true})
  }
  const sending=req.method==='POST' && req.body?.status==='pending'
  if(sending){
    if(!member||member.id==='MEM-0001'||member.id!==req.body.id)return reply(403,{})
  }else if(!valid(req))return reply(401,{})
  const {rows,etag}=await read(storage)
  if(req.method==='GET' && req.query?.view==='members'){
    return reply(200,members.filter(m=>m.id!=='MEM-0001').map(({id,fullName})=>{
      const row=rows[id]
      return {id,fullName,status:row?.status||'required',
        ...(row?.sample===sample ? {sample} : {}),
        ...(row?.status==='pending' ? {request:row.request} : {})}
    }))
  }
  if(req.method==='GET')return reply(200,Object.values(rows).filter(x=>x.status==='pending'))
  if(req.method!=='POST')return reply(405,{})
  const {id,status,request}=req.body
  const user=members.find(m=>m.id===id && id!=='MEM-0001')
  if(!user)return reply(400,{})
  if(sending){
    if(req.body.sample!==sample || req.body.document!==undefined)return reply(400,{})
    if(rows[id] && rows[id].status!=='rejected')return reply(409,{})
    rows[id]={id,sample,fullName:user.fullName,status,request:randomUUID(),submittedAt:new Date().toISOString()}
  }else{
    if(!['approved','rejected'].includes(status))return reply(400,{})
    if(rows[id]?.status!=='pending'||rows[id].request!==request)return reply(409,{})
    rows[id]={...rows[id],status,decidedAt:new Date().toISOString()}
  }
  try{await storage.put(path,JSON.stringify(rows),{...options,...(etag?{ifMatch:etag,allowOverwrite:true}:{})})}
  catch{return reply(409,{error:'Refresh the queue and try again.'})}
  return reply(200,{status})
}
export async function gate(member,portfolio,storage={get}){
  if(member.id==='MEM-0001')return member
  const review=configured() ? (await read(storage)).rows[member.id]?.status||'required' : 'required'
  if(review==='approved'){
    const {investments,deductions,distributionsYTD,performanceHistory,summary,riskProfile}=portfolio
    return {id:member.id,fullName:member.fullName,role:'Member',review,sharedPreview:true,
      investments,deductions,distributionsYTD,performanceHistory,summary,riskProfile}
  }
  return {id:member.id,fullName:member.fullName,verificationOnly:true,review}
}
