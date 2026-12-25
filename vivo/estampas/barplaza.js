// La terraza del bar de la plaza: el padre que da cabezadas, la madre que se abanica y no ha visto nada, y los dos críos
// que lo están acribillando con bolitas de papel por la pajita. A quien se acerque también le puede caer alguna.
import * as T from 'three'
import {OFICIOS} from '../gente/oficios.js'
import {cabezada} from '../gente/oficios/sentados.js'
import {tenedor} from '../gente/ajuar.js'
import {geometriaAccesorio} from '../../bici.js'
import {sillas,enBar,rumboBar,ACERA} from '../../barplaza-planta.js'
import {obra,CRISTAL} from '../../barplaza-obra.js'
import {vidrio,VASO} from '../../barplaza.js'
const {sin,PI,max,min,abs,random,atan2,hypot}=Math,va=(v,m,k,dt)=>v+(m-v)*(1-Math.exp(-k*dt))
const cosa=(nombre,dibuja)=>{const m=new T.Mesh(geometriaAccesorio('bar '+nombre,dibuja),tenedor().material);m.name=nombre;return m}
const pajita=i=>cosa('Pajita '+i,({sumar})=>{for(let k=0;k<6;k++)sumar(new T.CylinderGeometry(.0050,.0050,.030,8).rotateX(PI/2),k%2?'#fffaf0':i?'#2f8fc4':'#e5503c',0,0,.015+k*.029)})
const bolita=()=>cosa('Bolita de papel',({sumar})=>sumar(new T.IcosahedronGeometry(.0135,1),'#fffdf5'))
// Lo que han pedido: dos horchatas sin pajita (están en uso), un café con hielo, unas bravas que nadie se atreve a
// acabar y la munición, en dos montones. El vidrio de los vasos va aparte, en transparente.
const VASOS=[[-.07,-.25],[.0,.27],[-.240,-.008]]
const mesaPuesta=()=>{const m=cosa('La mesa de la familia',({sumar})=>{
 const torno=(p,n=18)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n),disco=(r,n=18)=>new T.CircleGeometry(r,n).rotateX(-PI/2)
 for(const [i,h,c,t] of [[0,.066,'#eadcbb','#fbf4e2'],[1,.042,'#eadcbb','#fbf4e2'],[2,.046,'#43210f','#7a4c2c']]){const [x,z]=VASOS[i],r=.0252+.0059*(h-.0135)/.0863;sumar(torno([[0,.0115],[.0245,.0115],[r,h]]),c,x,0,z);sumar(disco(r),t,x,h,z)}
 for(const [a,b,g] of [[-.251,-.001,.4],[-.230,-.017,1.1]])sumar(new T.BoxGeometry(.019,.019,.019).rotateY(g).rotateX(.3),'#eef7f8',a,.050,b)
 sumar(torno([[0,.002],[.052,.002],[.066,.026],[.071,.031],[.066,.032],[.052,.010],[0,.009]],22),'#a4552f',.225,0,-.075);sumar(disco(.050,20),'#d9552b',.225,.0125,-.075)
 for(const [a,b,g] of [[.212,-.066,.5],[.244,-.090,1.3]])sumar(new T.BoxGeometry(.026,.022,.024).rotateY(g).rotateZ(.2),'#e2a63f',a,.022,b);sumar(new T.SphereGeometry(.013,8,6).scale(1.2,.5,1),'#f4ecd2',.212,.034,-.066);sumar(new T.CylinderGeometry(.0011,.0011,.07,5).rotateZ(-.45),'#e9d3a0',.226,.056,-.064)
 for(const [x,z] of [[.075,-.285],[-.125,.300]]){for(const [a,b,y] of [[0,0,0],[.022,.006,0],[.008,.022,0],[.012,.009,.016]])sumar(new T.IcosahedronGeometry(.0112,1),'#fffdf5',x+a,.010+y,z+b);sumar(new T.BoxGeometry(.075,.002,.060).rotateY(.4+x*6),'#fbfaf3',x-.05,.004,z+.01)}})
 const o=obra().de(CRISTAL);for(const [x,z] of VASOS)o.torno('#e6f3f3',x,0,z,VASO,22);const v=o.unir('Vasos de la familia',vidrio,{recibe:false,niveles:false});v.renderOrder=6;m.add(v);return m}
