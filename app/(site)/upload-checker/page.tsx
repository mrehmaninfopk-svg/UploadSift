import {ToolView} from '@/components/ToolView'
import {metadata} from '@/lib/site'
export const generateMetadata=()=>metadata('Photo & Signature Upload Checker','Check true file type, file size and required pixel dimensions for online application forms.','/upload-checker/')
export default function Page(){return <ToolView tool="checker"/>}
