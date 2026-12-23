// El correo: cinco postales, cinco vecinos y lo que hace cada cual al leer la suya.
import * as T from 'three'
import {monigote,busto} from '../monigotes.js'
import {COLOR as C,cielo,suelo,pino,sobre,sol,mar,palmera} from '../fondos.js'
import {TRASTOS as O,BICHOS} from '../dibujos.js'
const {PI,sin,cos,min,max,round,exp}=Math
const X=239.7,Z=213.4
// Cada postal: a quién, qué dibujo lleva, qué pone y cómo se lo toma.
const CARTAS=[
 {i:3,dibujo:d=>{cielo(d,C.cielo,.7);sol(d,72,54,24);d.raya('M20 84L124 84',C.arena,{g:14})},
  pone:'Ponte crema, que te conozco. Mamá.',luego:[{t:'¡Si ya me la he puesto!',g:'abanica'},{yo:true,t:'Tienes la nariz roja.',g:'senala'},{t:'Ahora vuelvo.',g:'sudor'}]},
 {i:6,dibujo:d=>{cielo(d,C.noche,1);O.guirnalda(d,72,26,2.1);O.nota?.(d,52,66,1);O.nota?.(d,94,62,.9)},
  pone:'¡Os han cogido! Tocáis en las fiestas del pueblo.',al:M=>{M.sonar('musica-correo',{dura:2.2});M.corro(M.vecino(6).p,8,'idle',2.4,[6])},luego:[{t:'¡¡QUE TOCAMOS!!',g:'viva',dura:2.6},{t:'¡Se lo digo a todo el mundo!',g:'abraza'}]},
 {i:12,dibujo:d=>{cielo(d,'#cdeeb8',1);BICHOS.cotorra(d,72,46,1.35)},
  pone:'Tu loro está muy bien. Come de todo. Tu vecina.',luego:[{t:'¡Qué bien!',g:'risa'},{t:'Un momento.',g:'piensa',dura:1.9},{t:'¡Yo no tengo loro!',g:'susto'}]},
 {i:8,dibujo:d=>{cielo(d,'#ffe2b0',1);d.linea('M50 38Q72 6 94 38',{g:3}).forma('M32 40L104 34Q118 48 106 66L34 72Q20 56 32 40Z','#3f9f8a').raya('M46 39L48 70M92 36L94 67',C.amarillo,{g:6}).ovalo(106,50,11,16,'#8fd0b8').linea('M106 50Q112 46 110 54Q104 60 101 50Q102 40 109 41')},
  pone:'Te dejaste la esterilla en la estación. La tengo yo. Carles.',luego:[{t:'Qué cabeza, menos mal que…',g:'suspira'},{t:'¿Y esta de quién es?',g:'susto'}]},
 {i:21,dibujo:d=>{cielo(d,C.tarde,.6);mar(d,.58,1);sol(d,72,50,18);palmera(d,118,92,66)},
  pone:'Verano del 63. ¿Te acuerdas de mí? Aún tengo tu armónica. Rosa.',dura:4.6,luego:[{t:'Rosa…',g:'suspira',dura:2.4},{t:'Se me ha metido algo en el ojo.',g:'gafas',dura:2.6},{t:'Ven aquí.',g:'abraza',dura:2.4}]}
]
const DORSO=d=>{d.linea('M10 26L64 26M10 40L60 40M10 54L66 54M10 68L48 68',{g:1.6,c:'#5a6a9a'}).linea('M74 12L74 84',{g:1.4}).linea('M84 46L128 46M84 58L128 58M84 70L116 70',{g:1.4}).forma('M106 10L130 10L130 34L106 34Z',C.rojo).ovalo(118,22,6,6,C.amarillo)}
let cartera=null,enMano=null,lee=null,pase=null,dela=null
const quedan=e=>CARTAS.filter(c=>!(e.datos.d||[]).includes(c.i))
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
// ── La cartera ── colgando de la mano de Mireia por la correa, por el aire o cruzada en quien reparte.
const MIREIA=11,BOLSA=[-.206,0,.012],BUCLE=.262,cq=new T.Quaternion(),cr=new T.Quaternion(),ce=new T.Euler(),cp=new T.Vector3(),cs=new T.Vector3()
function montar(M){
 if(cartera)return cartera
 cartera=new T.Group();cartera.name='Cartera de correos'
 cartera.puesta=M.prop('Correa de la cartera',({curva})=>{
  curva('#8a5a34',.0105,[[.098,.392,-.022],[.092,.376,.060],[.052,.300,.128],[-.018,.205,.150],[-.092,.105,.140],[-.158,.020,.092],[-.186,-.020,.045]])
  curva('#8a5a34',.0105,[[.098,.392,-.022],[.060,.330,-.085],[-.030,.200,-.110],[-.125,.070,-.085],[-.186,-.015,-.020]])})
 cartera.suelta=M.prop('Correa de la cartera en la mano',({curva})=>{const [x,,z]=BOLSA;curva('#8a5a34',.0105,[[x,-.012,z-.098],[x,.090,z-.092],[x,.205,z-.048],[x,BUCLE,z-.012],[x,BUCLE,z+.012],[x,.205,z+.048],[x,.090,z+.092],[x,-.012,z+.098]])})
 cartera.add(cartera.puesta,cartera.suelta,M.prop('Cartera de correos',({sumar,caja})=>{
  caja('#f0b429',-.206,-.075,.012,.074,.150,.205,.022);caja('#d99a1c',-.247,-.042,.012,.010,.092,.196,.004);caja('#8a5a34',-.2535,-.082,.012,.006,.020,.034,.002)
  sumar(new T.TorusGeometry(.020,.0052,6,18).rotateY(PI/2),'#a8452e',-.2535,-.042,.012);sumar(new T.CylinderGeometry(.004,.011,.026,8).rotateX(PI/2),'#a8452e',-.2535,-.030,-.018)}))
 cartera.papeles=CARTAS.map((c,k)=>{const m=M.lamina('Postal '+c.i,c.dibujo,{w:.158,h:.105,dorso:DORSO,semilla:5+k,alto:96});m.rotation.set(0,PI/2,.05*(k-2));m.position.set(-.214+.009*k,.030+.006*(k%3),.012+.006*(k%2));cartera.add(m);return m})
 return cartera
}
let suPose=null
const posa=(M,o)=>{const b=M.vecino(MIREIA);if(!o&&b.pose.encargo!==suPose){suPose=null;return}M.pose(MIREIA,o);suPose=o}
const correa=puesta=>{cartera.puesta.visible=puesta;cartera.suelta.visible=!puesta;cartera.puesta.scale.setScalar(1);cartera.puesta.position.set(0,0,0)}
// Cruzada en quien reparte.
function cruza(M){montar(M);pase=null;correa(true);M.pecho('yo').add(cartera);cartera.position.set(0,0,0);cartera.rotation.set(0,0,0);cartera.scale.setScalar(1)}
// Con la correa cogida en `p` (mundo), la cara hacia `rumbo` y un balanceo.
function cuelga(p,rumbo,mece=0,cabeza=0){cartera.quaternion.setFromEuler(ce.set(cabeza,rumbo+PI/2,mece,'YXZ'));cartera.position.copy(cp.set(BOLSA[0],BUCLE,BOLSA[2]).applyQuaternion(cartera.quaternion)).negate().add(p)}
// Mientras espera, Mireia la lleva en la izquierda: cuelga a plomo y se mece con lo que hace la mano.
function espera(M,dt,k=1,lejos=0){
 const b=M.vecino(MIREIA),h=M.mano(MIREIA,1),e=b.eyes/1.105;montar(M)
 if(cartera.parent!==h){correa(false);h.add(cartera);cartera.scale.setScalar(1);dela={x:null,v:0,a:0}}
 h.getWorldPosition(cp);if(dela.x!=null&&dt>0){const vx=(cp.x-dela.x)*cos(b.yaw)-(cp.z-dela.z)*sin(b.yaw);dela.v+=(-dela.a*46-dela.v*3.2)*dt-vx*7;dela.a=max(-.6,min(.6,dela.a+dela.v*dt))}dela.x=cp.x;dela.z=cp.z
 h.getWorldQuaternion(cq).invert();cr.setFromEuler(ce.set(0,b.yaw+PI/2+mez(.62,0,lejos),dela.a,'YXZ'));cartera.quaternion.copy(cq).multiply(cr)
 cartera.position.copy(cs.set(BOLSA[0],BUCLE,BOLSA[2]).applyQuaternion(cartera.quaternion)).negate();cartera.position.y-=.052;cartera.position.z-=.024
 posa(M,{inclina:.10*lejos,giro:-.22*lejos,mano:s=>s>0?{k,x:mez(.248,.045,lejos)*e,y:mez(.565,.80,lejos)*e,z:mez(.12,.37,lejos)*e,rx:mez(-.30,-1.10,lejos),ry:mez(.35,.1,lejos),forma:'barra',fuera:.9,alza:-.45}:null})
}
// De su mano a las tuyas, y de un salto por encima de la cabeza hasta la cadera.
const T1=.36,T2=.54,T3=.72,T4=1.08,T5=1.55
function pasa(M,dt){
 const s=pase,{K}=M,t=s.t+=dt,y0=K.p.y
 if(K.motion.speed>.5&&t<T4||K.activo||K.enBici){cruza(M);posa(M,null);if(!K.activo)M.cuerpo(null);return}
 const g=K.rumbo,enMundo=(x,y,z)=>cs.set(K.p.x+x*cos(g)+z*sin(g),y0+y,K.p.z-x*sin(g)+z*cos(g)),pide=sv(t/.30)*(1-sv((t-T4)/.2)),baja=sv((t-T2)/.13)*(1-sv((t-T3)/.09)),sube=sv((t-T3)/.14)*(1-sv((t-T3-.20)/.16))
 if(t<T1)espera(M,dt,1,sv(t/T1))
 else if(t<T3){
  if(!s.coge){s.coge=true;K.scene.attach(cartera);s.p=cartera.position.clone();s.q=cartera.quaternion.clone();M.sonar('cromo',{tono:.7});M.sonar('hojaEntra',{tono:.8,fuerza:.6})}
  const u=sv((t-T1)/(T2-T1));cuelga(enMundo(0,.80-.13*baja,.335),g+PI,.10*sin(t*21)*(1-u));cartera.position.lerpVectors(s.p,cartera.position,u);cartera.quaternion.slerpQuaternions(s.q,cq.copy(cartera.quaternion),u);const f=1-sv((t-T1)/.24)
  posa(M,f>.01?{inclina:.10*f,giro:-.22*f,mano:z=>z>0?{k:f,x:.05,y:.86,z:.40,rx:-1.1,forma:'abierta',fuera:.9,alza:-.45}:null}:null)}
 else{
  if(!s.lanza){s.lanza=true;posa(M,null);correa(true);M.pecho('yo').add(cartera);cartera.scale.setScalar(1);M.sonar('zas',{tono:.75,fuerza:.45})}
  const u=min(1,(t-T3)/(T4-T3)),a=(1-u)*(1-u),b=2*u*(1-u),o=max(0,t-T4),r=exp(-o*9)*(t>T4)
  if(t<T4){cartera.position.set(.206*a-.17*b,.10*a+.98*b,.30*a+.30*b);cartera.rotation.set(-.55*sin(PI*u),PI/2*a,.75*sin(PI*u));const w=1+1.25*sin(PI*min(1,u*1.08));cartera.puesta.scale.set(w,1,w);cartera.puesta.position.y=.20*sin(PI*u)}
  else{if(!s.cae){s.cae=true;correa(true);M.sonar('cromo',{tono:.6});M.sonar('palote',{tono:.55,fuerza:.35});M.humor('yo',{alegria:.8})}cartera.position.set(-.012*r*sin(o*30),-.030*r*cos(o*26),0);cartera.rotation.set(0,0,.16*r*sin(o*24));cartera.scale.set(1+.10*r*cos(o*26),1-.12*r*cos(o*26),1+.10*r*cos(o*26))}
 }
 // Las manos: se tienden, la lanzan y la derecha le da una palmada a la bolsa.
 const o=t-T4,pal=sv(o/.14)*(1-sv((o-.26)/.2)),hun=pal*max(0,sin((o-.06)*17)),rec=t>T4?exp(-o*8)*cos(o*17):0
 M.cuerpo({agacha:.26*baja-.05*sube+.16*max(0,rec),inclina:.05*pide*(1-sube)+.12*baja-.06*sube,nuca:.10*baja-.16*sube+.08*pal,giro:.10*pal,cara:{contenta:.6*pide+.8*(t>T4),ceja:.35*pide+.4*sube},
  mano:z=>t<T4+.02?{k:pide,x:z*mez(.055,.27,sube),y:mez(.735-.13*baja,1.12,sube),z:mez(.30,.10,sube),rx:mez(-1.25,-2.7,sube),rz:-z*mez(.35,-.35,sube),forma:sube>.5?'abierta':'borde',fuera:.9,alza:mez(-.45,.2,sube)}:z<0&&pal>.01?{k:pal,x:-.285+.02*hun,y:.545,z:.075,rx:-.65,ry:-.9,forma:'abierta',fuera:1,alza:-.2}:null})
 if(t>T5){cruza(M);M.cuerpo(null)}
}
const suelta=M=>{if(!cartera)return;M.quitar(cartera);posa(M,null);if(pase){pase=null;M.cuerpo(null)}}
// Con ella al hombro solo se anda repartiendo; si no, la tiene Mireia, si está en su puesto.
function guardia(M,dt,e,r){
 const b=M.vecino(MIREIA),suya=e.estado<2&&!r.activa&&M.dueno(MIREIA)==='correo'&&(b.orden?.espera||b.orden?.vuelve)&&!r.ocupa
 if(suya)espera(M,dt);else if(!r.activa&&cartera?.parent)suelta(M)}
