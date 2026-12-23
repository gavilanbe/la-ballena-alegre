// La última noche: se avisa por megafonía, baja el camping entero a la plaza, se hace una conga
// y, cuando ya no falta nadie, la foto del verano.
import * as T from 'three'
import {monigote} from '../monigotes.js'
import {COLOR as C,cielo,suelo,luna,farol,pino} from '../fondos.js'
import {TRASTOS as O} from '../dibujos.js'
import {crearEscena} from '../escena.js'
import {calles} from '../../pistas.js'
import {ARO} from '../petanca/partida.js'
import {mundo,RUMBO} from '../petanca/pista.js'
import {crearTirador} from '../petanca/postura.js'
import {BAILES} from '../baile.js'
import {fotoGrupo} from '../fotogrupo.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math,mez=(a,b,f)=>a+(b-a)*f,sua=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
const MIREIA=11,MESA={x:240.82,z:215.05,g:PI/2},YO={x:240.36,z:215.05,g:PI/2},ELLA={x:240.05,z:213.75,rumbo:-1.15}
// La plaza, bajo los farolillos
const CENTRO={x:225.6,z:386},ZONA=[221.4,229.7,379.2,397.6],SALIDA=[225.5,395.6]
const SITIOS=[[222.6,392.4],[228.2,389.2],[224.2,388.4],[226.6,385.8],[222.2,386.6],[229.0,384.6],[224.0,383.2],[227.4,381.6],[222.0,380.6],[225.4,379.8],[222.0,396.4],[228.0,394.2]]
// A quién le apetece, por orden. Se cogen los primeros que no anden metidos en otro plan.
const GANAS=[4,13,0,22,15,21,16,6,12,20,14,9,2,1,10,5,7,3,8,23]
const LEMAS=['¡Atención, camping!','Esta noche…','…verbena en la plaza…','…¡y CONGA!']
let j=null
function montar(M){
 const g=new T.Group();g.name='Mesa de megafonía';M.poner(g,MESA.x,MESA.z,0,MESA.g);g.visible=false
 g.add(M.prop('Mesita plegable',({sumar,tubo})=>{sumar(new T.BoxGeometry(.86,.028,.46),'#e9e4d6',0,.690,0);sumar(new T.BoxGeometry(.88,.034,.02),'#8f9aa3',0,.688,.232);sumar(new T.BoxGeometry(.88,.034,.02),'#8f9aa3',0,.688,-.232);for(const s of [-1,1]){sumar(new T.BoxGeometry(.02,.034,.46),'#8f9aa3',s*.432,.688,0);tubo('#a8b2ba',.011,[s*.39,.676,-.19],[s*.39,.012,.19],7);tubo('#a8b2ba',.011,[s*.37,.676,.19],[s*.37,.012,-.19],7)}}))
 g.add(M.prop('Amplificador',({sumar})=>{const c=(w,h,d,q,x,y,z)=>sumar(new T.BoxGeometry(w,h,d),q,x,y,.12-z);c(.36,.17,.24,'#efe6cf',.21,.790,.06);c(.33,.135,.006,'#3a4148',.21,.790,-.062);c(.15,.095,.004,'#c9c2ac',.29,.792,-.066);for(let i=0;i<7;i++)c(.14,.005,.004,'#7a7565',.29,.756+i*.012,-.069);for(let i=0;i<3;i++)sumar(new T.CylinderGeometry(.015,.013,.018,14).rotateX(PI/2),i?'#e9e4d6':'#ffce3a',.075+i*.045,.765,.192);c(.085,.045,.004,'#fff3c4',.115,.822,-.067);c(.34,.012,.22,'#d8ceb4',.21,.880,.06);for(const s of [-1,1])for(const t of [-1,1])sumar(new T.CylinderGeometry(.012,.014,.02,8),'#33383d',.21+s*.15,.712,.06+t*.09)}))
 const aguja=new T.Mesh(new T.BoxGeometry(.002,.034,.002).translate(0,.017,0),new T.MeshBasicMaterial({color:0xd23a2c}));aguja.position.set(.115,.804,.191);g.add(aguja)
 const piloto=new T.Mesh(new T.SphereGeometry(.008,8,6),new T.MeshBasicMaterial({color:'#46130e',toneMapped:false}));piloto.position.set(.185,.835,.187);g.add(piloto)
 g.add(M.prop('Cables del ampli',({curva,sumar})=>{curva('#2b2f33',.007,[[-.03,.716,-.01],[.02,.712,.05],[.10,.712,.02],[.13,.73,.0]]);curva('#2b2f33',.008,[[.34,.75,.0],[.47,.74,-.02],[.50,.40,-.05],[.46,.02,-.02],[.9,.012,.3],[1.55,.012,1.2],[1.84,.012,2.34]]);for(let i=0;i<5;i++)sumar(new T.BoxGeometry(.012,.07,.004),'#5b5a50',.30+i*.022,.80,-.061)}));g.add(M.prop('Micrófono',({sumar,curva})=>{sumar(new T.CylinderGeometry(.066,.075,.030,22),'#2d3338',-.03,.719,-.075);sumar(new T.CylinderGeometry(.058,.062,.008,22),'#4b535a',-.03,.737,-.075);curva('#8d979f',.0062,[[-.03,.735,-.045],[-.03,.83,-.030],[-.03,.905,-.060],[-.03,.945,-.105]]);sumar(new T.CylinderGeometry(.013,.010,.05,12).rotateX(-1.0),'#33383d',-.03,.952,-.122);sumar(new T.SphereGeometry(.027,16,12).scale(1,1,1.16),'#24282c',-.03,.966,-.146)}))
 const boton=M.prop('Botón del micro',({sumar})=>sumar(new T.CylinderGeometry(.020,.022,.014,16),'#e8483c',0,0,0),M.lustre);boton.position.set(-.03,.747,-.092);g.add(boton)
 const diario=M.prop('Periódico',({sumar})=>{for(const s of [-1,1]){// s: la hoja de cada lado. Por dentro columnas; por fuera, la portada y la última.
  const pon=(w,h,q,u,v,cara)=>{const p=new T.PlaneGeometry(w,h);if(cara<0)p.rotateY(PI);p.translate(u*s,v,cara*.0012+(cara<0?-.0008:0));p.rotateY(s*.34);sumar(p,q,0,0,0)}
  pon(.222,.30,'#f6f2e6',.111,0,1);pon(.222,.30,'#f1ecdd',.111,0,-1)
  for(let i=0;i<8;i++)pon(.176,.006,'#9a988f',.111,.112-i*.031,1)
  if(s>0){pon(.186,.032,'#d8402f',.111,.120,-2);pon(.186,.011,'#33363c',.111,.090,-2);pon(.186,.102,'#7fb4d8',.111,.024,-2);pon(.186,.036,'#e9cd8f',.111,-.009,-3);pon(.05,.05,'#ffce3a',.066,.048,-3);for(let i=0;i<4;i++){pon(.086,.006,'#9a988f',.063,-.048-i*.020,-2);pon(.086,.006,'#9a988f',.160,-.048-i*.020,-2)}}
  else{pon(.186,.016,'#33363c',.111,.124,-2);pon(.088,.090,'#8fb98a',.064,.052,-2);for(let i=0;i<5;i++)pon(.084,.006,'#9a988f',.160,.092-i*.020,-2);pon(.186,.060,'#ffce3a',.111,-.052,-2);pon(.13,.014,'#1f55a8',.111,-.052,-3);for(let i=0;i<2;i++)pon(.186,.006,'#9a988f',.111,-.104-i*.018,-2)}}})
 return {M,g,aguja,piloto,boton,diario,bola:M.prop('Bola de Biel',({sumar})=>sumar(new T.SphereGeometry(.046,18,14),'#c3cdd6',0,0,0),M.lustre),tir:crearTirador(1.09)}
}
const quien=(M,L)=>L.find(i=>{const r=M.dueno?.(i);return !r||!M.plan(r)?.activa||r==='noche'})

