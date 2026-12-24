// Lo que da montar en bici: los retos que ganan un adorno, los metros de cada salto y la banderita del récord.
// Un reto nuevo es una línea en RETOS: qué se mide en cada momento y cuánto hace falta. Su ficha, en familias/bici.js.
import {rampas,enRampa} from '../rampas.js'
import {crearRampas} from '../rampas3d.js'
import {ADORNOS} from '../bici-adornos.js'
import {coast} from '../fisica.js'
import {dibujar,estampa} from './lapices.js'
import ficha from './familias/bici.js'
const {min,max,hypot,abs,exp}=Math
// `mide(b,dt,lleva)`: b trae {v,B,motion,dt}. Lo que devuelva es lo que lleva; al llegar a `meta`, ganado.
// `guarda`: se va sumando de un día a otro. Los que no miden nada se ganan de golpe (`de`).
const RETOS={
 cintas:{meta:2.6,mide:(b,dt,n)=>b.motion.sinManos&&!b.B.aire?n+dt:0},
 cromo:{meta:.35,mide:(b,dt,n)=>b.v>=11.11?n+dt:0},
 cuentas:{meta:5,mide:(b,dt,n)=>b.B.patina>.35&&!b.B.aire?n+b.v*dt:0},
 molinillo:{meta:60,mide:(b,dt,n,K)=>{const d=coast(K.p.x)-K.p.z;return d>-3.2&&d<5.5&&b.v>1.4?n+b.v*dt:max(0,n-dt*3)}},
 alforjas:{meta:1000,guarda:'metros',mide:(b,dt,n)=>n+b.v*dt},
 luces:{meta:110,mide:(b,dt,n,K)=>K.dia>.6&&b.v>1.4?n+b.v*dt:n},
 banderin:{meta:6,de:'vuelo'},
 patito:{meta:4.6,de:'golpe'}
}
// A qué suena cada cosa al colgarse.
const SUENA={cintas:['bici:cintas'],cromo:['bici:cromo',.05,'bici:cromo',.20],cuentas:['bici:cuenta',0,'bici:cuenta',.07,'bici:cuenta',.15,'bici:cuenta',.24],molinillo:['bici:molino'],banderin:['bici:vara'],alforjas:['bici:hebilla'],luces:['bici:bombillas'],patito:['bici:cuac',.05,'bici:cuac',.34]}
const metros=d=>d.toFixed(1).replace('.',',')+' m'
export function crearRetos(K,M,{V,guardar}){
 const lleva={},cartel=document.createElement('strong');cartel.className='vuelo';cartel.hidden=true;document.body.append(cartel)
 const pista=crearRampas(K.scene);let datos=null,salto=null,cae=null,monta=null,enBase=-1,aCola=[],apunta=0
 const ya=k=>!!V.hallado.ballenita?.[k],D=()=>{const e=M.familia('ballenita').e;return e.datos??={}}
 const anima=(k,o)=>K.prefs.quieto?null:cartel.animate(k,{easing:'ease-out',...o})
 const suenaA=k=>{M.sonar('bici:cuelga',{fuerza:.9});const S=SUENA[k]||[];for(let i=0;i<S.length;i+=2)M.sonar(S[i],{delay:.10+(S[i+1]||0),fuerza:.9})}
 // ── Ganar uno: primero salta a la bici, y luego llega la tarjeta
 function gana(k){
  if(ya(k)||aCola.some(q=>q.k===k))return;V.hallado.ballenita??={};aCola.push({k,t:k==='patito'?.55:.12})}
 function cuelga(k){
  K.bici.pon(k,true);suenaA(k);K.bici.golpe(1.5)
  M.luego(.42,()=>M.halla('ballenita',k))}
 // ── El vuelo: los metros van contando y, al caer, se quedan clavados en el sitio
 function coloca(x,y,z,k=1){
  const q=K.enCuadro(x,y,z);if(!q){cartel.style.visibility='hidden';return}
  cartel.style.visibility='';cartel.style.left=max(70,min(innerWidth-70,q.x))+'px';cartel.style.top=max(90,min(innerHeight-60,q.y))+'px';cartel.style.setProperty('--k',k)}
 function vuela(e){if(!e.rampa)return;const q=enRampa(K.p.x-Math.sin(K.rumbo)*.35,K.p.z-Math.cos(K.rumbo)*.35);salto={i:q?.i??enBase,x:K.p.x,z:K.p.z,n:0};if(salto.i>=0){pista.golpe(salto.i,-1.4-.10*e.v);M.sonar('bici:tabla',{fuerza:.5+.05*e.v})}cae=null;for(const a of cartel.getAnimations())a.cancel()}
 function aterriza(e){
  if(!salto)return;const s=salto,d=e.largo;salto=null
  if(d<1.2){cartel.hidden=true;return}
  const r=rampas[s.i],clave=r&&'r'+r.id,mejor=clave?D()[clave]||0:0,marca=!!r&&d>mejor+.05
  cartel.hidden=false;cartel.textContent=metros(d);cartel.className='vuelo '+(marca?'marca':'');cae={t:0,dura:marca?1.7:1.0}
  anima([{scale:1.5,rotate:'-9deg'},{scale:.86,rotate:'3deg',offset:.45},{scale:1.08,rotate:'-4deg',offset:.75},{scale:1,rotate:'-3deg'}],{duration:marca?420:300})
  if(marca){D()[clave]=Math.round(d*100)/100;guardar();pista.clava(s.i,d,K.bici.color,metros(d),!K.prefs.quieto);M.sonar('bici:marca',{fuerza:min(1,.55+d*.05)});if(d>3)M.corro(K.p,13)}
  if(d>=RETOS.banderin.meta)gana('banderin')
 }
 for(const b of pista.banderas)b.alClavar=()=>{M.sonar('bici:estaca',{x:b.g.position.x,z:b.g.position.z});M.motas(b.g.position,{n:7,color:['#cdb084','#a98658'],vel:.7,sube:.8,cae:6,dur:.4,tam:.022})}
 function carga(){datos=D();for(const k in lleva)delete lleva[k];rampas.forEach((r,i)=>{const d=datos['r'+r.id];if(d)pista.clava(i,d,K.bici.color,metros(d));else pista.banderas[i].g.visible=false})}
 // Junto a la bici aparcada, un botón para subirse. Siempre es lo último que se ofrece.
 const sitio=M.sitio({x:0,z:-999,r:2.0,prio:1.35,altura:1.42,texto:'Subir',icono:'bici',permite:()=>!!K.partida.bici&&K.bici.fuera&&!K.enBici&&!K.ocupada,usa:()=>K.montarse(true)})
 return {pista,RETOS,lleva,aterriza,vuela,gana,carga,suenaA,get salto(){return salto},
  // Para el tablero del taller
  piezas:()=>ficha.piezas.map(k=>({id:k,nombre:ficha.nombre(k),pista:ficha.pista(k),tiene:ya(k),lienzo:color=>estampa(dibujar(d=>ficha.icono(d,k),{w:64,h:64,semilla:7+k.length*5}),{escala:3,color,fondo:false,clave:ficha.id+k})})),
  golpe(f){if(f>=RETOS.patito.meta)gana('patito')},
  tick(dt){
   if(!datos)carga()
   const b=K.bici;sitio.x=b.fuera?b.x:0;sitio.z=b.fuera?b.z:-999
   pista.tick(dt,K.t,K.p)
   if(aCola.length&&(aCola[0].t-=dt)<=0&&!M.hablan()){const {k}=aCola.shift();cuelga(k)}
   if(K.enBici){
    const e={v:abs(b.B.v),B:b.B,motion:K.motion}
    if(!K.ocupada||K.enCarrera)for(const k in RETOS){const r=RETOS[k];if(!r.mide||ya(k))continue
     lleva[k]=r.mide(e,dt,r.guarda?D()[r.guarda]||0:lleva[k]||0,K);if(r.guarda)D()[r.guarda]=Math.round(lleva[k]*100)/100
     if(lleva[k]>=r.meta)gana(k)}
    if((apunta-=dt)<0){apunta=12;if(!ya('alforjas')&&e.v>.5)guardar()}
    // La tabla: suena al subir y cede con el peso.
    const q=b.B.aire?null:enRampa(K.p.x,K.p.z);if(q&&enBase!==q.i&&e.v>1){enBase=q.i;M.sonar('bici:tablas',{fuerza:min(1,.35+e.v*.06),tono:.85+.03*e.v});pista.golpe(q.i,.9)}else if(!q&&!b.B.aire)enBase=-1
    if(salto){
     if(!b.B.aire){salto=null;cartel.hidden=true}
     else{const d=hypot(K.p.x-salto.x,K.p.z-salto.z),n=d|0;if(d>1){cartel.hidden=false;cartel.className='vuelo';cartel.textContent=metros(d);coloca(K.p.x,K.p.y+1.95,K.p.z,.62+.05*min(12,d))}
      if(n>salto.n){salto.n=n;if(n>1){M.sonar('bici:metro',{tono:.84*2**([0,2,4,7,9,12,14,16,19,21,24,26][min(11,n-2)]/12),fuerza:.5+.04*n});anima([{scale:1.22},{scale:1}],{duration:110})}}}}
   }else{salto=null;enBase=-1;for(const k in RETOS)if(!RETOS[k].guarda&&k!=='luces')lleva[k]=0}
   if(cae){cae.t+=dt;const u=cae.t/cae.dura;coloca(K.p.x,K.p.y+2.0+.30*u*u,K.p.z,1.12);cartel.style.opacity=u>.72?max(0,1-(u-.72)/.28):1;if(u>=1){cae=null;cartel.hidden=true;cartel.style.opacity=''}}
   else if(!salto)cartel.hidden=true
  },
  limpiar(){salto=cae=null;cartel.hidden=true;aCola=[];datos=null;for(const k in lleva)delete lleva[k]}}
}
export const ADORNABLES=Object.keys(ADORNOS)
