import {spawnSync,spawn} from 'node:child_process'
const init=spawnSync(process.execPath,['scripts/init.mjs'],{stdio:'inherit',env:process.env})
if(init.status!==0)process.exit(init.status||1)
const proc=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','0.0.0.0'],{stdio:'inherit',env:process.env})
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>proc.kill(signal))
proc.on('exit',(code)=>process.exit(code||0))
