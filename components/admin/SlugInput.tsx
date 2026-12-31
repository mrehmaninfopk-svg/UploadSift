'use client'
import {useEffect,useRef} from 'react'
import {TextField,useDocumentInfo,useField,useFormFields} from '@payloadcms/ui'
import type {TextFieldClientProps} from 'payload'
import {makeSlug} from '../../lib/seo'
export function SlugInput(props:TextFieldClientProps){
 const {id}=useDocumentInfo()
 const {value,setValue,disabled}=useField<string>({path:props.path})
 const title=useFormFields(([fields])=>fields.title?.value)
 const generated=useRef('')
 useEffect(()=>{
  if(id||disabled||!title)return
  const next=makeSlug(title)
  if(next&&next!==value&&(!value||value===generated.current)){generated.current=next;setValue(next)}
 },[id,disabled,title,value,setValue])
 return <div>
  <TextField {...props}/>
  <button type="button" disabled={disabled||!makeSlug(title)} onClick={()=>{const next=makeSlug(title);generated.current=next;setValue(next)}} style={{display:'inline-block',marginBottom:14,padding:'7px 12px',border:'1px solid var(--theme-elevation-250)',borderRadius:6,background:'var(--theme-elevation-50)',color:'var(--theme-text)',cursor:'pointer'}}>Generate from title</button>
 </div>
}
