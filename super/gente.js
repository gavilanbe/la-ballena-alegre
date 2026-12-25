// Quien anda por el súper: Montse en la charcutería, Pili que repone, la abuela que compara latas,
// un niño que pide helado, su madre que ya sabe cómo acaba eso, el que llena la bolsa al salir de caja y la de
// la camiseta roja de la foto de 2005, que lleva veinte años decidiendo qué pan se lleva.
import * as T from 'three'
import {crearExtra} from '../extras.js'
import {PORTES} from '../porte.js'
import {contact} from '../mundo.js'
import {BASCULA,CARROS,CESTAS,TORRE,color,junta} from './sitio.js'
import {PI,sin,cos,abs,min,max,hypot,atan2,exp,sat,suave,lim,hacia,elige,entre,random,V} from './comun.js'
const giro=a=>atan2(sin(a),cos(a))
const TZ={dorada:0xf0a06f,morena:0xcf8252,clara:0xf6b288},adulta=(o={})=>({pierna:1.14,tronco:1.08,brazo:1.12,cabeza:.84,ancho:1.02,...o})
const FICHAS={
 montse:{alto:1.62,barriga:.014,medidas:adulta({ancho:1.05,grueso:1.08}),piel:TZ.dorada,ojos:0x4a2716,edad:.35,pelo:{estilo:'monyo',color:0x7c4a2a},goma:[0xfffdf6,0xd8342a],cabeza:{tipo:'visera',colores:[0xfffdf6,0xd8342a]},arriba:{tipo:'blusa',colores:[0xfffdf6,0xe9f1f2]},abajo:{tipo:'largo',colores:[0xf2f4f2,0xffffff]},pies:{tipo:'bambas',colores:[0xfffdf6,0xc9d0d2]},mas:[{tipo:'delantal',colores:[0xfffdf6,0xd8342a]}],cara:{pestana:1.0,ceja:.95,cejaArco:1.2,labio:1.25,boca:1.05},forma:{nariz:.16,narizZ:.006,moflete:.011,mandibula:.02,papada:.005,ojoGiro:.05},porte:{...PORTES[6]}},
 pili:{alto:1.60,medidas:adulta({ancho:1.0,cabeza:.86}),piel:TZ.morena,ojos:0x7a4520,pelo:{estilo:'coleta',color:0x211a20},goma:[0xffd35a,0x108977],cabeza:{tipo:'gorra',colores:[0x1f7d5a,0xfffdf3]},arriba:{tipo:'camiseta',colores:[0xfffdf3,0x1f7d5a]},abajo:{tipo:'largo',colores:[0x33506b,0xfff3d9]},pies:{tipo:'bambas',colores:[0xe9645d,0xfffdf3]},mas:[{tipo:'delantal',colores:[0x1f7d5a,0xffd35a]}],cara:{pestana:1.1,ceja:1.05,labio:1.1},forma:{nariz:.05,narizZ:.004,moflete:.004,ojoEsc:.02,mandibula:-.03},porte:{...PORTES[10]}},
 lola:{alto:1.63,medidas:adulta({ancho:.98,cabeza:.86}),piel:TZ.dorada,ojos:0x4d6b3a,pelo:{estilo:'coleta',color:0xb98246},goma:[0xfffdf6,0xc8292a],arriba:{tipo:'tirantes',colores:[0xc8292a,0xe9645d]},abajo:{tipo:'corto',colores:[0xfaf6ec,0xe4ddca]},pies:{tipo:'chanclas',colores:[0x23292d,0xc8292a]},cara:{pestana:1.1,ceja:.95,labio:1.1},forma:{nariz:.04,narizZ:.002,moflete:.003,mandibula:-.02},porte:{...PORTES[2]}},
 quim:{nino:true,alto:1.08,medidas:{pierna:.86,tronco:.94,brazo:.92,cabeza:1.05,ancho:.97},piel:TZ.clara,ojos:0x2f7391,pecas:.8,pelo:{estilo:'revuelto',color:0x4a2d22},arriba:{tipo:'camiseta',colores:[0x2d62b5,0xfffdf3],dibujo:9},abajo:{tipo:'corto',colores:[0xe9504a,0xfffdf3]},pies:{tipo:'chanclas',colores:[0xffd35a,0x2d62b5]},cara:{alto:1.06,boca:1.05,labio:.85,mella:1},forma:{orejas:.42,moflete:.012,nariz:-.16,narizZ:-.003,barbilla:-.007,ojoEsc:.07},porte:{...PORTES[0]}}
}
// Lo que se les escapa cuando pasas por al lado.
const DICEN={
 montse:['Bon dia. ¿Pan de hoy?','La coca, que está recién hecha.','Tú pide número, que esto vuela.','Hoy la barra ha salido de cine.'],
 pili:['Cuidado con el carro, que muerde.','Repongo yo, descolocáis todos.','Si no lo ves, es que lo tengo yo.','Quién me ha movido los guisantes…'],
 abuela:['Este tiene más tomate, seguro.','Dos céntimos. ¡Dos céntimos!','En casa las hacía yo, y mejores.','Sin gafas esto es un jeroglífico.'],
 quim:['¿Me compras uno? ¿Uno solo?','El de la chapa, el de la chapa.','Se me ha pegado la lengua.','Yo con un flash me conformo.'],
 madre:['Uno, y luego no me pides nada.','Quim, los codos fuera del hielo.','Que cierres la tapa, criatura.','¿El azul? El azul mancha.'],
 lola:['Ponme… no, espera. No, sí. Espera.','Voy yo, ¿no? ¿O va usted?','La coca me está mirando.','Media de payés. O entera. Entera.'],
 leo:['Bolsas nunca doy con el lado.','Cuatro cosas y cuarenta euros…','Los huevos arriba, siempre arriba.','A la playa y se acabó.']
}
export function crearGente(grupo,suelo){
 const L=[],q={};let habla=2,reloj=0
 const lata=(c,b)=>{const m=new T.Mesh(junta([color(new T.CylinderGeometry(.038,.038,.106,18,1,true),c,.8),color(new T.CylinderGeometry(.0385,.0385,.05,18,1,true),b,.4),...[-1,1].map(s=>color(new T.CylinderGeometry(.038,.038,.004,18).translate(0,s*.053,0),'#cfd4d6',.9))]),new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12}));m.name='Lata en la mano';return m}
 const nuevo=(k,quien,x,z,ry,o={})=>{const a=typeof quien==='number'?crearExtra(quien):crearExtra(60+L.length*3,FICHAS[quien]);a.root.position.set(x,suelo+(o.y||0),z);a.root.rotation.y=ry;grupo.add(a.root);const p={k,a,x,z,ry,x0:x,z0:z,ry0:ry,y:o.y||0,ruta:[],v:0,mira:null,encargo:null,accion:'',t:entre(0,9),dicho:0,p:V(),eyes:a.altura*.90,i:L.length+2,...o};q[k]=p;L.push(p);return p}
 nuevo('montse','montse',-4.86,-5.50,0,{y:.27})
 const pili=nuevo('pili','pili',1.92,.12,PI+.15),abuela=nuevo('abuela',16,1.02,-2.42,PI-.1)
 nuevo('quim','quim',2.86,3.10,PI,{});nuevo('madre',20,3.42,3.34,PI+.55);nuevo('leo',12,9.42,.60,PI+.15);nuevo('lola','lola',-8.75,-3.95,PI-.12)
 // Aquí dentro no llega el sol: en vez de sombra echada, a cada uno la suya de contacto, y a los trastos del suelo también.
 for(const p of L)p.a.root.traverse(o=>{o.castShadow=false})
 const disco=contact(grupo,1),PISAN=[[TORRE.x,TORRE.z,1.12,1.34],[BASCULA.x,BASCULA.z,.98,1.02],[CESTAS.x,CESTAS.z,.78,.98],[CARROS.x,CARROS.z,.92,2.5]],pisa=new T.InstancedMesh(disco.geometry,disco.material,L.length+PISAN.length),mp=new T.Matrix4(),qp=new T.Quaternion(),kp=V(),ep=new T.Euler(-PI/2,0,0,'YXZ');disco.removeFromParent();pisa.name='Contacto · súper';pisa.frustumCulled=false;disco.material.opacity=.62;grupo.add(pisa)
 PISAN.forEach(([x,z,w,h],i)=>pisa.setMatrixAt(L.length+i,mp.compose(kp.set(x,suelo+.006,z),qp.setFromEuler(ep),V(w/1.2,h,1))))
 const pinta=(p,i)=>{const e=p.k==='quim'?.42:.54,s=p.a.root.visible?e*(1-.5*min(1,(p.salta||0)*8)):0;pisa.setMatrixAt(i,mp.compose(kp.set(p.x,suelo+.006,p.z),qp.setFromEuler(ep),V(s,s,1)))}
 const v1=V(),v2=V(),latas=[lata('#d8342a','#f4ecd8'),lata('#2f8a3c','#fbcb1f'),lata('#d8342a','#f4ecd8')]
 for(const [i,s] of [[0,0],[1,1]]){abuela.a.manos[s].add(latas[i]);latas[i].position.set(s?.012:-.012,-.085,.048);latas[i].rotation.set(.1,0,s?.25:-.25)}
 {const n=new T.Mesh(junta([color(new T.BoxGeometry(.044,.058,.001),'#fffdf4',.3),color(new T.BoxGeometry(.044,.011,.0016).translate(0,.0235,0),'#d8261b',.3),color(new T.BoxGeometry(.022,.020,.0016).translate(0,-.004,0),'#23272d',.3)]),latas[0].material);n.name='Numerito de otra';q.lola.a.manos[0].add(n);n.position.set(-.004,-.100,.040);n.rotation.set(.35,.1,.08)}
 pili.a.manos[0].add(latas[2]);latas[2].position.set(-.010,-.085,.046);latas[2].visible=false
 // Cada uno a lo suyo. `m` es el estado que se le pasa a extras.js.
 const HACE={
  // Pesa una lata en cada mano, se las acerca, no se decide.
  abuela(p,m,t){const u=(t*.32)%4,a=suave(u<.25?u*4:u<1.5?1:u<1.75?(1.75-u)*4:0),b=suave(u<2?0:u<2.25?(u-2)*4:u<3.4?1:(3.65-u)*4);m.encargo={inclina:.05,vuelve:.16*(a-b),mano:s=>{const k=s<0?a:b;return {k:1,x:s*(.17-.05*k),y:.92+.20*k,z:.20+.07*k,rx:-PI/2-.35,ry:-s*.35,rz:s*(.5-.3*k),fuerza:1,forma:'vaso'}}};m.lookYaw=.28*(b-a);m.lookPitch=.34-.10*(a+b)},
  // De puntillas, con las manos en el borde, y de vez en cuando un salto.
  quim(p,m,t){const s0=sin(t*.9)>.55?abs(sin(t*7)):0;m.encargo={inclina:.16,pies:[{punta:.55,z:.02,x:.09},{punta:.55,z:-.02,x:.09}],salto:.03+.05*s0,mano:s=>({k:1,x:s*.15,y:.90/1,z:.24,rx:-PI/2,ry:0,rz:-s*.1,fuerza:1,forma:'borde'})};m.lookPitch=.35+.1*sin(t*.7);m.lookYaw=.5*sin(t*.53)},
  madre(p,m,t){m.lookYaw=m.ve?m.lookYaw:.75+.1*sin(t*.4);m.lookPitch=.28},
  // El número en una mano, la otra que señala y se arrepiente; y el peso, de un pie al otro.
  lola(p,m,t){const u=(t*.21)%3,s=suave(sat((u-.3)/.3))*(1-suave(sat((u-1.0)/.3))),q=suave(sat((u-1.7)/.3))*(1-suave(sat((u-2.5)/.3)));m.encargo={inclina:.07+.05*s,giro:.10*(s-q),lado:.02*sin(t*.7),ladea:.03*sin(t*.7),mano:l=>l<0?{k:1,x:-.13,y:1.0+.10*q,z:.24,rx:-1.25,ry:.2,rz:.25,fuerza:.7,forma:'pinza'}:{k:max(s,.35),x:.16+.10*s,y:.92+.24*s,z:.22+.22*s,rx:-PI/2+.15*s,ry:0,rz:-.2,fuerza:.7,forma:s>.4?'indice':'tranquila'}};if(!m.ve){m.lookYaw=.55*s-.45*q;m.lookPitch=.12+.18*q}},
  leo(p,m,t){const u=(t*.45)%2,k=suave(sin(u*PI)*.5+.5);m.encargo={inclina:.10+.10*k,mano:s=>s<0?{k:1,x:-.16+.20*k,y:1.02-.12*k,z:.34+.05*k,rx:-PI/2+.2*k,ry:0,rz:.2,fuerza:.8,forma:'vaso'}:{k:1,x:.17,y:.98,z:.36,rx:-PI/2,ry:0,rz:-.3,fuerza:.8,forma:'borde'}};m.lookPitch=.42;m.lookYaw=.15*sin(t*.6)},
  // Se agacha a la caja, saca una lata y la sube a su balda.
  pili(p,m,t){if(p.ruta.length||p.encargo)return;const u=(t*.17)%1,a=u<.16?suave(u/.16):u<.34?1:u<.46?suave((.46-u)/.12):0,sube=suave((u-.40)/.16)*(1-suave((u-.74)/.14));latas[2].visible=u>.28&&u<.72;m.encargo={agacha:.85*a,inclina:.42*a+.06*sube,mano:s=>s<0?{k:max(a,sube),x:-.10,y:mez(.92,.40,a)+.22*sube,z:.30+.10*sube,rx:-PI/2+.5*a,ry:0,rz:.15,fuerza:1,forma:'vaso'}:{k:a*.8,x:.16,y:.56,z:.26,rx:-1,ry:0,rz:0,fuerza:.6,forma:'abierta'}};m.lookPitch=.45*a+.05;m.lookYaw=0},
  montse(p,m,t){if(p.encargo)return;const u=t*.9;m.encargo={inclina:.10,giro:.06*sin(u),mano:s=>s<0?{k:.9,x:-.16+.10*sin(u*2.1),y:.98,z:.33+.03*cos(u*2.1),rx:-PI/2,ry:0,rz:.1,fuerza:.8,forma:'abierta'}:{k:.7,x:.20,y:.97,z:.30,rx:-PI/2,ry:0,rz:-.2,fuerza:.7,forma:'borde'}};m.lookPitch=m.ve?0:.3}
 }
 const mez=(a,b,u)=>a+(b-a)*u
 // Andar por su cuenta: tramos rectos, sin prisa, y al llegar mira a donde tenga que mirar.
 function anda(p,dt){
  if(!p.ruta.length){p.v=hacia(p.v,0,9,dt);p.ry+=giro((p.rumbo??p.ry0)-p.ry)*(1-exp(-6*dt));return}
  const [x,z]=p.ruta[0],dx=x-p.x,dz=z-p.z,l=hypot(dx,dz);p.v=hacia(p.v,p.prisa||1.15,5,dt);const paso=min(l,p.v*dt),a=atan2(dx,dz);p.ry+=giro(a-p.ry)*(1-exp(-8*dt))
  if(abs(giro(a-p.ry))<1.1&&l>.001){p.x+=dx/l*paso;p.z+=dz/l*paso}if(l<.06){p.ruta.shift();if(!p.ruta.length){p.llega?.();p.llega=null}}
 }
 function actualizar(t,dt,{px,pz,lejos,cam,dice,ojos}){
  // Los de lejos ni se mueven ni se dibujan.
  reloj+=dt
  for(const p of L){
   const r=p.a.root;r.visible=!lejos&&!p.oculta;if(!r.visible)continue
   p.t+=dt;anda(p,dt);r.position.set(p.x,suelo+p.y,p.z);r.rotation.y=p.ry
   const l=hypot(px-p.x,pz-p.z),rum=giro(atan2(px-p.x,pz-p.z)-p.ry),ve=l<2.4&&l>.05&&abs(rum)<1.6,ritmo=t*.31+p.i*1.9
   const m={detalle:l<5?1:0,speed:p.v>.05?p.v:0,action:p.accion||(p.hablando>0?'talk':'idle'),ve,lookYaw:ve?lim(rum,-.8,.8):.42*sin(ritmo),lookPitch:ve?0:.12+.12*sin(ritmo*1.7)}
   p.hablando=max(0,(p.hablando||0)-dt)
   if(!p.ruta.length&&!p.libre)HACE[p.k]?.(p,m,p.t)
   if(p.encargo)m.encargo=typeof p.encargo==='function'?p.encargo(p):p.encargo
   if(p.mira){v1.copy(p.mira);const d=hypot(v1.x-p.x,v1.z-p.z);m.lookYaw=lim(giro(atan2(v1.x-p.x,v1.z-p.z)-p.ry),-1.2,1.2);m.lookPitch=lim(-atan2(v1.y-(suelo+p.y+p.eyes),d),-.5,.6)}
   if(p.k==='pili'&&(p.ruta.length||p.libre))latas[2].visible=!!p.lata
   p.a.update(t,dt,m);p.salta=m.encargo?.salto||0;r.localToWorld(p.p.set(0,0,0))
   // Cuando pasas a su lado sueltan algo; ni siempre ni dos a la vez.
   if(dice&&ve&&l<1.9&&reloj>habla&&reloj>p.dicho&&!p.callado&&!yo.calla){habla=reloj+7;p.dicho=reloj+34;p.hablando=2.2;di(p,elige(DICEN[p.k]),dice)}
  }
  pisa.visible=!lejos;if(!lejos){L.forEach(pinta);pisa.instanceMatrix.needsUpdate=true}
 }
 function di(p,s,dice){p.hablando=max(p.hablando||0,1.2+s.length*.045);dice(p,s,{voz:p.k==='quim'?'nino':p.k==='leo'?'grave':undefined})}
 // En vertical, con un puesto abierto, sus frases caerían encima de los precios: se las guardan.
 const yo={...q,lista:L,actualizar,di,calla:false};return yo
}
