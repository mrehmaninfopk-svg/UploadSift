import type {MetadataRoute} from 'next'
import {siteURL,indexable,listPosts} from '@/lib/site'
export const dynamic='force-dynamic'
export default async function sitemap():Promise<MetadataRoute.Sitemap>{if(!await indexable())return [];const base=siteURL();const paths=['/','/image-compressor/','/upload-checker/','/guides/','/about/','/privacy/','/terms/','/contact/'];const posts=await listPosts();return [...paths.map(path=>({url:base+(path==='/'?path:path.replace(/\/$/,''))})),...posts.filter(p=>!p.noIndex).map(p=>({url:base+'/guides/'+p.slug,lastModified:new Date(p.updatedAt)}))]}
