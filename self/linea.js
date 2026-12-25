// La línea, de la pila de bandejas a la caja. Cada escena es un guion (mando.js): qué hacen las manos,
// qué suena, qué cambia y cuánto tarda en asentarse. Un toque da lo normal; mantener es «más».
import * as T from 'three'
import {rica,obrador,torno,cajaR,cil,grumo,suave,mez,salta,ACERO} from './formas.js'
import {suelta as S} from './comida.js'
import {crearCano} from './chorro.js'
import {espera,durante,mundo,local} from './mando.js'
import {RAIL,PILA,MANTELES,CUBIERTOS,PLATOS} from './medidas.js'
const {min,max,abs,sin,cos,PI,hypot,random}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),H=PI/2

// ── Las manos en la bandeja ── Una a cada lado del cuerpo. Si la bandeja gira entre las manos, resbalan por el
// canto: así nunca se cruzan los brazos ni hay que ir a buscar el lado de allá.
const orilla=(a,b)=>((a/.352)**6+(b/.206)**6)**(1/6)
export function agarra(q,b=-.05,y=.018,cuales=[0,1]){const v=V();for(const i of cuales){const o={f:'borde',rx:-.35,ry:i?-.25:.25,fija:true,v:22,x:0,y:0,z:0},f=()=>{const h=q.mando.yo.g-q.B.grupo.rotation.y,c=cos(h),s=sin(h),l=(i?1:-1)*(abs(b)>.12?.352*(1-(abs(b)/.206)**6)**(1/6):.352),A=l*c+b*s,Z=-l*s+b*c,e=abs(s)<.02?1:orilla(l,b)/orilla(A,Z);q.B.punto(A*e,y,Z*e,v);o.x=v.x;o.y=v.y;o.z=v.z;return o};f.canto=true;q.mando.mano(i,f)}}
// Una mano que sigue a una cosa, con un desvío: esté suelta en la sala o ya sobre la bandeja.
export const sigue=(g,dx,dy,dz,f='pinza',rx=-.9,mas={})=>{const o={f,rx,v:26,fija:true,...mas,x:0,y:0,z:0},v=V();return ()=>{if(g.parent?.userData.local)v.copy(g.position);else local(g.getWorldPosition(v),v);o.x=v.x+dx;o.y=v.y+dy;o.z=v.z+dz;return o}}
const curvaXYZ=(a,b,alto,u,o)=>o.set(mez(a.x,b.x,u),mez(a.y,b.y,u)+4*alto*u*(1-u),mez(a.z,b.z,u))

