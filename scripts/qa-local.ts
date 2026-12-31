import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())
import assert from 'node:assert/strict'
import sharp from 'sharp'
const {getPayload}=await import('payload')
const config=(await import('../src/payload.config')).default
if(!process.env.DATABASE_URL?.startsWith('file:'))throw Error('QA only on isolated SQLite.')
const p=await getPayload({config})
const user=(await p.find({collection:'users',limit:1})).docs[0]
assert(user)
const image=await sharp({create:{width:400,height:240,channels:3,background:'#126f5e'}}).jpeg().toBuffer()
const media=await p.create({collection:'media',data:{alt:'Synthetic QA image'},file:{data:image,mimetype:'image/jpeg',name:'qa-local-test.jpg',size:image.length},user,overrideAccess:false})
const body={root:{type:'root',version:1,format:'',indent:0,direction:'ltr',children:[{type:'paragraph',version:1,format:'',indent:0,direction:'ltr',children:[{type:'text',version:1,text:'QA content only',format:0,detail:0,mode:'normal',style:''}]}]}}
const post=await p.create({collection:'posts',data:{title:'QA test post',slug:'qa-local-test',summary:'QA only',cover:media.id,content:body as never,_status:'draft'},user,overrideAccess:false})
assert.equal((await p.find({collection:'posts',where:{slug:{equals:'qa-local-test'}},overrideAccess:false})).docs.length,0)
await p.update({collection:'posts',id:post.id,data:{_status:'published'},user,overrideAccess:false})
assert.equal((await p.find({collection:'posts',where:{slug:{equals:'qa-local-test'}},overrideAccess:false})).docs.length,1)
let blocked=false;try{await p.create({collection:'posts',data:{title:'Unauthorized',slug:'unauthorized',summary:'bad',content:body as never},overrideAccess:false})}catch{blocked=true}assert(blocked)
console.log('Verified: uploaded real image; drafts private; published posts visible; unauthorized creates blocked.')
await p.destroy()