// ── El micro ── Se mantiene apretado para hablar; mientras, se ve a quién le llega.
function crearAnuncio(M,r){
 const {K}=M,esc=j.escena||=crearEscena(K,{clase:'jMega',salir:()=>K.soltar()}),s={fase:'va',t:0,u:0,k:0,q:0,corte:-1,ap:false,ag:0},x0=K.p.x,z0=K.p.z,cara={ceja:0,contenta:0,cierra:0,aprieta:0,pasma:0,tuerce:0,risa:0}
 const Bi=quien(M,[15,5,2,23]),Fe=quien(M,[21,16,14]),ni=[4,13,0,9,7].filter(i=>quien(M,[i])!=null).slice(0,3),usados=[Bi,Fe,...ni]
 const [bx,bz]=mundo(calles[0],-.30,ARO+.1),PLAYA=[383.4,531.6]
 // Cada corte: quién, dónde, y qué le pasa cuando lo oye.
 const CORTES=[
  {x:bx,z:bz,ojo:g=>[bx+sin(g)*2.5+cos(g)*.75,.98,bz+cos(g)*2.5-sin(g)*.75],mira:[bx,.80,bz],g:RUMBO,fov:42,bocina:{x:-.60,y:.33,z:-1.15,g:-.75},
   antes(){M.plantar(Bi,bx,bz,{rumbo:RUMBO,fijo:true,mira:null,manosLibres:true,espera:true});M.mano(Bi,0).add(j.bola);j.bola.position.set(0,-.090,.056);j.tir.avanza(1,{que:'pesa',t:0});s.tb=0},
   mientras(dt){if(s.tb<1e3&&!s.salto){s.tb+=dt;M.pose(Bi,j.tir.avanza(dt,{que:'pesa',t:s.tb}))}},
   oye(){s.salto=true;M.pose(Bi,null);M.gesto(Bi,'susto',1.5);M.vuela(j.bola,v=>v.set(bx+sin(RUMBO)*.14-cos(RUMBO)*.12,M.suelo(bx,bz)+.10,bz+cos(RUMBO)*.14+sin(RUMBO)*.12),{dur:.42,alto:.10,al(){M.sonar('bolaArena');K.golpe(.03);M.gesto(Bi,'coja',2.4);M.dice(Bi,'¡Ay, ay, ay!',{dur:1.1});M.quitar(j.bola)}})}},
  {x:248.4,z:262.4,ojo:()=>[248.95,1.12,265.1],mira:[248.4,.86,262.4],g:.15,fov:40,bocina:{x:.60,y:.35,z:-1.15,g:2.5},
   antes(){M.plantar(Fe,248.4,262.4,{rumbo:.15,fijo:true,mira:null,manosLibres:true,espera:true});s.lee=0;s.baja=0},
   mientras(dt){s.lee+=dt;const b=M.vecino(Fe),e=b.eyes/1.105,k=s.baja=M.hacia(s.baja,s.pilla?1:0,7,dt),f=s.pilla?s.lee-s.pilla:0
    if(f<1.05){M.pose(Fe,{inclina:.04,nuca:mez(.16,-.05,k),vuelve:k*(f>.35?.38*sin((f-.35)*9):0),cara:{ceja:1.4*k,pasma:.4*k*(f<.5?1:0),contenta:.9*sua((f-.5)/.3)},mano:q=>({k:1,x:q*.185*e,y:mez(1.02,.80,k)*e,z:mez(.32,.30,k)*e,rx:-1.35,rz:q*1.1,forma:'borde',fuera:.8,alza:-.4})});M.entreManos(Fe,j.diario,{alto:.055,lejos:.03});j.diario.rotation.y+=PI}
    else{if(!s.tira){s.tira=true;M.vuela(j.diario,v=>v.set(247.2,1.9,261.0),{dur:.8,alto:.7,giro:9,al:()=>M.quitar(j.diario)});M.sonar('papel');M.sonar('zas')}M.pose(Fe,BAILES[2]((f-1.05)*2.6,e,0))}},
   oye(){s.pilla=s.lee}},
  {x:PLAYA[0],z:PLAYA[1],ojo:()=>[PLAYA[0]+.5,.72,PLAYA[1]-3.1],mira:[PLAYA[0]-.05,.66,PLAYA[1]],g:PI,fov:46,dx:-.34,bocina:{x:-.66,y:.30,z:-1.2,g:-.7},
   antes(){ni.forEach((i,n)=>{const x=PLAYA[0]+[-1.30,-.36,.56][n],z=PLAYA[1]+[.05,.75,.25][n];M.plantar(i,x,z,{rumbo:[1.2,PI,-1.2][n],fijo:true,mira:null,manosLibres:true,espera:true});M.pose(i,{agacha:.95,inclina:.30,cara:{contenta:.7},mano:q=>({k:1,x:q*.12,y:.24+.05*sin(K.t*7+n+q),z:.30,rx:.3,forma:'cuchara',fuera:.8,alza:-.4})})})},
   mientras(){},
   oye(){ni.forEach((i,n)=>{M.pose(i,null);const b=M.vecino(i);M.mandar(i,{ruta:null,rumbo:PI,mira:{x:PLAYA[0],z:PLAYA[1]-3,y:1},espera:true,manosLibres:true});M.gesto(i,'viva',.9);M.dice(i,['¡CONGA!','¡¡CONGAAA!!','¡La conga!'][n],{dur:.9,tarda:.08*n});M.luego(.85+.10*n,()=>{if(s.corte===2)M.ir(i,PLAYA[0]+[-1.9,-.55,1.3][n],PLAYA[1]-7,{v:4.6,mira:null,atraviesa:true})})})}}]
 const pasa=f=>{s.fase=f;s.t=0}
 function corta(n){
  s.corte=n;s.t=0;s.oyo=false;const c=CORTES[n];if(!c){vuelta();return}
  K.player.root.visible=false;K.p.set(c.x-2,M.suelo(c.x,c.z),c.z+(n===2?4:3));c.antes();M.ojoNuevo=true;M.megafono.di(LEMAS[n+1],{dur:60,suena:false,en:{x:c.x,z:c.z,y:2.1,plano:true}});M.sonar('megavoz')}
 function vuelta(){pasa('vuelve');s.corte=-1;M.megafono.calla();M.megafono.enPlano(false);M.quitar(j.bola);M.quitar(j.diario);K.player.root.visible=true;K.p.set(YO.x,M.suelo(YO.x,YO.z),YO.z);K.rumbo=YO.g;M.ojoNuevo=true;for(const i of usados)M.pose(i,null)
  // Los que lo han oído, a la carrera por detrás
  const L=[...ni,...new Set([Fe,...GANAS])].filter((i,n,a)=>a.indexOf(i)===n&&i!==Bi&&quien(M,[i])!=null).slice(0,8);L.push(Bi);s.corren=L;M.tomar(r,L)
  M.luego(.95,()=>{if(s.fin)return;M.sonar('tropel');L.forEach((i,n)=>{const x=234.6+1.9*((n*.618)%1),z=205.2-1.15*n-.5*(n%2);M.plantar(i,x,z,{rumbo:0});if(i===Bi){M.plantar(i,236.4,206.3,{rumbo:0,mira:null});M.luego(.7,()=>{if(s.fin)return;M.ir(i,236.4,230,{v:2.6,mira:null,atraviesa:true});M.gesto(i,'coja',6);M.dice(i,'¡Esperadme!',{tarda:2.5,dur:1.5})})}else M.ir(i,x-.4,230,{v:4.5+.6*((n*.37)%1),mira:null,atraviesa:true})})})}
 return {s,escena:esc,cine:true,despeja:0,con:b=>usados.includes(b.i)||b.i===MIREIA||s.corren?.includes(b.i),tecla:t=>esc.tecla(t),
  abrir(){M.tomar(r,usados);const si=()=>{s.ap=true},no=()=>{s.ap=false};esc.abrir({pulsa:si,suelta:no,tecla:t=>{if(t==='Space'||t==='Enter'||t==='KeyE')si()},levanta:t=>{if(t==='Space'||t==='Enter'||t==='KeyE')no()}});M.desdeAqui();M.mandar(MIREIA,{ruta:null,espera:true,fijo:false,mira:undefined});r.ocupa=true},
  avanzar(dt){
   const p=K.p,f=s.fase,t=s.t+=dt,habla=(f==='habla'||f==='corte')&&s.ap
   if(f==='va'){const u=sua(t/.6);p.x=mez(x0,YO.x,u);p.z=mez(z0,YO.z,u);p.y=M.suelo(p.x,p.z);if(t<.6)K.anda(1.4,dt);K.rumbo+=M.vuelta(YO.g-K.rumbo)*(1-exp(-10*dt));if(t>.75){pasa('listo');M.dice(MIREIA,'Aprieta y habla.',{dur:1.5})}}
   else if(f==='listo'){esc.ensenaSi('manten',dt,1.1);if(s.ap&&t>.15){pasa('habla');M.sonar('micro');M.sonar('acople',{delay:.06});M.gesto(MIREIA,'susto',.9)}}
   else if(f==='habla'){esc.ensenaSi('manten',dt,.8);if(s.ap)s.u+=dt;if(s.u>.62&&!s.dijo){s.dijo=true;M.dice('yo',LEMAS[0],{dur:9});M.megafono.aprieta(true);M.sonar('megavoz',{fuerza:.6})}if(s.u>2.0){M.calla('yo');s.fase='corte';corta(0)}}
   else if(f==='corte'){const c=CORTES[s.corte];esc.ensenaSi('manten',dt,.9);if(s.ap){s.cu=(s.corte===s.cc?s.cu:0)+dt;s.cc=s.corte}else if(s.cc!==s.corte){s.cu=0;s.cc=s.corte}
    c.mientras(dt);if(s.cu>.62&&!s.oyo){s.oyo=true;s.to=0;c.oye()}if(s.oyo)s.to+=dt;if(s.oyo&&s.to>[2.0,2.6,1.75][s.corte])corta(s.corte+1)}
   else if(f==='vuelve'){if(t>.35&&!s.a){s.a=true;M.mirar(YO.x+1,YO.z)}if(t>.55&&!s.b){s.b=true;M.gesto(MIREIA,'asoma',1.2)}if(t>3.4&&!s.c){s.c=true;M.dice(MIREIA,'Creo que te han oído.',{dur:1.9})}if(t>4.6&&!s.d){s.d=true;M.gesto('yo','risa',1.6)}
    if(t>6.5&&!s.fin){s.fin=true;const L=s.corren;K.soltar();r.ocupa=false;r.pon(1);r.guarda();for(const i of L)M.pose(i,null);esaNoche(M,r)}}
   if(habla){M.megafono.aprieta(true);s.son=(s.son||0)-dt;if(s.son<0&&s.u>.62){s.son=1.0;M.sonar('megavoz',{fuerza:s.corte<0?.6:1})}}else if(!s.oyo&&f==='corte')M.megafono.aprieta(false)
   // El cuerpo: inclinación hacia el micro, dedo en el botón
   const e=f==='listo'||f==='habla'?1:f==='vuelve'?1-sua((t-.3)/.4):0;s.k=M.hacia(s.k,e,9,dt);const a=s.k*(f==='habla'&&s.ap?1:.35),q=f==='habla'&&s.ap&&s.u>.62?abs(sin(K.t*13))*abs(sin(K.t*4.7)):0,ac=f==='habla'&&s.u>.05&&s.u<.55&&s.ap?1:0;s.ac=M.hacia(s.ac||0,ac,16,dt)
   const ob=f==='vuelve'?{pasma:t>1.0&&t<3.2?.55:0,ceja:t>.9?1:.2,contenta:t>4.4?1.2:.2}:{ceja:.4*s.k+.4*q,risa:.95*q,contenta:.6*s.k,cierra:.9*s.ac,aprieta:.8*s.ac};for(const n in cara)cara[n]=M.hacia(cara[n],ob[n]||0,n==='risa'?30:13,dt)
   j.boton.position.y=.747-.007*(s.ap?1:0);j.piloto.material.color.set(habla?'#ff4030':'#46130e');j.aguja.rotation.z=.75-1.35*(habla?.35+.5*q+.1*random():0)
   if(f!=='corte')M.cuerpo({agacha:.03*s.k,inclina:.10*s.k+.10*a-.13*s.ac,nuca:-.03*a+.08*s.ac,fondo:.012*a,vuelve:f==='vuelve'&&t>.5?-.55*sua((t-.5)/.3)*(1-sua((t-5.6)/.4)):0,cara,mano:z=>z<0?{k:s.k,x:.02,y:.775-.012*(s.ap?1:0),z:.345,rx:-.25,forma:'pinza',fuera:.7,alza:-.5}:{k:s.k,x:mez(.20,.12,s.ac),y:mez(.73,1.16,s.ac),z:mez(.31,.17,s.ac),rx:mez(-.2,-2.5,s.ac),forma:'reposo',fuera:.7,alza:-.45}})
   return 'idle'},
  encuadrar(a,dt){const alto=K.camera.aspect<1
   if(s.fase==='corte'){const c=CORTES[s.corte],y=M.suelo(c.x,c.z),o=c.ojo(c.g),m=c.mira,l=alto?1.35:1,d=alto?c.dx||0:0,e=[m[0]+d+(o[0]-m[0])*l,y+o[1],m[2]+(o[2]-m[2])*l];M.camara(e,[m[0]+d,y+m[1],m[2]],{fov:alto?c.fov+12:c.fov,dt,k:s.t<.02?1e4:.6});M.megafono.enPlano(true,alto?{...c.bocina,x:c.bocina.x*.52,y:c.bocina.y*1.25}:c.bocina)}
   else{const y=M.suelo(YO.x,YO.z),v=s.fase==='vuelve'?1:0;M.camara(alto?[242.55,y+1.34,216.35]:[242.5,y+1.26,216.0],alto?[240.25,y+.98,214.75]:[mez(240.4,239.4,v),y+(v?.98:.96),mez(214.72,215.0,v)],{fov:alto?62:47,dt,k:v?9:4.2})}},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente();M.megafono.calla();M.megafono.enPlano(false);M.quitar(j.bola);M.quitar(j.diario);K.player.root.visible=true;if(!s.fin){r.ocupa=false;K.p.set(YO.x,M.suelo(YO.x,YO.z),YO.z);const L=[...usados,...(s.corren||[])];for(const i of L)M.pose(i,null);M.devolver(r,L)}}}
}
// ── Esa noche ── Se pasa la página y ya están todos bajo los farolillos.
function esaNoche(M,r){
 M.pasar({texto:'Esa noche…',dibujo:d=>{luna(d,168,30,15);for(const [x,y] of [[34,22],[62,46],[140,16],[116,40],[20,60]])d.punto(x,y,1.9,'#ffd84a');d.linea('M6 58Q70 96 104 78T196 62',{g:2.4});farol(d,44,92,12,C.rojo);farol(d,86,98,12,C.amarillo);farol(d,128,90,12,C.azul);farol(d,166,82,11,C.verde)},pausa:1.5,
  medio(){if(!r.activa)return;M.K.p.set(SALIDA[0],M.suelo(...SALIDA),SALIDA[1]);M.K.rumbo=PI;M.K.anochecer(true);M.cierraNoche(CENTRO);prepara(M,r);baila(M,r)}})}
