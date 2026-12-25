// La gente del autoservicio: Puri sirviendo, Manel en los fogones, Montse en la caja, quien va
// delante y detrás en el raíl y los que ya están comiendo. Todo en metros del local.
import * as T from 'three'
import {crearExtra} from '../extras.js'
import {figurante} from '../vivo/gente/figurantes.js'
import {PUESTOS} from '../porte.js'
import {rica,obrador,torno,azar,lim,suave,mez,hacia,TELA} from './formas.js'
import {mundo,alcanza} from './mando.js'
import {SUELO,RAIL,SILLAS,MESA_Y,CAJA,PLATOS,self} from './medidas.js'
import {suelta,cubiertoL} from './comida.js'
import {cuerpoBandeja} from './bandeja.js'
const {min,max,abs,sin,cos,PI,hypot,exp,atan2,random}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),vuelta=a=>atan2(sin(a),cos(a)),w=V()
const PIEL={clara:0xf3aa80,dorada:0xf0a06f,morena:0xcf8252},BL=0xfffaf0,AZ=0x2c5aa0,CUADROS=0x6f7d8c
const cuerpoDe=(o={})=>({pierna:1.14,tronco:1.09,brazo:1.13,cabeza:.83,ancho:1.10,grueso:1.06,...o})
// El humor de quien atiende: contento, y sin ceños ni muecas que caigan a mitad de una frase amable.
const HUMOR=(animo,micro)=>({...PUESTOS.servir,animo,micro})
const FICHAS={
 puri:{alto:1.62,barriga:.040,medidas:cuerpoDe({ancho:1.16,grueso:1.18}),piel:PIEL.clara,ojos:0x4a2716,edad:.55,mayor:true,pelo:{estilo:'monyo',color:0x99928c},goma:[BL,AZ],arriba:{tipo:'camiseta',colores:[BL,AZ]},abajo:{tipo:'largo',colores:[CUADROS,BL]},pies:{tipo:'bambas',colores:[BL,BL]},mas:[{tipo:'delantal',colores:[BL,AZ]}],cara:{pestana:.9,ceja:.8,labio:1.15,alto:.96,comisura:.011,cejaGiro:-.007,cejaArco:1.25,cejaY:.004},forma:{nariz:.12,narizZ:.006,moflete:.022,papada:.010,mandibula:-.03,barbilla:-.004},porte:HUMOR({contenta:.6,ceja:.10,cierra:.08},['sonrie','ladea','cejas'])},
 manel:{alto:1.76,barriga:.046,medidas:cuerpoDe({ancho:1.18,grueso:1.16}),piel:PIEL.dorada,ojos:0x2f7391,edad:.4,mayor:true,pelo:{estilo:'raya',color:0x4a2d22},bigote:1,arriba:{tipo:'camiseta',colores:[BL,0xb9432b]},abajo:{tipo:'largo',colores:[CUADROS,BL]},pies:{tipo:'bambas',colores:[0x2b2b30,BL]},mas:[{tipo:'delantal',colores:[BL,0xb9432b]}],cara:{ceja:1.35,alto:.9,pestana:.2,comisura:.010,cejaGiro:-.005,cejaY:.004},forma:{nariz:.6,narizZ:.012,mandibula:.10,papada:.006,moflete:.008},porte:HUMOR({contenta:.55,ceja:.10},['media','cejas','sonrie','relame'])},
 montse:{alto:1.66,medidas:cuerpoDe({ancho:1.03,grueso:1.0}),piel:PIEL.dorada,ojos:0x4f7d46,edad:.3,pelo:{estilo:'coleta',color:0xb0512a},goma:[AZ,BL],gafas:'gafas',montura:0xb9432b,arriba:{tipo:'blusa',colores:[BL,AZ]},abajo:{tipo:'largo',colores:[0x273b4f,BL]},pies:{tipo:'bambas',colores:[0x3a3440,BL]},mas:[{tipo:'delantal',colores:[AZ,BL]}],cara:{pestana:1.15,ceja:.85,labio:1.25,alto:1.06,comisura:.012,cejaGiro:-.007,cejaArco:1.3,cejaY:.005},forma:{nariz:.05,narizZ:.004,mandibula:-.04,moflete:.006},porte:HUMOR({contenta:.6,ceja:.15},['sonrie','cejas','ladea'])}}
// El gorro de cocina: aro, y el globo con sus pliegues vencido hacia un lado.
const gorro=()=>{const o=obrador();o.pon(torno([[.106,0],[.112,.004],[.114,.070],[.110,.074]],30),'#f6f4ee',0,0,0,1,1,1.06,0,0,0,.05+TELA);o.pon(torno([[.108,.066],[.140,.094],[.156,.128],[.150,.162],[.118,.186],[.060,.194],[0,.190]],40),'#fffdf6',0,0,0,1,1,1.04,0,.05,-.07,.04+TELA,(x,y,z)=>.80+.20*abs(cos(atan2(x,z)*10))*(y<.17?1:.8));return o.geometria()}

