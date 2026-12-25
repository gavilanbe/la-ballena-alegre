// La pelota de playa que alguien ha dejado rodando por el bar. Se la lleva por delante quien pasa andando, bota,
// rebota en lo que haya y se acaba parando. Si se escapa a la plaza, al rato la vuelven a meter dentro.
import * as T from 'three'
import {LISO} from '../../barplaza-obra.js'
import {contact} from '../../mundo.js'
import {elige} from './memoria.js'
const {PI,hypot,max,min,exp,abs}=Math,R=.155,CASA=[-5.35,.62]
export function crearPelota(X){
 const {K,M,cosas,guion}=X,S={u:0,v:0,y:0,du:0,dv:0,dy:0,queja:0,suena:0,fuera:0},p=new T.Vector3(),eje=new T.Vector3(),q=new T.Quaternion()
 const m=cosas.pieza('La pelota de playa del bar',o=>{const c=['#e4572e','#f8f4e8','#f3b61f','#f8f4e8','#2a8fc4','#f8f4e8'];o.de(LISO);for(let i=0;i<6;i++)o.poner(new T.SphereGeometry(R,4,10,i*PI/3,PI/3),c[i]);for(const s of [-1,1])o.cil('#f8f4e8',0,s>0?R-.0045:-R+.0005,0,s>0?.036:.030,s>0?.030:.036,.004,12)})
 // Su sombra de apoyo: sin ella parece que flota. Al botar se queda en el suelo y se encoge.
 const sombra=contact(cosas.I,.40);sombra.name='Contacto · pelota de playa'
 let u0=null,v0=0
 function casa(){Object.assign(S,{u:CASA[0],v:CASA[1],y:0,du:0,dv:0,dy:0,fuera:0});m.quaternion.setFromEuler(new T.Euler(.5,.8,.9));pon()}
 const suelo=()=>{const [x,z]=X.enBar(S.u,S.v);return M.suelo(x,z)}
 function pon(){const y=suelo();m.position.set(S.u,y+R+S.y,S.v);sombra.position.set(S.u,y+.006,S.v);sombra.scale.setScalar(max(.45,1-S.y*.9))}
 const bota=f=>{if(X.t-S.suena>.09){S.suena=X.t;X.suena('bar:pelota',[S.u,.3,S.v],{fuerza:min(1.1,.25+f*.30),tono:.95+.1*Math.random()})}}
 function tick(dt){
  const [a,b]=X.uv,ju=u0==null?0:(a-u0)/max(dt,1e-3),jv=u0==null?0:(b-v0)/max(dt,1e-3);u0=a;v0=b
  if(X.lejos>16&&(S.fuera+=dt)>4&&hypot(S.u-CASA[0],S.v-CASA[1])>.05){casa();return}if(X.lejos<16)S.fuera=0
  let x=S.u-a,z=S.v-b,d=hypot(x,z);const pisa=!X.barra.sentada&&abs(K.p.y-suelo())<.5
  if(pisa&&d<R+.21&&hypot(ju,jv)<9){d=d||1;x/=d;z/=d;const w=max(0,ju*x+jv*z);S.u=a+x*(R+.215);S.v=b+z*(R+.215);if(w>.15){const f=w*1.45+.45;S.du=x*f;S.dv=z*f;S.dy=min(2.3,.35+w*.42);bota(w);if(w>2.2&&X.t>S.queja&&!X.mudo&&!X.ocupa){S.queja=X.t+26;X.luego2(.55,()=>elige([X.gente.paco,X.gente.conchi]).di(elige(['¡Esa pelotaaa!','¡Como me tire un vaso, la pincho!','¡A jugar a la plaza, fenómeno!']),{dur:1.9}))}}}
  const vel=hypot(S.du,S.dv);if(vel<.02&&!S.dy&&S.y<=0)return
  const fr=S.y>.004?.25:.85,k=exp(-fr*dt);S.du*=k;S.dv*=k;if(S.y<=.004&&vel>0){const r=max(0,1-.22*dt/vel);S.du*=r;S.dv*=r}
  const [px,pz]=X.enBar(S.u+S.du*dt,S.v+S.dv*dt);p.set(px,0,pz);const h0=p.x,h1=p.z
  // Contra una pared, una pata o una silla: sale rebotada hacia donde la empujan.
  if(M.choca(p,M.suelo(px,pz)+.10+S.y,R)&&hypot(p.x-h0,p.z-h1)>1e-4){const [u1,v1]=X.desdeBar(p.x,p.z),[u2,v2]=X.desdeBar(h0,h1);let nx=u1-u2,nz=v1-v2;const l=hypot(nx,nz)||1;nx/=l;nz/=l;const w=S.du*nx+S.dv*nz;if(w<0){S.du-=1.62*w*nx;S.dv-=1.62*w*nz;if(w<-.35)bota(-w)}S.u=u1;S.v=v1}else{S.u+=S.du*dt;S.v+=S.dv*dt}
  S.dy-=6.2*dt;S.y+=S.dy*dt;if(S.y<0){S.y=0;if(S.dy<-.75){bota(-S.dy);S.dy*=-.60}else S.dy=0}
  if(vel>.01){eje.set(S.dv/vel,0,-S.du/vel);m.quaternion.premultiply(q.setFromAxisAngle(eje,vel*dt/R))}pon()}
 casa();return {tick,S,m,limpia(){u0=null;S.queja=0;casa()}}
}