function prepara(M,r){
 const L=GANAS.filter(i=>quien(M,[i])!=null).slice(0,13);r.gente=L;M.tomar(r,[...L,MIREIA])
 M.plantar(MIREIA,224.4,394.4,{rumbo:.5,espera:true,mira:undefined,manosLibres:true});r.ocupa=true
 const ult=L[12];if(ult!=null)M.plantar(ult,220.55,398.3,{rumbo:2.4,espera:true,mira:null,manosLibres:true})}
function baila(M,r){
 const {K}=M,{e}=r,G=r.gente.slice(0,12),s={t:0,fase:'abre'}
 const plano=(dt,c)=>{const alto=K.camera.aspect<1,y=M.suelo(CENTRO.x,CENTRO.z)
   if(s.fase==='abre'){const u=sua(s.t/3.2);M.camara([mez(222.4,224.6,u),y+mez(.55,2.1,u),mez(397.2,399.4,u)],[mez(226.8,225.6,u),y+mez(1.9,.95,u),mez(384,388,u)],{fov:alto?72:54,dt,k:s.t<.05?1e4:5})}
   else{const p=K.p,g=K.rumbo,a=s.t<4.4;if(a){const q=g+.42;M.camara([p.x+sin(q)*(alto?3.3:2.75),p.y+.72,p.z+cos(q)*(alto?3.3:2.75)],[p.x-sin(g)*.5,p.y+(alto?.95:.92),p.z-cos(g)*.5],{fov:alto?58:46,dt,k:s.cam===1?9:(s.cam=1,1e4)})}else M.camara([225.6,y+(alto?5.7:5.9),393.3],[225.6,y+.3,alto?387.6:387.1],{fov:alto?86:63,dt,k:s.cam===2?3:(s.cam=2,1e4)})}}
 M.conga.compas.para();M.conga.prepara({gente:G.map((i,n)=>({i,x:SITIOS[n][0],z:SITIOS[n][1],g:random()*6,estilo:n%4,mira:{x:CENTRO.x,z:CENTRO.z+3}})),zona:ZONA,capas:3,con:b=>b.i===MIREIA||b.i===r.gente[12],
  // De entrada, la plaza desde el suelo; al final, una vuelta entera con la fila completa.
  guion:()=>null,vGuion:1.5,
  plano,
  tick(dt,c){
   s.t+=dt
   // Quien mira desde el borde también se mueve
   if(s.fase!=='abre'){const B=M.conga.compas.b;if(!M.vecino(MIREIA).orden?.ruta)M.pose(MIREIA,BAILES[0](B,M.vecino(MIREIA).eyes/1.105,.5));if(r.gente[12]!=null)M.pose(r.gente[12],BAILES[1](B,M.vecino(r.gente[12]).eyes/1.105,0))}
   if(s.fase==='abre'){if(s.t>1.0&&!s.a){s.a=true;M.dice(MIREIA,'¡Ahí está! ¡La voz del camping!',{dur:1.9})}if(s.t>3.1&&!s.b){s.b=true;M.dice(MIREIA,'¡Venga! ¡Tú delante!',{dur:1.7});M.gesto(MIREIA,'ofrece',1.4)}if(s.t>3.7){s.fase='juega';c.guion=c.plano=null;delete c.capas;c.t=0;M.desdeAqui();M.ir(MIREIA,220.55,396.7,{v:1.5,mira:null,atraviesa:true,al:()=>M.mandar(MIREIA,{ruta:null,espera:true,manosLibres:true,mira:null,rumbo:2.2})})}}
   else if(s.fase==='toda'){if(s.t>8.6&&!s.fin){s.fin=true;K.soltar();foto(M,r)}}},
  alUnir(q,n){r.k=n;M.mide();if(n===1)M.dice(q.i,'¡Me agarro!',{dur:1.1});else if(n===6)M.dice(q.i,'¡Esto no se para!',{dur:1.2});else if(n===11)M.dice(MIREIA,'¡Falta uno!',{dur:1.2})
   if(n===G.length)M.luego(1.1,()=>{const c=M.conga.s;if(!c||s.fase==='toda')return;s.fase='toda';s.t=0;c.vGuion=1.55;c.plano=plano;c.guion=()=>{const p=K.p,dx=p.x-225.6,dz=p.z-388,d=hypot(dx,dz)||1,g=atan2(dx,dz)+PI/2;return g+M.lim((d-3.15)*.75,-1.1,1.1)};r.pon(2);r.guarda();for(let i=0;i<4;i++)M.luego(.12*i,()=>M.dice(G[i*3],'¡CONGAAA!',{dur:1.2,voz:i<2}));M.sonar('palote')})},
  alSoltar(L){e.datos.r=(e.datos.r||0)+1;M.mide();M.dice(L[0].i,M.elige(['¡Que me sueltooo!','¡Eh, por ahí no!','¡Se ha roto!']),{dur:1.4})},
  alCerrar(){if(s.fin)return;suelta(M,r);r.pon(1);if(r.activa){M.K.p.set(225.5,M.suelo(225.5,398.4),398.4)}}})
 M.conga.empieza();K.motor(M.conga.motor,'');M.ojoNuevo=true
}
// ── La foto ── Los altos en el banco, los peques delante y un hueco en medio.
function foto(M,r){
 const L=[...r.gente,MIREIA].sort((a,b)=>M.vecino(a).eyes-M.vecino(b).eyes),X=226.3,Zc=381.65,del=L.slice(0,4),alt=L.slice(-5),med=L.slice(4,-5),gente=[]
 const GEST={15:'bigote',21:'jarras',16:'abraza',6:'viva',12:'fuerza',20:'palmas',14:'puno',2:'mofletes',1:'grita',10:'viva',5:'asoma',7:'botes',3:'mordisco',8:'risa',23:'reverencia',11:'manos'}
 del.forEach((i,n)=>gente.push({i,x:X+[-1.26,-.42,.42,1.26][n],z:Zc+.72,agacha:.80,gesto:'viva'}));alt.forEach((i,n)=>gente.push({i,x:X+(n-2)*.74,z:Zc-.66,y:.40,gesto:GEST[i]||'viva'}))
 const h=med.length+1,m=h>>1;let n=0;for(let k=0;k<h;k++){const x=X+(k-(h-1)/2)*.76;if(k===m)j.hueco=[x,Zc];else{const i=med[n++];gente.push({i,x,z:Zc,gesto:GEST[i]||'viva'})}}
 M.conga.suelta();banco(M,true);const y=M.suelo(X,Zc)
 M.retratoGrupo.empieza({x:X,z:Zc,g:0,gente,quien:MIREIA,hueco:j.hueco,yo:[X+.05,Zc+7.05],tripode:[X+.05,Zc+6.35],ojo:{x:X,z:Zc+6.4,y:y+1.2},foto:[[X+.05,y+1.24,Zc+6.24],[X,y+.95,Zc],33],
  lente:(alto,f)=>f==='foto'?(alto?[[X,y+1.35,Zc+6.5],[X,y+.9,Zc],78]:[[X+.05,y+1.22,Zc+5],[X,y+.98,Zc],43]):f==='detras'?(alto?[[X+.85,y+2.35,Zc+9.9],[X+.05,y+.95,Zc+1],62]:[[X+1.45,y+2.02,Zc+9.8],[X+.12,y+.86,Zc],41]):(alto?[[X+.5,y+2.05,Zc+8.1],[X,y+.75,Zc],66]:[[X+.95,y+1.75,Zc+7.5],[X-.1,y+.78,Zc],50]),
  alDejar(){banco(M,false);suelta(M,r);r.pon(1)},
  alAcabar(){banco(M,false);r.pon(3);siguenBailando(M,r,gente);r.fin({oro:!(r.e.datos.r>0)})}})
 M.dice(MIREIA,'¡La foto! ¡Todo el mundo quieto!',{tarda:.4,dur:1.8})
}
function banco(M,si){j.banco||=M.prop('Banco de la foto',({sumar})=>{for(let i=0;i<3;i++)sumar(new T.BoxGeometry(4.0,.045,.125),i%2?'#c18a52':'#b57d47',0,.377,-.14+i*.14);for(const x of [-1.7,0,1.7]){sumar(new T.BoxGeometry(.34,.355,.36),'#e2b24a',x,.178,0);sumar(new T.BoxGeometry(.35,.05,.37),'#2f6fb0',x,.10,0);sumar(new T.BoxGeometry(.35,.05,.37),'#2f6fb0',x,.27,0)}});if(si)M.poner(j.banco,226.3,380.99);else M.quitar(j.banco)}
// La fiesta sigue mientras se colorea la hoja.
function siguenBailando(M,r,gente){
 const {K}=M;K.p.set(225.6,M.suelo(225.6,389.2),389.2);K.rumbo=0
 M.conga.prepara({gente:gente.filter(o=>o.i!==MIREIA).map((o,n)=>{const a=PI+(n/(gente.length-2)-.5)*3.5,d=2.3+1.0*(n%2);return {i:o.i,x:225.6+sin(a)*d,z:389.2+cos(a)*d,g:a+PI,estilo:n%4,mira:{x:225.6,z:392.5}}}),capas:2});M.plantar(MIREIA,226.9,389.0,{rumbo:.2,espera:true,manosLibres:true});r.baila=r.ocupa=true}
