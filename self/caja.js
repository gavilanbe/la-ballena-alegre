// La caja de Montse: mira tu bandeja, teclea plato a plato, y el visor lo va cantando. Se paga con
// el billete doblado que traes en la mano, y siempre cae un caramelo.
import * as T from 'three'
import {suave,mez} from './formas.js'
import {espera,durante,hasta} from './mando.js'
import {agarra} from './linea.js'
import {rueda,ruedaHasta} from './rail.js'
import {PLATOS,CAJA,RAIL,SUELO} from './medidas.js'
const {max,sin,cos,PI,random,abs}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),H=PI/2,elige=L=>L[random()*L.length|0],eur=v=>v.toFixed(2).replace('.',',')
const arco=(a,b,alto,u,o)=>o.set(mez(a.x,b.x,u),mez(a.y,b.y,u)+4*alto*u*(1-u),mez(a.z,b.z,u))
// ── El visor ── Letras verdes de cristal líquido: qué es y cuánto. Solo se pinta cuando cambia.
export function crearVisor(raiz,sitio){
 const l=document.createElement('canvas');l.width=320;l.height=124;const c=l.getContext('2d'),t=new T.CanvasTexture(l);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.235,.091),new T.MeshBasicMaterial({map:t,toneMapped:false}));m.name='Visor de la caja';m.position.set(...sitio);m.rotation.y=H;raiz.add(m);let era=''
 const pon=(a,b='',fuerte=false)=>{const k=a+b+fuerte;if(k===era)return;era=k;c.fillStyle='#0c1a14';c.fillRect(0,0,320,124);c.fillStyle='#10271d';for(let y=0;y<124;y+=4)c.fillRect(0,y,320,1);c.shadowColor='#5dff9c';c.shadowBlur=7;c.fillStyle=fuerte?'#c8ffd9':'#7dffb0';c.textAlign='left';c.font='700 33px "Courier New",monospace';c.fillText(a.toUpperCase().slice(0,14),14,42,292);c.textAlign='right';c.font=`700 ${fuerte?62:56}px "Courier New",monospace`;c.fillText(b,306,104,288);c.shadowBlur=0;t.needsUpdate=true}
 pon('Bon dia','::');return {malla:m,pon}}

