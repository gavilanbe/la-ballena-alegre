// Los gorriones: limpian las migas, se llevan el borde a pulso y, si te despistas, un pellizco de tu masa.
import * as T from 'three'
import {deshace} from '../luz-personas.js'
import {techo} from '../entradas.js'
import {gorrion} from '../vivo/bichos/especies.js'
import {sombraBlanda} from '../vivo/bichos/util.js'
import {pieza} from './vista-masa.js'
const {min,max,abs,sin,cos,exp,hypot,atan2,PI,random}=Math,TAU=2*PI
const lim=(v,a,b)=>v<a?a:v>b?b:v,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,hacia=(v,m,k,dt)=>v+(m-v)*(1-exp(-k*dt)),vuelta=a=>atan2(sin(a),cos(a)),entre=(a,b)=>a+random()*(b-a),elige=L=>L[random()*L.length|0]
const TOPE=3,VIENTO=5.4
// El borde que no te comes: un arco de corteza con sus ampollas y, por dentro, los mordiscos.
function corteza(){
 const R=.185,A=12,B=9,p=[],c=[],I=[],k=new T.Color();for(let a=0;a<=A;a++)for(let b=0;b<=B;b++){const u=a/A,g=(u-.5)*1.02,w=b/B*TAU,f=max(.02,Math.sqrt(max(0,1-Math.abs(u*2-1)**9))),n=.86+.28*abs(sin(a*2.3+1))*abs(sin(w*1.5+a)),r=.0165*f*n,come=cos(w)<-.35?.62+.3*abs(sin(a*1.9)):1,x=R+cos(w)*r*come;p.push(sin(g)*x,sin(w)*r*.86+.0125,cos(g)*x-R);if(cos(w)<-.5)k.setRGB(.86,.70,.44);else k.setRGB(.74,.37,.085).lerp(new T.Color(.30,.10,.02),lim((n-.96)*4,0,1)*max(0,sin(w)));c.push(k.r,k.g,k.b);if(a<A&&b<B){const i=a*(B+1)+b;I.push(i,i+B+1,i+1,i+1,i+B+1,i+B+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);g.computeVertexNormals();return g}
// De cerca se le ven las plumas: filas de tejas con su raya oscura, puestas sobre el cuerpo en reposo para que viajen con él.
let piel=null
function emplumado(malla){
 const g=malla.geometry,a=malla.material;g.setAttribute('aR',new T.BufferAttribute(g.attributes.position.array.slice(),3));if(!piel){piel=a.clone();piel.name='Plumas de gorrión';piel.customProgramCacheKey=()=>'gorrionPlumas';piel.onBeforeCompile=(s,r)=>{a.onBeforeCompile?.(s,r)
  s.vertexShader='attribute vec3 aR;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vR=aR;')
  s.fragmentShader='varying vec3 vR;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float pf=vR.z/.0074,pc=(abs(vR.x)*1.05+vR.y*.85)/.0062;float fila=floor(pf);pc+=.5*mod(fila,2.);vec2 q=vec2(fract(pc)-.5,1.-fract(pf));float cerca=(1.-smoothstep(.35,.9,max(fwidth(pf),fwidth(vR.y/.0062))))*smoothstep(.036,.050,vR.y);
    float pardo=smoothstep(.02,.16,diffuseColor.r-diffuseColor.b),raya=exp(-q.x*q.x*46.)*smoothstep(0.,.35,q.y)*(1.-smoothstep(.7,1.,q.y)),canto=smoothstep(.34,.50,length(vec2(q.x*.95,q.y-.42)));
    diffuseColor.rgb*=1.+cerca*mix(.16,1.,pardo)*(.44*canto-.36*raya+.08);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,1.02,.86)+.012,cerca*canto*pardo*.6);}`)}}
 malla.material=piel}
export function crearGorriones(K,M,D,mat){
 const L=[],V=new T.Vector3(),W=new T.Vector3(),Q=new T.Quaternion(),Eu=new T.Euler(),geo=pieza(1,{r:.0085,bulto:.3}),mB=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide});mB.onBeforeCompile=deshace
 const borde=new T.Mesh(corteza(),mB);borde.name='Borde de pizza';borde.castShadow=true;borde.visible=false;borde.rotation.order='YXZ';K.scene.add(borde)
 const B={ve:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,rx:0,t:0,de:null},S={L,borde,B,ladron:null,luego:0,esp:2.5,robos:0,vale:()=>!K.activo}
 const suelo=(x,z)=>M.suelo(x,z),raso=(x,z)=>techo(x,z)===Infinity,son=(b,id,o={})=>{if(hypot(b.x-K.p.x,b.z-K.p.z)<18)M.sonar(id,{x:b.x,z:b.z,...o})},pio=(b,o={})=>son(b,'gorrionRoba',{fuerza:.6,...o}),cambia=(b,e)=>{b.est=e;b.te=0}
 function crea(){
  const h=gorrion(),root=new T.Group(),sm=sombraBlanda(.062),trozo=new T.Mesh(geo,mat);root.name='Gorrión de las migas';sm.name='Sombra de gorrión';trozo.visible=false;root.add(h.carne.malla,trozo);h.carne.malla.castShadow=true;h.pose({t:0,paso:0,v:0,vuela:0,parpa:0});emplumado(h.carne.malla);K.scene.add(root,sm);root.visible=sm.visible=false
  const b={h,root,sm,trozo,s:{t:random()*50,paso:0,v:0,vuela:0,abre:0,fase:0,bate:1,mira:0,alza:0,pica:0,agacha:0,canta:0,hincha:0,ladea:0,cola:0,parpa:0},x:0,y:0,z:0,g:0,inc:0,lad:0,est:'',te:0,k0:sm.scale.x,parpa:1,cola:0};L.push(b);return b}
 const libre=()=>L.find(b=>!b.est)||(L.length<TOPE?crea():null),fuera=b=>{b.est='';b.root.visible=b.sm.visible=b.trozo.visible=false;b.come=null;if(S.ladron===b)S.ladron=null}
 // Dónde tiene la punta del pico, en sus ejes: sale de cómo está hecho su cuerpo.
 function pico(b,out=V){const s=b.s,k=s.pica,w=suave(s.vuela),g=s.mira,h=s.alza-.75*k*(1-w),c=cos(.62*k*(1-w)),q=sin(.62*k*(1-w)),y=mez(.0434*c-.0298*q,.0107,w),z=mez(.0298*c+.0434*q,.038,w);return out.set(sin(g)*.036*cos(h),.062-.031*s.agacha+y+.036*sin(h),z+cos(g)*.036*cos(h))}
 const picoMundo=(b,out)=>{Q.setFromEuler(Eu.set(b.inc,b.g,b.lad,'YXZ'));return pico(b,out).applyQuaternion(Q).add(W.set(b.x,b.y,b.z))}
 // ── Volar: coge aire, da la curva, frena con el cuerpo de pie y se posa ──
 function despega(b,des,{arco=1,curva=.3,al=null,v=VIENTO}={}){b.de=[b.x,b.y,b.z];b.des=des;const d=typeof des==='function'?des():des;b.L=max(.6,hypot(d[0]-b.x,d[2]-b.z));b.dv=max(.55,b.L/v+.30);b.cur=entre(-1,1)*b.L*curva;b.arco=arco;b.al=al;b.s.pica=0;cambia(b,'vuela');son(b,'aleteo',{tono:1.45+.15*random(),fuerza:.8})}
 function vuela(b,dt){
  const s=b.s,u=min(1,b.te/b.dv),d=typeof b.des==='function'?b.des():b.des,en=a=>{const k=mez(a,suave(a),.55),c=sin(k*PI)*b.cur,X=(d[0]-b.de[0])/b.L,Z=(d[2]-b.de[2])/b.L;return [mez(b.de[0],d[0],k)+Z*c,mez(b.de[1],d[1],k)+b.arco*sin(PI*k**.82)**.85,mez(b.de[2],d[2],k)-X*c]},p=en(u),q=en(min(1,u+.03)),x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],freno=b.sale?0:suave((u-.78)/.2)
  if(u<.97&&hypot(x,z)>1e-5){const g=vuelta(atan2(x,z)-b.g);b.g+=g*(1-exp(-10*dt));b.lad=hacia(b.lad,lim(-g*1.2,-.8,.8),7,dt)}else{b.lad=hacia(b.lad,0,10,dt);if(b.gFin!=null)b.g+=vuelta(b.gFin()-b.g)*(1-exp(-12*dt))}
  b.inc=hacia(b.inc,mez(-lim(atan2(y,hypot(x,z)+1e-5),-.7,.8)*.7,-.85,freno),10,dt);[b.x,b.y,b.z]=p;s.vuela=hacia(s.vuela,u>.985&&!b.sale?0:1,16,dt);s.abre=1;s.v=0;s.fase+=dt*TAU*12.5*(u<.2||freno>.2?1.15:1);s.bate=hacia(s.bate,u>.35&&u<.7&&sin(b.te*9)>.55?.15:1,14,dt);s.mira=hacia(s.mira,0,8,dt);s.agacha=0;s.alza=hacia(s.alza,.2*freno,8,dt)
  if(u>=1){if(b.sale)return fuera(b);s.vuela*=.5;cambia(b,'posa');b.al?.(b)}}
 // Un punto del cielo por donde irse o venir, a la vista si se puede.
 function cielo(b,d=11,alto=4.6){const c=K.camera.getWorldDirection(V),g=atan2(c.x,c.z)+entre(-.55,.55),x=K.p.x+sin(g)*d,z=K.p.z+cos(g)*d;return [x,suelo(x,z)+alto,z]}
 function huye(b,susto=true){b.sale=true;b.come=null;b.gFin=null;b.inc=-.2;const c=cielo(b),a=susto?atan2(b.x-K.p.x,b.z-K.p.z)+entre(-.5,.5):atan2(c[0]-b.x,c[2]-b.z),d=entre(10,14),x=b.x+sin(a)*d,z=b.z+cos(a)*d;despega(b,[x,suelo(x,z)+entre(4.2,6),z],{arco:.5,curva:.22,v:6.2});if(susto)M.luego(.05,()=>pio(b,{fuerza:.45,tono:1.1}))}
 // Entra uno: del cielo a `des`.
 function entra(des,o){const b=libre();if(!b)return null;[b.x,b.y,b.z]=cielo(b);b.g=random()*TAU;b.inc=b.lad=0;b.sale=false;b.gFin=null;b.come=null;Object.assign(b.s,{vuela:1,abre:1,pica:0,mira:0,agacha:0,canta:0,hincha:0,ladea:0});b.root.visible=b.sm.visible=true;b.trozo.visible=false;b.trae=null;despega(b,des,o);return b}
 // ── Lo que hay para comer ──
 const quietas=()=>D.migas.L.filter(m=>m.y<=m.s+.001&&!L.some(b=>b.come===m)),lejos=(x,z)=>hypot(x-K.p.x,z-K.p.z)
 function junto(q,r=.22){for(let i=0;i<10;i++){const a=atan2(q.x-K.p.x,q.z-K.p.z)+entre(-1.5,1.5),x=q.x+sin(a)*r,z=q.z+cos(a)*r;if(!M.choca({x,z},suelo(x,z)+.1,.09))return [x,suelo(x,z),z]}return null}
 // Con hambre: primero el borde, que es el premio; si ya es de otro, la miga más cercana.
 function busca(b){
  if(B.ve&&B.y<=B.s+.001&&!B.de){B.de=b;b.come=B;b.pun=null;return}
  let m=null,d0=5;for(const q of quietas()){const d=hypot(q.x-b.x,q.z-b.z);if(d<d0){d0=d;m=q}}b.come=m}
 const VIVE={
  posa(b,dt){const s=b.s;b.inc=hacia(b.inc,0,14,dt);b.lad=0;b.y=suelo(b.x,b.z);s.vuela=hacia(s.vuela,0,12,dt);s.abre=hacia(s.abre,0,6,dt);s.agacha=.5*sin(PI*min(1,b.te/.22));if(b.te>.30){busca(b);cambia(b,b.come?'salta':'mira');b.sigue=entre(.5,1.2)}},
  // Mira a un lado, al otro, a ti. Si no hay nada más, se va.
  mira(b,dt){const s=b.s,e=vuelta(atan2(K.p.x-b.x,K.p.z-b.z)-b.g);b.y=suelo(b.x,b.z);b.inc=hacia(b.inc,0,10,dt);s.pica=hacia(s.pica,0,14,dt);s.agacha=0;s.mira=hacia(s.mira,b.te%.9<.45?lim(e,-1.15,1.15):.7*sin(b.te*5),13,dt);s.ladea=hacia(s.ladea,b.te%.9<.45?.35:0,9,dt);if(b.te>.25&&!b.dijo&&random()<.5)pio(b,{fuerza:.35,tono:1.15});b.dijo=true;if(b.te>b.sigue){b.dijo=false;s.ladea=0;busca(b);if(b.come)cambia(b,'salta');else huye(b,false)}},
  // A saltitos hasta tenerla delante del pico.
  salta(b,dt){const s=b.s,q=b.come;if(!q||q!==B&&!D.migas.L.includes(q)||q===B&&!B.ve){b.come=null;return cambia(b,'mira')}
   const [px,pz]=q===B?punta(b):[q.x,q.z],dx=px-b.x,dz=pz-b.z,d=hypot(dx,dz),g=vuelta(atan2(dx,dz)-b.g);s.pica=hacia(s.pica,0,14,dt);s.mira=hacia(s.mira,lim(g,-.6,.6),10,dt);s.agacha=0;b.bo=(b.bo||0)+dt*5.6;const u=b.bo%1;b.g+=g*(1-exp(-9*dt));if(d>.094&&abs(g)<1){const l=min(d-.091,.62*dt*(u<.7?1:.1));b.x+=sin(b.g)*l;b.z+=cos(b.g)*l}b.y=suelo(b.x,b.z)+.034*max(0,sin(u*PI))*(d>.10?1:0);b.inc=hacia(b.inc,-.10*cos(u*PI),14,dt);if(d<.100&&abs(g)<.4){b.y=suelo(b.x,b.z);cambia(b,q===B?'agarra':'pica');b.dio=0}else if(b.te>6){b.come=null;if(q===B)B.de=null;cambia(b,'mira')}},
  pica(b,dt){const s=b.s,q=b.come,u=b.te*2.6,f=u%1,k=f<.32?suave(f/.26):1-suave((f-.32)/.34);s.mira=hacia(s.mira,0,20,dt);s.pica=k;s.agacha=.35*k;b.inc=.62*k;if(k>.96&&b.dio<=(u|0)){b.dio=(u|0)+1;son(b,'pincitas',{tono:1.7,fuerza:.35});const w=picoMundo(b,V);M.motas({x:w.x,y:suelo(w.x,w.z)+.008,z:w.z},{n:2,color:['#f0dcb4','#c9a878'],vel:.25,sube:.35,cae:3,roza:1,dur:.35,tam:.008,crece:1,alfa:.9,forma:'trozo'});if(b.dio>=2){if(q)D.migas.quita(q);b.come=null}}if(u>2.05){b.inc=0;cambia(b,'mira');b.sigue=entre(.35,.8)}},
  // El borde pesa más que él: lo engancha, tira, y no cede…
  agarra(b,dt){const s=b.s,t=b.te;s.mira=hacia(s.mira,0,20,dt);if(t<.30){const k=suave(t/.2);s.pica=k;b.inc=.55*k;if(!b.dio){b.dio=1;son(b,'pincitas',{tono:1.4,fuerza:.5})}return}
   const u=t-.30,f=u*2.1%1,tira=u<1.5;s.pica=.75;s.agacha=.3;if(tira){// tres tirones hacia atrás
     const k=f<.3?suave(f/.3):1-suave((f-.3)/.6);b.inc=.42-.55*k;s.abre=k;s.vuela=.16*k;s.fase+=dt*60*k;const l=.13*dt*k*2.2;b.x-=sin(b.g)*l;b.z-=cos(b.g)*l;b.y=suelo(b.x,b.z);if((u*2.1|0)!==b.tiron){b.tiron=u*2.1|0;son(b,'pinaSuelo',{tono:1.8,fuerza:.35})}}
   else{b.tiron=null;b.trae=B;b.y0=b.y;cambia(b,'carga');if(lejos(b.x,b.z)<6)M.luego(.7,()=>{if(!K.activo||S.vale())M.dice('yo',elige(['¡Que se lo lleva entero!','¡Mira cómo puede con él!','¡Buen provecho, señor gorrión!']),{dur:1.9})})}engancha(b,dt)},
  // …hasta que sí: a pulso, bajando a ratos, y al pino.
  carga(b,dt){const s=b.s,t=b.te;s.vuela=hacia(s.vuela,1,14,dt);s.abre=1;s.bate=1;s.pica=.5;s.fase+=dt*TAU*14;b.inc=hacia(b.inc,-.55,8,dt);const alto=.46*suave(t/.5)-.30*suave((t-.55)/.3)+.34*suave((t-.95)/.4);b.y=b.y0+alto;b.lad=.25*sin(t*13);b.x+=.10*sin(t*7)*dt;if(!b.quejo&&t>.55){b.quejo=true;pio(b,{tono:.85})}if((b.al_=(b.al_||0)-dt)<0){b.al_=.34;son(b,'aleteo',{tono:1.6,fuerza:.7})}
   if(t>1.35){b.quejo=false;b.sale=true;b.gFin=null;const c=cielo(b,13,5.2);despega(b,c,{arco:.6,curva:.15,v:3.6});for(const q of L)if(q!==b&&/^(mira|salta|pica)$/.test(q.est))M.luego(entre(.3,.6),()=>{if(q.est&&q.est!=='vuela'){q.sale=true;q.come=null;q.gFin=null;despega(q,[c[0]+entre(-1,1),c[1],c[2]+entre(-1,1)],{arco:.7,curva:.15,v:4.2});pio(q)}})}},
  // ── El ladrón, posado en tu brazo ──
  brazo(b,dt){
   const s=b.s,t=b.te,m=D.masa,q=elBrazo(b);if(!q||D.donde!=='juego')return huye(b);b.x=q[0];b.y=q[1];b.z=q[2];b.g+=vuelta(rumboMasa(b)-b.g)*(1-exp(-14*dt));s.vuela=hacia(s.vuela,0,12,dt);s.abre=hacia(s.abre,0,7,dt);b.lad=hacia(b.lad,0,10,dt)
   const e=vuelta(atan2(K.camera.position.x-b.x,K.camera.position.z-b.z)-b.g),pica=(a,n)=>{const u=(t-a)/.30;return u>0&&u<1?(u<.35?suave(u/.3):1-suave((u-.35)/.5)):0}
   if(t<1.25){// te mira, mira la masa, te vuelve a mirar: nadie ha visto nada
    s.agacha=.6*sin(PI*min(1,t/.25));b.inc=hacia(b.inc,0,12,dt);const yo=t<.55||t>.95;s.mira=hacia(s.mira,yo?lim(e,-1.35,1.35):0,16,dt);s.alza=hacia(s.alza,yo?.34:-.2,12,dt);s.ladea=hacia(s.ladea,yo?.38:0,12,dt);return}
   s.mira=hacia(s.mira,0,18,dt);s.ladea=hacia(s.ladea,0,14,dt);s.alza=hacia(s.alza,0,14,dt)
   if(t<2.0){const k=max(pica(1.25),pica(1.62));s.pica=k;s.agacha=.25*k;b.inc=.30*k;const n=t<1.6?1:2;if(k>.95&&b.dio<n){b.dio=n;son(b,'pincitas',{tono:1.25,fuerza:.5});toca(b,.0085)}return}
   if(!b.s_){// Engancha.
    s.pica=hacia(s.pica,1,30,dt);b.inc=hacia(b.inc,.30,24,dt);if(t>2.12){elBrazo(b,true);b.h_={i:orilla.i,p:[...orilla.p],n:[...orilla.n]};b.s_=m.pellizca(b.h_.p,.0115,b.h_.n,[orilla.uz,0,-orilla.ux]);b.dio=3;M.sonar('masaTira',{fuerza:.6,tono:1.25})}return}
   const u=t-2.12,f=1.25,k=suave(u/f),tr=sin(u*21)*.10*(1-k*.4);s.pica=1-.70*k;b.inc=.30-.85*k+tr*.5;b.atras=.030*k;s.vuela=.30*k;s.abre=k;s.fase+=dt*(20+60*k);s.agacha=.3*(1-k)
   picoMundo(b,V);D.sitio.worldToLocal(V);const p=b.h_.p;let x=V.x-p[0],y=V.y+m.baja(V.x,V.z)-p[1],z=V.z-p[2];const l=hypot(x,y,z),tope=.105;if(l>tope){x*=tope/l;y*=tope/l;z*=tope/l}m.estira(b.s_,x,max(y,.012*k),z);if((b.ch=(b.ch||0)-dt)<0){b.ch=.4;M.sonar('masaTira',{fuerza:.4,tono:1.3+.3*k})}
   if(u>f){m.deja();b.s_=null;m.vol*=.965;S.robos++;M.sonar('masaRompe');picoMundo(b,V);D.sitio.worldToLocal(V);D.alRobo?.(b.h_,[V.x,V.y+m.baja(V.x,V.z),V.z]);b.atras=0;b.trozo.visible=true;b.trae=null;M.luego(.12,()=>{pio(b,{fuerza:.8});M.dice('yo',elige(['¡Eh! ¡Ladrón!','¡Oye! ¡Que es mía!','¡Será caradura!']),{dur:1.7})});b.sale=true;b.gFin=null;const c=cielo(b,9,4.4);despega(b,c,{arco:.35,curva:.2,v:4.6});S.ladron=null}}}
 // Por qué punta se coge el borde, y cómo cuelga del pico.
 function punta(b){const c=cos(B.g),s=sin(B.g),en=q=>{const X=sin(q*.44)*.185,Z=cos(q*.44)*.185-.185;return [B.x+X*c+Z*s,B.z-X*s+Z*c]},a=en(-1),z=en(1);b.pun??=hypot(a[0]-b.x,a[1]-b.z)<hypot(z[0]-b.x,z[1]-b.z)?-1:1;return b.pun<0?a:z}
 function engancha(b,dt){const w=picoMundo(b,V),q=b.pun||1;const cae=suave((w.y-suelo(w.x,w.z)-.05)/.14),g=b.g+q*(PI/2)*(1-.35*cae);B.g+=vuelta(g-B.g)*(1-exp(-7*dt));B.rz=hacia(B.rz||0,q*1.12*cae,8,dt);const c=cos(B.g),s=sin(B.g),X=sin(q*.44)*.185,Z=cos(q*.44)*.185-.185,x=X*cos(B.rz),y=X*sin(B.rz);B.x=w.x-(x*c+Z*s);B.y=w.y-y-.012;B.z=w.z-(-x*s+Z*c);const f=suelo(B.x,B.z);if(B.y<f)B.y=f}
 // Dónde se posa: en tu brazo izquierdo, hacia el codo lo justo para que el pico llegue a la orilla de la masa.
 const orilla={hay:false,p:[0,0,0],n:[0,1,0],d:.05,ux:-1,uz:0},Wa=new T.Vector3(),We=new T.Vector3()
 function elBrazo(b,mide=false){
  const h=M.mano('yo',1);if(!h?.parent)return null;h.updateWorldMatrix(true,false);const g=D.sitio;g.updateMatrixWorld(true);Wa.setFromMatrixPosition(h.matrixWorld);We.setFromMatrixPosition(h.parent.matrixWorld);const ax=Wa.x,ay=Wa.y,az=Wa.z,ex=We.x,ey=We.y,ez=We.z;g.worldToLocal(Wa);g.worldToLocal(We)
  if(mide||!orilla.hay){const l=hypot(We.x,We.z)||1,ux=We.x/l,uz=We.z/l;orilla.hay=true;Object.assign(orilla,{d:.05,ux,uz});for(const y of [.058,.042,.028,.016,.008]){const q=D.masa.rayo(ux*.26,y,uz*.26,-ux,0,-uz);if(q){orilla.d=q.x*ux+q.z*uz;orilla.p=[q.x,q.y+D.masa.baja(q.x,q.z),q.z];orilla.n=[q.nx,q.ny,q.nz];orilla.i=q.i;break}}}
  const w=Wa.x*orilla.ux+Wa.z*orilla.uz,e=We.x*orilla.ux+We.z*orilla.uz,k=lim((orilla.d+.082+(b?.atras||0)-w)/((e-w)||1),.04,.9);return [mez(ax,ex,k),mez(ay,ey,k)+.029,mez(az,ez,k)]}
 const rumboMasa=b=>{const p=D.sitio.position;return atan2(p.x-b.x,p.z-b.z)}
 function toca(b,r){elBrazo(b,true);const m=D.masa,q=m.hunde([{o:orilla.p,d:orilla.n.map(v=>-v)}],r);m.aprieta(q,.006);m.deja()}
 // ── Quién viene, y a qué ──
 // Desde el juego: si llevas un rato mirándola sin tocarla, al aire libre y de día, baja uno.
 S.tienta=(dt,ocio)=>{if((S.luego-=dt)>0||ocio<5.5||S.ladron||D.figura||K.dia>.5||!raso(K.p.x,K.p.z)||D.masa.seca>.8||D.masa.vol<D.vol*.7)return;orilla.hay=false;const b=entra(()=>elBrazo()||[K.p.x,K.p.y+1,K.p.z],{arco:.4,curva:.12,al:q=>{q.dio=0;q.s_=null;q.atras=0;cambia(q,'brazo');D.pisa?.(.30);son(q,'pincitas',{tono:1.9,fuerza:.4})}});if(!b)return;b.gFin=()=>rumboMasa(b);S.ladron=b;S.luego=75+50*random()}
 // Te mueves: suelta lo que tenga y se va. Devuelve si había alguien a quien espantar.
 S.espanta=()=>{const b=S.ladron;if(!b)return false;if(b.s_){D.masa.deja();b.s_=null;M.sonar('masaSale',{fuerza:.8})}const w=[b.x,b.y+.06,b.z];if(b.est==='brazo'){M.motas({x:w[0],y:w[1],z:w[2]},{n:2,color:['#a4683a','#e4d8c6'],vel:.35,sube:.35,cae:.25,roza:2.4,dur:1.5,tam:.03,crece:1,suave:.2,alfa:.95,forma:'aguja',ancho:.03});if(b.te>1.2)M.dice('yo',elige(['¡Fuera de aquí, listo!','¡Te he visto!','¡Esta no, bonito!']),{dur:1.5})}S.ladron=null;S.luego=max(S.luego,40);huye(b);return true}
 // El borde, por los aires: rebota y se queda.
 S.tira=(p,r)=>{Object.assign(B,{ve:true,x:p.x,y:p.y,z:p.z,vx:sin(r)*1.7+entre(-.3,.3),vy:2.3,vz:cos(r)*1.7+entre(-.3,.3),g:random()*TAU,w:entre(5,9),rx:random()*3,rz:0,t:0,de:null,s:-99});borde.visible=true;S.esp=entre(1.6,2.6);M.sonar('masaSube',{fuerza:.4,tono:1.3})}
 function cae(dt){
  B.t+=dt;B.s=suelo(B.x,B.z)+.001;if(B.de?.trae===B||B.de?.est==='agarra')return;if(B.y>B.s||B.vy>0){B.vy-=9.8*dt;const x=B.x+B.vx*dt,z=B.z+B.vz*dt,q=V.set(x,0,z);if(M.choca(q,B.y+.03,.06)){B.vx*=-.35;B.vz*=-.35}else{B.x=x;B.z=z}B.y+=B.vy*dt;B.g+=B.w*dt;B.rx+=B.w*.8*dt;if(B.y<=B.s){B.y=B.s;const f=-B.vy;B.vy=f>1.1?f*.32:0;B.vx*=.45;B.vz*=.45;B.w*=.4;if(f>.6)M.sonar('pinaSuelo',{x:B.x,z:B.z,tono:.8,fuerza:lim(f/4,.2,.9)})}}
  else B.rx=vuelta(B.rx)*exp(-14*dt)
  if(B.t>150||lejos(B.x,B.z)>40){B.ve=false;borde.visible=false}}
 function pinta(b,dt){
  const s=b.s;s.t+=dt;if((b.parpa-=dt)<0)b.parpa=entre(1.2,4);s.parpa=b.parpa<.10?1:0;if((b.cola-=dt)<-.12)b.cola=entre(.6,2.4);s.cola=hacia(s.cola,b.cola<0?.55:.08,24,dt);b.h.pose(s,dt);b.root.position.set(b.x,b.y,b.z);b.root.quaternion.setFromEuler(Eu.set(b.inc,b.g,b.lad,'YXZ'));if(b.trozo.visible)b.trozo.position.copy(pico(b,V)).y-=.004
  const f=suelo(b.x,b.z),h=max(0,b.y-f),e=b.k0*(1+h*.5)*max(.05,1-h/3.6);b.sm.visible=h<3.4&&b.est!=='brazo';b.sm.position.set(b.x,f+.012,b.z);b.sm.rotation.y=b.g;b.sm.scale.set(e*.8,1,e*1.2)}
 S.tick=dt=>{
  if(B.ve)cae(dt);const hay=(B.ve&&B.y<=B.s+.001&&!B.de?1:0)+D.migas.L.length
  // Correr hacia ellos los espanta; quieta, se acercan a un palmo.
  for(const b of L){if(!b.est)continue;b.te+=dt;if(b!==S.ladron&&b.est!=='vuela'&&b.est!=='carga'){const d=lejos(b.x,b.z),v=K.motion.speed;if(d<(v>3?2.6:v>.4?1.45:.28)){if(b.come===B)B.de=null;huye(b);S.esp=entre(3.5,6);pinta(b,dt);continue}}
   if(b.est==='vuela')vuela(b,dt);else VIVE[b.est]?.(b,dt);if(b.trae===B)engancha(b,dt);if(!b.est){if(b.trae===B){b.trae=null;B.ve=false;B.de=null;borde.visible=false}continue}pinta(b,dt)}
  if(B.ve){borde.position.set(B.x,B.y,B.z);borde.rotation.set(B.rx,B.g,B.rz||0)}
  if(hay&&K.dia<=.5&&!K.panel&&S.vale()){if((S.esp-=dt)<0){S.esp=entre(.5,1.6);const n=L.filter(b=>b.est&&b!==S.ladron).length,L_=quietas(),q=B.ve&&!B.de&&B.y<=B.s+.001?B:L_[0];if(q&&n<min(TOPE-1,1+hay/4|0)+(B.ve?1:0)&&n<TOPE&&lejos(q.x,q.z)>.30&&lejos(q.x,q.z)<16&&raso(q.x,q.z)&&K.motion.speed<3){const d=junto(q);if(d)entra(d,{arco:.6,curva:.25})}}}else if(!hay)S.esp=entre(2.2,3.6)}
 crea()
 S.limpiar=()=>{if(S.ladron?.s_)D.masa.deja();for(const b of L){b.s_=null;b.trae=null;fuera(b)}S.ladron=null;Object.assign(B,{ve:false,de:null});borde.visible=false;S.luego=max(S.luego,8)}
 return S}