export class Persona{
 constructor(raiz,nombre,i,ficha,{x=0,z=0,g=0,y=SUELO,voz=i}={}){
  const a=this.a=crearExtra(i,ficha);this.nombre=nombre;a.root.name=nombre;a.root.traverse(m=>{if(m.isMesh){m.castShadow=false;m.frustumCulled=m.frustumCulled}});raiz.add(a.root)
  Object.assign(this,{x,y,z,g,v:0,meta:null,mira:null,sentada:0,cara:{},pose:{inclina:0,giro:0,ladea:0,agacha:0,nuca:0},b:{p:V(),eyes:a.altura+.10,i:voz,orden:{accion:'idle'}},cerca:0,accion:'idle',siempre:false})
  this.manos=[0,1].map(()=>({p:V(),d:V(),w:V(),era:null,k:0,quiere:null,v:11,q:{rx:0,ry:0,rz:0},sale:{k:0,x:0,y:0,z:0,rx:0,ry:0,rz:0,forma:'libre',fuera:.8,alza:-.65}}))
  this.encargo={inclina:0,giro:0,ladea:0,agacha:0,nuca:0,cara:this.cara,mano:s=>{const m=this.manos[s<0?0:1];return m.k<.004?null:m.sale}}
  this.chica=1-lim((a.altura-1.1)/.5);this.estado={speed:0,walked:0,grounded:true,action:'idle',lookYaw:0,lookPitch:0,detalle:0,encargo:this.encargo,silla:0,sentado:0}
 }
 // Un punto del local visto desde sus pies: [a su izquierda, arriba, delante].
 enMi(x,y,z,o=[0,0,0]){const dx=x-this.x,dz=z-this.z;o[0]=dx*cos(this.g)-dz*sin(this.g);o[1]=y-this.y;o[2]=dx*sin(this.g)+dz*cos(this.g);return o}
 // Al revés: algo delante de ella, en metros del local.
 delante(l,y,f){return {x:this.x+cos(this.g)*l+sin(this.g)*f,y:this.y+y,z:this.z-sin(this.g)*l+cos(this.g)*f}}
 mano(i,q){this.manos[i].quiere=q}
 suelta(){this.manos[0].quiere=this.manos[1].quiere=null}
 dice(M,texto,o){M.dice(this.b,texto,o)}
 ve(x,z,g,v=1.05){this.meta={x,z,g,v}}
 get llega(){return !this.meta}
 pon(x,z,g){this.x=x;this.z=z;if(this.atras)this.atras=0;if(g!=null)this.g=g;this.meta=null;this.v=0}
 avanza(t,dt,lejos){
  const s=this.estado,x0=this.x,z0=this.z,tras=this.atras!=null;let quiereG=this.g;if(tras)this.x+=.12*this.atras
  if(this.meta){const m=this.meta,dx=m.x-this.x,dz=m.z-this.z,d=hypot(dx,dz);this.v=hacia(this.v,min(m.v,max(.12,d*3.2)),7,dt);const p=min(d,this.v*dt);if(d>.004){this.x+=dx/d*p;this.z+=dz/d*p}
   quiereG=d>.30&&!m.lado?atan2(dx,dz):m.g??this.g;if(d<.012&&abs(vuelta(quiereG-this.g))<.05){this.x=m.x;this.z=m.z;this.meta=null;this.v=0}}
  this.g+=lim(vuelta(quiereG-this.g),-1,1)*(1-exp(-8*dt))
  // Tras el mostrador se anda medio paso atrás y derecha: pasar no es asomarse.
  if(tras){this.atras=hacia(this.atras,this.meta?.lado&&abs(this.meta.z-this.z)>.13?1:0,10,dt);this.x-=.12*this.atras}
  const p=hypot(this.x-x0,this.z-z0);s.walked=p;s.speed=p/max(dt,.001);s.action=this.b.orden.accion==='talk'?'talk':this.accion   // el bocadillo mueve la boca
  if(this.mira){const m=typeof this.mira==='function'?this.mira():this.mira,[a,b,c]=this.enMi(m.x,m.y,m.z,o3);s.lookYaw=lim(atan2(a,max(.05,c)),-1.3,1.3);s.lookPitch=lim(atan2(this.a.altura+.08-b,hypot(a,c)),-.5,this.baja??.62)}else{s.lookYaw*=1-min(1,dt*4);s.lookPitch*=1-min(1,dt*4)}
  for(const m of this.manos){const q=typeof m.quiere==='function'?m.quiere():m.quiere;if(!q){m.era=null;m.k=max(0,m.k-dt*4);if(!m.k)continue}else{if(m.k<=0){const i=m===this.manos[0]?-1:1,d=this.delante(i*.22,.80,.12);m.p.set(d.x,d.y,d.z);m.w.set(0,0,0)}m.k=min(1,m.k+dt*5);const pegada=q.fija&&m.k>.97;alcanza(m,q,pegada,pegada?30:(q.v||m.v)*1.35,dt);const e=1-exp(-11*dt);for(const k of ['rx','ry','rz'])m.q[k]+=((q[k]||0)-m.q[k])*e;m.sale.forma=q.f||'pinza';m.sale.fuera=q.fuera??.8;m.sale.alza=q.alza??-.65}
   const [a,b,c]=this.enMi(m.p.x,m.p.y,m.p.z,o3),o=m.sale;o.k=suave(m.k);o.x=a;o.y=b;o.z=c;o.rx=m.q.rx;o.ry=m.q.ry;o.rz=m.q.rz}
  const E=this.encargo,e=1-exp(-9*dt);for(const k in this.pose)E[k]=(E[k]||0)+(this.pose[k]*(k==='inclina'&&tras?1-.85*this.atras:1)-(E[k]||0))*e
  s.silla=this.sentada>0?.46:0;s.sentado=this.sentada;s.detalle=lejos;const r=this.a.root;r.position.set(this.x,this.y,this.z);r.rotation.y=this.g;this.a.update(t+this.b.i*1.7,dt,s);mundo(this.x,this.y,this.z,this.b.p)}
}
const o3=[0,0,0]

