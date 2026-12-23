// La rayuela de Pau: pintada con tiza en la calle. Se tira la piedra, se salta a compás
// (un pie, dos pies) y cada casilla bien pisada se colorea. Tres vueltas, cada una más viva.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {monigote} from '../monigotes.js'
import {TRASTOS as O,BICHOS,CONCHAS} from '../dibujos.js'
import {dibujar,crearColoreado} from '../lapices.js'
import {COLOR as C,cielo,suelo,seto,sol,nube} from '../fondos.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random,round}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const X=235.55,Z=224.4,W=.60,D=.57,AN=150,AL=452,ZC=Z+1.95 // el dibujo mide 1,50 × 4,52 m
// Casillas 1 a 8 (fila, lado: 1 es la izquierda de quien salta) y el cielo arriba del todo.
const CAS=[[0,0],[1,0],[2,0],[3,1],[3,-1],[4,0],[5,1],[5,-1]],CIELO=8
const cx=i=>i===CIELO?X:X+CAS[i][1]*W/2,cz=i=>i===CIELO?Z+6.52*D:Z+(CAS[i][0]+.5)*D
const TIZA='#fbf6ea',TONOS=['#ff7f6b','#ffc845','#6cc7f0','#8ad06a','#ff9ac4','#b79cf0','#ff9f4a','#5fd3c4','#7fb8ff']
const VUELTAS=[{piedra:2,T:.66},{piedra:4,T:.58},{piedra:5,T:.51}],MELO=[72,74,76,79,76,81,84,81,79,76,79,74,76,72,79,72]
const px=x=>AN/2-(x-X)*100,pz=z=>AL/2-(z-ZC)*100
let j=null

