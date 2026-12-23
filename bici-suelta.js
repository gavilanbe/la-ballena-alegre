// La bici cuando no la lleva nadie. No desaparece: se queda en su pata de cabra, o sigue rodando sola, se tambalea y se cae.
// Es la misma malla que se monta (`player.bici`); aquí solo se decide dónde está.
//   deja(v,{lado}) al bajarse · coge() al subirse · aparca(x,z,giro) · tick(dt,{p,v,…}) · datos()/carga(d) para la partida
import * as T from 'three'
import {floorAt,resolve,clamp} from './fisica.js'
import {pendiente as rasanteEn} from './relieve.js'
const {sin,cos,abs,min,max,exp,hypot,atan2,PI,sign,random}=Math
const vuelta=a=>atan2(sin(a),cos(a)),hacia=(a,b,k,h)=>a+(b-a)*(1-exp(-k*h)),suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
const PATA=-.085,TUMBADA=1.10
export function crearSuelta(bici,escena,{suena=()=>{},polvo=()=>{},firme=()=>'asfalto'}={}){
 const S={modo:'nada',x:0,y:0,z:0,giro:0,roll:0,vr:0,v:0,curso:0,manillar:0,vm:0,t:0,rebotes:0,nadie:0,lado:1},u=bici.userData,pie={x:0,z:0},e=new T.Euler(0,0,0,'YXZ')
 const estado={cadencia:0,giroBici:0,traccion:false,freno:false,pieBici:1,aireBici:true,pendiente:0,pulsacion:0,oscuro:0}
 function pon(){
  // Tumbada se apoya en el pedal y en el puño, no en la línea de las ruedas.
  const r=abs(S.roll),alza=.034*suave((r-.55)/.5)
  bici.position.set(S.x,S.y+alza,S.z);e.set(-Math.atan(rasanteEn(S.x,S.z,sin(S.giro),cos(S.giro))),S.giro,S.roll);bici.quaternion.setFromEuler(e)
 }
 function saca(){if(bici.parent!==escena){escena.add(bici);bici.scale.setScalar(1)}bici.visible=true}
 const API={S,bici,get fuera(){return S.modo!=='nada'},get de_pie(){return S.modo==='pata'},get quieta(){return S.modo==='pata'||S.modo==='suelo'},
  aparca(x,z,giro,lado=1){saca();Object.assign(S,{modo:'pata',x,z,y:floorAt(x,z),giro,roll:PATA,vr:0,v:0,curso:giro,manillar:.16,vm:0,t:9,lado,nadie:9});u.pata=0;estado.cadencia=0;estado.giroBici=0;u.montar(0,{...estado,colorBici:undefined},true);u.manillar.rotation.y;pon();return S},
  // Se baja quien la llevaba: aquí se queda, tal como estaba en ese instante.
  deja(v,{curso,roll=0,giro=0,lado=1}){
   bici.updateWorldMatrix(true,false);const m=bici.matrixWorld,q=new T.Vector3().setFromMatrixPosition(m),d=new T.Vector3(0,0,1).transformDirection(m)
   saca();const rumbo=atan2(d.x,d.z),rapida=abs(v)>2.2
   Object.assign(S,{modo:rapida?'rueda':'pata',x:q.x,z:q.z,y:floorAt(q.x,q.z),alto:max(0,q.y-floorAt(q.x,q.z)),vy:0,giro:rumbo,curso:curso??rumbo,roll,vr:rapida?-lado*(.35+.25*random()):0,v,manillar:giro,vm:0,t:0,desde:roll,lado,rebotes:0,nadie:0,clac:false});pon();return S
  },
  coge(){S.modo='nada';u.pata=1;return S},
  empuja(vx,vz){ // alguien se la lleva por delante
   if(!API.quieta||S.modo==='suelo')return;const de=vx*cos(S.giro)-vz*sin(S.giro);S.modo='rueda';S.v=(vx*sin(S.giro)+vz*cos(S.giro))*.3;S.curso=S.giro;S.vr=-sign(de||1)*(1.1+.5*min(4,abs(de)));S.t=0;S.rebotes=0;u.golpe(1.5);suena('bici:golpe',.5,S)
  },
  distancia:p=>S.modo==='nada'?Infinity:hypot(S.x-p.x,S.z-p.z),
  datos:()=>S.modo==='nada'?null:[+S.x.toFixed(2),+S.z.toFixed(2),+S.giro.toFixed(3),S.modo==='pata'?0:S.roll<0?-1:1],
  carga(d){if(!Array.isArray(d)||d.length<4||!d.every(Number.isFinite))return false;API.aparca(d[0],d[1],d[2]);if(d[3]){S.modo='suelo';S.roll=TUMBADA*d[3];S.manillar=-.55*d[3];u.pata=1}pon();return true},
  // `quien`: {x,z,vx,vz} de quien juega, para apartarse o caerse si la atropella
  tick(dt,quien){
   if(S.modo==='nada'||!(dt>0))return
   S.t+=dt;S.nadie+=dt
   const n=max(1,Math.ceil(dt/.012)),h=dt/n
   for(let i=0;i<n;i++){
    if(S.modo==='pata'){
     // El gesto de sacar la pata: se endereza, la pata baja y descansa en ella.
     const k=suave(S.t/.42);S.roll=S.t<.42?(S.desde??PATA)*(1-k)+PATA*k+.05*sin(PI*k):hacia(S.roll,PATA,9,h)
     u.pata=1-suave((S.t-.10)/.22);S.manillar=hacia(S.manillar,.16,7,h);S.v=hacia(S.v,0,14,h)
     if(!S.clac&&S.t>.30){S.clac=true;if(S.t<1){suena('bici:pata',.8,S);u.golpe(.8)}}
    }else if(S.modo==='rueda'){
     // Sola se aguanta mientras corre; al ir despacio cada bandazo es mayor que el anterior.
     const v=abs(S.v),aguanta=min(1.25,(v/3.1)**2)
     if(S.alto>0){S.vy-=17*h;S.alto=max(0,S.alto+S.vy*h);if(!S.alto){u.golpe(-S.vy);S.vr+=(random()-.5)*2.4;suena('bici:cae',min(1,-S.vy/5),S);S.vy=0}}
     S.vr+=(8.6*sin(S.roll)*(1-aguanta)-(.9+1.1*aguanta)*S.vr+.9*sin(S.t*7.3)*min(1,v/2))*h;S.roll+=S.vr*h
     S.manillar=hacia(S.manillar,clamp(-S.roll*1.9,-.75,.75),13,h);S.giro-=S.roll*min(5,v)*.62*sign(S.v||1)*h;S.curso+=vuelta(S.giro-S.curso)*(1-exp(-9*h))
     S.v-=sign(S.v)*min(abs(S.v),(.62+(firme(S.x,S.y,S.z)==='arena'?3:0))*h);S.v-=9.81*rasanteEn(S.x,S.z,sin(S.giro),cos(S.giro))*h
     const d=S.v*h;pie.x=S.x+sin(S.curso)*d;pie.z=S.z+cos(S.curso)*d;const ax=pie.x,az=pie.z,f=floorAt(ax,az)
     if(resolve(pie,S.y,.34)||f-S.y>.30||f<-.55){const era=abs(S.v);if(f-S.y>.30||f<-.55){pie.x=S.x;pie.z=S.z}S.v*=-.28;S.vr+=(random()<.5?-1:1)*(1.2+.35*era);if(era>1){suena('bici:golpe',min(1,era/6),S);u.golpe(min(4,era));polvo(S,min(1,era/6))}}
     S.x=pie.x;S.z=pie.z;const s=floorAt(S.x,S.z);if(s<S.y-.05){S.alto=S.y-s;S.vy=0}S.y=s
     if(abs(S.roll)>.62)S.modo='cae'
    }else if(S.modo==='cae'){
     const s=sign(S.roll);S.vr+=(11.5*sin(S.roll)-.6*S.vr)*h;S.roll+=S.vr*h;S.v=hacia(S.v,0,2.4,h);const d=S.v*h;pie.x=S.x+sin(S.curso)*d;pie.z=S.z+cos(S.curso)*d;if(resolve(pie,S.y,.34))S.v*=-.3;S.x=pie.x;S.z=pie.z;S.y=floorAt(S.x,S.z);S.giro+=S.v*.10*s*h;S.manillar=hacia(S.manillar,-.55*s,8,h)
     if(abs(S.roll)>TUMBADA){
      S.roll=TUMBADA*s;const golpe=abs(S.vr);S.vr*=-.30;S.rebotes++
      suena(S.rebotes===1?'bici:caida':'bici:golpe',min(1,golpe/4.4)*(S.rebotes>1?.55:1),S);u.golpe(golpe*.8);if(S.rebotes<3)polvo(S,min(1,golpe/4))
      if(golpe<.75||S.rebotes>3){S.modo='suelo';S.vr=0;u.pata=1}
     }
    }else S.v=hacia(S.v,0,3,h)
   }
   // Pasar por encima de una bici aparcada no puede ser: o la rodeas o la tiras.
   if(quien&&S.nadie>.9){
    const dx=quien.x-S.x,dz=quien.z-S.z,c=cos(S.giro),s=sin(S.giro),lat=dx*c-dz*s,lon=dx*s+dz*c,ancho=S.modo==='suelo'?0:.34
    if(abs(lat)<ancho&&abs(lon)<.74&&(quien.y??S.y)<S.y+.5){
     const v=hypot(quien.vx||0,quien.vz||0),falta=(ancho-abs(lat))*(sign(lat)||1);quien.aparta?.(falta*c,-falta*s)
     if(S.modo==='pata'&&v>2.6)API.empuja(quien.vx,quien.vz);else if(S.modo==='pata'&&v>.4&&S.roce!==1){S.roce=1;u.golpe(.9);S.roll+=.05*sign(lat);suena('bici:roce',.5,S)}
    }else S.roce=0
   }
   estado.cadencia=abs(S.v);estado.giroBici=0;estado.contra=S.manillar;estado.oscuro=0
   u.montar(dt,estado,false,S.v<0);pon()
  }}
 return API
}
