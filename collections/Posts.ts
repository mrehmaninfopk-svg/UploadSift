import type {CollectionConfig} from 'payload'
import {makeSlug} from '../lib/seo'
export const Posts:CollectionConfig={
 slug:'posts',
 admin:{useAsTitle:'title',defaultColumns:['title','slug','_status','updatedAt']},
 versions:{drafts:true,maxPerDoc:20},
 access:{
  read:({req})=>req.user?true:{_status:{equals:'published'}},
  create:({req})=>Boolean(req.user),update:({req})=>Boolean(req.user),delete:({req})=>Boolean(req.user)
 },
 hooks:{
  beforeValidate:[({data,operation})=>{if(operation==='create'&&data&&!data.slug&&data.title)data.slug=makeSlug(data.title);return data}],
  beforeChange:[({data,originalDoc})=>{
   if(data._status==='published'&&!data.publishedAt&&!originalDoc?.publishedAt&&(!originalDoc||originalDoc._status==='draft'))data.publishedAt=new Date().toISOString()
   return data
  }]
 },
 fields:[
  {name:'slug',label:'URL slug',type:'text',required:true,unique:true,
   validate:(value:unknown)=>typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)||'Use lowercase letters, numbers and hyphens.',
   admin:{position:'sidebar',description:'Your guide URL: /guides/your-slug. Avoid changing a published URL.',components:{Field:'./components/admin/SlugInput#SlugInput'}}},
  {name:'seoScore',type:'ui',admin:{position:'sidebar',disableListColumn:true,disableBulkEdit:true,components:{Field:'./components/admin/SeoAssistant#SeoScoreSummary'}}},
  {type:'tabs',tabs:[
   {label:'Content',fields:[
    {name:'title',label:'Post title (H1)',type:'text',required:true,admin:{description:'The main headline shown to readers. Keep it accurate and useful.'}},
    {name:'summary',label:'Post summary',type:'textarea',required:true,admin:{description:'Short introduction shown on Guides and the post. Fallback for meta description.'}},
    {name:'cover',label:'Cover image',type:'upload',relationTo:'media',admin:{description:'Optional. Provide meaningful alt text in Media. Used for the social sharing image.',components:{Field:'./components/admin/CoverUploadField#CoverUploadField'}}},
    {name:'authorName',label:'Author name (optional)',type:'text',admin:{description:'Use the real author or responsible organization. Leave empty if not applicable.'}},
    {name:'publishedAt',label:'Publication date',type:'date',admin:{readOnly:true,description:'Set automatically when a new draft is first published. Older posts without a recorded date stay blank.'}},
    {name:'content',label:'Article content',type:'richText',required:true,admin:{description:'Use H2/H3 for sections and relevant internal links. Write useful original content for people.'}}
   ]},
   {label:'SEO',fields:[
    {name:'focusKeyword',label:'Focus keyword / main topic',type:'text',access:{read:({req})=>Boolean(req.user)},admin:{description:'For the live checklist only. Not sent to Google as a meta keywords tag.'}},
    {name:'seoTitle',label:'Meta title (SEO title)',type:'text',admin:{description:'Optional override for the browser and search result title. If blank, the post headline and site name are used.'}},
    {name:'seoDescription',label:'Meta description',type:'textarea',admin:{description:'A unique, accurate one- or two-sentence search summary. If blank, the post summary is used.'}},
    {name:'noIndex',label:'Keep this post out of search results (noindex)',type:'checkbox',defaultValue:false,admin:{description:'Leave off for public, search-ready posts. On removes this published post from the sitemap and tells crawlers not to index it. The site-wide launch setting still applies.'}},
    {name:'seoAssistant',type:'ui',admin:{disableListColumn:true,disableBulkEdit:true,components:{Field:'./components/admin/SeoAssistant#SeoAssistant'}}}
   ]}
  ]}
 ]
}
