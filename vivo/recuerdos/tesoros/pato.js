// El pato hinchable: un trapo amarillo en el césped. Se hincha a pulmón, se le pone la cabeza tiesa de
// golpe, hace cuac… y como nadie ha tapado la válvula, se va a dar una vuelta.
import * as T from 'three'
import {crearHinchable,VALVULA} from '../hinchable.js'
import {sv,mz,tramo,pose,dos,crearCarga,alSaco} from '../escenas.js'
const {sin,cos,min,max,abs,exp,PI,random}=Math,G=PI/2
const v1=new T.Vector3(),v2=new T.Vector3(),q1=new T.Quaternion(),e1=new T.Euler()
export default {
 simbolo:'flotador',texto:'Hinchar el pato',icono:'flotador',r:1.8,altura:.45,
 monta(K,M,o){o.y=M.suelo(o.x,o.z);const P=o.P=crearHinchable();o.g=P.g;o.tira=()=>{o.g.position.set(o.x,o.y+.012,o.z);o.g.rotation.set(0,G+2.2,0);Object.assign(P.e,{aire:0,rueda:1.5,cae:.05,onda:0,aprieta:0,sobre:0,parpa:.55,mira:0,vr:0,vc:0})};o.tira();P.pon();K.capa.add(o.g)},
 quita(M,o){o.P?.quita();o.P=null},
 // La brisa le levanta una esquina de vez en cuando.
 quieta(o,dt,d){if(d>14)return;const M=o.M,e=o.P.e,r=max(0,sin(M.t*.8)*sin(M.t*.37+1));e.onda=.10*r;e.fase=M.t*7;e.rueda=1.5-.14*r*abs(sin(M.t*6));o.P.pon()},
 escena(K,M,o){
  const P=o.P,e=P.e,g=P.g,carga=crearCarga(K,M,g);let S=null,falta=0,ciclo=0,sopla=0,soplando=false,lleno=0,apr=0,vapr=0,toques=0,vuelo=null,antes=new T.Vector3(),puesto=0,guino=2
  const boca=(v,z=.30)=>K.player.head.localToWorld(v.set(0,-.118,z)),nariz=(v,z)=>K.player.head.localToWorld(v.set(0,-.02,z))
  // La válvula, en los labios, con el pato colgando o tieso según lo hinchado que esté.
  const enBoca=(dt,k=16)=>{const rx=mz(1.22,.30,sv(e.aire*1.05))-.10*sopla,ry=.68;boca(v1,.285);q1.setFromAxisAngle(v2.set(0,1,0),K.rumbo).multiply(new T.Quaternion().setFromEuler(e1.set(rx,ry,0,'YXZ')));v2.copy(VALVULA).multiplyScalar(mz(1.085,1,sv(e.aire*1.6))).setY(mz(.010,0,sv(e.aire*2))).applyQuaternion(q1);carga.lleva({en:v1.sub(v2),rx,ry,k},dt)}
  const sujeta=(q=1)=>s=>pose(s*mz(.155,.215,e.aire),mz(1.075,1.05,e.aire),mz(.335,.365,e.aire),mz(-1.55,-1.25,e.aire),0,s*mz(0,.25,e.aire),'cuenco',.95,.05*q)
  const aire=(n,f,v,c='#ffffff')=>M.motas(v,{n,color:c,vel:f,sube:.1,cae:-.1,roza:2.4,dur:.42,tam:.028,crece:2.2,suave:1,ancho:.015,alfa:.5})
  const pasos=[
   // Lo levanta con dos dedos. Vaya pinta.
   {dur:1.75,v:14,salta:1,toma:t=>t<.55?{ojo:S.L(...(S.alta?[-1.05,.95,2.05]:[-.85,.86,1.50])),mira:S.L(0,.52,S.alta?.24:.08),fov:54,k:5}:{ojo:S.L(...(S.alta?[-.62,1.12,2.15]:[-.80,1.08,1.42])),mira:S.L(0,S.alta?.98:1.02,.06),fov:S.alta?48:46,k:4},
    hace(t,dt,s){const b=sv(t/.30)*(1-sv((t-.42)/.35)),u=sv((t-.42)/.38),f=sv((t-.85)/.2);if(t>.38&&s.una('coge')){M.sonar('goma',{tono:.8});M.sonar('patita')}if(t>.95&&s.una('sacude'))M.sonar('lona',{fuerza:.5,tono:1.5})
     const x=mz(-.02,-.20,u),y=mz(.10,1.16,u),z=mz(.40,.34,u)+.05*sin(t*13)*f*exp(-(t-.85)*2.5);return {agacha:.95*b,inclina:.80*b-.05*u,ladea:-.12*f,nuca:.04*f,vista:t>.5?M.vista(...v1.copy(g.position).setY(g.position.y-.05).toArray()):null,cara:{ceja:-.3+1.2*f*(t>1.2?1:0),aprieta:.5*f,tuerce:1.0*f,sesga:.8*f,arquea:.9*f},mano:q=>q<0?pose(x,y,z,mz(-1.0,-1.5,u),0,.1,'pinza',.9,.1):t>.95?pose(.30,mz(.7,.86,f),.10,-.6,0,.5,'abierta',1,.1):null}},
    sigue(t,dt){if(t<.40)return;const k=sv((t-.40)/.3),bal=exp(-max(0,t-.8)*1.8)*sin(t*9)*.30;M.mano('yo',0).getWorldPosition(v1);q1.setFromAxisAngle(v2.set(0,1,0),K.rumbo).multiply(new T.Quaternion().setFromEuler(e1.set(1.50*k+bal,.68,0,'YXZ')));v2.copy(VALVULA).multiplyScalar(1.085).setY(.010).applyQuaternion(q1);v1.y-=.085;carga.lleva({en:v1.sub(v2),rx:1.50*k+bal,ry:.68,k:18},dt);e.onda=mz(e.onda,.16*abs(bal)+.02,.2);e.fase=t*9;P.cabeza(dt,.35+.4*bal,1.25)}},
   // A pulmón. Mantener sopla; si se suelta, se escapa.
   {hasta:()=>e.aire>=1,pide:'manten',tras:.35,calla:()=>e.aire>.30,v:15,toma:()=>({ojo:S.L(...(S.alta?[-.98,1.18,2.30]:[-.92,1.20,1.32])),mira:S.L(S.alta?.03:.02,S.alta?1.02:1.10,S.alta?.36:.22),fov:S.alta?50:46,k:4}),entra(){ciclo=0;M.sonar('goma')},
    hace(t,dt,s){const da=s.pulsado&&t>.25;ciclo=da?ciclo+dt:0;const f=ciclo%1.32,mete=da&&f<.30,echa=da&&!mete;sopla+=((echa?1:0)-sopla)*(1-exp(-dt*(echa?16:9)));if(echa!==soplando){soplando=echa;if(echa){M.sonar('soplido',{tono:1.5+.5*e.aire,fuerza:2.2});M.sonar('goma',{tono:.75+.5*e.aire,fuerza:.5+.4*e.aire,delay:.15})}}if(mete&&s.mete!==(ciclo/1.32|0)){s.mete=ciclo/1.32|0;if(ciclo>.4)M.sonar('inspira',{fuerza:.55,tono:1.15})}if(!da)s.mete=-1
     e.aire=min(1.001,max(0,e.aire+(echa?.262*dt:da?0:-.045*dt*(e.aire<.9))));if(!da&&e.aire>.06&&(falta-=dt)<0){falta=.32;M.sonar('desinfla',{fuerza:.12,tono:1.7});aire(1,.5,P.punto(VALVULA,v2))}
     // Con la presión se le pone la cabeza tiesa de golpe.
     if(e.aire>.70&&s.una('tiesa')){M.sonar('globito',{tono:.8});M.sonar('patito',{tono:1.25,fuerza:.5,delay:.12});e.vc=-9;K.golpe(.006)}
     const T0=e.aire>.70,r=mete?sv(f/.26):0,tem=sopla*sin(t*41)*.012;return {nuca:-.05-.16*r+.05*sopla,inclina:.03-.08*r+.10*sopla,agacha:.05*sopla,ladea:tem,giro:tem*.5,fondo:.15*r,vista:T0&&!mete?[0,.10]:null,cara:{hincha:3.0*sopla*(.86+.14*sin(t*23)),aprieta:1.3*sopla,cierra:sopla>.6&&f>.75?.9:0,pasma:.7*r+.5*sopla,bosteza:.30*r+.10*sopla,ceja:.8*r-.5*sopla},mano:sujeta(1)}},
    sigue(t,dt){enBoca(dt);const T0=e.aire>.70;P.cabeza(dt,T0?.04*sin(t*3):.35*(1-e.aire),T0?-.02:1.25);e.onda=.03*(1-e.aire)*(1+sopla);e.fase=t*11;e.parpa=T0?((guino-=dt)<0?(guino=guino<-.12?1.4+random():guino,.1):1):.12}},
   // Listo. Tapón, mareo y media vuelta para verle la cara.
   {dur:1.75,v:12,salta:1.1,entra(){M.sonar('tapon');lleno=1},toma:()=>({ojo:S.L(...(S.alta?[-2.75,1.18,1.35]:[-1.52,1.20,.78])),mira:S.L(0,S.alta?1.05:1.15,S.alta?.36:.40),fov:S.alta?50:46,k:3.5}),
    hace(t,dt,s){const m=1-sv((t-.75)/.3),k=sv((t-.80)/.35);if(t>.95&&s.una('hola'))M.sonar('globito',{tono:1.4,fuerza:.6});return {ladea:.10*sin(t*7)*m-.14*k,giro:.06*sin(t*5.3)*m,cadera:.05*sin(t*7+1)*m,nuca:.05*m,vista:k>.3?[0,.02]:null,cara:{bizca:3*m,ceja:.9,bosteza:.18*m,pasma:.3*m,contenta:1.1*k},mano:dos(mz(.215,.17,k),mz(1.04,1.02,k),mz(.36,.39,k),-1.3,0,.25,'cuenco',.95,.05)}},
    sigue(t,dt){const k=sv((t-.72)/.42);if(t<.72)enBoca(dt,12);else carga.lleva({x:0,y:.055,z:.32-.03*sin(PI*k),rx:-.06,ry:mz(.68,PI,k),k:15},dt);e.aire=1+.10*exp(-t*5)*cos(t*17);P.cabeza(dt,.10*sin(t*2)*k-.16*k,0);e.parpa=t>1.25&&t<1.36||t>1.5&&t<1.6?.1:1}},
   // ¡Cuac!
   {hasta:t=>toques>0&&t-S.tq>(toques>7?.30:.85),pide:'toca',tras:.35,calla:()=>toques>1,v:20,entra(s){s.tq=9},toca(s){if(toques>7)return;toques++;s.tq=s.t;vapr=11;M.sonar('patito',{tono:1+.07*min(4,toques-1),fuerza:1.25});K.golpe(.008);s.coge(o.h,v1.copy(g.position).setY(g.position.y+.2));if(toques===1)M.luego(.12,()=>{if(M.gentio)M.gentio.jalea(o,9,{gesto:['aplaude'],dur:1.2})})},
    hace(t,dt,s){if(!toques&&t>3.2)s.E.pasos[3].toca(s);const u=t-s.tq,r=toques?tramo(u,.10,.24,.7,.85):0;return {ladea:-.10+.03*sin(t*3),agacha:.10*apr,inclina:-.03+.07*apr,nuca:-.10*r,cara:{contenta:1.4,risa:r,ceja:.7+.6*apr,pasma:.9*apr*(1-r),cierra:0},mano:dos(.17-.045*apr,1.02,.39,-1.3,0,.25,'cuenco',.95,.05)}},
    sigue(t,dt){carga.lleva({x:0,y:.055,z:.32,rx:-.06,ry:PI,k:15},dt);e.aire=1+.03*apr;P.cabeza(dt,-.14+.03*sin(t*2.4),-.10*apr);e.parpa=apr>.3?1.25:t%1.9<.1?.1:1}},
   // La válvula. Nadie ha cerrado bien la válvula.
   {dur:2.15,v:14,salta:1.7,entra(s){s.f=g.position.clone();s.q0=g.quaternion.clone();vuelo=0;M.sonar('tapon',{tono:1.5});M.sonar('desinfla',{tono:1.25,fuerza:1.3});M.sonar('pedorreta',{delay:.12,tono:1.3,fuerza:.8});M.sonar('pedorreta',{delay:.95,tono:1.05,fuerza:.55});antes.copy(g.position)},
    toma:()=>({ojo:S.L(...(S.alta?[-.6,1.05,3.9]:[-.9,1.0,3.0])),mira:S.L(0,S.alta?1.30:1.28,0),fov:S.alta?50:52,k:6}),
    hace(t,dt,s){const k=sv(t/.12),c=sv((t-1.75)/.15);return {inclina:-.10*k*(1-c)-.04,nuca:-.18*k*(1-c),giro:.10*sin(t*6),vista:M.vista(...g.position.toArray()),cara:{pasma:1.3*k,bosteza:.40*k,ceja:1.6*k},pies:[{z:-.05*k},{z:.05*k}],mano:z=>pose(z*(.30+.05*sin(t*15+z)),mz(1.0,1.18,k)-.25*c,.20,-2.5,0,z*.3,'abierta',1,.4)}},
    sigue(t,dt,s){const u=min(1,t/1.80),a=2*PI*2.3*u**.9,r=(.15+.95*sin(PI*min(1,u*1.02))**.7)*(u>.93?1-sv((u-.93)/.07):1);v1.set(-r*sin(a)*.95,1.02+1.05*sin(PI*u**.8)+.20*sin(a*1.9)*(1-u),.42*(1-sv(u*2.2))+r*cos(a)*.62);nariz(v2,0);const L=S.L(v1.x,v1.y,v1.z);v1.set(...L);if(t<.18)v1.lerpVectors(s.f,v1.clone(),sv(t/.18));if(u>.86){v2.set(...S.L(0,1.62+.55*(1-((u-.86)/.14)**2),0));v1.lerp(v2,sv((u-.86)/.10))}
     if(t<1.80){g.position.copy(v1);g.quaternion.setFromEuler(e1.set(t*13+sin(t*9),t*17,t*7,'YXZ'));e.aire=max(.02,1-u*1.02);e.onda=.10*u;e.fase=t*40;e.aprieta=.4*abs(sin(t*37))*(1-u);P.cabeza(dt,.6*sin(t*21),1.0*sin(t*17));if((falta-=dt)<0){falta=.035;aire(2,1.1,{x:g.position.x,y:g.position.y,z:g.position.z})}}else sombrero(dt,s)}},
   // De sombrero.
   {dur:1.55,v:17,salta:.8,toma:()=>({ojo:S.L(...(S.alta?[-.30,1.32,2.1]:[-.42,1.30,1.45])),mira:S.L(0,1.30,.05),fov:S.alta?46:46,k:6}),
    hace(t,dt,s){if(t>.62&&s.una('ultimo')){M.sonar('patito',{tono:.62,fuerza:.5});M.sonar('desinfla',{tono:1.9,fuerza:.10})}const r=sv((t-.80)/.15);return {agacha:.10*exp(-t*9),nuca:.02,vista:t<.80?[0,-.62]:null,ladea:.06*r,cara:{ceja:1.5*(1-r)+.5*r,pasma:.8*(1-r),tuerce:.6*(1-r),contenta:1.5*r,risa:.9*r},mano:z=>pose(z*.27,.66,.10,-.2,0,z*.35,'abierta',.9,0)}},sigue(t,dt,s){sombrero(dt,s);e.parpa=t>.62&&t<.80?1:.12}},
   {dur:.34,v:20,salta:9,hace(t){const k=sv(t/.2);return {vista:[0,-.3],cara:{contenta:1.4,risa:.5},mano:z=>z<0?pose(mz(-.27,-.17,k),mz(.66,1.32,k),mz(.10,.13,k),mz(-.2,-2.9,k),0,.1,'pinza',1,.6):null}},sigue(t,dt,s){sombrero(dt,s)}},
   {...alSaco(K,M,g,carga,{escala:1}),entra(s){s.e0=1;carga.suelta();M.sonar('goma',{tono:.9})}}
  ]
  // Encima de la cabeza, caído por los lados y con la cara del pato en el flequillo.
  function sombrero(dt,s){if(!puesto){puesto=1;M.sonar('chof',{fuerza:.8});K.golpe(.012);e.cae=.2;e.vc=9;e.vr=4;aire(6,.7,{x:g.position.x,y:g.position.y,z:g.position.z})}const h=K.player.head;h.updateWorldMatrix(true,false);h.localToWorld(v1.set(0,.392,-.035));g.position.lerp(v1,1-exp(-40*dt));h.getWorldQuaternion(q1);q1.multiply(new T.Quaternion().setFromEuler(e1.set(.16,.10,0,'YXZ')));g.quaternion.slerp(q1,1-exp(-26*dt));e.aire+=(.03-e.aire)*.2;e.aprieta*=.7;e.onda*=.8;e.sobre+=(1-e.sobre)*(1-exp(-16*dt));P.cabeza(dt,.10,1.50)}
  return {empieza(s){S=s},x:o.x-.42,z:o.z,bx:o.x-.42,bz:o.z,g:G,despeja:1.6,pasos,
   llegando:()=>({nuca:.22,cara:{ceja:.7,arquea:.8}}),
   tick(dt){vapr+=(-260*apr-15*vapr)*min(dt,1/30);apr=max(-.3,min(1.1,apr+vapr*min(dt,1/30)));if(lleno&&!vuelo)e.aprieta=max(0,apr)},
   sigue(){P.pon()},
   fin(s,entera){if(s.mio){K.partida.pato=true;K.save()}}}
 }
}
