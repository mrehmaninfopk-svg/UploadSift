// Editorial checks, not a search-engine ranking model. No keyword-density or minimum word-count target.
export const cleanText=(v:unknown)=>typeof v==='string'?v.trim():''
export const makeSlug=(v:unknown)=>cleanText(v).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80).replace(/-+$/g,'')
export function searchTitle(title:unknown,seoTitle:unknown,brand='UploadSift'){return cleanText(seoTitle)||[cleanText(title),brand].filter(Boolean).join(' | ')}
export function searchDescription(summary:unknown,seoDescription:unknown){return cleanText(seoDescription)||cleanText(summary)}
const tokens=(text:string)=>text.toLocaleLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu)||[]
const hasPhrase=(text:string,keyword:string)=>{const key=tokens(keyword).join(' ');return !!key&&(' '+tokens(text).join(' ')+' ').includes(' '+key+' ')}
type Node = {type?:string;tag?:string;text?:string;children?:unknown[];fields?:{url?:unknown;linkType?:unknown}}
export function analyzeContent(content:unknown,origin:string){
 const root=(content as {root?:Node}|null)?.root
 let wordCount=0,sections=0,extraH1=0,internalLinks=0,externalLinks=0
 const texts:string[]=[]
 function visit(raw:unknown){
  if(!raw||typeof raw!=='object')return
  const n=raw as Node
  if(n.type==='text'&&typeof n.text==='string'){texts.push(n.text);wordCount+=tokens(n.text).length}
  if(n.type==='heading'){if(n.tag==='h1')extraH1++;else if(['h2','h3','h4'].includes(n.tag||''))sections++}
  if(n.type==='link'||n.type==='autolink'){
   const url=cleanText(n.fields?.url)
   if(n.fields?.linkType==='internal')internalLinks++
   else if(url){try{const u=new URL(url,origin);if(['http:','https:'].includes(u.protocol)){if(u.origin===new URL(origin).origin)internalLinks++;else externalLinks++}}catch{/* invalid URLs are not counted */}}
  }
  n.children?.forEach(visit)
 }
 visit(root)
 return {wordCount,sections,extraH1,internalLinks,externalLinks,text:texts.join(' ')}
}
export type SeoInput={title?:unknown;slug?:unknown;summary?:unknown;seoTitle?:unknown;seoDescription?:unknown;focusKeyword?:unknown;content?:unknown;cover?:unknown;noIndex?:unknown}
export type SeoCheck={label:string;points:number;passed:boolean;hint:string}
export function evaluateSeo(input:SeoInput,origin='http://localhost:3000',brand='UploadSift'){
 const title=cleanText(input.title),slug=cleanText(input.slug),keyword=cleanText(input.focusKeyword),summary=cleanText(input.summary)
 const metaTitle=title||cleanText(input.seoTitle)?searchTitle(title,input.seoTitle,brand):''
 const metaDescription=searchDescription(summary,input.seoDescription)
 const body=analyzeContent(input.content,origin)
 const checks:SeoCheck[]=[
  {label:'Search title',points:15,passed:metaTitle.length>=15&&metaTitle.length<=70,hint:'Write a clear, unique title. Aim for a concise preview (about 15–70 characters).'},
  {label:'Meta description',points:15,passed:metaDescription.length>=50&&metaDescription.length<=170,hint:'Write a helpful, page-specific summary (roughly 50–170 characters).'},
  {label:'Readable URL slug',points:10,passed:/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)&&slug.length<=80,hint:'Use short lowercase words separated by hyphens. Keep published URLs stable.'},
  {label:'Focus keyword / topic',points:5,passed:!!keyword,hint:'Choose one main search phrase or topic. This is for your editorial checklist only.'},
  {label:'Topic in title',points:10,passed:hasPhrase(metaTitle,keyword)||hasPhrase(title,keyword),hint:'Use the topic naturally in the headline or search title when it fits.'},
  {label:'Topic in introduction',points:10,passed:hasPhrase(summary,keyword)||hasPhrase(metaDescription,keyword)||hasPhrase(body.text.slice(0,450),keyword),hint:'Introduce the topic naturally in the summary or opening paragraph; do not repeat it artificially.'},
  {label:'Article content',points:15,passed:body.wordCount>0,hint:'Write the actual helpful answer or instructions, not only a heading or metadata.'},
  {label:'Readable sections',points:10,passed:body.sections>0&&body.extraH1===0,hint:'Use H2/H3 subheadings where helpful. The page already uses the post title as its H1.'},
  {label:'Helpful internal links',points:10,passed:body.internalLinks>0,hint:'Link relevant UploadSift tools or related guides from the article when useful.'},
 ]
 const score=checks.reduce((sum,c)=>sum+(c.passed?c.points:0),0)
 return {score,checks,metaTitle,metaDescription,slug,keyword,body,hasCover:!!input.cover,noIndex:Boolean(input.noIndex)}
}
