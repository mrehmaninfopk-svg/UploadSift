'use client'
import {useMemo} from 'react'
import {useConfig,useFormFields} from '@payloadcms/ui'
import {evaluateSeo} from '../../lib/seo'
import './seo-assistant.css'

function useSeo(){
 const title=useFormFields(([f])=>f.title?.value)
 const slug=useFormFields(([f])=>f.slug?.value)
 const summary=useFormFields(([f])=>f.summary?.value)
 const seoTitle=useFormFields(([f])=>f.seoTitle?.value)
 const seoDescription=useFormFields(([f])=>f.seoDescription?.value)
 const focusKeyword=useFormFields(([f])=>f.focusKeyword?.value)
 const content=useFormFields(([f])=>f.content?.value)
 const cover=useFormFields(([f])=>f.cover?.value)
 const noIndex=useFormFields(([f])=>f.noIndex?.value)
 const {config}=useConfig()
 const origin=config.serverURL|| (typeof window!=='undefined'?window.location.origin:'http://localhost:3000')
 const result=useMemo(()=>evaluateSeo({title,slug,summary,seoTitle,seoDescription,focusKeyword,content,cover,noIndex},origin),[title,slug,summary,seoTitle,seoDescription,focusKeyword,content,cover,noIndex,origin])
 return {...result,origin}
}
const state=(score:number)=>score>=80?'Strong':score>=60?'Getting there':'Needs work'
const tone=(score:number)=>score>=80?'good':score>=60?'medium':'low'
function Meter({score}:{score:number}){
 return <><div className="seo-meter"><span className={'seo-score '+tone(score)} data-testid="seo-score">{score}<small>/100</small></span><strong>{state(score)}</strong></div><div className="seo-progress" role="progressbar" aria-label="Editorial SEO checklist score" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score}><div className={tone(score)} style={{width:score+'%'}}/></div></>
}
export function SeoScoreSummary(){
 const s=useSeo()
 return <div className="seo-box seo-compact">
  <span className="seo-kicker">Live SEO checklist</span>
  <Meter score={s.score}/>
  <p>{s.checks.filter(c=>c.passed).length} of {s.checks.length} checks complete. Open the SEO tab for guidance.</p>
  {s.noIndex&&<div className="seo-warn">This post is marked noindex.</div>}
  <small>Editorial guidance, not a Google ranking score.</small>
 </div>
}
export function SeoAssistant(){
 const s=useSeo()
 const url=s.origin.replace(/\/$/,'')+'/guides/'+(s.slug||'your-post-slug')
 return <div className="seo-box seo-full">
  <div className="seo-header"><div><span className="seo-kicker">UploadSift SEO assistant</span><h3>Search preview & optimization</h3></div><span className="seo-live">● LIVE</span></div>
  <div className="seo-grid">
   <div className="seo-card">
    <h4>SEO score</h4><Meter score={s.score}/>
    <p>Use this score as a writing checklist. Aim for a strong, useful article rather than a perfect number.</p>
    <div className="seo-stats"><div><b>{s.body.wordCount}</b><span>Words</span></div><div><b>{s.body.sections}</b><span>Subheadings</span></div><div><b>{s.body.internalLinks}</b><span>Internal links</span></div></div>
   </div>
   <div className="seo-card">
    <h4>Search result preview</h4>
    <div className="seo-serp"><span className="seo-serp-url">{url}</span><span className="seo-serp-title">{s.metaTitle||'Your post title'}</span><span className="seo-serp-description">{s.metaDescription||'Your meta description or post summary appears here.'}</span></div>
    <div className="seo-counts"><span>Title: <b>{s.metaTitle.length}</b> characters</span><span>Description: <b>{s.metaDescription.length}</b> characters</span></div>
    <small>Illustrative preview. Search engines may rewrite or shorten titles and snippets.</small>
   </div>
  </div>
  {s.noIndex&&<p className="seo-warn">Noindex is on. This post will be excluded from the sitemap even if site-wide indexing is enabled.</p>}
  <h4 className="seo-section-heading">Live checks</h4>
  <ul className="seo-checklist">
   {s.checks.map(c=><li key={c.label} className={c.passed?'seo-pass':'seo-todo'}><span className="seo-icon" aria-hidden="true">{c.passed?'✓':'!'}</span><div><b>{c.label}</b><p>{c.passed?'Check passed.':c.hint}</p></div><span className="seo-points">{c.passed?c.points:0}/{c.points}</span></li>)}
  </ul>
  <div className="seo-note"><strong>Technical SEO included</strong><p>Canonical URL follows the slug. Published, indexable posts enter the sitemap. Cover image is used for social sharing, with alt text from Media. Article metadata and structured data are generated automatically.</p><p>Cover image: {s.hasCover?'selected. Verify its alt text.':'optional. Add one if helpful.'} External links in article: {s.body.externalLinks}. Cite reliable sources where useful.</p></div>
  <p className="seo-disclaimer">This local heuristic does not measure rankings, traffic or search demand. Google has no fixed title/description length or word-count ranking target. Write original, accurate content and avoid keyword stuffing. <a href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide" target="_blank" rel="noreferrer">Google SEO guidance ↗</a></p>
 </div>
}
