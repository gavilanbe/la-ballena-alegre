const fs=require('node:fs')
const fuente=(id,n)=>'data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource/'+id+'/files/'+id+'-latin-'+n+'-normal.woff2','base64')
const lic=['lilita-one','nunito'].map(id=>fs.readFileSync('node_modules/@fontsource/'+id+'/LICENSE','utf8')).join('\n')
const cat=require('./catalog.json')
module.exports=({titulo,acceso,zona,plano,juego,serie,antes,ahora,versiones,pares})=>{
const vistas=pares.map(([id,corta,titulo,nota,n,dest])=>({id,corta,titulo,nota,n,fuente:cat.find(f=>f.n===n)?.p,dest:'La Ballena Alegre.html'+(dest.startsWith('#')?dest:'#'+juego+dest),img:versiones.map(v=>'data:image/jpeg;base64,'+fs.readFileSync('qa/'+serie+'-'+v+'-'+id+'.jpg','base64'))}))
const html=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titulo} · La Ballena Alegre</title>
<style>
@font-face{font-family:verano;src:url(${fuente('lilita-one',400)})}
@font-face{font-family:nu;src:url(${fuente('nunito',800)})}
*{box-sizing:border-box}body{margin:0;color:#163f4b;font:16px/1.49 nu,sans-serif;background:#fff7e2}
body:before{display:block;content:'';height:14px;background:repeating-linear-gradient(90deg,#1d6484 0 36px,#fff 36px 72px);border-bottom:2px solid #d5dacb}
main{width:min(1230px,93%);margin:0 auto 2rem}header,nav,footer,.barra,.fila,.leer{display:flex;align-items:center;gap:12px}header,.barra,footer{justify-content:space-between}
header{margin:23px 0 18px}h1,h2,.jugar,button,.marca{font-family:verano,system-ui;font-weight:400;line-height:1.04;margin:0}h1{font-size:clamp(34px,4.2vw,58px);letter-spacing:-.02em}
.marca{display:flex;align-items:center;gap:11px;color:#116f75;font-size:19px;margin-bottom:7px}.marca svg{width:53px;height:24px}
a{color:#00656c;text-underline-offset:4px}button,.jugar{border:none;background:none;cursor:pointer;text-decoration:none;font-size:18px;color:inherit;padding:11px 15px;border-radius:26px}
button{white-space:nowrap}button:hover,button:focus-visible{background:#ffde84}button[aria-pressed=true]{background:#153f4e;color:#fff4d8}
nav{margin:0 -4px 16px;flex-wrap:wrap;gap:4px}nav button{font-size:17px}
article{display:grid;grid-template-columns: minmax(0,2.4fr) minmax(245px,1fr);background:#fffdf6;border:2px solid #153f4e;border-radius:22px;overflow:hidden;box-shadow:0 6px #173a4724}
figure{margin:0}#foto{display:block;width:100%;aspect-ratio:1440/855;background:#ccedec}
.barra{padding:10px 14px;background:#d3eee7}.barra div{display:flex;align-items:center;gap:3px}.barra button{padding:10px 15px}.flecha{font-size:24px;line-height:1;padding:6px 12px!important}#num{font-size:15px;min-width:57px;text-align:center}
aside{padding:clamp(19px,2.7vw,37px);align-self:center}h2{font-size:clamp(30px,3vw,43px);margin:13px 0}p{margin:0 0 1.15em}
.sello{font:15px verano;color:#b43e2d;letter-spacing:1.4px;text-transform:uppercase}
.jugar{display:inline-flex;align-items:center;gap:18px;background:#ffca4f;box-shadow:0 4px #dd812f;font-size:22px;padding:14px 21px}.jugar:hover{background:#ffda7d;transform:translateY(-2px)}
.leer{margin:24px 0 0;font-size:14px}footer{margin-top:22px;font-size:14px;flex-wrap:wrap;color:#436063}
:focus-visible{outline:3px solid #e7583a;outline-offset:1px}
@media(max-width:870px){article{grid-template-columns:100%}header{margin:18px 0 12px}nav{overflow:auto;flex-wrap:nowrap;scrollbar-width:thin;padding:4px 4px 10px;margin-bottom:6px}aside{padding:19px}header>a{display:none}.barra{padding:7px 5px;gap:1px}.barra button{font-size:16px;padding:9px 10px}.flecha{font-size:20px!important;padding:5px 9px!important}#num{min-width:44px;font-size:12px}body{font-size:15px}.leer{margin-top:17px}h2{margin:7px 0}.marca{font-size:16px}}
</style><main><header><div><div class="marca"><svg viewBox="0 0 64 28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M2 9Q9 2 17 9T32 9T47 9T62 9M2 21Q9 14 17 21T32 21T47 21T62 21"/></svg>La Ballena Alegre · Julio de 2005</div><h1>${titulo}</h1></div><a href="Plano de calles y parcelas.html#${plano}">Ver el vuelo de 2005 ↗</a></header>
<nav aria-label="Vistas del recinto"></nav>
<article><figure><img id="foto" width="1440" style="height:auto" alt=""><figcaption class="barra"><div><button id="antes">Antes</button><button id="ahora">Ahora</button></div><div><button id="prev" class="flecha" aria-label="Vista anterior">←</button><span id="num"></span><button id="next" class="flecha" aria-label="Vista siguiente">→</button></div></figcaption></figure>
<aside aria-live="polite"><div class="sello" id="version"></div><h2 id="titulo"></h2><p id="nota"></p><a id="ir" class="jugar">Ir al juego <span>▶</span></a><a id="ref" target="_blank" rel="noopener" class="leer"></a></aside></article>
<footer><span>«Antes» y «Ahora» muestran dos versiones del juego desde la misma cámara.</span><a href="Plano de calles y parcelas.html#${plano}">Plano y fotografía aérea ↗</a></footer></main>
<script>const vistas=${JSON.stringify(vistas)},el=id=>document.getElementById(id),nav=document.querySelector('nav')
let i=0,v=1
vistas.forEach((f,j)=>{const b=document.createElement('button');b.textContent=f.corta;b.onclick=()=>ver(j,v);nav.appendChild(b)})
function ver(n,k){
 i=(n+vistas.length)%vistas.length;v=k
 const f=vistas[i]
 el('foto').src=f.img[v];el('foto').alt=f.titulo+' en el juego '+(v?'${ahora}':'${antes}')
 el('version').textContent=v?'Ahora · Edición ${ahora}':'Antes · Edición ${antes}'
 el('titulo').textContent=f.titulo;el('nota').textContent=f.nota;el('ir').href=f.dest;el('num').textContent=(i+1)+' / '+vistas.length
 el('ref').href=f.fuente||'Plano de calles y parcelas.html#${plano}'
 el('ref').textContent=f.n?'Foto '+f.n+' de oeleboele · Flickr ↗':'Vuelo de julio · ICGC ↗'
 for(const [j,b] of [...nav.children].entries())b.setAttribute('aria-pressed',j===i)
 el('antes').setAttribute('aria-pressed',!v);el('ahora').setAttribute('aria-pressed',!!v)
 if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=nav.children[i].offsetLeft-nav.clientWidth*.44
}
el('antes').onclick=()=>ver(i,0);el('ahora').onclick=()=>ver(i,1)
el('next').onclick=()=>ver(i+1,v);el('prev').onclick=()=>ver(i-1,v)
onkeydown=e=>{if(e.key==='ArrowRight')ver(i+1,v);if(e.key==='ArrowLeft')ver(i-1,v)}
ver(0,1)</script><!--${lic}--></html>`
fs.writeFileSync('out/'+titulo+'.html',html)
fs.writeFileSync('out/'+acceso+'.html',`<!doctype html><html lang="es"><meta charset="utf-8"><title>La Ballena Alegre · ${zona}</title><a href="La Ballena Alegre.html#${juego}">${acceso}</a><script>location.replace(document.querySelector('a').href)</script></html>`)

}
