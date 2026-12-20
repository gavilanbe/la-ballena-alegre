const fs=require('fs'),esbuild=require('esbuild')
// El modelo se evalúa al compilar. El plano sólo carga las huellas en 2D.
const {execFileSync}=require('node:child_process')
const planta=esbuild.buildSync({stdin:{resolveDir:__dirname,contents:`
 import {acampada,claveParcela} from './acampada.js'
 console.log(JSON.stringify(acampada.map(q=>[claveParcela(q),q.x,q.z,q.a,q.tienda?1:q.peque?2:q.motor?3:0])))`},
 platform:'node',bundle:true,write:false}).outputFiles[0].text
const huellas=execFileSync(process.execPath,['-'],{input:planta,encoding:'utf8'}).trim()
const js=esbuild.buildSync({define:{HUELLAS_ACAMPADA:huellas},entryPoints:['plano.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
const font=(f,w)=>'data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource/'+f+'/files/'+f+'-latin-'+w+'-normal.woff2','base64')
const s=fs.readFileSync('plano.html','utf8').replace('FONT1',font('lilita-one',400)).replace('FONT2',font('nunito',800)).replace('/*PLANO*/',()=>js).replace('%%FULL%%',()=>('data:image/jpeg;base64,'+fs.readFileSync('vueloCompleto.jpg','base64')))
fs.mkdirSync('out',{recursive:true})
fs.writeFileSync('out/Plano de calles y parcelas.html',s)