// Una bandeja ya servida, en una sola pieza: para las mesas y para quien va en la cola.
export function bodegon(o,az,que=[2,4],{come=.6}={}){
 o.mete(cuerpoBandeja(3),null,new T.Matrix4());o.caja('#f6f3ea',0,.0066,0,.64,.0010,.36,.03);for(const [x,z,s] of [[-.05,.03,.11],[.10,-.05,.05]])o.caja(s>.1?'#2f5fa3':'#c8372c',x,.0074,z,s,.0004,s*.4,.03)
 const S=[[.19,.02],[-.09,-.02],[-.26,.10]];que.forEach((k,i)=>{if(k==null)return;const [x,z]=S[i],e=k===4||k===5||k===-5?.70:1;o.pon(torno([[.122,.017],[.118,.020],[.080,.006],[0,.006]],20),'#eeeadf',x,.006,z,e,1,e,0,0,0,.6,(a,b)=>b>.0165?.75:1)
  if(k<0)for(let j=0;j<5;j++){const a=az(6);o.bola(['#d8a04a','#c8562c'][j%2],x+.05*e*cos(a),.0135,z+.05*e*sin(a),.004+az(.006),.0016,.004+az(.004),.5,a,null,6,3)}
  else if(k===2||k===6){o.pon(new T.SphereGeometry(1,14,5,0,PI*2,0,PI/2),k===2?'#e8a421':'#e6b255',x+.01,.011,z,.080*come+.02,.030*come,.078*come+.02,0,0,0,.35,(a,b,c,q)=>{if(sin(a*31+c*17)*sin(c*29)>.55)q.set(k===2?'#c8361f':'#b5531c');return .9+.1*b});if(k===2)for(let j=0;j<2;j++)o.mete(suelta.gambaL(),null,new T.Matrix4().makeRotationY(j*2.4+az(1)).setPosition(x-.02+j*.04,.036*come,z+.01-j*.03))}
  else if(k===7)for(let j=0;j<4;j++)o.bola('#cf8430',x-.03+(j%2)*.05,.030,z-.02+(j/2|0)*.05,.017,.017,.028,.15,az(3),null,8,5)
  else if(k===4)o.mete(suelta.tajada(6,8,2),null,new T.Matrix4().compose(V(x,.030,z+.02),new T.Quaternion().setFromEuler(new T.Euler(-1.2,az(2),0,'YXZ')),V(1,1,1)))
  else if(k===5)o.pon(torno([[0,.040],[.024,.038],[.028,.033],[.040,.004]],14),'#f0c566',x,.012,z,1,1,1,0,0,0,.8,(a,b,c,q)=>{if(b>.032)q.set('#7b2f0a')})
  else for(let j=0;j<8;j++){const a=j*2.4,l=.05*Math.sqrt((j+.5)/8);o.bola(['#7dba3a','#5f9d33','#d9271c','#a6cf57'][j%4],x+l*cos(a),.024,z+l*sin(a),.024,.012,.020,.3,a,null,6,4)}})
 o.mete(cubiertoL('tenedor'),null,new T.Matrix4().makeRotationY(PI+.3).setPosition(-.27,.010,-.09));o.cil(['#a5351c','#ef8a1c','#7fb7d8'][az(3)|0],.05,.055,.155,.030,.085,.8,12);o.cil('#f4f8f8',.05,.099,.155,.0335,.004,.9,12);o.mete(suelta.barrita(10,9),null,new T.Matrix4().makeRotationY(1.2).setPosition(.27,.022,-.14))}

// Quién come dónde, según el día: silla, quién es, qué ha cogido y qué hace. Los libres son para quien juega.
const TURNOS=[
 [[4,'nadia',11,[2,4],'come'],[5,'lotte',12,[7,5],'come'],[8,'dieter',13,[6,4],'come'],[9,'helga',14,[0,4],'charla'],[14,'toni',15,[2,5],'come']],
 [[6,'mari',21,[2,4],'charla'],[7,'manolo',22,[7,5],'come'],[8,'carla',23,[6,5],'come'],[11,'awa',24,[0,4],'come'],[13,'kees',25,[2,4],'come']],
 [[4,'john',31,[6,5],'come'],[7,'rosa',32,[2,4],'come'],[8,'sami',33,[7,5],'come'],[9,'pepi',34,[0,5],'charla'],[15,'marc',35,[2,4],'come']]]
const DE_COLA=[[['dieter',41],['nico',42]],[['irene',43],['bruno',44]],[['manolo',45],['carla',46]]]

