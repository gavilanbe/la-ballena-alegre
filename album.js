import {picto} from './pictos.js'
import {montarCortina,tirador,cercanas} from './cortina.js'
import {contarSitio} from './relato.js'
import {$} from './ui.js'

// El juego de antes y el de ahora desde la misma cámara: el comparador de fotos, sin abrir el juego.
const {titulo,dibujo,forma,plano,aviso,vistas}=JSON.parse($('album').textContent)
const modos=[['antes',100,'rebobinar','Antes'],['mitad',50,'fotos','Comparar'],['ahora',0,'play','Ahora']]
const enlace=(id,clase,p,texto,href,fuera='')=>`<a id="${id}" class="${clase}" href="${href}" ${fuera&&'target="_blank" rel="noopener"'}><i>${picto(p)}</i><span>${texto}</span></a>`
$('dialog').classList.add('grande')
$('content').innerHTML=`<header class="cab"><i>${picto(dibujo)}</i><h2>${titulo}</h2><b data-cab id="num"></b></header>
<div id="paginas"><div class="vitrina deArchivo" id="archivo" style="--forma:${forma}">
 <div class="filtrosFoto" role="group" aria-label="Versión del juego">${modos.map(([id,,p,t])=>`<button id="${id}"><i>${picto(p)}</i><span>${t}</span></button>`).join('')}</div>
 <div class="cortina"><div class="lienzo"><img id="foto" alt=""><div id="front"><img id="previa" alt=""></div><span id="from">Antes</span><span id="vers">Ahora</span>${tirador('Cortinilla entre antes y ahora')}</div></div>
 <div class="carretilla"><button id="prev" aria-label="Anterior">${picto('volver')}</button><nav id="tiraFotos" aria-label="Vistas">${vistas.map(v=>`<button aria-label="${v.nombre}" title="${v.nombre}"><img src="${v.ahora}" alt="" decoding="async"></button>`).join('')}</nav><button id="next" aria-label="Siguiente">${picto('flecha')}</button></div></div>
 <aside id="ficha" class="ficha" aria-live="polite"></aside></div>`
const tira=[...$('tiraFotos').children]
let i=0
function ver(n){
 i=(n+vistas.length)%vistas.length
 const v=vistas[i],cerca=cercanas(i,vistas.length),[relato,resto]=contarSitio(v.nota)
 $('foto').src=v.ahora;$('foto').alt=v.titulo+', ahora';$('previa').src=v.antes;$('previa').alt=v.titulo+', antes'
 $('num').textContent=i+1+'/'+vistas.length
 tira.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i));b.classList.toggle('lejos',!cerca(j))})
 $('ficha').innerHTML=`<div class="letrero"><h3>${v.titulo}</h3>${v.nombre===v.titulo?'':`<span>${v.nombre}</span>`}</div>
  <div class="notas"><p>${relato}</p></div>
  <div class="cuento"><details><summary><i>${picto('info')}</i>Cómo se ha hecho</summary><p>${resto} ${aviso}</p></details></div>
  <div class="row">${enlace('ir','primary','caminar','Ir a jugar',v.ir)}${v.foto?enlace('ref','cream','camara','Foto '+v.foto[0],v.foto[1],true):''}${enlace('alPlano','cream','plano','Plano',plano)}</div>`
}
const poner=montarCortina($('archivo'),50,v=>{
 for(const [id,x] of modos)$(id).setAttribute('aria-pressed',String(id==='mitad'?v>.5&&v<99.5:Math.abs(v-x)<=.5))
 $('from').hidden=v<14;$('vers').hidden=v>86
})
for(const [id,x] of modos)$(id).onclick=()=>poner(x)
tira.forEach((b,j)=>b.onclick=()=>ver(j))
$('prev').onclick=()=>ver(i-1);$('next').onclick=()=>ver(i+1)
addEventListener('keydown',e=>{
 if(e.target.id==='corte'||e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
 e.preventDefault();ver(i+(e.key==='ArrowLeft'?-1:1))
})
ver(0)
