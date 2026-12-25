// Letra, hojas y tablero que comparten el juego y sus páginas sueltas:
// la radio, el plano de calles y los dos álbumes de antes y ahora.
const fs=require('node:fs'),esbuild=require('esbuild')
const leer=archivo=>fs.readFileSync(archivo,'utf8')
const embed=(name,type='font/woff2')=>'data:'+type+';base64,'+fs.readFileSync(name,'base64')
// Rotulo: los carteles. Letra: lo que se lee. Mano: lo que escribe Anahí.
const cara=([f,w])=>`@font-face{font-family:${f};src:url(${embed('letras/'+f.toLowerCase()+'-'+w+'.woff2')}) format("woff2");font-weight:${w};font-display:swap}`
// La primera entrega de HTML sólo lleva la letra de la llegada.
const llegadaLetra=[['Rotulo',900]].map(cara).join('\n'),tipos=[['Rotulo',800],['Letra',500],['Letra',700],['Mano',400]].map(cara).join('\n')
const hojas=['style','radio','servir','compras','juegos-pistas','senales','hud','panel','sistema','papel','estudio','charla','grabadora','camara','maquinas','creador','vivo/vivo','vivo/pong/pong','vivo/escondite/escondite','vivo/barplaza/bar']
const style=hojas.map(n=>leer(n+'.css')).join('\n')
const licencias=nombres=>nombres.map(n=>n==='three'?'node_modules/three/LICENSE':'letras/OFL-'+n+'.txt').map(leer).join('\n\n')
// Los pictogramas fijos de la página salen del mismo juego que usa el programa.
const cargar=archivo=>{const m={exports:{}};new Function('module','exports',esbuild.buildSync({entryPoints:[archivo],bundle:true,write:false,format:'cjs'}).outputFiles[0].text)(m,m.exports);return m.exports}
const {picto}=cargar('pictos.js')
// El icono de la pestaña es una señal más: la ballena en blanco sobre la chapa azul.
const icono=`<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" color="#fff" style="--chapa:#1a4fa3"><rect width="64" height="64" rx="13" fill="#fbd21a"/><rect x="5" y="5" width="54" height="54" rx="9" fill="#1a4fa3"/><g transform="translate(10 10) scale(.69)" stroke-linecap="round" stroke-linejoin="round">'+picto('ballena').replace(/<\/?svg[^>]*>/g,'')+'</g></svg>').toString('base64')}">`
const conPictos=s=>s.replace(/<!--picto:(\w+)-->/g,(_,n)=>picto(n)).replace('<!--icono-->',icono)
const empaquetar=(entrada,define={})=>esbuild.buildSync({entryPoints:[entrada],bundle:true,minify:true,write:false,target:'es2020',define:{DEBUG:'false',...define}}).outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
// `datos` va antes del programa, en etiquetas que el compilador de JS no toca.
function hoja({archivo,titulo,entrada,datos='',define,avisos=['rotulo','letra','mano']}){
 fs.mkdirSync('out',{recursive:true})
 fs.writeFileSync('out/'+archivo+'.html',conPictos(leer('hoja.html')).replace('%%TITULO%%',()=>titulo)
  .replace('/*STYLE*/',()=>llegadaLetra+tipos+style+leer('hoja.css'))
  .replace('<script>/*CODE*/',()=>datos+'<script>'+empaquetar(entrada,define))
  .replace('</body>',()=>'<script type="text/plain" id="licenses">'+licencias(avisos)+'</script></body>'))
}
module.exports={leer,embed,llegadaLetra,tipos,style,licencias,conPictos,hoja}