const repinta=e=>cartera?.papeles.forEach((m,k)=>{if(m.parent===cartera)m.visible=!(e.datos.d||[]).includes(CARTAS[k].i)})
function guardarPostal(k){const m=cartera.papeles[k];m.scale.setScalar(1);m.rotation.set(0,PI/2,.05*(k-2));m.position.set(-.214+.009*k,.030+.006*(k%3),.012+.006*(k%2));cartera.add(m);enMano=lee=null}
// Se saca de la cartera, se alarga, la coge, la lee y pasa lo que tenga que pasar.
function dar(M,e,r,k){
 const c=CARTAS[k],b=M.vecino(c.i),m=cartera.papeles[k],mia=M.mano('yo'),nombre=M.K.nombres[c.i]
 M.mandar(c.i,{ruta:null,prestada:true,manosLibres:true})
 M.sonar('hojaEntra',{tono:1.4})
 M.conversa(b,[
  ()=>{M.luego(.30,()=>{if(!M.hablaCon(c.i))return;mia.add(m);m.visible=true;m.position.set(.004,-.128,.020);m.rotation.set(0,0,PI/2);enMano={k,t:0};M.sonar('cromo',{tono:1.2})});return {yo:true,t:'¡Correo para '+nombre+'!',g:'ofrece',dura:1.45}},
  ()=>{enMano=null;lee={k,b,t:0};M.sonar('cromo');M.gesto(c.i,'lee',(c.dura||3.6)+.3);M.humor(c.i,{sorpresa:.6});return {t:c.pone,clase:'carta',dura:c.dura||3.6,voz:false}},
  ()=>{c.al?.(M);return c.luego[0]},...c.luego.slice(1)
 ],()=>{
  guardarPostal(k);e.datos.d=[...(e.datos.d||[]),c.i];repinta(e);M.sonar('pegatina');M.refresca();r.sitios?.[k]?.quitar()
  if(r.suma()>=5)M.luego(.7,()=>{if(r.activa)r.fin({oro:(e.datos.s||0)<=300,marca:round(e.datos.s||0)})})
 },r,()=>guardarPostal(k))
}
const enTiempo=s=>s<60?s+' segundos':(s/60|0)+' min'+(s%60?' '+s%60+' s':'')
export default {
 id:'correo',titulo:'Ha llegado el correo',de:11,donde:'Recepción',picto:'carta',semilla:12,meta:5,manual:true,menos:true,
 puesto:{x:X,z:Z,rumbo:-PI/2},llama:'¡Eh, tú! ¿Tienes un momento?',
 pide:[{t:'Ha llegado el correo y yo no me puedo mover de aquí.',g:'abanica'},{t:'Son cinco postales. ¿Las repartes tú?',g:'ofrece'}],
 recuerda:(M,e)=>'Aún te '+(quedan(e).length>1?'quedan '+quedan(e).length:'queda una')+'. Pregunta por '+M.K.nombres[quedan(e)[0].i]+'.',
 espera:true,gesto:'viva',alegria:'aplaude',
 escribe:n=>'En '+enTiempo(n),dato:e=>'Repartido en '+enTiempo(e.marca),
 icono:d=>{sobre(d,31,35,48,-.14,'#fff3d0')},
 paso:(d,i)=>busto(CARTAS[i].i,'sonrisa')(d),hecho:(e,i)=>(e.datos.d||[]).includes(CARTAS[i].i),
 dibujo:d=>{cielo(d,C.cielo,.60);sol(d,34,34,12);suelo(d,C.tierra,.60);pino(d,286,176,150);pino(d,24,174,104)
  monigote(d,21,{x:226,y:226,h:140,cara:'cerrada',mi:[-38,-46],md:[16,-44]})
  monigote(d,'yo',{x:108,y:228,h:138,cara:'risa',md:[44,-50],mi:[-30,-24],pd:[16,0],pi:[-14,-6]});d.linea('M90 168Q112 176 132 196',{g:4,c:'#8a5a34'}).forma('M118 192L150 188L153 212L121 216Z',C.amarillo).linea('M118 192Q136 206 150 188')
  sobre(d,170,150,34,-.12);sobre(d,150,62,30,.3);sobre(d,204,40,26,-.35);sobre(d,90,48,24,.16);d.linea('M132 74Q124 88 128 100M186 50Q176 58 172 70M78 58Q72 70 76 82',{g:1.6,a:.6})},
 musica:{aire:'marcha',ritmo:126,acordes:'C F C G C',timbre:'silbido',melodia:'G4 .5, C5 .5, E5 .5, G5 1, E5 .5, F5 .5, A5 1, G5 .5, E5 1, D5 .5, E5 .5, D5 .5, B4 .5, C5 2'},
 siempre:true,
 empezar(M,e,r,vuelve){
  const b=M.vecino(MIREIA);if(!vuelve&&cartera&&cartera.parent===M.mano(MIREIA,1)&&M.dist(b.p)<2.6){pase={t:0};M.aguanta(T5)}else{posa(M,null);cruza(M)}repinta(e);r.pon((e.datos.d||[]).length)
  r.sitios=CARTAS.map((c,k)=>(e.datos.d||[]).includes(c.i)?null:M.sitio({x:0,z:-999,r:2.3,prio:-2.9,altura:1.9,icono:'carta',texto:'Dar la postal',permite:()=>r.activa&&!M.hablaCon(),usa:()=>dar(M,e,r,k)}))
 },
 tick(dt,M,e,r){
  if(pase)pasa(M,dt)
  if(!M.hablaCon())e.datos.s=(e.datos.s||0)+dt
  r.sitios.forEach((s,k)=>{if(!s)return;const b=M.vecino(CARTAS[k].i);s.x=b.p.x;s.z=b.p.z})
  if(enMano){enMano.t+=dt;const u=min(1,enMano.t/.22);cartera.papeles[enMano.k].scale.setScalar(1.15*u*(1+.35*sin(PI*u)))}
  if(lee){lee.t+=dt;const m=cartera.papeles[lee.k],u=min(1,lee.t/.3);m.visible=true;m.scale.setScalar(1.15);M.entreManos(lee.b,m,{alto:.055,lejos:.045,tumba:.62*u});m.rotation.y+=PI}
 },
 paseo:true,reserva:(M,e)=>CARTAS.map(c=>c.i),
 objetivo(M,e){let q=null,n=1e9;for(const c of quedan(e)){const b=M.vecino(c.i),d=M.dist(b.p);if(d<n){n=d;q=b}}return q&&n>6?{x:q.p.x,z:q.p.z,nombre:M.K.nombres[q.i]}:null},
 acabar(M,e,r){for(const s of r.sitios||[])s?.quitar();r.sitios=null;suelta(M)},
 fondo(dt,M,e,r){guardia(M,dt,e,r)},
 limpiar(M){pase=enMano=lee=null;suelta(M)}
}
