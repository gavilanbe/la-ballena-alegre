// Lo que se dibuja por encima mientras se juega al escondite: párpados, dedos, ruidos con su lado, y los botones de escondida.
import {crearEscena} from '../escena.js'
import {picto} from '../../pictos.js'
import {lim,random,hacia,mez,min,max} from './comun.js'
// Cuatro dedos de una mano y dos de la otra, abiertos en abanico: lo que se ve al mirar por entre ellos.
const DEDOS='<svg class="dedosCara" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true" hidden><defs><linearGradient id="dedoLuz"><stop offset="0" stop-color="#ff9a6a"/><stop offset=".16" stop-color="var(--piel)"/><stop offset=".62" stop-color="var(--piel2)"/><stop offset=".90" stop-color="var(--piel)"/><stop offset="1" stop-color="#ff8f5e"/></linearGradient></defs><path d="M-6 108L-8 12Q-7 -4 5 -4Q17 -3 17 12L22 108Z"/><path d="M32 108L36 6Q38 -10 49 -8Q60 -7 59 8L56 108Z"/><path d="M71 108L82 4Q85 -11 95 -8Q105 -5 102 10L93 108Z"/><path d="M108 108L126 18Q130 5 139 8Q148 12 145 25L130 108Z"/><path d="M146 108L158 46Q162 34 170 38L176 108Z"/><path d="M-10 84Q70 70 170 88L170 112L-10 112Z"/></svg>'
let una=null
export function crearCapa(K){
 if(una)return una
 const esc=crearEscena(K,{clase:'jEscondite',salir:()=>{const m=K.activo?.motor;if(m?.salir)m.salir();else K.soltar()}}),{el}=esc
 const mete=h=>{const t=document.createElement('template');t.innerHTML=h;const e=t.content.firstChild;el.insertBefore(e,el.querySelector('.ensena'));return e}
 const parpados=mete('<div class="tapaojos" hidden><i></i><u></u><i></i></div>'),dedos=mete(DEDOS),mancha=mete('<div class="mancha"></div>'),apuro=mete('<div class="apuro"></div>'),mirilla=mete('<div class="mirilla" hidden></div>'),grito=mete('<div class="gritoGrande" hidden></div>')
 const mandos=mete(`<div class="mandosDentro" hidden><button type="button" class="asoma" aria-label="Asomarse">${picto('ojo')}Asomarse<kbd>W</kbd></button><button type="button" class="calla" aria-label="Taparse la boca">${picto('escondite')}Taparse la boca<kbd>espacio</kbd><span class="aireBoca"><i></i></span></button><button type="button" class="corre" aria-label="¡Corre!">${picto('caminar')}¡Corre!<kbd>E</kbd></button></div>`)
 const boton={asoma:mandos.children[0],calla:mandos.children[1],corre:mandos.children[2]},dados={asoma:false,calla:false,corre:false};let alCorrer=null,numero=null
 // Los botones se mantienen con el dedo encima, aunque el dedo resbale un poco.
 for(const [k,b] of Object.entries(boton)){
  const suelta=()=>{dados[k]=false;b.classList.remove('dada')}
  b.onpointerdown=e=>{e.stopPropagation();if(e.button>0)return;try{b.setPointerCapture(e.pointerId)}catch{}dados[k]=true;b.classList.add('dada');if(k==='corre')alCorrer?.()}
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=suelta;b.onclick=e=>e.stopPropagation()}
 const limpia=()=>{el.classList.remove('mirando');el.querySelectorAll('.ruidoDicho,.numeroCuenta').forEach(e=>e.remove());numero=null;parpados.hidden=true;dedos.setAttribute('hidden','');mandos.hidden=true;mirilla.hidden=true;mirilla.innerHTML='';grito.hidden=true;mancha.style.setProperty('--k',0);apuro.style.setProperty('--k',0);alCorrer=null;for(const k in dados){dados[k]=false;boton[k].classList.remove('dada','toca','ahora')}}
 // Los ruidos se reparten en cinco renglones, y cada uno sale por el que lleve más rato libre.
 const RENGLON=[.18,.32,.46,.60,.73],usado=[0,0,0,0,0];let turno=0;const renglon=()=>{let m=0;for(let i=1;i<5;i++)if(usado[i]+random()*1.6<usado[m])m=i;usado[m]=++turno;return RENGLON[m]+(random()-.5)*.05}
 una={esc,el,mandos,boton,dados,
  abrir(o){limpia();esc.abrir(o)},cerrar(){esc.cerrar();limpia()},
  // p: 0 ojos abiertos, 1 cerrados. d: cuánto se ven los dedos.
  ojos(p,d=0){parpados.hidden=p<.002;parpados.style.setProperty('--p',p.toFixed(3));if(d>.01){dedos.removeAttribute('hidden');dedos.style.opacity=d.toFixed(2);dedos.style.transform=`translateY(${((1-d)*30).toFixed(1)}%) scale(${(1+.10*(1-d)).toFixed(3)})`}else dedos.setAttribute('hidden','');el.classList.toggle('mirando',d>.10)},
  cuenta(t,{tacha=false}={}){if(numero){const v=numero;v.classList.remove('sale');if(tacha){v.classList.add('tacha');setTimeout(()=>v.remove(),520)}else v.remove();numero=null}if(!t)return;const e=document.createElement('b');e.className='numeroCuenta sale'+(t.length>2?' largo':'');e.textContent=t;e.style.setProperty('--g',(random()*10-5).toFixed(1)+'deg');el.insertBefore(e,mancha);numero=e},
  // Un ruido escrito por el lado del que viene: `pan` de -1 a 1, `cerca` de 0 a 1.
  ruido(t,{pan=0,cerca=.6,alto=null,dura=1.2,color}={}){const e=document.createElement('i'),p=lim(pan,-1,1);e.className='ruidoDicho';e.textContent=t;const S=e.style;S.setProperty('--x',(50+p*min(43,34+t.length*-.35+12))+'%');S.setProperty('--y',((alto??renglon())*100).toFixed(0)+'%');S.setProperty('--g',(random()*18-9).toFixed(0)+'deg');S.setProperty('--d',dura+'s');if(color)S.setProperty('--c',color);S.fontSize=`calc(clamp(20px,min(4.4vw,5.2vh),48px)*${mez(.75,1.5,cerca).toFixed(2)})`;el.insertBefore(e,mancha);const fuera=()=>e.remove();e.onanimationend=fuera;setTimeout(fuera,dura*1000+900);return e},
  calla(){el.querySelectorAll('.ruidoDicho').forEach(e=>e.remove())},
  peligro(k){mancha.style.setProperty('--k',k.toFixed(2))},apuro(k){apuro.style.setProperty('--k',k.toFixed(2))},
  dentro(si,al){mandos.hidden=!si;alCorrer=si?al:null},
  aire(v){const a=boton.calla.lastChild;a.style.setProperty('--v',v.toFixed(3));a.classList.toggle('poco',v<.32)},
  tapa(html){mirilla.hidden=!html;if(mirilla.dataset.v!==(html||'')){mirilla.dataset.v=html||'';mirilla.innerHTML=html||''}},
  grita(t,suyo=false){grito.hidden=!t;if(t){grito.textContent=t;grito.classList.toggle('suyo',suyo);grito.style.animation='none';void grito.offsetWidth;grito.style.animation=''}},
  // La mano a contraluz: su propia piel, en sombra.
  piel(c){const f=k=>'rgb('+[c>>16&255,c>>8&255,c&255].map((v,i)=>Math.round(v*k*[1,.86,.80][i])).join()+')';el.style.setProperty('--piel',f(.66));el.style.setProperty('--piel2',f(.46))},limpia}
 return una
}
