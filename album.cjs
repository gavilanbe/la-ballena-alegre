// Álbum de antes y ahora: parejas tomadas del motor desde la misma cámara.
const fs=require('node:fs'),{hoja}=require('./paginas.cjs'),catalogo=require('./catalog.json')
const imagen=archivo=>'data:image/jpeg;base64,'+fs.readFileSync(archivo,'base64')
const original=n=>n?[n,catalogo.find(f=>f.n===n).p]:null
const album=({archivo,...datos})=>hoja({archivo,titulo:datos.titulo,entrada:'album.js',
 datos:'<script type="application/json" id="album">'+JSON.stringify(datos).replace(/</g,'\\u003c')+'</script>'})
module.exports={album,imagen,original}
