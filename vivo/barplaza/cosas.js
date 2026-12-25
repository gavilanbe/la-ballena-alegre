// Lo que se mueve en el bar de la plaza y no es gente: persianas, taburetes, ventiladores, granizadora, papeles
// y fichas. Todo cuelga del propio edificio y va en sus medidas (u hacia dentro, v hacia el otro bar).
import * as T from 'three'
import {obra,materia,luces,LISO,ACERO,PINO,REJILLA,PERSIANA,FICHA,HIELO,CALIDA} from '../../barplaza-obra.js'
import {vanos,ALTO,taburetes,mesas,SUELO,ACERA,sillas,TUYO} from '../../barplaza-planta.js'
const {PI,sin,cos,abs,min,max,exp,hypot}=Math,H=PI/2
export const ASIENTO=SUELO+.722,LAMAS=33,PASO=.0805
const m=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),e=new T.Euler(),a=new T.Vector3(),s=new T.Vector3(),nada=new T.Matrix4().makeScale(0,0,0),Y=new T.Vector3(0,1,0)
// Una matriz a partir de sitio, giro (yaw, cabeceo, ladeo) y tamaño, sin crear nada.
export const pon=(x,y,z,ry=0,rx=0,rz=0,k=1,kz=k,ky=k)=>m.compose(a.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(k,ky,kz))
export function crearCosas(bar){
 // G se ve desde toda la plaza (persianas, sillas); I, lo de dentro, solo de cerca.
 const G=new T.Group(),I=new T.Group(),r=bar.carteles;G.name='Bar de la plaza · lo que se mueve';I.name='Bar de la plaza · dentro';bar.raiz.add(G);G.add(I)
 // Escondido no se recoloca: son más de trescientas piezas.
 let puesto=false;I.updateMatrixWorld=function(f){if(!this.visible&&puesto)return;puesto=true;T.Group.prototype.updateMatrixWorld.call(this,f)}
 const piel=materia({dentro:true,map:r.tex,suelto:true}),fuera=materia({map:r.tex}),chapa=materia({map:r.tex,suelto:true})
 const pieza=(nombre,f,{sombra=false,padre=I,material=piel}={})=>{const o=obra();f(o);const x=o.unir(nombre,material,{sombra,niveles:false});if(padre)padre.add(x);return x}
 // La misma pieza muchas veces, en un solo dibujado. `esfera`: dónde cae todo, para no pintarla cuando no se ve.
 const repite=(nombre,f,n,[x,y,z,R],{sombra=false,material=piel,padre=I}={})=>{const o=obra();f(o);const g=o.unir(nombre,material,{niveles:false}).geometry,i=new T.InstancedMesh(g,material,n);i.name=nombre;i.castShadow=sombra;i.receiveShadow=true;i.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),R);i.instanceMatrix.setUsage(T.DynamicDrawUsage);for(let k=0;k<n;k++)i.setMatrixAt(k,nada);padre.add(i);return i}

 // ── Persianas: cada lama es una pieza, y al subir se van metiendo en el cajón ──
 const perfil=[[0,0],[-.012,.008],[-.019,.028],[-.019,.054],[-.012,.074],[0,.0805]]
 const lama=repite('Persianas del bar',o=>{o.de(PERSIANA);for(let i=0;i<5;i++){const [x0,y0]=perfil[i],[x1,y1]=perfil[i+1];o.cara('#a9b1ad',[x0,y0,-.5],[x0,y0,.5],[x1,y1,.5],[x1,y1,-.5])}},LAMAS*3,[-9.3,1.4,1.4,6.2],{padre:G,material:chapa})
 const remate=repite('Remate de las persianas',o=>{o.de(LISO).caja('#7d8683',-.004,.030,0,.034,.066,3.06,.008).caja('#1c1f1f',-.004,-.006,0,.030,.014,3.04,.004);for(const w of [-.62,.62])o.curva('#c9ced0',.0075,[[-.02,.035,w-.075],[-.055,.045,w-.06],[-.055,.045,w+.06],[-.02,.035,w+.075]],10,6);o.de(ACERO).caja('#d5b04a',-.026,.045,0,.012,.040,.060,.004)},3,[-9.3,1.4,1.4,6.2],{padre:G,material:chapa})
 // Subida de cada una (0 cerrada), cuánto tiemblan las lamas y desde dónde.
 const P=[0,1,2].map(i=>({ab:0,tiembla:0,golpe:0,v:vanos[i][0],w:vanos[i][1]}))
 let sucias=true,tP=0
 function persianas(dt){
  tP+=dt;let viva=false
  for(const [i,p] of P.entries()){
   p.tiembla*=exp(-7*dt);p.golpe*=exp(-9*dt);if(p.tiembla>.004||p.golpe>.004||p.ab!==p.ya)viva=true;p.ya=p.ab
   if(!viva&&!sucias)continue
   const y0=max(SUELO+.018,ALTO*p.ab)+.012*p.golpe*sin(tP*62)
   for(let j=0;j<LAMAS;j++){const y=y0+.05+j*PASO,k=i*LAMAS+j,fuera=y-(ALTO+.045)
    if(fuera>0){lama.setMatrixAt(k,nada);continue}
    const cerca=max(0,1+fuera/.22);lama.setMatrixAt(k,pon(-9.30+.010*p.tiembla*sin(tP*71+j*1.9+i)+.05*cerca*cerca,y+.004*p.tiembla*sin(tP*93+j*2.7),p.v,0,0,-.35*cerca*cerca,1,p.w-.05))}
   remate.setMatrixAt(i,pon(-9.30+.012*p.tiembla*sin(tP*71),y0,p.v,0,0,0,1,(p.w-.05)/3.06))}
  luces.uAb.value.set(P[0].ab,P[1].ab,P[2].ab)
  if(viva||sucias){lama.instanceMatrix.needsUpdate=remate.instanceMatrix.needsUpdate=true;sucias=viva}
  // Abiertas del todo solo queda el remate asomando.
  lama.visible=P.some(p=>p.ab<.985)}
 // El cartón amarillo de sol: lleva pegado al centro de la persiana de en medio desde a saber cuándo.
 const vuelvo=pieza('Vuelvo en 5 minutos',o=>{o.de(LISO).lamina(-.002,0,0,.40,.30,-H,r.vuelvo);o.caja('#efe2b4',.001,0,0,.002,.30,.40).caja('#e9dfb0',-.004,.145,-.16,.002,.045,.09,0,0,.5).caja('#e9dfb0',-.004,.145,.16,.002,.045,.09,0,0,-.5)},{padre:G,material:chapa})

 // ── Taburetes: el pie va por un lado y el asiento por otro, que gira ──
 const pie=repite('Pies de los taburetes',o=>{o.de(ACERO).torno('#c9ced0',0,0,0,[[.185,0],[.188,.010],[.17,.022],[.06,.042],[.030,.052],[.028,.30],[.024,.302],[.024,.60],[.034,.602],[.05,.655]],22);o.aro('#c9ced0',0,.27,0,.150,.0115,26,7);for(let i=0;i<3;i++)o.tubo('#c9ced0',[.02*cos(i*2.094),.27,.02*sin(i*2.094)],[.147*cos(i*2.094),.27,.147*sin(i*2.094)],.008,6);o.de(LISO).cil('#1c1f1f',0,.296,0,.033,.033,.018,12).cil('#1c1f1f',0,-.004,0,.180,.180,.008,18)},7,[-4.14,.6,-.4,4.4],{sombra:false})
 const asiento=repite('Asientos de los taburetes',o=>{o.de(LISO).torno('#a8272b',0,-.075,0,[[0,.012],[.150,.012],[.172,.026],[.176,.044],[.168,.062],[.140,.073],[.06,.076],[0,.074]],24);o.cil('#7d1a20',0,-.002,0,.011,.011,.005,8);for(let i=0;i<8;i++){const g=i*PI/4;o.tubo('#7d1a20',[.012*cos(g),.0008,.012*sin(g)],[.150*cos(g),-.004,.150*sin(g)],.0022,4)}
  o.de(ACERO).aro('#c9ced0',0,-.052,0,.174,.0085,30,6);o.curva('#c9ced0',.0105,[[-.150,-.045,-.095],[-.172,.03,-.115],[-.165,.150,-.140],[-.09,.205,-.170],[.09,.205,-.170],[.165,.150,-.140],[.172,.03,-.115],[.150,-.045,-.095]],30,7);o.de(LISO).caja('#a8272b',0,.165,-.166,.245,.080,.030,.014)},7,[-4.14,.9,-.4,4.6])
 // De cada uno: dónde está, cómo está de volcado y cuánto lleva girado el asiento. `del` revés: encima de la barra.
 const tab=taburetes.map(([u,v],i)=>({i,u,v,y:SUELO,az:0,vuelco:0,lado:0,g:H+(i%3-1)*.35,w:0,du:0,sucio:true}))
 function ponTaburetes(dt){
  let toca=false
  for(const t of tab){
   if(abs(t.w)>.002&&t.i!==t.suya){t.g+=t.w*dt;t.w*=exp(-.85*dt);t.w-=Math.sign(t.w)*min(abs(t.w),.35*dt);t.sucio=true}
   if(!t.sucio)continue;t.sucio=false;toca=true
   // Vuelca por el centro del taburete, a media altura, para que las volteretas se vean redondas.
   q2.setFromEuler(e.set(t.vuelco,t.az,t.lado,'YXZ'));a.set(0,-.36,0).applyQuaternion(q2);m.compose(a.add(s.set(t.u+t.du,t.y+.36,t.v)),q2,s.set(1,1,1));pie.setMatrixAt(t.i,m)
   m.multiply(mA.makeRotationY(t.g).setPosition(0,ASIENTO-SUELO,0));asiento.setMatrixAt(t.i,m)}
  if(toca)pie.instanceMatrix.needsUpdate=asiento.instanceMatrix.needsUpdate=true}
 const mA=new T.Matrix4()

 // ── Sillas blancas de plástico, de las que se apilan ──
 const blancas=repite('Sillas blancas de la terraza',o=>{const c='#f3f3ee';o.de(LISO)
  o.moldura(c,[[-.205,-.2],[.205,-.2]],[[-.02,.43],[-.10,.418],[-.24,.415],[-.38,.425],[-.42,.415],[-.425,.37]]);o.caja(c,0,.400,0,.40,.02,.36,.008)
  for(const t of [-1,1]){o.curva(c,.017,[[t*.235,0,.235],[t*.222,.25,.20],[t*.215,.42,.175],[t*.228,.585,.15],[t*.232,.625,.05],[t*.225,.632,-.12],[t*.205,.66,-.205]],16,6);o.curva(c,.018,[[t*.225,0,-.255],[t*.212,.25,-.215],[t*.20,.42,-.19],[t*.195,.66,-.225],[t*.175,.845,-.262]],12,6);o.caja(c,t*.232,.628,.0,.048,.016,.27,.006)}
  o.curva(c,.021,[[-.175,.845,-.262],[-.10,.885,-.275],[.10,.885,-.275],[.175,.845,-.262]],10,6);for(let i=0;i<5;i++)o.curva(c,.0135,[[-.128+i*.064,.42,-.185],[-.132+i*.066,.65,-.212],[-.128+i*.064,.875,-.270]],6,5);o.tubo(c,[-.20,.44,-.19],[.20,.44,-.19],.016,6)},sillas.length,[-10,.6,2,9],{sombra:true,material:fuera,padre:G})
 sillas.forEach(([u,v,g],i)=>blancas.setMatrixAt(i,pon(u,ACERA,v,g)))

 // ── Ventiladores de techo: madera oscura y bombín dorado ──
 const aspas=repite('Ventiladores',o=>{o.de(LISO).torno('#5a3a22',0,-.05,0,[[0,0],[.05,.005],[.075,.03],[.075,.06],[.03,.085],[0,.085]],14).cil('#c9a24a',0,-.062,0,.018,.012,.014,8);for(let i=0;i<4;i++)o.en(0,-.012,0,i*H+.3,()=>{o.de(ACERO).caja('#c9a24a',.10,0,0,.11,.006,.030,.002);o.de(PINO).caja('#7a4b2a',.36,0,0,.44,.010,.125,.004,0,.16)})},3,[-6.3,2.7,2,4.6])
 const van={g:[0,1.3,2.2],w:0}
 // ── Granizadora: el hielo que da vueltas y las dos palancas ──
 const hielo=pieza('Hielo de la granizadora',o=>{const g=new T.BoxGeometry(.288,.19,.158,12,4,7);o.de(HIELO).poner(g,'#f5dc3c',0,.095,-.105).poner(g,'#ea3f62',0,.095,.105)});hielo.position.set(-3.325,1.12+.198,.30)
 const palancas=repite('Palancas de la granizadora',o=>{o.de(ACERO).curva('#c9ced0',.0058,[[0,0,0],[-.05,.012,0],[-.10,.012,0],[-.138,.017,0]],10,7);o.de(LISO).bola('#1b1d1e',-.150,.018,0,.0200,.0185,.0185,12,8).cil('#1b1d1e',0,-.010,0,.011,.011,.020,10)},2,[-3.5,1.35,.3,.4])
 const gran={w:0,tira:[0,0],nivel:[.88,.80]},TIRO=k=>-.36+.80*k
 // Dónde está el pomo de cada palanca: ahí va la mano.
 const pomo=i=>{const r=TIRO(gran.tira[i]);return [-3.512-.150*cos(r)-.018*sin(r),1.352-.150*sin(r)+.018*cos(r),.30+(i?.105:-.105)]}
 function ponPalancas(){for(const i of [0,1])palancas.setMatrixAt(i,pon(-3.512,1.352,.30+(i?.105:-.105),0,0,TIRO(gran.tira[i])));palancas.instanceMatrix.needsUpdate=true}
 ponPalancas()
 // ── Papeles: la bola que se arruga y las que se quedan por el suelo ──
 const bolas=repite('Bolas de papel',o=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=.86+.20*abs(sin(v.x*9.1+v.y*5.3)*cos(v.z*7.7+v.x*3.1));p.setXYZ(i,v.x*k,v.y*k*.94,v.z*k)}g.computeVertexNormals();o.de(LISO).poner(g,'#f7f6f0',0,0,0,.0245,.0245,.0245)},18,[-6,1,2,7])
 return {G,I,piel,pieza,repite,persianas,P,vuelvo,tab,ponTaburetes,blancas,aspas,van,hielo,gran,ponPalancas,pomo,palancas,bolas,pon,nada,
  sucia(){sucias=true;for(const t of tab)t.sucio=true},
  // Lo que gira solo.
  gira(dt,luz){van.w+=((luz>.5?4.6:0)-van.w)*(1-exp(-dt*.7));for(let i=0;i<3;i++){van.g[i]-=van.w*(1-.07*i)*dt;aspas.setMatrixAt(i,pon(-6.3,2.715,[-1.35,2.0,5.2][i],van.g[i],.012*sin(van.g[i]),0))}aspas.instanceMatrix.needsUpdate=true
   gran.w+=((luz>.5?1:0)-gran.w)*(1-exp(-dt*.8));luces.uGira.value+=dt*1.7*gran.w;luces.uCubas.value.set(gran.nivel[0],gran.nivel[1])}}
}