// ── Herramientas de cocina ── El origen es la punta que toca la comida, y el mango sube hacia -x. Cada una vive en su
// fuente: de ahí la coge quien sirve, y si nadie la lleva, vuelve sola. `T`: dónde está la punta; `H`: hacia dónde
// apunta el mango; `giro`: cuánto se vuelca, que es girar la muñeca alrededor del mango.
const dU=V(),eU=new T.Euler(),qU=new T.Quaternion(),EY=V(0,1,0)
class Util{
 constructor(mallas,[ax,ay],T0,H0,{giro=0,abre=0}={}){Object.assign(this,{mallas,L:hypot(ax,ay),alfa:Math.atan2(ay,-ax),T0:V(...T0),H0:V(...H0),giro0:giro,abre0:abre,T:V(),H:V(),q:new T.Quaternion(),mango:V()});this.vuelve()}
 vuelve(){this.uso=false;this.quieto=true;this.T.copy(this.T0);this.H.copy(this.H0);this.giro=this.giro0;this.abre=this.abre0;this.pon()}
 pon(){dU.copy(this.H).sub(this.T).normalize();this.q.setFromEuler(eU.set(0,Math.atan2(dU.z,-dU.x),this.alfa-Math.asin(dU.y),'YXZ')).premultiply(qU.setFromAxisAngle(dU,this.giro));this.mango.copy(this.T).addScaledVector(dU,this.L)
  this.mallas.forEach((m,i)=>{m.visible=true;m.position.copy(this.T);m.quaternion.copy(this.q);const b=m.userData.bisagra;if(b){m.position.add(dU.set(b[0],b[1],0).applyQuaternion(this.q));m.quaternion.multiply(qU.setFromAxisAngle(EY,(i?-1:1)*this.abre))}})}
 // Un punto suyo, en el local.
 punto(x,y,z,o){return o.set(x,y,z).applyQuaternion(this.q).add(this.T)}
 avanza(dt){if(this.uso){this.quieto=false;return}if(this.quieto)return;const k=1-Math.exp(-9*dt);this.T.lerp(this.T0,k);this.H.lerp(this.H0,k);this.giro+=(this.giro0-this.giro)*k;this.abre+=(this.abre0-this.abre)*k;if(this.T.distanceTo(this.T0)<.002)this.vuelve();else this.pon()}
}
export function crearTrastos(raiz,E){
 const hace=(n,f)=>{const o=obrador();f(o);const m=o.malla(n,rica);m.visible=false;raiz.add(m);return m},A='#d3dadc'
 const cazo=hace('Cazo',o=>{o.pon(new T.SphereGeometry(.052,18,9,0,PI*2,H,H),A,0,.030,0,1,.86,1,0,0,0,.95+ACERO);o.tubo(A,[[-.048,.030,0],[-.064,.090,0],[-.15,.150,0],[-.42,.250,0]],.0055,.95+ACERO,7);o.barra('#22262a',[-.355,.226,0],[-.510,.283,0],.0100,.4)}),caldo=hace('Caldo del cazo',o=>o.pon(new T.CircleGeometry(.047,22).rotateX(-H),'#d8472a',0,0,0,1,1,1,0,0,0,.95,(x,y,z)=>1.05-.25*hypot(x,z)/.047))
 const paleta=hace('Espumadera',o=>{o.pon(new T.SphereGeometry(.062,18,7,0,PI*2,H,H),A,0,.020,0,1,.42,.78,0,0,0,.95+ACERO);for(let i=0;i<9;i++)o.bola('#5b656a',.032*cos(i*2.4)*(i?1:0),.0005+.006*(i?1:0),.026*sin(i*2.4)*(i?1:0),.0042,.0016,.0042,.4,0,null,6,4);o.tubo(A,[[-.056,.020,0],[-.095,.045,0],[-.20,.095,0],[-.40,.172,0]],.0055,.95+ACERO,7);o.barra('#22262a',[-.345,.151,0],[-.505,.212,0],.0100,.4)}),paleta2=paleta.clone();paleta2.name='Espumadera de los macarrones';raiz.add(paleta2)
 const cuchillo=hace('Cuchillo de la tortilla',o=>{o.caja('#dfe6e8',-.130,.020,0,.29,.034,.0022,.98+ACERO);o.redonda('#22262a',-.340,.026,0,.135,.027,.019,.006,.4)})
 // Dos brazos con la bisagra atrás: el origen de cada malla es la bisagra, y al abrir se separan las puntas.
 const tenazas=(n,P,goma,g=1)=>[1,-1].map(k=>{const [bx,by]=P.at(-1),m=hace(n,o=>{const e=(u,dy=0)=>[mez(P[1][0],P[2][0],u)-bx,mez(P[1][1],P[2][1],u)-by+dy,k*(mez(P[1][2],P[2][2],u)+.001)];o.tubo('#a4afb4',P.map(([x,y,z])=>[x-bx,y-by,z*k]),.0058*g,.9+ACERO,7);o.barra(goma,e(.30,.001),e(.98,.001),.0092*g,.35,8);o.pon(cajaR(.036,.011,.026,.003),goma,-.006-bx,.003-by,k*P[0][2],1,1,1,0,.0,.5,.35)});m.userData.bisagra=[bx,by];return m})
 const pinzas=tenazas('Pinzas',[[0,0,.004],[-.09,.050,.021],[-.28,.140,.020],[-.45,.205,.004]],'#2b3034',1.1)
 // Las del pan son otras, cortas: viven clavadas en la cesta y las coge quien juega.
 const pinzasPan=tenazas('Pinzas del pan',[[0,0,.004],[-.05,.045,.018],[-.14,.135,.016],[-.235,.225,.004]],'#c9382c')
 const [zG,zM,zP,zT,zC]=[1,6,2,3,7].map(id=>PLATOS[id].z),utiles={1:new Util([cazo],[-.42,.250],[-1.605,1.100,zG-.10],[-2.05,1.262,zG+.075]),2:new Util([paleta],[-.41,.176],[-1.595,1.048,zP-.08],[-1.99,1.110,zP+.150]),6:new Util([paleta2],[-.41,.176],[-1.600,1.066,zM-.09],[-1.99,1.135,zM+.120]),
  3:new Util([cuchillo],[-.340,.026],[-1.505,1.0465,zT+.012],[-1.84,1.0545,zT+.030],{giro:1.45}),7:new Util(pinzas,[-.40,.187],[-1.545,1.118,zC+.03],[-1.93,1.165,zC+.20],{abre:.02})}
 const molde=hace('Molde del flan',o=>{o.pon(torno([[.0425,.0],[.0455,.001],[.0445,.004],[.0325,.050],[.0305,.0535],[0,.0545]],30),'#cfd7d9',0,0,0,1,1,1,0,0,0,.98+ACERO);for(let i=0;i<12;i++){const a=i*PI/6;o.barra('#b9c3c6',[.0415*sin(a),.006,.0415*cos(a)],[.0335*sin(a),.047,.0335*cos(a)],.0011,.9,4)}})
 const moneda=hace('Monedas',o=>{o.pon(torno([[0,.0024],[.0115,.0024],[.0128,.0016],[.0128,-.0016],[.0115,-.0024],[0,-.0024]],24),'#e2b64a',0,0,0,1,1,1,0,0,0,.95);o.pon(torno([[0,.0024],[.0085,.0024],[.0095,.0014],[.0095,-.0014],[.0085,-.0024],[0,-.0024]],20),'#c9d0d2',.016,.0036,.006,1,1,1,0,.25,.1,.95)})
 const billete=E.laminas().pon('billete',0,0,0,.118,.063,0,-H,0,{curva:.007}).malla('Billete');billete.visible=false;raiz.add(billete);moneda.scale.setScalar(1.35)
 const caramelo=hace('Caramelo',o=>{o.bola('#e8473a',0,0,0,.0115,.0095,.0115,.9);for(const s of [-1,1])o.pon(new T.ConeGeometry(.009,.016,7,1,true).rotateZ(s*H),'#ffd9d2',s*.0165,0,0,1,1,.6,0,0,0,.7)})
 // Lo que va en el cazo: un montoncito de arroz o de macarrones.
 const carga=[['Arroz','#eda621','#ffd968','#5da53a'],['Macarrones servidos','#e6b255','#f3c665','#b5531c']].map(([n,a,b,c])=>hace(n,o=>{o.pon(grumo('carga',2,(x,y,z)=>1+.16*sin(x*7+z*5)*cos(y*6+z*3)),a,0,.030,0,.050,.024,.038,0,0,0,.4);for(let i=0;i<26;i++){const u=i*2.4,l=.043*Math.sqrt((i+.5)/26);o.pon(cajaR(.0062,.0040,.0150,.0018),i%6?b:c,l*cos(u),.030+.024*Math.sqrt(1-(l/.05)**2),l*.8*sin(u),1.2,1.2,1.2,u,.3*sin(i),0,.4)}}))
 // La crema que sale de la boquilla, una croqueta de paso y la bandera de las grandes cumbres.
 const hilo=hace('Crema',o=>{for(let i=0;i<6;i++){const a=i*PI/3;o.pon(cil(6),i%2?'#fff3d6':'#f3a9bd',.0055*cos(a),-.010,.0055*sin(a),.0062,.020,.0062,0,0,0,.4)}}),croqueta=hace('Croqueta suelta',o=>o.mete(S.croqueta(1),null,new T.Matrix4()).mete(S.croqueta(-1),null,new T.Matrix4()))
 const patatas=hace('Puñado de patatas',o=>{for(let i=0;i<9;i++)o.pon(cajaR(.0095,.0095,.066,.001),['#f4c04a','#f9d066','#e8a835'][i%3],.017*cos(i*2.4)*(i/9),-.012+.0075*(i%4),.014*sin(i*2.4)*(i/9),1,1,1,H+.5*sin(i*3.1),.35*sin(i*1.7),0,.25)})
 const bandera=hace('Bandera',o=>{o.barra('#e8cf9a',[0,0,0],[0,.085,0],.0016,.2,5)});{const f=E.laminas().pon('bandera',.0225,.068,0,.045,.032,0,0,0,{nx:4,curva:.004}).malla('Bandera de la ballena');bandera.add(f)}
 const c=crearCano();raiz.add(c.grupo)
 // Las palancas: la de la heladora se baja con la mano; las de los refrescos las empuja el propio vaso.
 const ph=hace('Palanca del helado',o=>{o.barra(A,[0,0,0],[.034,-.078,0],.0066,.95,8);o.bola('#d9422f',.040,-.092,0,.0175,.0175,.0175,.8)}),pr=(()=>{const o=obrador();o.barra(A,[0,0,0],[0,-.185,0],.0042,.95,7);o.redonda('#22262a',.002,-.205,0,.010,.050,.030,.004,.5);return new T.InstancedMesh(o.geometria(),rica,4)})();pr.name='Palancas de los refrescos';raiz.add(pr);const m4=new T.Matrix4(),q4=new T.Quaternion(),eje=new T.Vector3(0,0,1),uno=new T.Vector3(1,1,1),v4=new T.Vector3(),sitios=[]
 // `i`: 0 la del helado, 1 a 4 los sabores. `a`: cuánto se ha movido.
 const palanca=(i,a)=>{if(!i){ph.rotation.z=a;return}pr.setMatrixAt(i-1,m4.compose(v4.set(...sitios[i]),q4.setFromAxisAngle(eje,a),uno));pr.instanceMatrix.needsUpdate=true}
 return {hilo,croqueta,patatas,bandera,chorro:c,caldo,utiles,pinzasPan,molde,moneda,billete,caramelo,carga,todos:[billete,caldo,...pinzasPan,moneda,caramelo,...carga,hilo,croqueta,patatas,bandera],palanca,
  palancas(L){sitios.push(...L);ph.position.set(...L[0]);ph.visible=true;pr.frustumCulled=false;for(let i=0;i<5;i++)palanca(i,0)},pomo:a=>{const [x,y,z]=sitios[0],c=cos(a),s=sin(a);return [x+.040*c+.092*s,y+.040*s-.092*c,z]},
  // Las del pan: la punta en su sitio, hacia dónde va el mango y cuánto se abren.
  pinza(x,y,z,g,abre){pinzasPan.forEach((p,i)=>{const [bx,by]=p.userData.bisagra;p.visible=true;p.position.set(x+bx*cos(g),y+by,z-bx*sin(g));p.rotation.set(0,g+(i?-1:1)*abre,0,'YXZ')})},
  avanza(dt){c.sigue(dt);for(const k in utiles)utiles[k].avanza(dt)},
  esconde(){c.seca();for(const k in utiles)utiles[k].vuelve();for(const m of this.todos)m.visible=false;for(const m of [bandera,caramelo])if(m.parent!==raiz)raiz.add(m)}}
}

