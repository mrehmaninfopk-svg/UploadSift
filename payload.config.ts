import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildConfig} from 'payload'
import {postgresAdapter} from '@payloadcms/db-postgres'
import {sqliteAdapter} from '@payloadcms/db-sqlite'
import {lexicalEditor} from '@payloadcms/richtext-lexical'
import {s3Storage} from '@payloadcms/storage-s3'
import sharp from 'sharp'
import {nodemailerAdapter} from '@payloadcms/email-nodemailer'
import {Users} from './collections/Users'
import {Posts} from './collections/Posts'
import {Media} from './collections/Media'
import {Presets} from './collections/Presets'
import {Settings} from './globals/Settings'
const dir=path.dirname(fileURLToPath(import.meta.url))
const url=process.env.DATABASE_URL||'file:./local.db'
const local=url.startsWith('file:')
const secret=process.env.PAYLOAD_SECRET
if(!secret||secret.length<32)throw new Error('PAYLOAD_SECRET must be set to a unique value of at least 32 characters.')
// Only normalize the official Supabase project hostname; preserve other S3 providers/local QA endpoints.
function storageEndpoint(raw:string|undefined){
 if(!raw)return raw
 const u=new URL(raw.trim())
 if(/^([a-z0-9-]+)\.supabase\.co$/i.test(u.hostname)&&u.pathname.replace(/\/$/,'')==='/storage/v1/s3')u.hostname=u.hostname.replace(/\.supabase\.co$/,'.storage.supabase.co')
 return u.toString().replace(/\/$/,'')
}
const s3=Boolean(process.env.S3_BUCKET&&process.env.S3_ENDPOINT&&process.env.S3_ACCESS_KEY_ID&&process.env.S3_SECRET_ACCESS_KEY&&process.env.S3_REGION)
export default buildConfig({
 secret,
 ...(process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASSWORD&&process.env.SMTP_FROM?{email:nodemailerAdapter({defaultFromAddress:process.env.SMTP_FROM,defaultFromName:process.env.SITE_BRAND||'UploadSift',skipVerify:true,transportOptions:{host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||465),secure:Number(process.env.SMTP_PORT||465)===465,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}}})}:{}),
 serverURL:process.env.SITE_URL||'http://localhost:3000',admin:{user:Users.slug,importMap:{baseDir:dir},meta:{titleSuffix:' | UploadSift Admin'}},editor:lexicalEditor({}),
 collections:[Users,Media,Posts,Presets],globals:[Settings],
 upload:{limits:{fileSize:8*1024*1024},requestSizeLimit:12*1024*1024,uploadTimeout:30000,abortOnLimit:true,responseOnLimit:'Image exceeds the 8 MB media limit. Choose a smaller JPG, PNG or WebP.'},
 db:local?sqliteAdapter({client:{url},push:true}):postgresAdapter({schemaName:'uploadsift',pool:{connectionString:url,max:5},push:false,migrationDir:path.resolve(dir,'migrations')}),
 sharp,typescript:{outputFile:path.resolve(dir,'payload-types.ts')},
 plugins:[s3Storage({enabled:s3,alwaysInsertFields:true,collections:{media:{generateFileURL:({filename,prefix})=>'/api/media/file/'+encodeURIComponent(filename)+(prefix?'?prefix='+encodeURIComponent(prefix):'')}},bucket:process.env.S3_BUCKET||'local-test',config:{endpoint:storageEndpoint(process.env.S3_ENDPOINT),requestChecksumCalculation:'WHEN_REQUIRED',responseChecksumValidation:'WHEN_REQUIRED',maxAttempts:2,requestHandler:{connectionTimeout:8000,requestTimeout:20000,throwOnRequestTimeout:true,httpAgent:{keepAlive:true,maxSockets:12},httpsAgent:{keepAlive:true,maxSockets:12}},region:process.env.S3_REGION||'us-east-1',forcePathStyle:true,credentials:{accessKeyId:process.env.S3_ACCESS_KEY_ID||'local-test',secretAccessKey:process.env.S3_SECRET_ACCESS_KEY||'local-test'}}})]
})
