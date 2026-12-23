// Lo que se puede hacer con quien se está bañando: meterse en la guerra de agua o volcarle la colchoneta.
// Los oficios están en gente/oficios/mar.js; aquí solo se mira a quién se tiene a mano.
import {OFICIOS} from '../gente/oficios.js'
import {salpicar,di} from '../gente/oficios/mar.js'
import {enPantalla} from '../ratos/agua.js'
import {crearGuerra} from './guerra.js'
import {crearVuelco} from './colchoneta.js'
const {hypot}=Math
export function crearBanos(K,M){
 let par=null,flota=null,mira=0,ronda=0,pique=-99
 const apunta=id=>{const v=M.ratos.va;if(v?.f.id===id)v.vive();else{M.halla('ratos',id,{callada:!!M.V.hallado.ratos?.[id]});M.suceso('rato',id)}}
 const cabe=()=>!K.activo&&!M.absorto&&!K.enBici&&!K.modo&&!K.panel
 function guerra(p=par){if(!p)return null;if(K.activo)K.soltar();const m=crearGuerra(K,M,p.dos,{al:()=>apunta('guerra')});K.motor(m,'Guerra de agua');m.abrir();return m}
 function vuelca(o=flota){if(!o)return null;if(K.activo)K.soltar();const m=crearVuelco(K,M,o,{al:()=>apunta('volcar')});K.motor(m,'Volcar');m.abrir();return m}
 const sitioG=M.sitio({x:0,z:-999,r:3,prio:-1.3,altura:1.1,texto:'Guerra de agua',icono:'salpicar',permite:()=>!!par&&cabe(),usa:()=>guerra()})
 const sitioV=M.sitio({x:0,z:-999,r:2.6,prio:-1.3,altura:.75,texto:'Volcar',icono:'volcar',permite:()=>!!flota&&cabe(),usa:()=>vuelca()})
 return {
  guerra,vuelca,get par(){return par},get flota(){return flota},
  tick(dt){
   if((mira-=dt)<0){mira=.15;par=flota=null;let dp=2.9,df=2.1
    for(const o of M.gentio.vivos){
     if(o.f===OFICIOS.salpica&&o.q.jefe){const r=M.gentio.G.mates(o)[0];if(!r)continue;const x=(o.p.x+r.p.x)/2,z=(o.p.z+r.p.z)/2,d=hypot(x-K.p.x,z-K.p.z);if(d<dp){dp=d;par={dos:[o,r],x,z}}}
     else if(o.f===OFICIOS.flotando&&!(o.s.v>=0)&&!(o.s.harta>0)){const d=hypot(o.p.x-K.p.x,o.p.z-K.p.z);if(d<df){df=d;flota=o}}}
    sitioG.x=par?par.x:0;sitioG.z=par?par.z:-999;sitioV.x=flota?flota.p.x:0;sitioV.z=flota?flota.p.z:-999}
   // Si te quedas mirando, empiezan ellos.
   if(par&&cabe()&&M.mar.hondo(K.p.x,K.p.z)>-1.4&&K.empezada){if((ronda+=dt)>2.4&&K.t-pique>45){const L=par.dos,a=L[Math.random()*2|0];if(a.s.k<0){pique=K.t;L.find(o=>o.q.jefe).e.t=3;salpicar(a,{p:K.p,moja(){if(!cabe())return;K.mojar(.7);M.golpe(.04);M.sonar('chof',{fuerza:.7});enPantalla(M,8);M.gesto('yo','susto',1);M.luego(.5,()=>di(a,M.gentio.G,'reto',3))}},.45)}}}else ronda=0},
  limpiar(){par=flota=null;ronda=0;pique=-99}
 }
}