const de=(o,G,f)=>G.mates(o).find(f),punta=new T.Vector3(),donde=new T.Vector3()
// El padre duerme como en su parcela, pero aquí las moscas llevan muy mala idea.
const padreBar={...cabezada,
 hace(c,t,dt,J,o){cabezada.hace(c,t,dt,J,o);const k=o.tic||0;c.tuerce+=.9*k*sin(t*31);c.hz+=.12*k*sin(t*26);c.ceja+=.6*k;c.aprieta=(c.aprieta||0)+.5*k},
 tick(o,dt,G){cabezada.tick(o,dt,G);o.tic=max(0,(o.tic||0)-1.7*dt)},replica:()=>'¿Eh? No dormía.'}
const acribilla={silueta:'silla',adelanta:.12,ojos:.90,mancha:[.9,1,.10],lejos:4.6,manoLibre:1,
 prepara(o,G){Object.assign(o.pose,{silla:o.q.silla,manosFuera:true,sereno:true});o.cana=G.cuelga(o,pajita(o.q.jefe?0:1),'cabeza',0,-.122,.232);o.apunta=o.carga=o.finge=o.rie=0
  if(o.q.jefe){G.cuelga(o,mesaPuesta(),'mundo',.10,.732,.77);const bola=G.cuelga(o,bolita(),'mundo');bola.visible=false;o.e={t:2,fase:'espera',quien:0,dianas:0,bola,a:new T.Vector3(),b:new T.Vector3(),u:0,broma:6,yo:false}}},
 hace(c,t,dt,J,o){
  const d=o.finge,r=o.rie;c.cabeza(-1,1-d,[.028,-.185,.345],[-.72,.30,-.30],[-.25,-.30,-.90],[.8,-1,.1],{agarre:.80});c.frente(1,1,.115,.02,.13,[-.10,-.30,.95],[0,-1,-.1],[1,-.25,-.5],{agarre:.18});if(d>.01)c.frente(-1,d,.115,.02,.13,[-.10,-.30,.95],[0,-1,-.1],[1,-.25,-.5],{agarre:.18})
  c.hincha+=1.15*o.carga;c.cierra+=.28*o.apunta*(1-o.carga);c.tx+=.10*o.apunta-.05*o.carga;c.contenta+=.35+.5*r+.2*d;c.risa=max(c.risa||0,.95*r);c.salto+=.006*r*abs(sin(t*17+(o.q.jefe?0:2)));c.ceja+=.7*d;c.hx-=.16*d},
 tick(o,dt,G){
  const jefe=o.q.jefe?o:de(o,G,q=>q.q.jefe),e=jefe?.e,papa=de(o,G,q=>q.f===padreBar);if(!e||!papa)return
  const mio=(e.quien?1:0)===(o.q.jefe?0:1),f=e.fase;o.apunta=va(o.apunta,mio&&f==='apunta'?1:0,8,dt);o.carga=va(o.carga,mio&&f==='apunta'&&e.t<.34?1:0,14,dt);o.finge=va(o.finge,f==='finge'?1:0,9,dt);o.rie=va(o.rie,f==='cae'||f==='finge'&&e.t<.7?1:0,7,dt);o.cana.visible=o.finge<.4
  // De reojo al cielo, como quien no ha sido.
  o.vista=f==='finge'?[(o.q.jefe?.9:-.9)*(1-.5*sin(o.t)),-.45]:[G.lim(G.vuelta(atan2(papa.p.x-o.p.x,papa.p.z-o.p.z)-o.actor.root.rotation.y),-1.2,1.2),-.05]
  if(o!==jefe)return
  const otro=de(o,G,q=>q!==o&&q.f===acribilla),K=G.K,suelta=()=>{e.fase='espera';e.t=1.1+1.8*random()};e.t-=dt;e.broma-=dt
  if(papa.u>=.765&&(f==='espera'||f==='apunta')){e.fase='finge';e.t=3.1;e.dianas=0;e.dicho=0;return}
  if(f==='espera'){if(e.t<0){e.quien=1-e.quien;e.fase='apunta';e.t=.95;const q=e.quien?otro:o;e.yo=e.broma<0&&q&&!K.activo&&K.empezada&&hypot(K.p.x-q.p.x,K.p.z-q.p.z)<3.4&&random()<.55}}
  else if(f==='apunta'){const q=e.quien?otro:o;if(!q){suelta();return}if(e.yo)q.vista=[G.lim(G.vuelta(atan2(K.p.x-q.p.x,K.p.z-q.p.z)-q.actor.root.rotation.y),-1.3,1.3),-.08]
   if(e.t<0){q.cana.localToWorld(e.a.set(0,0,.18));if(e.yo){K.player.head.getWorldPosition(e.b);e.b.y+=.05}else{papa.actor.cabeza.getWorldPosition(e.b);const g=papa.actor.root.rotation.y;e.b.x+=.20*sin(g);e.b.z+=.20*Math.cos(g);e.b.y+=.06}
    e.u=0;e.fase='vuela';e.bola.visible=o.seve;G.suena(q,'bar:sopla',{hasta:8,fuerza:.35,tono:1.9})}}
  else if(f==='vuela'){e.u=min(1,e.u+dt/.24);e.bola.position.lerpVectors(e.a,e.b,e.u);e.bola.position.y+=.10*sin(PI*e.u);if(e.u>=1){e.fase='cae';e.t=1.05;e.va=.7;if(e.yo){e.broma=26+20*random();G.suena(o,'bar:fichita',{hasta:9,tono:1.5,fuerza:.5});G.dice(e.quien&&otro?otro:o,['¡Perdón! ¡Era para mi padre!','¡Uy! ¡Se ha desviado sola!'][random()*2|0],{dur:1.9})}else{e.dianas++;papa.tic=1;G.suena(papa,'bar:fichita',{hasta:9,tono:1.3,fuerza:.45})}}}
  else if(f==='cae'){e.va-=6*dt;e.bola.position.y+=e.va*dt;e.bola.position.x+=.25*dt*sin(o.n+e.dianas*2);if(e.t<.55)e.bola.visible=false;if(e.t<0){if(!e.yo&&e.dianas>=2+(o.n%2)){papa.u=.768;G.suena(papa,'bufido',{hasta:7,fuerza:.4,tono:.7});e.fase='finge';e.t=3.4;e.dianas=0;e.dicho=0}else suelta()}}
  else if(f==='finge'){
   if(papa.d<8&&!K.activo){if(e.dicho===0&&e.t<2.7){e.dicho=1;G.dice(papa,['¿Quién ha sido?','¿Eh? ¿Qué? ¿Quién?','Estas moscas…'][random()*3|0],{dur:1.5})}
    if(e.dicho===1&&e.t<1.3){e.dicho=2;const mama=de(o,G,q=>q.q.oficio==='abanica');if(random()<.4&&mama)G.dice(mama,'Yo no he visto nada.',{dur:1.7});else G.dice(random()<.5&&otro?otro:o,['¡Ha sido una mosca!','Yo estaba mirando el tocón.','Ha sido el viento, papá.'][random()*3|0],{dur:1.7})}}
   if(e.t<0){papa.u=0;e.fase='espera';e.t=3.5+3*random()}}},
 alSaludar(o,G){G.suena(o,'risita',{hasta:6})},replica:(o)=>['¡Chsss! ¡Que se despierta!','¿Quieres tirar tú? ¡No, que me toca!','¡Tres seguidas en la frente!'][o.saludos%3]}
Object.assign(OFICIOS,{acribilla,padreBar})
export default {
 id:'barplaza',lugar:'calle',
 sitios:()=>[[3,'acribilla','carla',{jefe:true}],[6,'acribilla','nico'],[5,'padreBar','manolo'],[4,'abanica','pepi']].map(([i,oficio,quien,mas])=>{const [u,v,r]=sillas[i],[x,z]=enBar(u,v);return {x,z,y:ACERA,a:rumboBar(r),oficio,quien,grupo:'terrazaBar',silla:.416,tabla:.732,hora:['dia','tarde'],permite:(M,K)=>K.partida?.barPlaza?.a===1,...mas}})}