// ── El dibujo en el suelo ──
const cuadro=i=>{if(i===CIELO){const a=px(X)-W*100,y=pz(Z+6*D);return `M${a} ${y}Q${a+4} ${y-74} ${px(X)} ${y-76}Q${a+2*W*100-4} ${y-74} ${a+2*W*100} ${y}Z`}const x=px(cx(i))-W*50,y=pz(cz(i))-D*50;return `M${x} ${y}L${x+W*100} ${y}L${x+W*100} ${y+D*100}L${x} ${y+D*100}Z`}
const DETALLE=[(d,x,y)=>CONCHAS.vieira(d,x,y,.62),(d,x,y)=>BICHOS.caracol(d,x,y,.52),(d,x,y)=>O.corazon(d,x,y,.62),(d,x,y)=>BICHOS.mariposa(d,x,y,.50),(d,x,y)=>CONCHAS.estrella(d,x,y,.60),(d,x,y)=>BICHOS.cangrejo(d,x,y,.50),(d,x,y)=>O.polo(d,x,y,.55),(d,x,y)=>BICHOS.libelula(d,x,y,.50),(d,x,y)=>sol(d,x,y,17)]
function crearSuelo(M){
 const E=2.1,c=document.createElement('canvas');c.width=AN*E;c.height=AL*E;const x=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const lineas=crearColoreado(dibujar(d=>{for(let i=0;i<=CIELO;i++)d.raya(cuadro(i),[TIZA,'#ffe9a8','#ffd3e2','#cfeeff'][i%4],{g:3.6,a:.96});d.raya(`M${px(X)-46} ${pz(Z)+13}L${px(X)+46} ${pz(Z)+12}`,TIZA,{g:3.4})},{w:AN,h:AL,semilla:4,tiembla:.9}),E)
 const capa=(i,v)=>crearColoreado(dibujar(d=>{const m=cuadro(i);if(v<2)d.cera(m,v?'#ffffff':TONOS[i],{ang:v?.85:-.7,junta:v?8:5.2,g:v?2.4:6.6,a:v?.62:.88,base:v?0:.34});else DETALLE[i](d,px(cx(i)),pz(cz(i))+(i===CIELO?-6:4))},{w:AN,h:AL,semilla:10+i*3+v,tiembla:.5}),E)
 const capas=new Map(),estado=Array(9).fill(0),vivas=[];let linea=0
 const m=new T.Mesh(new T.PlaneGeometry(AN/100,AL/100).rotateX(-PI/2).rotateY(PI),new T.MeshLambertMaterial({map:tex,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.24,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}))
 m.position.set(X,max(M.suelo(X,Z),M.suelo(X,Z+3.6))+.010,ZC);m.receiveShadow=true;m.renderOrder=3;m.name='Rayuela'
 const numero=(i,a)=>{x.save();x.globalAlpha=a;x.fillStyle=TIZA;x.font=`${i===CIELO?25*E:30*E}px Mano, cursive`;x.textAlign='center';x.textBaseline='middle';if(i===CIELO)x.fillText('cielo',px(X)*E,(pz(Z+6*D)-26)*E);else x.fillText(i+1,px(cx(i))*E,(pz(cz(i))+2)*E);x.restore()}
 function pinta(){x.clearRect(0,0,c.width,c.height)
  for(let i=0;i<=CIELO;i++)for(let v=0;v<3;v++){const q=capas.get(i*3+v);if(q&&(v<2||estado[i]>2))x.drawImage(q.capa,0,0)}
  x.drawImage(lineas.capa,0,0);for(let i=0;i<=CIELO;i++){const a=suave((linea-.25-.07*i)/.12)*(estado[i]>2?0:1);if(a>0)numero(i,a*.95)}tex.needsUpdate=true}
 return {m,estado,linea(u){linea=u;lineas.hasta(u);pinta()},
  // Una pisada buena da un paso más de color: color, brillo y dibujo.
  sube(i){const v=estado[i];if(v>2)return;estado[i]=v+1;let q=capas.get(i*3+v);if(!q)capas.set(i*3+v,q=capa(i,v));vivas.push({q,t:0})},
  avanzar(dt){if(!vivas.length)return;for(const o of vivas){o.t+=dt/.42;o.q.hasta(min(1,o.t))}for(let i=vivas.length-1;i>=0;i--)if(vivas[i].t>=1)vivas.splice(i,1);pinta()},
  llena(n=3){for(let i=0;i<=CIELO;i++)while(estado[i]<n){const v=estado[i]++;let q=capas.get(i*3+v);if(!q)capas.set(i*3+v,q=capa(i,v));q.hasta(1)}linea=1;lineas.hasta(1);pinta()},
  borra(){estado.fill(0);capas.clear();vivas.length=0;linea=0;x.clearRect(0,0,c.width,c.height);tex.needsUpdate=true}}
}
function montar(M){
 const {K}=M,su=crearSuelo(M);K.scene.add(su.m)
 const piedra=M.prop('Teja de la rayuela',({sumar})=>{sumar(new T.IcosahedronGeometry(1,2).scale(.052,.017,.043),'#c9765a');sumar(new T.IcosahedronGeometry(1,1).scale(.020,.006,.015),'#e6a488',.014,.013,.006)});piedra.visible=false;K.scene.add(piedra)
 const liso=(g,c,o)=>{const m=new T.Mesh(g.rotateX(-PI/2),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-5}));m.visible=false;m.renderOrder=4;K.scene.add(m);return m}
 const aros=[0,1].map(()=>liso(new T.RingGeometry(.86,1,40),'#ffffff',.9)),huecos=[0,1].map(()=>liso(new T.RingGeometry(.90,1,40),'#ffffff',.55)),mira=liso(new T.RingGeometry(.075,.115,30),'#ffe08a',1)
 const tiza=M.prop('Tiza de Pau',({sumar})=>sumar(new T.CylinderGeometry(.010,.012,.075,8),'#ffd3e2'));tiza.visible=false
 return {M,K,su,piedra,aros,huecos,mira,tiza,y:su.m.position.y}
}
// Dónde se cae en cada salto de una vuelta con la piedra en la casilla `p`.
function pasos(p){
 const f=CAS[p][0],L=[],fila=(n,baja)=>{const q=CAS.map((c,i)=>i).filter(i=>CAS[i][0]===n&&i!==p);if(!q.length)return null;return {i:q,x:q.length>1?X:cx(q[0]),z:cz(q[0]),dos:q.length>1,g:baja?PI:0}}
 for(let n=0;n<6;n++){const q=fila(n);if(q)L.push({...q,largo:n>0&&f===n-1&&!fila(n-1)})}
 L.push({i:[CIELO],x:X,z:cz(CIELO),dos:true,g:0,gira:true,largo:false,coge:f===5})
 for(let n=5;n>=0;n--){const q=fila(n,true);if(q)L.push({...q,largo:n<5&&f===n+1&&!fila(n+1),coge:f===n-1})}
 L.push({i:[],x:X,z:Z-.42,dos:true,g:PI,largo:f===0,fin:true});return L}

