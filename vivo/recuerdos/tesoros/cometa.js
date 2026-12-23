// La cometa de rombos: se le escapó a alguien y vuela sola, con el carrete clavado en la arena.
// Se escurre a la primera; a la segunda la agarra, y entonces es la cometa la que se la lleva a ella.
import * as T from 'three'
import {crearCometa,crearVuelo} from '../../ratos/cometa.js'
import {coser,rombo} from '../../../juguetes.js'
import {sv,mz,tramo,pose,dos} from '../escenas.js'
import {musica} from '../../sonidos.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI}=Math,LARGO=5.3,VIENTO=PI,ARENA=['#ecd6a4','#e2c48a','#d9b878']
const racha=t=>{const u=t%3.1;return sv((u-.9)/.4)*(1-sv((u-2.3)/.45))}
const v1=new T.Vector3(),v2=new T.Vector3()
musica('cometa',{aire:'vals',ritmo:168,acordes:'F C F',timbre:'flauta',melodia:'C5 1, F5 1, A5 1, C6 2, A5 .5, C6 .5, F6 3'})
// Un carrete de los de playa: dos asas, el hilo y la manivela.
const carrete=M=>{const g=new T.Group(),q=M.prop('Carrete de la cometa',({tubo,sumar,bola})=>{
  tubo('#c98a4b',.0135,[-.125,0,0],[.125,0,0],10);for(const s of [-1,1]){tubo('#ffc72b',.021,[s*.078,0,0],[s*.128,0,0],12);bola('#e8a51c',s*.130,0,0,.020,.020,.020);sumar(new T.CylinderGeometry(.060,.060,.011,22).rotateZ(PI/2),'#ff6147',s*.050,0,0);sumar(new T.CylinderGeometry(.043,.043,.013,22).rotateZ(PI/2),'#cf3b3e',s*.052,0,0)}
  sumar(new T.CylinderGeometry(.038,.038,.092,20).rotateZ(PI/2),'#fff3d2');for(let i=0;i<7;i++)sumar(new T.TorusGeometry(.0385,.0022,5,20).rotateY(PI/2),i%2?'#efdcae':'#fffaf0',-.039+i*.013,0,0)},M.lustre)
 g.add(q);g.giro=q;return g}
