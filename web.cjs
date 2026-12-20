// El HTML sin conexión sigue disponible con npm run offline.
// Para Pages, el juego carga las pistas y los renders antiguos bajo demanda.
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
for(const src of ['build','construir-plano','album-self','album-mercado'])execFileSync(process.execPath,[src+'.cjs'])
const dir='dist',site='https://gavilanbe.github.io/la-ballena-alegre/'
fs.mkdirSync(path.join(dir,'archivo'),{recursive:true})
fs.cpSync('banco',path.join(dir,'banco'),{recursive:true})
fs.copyFileSync('portada.jpg',path.join(dir,'portada.jpg'))
const publicar=(n,s)=>fs.writeFileSync(path.join(dir,n),s)
const leer=n=>fs.readFileSync(path.join('out',n),'utf8')
function pistas(texto){
 return texto.replace(/id="bso-([a-z0-9]+)">[A-Za-z0-9+/=]+<\/script>/g,(_,id)=>{
  if(!fs.existsSync('banco/'+id+'.mp3'))throw Error('Falta la pista '+id)
  return `id="bso-${id}" data-audio="banco/${id}.mp3"></script>`
 })
}
const tarjeta=`<meta name="theme-color" content="#164458">
<meta name="description" content="Un verano en el camping de Viladecans. Ayuda a Anahí a grabar los sonidos que quiere recordar en Navidad.">
<meta property="og:title" content="La Ballena Alegre · Hasta Navidad">
<meta property="og:image" content="${site}portada.jpg?v=614">
<meta property="og:url" content="${site}">`
// La ortofoto solo se consulta desde el plano o la ficha de Jonás.
// El HTML sin conexión conserva la copia completa en línea.
const vuelo=fs.readFileSync('vuelo.jpg')
const aerea='data:image/jpeg;base64,'+vuelo.toString('base64')
const contenido=leer('La Ballena Alegre.html')
if(!contenido.includes(aerea))throw Error('Falta el vuelo de julio en el juego')
publicar('archivo/vuelo.jpg',vuelo)
const juego=pistas(contenido.replace(aerea,'archivo/vuelo.jpg'))
 .replace(/id="archivo-(\d+)">data:image\/jpeg;base64,([A-Za-z0-9+/=]+)<\/script>/g,(_,id,b)=>{
  const archivo='archivo/'+id+'.jpg'
  publicar(archivo,Buffer.from(b,'base64'))
  return `id="archivo-${id}">${archivo}</script>`
 }).replace('<title>',tarjeta+'\n<title>')
if(juego.includes('id="bso-pasos">')||!juego.includes('data-audio="banco/pasos.mp3"')||!juego.includes('archivo/67.jpg'))throw Error('Revisar el catálogo y el sonido')
publicar('index.html',juego)
publicar('supermercado.html',leer('El supermercado de La Ballena.html').replace('Ir al supermercado.html','./#super'))
publicar('radio.html',pistas(leer('Radio Ballena.html')))
for(const [f,d] of [['El self-service de Poniente','self-service'],['Plano de calles y parcelas','plano']]){
 publicar(d+'.html',leer(f+'.html').replaceAll('La Ballena Alegre.html#','./#').replaceAll('Plano de calles y parcelas.html','plano.html'))
}
publicar('.nojekyll','')
console.log('Portada y juego en dist/index.html · '+Buffer.byteLength(juego)+' bytes')