function suelta(M,r){M.conga.suelta();r.ocupa=false;r.baila=false;if(!r.gente)return;for(const i of [...r.gente,MIREIA])M.pose(i,null);M.devolver(r,r.gente);r.gente=null;M.mandar(MIREIA,{ruta:null,espera:false})}

export default {
 id:'noche',titulo:'La última noche',de:MIREIA,donde:'Recepción',picto:'altavoz',semilla:41,meta:3,manual:true,repite:true,espera:true,siempre:true,frente:0,tras:['correo','farolillos'],
 si:(M,V)=>Object.values(V.planes).filter(e=>e.estado===2).length>=5,
 puesto:ELLA,llama:'¡Eh! ¡Que esto se acaba!',
 pide:[{t:'Mañana media gente se va a casa.',g:'suspira'},{t:'Habrá que despedirse bien. Tú tienes voz, ¿no?',g:'ofrece'}],
 otra:[{t:'¿Otra última noche?',g:'risa'}],
 recuerda:(M,e)=>e.n<1?'El micro está en la mesa.':'¡Todo el mundo está en la plaza!',
 gesto:'viva',alegria:'viva',dato:e=>e.oro?'Sin romper la fila':'',
 icono:d=>{O.altavoz(d,32,34,1.1)},
 paso:(d,i)=>{if(!i)O.altavoz(d,32,34,1.05);else if(i===1){monigote(d,4,{x:50,y:56,h:40,cara:'risa',mi:[-13,-24]});monigote(d,13,{x:33,y:57,h:40,cara:'risa',mi:[-13,-24]});monigote(d,'yo',{x:15,y:58,h:42,cara:'grito',mi:[-12,-32],md:[8,-30],pi:[-10,-6]})}else d.forma('M8 16L56 16L56 52L8 52Z','#fffdf4').forma('M13 21L51 21L51 43L13 43Z',C.noche).ovalo(24,36,5,5.4,C.naranja).ovalo(33,33,5,5.4,C.amarillo).ovalo(42,36,5,5.4,C.rojo)},
 dibujo:d=>{cielo(d,C.noche,.72);luna(d,282,32,14);for(const [x,y] of [[24,20],[70,34],[128,14],[176,30],[236,18]])d.punto(x,y,1.8,'#fff2b0');suelo(d,'#c9a27c',.70);pino(d,306,178,118)
  d.linea('M-4 46Q90 92 190 62T326 50',{g:2.4});farol(d,40,74,14,C.rojo);farol(d,96,84,14,C.amarillo);farol(d,152,80,14,C.azul);farol(d,210,66,14,C.verde);farol(d,262,62,13,C.rosa||'#ff86c0')
  const fila=[[4,96,'risa'],[13,96,'grito'],[15,132,'risa'],[22,98,'risa']];fila.reverse().forEach(([i,h,c],n)=>monigote(d,i,{x:276-n*48,y:222+(n%2)*4,h,cara:c,mi:[-38,-h*.62],md:[-24,-h*.60],pi:n%2?[-16,-10]:[-6,0],pd:[8,0]}))
  monigote(d,'yo',{x:78,y:228,h:118,cara:'grito',mi:[-34,-96],md:[22,-104],pi:[-22,-14],pd:[8,0]});d.ovalo(38,126,9,7,C.rojo).ovalo(108,116,9,7,C.azul).linea('M30 150L20 144M34 112L26 102M118 104L128 96',{g:2})},
 musica:{aire:'marcha',ritmo:124,acordes:'C F G7 C',timbre:'acordeon',melodia:'G4 .5, C5 .5, E5 .5, C5 .5, F5 .5, A5 .5, G5 1, F5 .5, D5 .5, B4 .5, D5 .5, E5 .5, D5 .5, C5 1, E5 .5, E5 .5, G5 .5, E5 .5, A5 .5, G5 .5, F5 1, G5 .5, F5 .5, D5 .5, B4 .5, C5 2'},
 foto:()=>fotoGrupo(),
 preparar(M){j=montar(M)},
 empezar(M,e,r,vuelve){
  e.datos.r=0;j.g.visible=true
  r.micro=M.sitio({x:YO.x-.2,z:YO.z,r:2.0,prio:-3,texto:'Hablar por megafonía',icono:'altavoz',altura:1.1,permite:()=>r.activa&&e.n<1&&!M.hablaCon(),usa:()=>{const m=crearAnuncio(M,r);M.K.motor(m,'');m.abrir()}})
  r.plaza=M.sitio({x:SALIDA[0],z:SALIDA[1],r:4.5,prio:-3,texto:'¡A la conga!',icono:'baile',altura:1.6,permite:()=>r.activa&&e.n>=1&&!M.pasar.en,usa:()=>esaNoche(M,r)})},
 tick(dt,M,e,r){j.g.visible=true;this.fondo(dt,M,e,r)},
 fondo(dt,M,e,r){
  // Los farolillos dan en la cara de quien celebra, venga de donde venga la cámara.
  if(r.baila||M.retratoGrupo.s||M.conga.s?.plano){const c=M.K.camera.position,p=M.K.p,a=atan2(c.x-p.x,c.z-p.z);M.alumbra(.92,'#ffdcb0',[sin(a)*.8,.9,cos(a)*.8],3.3)}
  if(j)j.g.visible=e.estado===2||r.sitio?.permite?.()||false;if(r.baila){if(!M.K.activo)M.conga.avanza(dt,M.celebrando?0:.8);if(M.dist(CENTRO)>24){suelta(M,r)}}},
 objetivo(M,e){if(M.K.activo||M.pasar.en)return null;return e.n<1?M.dist(YO)>4?{x:YO.x,z:YO.z,nombre:'El micro'}:null:M.dist(CENTRO)>13?{x:SALIDA[0],z:SALIDA[1],nombre:'La plaza'}:null},
 acabar(M,e,r,bien){r.micro?.quitar();r.plaza?.quitar();r.micro=r.plaza=null;if(!bien)suelta(M,r)},
 limpiar(M,e,r){if(!j)return;suelta(M,r);M.retratoGrupo.limpiar();M.pasar.quita();banco(M,false)}
}