export default {
 simbolo:'cometa',texto:'Coger la cometa',icono:'cometa',r:2.3,altura:.9,
 monta(K,M,o){
  o.C=crearCometa(M,{cuerpo:coser(new T.Group(),'Vela de rombos',rombo),talle:[0,-.55,.026],brida:[0,-.074,.146],colores:['#ff6047','#ffdf71','#fffaf3','#0fbdb6'],paso:.088});o.C.g.traverse(q=>{q.castShadow=true})
  o.F=crearVuelo(M);Object.assign(o.F,{L:LARGO,a:.2,e:.8});o.R=carrete(M);K.capa.add(o.R);o.y=M.suelo(o.x,o.z);o.an=new T.Vector3();o.x1=o.x;o.z1=o.z;o.surco=0},
 quita(M,o){o.C.quita();M.quitar(o.R)},
 // El carrete, clavado de canto, da un respingo con cada racha.
 quieta(o,dt,d){const M=o.M_;const t=M.t,ra=racha(t),F=o.F;F.ma=.34*sin(t*.5)+.20*sin(t*1.31);F.me=.80+.14*sin(t*.83)+.12*ra;F.L=LARGO
  const h=ra*max(0,sin(t*21))*.022;o.R.position.set(o.x,o.y+.038+h,o.z);o.R.rotation.set(-.32-.16*ra+.05*sin(t*33)*ra,.10*sin(t*1.7),.09+.07*sin(t*27)*ra,'YXZ')
  if(ra>.6){if(!o.tiron){o.tiron=true;if(d<16){M.sonar('cuerdaTensa',{x:o.x,z:o.z,fuerza:.8});M.sonar('racha',{x:o.x,z:o.z,fuerza:.6})}}if(d<22&&(o.ar=(o.ar||0)-dt)<0){o.ar=.07;M.motas({x:o.x,y:o.y+.03,z:o.z},{n:2,color:ARENA,vel:.4,sube:.5,cae:3,dur:.5,tam:.018,suave:.3,alfa:.9,dir:[0,-1.4]})}}else if(ra<.1)o.tiron=false
  vuela(M,o,dt,ra,1.1)},
 sitio:(M,o)=>{o.M_=M;return null},
 escena(K,M,o){
  const F=o.F,C=o.C,R=o.R;let zc=-.52,z0=0,tira=0,ang=0,trin=0,pasoR=0,alto=0,ra=.6
  const enMano=()=>{M.mano('yo',1).getWorldPosition(v1);M.mano('yo',0).getWorldPosition(v2);R.position.lerpVectors(v1,v2,.5);R.position.y-=.075;R.rotation.set(-.3,K.rumbo,0,'YXZ');R.position.x+=sin(K.rumbo)*.03;R.position.z+=cos(K.rumbo)*.03}
  const arena=(x,z,n=8,o_={})=>M.motas({x,y:M.suelo(x,z)+.03,z},{n,color:ARENA,vel:1.0,sube:1.1,cae:5,roza:.8,dur:.55,tam:.026,suave:.25,ancho:.10,alfa:1,...o_})
  // Dónde está el carrete en la escena, para los pasos en los que aún no lo tiene.
  const suelta=(z,y=.038,g=0)=>{const [x,,Z]=S.L(0,0,z);R.position.set(x,M.suelo(x,Z)+y,Z);R.rotation.set(-.35,PI+g,.1,'YXZ')}
  let S=null;const lado=(x,y,z,[a,b,c],fov,k)=>({ojo:S.L(...(S.alta?[x*1.62,y*1.15,z-.30]:[x,y,z])),mira:S.L(a,b+(S.alta?.16:0),c-(S.alta?.30:0)),fov:S.alta?fov+4:fov,k})
  const pasos=[
   // Al acecho, como un gato.
   {dur:.92,toma:()=>lado(-2.7,.62,.55,[0,.66,.25],44,4),
    hace(t){const k=sv(t/.32),c=tramo(t,.42,.52,.78,.90);return {agacha:.62*k,inclina:.44*k,nuca:-.12*k,cadera:.20*sin(t*24)*c,lado:.018*sin(t*24)*c,cara:{saca:.8*k,ceja:-.35*k,aprieta:.25*k,sesga:0},mano:dos(.17,.40+.02*sin(t*9),.27,-.35,.2,0,'abierta',.95,-.2)}}},
   // Se le escurre de entre las manos.
   {dur:1.05,v:26,
    hace(t,dt,s){const k=sv(t/.12),l=sv((t-.42)/.26),h=max(0,(t-.09)/.30);if(t>.07&&s.una('huye')){M.sonar('cuerdaTensa',{fuerza:1.1});M.sonar('zas',{tono:1.3});M.sonar('racha',{fuerza:.8})}
     const u=min(1,h);z0=.62*sv(u);suelta(z0,.038+.20*4*u*(1-u),u*6.28);if(u>=1&&s.una('bota')){arena(R.position.x,R.position.z,7);M.sonar('arenita',{tono:.9})}
     if(t>.14&&s.una('plas')){const [x,,z]=s.L(0,0,-.05);arena(x,z,16,{vel:1.5});M.sonar('palma',{tono:.7});M.sonar('deslizaArena',{fuerza:.8})}
     return {agacha:mz(.62,1.02,k)-.30*l,inclina:mz(.44,.86,k)-.44*l,nuca:mz(-.12,.10,k)-.46*l,cara:{pasma:.75*l,ceja:-.35*(1-l)+1.1*l,aprieta:.9*k*(1-l),arquea:.5*l},mano:dos(.085+.02*l,mz(.40,.075,k)+.05*l,mz(.27,.50,k)-.05*l,-.2,0,0,'abierta',.85,-.3)}}},
   // Dos pasos y un salto: ahora sí.
   {dur:.66,v:24,toma:()=>lado(-3.3,.74,1.0,[0,.80,.65],46,5),
    hace(t,dt,s){const u=sv(t/.52),y=tramo(t,.20,.32,.36,.50)*.19;zc=mz(-.52,.24,u);s.pon(0,zc,y);if(t<.24)K.anda(3.4,dt);if(t<.40)suelta(.62+.05*sin(t*40)*.2,.038,0);if(t>.40&&s.una('mia')){M.sonar('palma',{tono:1.1});M.sonar('cuerdaTensa',{fuerza:1.3,tono:1.15});const [x,,z]=s.L(0,0,.5);arena(x,z,14)}
     const a=sv((t-.12)/.20);return {agacha:.36+.10*a+.42*sv((t-.38)/.10),inclina:.30+.40*a,nuca:-.10,cara:{aprieta:.6,ceja:-.5,saca:.5*(1-a)},mano:dos(mz(.17,.075,a),mz(.50,.20,a)-.10*sv((t-.36)/.08),mz(.24,.46,a),-.5,0,0,t>.40?'barra':'abierta',.85,-.3),pies:y>.02?[{y:.02,punta:.5,z:-.06},{y:.03,punta:.3,z:.08}]:undefined}},
    sigue(t){if(t>.40)enMano()}},
   // ¡Quien manda es el viento! Tira de ella por la arena y la levanta.
   {dur:2.95,v:18,toma:()=>S.alta?{ojo:S.L(-3.3,.62,zc-2.7),mira:S.L(0,2.05,zc+1.2),fov:62,k:3.4}:{ojo:S.L(-4.5,.55,2.05),mira:S.L(0,1.98,2.35),fov:57,k:3.4},
    hace(t,dt,s){
     F.L=mz(LARGO,4.3,sv(t/.8));const r=sv(t/.16),des=sv((t-.10)/.95),vu=sv((t-1.02)/.32)*(1-sv((t-2.02)/.20)),cae=t>2.02?(t-2.02):0;ra=1
     if(t>1.02&&t<2.2){alto=cae?max(0,alto-(1.4+9*cae)*dt):mz(0,K.prefs.quieto?.16:.50,sv((t-1.02)/.40))+.045*sin(t*9)*vu}else alto=0
     zc=.24+1.25*des+.42*sv((t-1.05)/1.0);s.pon(.10*sin(t*5)*vu,zc,alto)
     if(t<1.02){if((tira-=dt)<0){tira=.045;for(const q of [-.08,.08]){const [x,,z]=s.L(q,0,zc+.17);arena(x,z,3,{vel:.7,sube:1.3,dir:[0,-1.6]})}}if(s.una('desliza')){M.sonar('deslizaArena',{fuerza:1.2});M.sonar('racha')}if(t>.5&&s.una('desliza2'))M.sonar('deslizaArena',{tono:1.15})}
     if(t>1.04&&s.una('sube')){M.sonar('cuerdaTensa',{tono:.8,fuerza:1.3});M.dice('yo','¡Uooooh!',{dur:1.1})}
     if(t>2.03&&alto<=0&&s.una('cae')){M.sonar('brinco',{tono:.8});M.sonar('deslizaArena',{fuerza:.9});const [x,,z]=s.L(0,0,zc);arena(x,z,22,{vel:1.7});K.golpe(.02);s.tc=t}
     const pat=t*15,a=s.tc?exp(-(t-s.tc)*6)*cos((t-s.tc)*9):0,ri=s.tc?sv((t-s.tc-.2)/.2):0
     return {agacha:.36*r*(1-vu)*(s.tc?0:1)+.78*max(0,a)+.06*ri,inclina:(-.34*r*(1-vu)-.10*vu)*(s.tc?0:1)+.30*max(0,a)-.06*ri,nuca:-.26*r*(1-.5*ri)+.1*a,ladea:.09*sin(t*7)*vu,
      cara:{pasma:.55*r*(1-ri)*(s.tc?.4:1)+.4*vu,ceja:1.2*r,aprieta:.4*(1-vu)*r*(1-ri),risa:.95*ri+.25*vu,contenta:1.1*ri},
      pies:vu>.05?[{z:.15*sin(pat)*vu-.02,y:(.05+.06*max(0,cos(pat)))*vu,punta:.55*vu},{z:-.15*sin(pat)*vu-.02,y:(.05+.06*max(0,-cos(pat)))*vu,punta:.55*vu}]:[{z:.17*r*(s.tc?0:1),punta:-.32*r*(s.tc?0:1)},{z:.13*r*(s.tc?0:1),punta:-.32*r*(s.tc?0:1)}],
      mano:dos(.075,mz(mz(.98,1.12,r),1.33,vu)-.26*max(0,a)-.24*ri,mz(mz(.40,.37,r),.15,vu)+.10*ri,mz(-1.7,-2.9,vu)+.8*ri,0,0,'barra',.85,.1)}},
    sigue(){enMano()}},
   // A darle a la manivela: el hilo se va acortando y la cometa protesta.
   {hasta:()=>F.L<=1.0,pide:'manten',calla:s=>s.pulsado,v:26,toma:()=>S.alta?{ojo:S.L(-1.5,.70,zc+2.9),mira:S.L(.05,1.40,zc-.1),fov:56,k:3.6}:{ojo:S.L(-1.75,.52,zc+2.15),mira:S.L(.30,1.42,zc-.05),fov:52,k:3.6},
    hace(t,dt,s){
     ra=racha(M.t);const q=s.pulsado?1:0;s.gas=mz(s.gas||0,q,1-exp(-9*dt));const v=mz(.62,2.15,s.gas)*(1-.40*ra*(1-s.gas));F.L=max(.98,F.L-v*dt);ang-=v*7.5*dt;if((trin-=v*dt)<0){trin=.15;M.sonar('trinquete',{tono:.86+.40*(1-F.L/LARGO),fuerza:.8})}
     const c=M.enMi(C.g.position.x,C.g.position.y,C.g.position.z),h=hypot(c[0],c[2]),sube=atan2(c[1]-1.25,h);return {inclina:-.07-.05*ra,giro:-.07*sin(ang),agacha:.05+.03*sin(ang),nuca:-.36*min(1,sube),vuelve:.5*max(-1,min(1,atan2(c[0],c[2]))),cara:{contenta:.8+.4*s.gas,ceja:.3,aprieta:.35*s.gas,risa:.2,saca:.6*s.gas*(1-ra)},pies:[{z:-.05},{z:.09}],
      mano:z=>z>0?pose(.105,.90,.30,-.9,0,-.2,'barra',.85):pose(-.105+.0*ang,.90+.050*sin(ang),.31+.050*cos(ang),-.9,0,.2,'pinza',.95)}},
    sigue(){M.mano('yo',1).getWorldPosition(v1);const g=K.rumbo;R.position.set(v1.x-cos(g)*.075+sin(g)*.03,v1.y-.055,v1.z+sin(g)*.075+cos(g)*.03);R.rotation.set(0,g,0,'YXZ');R.giro.rotation.x=-ang}},
   // Entre los brazos. Es más grande de lo que parecía.
   {dur:2.05,salta:.7,toma:()=>S.alta?{ojo:S.L(-.55,1.02,zc+2.75),mira:S.L(0,.98,zc),fov:44,k:4.5}:{ojo:S.L(-.75,1.02,zc+2.15),mira:S.L(0,1.0,zc),fov:42,k:4.5},
    entra(s){s.p0=C.g.position.clone();s.q0=C.g.quaternion.clone();M.sonar('papel',{tono:.8});M.quitar(R)},
    hace(t,dt,s){if(t>.24&&s.una('suya')){s.coge(o.h,C.g.position);M.sonar('musica-cometa');M.sonar('risita',{delay:.5})}const k=sv(t/.24),b=sin(t*4.2)*.07*sv((t-.4)/.3);return {ladea:b,tuerce:-b*1.3,agacha:.10*tramo(t,.2,.3,.34,.6),nuca:.05,cara:{contenta:1.5*k,risa:.55*sv((t-.35)/.2),ceja:.8*k,cierra:tramo(t,1.0,1.1,1.5,1.62)},mano:dos(mz(.12,.232,k),mz(.92,.965,k)+.012*sin(t*4.2),.285,-2.15,-.35,.30,'pinza',1.05,.1)}},
    sigue(t,dt,s){const k=sv(t/.28),g=K.rumbo,p=M.pecho('yo');p.localToWorld(v1.set(0,.225,.295));C.g.position.lerpVectors(s.p0,v1,k);M.pecho('yo').getWorldQuaternion(q1);C.g.quaternion.copy(s.q0).slerp(q1,k);C.g.updateMatrixWorld(true)}},
   // Y al aire otra vez, ahora con dueña.
   {dur:.95,salta:9,v:20,
    entra(s){s.p0=C.g.position.clone();s.q0=C.g.quaternion.clone();s.meta=new T.Vector3()},
    hace(t,dt,s){if(t>.26&&s.una('sube')){M.sonar('zas',{tono:1.1});M.sonar('racha',{tono:1.25,fuerza:.9})}const c=tramo(t,0,.18,.20,.32),u=sv((t-.20)/.16);return {agacha:.34*c-.05*u,inclina:.12*c-.10*u,nuca:.10*c-.34*u,giro:.30*u,cara:{contenta:1.3,risa:.5*u,ceja:.8*u},mano:dos(mz(.232,.20,u),mz(.965,1.31,u)-.16*c,mz(.285,.16,u),mz(-2.15,-2.95,u),mz(-.35,0,u),mz(.30,0,u),u>.3?'abierta':'pinza',1,.2)}},
    sigue(t,dt,s){const g=K.rumbo,u=sv((t-.20)/.70);if(t<.20){M.pecho('yo').localToWorld(v1.set(0,.225,.295));C.g.position.copy(v1);M.pecho('yo').getWorldQuaternion(C.g.quaternion)}else{if(!s.sale){s.sale=true;s.p0.copy(C.g.position);s.q0.copy(C.g.quaternion)}s.meta.set(K.p.x+1.10*cos(g)-1.0*sin(g),K.p.y+2.35,K.p.z-1.10*sin(g)-1.0*cos(g));C.g.position.lerpVectors(s.p0,s.meta,u);C.g.position.y+=.55*4*u*(1-u);q1.setFromEuler(e1.set(-.2,g-.2,-.15+.3*sin(t*9)*(1-u),'YXZ'));C.g.quaternion.copy(s.q0).slerp(q1,sv(u*1.4))}C.g.updateMatrixWorld(true)}}
  ]
  return {empieza(s){S=s},x:o.x,z:o.z+.52,bx:o.x,bz:o.z,g:VIENTO,estorba:{x:o.x,z:o.z,r:.45},pasos,
   llegando(){o.f.quieta(o,S?.dt||1/60,1);return {cara:{ceja:.7,contenta:.5},nuca:-.12}},
   sigue(dt,s){const p=s.mio||F.L<=.985;if(!p){ra=mz(ra,s.T>1?racha(M.t):.6,1-exp(-3*dt));F.ma=.28*sin(M.t*1.1)+.22*sin(M.t*2.3);F.me=mz(.84,1.02,alto>0?1:.3)+.10*sin(M.t*1.4);vuela(M,o,dt,.75,F.L>2?.35:.15)}else{o.C.cola(dt,.35,M.t);o.C.ata(null)}},
   fin(s,entera){if(s.mio){K.partida.cometa=true;K.save();K.cometaDesde(C.g.position)}K.guinada=K.rumbo;K.p.y=M.suelo(K.p.x,K.p.z)}}}
}
const q1=new T.Quaternion(),e1=new T.Euler()
// Vuela desde donde esté el carrete y arrastra la cola.
function vuela(M,o,dt,ra,panza){const F=o.F;o.an.copy(o.R.position);F.avanza(dt,M.t,ra);F.coloca(o.C,o.an,VIENTO,M.t);o.C.cola(dt,.5+.6*ra,M.t);o.C.ata(o.an,panza)}
