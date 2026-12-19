import handler from './api/[...path].js'
import assert from 'node:assert/strict'
import {scryptSync} from 'node:crypto'
const salt='ab'.repeat(16),password='temporary-test'
const body={username:'marie d',password}
let token=''
async function call(route,method,expected,body){
 const res={setHeader(){},status(n){assert.equal(n,expected);return this},json(data){return data}}
 return handler({query:{path:route},method,body,headers:{authorization:'Bearer '+token}},res)
}
delete process.env.REVIEW_ADMIN_HASH
delete process.env.COMMITTEE_VIEWER_HASH
await call('login','POST',401,body)
process.env.COMMITTEE_VIEWER_HASH=salt+':'+scryptSync(password,salt,64).toString('hex')
await call('login','POST',401,{...body,password:'bad'})
token=(await call('login','POST',200,body)).token
const {member}=await call('portfolio','GET',200)
assert(member.verificationOnly && !member.investments && !member.summary && !member.isAdmin)
await call('reviews','POST',403,{status:'approved'})
await call('reviews','GET',403)
await call('investments','POST',403)
await call('logout','POST',200)
await call('portfolio','GET',401)
console.log('passed')