// ── 1 · La pila ── Salen del lavavajillas pegadas: la de arriba tira de la de abajo hasta que hace ventosa.
export function*pila(q){
 const {B,pila:P,mando:m,M}=q,z=PILA.z;m.pon(-.24,z+.02,-H);const y=()=>P.alto(P.n-1)
 q.plano([-.16,1.66,z+.12],[-1.04,.98,z],{corte:true,sube:.34});yield;q.plano([-.34,1.56,z+.05],[-1.09,.90,z-.01],{k:3.2,sube:.24,abre:7})
 {const [a,b,g]=P.desvio(P.n-1);B.moja(PILA.x+a,y(),z+b,g-H)}const bob=i=>{const o={f:'borde',rx:-.3,ry:i?-.25:.25,v:9,x:0,y:0,z:0};return ()=>{o.x=PILA.x+.185;o.y=y()+.085+.012*sin(q.t*2.6+i);o.z=z+(i?1:-1)*.372;return o}};m.mano(0,bob(0));m.mano(1,bob(1))
 yield*q.pide([{p:()=>[PILA.x,y(),z],r:.34}],{tras:.9})
 // Anticipación: se agarra por las esquinas de tu lado y se tensa. Por los cantos de allá, la bandeja cortaría los antebrazos.
 const k=P.n-1,[dx,dz,dg]=P.desvio(k),y0=y();for(const i of [0,1])m.mano(i,{x:PILA.x+dx+.168,y:y0+.016,z:z+(i?1:-1)*.335,f:'borde',rx:-.35,ry:i?-.25:.25,v:22})
 yield*durante(.17,u=>{m.cuerpo.inclina=.10*suave(u)})
 B.nueva();const g=B.grupo;P.pon(k);g.position.set(PILA.x+dx,y0,z+dz);g.rotation.y=-H+dg;agarra(q,-.168)
 q.suena('despega',{delay:.20});q.plano([-.36,1.56,z+.05],[-1.09,.95,z-.01],{k:5,atras:.20,sube:.30,abre:14})
 // La de abajo se viene pegada, temblando, hasta que cede.
 yield*durante(.34,u=>{const a=.034*u*u+.0016*sin(u*60)*u;g.position.y=y0+a+.004*u;g.rotation.z=.05*u*sin(u*34)*.4;P.alza=a*.92;P.ladea=.05*u;P.pinta()})
 const a0=P.alza;q.gotea(PILA.x,y0+.02,z,16,1);m.tiembla(.55);let v=0,cae=a0,rebota=0
 const suelto=m.guion(function*(){while(rebota<3){const dt=yield;v-=7*dt;cae+=v*dt;if(cae<=0){cae=0;v=-v*.34;rebota++}P.alza=cae;P.ladea=.05*cae/a0;P.pinta()}P.alza=P.ladea=0;P.pinta()}())
 yield*durante(.24,u=>{const s=salta(u);g.position.y=mez(y0+.038,1.17,s);g.position.x=mez(PILA.x+dx,-.84,suave(u));g.rotation.z=-.10*sin(u*PI);m.cuerpo.inclina=.10*(1-u)})
 // A sacudirla. Si se sigue apretando, más sacudidas y más agua fuera.
 q.suena('sacude');let t=0,moja=1,ultima=0;while(t<.52||q.aprieta&&t<1.9){const dt=yield;t+=dt;const f=sin(t*25),e=min(1,t*9)*(t<.52?1-suave((t-.36)/.16)*(q.aprieta?0:1):1);g.rotation.z=.17*f*e;g.position.y=1.17+.012*abs(f)*e;g.position.z=z+dz+.022*cos(t*25)*e;moja=max(.30,1-t*.62);B.secas(moja);if((t*25/PI|0)!==ultima){ultima=t*25/PI|0;q.gotea(g.position.x,g.position.y,g.position.z+(ultima%2?.3:-.3),6,.8);if(ultima%4===3)q.suena('sacude',{tono:.95+.1*random()})}}
 g.rotation.z=0
 // Un paso a la izquierda y al raíl.
 const a=g.position.clone(),b=V(RAIL.x,RAIL.y+.075,RAIL.ini);q.z=RAIL.ini;q.v=0;q.plano([-.40,1.54,RAIL.ini+.02],[-1.30,.97,RAIL.ini-.05],{k:3.6})
 yield*durante(.66,(u,dt)=>{const s=suave(u);g.position.lerpVectors(a,b,s);g.position.y+=.05*sin(PI*s);g.rotation.y=-H+dg*(1-s);m.pon(mez(-.24,-.28,s),mez(z+.02,RAIL.ini,s));q.K.anda(1.1*sin(PI*u),dt)})
 yield*durante(.11,u=>{g.position.y=mez(b.y,RAIL.y,u*u)});q.posa(.8);q.suena('bandeja');q.gotea(RAIL.x,RAIL.y,RAIL.ini,7,.5);q.enRail=true
}

