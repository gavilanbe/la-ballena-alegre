const fs=require('fs'),esbuild=require('esbuild')
const base=fs.existsSync('fonts/node_modules')?'fonts/node_modules':'node_modules'
const embed=(name,type='font/woff2')=>'data:'+type+';base64,'+fs.readFileSync(name,'base64')
const font=(name,w)=>embed(base+'/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-normal.woff2')
const lilita='@font-face{font-family:Lilita;src:url(FONT1) format("woff2");font-display:swap}'.replace('FONT1',font('lilita-one',400))
// Rotulo: los carteles. Letra: lo que se lee. Mano: lo que escribe Anahí.
const cara=([f,w])=>`@font-face{font-family:${f};src:url(${embed('letras/'+f.toLowerCase()+'-'+w+'.woff2')}) format("woff2");font-weight:${w};font-display:swap}`
// La primera entrega de HTML sólo lleva la letra de la llegada.
const llegadaLetra=[['Rotulo',900]].map(cara).join('\n'),tipos=[['Rotulo',800],['Letra',500],['Letra',700],['Mano',400]].map(cara).join('\n')+'\n'+lilita
const hojas=['style','radio','servir','compras','patio','pizzeria','juegos-pistas','bar','senales','hud','panel','sistema','papel','estudio','charla','grabadora','camara']
const style=hojas.map(n=>fs.readFileSync(n+'.css','utf8')).join('\n').replace('FONT2',font('nunito',800))
const notices=['node_modules/three/LICENSE',base+'/@fontsource/lilita-one/LICENSE',base+'/@fontsource/nunito/LICENSE',...['rotulo','letra','mano'].map(n=>'letras/OFL-'+n+'.txt')].map(p=>fs.readFileSync(p,'utf8')).join('\n\n')
// Los JPG del comparador son datos opcionales. Se insertan fuera del
// programa para que el compilador JS no procese el álbum al arrancar.
const photos=Object.entries(require('./anteriores.json')).map(([n,url])=>{
 if(!/^\d+$/.test(n)||!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(url))throw Error('Entrada de archivo incompleta '+n)
 return '<script type="application/octet-stream" id="archivo-'+n+'">'+url+'</script>'
}).join('')
const canciones=[...require('./temas.json').map(t=>t.id),'pasos'].map(id=>{
 if(!/^[a-z0-9]+$/.test(id))throw Error('Identificador de música')
 return '<script type="application/octet-stream" id="bso-'+id+'">'+fs.readFileSync('banco/'+id+'.mp3','base64')+'</script>'
}).join('')
const taller=fs.readFileSync('bolsillos.css','utf8').replace(/%%(mochila|postales|objetos|gestos)%%/g,(_,n)=>embed(n+'.webp','image/webp'))
const leer=archivo=>fs.readFileSync(archivo,'utf8')
// Los pictogramas fijos de la página salen del mismo juego que usa el programa.
const cargar=archivo=>{const m={exports:{}};new Function('module','exports',esbuild.buildSync({entryPoints:[archivo],bundle:true,write:false,format:'cjs'}).outputFiles[0].text)(m,m.exports);return m.exports}
const {picto}=cargar('pictos.js'),conPictos=s=>s.replace(/<!--picto:(\w+)-->/g,(_,n)=>picto(n))
const baseHTML=conPictos(leer('index.html'))
const llegada=conPictos(leer('llegada.html'))
 .replace('/*VIAJE*/',()=>leer('llegada.js'))
 .replace(/%%(furgo|bienvenida)%%/g,(_,n)=>embed(n+'.webp','image/webp'))
const hito=(n,t)=>`<script>llegada.avanzar(${n},'${t}')</script>`
const html=baseHTML
 .replace('/*CARGA*/',()=>llegadaLetra+'\n'+leer('llegada.css'))
 .replace('<!--LLEGADA-->',()=>llegada)
 .replace('/*STYLE*/',()=>tipos+'\n'+style+'</style>'+hito(17,'Haciendo las maletas…')+'<style>'+taller)
 .replace('<script>/*CODE*/',()=>hito(26,'Guardando las fotos…')+photos+hito(32,'Rebobinando la cinta…')+canciones+hito(38,'De camino a Viladecans…')+'<script>/*CODE*/')
 .replace('</body>',()=>'<script type="text/plain" id="licenses">'+notices+'</script></body>')
