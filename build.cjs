const fs=require('fs'),esbuild=require('esbuild')
const base=fs.existsSync('fonts/node_modules')?'fonts/node_modules':'node_modules'
const embed=(name,type='font/woff2')=>'data:'+type+';base64,'+fs.readFileSync(name,'base64')
const font=(name,w)=>embed(base+'/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-normal.woff2')
const lilita='@font-face{font-family:Lilita;src:url(FONT1) format("woff2");font-display:swap}'.replace('FONT1',font('lilita-one',400))
const style=(fs.readFileSync('style.css','utf8')+'\n'+fs.readFileSync('radio.css','utf8')+'\n'+fs.readFileSync('aventura.css','utf8')+'\n'+fs.readFileSync('grabadora.css','utf8')+'\n'+fs.readFileSync('pandilla.css','utf8')+'\n'+fs.readFileSync('cuaderno.css','utf8')+'\n'+fs.readFileSync('estudio.css','utf8')+'\n'+fs.readFileSync('julios.css','utf8')+'\n'+fs.readFileSync('servir.css','utf8')+'\n'+fs.readFileSync('compras.css','utf8')+'\n'+fs.readFileSync('patio.css','utf8')+'\n'+fs.readFileSync('pizzeria.css','utf8')+'\n'+fs.readFileSync('juegos-pistas.css','utf8')+'\n'+fs.readFileSync('bar.css','utf8')).replace('FONT2',font('nunito',800))
const notices=['node_modules/three/LICENSE',base+'/@fontsource/lilita-one/LICENSE',base+'/@fontsource/nunito/LICENSE'].map(p=>fs.readFileSync(p,'utf8')).join('\n\n')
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
const baseHTML=leer('index.html')
const emblema=baseHTML.match(/<svg class="whale"[\s\S]*?<\/svg>/)[0].replace('class="whale"','class="l-ballena"')
const llegada=leer('llegada.html')
 .replace('<!--BALLENA-->',()=>emblema)
 .replace('/*VIAJE*/',()=>leer('llegada.js'))
 .replace(/%%(furgo|bienvenida)%%/g,(_,n)=>embed(n+'.webp','image/webp'))
const hito=(n,t)=>`<script>llegada.avanzar(${n},'${t}')</script>`
const html=baseHTML
 .replace('/*CARGA*/',()=>lilita+'\n'+leer('llegada.css'))
 .replace('<!--LLEGADA-->',()=>llegada)
 .replace('/*STYLE*/',()=>style+'</style>'+hito(17,'Haciendo las maletas…')+'<style>'+taller)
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
 const reproductor=fs.readFileSync('escuchar.html','utf8').replace('/*STYLE*/',()=>lilita+style).replace('<script>/*CODE*/',()=>canciones+'<script>'+bundle.replace(/<\/script/gi,'<\\/script')).replace('</body>',()=>'<script type="text/plain" id="licenses">'+notices+'</script></body>')
 fs.writeFileSync('out/Radio Ballena.html',reproductor)
}