// ── 2 · El mantelito ── Una hoja con la ballena que planea y se asienta.
export function*mantel(q){
 const {B,mando:m}=q,p=B.papel,a0=MANTELES.z-RAIL.ini,b0=RAIL.x-MANTELES.x,h=(()=>{const o={f:'pinza',rx:-1.0,v:9,x:0,y:0,z:0};return ()=>{o.x=MANTELES.x+.17;o.y=MANTELES.y+.10+.010*sin(q.t*2.7);o.z=MANTELES.z-.02;return o}})()
 q.plano([-.44,1.52,RAIL.ini+.01],[-1.42,.96,RAIL.ini-.05],{k:3.6});yield*espera(.12);m.mano(0,h)
 yield*q.pide([{x:MANTELES.x,y:MANTELES.y,z:MANTELES.z,r:.20}])
 yield*m.lleva(0,{x:MANTELES.x+.15,y:MANTELES.y+.008,z:MANTELES.z-.02,f:'pinza',rx:-1.0,v:24},.012,.3);q.suena('mantel')
 p.visible=true;p.rotation.set(0,0,0);const v=V(),mano=()=>{const o={f:'pinza',rx:-.8,fija:true,x:0,y:0,z:0};return ()=>{B.punto(p.position.x-.02,p.position.y+.004,p.position.z-.175,v);o.x=v.x;o.y=v.y;o.z=v.z;return o}};p.position.set(a0,MANTELES.y-RAIL.y,b0);m.mano(0,mano())
 yield*durante(.34,u=>{const s=suave(u);p.position.set(mez(a0,.012,s),mez(MANTELES.y-RAIL.y,.150,s)+.05*sin(PI*s),mez(b0,.050,s));B.ondula(.25+.75*sin(PI*min(1,u*1.1)));p.rotation.x=-.16*sin(PI*s)})
 m.mano(0,()=>null);agarra(q)
 // Suelta: cae meciéndose, patina un dedo y se queda.
 yield*durante(.50,u=>{const c=1-u;p.position.y=.0062+.146*c**1.35+.016*sin(u*12)*c;p.position.z=.050*c*c+.012*sin(u*9)*c;p.position.x=.012*c;p.rotation.z=.10*sin(u*10)*c;p.rotation.x=-.07*sin(u*8)*c;B.ondula(.9*c)});p.position.set(0,.0062,0);p.rotation.set(0,0,0);B.ondula(0)
 // Una pasada con las dos manos, del centro a los lados.
 const o=[0,1].map(i=>({f:'abierta',rx:-.15,ry:i?-.4:.4,v:26,x:RAIL.x+.03,y:RAIL.y+.024,z:q.z+(i?1:-1)*.05}));m.mano(0,o[0]);m.mano(1,o[1]);yield*espera(.10);q.suena('servilleta',{tono:.9});yield*durante(.22,u=>{const s=suave(u);o[0].z=q.z-.05-.20*s;o[1].z=q.z+.05+.20*s;B.secas(mez(.30,.10,s))});B.secas(0);agarra(q)
}