const js=esbuild.buildSync({entryPoints:['main.js'],bundle:true,minify:true,write:false,target:'es2020',define:{DEBUG:process.argv.includes('--dev')?'true':'false'}}).outputFiles[0].text
const data=js.replace(/<\/script/gi,'<\\/script').replace('%%AEREA%%',()=>embed('vuelo.jpg','image/jpeg'))
fs.mkdirSync('out',{recursive:true})
fs.writeFileSync(process.argv.includes('--dev')?'test.html':'out/La Ballena Alegre.html',html.replace('/*CODE*/',()=>data))
if(!process.argv.includes('--dev')){
 for(const [seccion,nombre] of [['bar','Ir al bar de Poniente'],['trasera','Ir detrás del escenario'],['caravana','Ir a la caravana'],['tienda','Ir a la tienda de campaña'],['avance','Ir al avance'],['bungalos','Ir a los bungalós de la piscina'],['bungalos-pinar','Ir a los bungalós del pinar'],['campitel','Ir al Campitel'],['sport','Ir a los bungalós Sport'],['mahones','Ir al edificio de mahones'],['almacenes','Ir a los almacenes'],['petanca','Ir a la petanca'],['tenis','Ir al tenis'],['pizzeria','Ir a la pizzería'],['lavacoches','Ir al lavacoches'],['jonas','Ir a la discoteca Jonás'],['patio','El patio del supermercado'],['locutorio','Ir al locutorio'],['juegos','Ir a los recreativos'],['billar','Jugar al billar']]){
  const href='La%20Ballena%20Alegre.html#'+seccion
  fs.writeFileSync('out/'+nombre+'.html','<!doctype html><html lang="es"><meta charset="utf-8"><title>'+nombre+'</title><meta http-equiv="refresh" content="0;url='+href+'"><a href="'+href+'">'+nombre+'</a></html>')
 }
 fs.writeFileSync('out/Ir al supermercado.html','<!doctype html><html lang="es"><meta charset="utf-8"><title>Supermercado · La Ballena Alegre</title><meta http-equiv="refresh" content="0;url=La%20Ballena%20Alegre.html#super"><a href="La%20Ballena%20Alegre.html#super">Ir al supermercado</a></html>')
 fs.writeFileSync('out/Ir a Anahí.html','<!doctype html><html lang="es"><meta charset="utf-8"><title>Retrato de Anahí · La Ballena Alegre</title><meta http-equiv="refresh" content="0;url=La%20Ballena%20Alegre.html#anahi"><a href="La%20Ballena%20Alegre.html#anahi">Conocer a Anahí</a></html>')
 fs.writeFileSync('out/Ir al tocón.html','<!doctype html><html lang="es"><meta charset="utf-8"><title>El tocón del parque · La Ballena Alegre</title><meta http-equiv="refresh" content="0;url=La%20Ballena%20Alegre.html#tocon"><a href="La%20Ballena%20Alegre.html#tocon">Ir al tocón del parque</a></html>')
 const bundle=esbuild.buildSync({entryPoints:['escuchar.js'],bundle:true,minify:true,write:false,target:'es2020',define:{DEBUG:'false'}}).outputFiles[0].text
 const reproductor=fs.readFileSync('escuchar.html','utf8').replace('/*STYLE*/',()=>llegadaLetra+tipos+style).replace('<script>/*CODE*/',()=>canciones+'<script>'+bundle.replace(/<\/script/gi,'<\\/script')).replace('</body>',()=>'<script type="text/plain" id="licenses">'+notices+'</script></body>')
 fs.writeFileSync('out/Radio Ballena.html',reproductor)
}