function crearMotor(M,r){
 const {K}=M,{e}=r,s={fase:'va',t:0,y:0,tb:0,T:.6,racha:0,mejor:0,bien:0,hay:0,ag:0,osc:0,mal:0,pose:0},esc=j.escena||=crearEscena(K,{clase:'jRayuela',salir:()=>K.soltar()})
 let v=null,L=[],n=0,de=null,a=null
 const cara={ceja:0,contenta:0,aprieta:0,pasma:0,tuerce:0,cierra:0}
 function ronda(){v=VUELTAS[min(2,e.n)];s.T=v.T;L=pasos(v.piedra);n=0;s.fase='tira';s.t=0;s.g=0;const m=M.mano('yo',0);j.piedra.visible=true;m.add(j.piedra);j.piedra.position.set(0,-.075,.02);j.piedra.rotation.set(0,0,0);j.mira.visible=true}
 function pulsa(){
  if(s.fase==='tira'&&s.t>.35&&!s.tirada){s.tirada=true;s.t=0;s.zt=j.mira.position.z;M.sonar('zas',{tono:1.4,fuerza:.5});return}
  if(s.fase!=='salta'||a)return;const d=K.t-s.tb;if(d<-.34)return;brinca(abs(d)<.105?2:abs(d)<.20?1:0)}
 function tira(){
  s.fase='vuela';s.t=0;const bien=abs(s.zt-cz(v.piedra))<D/2-.03,x=cx(v.piedra)+(random()-.5)*.10,p=j.piedra;j.mira.visible=false;s.ok=bien
  M.vuela(p,q=>q.set(x,j.y+.017,s.zt-.13),{dur:.40,alto:.34,giro:9,al(){M.sonar('piedrita');K.golpe(.015);M.vuela(p,q=>q.set(x,j.y+.017,s.zt),{dur:.20,alto:.05,giro:4,al(){p.rotation.set(0,1.1,0)
   if(bien){M.gesto(0,'viva',1.4);s.fase='cuenta';s.t=0;s.cuenta=0;s.c0=K.t}else{e.datos.f=(e.datos.f||0)+1;s.falla=true;M.gesto(0,'risa',1.6);M.dice(0,M.elige(['¡En el '+(v.piedra+1)+'!','¡Ahí no vale!']),{dur:1.3});M.luego(.95,()=>{s.tirada=s.falla=false;if(s.fase==='vuela'){s.fase='tira';s.t=0;const m=M.mano('yo',0);M.vuela(p,q=>{m.getWorldPosition(q);q.y-=.06},{dur:.32,alto:.4,al(){m.add(p);p.position.set(0,-.075,.02);p.rotation.set(0,0,0);j.mira.visible=true;M.sonar('cromo')}})}})}}})}})}
 function brinca(q){
  const o=L[n];de={x:K.p.x,z:K.p.z,g:K.rumbo};s.hay++;if(q){s.bien++;s.racha++;s.mejor=max(s.mejor,s.racha)}else{s.racha=0;s.mal=1}
  a={o,q,t:0,A:o.gira?.44:o.largo?.45:min(.36,s.T*.62),h:o.gira?.30:o.largo?.27:q===2?.20:.165};M.sonar('zas',{tono:1.7,fuerza:.16})}
 function cae(){
  const {o,q}=a;K.p.x=o.x;K.p.z=o.z;s.ag=q?.50:.72;s.y=0;s.zapato=o.dos;M.sonar('brinco',{tono:o.dos?.86:1.02,fuerza:.7})
  const nota=MELO[(n+(e.n%2)*0)%MELO.length]+2*min(2,e.n);if(q){M.sonar('xilo',{tono:2**((nota-72)/12)});if(q===2)M.sonar('xilo',{tono:2**((nota+(n%2?4:7)-72)/12),fuerza:.45,delay:.012});for(const i of o.i){j.su.sube(i);M.motas({x:o.i.length>1?cx(i):o.x,y:j.y,z:o.z},{n:q===2?11:6,color:[TONOS[i],TIZA],vel:q===2?1.1:.8,sube:.55,cae:1.5,dur:.55,tam:.03,crece:2.2,ancho:.12})}}else{M.sonar('globito',{tono:.6});M.dice(0,M.elige(['¡Uy!','¡Al compás!','¡Casi!']),{dur:.8})}
  const pasa=K.t-s.tb;n++;a=null
  if(o.fin){vuelta();return}
  const sig=L[n];let T1=s.T*(sig.largo?1.22:1);if(o.gira)T1+=s.T*.9;if(o.coge){T1+=.62;s.coge=.0001}if(!q)T1+=.42
  s.tb=max(s.tb+T1+(q?0:pasa*.5),K.t+.24)}
 function vuelta(){
  s.fase='hecho';s.t=0;j.aros.forEach(o=>o.visible=false);j.huecos.forEach(o=>o.visible=false);r.suma();M.sonar('palote',{tono:1+.12*e.n});M.gesto(0,'viva',2);M.dice(0,e.n>=3?'¡Has llegado al cielo!':M.elige(['¡Otra, más rápido!','¡Ahora más lejos!']),{tarda:.25,dur:1.5})
  e.datos.b=(e.datos.b||0)+s.bien;e.datos.h=(e.datos.h||0)+s.hay;e.datos.m=max(e.datos.m||0,s.mejor);s.bien=s.hay=0}
 return {s,escena:esc,despeja:1.4,
  abrir(){esc.abrir({pulsa,tecla:t=>{if(t==='Space'||t==='Enter'||t==='KeyE'||t==='ArrowUp'||t==='KeyW')pulsa()}});M.desdeAqui();s.x0=K.p.x;s.z0=K.p.z;s.fase='va';s.t=0;if(!e.n)e.datos={}},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const p=K.p,t=s.t+=dt;s.ag=M.hacia(s.ag,0,9,dt);s.mal=max(0,s.mal-dt*1.25);if(s.coge)s.coge+=dt
   let g=0,ae=0,alto=0
   esc.ensenaSi(s.fase==='tira'&&!s.tirada?'toca':s.fase==='salta'&&!a&&!s.racha?'toca':null,dt,s.fase==='salta'?0:1.4)
   if(s.fase==='va'){const u=suave(t/.5);p.x=mez(s.x0,X,u);p.z=mez(s.z0,Z-.42,u);if(t<.5)K.anda(1.6,dt);if(t>.62)ronda()}
   else if(s.fase==='tira'){
    p.x=X;p.z=Z-.42;s.g+=dt;const w=.5-.5*cos(s.g*(1.5+.25*e.n));j.mira.position.set(cx(v.piedra),j.y+.004,Z+.10+w*6.6*D);const casa=abs(j.mira.position.z-cz(v.piedra))<D/2-.03;j.mira.material.color.set(casa?'#ffcf2e':'#ffffff');j.mira.scale.setScalar(casa?1.35:1)
    if(s.tirada&&t>.17)tira()}
   else if(s.fase==='cuenta'){const k=(K.t-s.c0-.35)/s.T;if(k>=s.cuenta&&s.cuenta<3){M.sonar('palmada',{tono:s.cuenta===2?1.2:1});s.cuenta++;s.ag=.22}if(s.cuenta>=3){s.tb=s.c0+.35+s.T*3;s.fase='salta'}}
   else if(s.fase==='salta'){
    if(a){a.t+=dt;const u=min(1,a.t/a.A),o=a.o;alto=a.h*4*u*(1-u);p.x=mez(de.x,o.x,u);p.z=mez(de.z,o.z,u);ae=1
     K.rumbo=o.gira?PI*suave((u-.08)/.84):o.g;if(u>=1){alto=0;cae()}}
    else{if(K.t-s.tb>.21)brinca(0)}
    // Las palmas de Pau llevan el compás.
    if(K.t>=(s.pal||0)){s.pal=max(K.t,s.tb)+.0;if(abs(K.t-s.tb)<.05){M.sonar('palmada',{fuerza:.55});s.pal=K.t+s.T*.6}}}
   else if(s.fase==='hecho'){K.rumbo+=M.vuelta(PI-K.rumbo)*(1-exp(-8*dt));if(t>.9)K.rumbo+=M.vuelta(0-K.rumbo)*(1-exp(-9*dt));if(t>1.75){if(e.n>=3){K.soltar();const b=e.datos.b/max(1,e.datos.h);r.fin({oro:b>=.9&&!e.datos.f,marca:e.datos.m});return 'idle'}ronda()}}
   if(s.fase!=='salta'&&s.fase!=='hecho')K.rumbo+=M.vuelta(-K.rumbo)*(1-exp(-10*dt))
   s.y=alto;p.y=M.suelo(p.x,p.z)+alto
   j.su.avanzar(dt)
   // La piedra se recoge a la pata coja
   if(s.coge>.30&&j.piedra.parent===K.scene&&!s.cogida){s.cogida=true;M.sonar('cromo');const m=M.mano('yo',0);M.vuela(j.piedra,q=>m.getWorldPosition(q),{dur:.08,alto:0,al(){m.add(j.piedra);j.piedra.position.set(0,-.075,.02)}})}
   if(s.coge>.78){s.coge=0;s.cogida=false}
   // Aros: cuando el de fuera llega al de dentro, toca saltar
   const sig=s.fase==='salta'&&!a?L[n]:null,falta=sig?s.tb-K.t:9;for(let i=0;i<2;i++){const ver=sig&&falta<s.T*1.15&&(i===0||sig.i.length>1),x=sig?(sig.i.length>1?cx(sig.i[i]):sig.x):0,q=j.aros[i],h=j.huecos[i];q.visible=h.visible=!!ver;if(ver){const k=.20+max(-.03,falta/s.T)*.46;q.position.set(x,j.y+.006,sig.z);h.position.set(x,j.y+.005,sig.z);h.scale.setScalar(.21);q.scale.setScalar(max(.17,k));const ya=abs(falta)<.11;q.material.color.set(ya?'#ffd23a':'#ffffff');q.material.opacity=ya?1:.9*suave((s.T*1.15-falta)/.15)}}
   cuerpo(dt,ae,alto);return 'idle'},
  encuadrar(q,dt){
   const alto=K.camera.aspect<1,p=K.p,tira=s.fase==='tira'||s.fase==='vuela'||s.fase==='cuenta',zf=M.lim(p.z,Z-.42,Z+3.6)
   if(alto)M.camara([X-1.55,j.y+2.05,zf-2.35+(tira?-.1:0)],[X+.05,j.y+.34,zf+1.05],{fov:58,dt,k:4})
   else if(tira)M.camara([X-2.35,j.y+1.62,Z-1.55],[X+.12,j.y+.34,Z+1.30],{fov:50,dt,k:4})
   else M.camara([X-2.95,j.y+1.02,zf-.42],[X+.1,j.y+.58,zf+.30],{fov:48,dt,k:4.5})},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente();for(const o of [...j.aros,...j.huecos,j.mira])o.visible=false;M.quitar(j.piedra);K.scene.add(j.piedra);j.piedra.visible=false;K.p.y=M.suelo(K.p.x,K.p.z)}
 }
 function cuerpo(dt,ae,alto){
  const f=s.fase,uno=f==='salta'&&(a?!a.o.dos:n>0&&!L[n-1].dos),abre=f==='salta'&&(a?a.o.dos&&a.o.i.length>1:n>0&&L[n-1].i.length>1),cg=s.coge?suave(s.coge/.20)*(1-suave((s.coge-.46)/.22)):0
  s.pata=M.hacia(s.pata||0,uno?1:0,a?16:20,dt);s.abre=M.hacia(s.abre||0,abre?1:0,18,dt);const w=K.t*8.4,tam=s.mal*(1-cg),vaiv=(.028*s.pata*(1-ae)+.16*tam)*sin(w)
  const tirar=f==='tira'?(s.tirada?1-suave(s.t/.17):1):0,lanza=f==='tira'&&s.tirada?suave(s.t/.17):f==='vuela'?1-suave(s.t/.35):0,atras=f==='tira'?.5+.5*sin(s.g*3.1):0,sal=a?suave(a.t/.09):0,enc=a?sin(PI*min(1,a.t/a.A)):0,feliz=f==='hecho'?suave(s.t/.2)*(1-suave((s.t-1.4)/.3)):0
  const C=cara,ob={ceja:f==='tira'?.35:f==='salta'?.30+.4*s.mal:.5*feliz,contenta:f==='salta'?(s.racha>2?.95:.4)*(1-s.mal):1.35*feliz,aprieta:f==='tira'?.6:cg*.6,pasma:s.mal>.55?.8:0,tuerce:s.mal*.5*(s.mal<.55?1:0),cierra:0};for(const k in C)C[k]=M.hacia(C[k],ob[k],14,dt)
  const jf=feliz*abs(sin(s.t*9))*.07;if(f==='hecho')K.p.y+=jf
  M.cuerpo({agacha:s.ag*(1-.3*s.pata)-.12*ae*(1-sal*.3)+.30*cg+.10*tirar,inclina:.05*s.pata+.05*ae+.74*cg+.10*tirar+.18*lanza,ladea:vaiv+.05*s.pata,giro:-.30*tirar*atras+.25*lanza,nuca:-.10*s.pata-.35*cg+(f==='tira'?.12:0),tuerce:-vaiv*.6,lado:-.018*s.pata+vaiv*.25,cara:C,
   pies:[{x:.072*s.pata-.150*s.abre,y:.055*enc,z:-.03*enc,punta:.55*sal*(1-enc)*ae+.18*enc},{x:-.03*s.pata+.150*s.abre,y:.205*s.pata+.055*enc*(1-s.pata),z:-.19*s.pata-.03*enc,punta:.95*s.pata+(.55*sal*(1-enc)*ae+.18*enc)*(1-s.pata)}],
   mano:q=>{const der=q<0
    if(der&&cg>.02)return {k:cg,x:-.10,y:.10+.5*(1-cg),z:.34,rx:-1.0,forma:'pinza',fuera:.6,alza:-.3}
    if(der&&(tirar>0||lanza>0))return {k:max(tirar,lanza),x:-.17,y:mez(.60-.05*atras,.86,lanza),z:mez(.10-.26*atras,.40,lanza),rx:mez(-.35,-1.2,lanza),forma:'pinza',fuera:.7,alza:-.6}
    const k=max(s.pata,ae*.8,s.abre*.8,feliz,s.mal);if(k<.02)return null
    if(feliz>.3)return {k:feliz,x:q*.24,y:1.30+jf,z:.03,rx:-2.7,forma:'abierta',fuera:1,alza:.2,frente:-.2}
    return {k,x:q*(.40-.04*ae),y:.86+.13*ae+q*vaiv*1.5+.12*tam*sin(w*1.9+q),z:.03+.05*sin(w*.9+q)*tam,rx:-.9-.3*ae,rz:q*-.75,forma:'abierta',fuera:1,alza:-.1,frente:-.25}}})
 }
}
// Pau la pinta en un momento, con la tiza y de rodillas por el suelo.
function pintar(M,r,al){
 j.su.m.visible=true;M.sonar('tiza');let sig=0;const b=M.vecino(0),m=M.mano(0);m.add(j.tiza);j.tiza.visible=true;j.tiza.position.set(0,-.08,.02)
 M.ir(0,X+.55,Z+.2,{v:2.4,mira:null,al:b=>{let u=0;Object.assign(b.orden,{espera:true,mira:null,conduce(b,dt){u=min(1,u+dt/2.5);b.p.z=mez(Z+.2,Z+3.5,suave(u));b.p.x=X+.62+.10*sin(u*16);b.p.y=M.suelo(b.p.x,b.p.z);b.yaw+=M.vuelta(-PI/2+.5*sin(u*16)-b.yaw)*(1-exp(-9*dt));b.pose.action='idle'}});M.gesto(0,'cordon',2.7)
  M.anima(2.5,(k,dt)=>{j.su.linea(k);if((sig-=dt)<0){sig=.30;M.sonar('tiza',{x:b.p.x,z:b.p.z,tono:.95+.1*random()})}},()=>{M.quitar(j.tiza);e0(M);al()})}})
}
const e0=M=>{M.ir(0,X+1.25,Z+1.5,{v:2.2,mira:null,al:b=>Object.assign(b.orden,{espera:true,mira:undefined})})}
export default {
 id:'rayuela',titulo:'Hasta el cielo',de:0,donde:'La calle de recepción',picto:'rayuela',semilla:31,meta:3,manual:true,siempre:true,repite:true,
 puesto:{x:236.6,z:224.3,rumbo:-1.9},llama:'¿Saltas?',
 pide:[{t:'¿Sabes jugar a la rayuela?',g:'coja'},{t:'La pinto y te enseño. ¡Al compás!',g:'palmas'}],otra:[{t:'¿Otra vez? ¡Va!',g:'botes'}],
 recuerda:'¡Al compás!',alRecordar(M,e,r){if(j.lista)entrar(M,r)},
 frente:PI,gesto:'botes',alegria:'botes',escribe:m=>m+' saltos seguidos',dato:e=>e.oro?'Sin pisar ni una raya':'',
 icono:d=>{d.en(32,34,1,d=>{d.forma('M-9 -26L9 -26L9 -10L-9 -10Z','#8ad06a').forma('M-19 -10L0 -10L0 6L-19 6Z','#ffc845').forma('M0 -10L19 -10L19 6L0 6Z','#ff9ac4').forma('M-9 6L9 6L9 22L-9 22Z','#6cc7f0');d.punto(0,14,3.4,'#c9765a')})},
 paso:(d,i)=>{d.forma('M14 14L50 14L50 50L14 50Z',TONOS[i]);d.linea(['M30 24L35 20L35 44','M26 26Q32 17 38 25Q40 32 25 44L41 44','M26 22L39 22L31 31Q41 32 38 40Q32 47 25 41'][i],{g:3})},
 dibujo:d=>{cielo(d,C.cielo,.40);nube(d,250,36);sol(d,48,36);seto(d,0,98,320,30);suelo(d,'#9aa0a8',.40)
  const q=(x,y,w,c,n)=>{const k=w*.24;d.forma(`M${x-w/2} ${y}L${x+w/2} ${y}L${x+w/2+k} ${y+w*.62}L${x-w/2+k*-1} ${y+w*.62}Z`,c)}
  d.forma('M120 118Q160 92 200 118Z','#7fb8ff');q(140,118,40,TONOS[6]);q(180,118,40,TONOS[7]);q(160,143,46,TONOS[5]);q(136,172,50,TONOS[3]);q(186,172,50,TONOS[4]);q(160,204,60,TONOS[2])
  monigote(d,'yo',{x:160,y:196,h:120,cara:'risa',mi:[-42,-70],md:[42,-72],pi:[-20,-26],pd:[4,0]});monigote(d,0,{x:268,y:222,h:104,cara:'grito',mi:[-10,-58],md:[10,-58]});O.piedra?.(d,226,214,.5);d.linea('M126 214L118 220M196 214L204 220',{g:2})},
 musica:{aire:'marcha',ritmo:132,acordes:'C F G C',timbre:'marimba',melodia:'C5 .5, D5 .5, E5 .5, G5 .5, E5 1, A5 1, G5 .5, E5 .5, C6 1, A5 .5, B5 .5, C6 2'},
 preparar(M){j=montar(M);j.su.m.visible=false},
 restaurar(M,e){j.su.m.visible=true;j.su.llena(3);j.lista=true},
 empezar(M,e,r,vuelve){r.entrada=M.sitio({x:X,z:Z-.6,r:1.8,prio:-3,texto:'Saltar',icono:'rayuela',permite:()=>r.activa&&j.lista,usa:()=>entrar(M,r)})
  if(vuelve){j.su.m.visible=true;j.su.llena(e.n);j.lista=true;M.plantar(0,X+1.25,Z+1.5,{rumbo:-PI/2,espera:true});return}
  j.lista=false;j.su.borra();pintar(M,r,()=>{j.lista=true;M.luego(.3,()=>{if(r.activa&&!M.K.activo&&M.dist({x:X,z:Z})<7)entrar(M,r)})})},
 tick(dt){j.su.avanzar(dt)},
 objetivo:(M)=>M.K.activo?null:M.dist({x:X,z:Z})>3?{x:X,z:Z-.6,nombre:'La rayuela'}:null,
 acabar(M,e,r,bien){r.entrada?.quitar();r.entrada=null;M.quitar(j.tiza);if(bien){j.su.llena(3);j.lista=true}else if(e.estado!==2){j.su.borra();j.su.m.visible=false}else j.su.llena(3);if(!bien)M.soltar(0)},
 limpiar(M){if(j){j.su.borra();j.su.m.visible=false;j.lista=false}}
}
function entrar(M,r){const m=crearMotor(M,r);j.motor=m;M.K.motor(m,'');m.abrir()}