// ── 3 · Los cubiertos ── La mano entera, de cestillo en cestillo; de paso, una servilleta, y todo a su sitio de una vez. La otra no suelta la bandeja.
export function*cubiertos(q){
 const {B,mando:m}=q,c=B.cub,zc=CUBIERTOS.z[1];q.plano([-.44,1.52,zc-.02],[-1.44,.98,zc],{k:3.4});yield*q.ruedaHasta(zc-.10)
 const o={f:'abierta',rx:-1.2,v:9,x:0,y:0,z:0};m.mano(0,()=>{o.x=CUBIERTOS.x+.05;o.y=CUBIERTOS.y+.27+.010*sin(q.t*2.7);o.z=CUBIERTOS.z[2]-.01;return o})
 yield*q.pide(CUBIERTOS.z.map((z,i)=>({x:CUBIERTOS.x,y:CUBIERTOS.y+.10,z,r:.075,i})))
 const s=c.children[0],v=V(),l=V(),aLocal=()=>c.worldToLocal(mundo(v.x,v.y,v.z,l)),T3=['cuchillo','tenedor','cuchara'].map(k=>B.piezas[k]);for(const t of T3)t.visible=false;s.visible=false;c.visible=true
 const M0={x:CUBIERTOS.x+.04,y:CUBIERTOS.y+.20,z:CUBIERTOS.z[2],f:'abierta',rx:-1.35,v:20};yield*m.lleva(0,M0,.03,.3);q.suena('cestillo');q.tiembla(.25)
 for(let i=0;i<3;i++){const z=CUBIERTOS.z[2-i];M0.z=z;M0.y=CUBIERTOS.y+.155;M0.f='pinza';yield*durante(.13,u=>{M0.y=CUBIERTOS.y+.155+.030*sin(u*PI*2+1);M0.z=z+.012*sin(u*19)});if(i)q.suena('tintineo',{tono:1.2+.1*i})}
 // Sale con el puñado en el puño; `lleva` los coloca donde vaya la mano, tumbándolos según llega.
 const mano=V().copy(m.en(0)),oc={f:'barra',rx:-1.0,fija:true,x:0,y:0,z:0};for(const t of T3)t.visible=true;m.mano(0,()=>{oc.x=mano.x;oc.y=mano.y;oc.z=mano.z;return oc})
 const lleva=k=>{v.set(mano.x,mano.y-.03,mano.z);aLocal();T3.forEach((t,i)=>{t.position.set(l.x+(1-i)*-.008,l.y+i*.004,l.z+.02);t.rotation.set(-.9*(1-k),PI+(i-1)*(.03+.12*(1-k)),0,'YXZ')})}
 const cesta=mano.clone(),caja=V(-1.745,1.225,-4.90);yield*durante(.20,u=>{curvaXYZ(cesta,caja,.045,suave(u),mano);lleva(0)});q.suena('servilleta');s.visible=true
 const b=c.getWorldPosition(V());q.raiz.worldToLocal(b);b.x+=.02;b.y+=.03
 // La servilleta cuelga de los dedos, ondea por el camino y llega la primera: los cubiertos, encima.
 v.set(b.x,b.y-.03,b.z);const fuera=aLocal().clone()
 yield*durante(.46,u=>{const k=suave(u),e=1-k,t=1.25*e;curvaXYZ(caja,b,.09,k,mano);lleva(k);s.position.set(l.x-fuera.x*k,l.y-fuera.y*k-(.030+.070*sin(t))*e,l.z-fuera.z*k-.045*cos(t)*e);s.rotation.set(-t+.24*sin(u*15)*e,0,.34*sin(u*9)*e)});s.position.set(0,0,0);s.rotation.set(0,0,0);q.suena('papelito',{fuerza:.5},true)
 const fin=T3.map((_,i)=>V((1-i)*-.022,.0062,.006)),desde=T3.map(t=>t.position.clone());yield*durante(.10,u=>T3.forEach((t,i)=>{t.position.lerpVectors(desde[i],fin[i],u*u);t.rotation.x*=1-u}));T3.forEach((t,i)=>{t.position.copy(fin[i]);t.rotation.set(0,PI+(i-1)*.03,0)});q.posa(.35);q.suena('cestillo',{fuerza:.45,tono:1.15});agarra(q);yield*espera(.10)
}
