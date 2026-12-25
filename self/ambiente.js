// Lo que tiene viva la sala sin que nadie toque nada: el vaho de lo caliente, los pollos dando vueltas en
// su espetón, el murmullo de la gente comiendo y un gorrión que entra a por migas.
import * as T from 'three'
import {vapor} from '../tacto.js'
import {gorrion} from '../vivo/bichos/especies.js'
import {rica,obrador,grumo,lim,suave,hacia,ACERO} from './formas.js'
import {durante,mundo} from './mando.js'
import {PLATOS,MESA_Y} from './medidas.js'
const {min,max,sin,cos,PI,atan2,hypot,random,exp}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),elige=L=>L[random()*L.length|0]
// Cuánto humea cada plato recién servido.
const HUMEA={2:1,6:1,7:.8,8:.6,3:.35}

// Un pollo entero y atado, con su trozo de espetón. El eje es z.
const pollo=()=>{const o=obrador(),dora=(x,y,z,c)=>{const n=.5+.5*sin(x*61+z*23)*cos(y*47-z*31);c.lerp(new T.Color('#e9a549'),n*.55);c.lerp(new T.Color('#6b300f'),lim((y-.045)/.03)*.6*(1-n));return .86+.22*n},g=grumo('pollo',3,(x,y,z)=>1+.05*sin(x*5+z*4)*cos(y*6)+.10*max(0,z)*(y>0?1:.3)),b=(x,y,z,a,h,d,ry=0,rx=0,rz=0)=>o.pon(g,'#c1701f',x,y,z,a,h,d,ry,rx,rz,.75,dora)
 b(0,0,0,.070,.062,.098);for(const s of [-1,1]){b(s*.034,.030,.026,.040,.034,.062,s*.18);b(s*.058,-.012,-.052,.034,.046,.052,s*.3,.3);b(s*.044,-.006,-.112,.020,.022,.046,-s*.35,-.25);o.bola('#ead9ad',s*.026,.004,-.155,.0085,.0085,.0085,.4,0,null,7,5);b(s*.076,.010,.040,.017,.028,.044,s*.35,.5);b(s*.080,-.014,.066,.012,.012,.034,-s*.5,-.4)}
 o.barra('#cfd6d8',[0,0,-.18],[0,0,.18],.0052,.95+ACERO,7);return o.geometria()}

