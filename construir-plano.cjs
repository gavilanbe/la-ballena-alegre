const esbuild=require('esbuild'),{embed,hoja}=require('./paginas.cjs')
// El modelo se evalúa al compilar. El plano sólo carga las huellas en 2D.
const {execFileSync}=require('node:child_process')
const planta=esbuild.buildSync({stdin:{resolveDir:__dirname,contents:`
 import {acampada,claveParcela} from './acampada.js'
 console.log(JSON.stringify(acampada.map(q=>[claveParcela(q),q.x,q.z,q.a,q.tienda?1:q.peque?2:q.motor?3:0])))`},
 platform:'node',bundle:true,write:false}).outputFiles[0].text
const huellas=execFileSync(process.execPath,['-'],{input:planta,encoding:'utf8'}).trim()
hoja({archivo:'Plano de calles y parcelas',titulo:'Calles y parcelas',entrada:'plano.js',define:{HUELLAS_ACAMPADA:huellas},
 datos:'<script type="text/plain" id="vuelo">'+embed('vueloCompleto.jpg','image/jpeg')+'</script>'})
