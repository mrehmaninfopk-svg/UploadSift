import assert from 'node:assert/strict'
import {evaluateSeo,makeSlug,searchTitle,searchDescription} from '../src/lib/seo'
const content={root:{type:'root',children:[{type:'heading',tag:'h2',children:[{type:'text',text:'Prepare your photo'}]},{type:'paragraph',children:[{type:'text',text:'Compress an image to a visible, readable result.'},{type:'link',fields:{url:'/image-compressor',linkType:'custom'},children:[{type:'text',text:'Open the compressor'}]}]}]}}
const blank=evaluateSeo({})
assert.equal(blank.score,0)
const complete=evaluateSeo({title:'Compress an image for an online form',slug:'compress-an-image',summary:'Learn to compress an image for an online form, choose a suitable file limit and review before sending.',seoTitle:'Compress an image for an online form',seoDescription:'Learn to compress an image for an online form, choose a suitable file limit and review before sending.',focusKeyword:'compress an image',content},'https://uploadsift.test')
assert.equal(complete.score,100)
assert.equal(complete.body.sections,1)
assert.equal(complete.body.internalLinks,1)
assert(complete.body.wordCount>0)
assert.equal(makeSlug('  How to Compress a Photo! 30 KB'),'how-to-compress-a-photo-30-kb')
assert.equal(searchTitle('A readable post','Custom title'),'Custom title')
assert.equal(searchTitle('A readable post',''),'A readable post | UploadSift')
assert.equal(searchDescription('Fallback summary',''),'Fallback summary')
assert.equal(evaluateSeo({...complete,noIndex:true}).noIndex,true)
console.log('SEO checklist, fallback metadata, slug generation and Lexical analysis passed.')