export function crearAmbiente(raiz,S){
 // ── El vaho ── Tres fuentes de la línea y la olla de Manel; y los dos platos calientes que quepan en la bandeja.
 const vaho=(x,y,z,o)=>{const v=vapor(o);v.malla.position.set(x,y,z);raiz.add(v.malla);return v}
 const fijos=[[-1.66,1.13,PLATOS[2].z,{radio:.20,alto:.54,talla:.17,n:13,denso:.62}],[-1.66,1.15,PLATOS[6].z,{radio:.15,alto:.44,talla:.14,n:10,denso:.55}],[-1.70,1.11,PLATOS[7].z,{radio:.13,alto:.38,talla:.12,n:9,denso:.45}],[-4.60,1.22,4.87,{radio:.08,alto:.62,talla:.15,n:8,denso:.5}]].map(a=>vaho(...a))
 const platos=[0,1].map(()=>({v:vaho(0,0,0,{radio:.052,alto:.30,talla:.075,n:9,denso:.55}),p:null,era:V(),aire:[0,0]})),pt=V(),calor=new WeakMap()
 // ── Los pollos ── Dos espetones, y cada uno va por su vuelta.
 const [ax,ay,az]=S.asador,aves=new T.InstancedMesh(pollo(),rica,6),m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),uno=V(1,1,1);aves.name='Pollos del asador';raiz.add(aves)
 const gira=t=>{for(let i=0;i<6;i++){const f=i/3|0;aves.setMatrixAt(i,m4.compose(pt.set(ax,ay+(f?-.185:.165),az+(i%3-1)*.345),q4.setFromEuler(e3.set(0,0,t*(f?-.62:.7)+i*1.7)),uno))}aves.instanceMatrix.needsUpdate=true};gira(0);aves.computeBoundingSphere()
 // ── El gorrión ── Se hace la primera vez que viene.
 let g=null,murmura=0,mudo=0
 const A={
  // `lejos`: distancia de la lente al centro de la cocina. `lleva`: el plato que está a medio servir.
  avanza(t,dt,{M,dentro,lejos,camara,B,lleva,sentada}){
   if(lejos<11)gira(t);const k=lejos<8?1:lejos<11?.5:0;fijos.forEach((v,i)=>{const d=hypot(camara.x-v.malla.position.x,camara.z-v.malla.position.z);v.avanza(dt,k&&d<7.5?1:0)})
   const L=B.grupo.visible?[lleva,...B.platos].filter(p=>p&&HUMEA[p.id]&&p.grupo.visible&&(p.k||0)>.12&&p.queda>0):[]
   platos.forEach((o,i)=>{const p=L[i];if(p){if(o.p!==p){o.p=p;o.era.set(0,-9,0)}const c=(calor.get(p)??1)*exp(-dt*.011);calor.set(p,c);p.grupo.getWorldPosition(pt);raiz.worldToLocal(pt);if(o.era.y>-5){const w=max(dt,.008);o.aire[0]=lim((o.era.x-pt.x)/w*.55,-1.6,1.6);o.aire[1]=lim((o.era.z-pt.z)/w*.55,-1.6,1.6)}o.era.copy(pt);o.v.malla.position.set(pt.x,pt.y+.030,pt.z)}else{o.p=null;o.aire[0]=o.aire[1]=0}o.v.avanza(dt,p?HUMEA[p.id]*(.30+.70*calor.get(p))*(sentada?.75:1):0,o.aire)})
   // La sala come: un rumor que viene del comedor, y de vez en cuando un cubierto.
   mudo-=dt;murmura-=dt;if(dentro&&M&&murmura<=0&&mudo<=0){murmura=2.05+.25*random();const w=mundo(.2,1.2,sentada?14.5:12.6);M.sonar('self:murmullo',{x:w.x,y:w.y,z:w.z,fuerza:1.25,tono:.92+.16*random()});if(random()<.30){const s=mundo(elige([-2.8,2.67]),1,elige([12.58,15.86,18.55]));M.sonar(random()<.6?'self:tintineo':'self:tenedor',{x:s.x,y:s.y,z:s.z,fuerza:.5})}}},
  // Con el estropicio se calla todo el mundo.
  calla(s=1.2){mudo=s},
  // ── A por migas ── `mesa`: {cx,cz,l}, quien come. Devuelve {p, cebo(x,z), echa(), vivo}.
  gorrion(q,{cx,cz,l},migas){
   if(!g){g={...gorrion(),s:{t:0,v:0,vuela:0,paso:0,mira:0,alza:0,pica:0,agacha:0,ladea:0,canta:0,cola:0,fase:0,bate:1,hincha:0}};g.carne.malla.visible=false;g.carne.malla.castShadow=false;raiz.add(g.carne.malla)}
   const m=g.carne.malla,s=g.s,P=m.position,a=V(),b=V(),o={p:P,vivo:true,comidas:0,cebos:[],cebo(x,z){o.cebos.push([x,z])},echa(){o.fuera=true}};let giro=0,meta=0
   const pon=(dt=.016)=>{s.t+=dt;giro+=atan2(sin(meta-giro),cos(meta-giro))*(1-exp(-14*dt));m.rotation.y=giro;g.pose(s,dt)}
   const mirar=(x,z)=>{meta=atan2(x-P.x,z-P.z)}
   function*vuela(de,a2,dur,aterriza){m.visible=true;a.copy(de);b.copy(a2);const h=.16;yield*durante(dur,(u,dt)=>{const k=aterriza?1-(1-u)**1.7:u**1.5,x0=P.x,z0=P.z;P.lerpVectors(a,b,k);P.y+=h*sin(PI*k);P.x+=.10*sin(u*7)*(1-u);if(hypot(P.x-x0,P.z-z0)>.0005)meta=atan2(P.x-x0,P.z-z0);s.vuela=aterriza?1-suave((u-.86)/.14):suave(u/.10);s.fase+=dt*2*PI*14;s.cola=aterriza?.6*suave((u-.6)/.3)*(1-suave((u-.92)/.08)):0;pon(dt)})}
   // A saltitos, con las dos patas a la vez.
   function*salta(x,z){let n=0;while(n++<9&&!o.fuera){const d=hypot(x-P.x,z-P.z);if(d<.058)break;mirar(x,z);const p=min(.050,d-.050),x0=P.x,z0=P.z,dx=(x-P.x)/d*p,dz=(z-P.z)/d*p;yield*durante(.12,(u,dt)=>{P.x=x0+dx*u;P.z=z0+dz*u;P.y=MESA_Y+.020*sin(PI*u);s.agacha=.8*(1-sin(PI*u));pon(dt)});q.suena('gota',{fuerza:.35,tono:1.3});yield*quieto(.07+.12*random())}s.agacha=0}
   function*quieto(t){while(t>0&&!o.fuera){const dt=yield;t-=dt;s.agacha=hacia(s.agacha,0,10,dt);pon(dt)}}
   function*curiosea(t){const g0=elige([-.9,.9]);yield*durante(t,(u,dt)=>{s.mira=g0*(u<.5?1:-.8)*min(1,sin(PI*u)*3);s.ladea=.35*sin(u*9);pon(dt)});s.mira=s.ladea=0}
   function*pica(x,z){mirar(x,z);for(let i=0;i<3&&!o.fuera;i++){yield*durante(.15,(u,dt)=>{s.pica=sin(PI*u);pon(dt)});q.suena('grano',{fuerza:.35,tono:1.6});if(i===1)migas.quita(x,z)}s.pica=0;o.comidas++;s.hincha=min(1,o.comidas*.28)}
   const guion=q.mando.guion(function*(){
    try{
     const c=V(cx-l*1.9,2.35,cz-l*2.7),sitio=V(cx+l*.085,MESA_Y,cz-l*.10);giro=meta=atan2(sitio.x-c.x,sitio.z-c.z);q.suena('alas',{fuerza:.5});yield*vuela(c,sitio,1.05,true);P.copy(sitio);s.vuela=0;q.suena('pio');s.canta=1;yield*curiosea(.7);s.canta=0
     let ocio=0;while(!o.fuera&&ocio<5&&o.comidas<4){const c2=o.cebos.shift()||(o.comidas?null:migas.cerca(P.x,P.z));if(c2){ocio=0;yield*salta(...c2);yield*pica(...c2);yield*curiosea(.45)}else{yield*quieto(.25);ocio+=.25;if(random()<.18)yield*curiosea(.5);if(random()<.08){q.suena('pio',{fuerza:.7});s.canta=1;yield*quieto(.2);s.canta=0}}}
     // Si ha comido bien, le cuesta levantar el vuelo.
     o.lleno=o.comidas>=4;s.agacha=1;yield*durante(o.lleno?.34:.10,(u,dt)=>pon(dt));s.agacha=0;q.suena('alas',{tono:o.lleno?.8:1});yield*vuela(P.clone(),V(cx-l*2.4,2.5,cz-l*3.4),o.lleno?1.9:1.15,false)
    }finally{m.visible=false;o.vivo=false;s.vuela=s.pica=s.hincha=s.mira=s.ladea=s.canta=0}}());o.mata=()=>guion.mata();return o},
  esconde(){if(g)g.carne.malla.visible=false;for(const o of platos){o.p=null;o.v.malla.visible=false}}}
 return A}
