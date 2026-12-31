'use client'
import {useEffect,useRef,useState} from 'react'
import {UploadField,useField} from '@payloadcms/ui'
import type {UploadFieldClientProps} from 'payload'
import './cover-upload.css'

const MAX_BYTES=8*1024*1024
const validType=(file:File)=>['image/jpeg','image/png','image/webp'].includes(file.type)||(!file.type&&/\.(jpe?g|png|webp)$/i.test(file.name))
type Feedback={kind:'info'|'error'|'success';message:string}
type MediaInfo={id:number|string;filename?:string;alt?:string;url?:string;filesize?:number;width?:number;height?:number;sizes?:{card?:{url?:string}}}
function relationID(value:unknown):number|string|null{
 if(typeof value==='number'||typeof value==='string'&&value!=='')return value
 if(value&&typeof value==='object'){const v=value as {id?:unknown;value?:unknown};return relationID(v.id??v.value)}
 return null
}
function mediaPath(doc:MediaInfo,thumb=false){
 const raw=thumb?doc.sizes?.card?.url||doc.url:doc.url
 if(raw){try{const u=new URL(raw,'https://uploadsift.invalid');if(u.pathname.startsWith('/api/media/file/'))return u.pathname+u.search}catch{}}
 return doc.filename?'/api/media/file/'+encodeURIComponent(doc.filename):''
}
export function CoverUploadField(props:UploadFieldClientProps){
 const {value,setValue,disabled,formProcessing}=useField<unknown>({path:props.path})
 const coverID=relationID(value)
 const [file,setFile]=useState<File|null>(null)
 const [alt,setAlt]=useState('')
 const [preview,setPreview]=useState<string|null>(null)
 const [busy,setBusy]=useState(false)
 const [feedback,setFeedback]=useState<Feedback|null>(null)
 const [selected,setSelected]=useState<MediaInfo|null>(null)
 const [selectedLoading,setSelectedLoading]=useState(false)
 const [selectedError,setSelectedError]=useState('')
 const [imageError,setImageError]=useState(false)
 const [pickerOpen,setPickerOpen]=useState(false)
 const [library,setLibrary]=useState<MediaInfo[]>([])
 const [libraryLoading,setLibraryLoading]=useState(false)
 const [libraryError,setLibraryError]=useState('')
 const [query,setQuery]=useState('')
 const [libraryPage,setLibraryPage]=useState(1)
 const [libraryPages,setLibraryPages]=useState(1)
 const libraryRequest=useRef<AbortController|null>(null)
 const input=useRef<HTMLInputElement>(null)
 const active=useRef<AbortController|null>(null)
 const mounted=useRef(true)
 useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;active.current?.abort();libraryRequest.current?.abort()}},[])
 useEffect(()=>{if(!file){setPreview(null);return}const url=URL.createObjectURL(file);setPreview(url);return()=>URL.revokeObjectURL(url)},[file])
 useEffect(()=>{
  setImageError(false);setSelectedError('')
  if(coverID===null){setSelected(null);setSelectedLoading(false);return}
  if(selected&&String(selected.id)===String(coverID)){setSelectedLoading(false);return}
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000)
  setSelectedLoading(true);setSelected(null)
  fetch('/api/media/'+encodeURIComponent(String(coverID))+'?depth=0',{credentials:'same-origin',signal:controller.signal})
   .then(r=>{if(!r.ok)throw Error('Could not load selected media');return r.json()})
   .then(doc=>{if(!controller.signal.aborted)setSelected(doc as MediaInfo)})
   .catch(()=>{if(mounted.current&&!controller.signal.aborted)setSelectedError('Cover is linked but the Media details could not load. Check storage and try again.')})
   .finally(()=>{clearTimeout(timer);if(mounted.current)setSelectedLoading(false)})
  return()=>{clearTimeout(timer);controller.abort()}
 },[coverID])
 async function loadLibrary(page=1,search=query){
  libraryRequest.current?.abort();const controller=new AbortController();libraryRequest.current=controller
  const timer=setTimeout(()=>controller.abort(),12000)
  setLibraryLoading(true);setLibraryError('')
  try{
   const params=new URLSearchParams({depth:'0',limit:'12',page:String(page),sort:'-createdAt'})
   if(search.trim()){params.set('where[or][0][filename][contains]',search.trim());params.set('where[or][1][alt][contains]',search.trim())}
   const response=await fetch('/api/media?'+params.toString(),{credentials:'same-origin',signal:controller.signal})
   if(!response.ok)throw Error('Could not read media library')
   const data=await response.json() as {docs?:MediaInfo[];page?:number;totalPages?:number}
   if(!mounted.current||controller.signal.aborted)return
   setLibrary(data.docs||[]);setLibraryPage(data.page||page);setLibraryPages(data.totalPages||1)
  }catch{if(mounted.current&&libraryRequest.current===controller)setLibraryError('Could not load the Media library. Try again or check the server connection.')}
  finally{clearTimeout(timer);if(mounted.current&&libraryRequest.current===controller)setLibraryLoading(false)}
 }
 function chooseExisting(doc:MediaInfo){setSelected(doc);setSelectedError('');setImageError(false);setValue(doc.id);setPickerOpen(false);setFeedback({kind:'success',message:'Existing image selected as the cover. Save Draft or Publish changes.'})}
 function clearCover(){setValue(null);setSelected(null);setImageError(false);setSelectedError('');setFeedback({kind:'info',message:'Cover removed from this post. The image is still in your Media library.'})}
 function select(next:File|null){
  if(!next)return
  setFeedback(null)
  if(!validType(next)){setFile(null);setFeedback({kind:'error',message:'Choose a JPG, PNG or WebP image.'});if(input.current)input.current.value='';return}
  if(next.size>MAX_BYTES){setFile(null);setFeedback({kind:'error',message:'This image is larger than 8 MB. Use a smaller web image (for example, compress it first).'});if(input.current)input.current.value='';return}
  setFile(next)
 }
 async function upload(){
  if(!file||busy||disabled||formProcessing)return
  const description=alt.trim()
  if(!description){setFeedback({kind:'error',message:'Add a short, meaningful image description (alt text) before uploading.'});return}
  const controller=new AbortController();active.current=controller
  const timer=setTimeout(()=>controller.abort(),55000)
  setBusy(true);setFeedback({kind:'info',message:'Uploading your cover to the media library. Please wait…'})
  try{
   const data=new FormData()
   data.append('file',file,file.name)
   data.append('_payload',JSON.stringify({alt:description}))
   const result=await fetch('/api/media?depth=0',{method:'POST',body:data,credentials:'same-origin',signal:controller.signal})
   if(!result.ok){
    if(result.status===401||result.status===403)throw Error('Upload authorization failed. Sign in again; if it continues, check the Supabase S3 access settings.')
    if(result.status===413)throw Error('This image exceeds an upload size limit. Try a smaller JPG or WebP.')
    if(result.status>=500)throw Error('The media server could not finish uploading. Check Hostinger Runtime logs and the Supabase S3 endpoint/keys. Your existing cover has not been changed.')
    throw Error('The image was not accepted. Check that it is a valid JPG, PNG or WebP and try again.')
   }
   const body=await result.json() as {doc?:MediaInfo;id?:number|string}
   const id=body.doc?.id??body.id
   if(id===null||id===undefined)throw Error('The server did not return the saved image. Check Media before retrying.')
   if(!mounted.current)return
   if(body.doc)setSelected(body.doc);setImageError(false);setSelectedError('');setValue(id)
   setFile(null);setAlt('');if(input.current)input.current.value=''
   setFeedback({kind:'success',message:'Cover image uploaded and selected. Save Draft or Publish changes to attach it to this post.'})
  }catch(e){
   if(!mounted.current)return
   const message=controller.signal.aborted?'Upload stopped or timed out. Check Media first in case the image was saved, then retry with a smaller file or check the storage connection.':e instanceof Error?e.message:'Upload failed. Check Media and try again.'
   setFeedback({kind:'error',message})
  }finally{clearTimeout(timer);if(active.current===controller)active.current=null;if(mounted.current)setBusy(false)}
 }
 const locked=busy||disabled||formProcessing
 return <div className="cover-upload-wrap">
  <section className="cover-upload-selected" aria-label="Current cover image">
   <div className="cover-upload-selected-head"><h4>Cover image</h4>{coverID!==null&&<button type="button" className="cover-upload-cancel" disabled={locked} onClick={clearCover}>Remove cover</button>}</div>
   {coverID===null?<p className="cover-upload-empty">No cover selected yet.</p>:selectedLoading?<p>Loading selected image…</p>:selected?<>
    {imageError?<p className="cover-upload-feedback error">Cover is selected, but its preview could not load. Verify the storage connection.</p>:mediaPath(selected)?<img src={mediaPath(selected)} alt={selected.alt||'Selected cover image'} className="cover-upload-preview" onError={()=>setImageError(true)}/>:<p>Cover selected; no preview URL available.</p>}
    <div className="cover-upload-meta">{selected.filename||'Selected media'} {selected.alt?'· '+selected.alt:''}</div>
   </>:<p>{selectedError||'Cover selected. Media preview unavailable.'}</p>}
   <button type="button" className="cover-upload-cancel" disabled={locked} onClick={()=>{setPickerOpen(v=>!v);if(!pickerOpen)void loadLibrary(1)}}>{pickerOpen?'Close Media library':'Choose existing cover'}</button>
   {pickerOpen&&<div className="cover-library">
    <label htmlFor="cover-library-search" className="cover-upload-label">Search saved images</label>
    <div className="cover-library-search"><input type="search" id="cover-library-search" value={query} placeholder="Filename or alt text" onChange={e=>setQuery(e.target.value)}/><button type="button" className="cover-upload-cancel" onClick={()=>void loadLibrary(1)} disabled={libraryLoading}>Search</button></div>
    {libraryLoading?<p>Loading Media…</p>:libraryError?<p className="cover-upload-feedback error">{libraryError}</p>:library.length===0?<p>No saved images found.</p>:<div className="cover-library-grid">{library.map(doc=><button type="button" className="cover-library-item" key={doc.id} onClick={()=>chooseExisting(doc)}>
     {mediaPath(doc,true)&&<img loading="lazy" src={mediaPath(doc,true)} alt={doc.alt||doc.filename||'Media thumbnail'} onError={e=>{e.currentTarget.style.display='none'}}/>}<span>{doc.filename||'Media '+doc.id}</span>{doc.alt&&<small>{doc.alt}</small>}
    </button>)}</div>}
    {libraryPages>1&&<div className="cover-upload-actions"><button type="button" className="cover-upload-cancel" disabled={libraryLoading||libraryPage<=1} onClick={()=>void loadLibrary(libraryPage-1)}>Previous</button><span>Page {libraryPage} of {libraryPages}</span><button type="button" className="cover-upload-cancel" disabled={libraryLoading||libraryPage>=libraryPages} onClick={()=>void loadLibrary(libraryPage+1)}>Next</button></div>}
   </div>}
  </section>
  <section className="cover-upload-box" aria-label="Upload cover image from PC">
   <h4>Upload cover image from PC</h4>
   <p>Choose a JPG, PNG or WebP (up to 8 MB). A clear, lightweight image is best for blog speed.</p>
   <label htmlFor="cover-quick-file" className="cover-upload-label">1. Select image</label>
   <input type="file" id="cover-quick-file" ref={input} accept="image/jpeg,image/png,image/webp" disabled={locked} onChange={e=>select(e.currentTarget.files?.[0]??null)}/>
   {file&&<div className="cover-upload-selection">
    {preview&&<img src={preview} alt="Selected cover preview" className="cover-upload-preview"/>}
    <div className="cover-upload-meta">{file.name} · {(file.size/1024).toFixed(1)} KB</div>
    <label htmlFor="cover-quick-alt" className="cover-upload-label">2. Alt text (required)</label>
    <input id="cover-quick-alt" type="text" value={alt} onChange={e=>setAlt(e.target.value)} placeholder="Describe what the image shows" disabled={locked}/>
    <div className="cover-upload-actions"><button type="button" className="cover-upload-button" disabled={locked||!alt.trim()} onClick={upload}>{busy?'Uploading…':'Upload & select cover'}</button>
    {busy&&<button type="button" className="cover-upload-cancel" onClick={()=>active.current?.abort()}>Cancel</button>}</div>
   </div>}
   {feedback&&<p role="status" aria-live="polite" className={'cover-upload-feedback '+feedback.kind}>{feedback.message}</p>}
  </section>
  <details className="cover-advanced"><summary>Advanced Media controls</summary><UploadField {...props}/></details>
 </div>
}