export function crearGente(raiz){
 const g={dentro:false,todos:[],comensales:[],clientes:[],tiempo:0,dia:0,reservadas:new Set(),
  // Todo el que está comiendo ahora mismo, también quien venía en la cola.
  get sentados(){return g.comensales.concat(g.clientes.filter(p=>p.fase==='come'))}},az=azar(515)
 let puri,manel,montse,mesas=null
 const gorra=new T.Mesh(gorro(),rica)
 function personal(){
  puri=g.puri=new Persona(raiz,'Puri',15,FICHAS.puri,{x:-2.36,z:-2.9,g:PI/2,voz:15});puri.atras=0;manel=g.manel=new Persona(raiz,'Manel',16,FICHAS.manel,{x:-3.78,z:4.15,g:-PI/2,voz:16});montse=g.montse=new Persona(raiz,'Montse',21,FICHAS.montse,{x:CAJA.x,z:CAJA.z,g:PI/2,y:SUELO+.07,voz:21})
  for(const p of [puri,manel]){const h=gorra.clone();h.name='Gorro de cocina';h.position.set(0,.262,-.018);h.rotation.x=-.10;p.a.cabeza.add(h);p.gorro=h}g.todos.push(puri,manel,montse)
  // De lejos la cara va pintada, y seria: a las dos que miran a la sala se les ve la suya desde la puerta, y contenta desde el principio.
  for(const p of [puri,montse]){p.oficio=true;Object.assign(p.cara,{contenta:1.2,arquea:.05,ceja:.3});for(let i=0;i<24;i++)p.a.update(i/30,1/30,{...p.estado,detalle:1,sereno:true})}}
 // Se monta la primera vez que alguien se acerca; después solo se cambia de gente.
 function monta(dia){
  if(!puri)personal();g.dia=dia;for(const p of [...g.comensales,...g.clientes]){p.a.cuerpo.retirar();p.a.sombra?.material.dispose();p.a.root.removeFromParent();p.bandeja?.removeFromParent();p.bandeja?.geometry.dispose()}mesas?.removeFromParent();mesas?.geometry.dispose()
  const o=obrador();g.comensales=TURNOS[dia%TURNOS.length].map(([s,id,semilla,que,hace],i)=>{const S=SILLAS[s],p=new Persona(raiz,'Comensal '+id,semilla,figurante(id,semilla,'playa'),{x:S.cx+S.l*.80,z:S.z,g:-S.l*PI/2,voz:semilla%7});Object.assign(p,{sentada:1,silla:s,que,hace,T:i*2.3,sitio:S});o.en(S.cx+S.l*.40,MESA_Y,S.z,-S.l*PI/2,o=>bodegon(o,az,que,{come:.45+.5*((i*.37)%1)}));return p})
  mesas=g.mesas=o.malla('Bandejas de los comensales',rica);raiz.add(mesas)
  g.clientes=DE_COLA[dia%DE_COLA.length].map(([id,semilla],i)=>{const p=new Persona(raiz,'Cliente '+id,semilla,figurante(id,semilla,'playa'),{x:-.52,z:-1.1-i*1.6,g:-PI/2,voz:semilla%7}),b=obrador();bodegon(b,az,i?[7,5]:[2,4]);p.bandeja=b.malla('Bandeja de '+id,rica);raiz.add(p.bandeja);Object.assign(p,{fase:'cola',espera:2+i,by:RAIL.y,bx:mez(-.52,-.605,p.chica),sentada:0});return p})
  const usadas=new Set(g.comensales.map(p=>p.silla)),huecos=[12,3,10,1].filter(s=>!usadas.has(s));g.clientes.forEach((p,i)=>{p.silla=huecos[i];p.sitio=SILLAS[huecos[i]];usadas.add(huecos[i])});g.reservadas=usadas;g.todos=[puri,manel,montse,...g.comensales,...g.clientes]}

 // ── Lo que hace cada uno por su cuenta ──
 const boca=(p,o)=>{p.a.cabeza.getWorldPosition(w);raiz.worldToLocal(w);return o.set(w.x+sin(p.g)*.115,w.y-.055,w.z+cos(p.g)*.115)}
 const tenedores=new T.InstancedMesh(cubiertoL('tenedor'),rica,9);tenedores.name='Tenedores';tenedores.frustumCulled=false;const m4=new T.Matrix4(),q4=new T.Quaternion(),a3=V(),b3=V(),uno=V(1,1,1),cero=new T.Matrix4().makeScale(0,0,0);let nt=0
 const tenedor=(p,q)=>{a3.set(q.x-p[0],q.y-p[1],q.z-p[2]).normalize();q4.setFromUnitVectors(b3.set(0,0,-1),a3);tenedores.setMatrixAt(nt++,m4.compose(b3.set(q.x-a3.x*.075,q.y-a3.y*.075,q.z-a3.z*.075),q4,uno))}
 // Brazos arriba con el «¡eeeeh!», y a dar palmas.
 const festeja=(p,dt)=>{const u=p.fiesta+=dt,i=p.b.i*1.7,A=p.a.altura,h=.46+.50*A,e=A/1.65,k=suave((u-.62)/.18),alza=suave(u/.16)*(1-k),bate=abs(sin(u*10.5+i));p.pose.ladea=.06*sin(u*7+i);p.pose.inclina=mez(-.04,.06,k);for(const s of [0,1]){const l=s?1:-1,q=(p['f'+s]||={f:'abierta',v:24,fuera:.7,alza:-.2}),a=p.delante(l*mez(.25+.14*alza*e,.028+.12*bate,k),mez(mez(h-.35,h+.40*e+.05*sin(u*15+i+l),alza),h-.24*e,k),mez(.10,.33*e,k));Object.assign(q,{x:a.x,y:a.y,z:a.z,rx:mez(-2.9,-2.0,k),rz:l*mez(-.25,.10,k)});p.mano(s,q)}}
 // Comer: pinchar, llevárselo a la boca, masticar mirando a quien se tenga enfrente. Cada cual a su ritmo.
 function come(p,t,dt,q){p.T+=dt;const S=p.sitio,l=S.l,z=S.z,ciclo=2.9+.31*(p.b.i%4),u=(p.T%ciclo)/ciclo,vez=p.T/ciclo|0,charla=p.hace==='charla'&&vez%3||vez%5===4,B=boca(p,p.B||=V()),pl=[S.cx+l*(.40+.02),MESA_Y+.055,z-l*(-.19)]
  if(p.atiende>0){p.atiende-=dt;if(p.fiesta!=null&&p.atiende>.25)festeja(p,dt);else{p.fiesta=null;p.suelta();p.pose.ladea=0}return}
  const sube=charla?0:suave((u-.24)/.16)*(1-suave((u-.52)/.16)),pincha=charla?0:max(0,sin(lim((u-.06)/.16)*PI)),x=mez(pl[0]+.03*l*sin(vez*2),B.x-l*.0,sube),y=mez(pl[1]+.055-.045*pincha,B.y,sube),zz=mez(pl[2]+.03*cos(vez*3),B.z,sube),d=(p.D||=V()).set(x,y,zz)
  p.mano(0,p.q0||={f:'pinza',v:14,fuera:.7,alza:-.7});const c=sin(p.g),s=cos(p.g),h=p.q0;h.x=x-c*(.13-.03*sube)-s*.03*(1-sube)-s*.05*sube;h.z=zz-s*(.13-.03*sube)+c*.05*(1-sube)+c*.06*sube;h.y=y+.045*(1-sube)-.035*sube;h.rx=-.9
  p.mano(1,p.q1||={x:S.cx+l*mez(.50,.625,p.chica),y:MESA_Y+.022,z:z+l*.20,f:'borde',rx:-.5})
  if(!charla)tenedor([h.x,h.y,h.z],d);p.pose.inclina=.10+.10*pincha+.05*sube+.17*p.chica*(1-sube);p.cara.contenta=u>.5&&u<.9?1.6:1;p.cara.ceja=.4;p.cara.arquea=.05
  p.accion=charla&&u<.8?'talk':'idle';const otro=g.comensales.find(o=>o!==p&&o.sitio.m===S.m),yo=q.yo,cerca=hypot(yo[0]-p.x,yo[1]-p.z)<2.1&&!q.sentada
  p.mira=cerca&&u>.45?{x:yo[0],y:1.25,z:yo[1]}:sube>.1||pincha>.1||!otro&&!charla?{x:pl[0],y:pl[1],z:pl[2]}:otro?{x:otro.x,y:1.12,z:otro.z}:{x:S.cx-l*3,y:1.3,z:z+sin(vez)*3}}
 // Quien va en la cola: tramo a tramo, sin echarse encima de nadie; paga y se va a su mesa.
 const PARADAS=[-4.4,-3.34,-1.62,.02,1.7,3.46,4.92]
 function cola(p,i,t,dt,q){const otro=g.clientes[i-1],b=p.bandeja
  if(p.fase==='cola'){
   p.by=RAIL.y;const topeOtro=otro&&otro.fase==='cola'?otro.z-1.02:9,yoDelante=q.z!=null&&q.z>p.z?q.z-1.05:9,urge=q.z!=null&&q.z<p.z&&p.z-q.z<1.45;p.espera-=dt*(urge?2.4:1)
   const meta=p.meta0??=PARADAS.find(z=>z>p.z+.2)??4.92;if(q.z==null&&!q.jugando&&meta>(i?-1.6:.1)){p.espera=max(p.espera,.6+i)}if(p.espera<=0){const m=min(meta,topeOtro,yoDelante);if(m>p.z+.02)p.ve(p.bx,m,-PI/2,urge?.95:.62),p.meta.lado=true;if(p.z>=meta-.03){p.espera=meta>4.8?(urge?1.1:2.2):(urge?.35:1.5+.5*(p.b.i%3));p.meta0=null;if(meta>4.8)p.fase='paga'}}
   p.x+=(p.bx-p.x)*min(1,dt*6);p.bz=hacia(p.bz??p.z,p.z,12,dt);b.position.set(RAIL.x,RAIL.y,p.bz);b.rotation.set(0,-PI/2,0)
   p.susto=max(0,(p.susto||0)-dt);p.mira=p.susto>0?{x:q.yo[0],y:1.3,z:q.yo[1]}:{x:-1.75,y:1.1,z:p.z+.5*sin(t*.5+p.b.i)};p.accion='idle'}
  else if(p.fase==='paga'){p.espera-=dt;p.mira={x:-2.3,y:1.45,z:4.92};if(p.espera<=0){p.fase='va';p.ruta=[[-.10,5.5],[0,7.2]];const S=p.sitio;p.ruta.push([0,S.z],[S.cx+S.l*1.28,S.z]);p.mira=null}}
  else if(p.fase==='va'){if(!p.meta&&p.ruta.length){const [x,z]=p.ruta.shift();p.ve(x,z,p.ruta.length?null:-p.sitio.l*PI/2,1.15)}else if(!p.meta){p.fase='sienta';p.u=0}
   // Con la bandeja llena no se atropella a nadie: quien se cruza contigo da un rodeo.
   if(p.meta&&!q.sentada){const dx=q.yo[0]-p.x,dz=q.yo[1]-p.z,d=hypot(dx,dz),ux=p.meta.x-p.x,uz=p.meta.z-p.z,u=hypot(ux,uz)||1,al=(dx*ux+dz*uz)/u,de=(dx*uz-dz*ux)/u;if(d<1.05&&al>-.2){const k=(1.05-d)*2.6*dt*(de>0?-1:1);p.x+=uz/u*k;p.z-=ux/u*k;if(d<.62){p.x-=dx/(d||1)*(.62-d);p.z-=dz/(d||1)*(.62-d)}p.meta.v=.55+.6*lim((d-.6)/.45);if(q.jugando&&!p.pide&&d<.9){p.pide=1;p.dice(q.M,q.M.elige(['¡Voy, voy!','¡Paso, que quema!','Perdona, guapa.']),{dur:1.3})}}else p.meta.v=1.15}
   p.by=hacia(p.by,mez(1.02,.76,p.chica),5,dt)}
  else if(p.fase==='sienta'){p.u=min(1,p.u+dt/.8);const S=p.sitio,k=suave(p.u);p.sentada=k;p.g=-S.l*PI/2;p.x=mez(S.cx+S.l*1.28,S.cx+S.l*.80,k);p.z=S.z;p.by=mez(mez(1.02,.76,p.chica),MESA_Y,k);if(p.u>=1){p.fase='come';p.T=p.b.i;p.que=[2,4];p.hace='come';b.position.set(S.cx+S.l*.40,MESA_Y,S.z);b.rotation.set(0,p.g,0);p.suelta()}}
  if(p.fase==='come'){come(p,t,dt,q);return}
  if(p.fase==='va'||p.fase==='sienta'){const d=p.delante(0,0,mez(mez(.39,.33,p.chica),.40,p.sentada));b.position.set(d.x,p.by+.004*sin(t*9)*min(1,p.v),d.z);b.rotation.set(0,p.g,0)}
  // Las dos manos en las esquinas de su lado. Quien apenas asoma por encima del raíl la agarra por el canto, con los codos abajo.
  const B=b.position,gb=b.rotation.y,corto=p.fase==='cola'?p.chica:0,f=mez(.13,.205,corto);p.pose.inclina=.06*corto;for(const s of [0,1]){const q=(p['h'+s]||={f:'borde',rx:-.35,v:24,fuera:.8}),l=(s?1:-1)*mez(.335,.19,corto);q.fuera=mez(.8,.25,corto);q.alza=mez(-.65,-1,corto);q.x=B.x+cos(gb)*l-sin(gb)*f;q.y=B.y+.018;q.z=B.z-sin(gb)*l-cos(gb)*f;p.mano(s,q)}}
 // Las manos en el mostrador, cada una por su lado.
 const apoya=s=>{const h=(puri['h'+s]||={f:'abierta',rx:-.2,v:8});h.x=-1.965;h.y=1.034;h.z=puri.z+(s?-.23:.23);puri.mano(s,h)}
 // ── La ronda de Puri ── Mientras nadie pide: un meneo al arroz, otro a los macarrones, cuatro croquetas a su sitio…
 // Usa las herramientas de verdad, las mismas que cuando sirve, y las suelta en cuanto llega alguien.
 const RONDA=[2,6,1,2,7],FUENTE={1:[-1.70,1.12,-.06,.075],2:[-1.67,1.060,0,.13],6:[-1.67,1.080,0,.10],7:[-1.68,1.115,-.05,.09]},faena={i:0,t:-1,w:null}
 const deja=()=>{if(!faena.w)return;if(faena.w.uso==='ronda')faena.w.uso=false;faena.w=null;faena.t=-2;puri.pose.inclina=.06;if(!puri.manda)puri.suelta()}
 function ronda(t,dt,q){
  const id=RONDA[faena.i%RONDA.length],z=PLATOS[id].z,zp=z-(id===1?.22:0);faena.t+=dt;Object.assign(puri.cara,{contenta:.7,arquea:.05,ceja:.2});if(abs(zp-puri.z)>.03){if(!puri.meta||puri.meta.z!==zp){puri.ve(-2.28,zp,PI/2,.7);puri.meta.lado=true}puri.suelta();puri.mira={x:-1.6,y:1.1,z:z};faena.t=-.5;return}
  apoya(1);const w=g.utiles?.[id];if(!w||faena.t<0){apoya(0);return}const u=faena.t
  if(!faena.w){faena.w=w;w.uso='ronda';faena.ini=w.T.clone();faena.ha=w.H.clone();puri.pose.inclina=.16;const h=puri.hw||={f:'palo',rx:-.9,v:15,x:0,y:0,z:0};puri.mano(0,()=>{h.x=w.mango.x-.05;h.y=w.mango.y+.034;h.z=w.mango.z+.01;h.fija=faena.t>.5;return h})}
  // Círculos lentos: hunde, arrastra y levanta. Al acabar, la herramienta vuelve a su fuente y la mano con ella. El cazo es
  // largo: se pone a un lado de la olla y el mango le pasa por la derecha, que por el centro le daba en la cara.
  const [cx,cy,cz,r]=FUENTE[id],dura=5.4,k=suave((u-.45)/.6)*(1-suave((u-dura+.7)/.7)),a=u*2.5,T1=a3.set(cx+r*cos(a),cy+.022*max(0,sin(a*.5)),z+cz+r*1.1*sin(a)),H1=id===1?b3.set(-1.86,1.345,z+.20):b3.set(-2.06,1.265,z+.17);w.T.lerpVectors(faena.ini,T1,k);w.T.y+=(id===1?.16:.05)*k*(1-k)*4*.5;w.H.lerpVectors(faena.ha,H1,k);w.giro=mez(w.giro0,.12*sin(a),k);if(id===7)w.abre=.02+.06*k*abs(sin(u*7));w.pon();puri.mira={x:w.T.x,y:w.T.y,z:w.T.z}
  if(q.cerca&&q.M&&u>1&&u<dura-1&&(faena.s=(faena.s||0)-dt)<=0){faena.s=1.25;const v=mundo(cx,1.1,z,w0);q.M.sonar(id===1?'self:sopa':id===7?'self:pinzas':'self:cazo',{x:v.x,y:v.y,z:v.z,fuerza:.30,tono:.9+.2*random()})}
  if(u>dura){deja();faena.i++;faena.t=-1.6}}
 const w0=V()
 let fuego=0,llama=6
 g.fogonazo=()=>{llama=0}
 function cocina(t,dt,q){
  const M=q.M,{sala}=q
  // Puri: donde esté tu bandeja, enfrente. Si nadie pide, remueve y recoloca. Mientras pones el mantel y coges cubiertos
  // espera más allá: a medio camino se quedaba con la cara partida por el borde del cuadro.
  const cerca=q.z!=null&&q.z<1.7;if(puri.manda||cerca)deja();if(!puri.manda&&!cerca)ronda(t,dt,q)
  else if(!puri.manda){const z=q.z<-4.5&&q.fase!=='rail'?-2.75:lim(q.z,-4.1,1.5);puri.quieta=(puri.quieta||0)+dt;if(abs(z-puri.z)>.40&&!puri.meta)puri.ve(-2.34,z,PI/2,1.55),puri.meta.lado=true;else if(puri.meta)puri.meta.z=z
   puri.mira={x:q.yo[0]-.08,y:1.36,z:q.yo[1]};puri.cara.contenta=1.6;puri.cara.arquea=.05;puri.cara.ceja=.5;puri.pose.inclina=.06;if(puri.meta)puri.suelta();else apoya(0),apoya(1)}
  // Manel: la sartén no para, y de vez en cuando, llamarada.
  if(!manel.manda){const S=g.sarten,z=4.02;const m=sin(t*3.1),alza=max(0,sin(t*.9))**6;manel.mira={x:-4.4,y:1.05,z:4.1};manel.pose.inclina=.10;manel.pose.ladea=.03*m;if(S){S.position.set(-4.30+.030*m,.985+.10*alza,z);S.rotation.set(0,PI/2,-.35*alza,'YXZ');const h=(manel.h0||={f:'barra',rx:-1.0,v:22});h.x=S.position.x+.34;h.y=S.position.y+.055+.10*alza;h.z=z+.0;manel.mano(0,h);const c=(manel.h1||={f:'pinza',rx:-1.1,v:9});c.x=-4.32;c.y=1.13+.02*sin(t*5);c.z=4.45+.03*sin(t*6);manel.mano(1,c)}
   llama-=dt;if(llama<=0){llama=13+random()*9;fuego=1;manel.susto=1.1;mundo(-4.30,1.08,z,w);if(M&&q.cerca){M.motas(w,{n:26,color:['#ffb02e','#ff6a1a','#ffe08a'],vel:.5,sube:2.6,cae:-.6,roza:2,dur:.7,tam:.075,crece:.4,ancho:.13,alfa:.9});M.sonar('self:llama',{x:w.x,y:w.y,z:w.z});if(random()<.55&&(!q.jugando||q.ve(manel)&&q.fase==='rail'))manel.dice(M,M.elige(['¡Uep! ¡Marchando!','¡Esto sí que es fuego!','¡Tranquilos, está todo controlado!','¡Flambeado, como en París!']),{tarda:.35})}}
   if(manel.susto>0){manel.susto-=dt;manel.pose.inclina=-.16;manel.cara.pasma=.8}else manel.cara.pasma=0}
  fuego=max(0,fuego-dt*1.15);sala.fuego.value=fuego*(.75+.25*sin(t*41))*(q.quieto?.35:1)
  // Montse: teclea si hay alguien en la caja. En vertical, mientras eliges bebida, medio paso más allá: el borde del cuadro le partía la cara.
  if(!montse.manda&&montse.camino){const m=montse;if(!m.meta){const p=m.camino.shift();if(p)m.ve(...p);else{m.camino=null;m.y=SUELO+.07}}}
  else if(!montse.manda){const c=g.clientes.find(p=>p.fase==='paga'),cerca=q.z!=null&&q.z>3.4,zm=CAJA.z+(innerWidth<innerHeight*.85&&!c&&cerca&&q.z<4.3?.34:0);if(abs(montse.z-zm)>.03&&montse.meta?.z!==zm)montse.ve(CAJA.x,zm,PI/2,1);
   // Mientras cae el refresco, el plano se cierra sobre el vaso: se agacha a mirarlo y la cara no se queda fuera del cuadro.
   const ve=!c&&innerWidth>innerHeight*.85&&q.asoma;montse.pose.agacha=ve?1:0;montse.pose.inclina=ve?.24:0;montse.baja=ve?.9:undefined;montse.mira=ve||(c?{x:c.x,y:1.2,z:c.z}:cerca?{x:q.yo[0],y:1.35,z:q.yo[1]}:{x:-1.0,y:1.2,z:4.4+1.4*sin(t*.23)});montse.cara.contenta=c||cerca?1.6:.5;montse.cara.arquea=.05;montse.cara.ceja=.4;for(const s of [0,1]){const h=(montse['h'+s]||={f:'indice',rx:-.9,v:12});if(c&&!s){h.x=-1.80;h.y=1.215+.02*abs(sin(t*9));h.z=4.86+.05*sin(t*4)}else{h.x=-1.955;h.y=1.045;h.z=montse.z+(s?-.25:.25);h.f='abierta';h.rx=-.3}if(c&&!s)h.f='indice',h.rx=-.9;montse.mano(s,h)}}}
 // Montse, de vuelta a su caja por donde se va: el pasillo, el hueco de la mampara y detrás del mostrador.
 g.vuelveMontse=()=>{const m=montse;m.manda=false;m.suelta();m.mira=null;if(hypot(m.x-CAJA.x,m.z-CAJA.z)<.6)return;m.camino=[...m.z>7?[[-.45,max(7.7,m.z-.3),null,1.35],[-.10,7.6,null,1.35]]:[],[-.10,5.62,null,1.35],[-1.95,5.62,null,1.2],[CAJA.x,CAJA.z,PI/2,1]];m.meta=null}
 // ¡Eeeeeh! Todos dejan lo que hacen, se vuelven y aplauden.
 g.eeeh=(M,yo,{aplauso=true}={})=>{g.sentados.forEach((p,i)=>{p.atiende=3.2+random()*.8;M.luego(.05+random()*.25,()=>{p.mira={x:yo[0],y:1.1,z:yo[1]};p.accion='idle';p.cara.contenta=1;Object.assign(p.cara,{risa:1,ceja:.8,contenta:1.7});if(aplauso)p.fiesta=0;else p.a.director.forzar('risa',2.4)})});for(const p of g.clientes)if(p.fase==='cola')p.susto=2.6;M.luego(3.8,()=>g.sentados.forEach(p=>{p.cara.risa=0}))}
 g.avanza=(t,dt,q)=>{g.tiempo=t;nt=0;const C=q.camara
  for(const p of g.comensales)come(p,t,dt,q);g.clientes.forEach((p,i)=>cola(p,i,t,dt,q));cocina(t,dt,q)
  g.todos.forEach((p,i)=>{const d=C.distanceTo(p.b.p),ve=q.ve(p);p.deuda=(p.deuda||0)+dt;p.a.root.visible=!p.fuera;if(p.fuera||!ve&&!p.manda&&(q.cuadro+i)%5&&p.fase!=='cola')return;const e=min(.1,p.deuda);p.deuda=0;p.avanza(t,e,d<(p.fiesta!=null?9:p.siempre?5:3.2)?1:d<(p.oficio?13:6)?.32:d<9?.22:.05)})
  for(let k=nt;k<9;k++)tenedores.setMatrixAt(k,cero);tenedores.instanceMatrix.needsUpdate=true}
 raiz.add(tenedores)
 // La sartén de Manel
 {const o=obrador();o.pon(torno([[0,0],[.105,0],[.135,.040],[.139,.040],[.112,-.004],[0,-.004]],22),'#2b2d30',0,0,0,1,1,1,0,0,0,.7);o.barra('#1c1d20',[.12,.034,0],[.36,.060,0],.0125,.4,8);for(let i=0;i<9;i++)o.bola(['#e8b53a','#d6482b','#6aa33c'][i%3],.06*cos(i*2.4),.012+.004*(i%2),.06*sin(i*2.4),.018,.009,.014,.5,i,null,6,4);g.sarten=o.malla('Sartén de Manel',rica);raiz.add(g.sarten)}
 g.monta=monta
 g.ocupa=s=>g.reservadas.has(s)
 g.libre=()=>{for(const s of [0,1,2,3,10,12,6,5,4,7,8,9,11,13,14,15])if(!g.reservadas.has(s))return s}
 return g}
