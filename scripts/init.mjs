import {spawnSync} from 'node:child_process'
import nextEnv from '@next/env'
import pg from 'pg'
nextEnv.loadEnvConfig(process.cwd())
function run(cmd,args){const result=spawnSync(cmd,args,{stdio:'inherit',env:process.env});if(result.status!==0)process.exit(result.status||1)}
if(process.env.DATABASE_URL?.startsWith('postgres')){
 for(const name of ['S3_BUCKET','S3_ENDPOINT','S3_REGION','S3_ACCESS_KEY_ID','S3_SECRET_ACCESS_KEY'])if(!process.env[name]){console.error('Missing durable media config '+name);process.exit(1)}
 const client=new pg.Client({connectionString:process.env.DATABASE_URL});
 await client.connect();try{await client.query('CREATE SCHEMA IF NOT EXISTS uploadsift');await client.query('REVOKE ALL ON SCHEMA uploadsift FROM PUBLIC')}finally{await client.end()}
 run(process.execPath,['node_modules/payload/bin.js','migrate'])
}else if(process.env.ALLOW_LOCAL_SQLITE!=='true'){console.error('Production requires PostgreSQL. Local verification may set ALLOW_LOCAL_SQLITE=true.');process.exit(1)}
run(process.execPath,['--import','tsx','scripts/bootstrap.ts'])
