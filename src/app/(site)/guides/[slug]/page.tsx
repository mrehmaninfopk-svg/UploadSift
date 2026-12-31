import {getPost,metadata,mediaURL,siteURL,settings,indexable} from '@/lib/site'
import {searchTitle,searchDescription} from '@/lib/seo'
import {notFound} from 'next/navigation'
import {RichText} from '@payloadcms/richtext-lexical/react'
import type {Metadata} from 'next'
import type {Post} from '@/payload-types'

type Props={params:Promise<{slug:string}>}
const coverFor=(p:Post)=>typeof p.cover==='object'&&p.cover?.url?{url:new URL(mediaURL(p.cover.url),siteURL()).toString(),alt:p.cover.alt||p.title}:undefined

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params
 const p=await getPost(slug)
 if(!p)return {title:'Not found',robots:{index:false,follow:false}}
 const s=await settings()
 const full=searchTitle(p.title,p.seoTitle,s.brand),description=searchDescription(p.summary,p.seoDescription)
 const url=siteURL()+'/guides/'+slug
 const cover=coverFor(p)
 const yes=await indexable()&&!p.noIndex
 const base=await metadata(p.title,description,'/guides/'+slug)
 return {...base,title:full,description,robots:{index:yes,follow:await indexable()},openGraph:{
  title:full,description,url,siteName:s.brand,type:'article',modifiedTime:p.updatedAt,
  ...(p.publishedAt?{publishedTime:p.publishedAt}:{}),
  ...(cover?{images:[cover]}:{})
 },twitter:{card:cover?'summary_large_image':'summary',title:full,description,...(cover?{images:[{url:cover.url,alt:cover.alt}]}:{})}}
}

export default async function Page({params}:Props){
 const {slug}=await params
 const p=await getPost(slug)
 if(!p)notFound()
 const s=await settings()
 const cover=coverFor(p)
 const canonical=siteURL()+'/guides/'+slug
 const article={
  '@context':'https://schema.org','@type':'Article',
  headline:p.title,description:searchDescription(p.summary,p.seoDescription),mainEntityOfPage:{'@type':'WebPage','@id':canonical},
  publisher:{'@type':'Organization',name:s.brand},dateModified:p.updatedAt,
  ...(p.publishedAt?{datePublished:p.publishedAt}:{}),
  ...(p.authorName?.trim()?{author:{'@type':'Person',name:p.authorName.trim()}}:{}),
  ...(cover?{image:[cover.url]}:{})
 }
 return <article className="wrap article section">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(article).replace(/</g,'\\u003c')}}/>
  <div className="crumb"><a href="/">Home</a> / <a href="/guides">Guides</a></div>
  <h1>{p.title}</h1>
  {(p.authorName?.trim()||p.publishedAt)&&<p className="subtle" style={{margin:'0 0 12px'}}>{p.authorName?.trim()&&<>By {p.authorName.trim()}</>}{p.authorName?.trim()&&p.publishedAt?' · ':''}{p.publishedAt&&<>Published <time dateTime={p.publishedAt}>{new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(p.publishedAt))}</time></>}</p>}
  <p className="lead">{p.summary}</p>
  {typeof p.cover==='object'&&p.cover?.url&&<img style={{width:'100%',maxHeight:450,objectFit:'contain',borderRadius:12}} src={mediaURL(p.cover.url)} alt={p.cover.alt}/>}
  <div className="article-content">{p.content&&<RichText data={p.content}/>}</div>
  <div className="actions"><a className="btn" href="/image-compressor">Try image compressor</a><a className="btn secondary" href="/upload-checker">Check a photo</a></div>
 </article>
}
