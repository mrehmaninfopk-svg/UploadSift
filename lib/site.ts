import config from '@payload-config'
import {getPayload} from 'payload'
import {cache} from 'react'
import type {Metadata} from 'next'
export const siteURL=()=>{const raw=process.env.SITE_URL||'http://localhost:3000';const u=new URL(raw);if(!['http:','https:'].includes(u.protocol))throw Error('SITE_URL must be HTTP(S)');return u.origin}
export const cms=cache(async()=>getPayload({config}))
export const settings=cache(async()=>{const p=await cms();const v=await p.findGlobal({slug:'site-settings',overrideAccess:false,depth:0});return {brand:v.brand||process.env.SITE_BRAND||'UploadSift',tagline:v.tagline||'Files that fit the first time.',contactEmail:v.contactEmail||''}})
export const indexable=async()=>process.env.SITE_INDEXABLE==='true'&&siteURL().startsWith('https://')&&Boolean((await settings()).contactEmail)
export async function metadata(title:string,description:string,path:string):Promise<Metadata>{const s=await settings();const full=title+' | '+s.brand;const url=new URL(path==='/'?path:path.replace(/\/$/,''),siteURL());return {title:full,description,metadataBase:new URL(siteURL()),alternates:{canonical:url.toString()},robots:{index:await indexable(),follow:await indexable()},openGraph:{title:full,description,url:url.toString(),siteName:s.brand,type:'website'},twitter:{card:'summary',title:full,description}}}
export async function listPosts(){const p=await cms();return (await p.find({collection:'posts',where:{_status:{equals:'published'}},overrideAccess:false,depth:1,sort:'-updatedAt',pagination:false,limit:1000})).docs}
export async function getPost(slug:string){const p=await cms();return (await p.find({collection:'posts',where:{and:[{slug:{equals:slug}},{_status:{equals:'published'}}]},overrideAccess:false,depth:1,limit:1})).docs[0]||null}
export function esc(value:string){return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))}

export function mediaURL(url:string){const u=new URL(url,siteURL());return u.pathname.startsWith('/api/media/file/')?u.pathname+u.search:url}
