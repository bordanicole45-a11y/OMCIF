import {reviewService,gate,sample} from './reviews.js'
import {randomBytes,scryptSync} from 'node:crypto'
import assert from 'node:assert/strict'
const user={id:'committee-viewer',fullName:'Example'}
let cookie='',file
const storage={get:async()=>file?{stream:file,blob:{etag:'one'}}:null,put:async(path,body)=>{file=body}}
async function call(body,expected,member=null,query={}){
 const req={query,headers:{cookie,'content-type':'application/json'},method:body?'POST':'GET',body}
 const res={setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},status(n){assert.equal(n,expected);return this},json(data){return data}}
 return reviewService(req,res,[user],member,storage)
}
delete process.env.REVIEW_ADMIN_HASH
await call(null,503)
const password=randomBytes(32).toString('hex'),salt=randomBytes(16)
process.env.REVIEW_ADMIN_USER='reviewer'
process.env.BLOB_READ_WRITE_TOKEN='test'
process.env.REVIEW_ADMIN_HASH=salt.toString('hex')+':'+scryptSync(password,salt,64,{N:32768,maxmem:67108864}).toString('hex')
await call(null,401,user)
await call(null,401,null,{view:'members'})
await call({action:'login',username:'reviewer',password:'incorrect'},401)
await call({id:user.id,status:'pending'},400,user)
assert.equal(file,undefined)
await call({id:user.id,status:'pending',sample,document:{}},400,user)
await call({id:user.id,status:'pending',sample},200,user)
const waiting=await gate(user,{summary:{}},storage)
assert(waiting.verificationOnly && waiting.review==='pending' && !waiting.summary)
await call({id:user.id,status:'approved'},401,user)
await call({action:'login',username:'reviewer',password},200)
for(const status of ['rejected','approved']){
 const [row]=await call(null,200)
 await call({...row,status},200)
 await call({...row,status},409)
 if(status==='rejected')await call({id:user.id,status:'pending',sample},200,user)
}
const directory=await call(null,200,null,{view:'members'})
assert.deepEqual(directory,[{id:user.id,fullName:user.fullName,status:'approved',sample}])
const result=await gate(user,{summary:{totalValue:100},fullName:'Other',isAdmin:true},storage)
assert.equal(result.fullName,user.fullName)
assert.equal(result.summary.totalValue,100)
assert(!result.isAdmin && result.sharedPreview)
await call({action:'logout'},200)
await call(null,401)
console.log('Admin checks passed')