// Donde va la mano a por el billete y con la vuelta: al bolsillo, fuera de cuadro.
const BOLSILLO={x:-.44,y:.66,f:'puño',toma:true,rx:-1.2,ry:.1,v:13}
const DICE={2:['Paella de Puri. Buen ojo.','¿Con alioli? No, que luego hablas.'],1:['Gazpachito, muy bien.','Con este calor, lo mejor.'],0:['¡Verdura! Que lo vea tu madre.'],6:['¿Macarrones? Te van a volar.'],3:['Tortilla. Con cebolla, claro.'],7:['¡Croquetas! Se han acabado tres veces hoy.'],8:['Pollo, con los dedos, ¿eh?'],5:['Cuidado con el flan, que baila.'],4:['Sandía. Las pipas, al plato.'],9:['Corre, que se deshace.'],10:['Y el panecillo.'],11:['¡Burbujas!']}
export function*caja(q){
 const {B,G,V:R,mando:m,trastos:t,visor,M}=q,u=G.montse,z=CAJA.z,L=[...B.platos].sort((a,b)=>PLATOS[a.id].tramo-PLATOS[b.id].tramo);agarra(q);M.calla();u.manda=true;u.camino=null;if(abs(u.x-CAJA.x)>.7||abs(u.z-z)>.7)u.pon(CAJA.x,z,PI/2),u.y=SUELO+.07;u.baja=.40;u.pose.inclina=.14;q.cerca=-.15;q.plano([-.29,1.60,z+.04],[-1.49,1.125,z],{k:3.2,fov:62});yield*ruedaHasta(q,z)
 // Parada en la caja, el cuerpo se arrima o se aparta según lo que toque: al pagar, de puntillas sobre el raíl.
 const cuerpo=m.guion(function*(){while(true)rueda(q,yield,0)}())
 const oj=V(-1,1.35,z),dedo={f:'indice',rx:-.95,ry:.1,v:19,x:-1.80,y:1.235,z:4.86},otra={f:'abierta',rx:-.3,v:10,x:-1.955,y:1.045,z:z-.25};u.mira=()=>oj;u.mano(0,dedo);u.mano(1,otra);Object.assign(u.cara,{contenta:1.7,arquea:.05,ceja:.5})
 u.dice(M,R.n>0?elige(['¡Otra vez por aquí! Qué alegría.','¡Mírala! Ya tienes sitio fijo.']):elige(['A ver qué llevamos por aquí…','¡Hola, guapa! A ver, a ver…']),{dur:1.5});let suma=0;visor.pon('La Ballena','0,00');yield*espera(.55)
 // Plato a plato: lo mira, lo busca con el dedo y lo canta el visor. Con la tecla apretada, más deprisa.
 for(const [i,p] of L.entries()){const w=B.punto(...Object.values(B.sitio(p.hueco)),V()),prisa=()=>(q.aprieta?.52:1)*(i>3?.8:1);oj.copy(w).setY(w.y+.05);p.golpe(.55);m.aplasta(p.grupo,.22);yield*espera(.20*prisa());oj.set(-1.74,1.19,4.88);dedo.z=4.79+.045*(p.id%4);dedo.x=-1.82+.03*(p.id%3);dedo.y=1.196;yield*espera(.085);q.suena('tecla',{tono:.92+.05*(i%4)});suma+=p.precio;visor.pon(PLATOS[p.id].nombre,eur(p.precio));dedo.y=1.245;if(i===0||p.id===5||p.k>1.9)u.dice(M,p.k>1.9?elige(['¿Y esta montaña? ¡Te la cobro como una!','¡Madre mía, Puri te quiere bien!']):elige(DICE[p.id]),{dur:1.5});yield*espera(.17*prisa())}
 if(q.mojado&&L.length)u.dice(M,'Y el mantel remojado, de regalo.',{dur:1.6})
 dedo.x=-1.70;dedo.z=4.93;dedo.y=1.196;yield*espera(.13);q.suena('total');q.suma=suma;q.tiembla(.35);visor.pon(L.length?'Total':'Pan y agua',eur(suma),true);m.aplasta(visor.malla,.4);dedo.y=1.28;yield*espera(.22)
 if(!L.length){u.dice(M,elige(['¿Solo la bandeja? ¡Eso es gratis!','Pues sí que tienes hambre, hija.']),{dur:1.8});yield*espera(.9)}else{
  // El billete que te ha dado tu madre, doblado: del bolsillo, por encima de la bandeja y del canto, al platillo.
  const [px,pz]=CAJA.platillo,n=t.billete,c=t.moneda,o={f:'pinza',toma:true,rx:-.95,v:11,x:-.88,y:1.16,z:z+.16,fijo:1.16};q.cerca=-.54;m.cuerpo.inclina=.20;q.plano([-.47,1.555,z+.17],[-1.55,1.285,z+.115],{k:4,fov:49});yield*m.lleva(0,{...BOLSILLO,z:z-.20},.10,.24);n.visible=true;m.mano(0,()=>{o.y=o.fijo??1.125+.010*sin(q.t*3);return o});const pega=()=>{const a=m.en(0);n.position.set(a.x-.026,a.y-.002,a.z);n.rotation.set(0,H+.12,.10*sin(q.t*2.2),'YXZ')},suelta=m.pega(pega);oj.set(px,1.05,pz);q.suena('papelito',{fuerza:.5},true);yield*hasta(()=>m.falta(0)<.10,.45);o.x=px+.026;o.z=pz;o.fijo=null
  yield*q.pide([{x:px,y:1.05,z:pz,r:.17},{bandeja:true,x:RAIL.x,y:RAIL.y,z,r:.24,prio:.1}],{tras:1.1});o.fijo=1.043;yield*hasta(()=>m.falta(0)<.006,.34);suelta();q.suena('papelito',{},true);const a=n.position.clone(),b=V(px,1.0335,pz);m.guion(durante(.24,u=>{const k=1-u;n.position.set(mez(a.x,b.x,suave(u)),b.y+(a.y-b.y)*k*k+.004*sin(u*16)*k,mez(a.z,b.z,suave(u)));n.rotation.set(.18*k*sin(u*14),H+.12+.25*u,0,'YXZ')}));o.fijo=1.16;o.x=px+.14;yield*espera(.24);agarra(q);m.cuerpo.inclina=.08
  // Montse lo recoge, lo estira de un tirón, cajón, y la vuelta: baila antes de tumbarse.
  const vuelta=max(0,20-suma);u.pose.inclina=.46;Object.assign(dedo,{f:'pinza',x:px-.085,y:1.060,z:pz-.015,rx:-1.0});oj.set(px-.1,1.10,pz);yield*espera(.27);const lleva=m.guion(function*(){while(true){const h=u.manos[0].p;n.position.set(h.x+.066,h.y-.010,h.z+.004);n.rotation.set(0,H+.3,0);yield}}());u.pose.inclina=.14;Object.assign(dedo,{x:-1.84,y:1.20,z:4.99});q.suena('mantel',{fuerza:.7,tono:1.5});yield*espera(.20);Object.assign(dedo,{x:-1.88,y:1.09,z:4.92});q.suena('cajon');yield*espera(.16);lleva.mata();n.visible=false;yield*espera(.10);visor.pon('Cambio',eur(vuelta))
  c.visible=true;u.pose.inclina=.46;const d0={x:-1.88,z:4.92};yield*durante(.28,k=>{const e=suave(k);dedo.x=mez(d0.x,px-.045,e);dedo.z=mez(d0.z,pz-.02,e);dedo.y=1.09+.10*sin(PI*e*.8);const h=u.manos[0].p;c.position.set(h.x+.045,h.y-.025,h.z+.01)});const c0=c.position.clone();yield*durante(.075,u=>{c.position.set(mez(c0.x,px,u),mez(c0.y,1.0305,u*u),mez(c0.z,pz,u))});q.suena('moneda');m.guion(durante(.42,u=>{const k=1-u;c.rotation.set(.5*k*cos(u*34),u*8,.5*k*sin(u*34));c.position.y=1.0305+.010*k*abs(sin(u*20))}))
  u.pose.inclina=.14;Object.assign(dedo,{x:-1.86,y:1.17,z:5.10});o.fijo=1.14;o.x=px+.008;o.z=pz+.004;o.v=16;m.cuerpo.inclina=.20;yield*espera(.08);m.mano(0,()=>{o.y=o.fijo;return o});yield*hasta(()=>m.falta(0)<.07,.5);o.fijo=1.040;yield*hasta(()=>m.falta(0)<.006,.4)
  // Las monedas, en el puño y al bolsillo.
  m.guion(function*(){q.suena('cambio',{fuerza:.55});const k=c.position.clone().sub(m.en(0)),suelta=m.pega(()=>c.position.copy(m.en(0)).add(k));yield*m.lleva(0,{...o,x:-.90,y:1.14,z:z+.12},.14,.4);yield*m.lleva(0,{...BOLSILLO,z:z-.20},.12,.34);suelta();c.visible=false;agarra(q)}());q.cerca=-.15;m.cuerpo.inclina=0;q.plano([-.29,1.60,z+.04],[-1.49,1.125,z],{k:3.2,fov:62})
 }
 // El caramelo sale del tarro y va a parar a tu bandeja.
 const k=t.caramelo,[jx,jz]=CAJA.tarro,jy=1.170,de=V(jx,jy,jz),a=V(.02,.0145,.178),d=V();u.pose.inclina=.42;Object.assign(otra,{f:'pinza',x:jx-.045,y:jy,z:jz+.02,rx:-1.1,v:15});oj.set(jx,1.15,jz);yield*espera(.26);q.suena('caramelo');const enMano=()=>{const h=u.manos[1].p;k.position.set(h.x+.055,h.y-.022,h.z)};enMano();k.visible=true;const va=m.guion(function*(){while(true){enMano();yield}}());otra.x=-1.63;otra.y=1.30;oj.set(q.yo[0],1.40,z);u.dice(M,elige(L.length?['¡Y un caramelo, por salada!','Para luego. ¡Que aproveche!','Este es de limón, el bueno.']:['Toma, un caramelo al menos.']),{dur:1.7});yield*espera(.16)
 va.mata();de.copy(k.position);yield*durante(.42,u=>{B.punto(a.x,a.y,a.z,d);arco(de,d,.16,u,k.position);k.rotation.set(u*9,u*5,0)});k.rotation.set(0,.5,0);B.grupo.attach(k);k.position.copy(a);q.caramelo=k;q.suena('posa',{fuerza:.25,tono:1.9});m.aplasta(k,1);m.guion(durante(.3,u=>{k.position.y=a.y+.022*abs(sin(u*PI*2))*(1-u)}))
 u.suelta();u.mira=null;u.manda=false;u.baja=.62;u.pose.inclina=0;q.cerca=null;yield*espera(.22);cuerpo.mata();visor.pon('Gracias','::')
}
