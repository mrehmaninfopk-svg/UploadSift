import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())
const {getPayload}=await import('payload')
const config=(await import('../src/payload.config')).default
const {seedContent}=await import('./seed-content')
const p=await getPayload({config})
const users=await p.find({collection:'users',limit:1,overrideAccess:true})
const firstRun=!users.docs.length;
if(firstRun){const email=process.env.ADMIN_EMAIL,password=process.env.ADMIN_PASSWORD;if(!email||!password||password.length<16)throw Error('First run requires ADMIN_EMAIL and ADMIN_PASSWORD (16+ characters). Use a strong unique password.');await p.create({collection:'users',data:{email,password},overrideAccess:true});console.log('Initial administrator created. Remove ADMIN_PASSWORD from hosting environment after verification.')}
if((firstRun&&process.env.SEED_CONTENT!=='false')||process.env.SEED_CONTENT==='true')await seedContent(p)
await p.destroy();console.log('CMS initialization complete.');
