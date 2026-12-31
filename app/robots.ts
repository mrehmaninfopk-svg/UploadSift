import type {MetadataRoute} from 'next'
import {siteURL,indexable} from '@/lib/site'
export const dynamic='force-dynamic'
export default async function robots():Promise<MetadataRoute.Robots>{const yes=await indexable();return {rules:{userAgent:'*',allow:'/',disallow:['/admin/','/api/']},...(yes?{sitemap:siteURL()+'/sitemap.xml'}:{})}}
