// Las pizzas: seis gajos que van de bola de masa a pizza humeante sin cambiar de malla. Todas las del puesto salen en un solo dibujo.
// El sombreador sabe dar la forma (bola, disco, borde que se hincha) y el color (cruda, dorada, chamuscada).
import * as T from 'three'
import {deshace} from '../luz-personas.js'
import {conLuz} from './taller.js'
const {PI,sin,cos,sqrt,hypot,max,min,abs,floor,random,exp}=Math,TAU=2*PI
export const GAJOS=6,RADIO_P=.205
const S0=.62,S1=.93
const RUIDO=`float hP(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.);}
float nP(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hP(i),hP(i+vec2(1.,0.)),f.x),mix(hP(i+vec2(0.,1.)),hP(i+vec2(1.,1.)),f.x),f.y);}
// Queso rallado: por cada casilla, una viruta corta tirada como caiga. x: cuánto queso hay ahí; y: lo que abulta.
vec2 rallaP(vec2 p,float se,float den){float m=0.,al=0.;for(int L=0;L<2;L++){vec2 q=p*(L==0?10.5:13.)+se+float(L)*vec2(5.3,2.9),b=floor(q-.5);for(int k=0;k<4;k++){vec2 i=b+vec2(float(k-(k/2)*2),float(k/2));float r=hP(i+7.1);if(r>den)continue;vec2 c=i+.5+(vec2(hP(i+1.7),hP(i+4.3))-.5)*.75;float a=6.283*hP(i+9.7),co=cos(a),si=sin(a);vec2 d=q-c;d=vec2(d.x*co+d.y*si,-d.x*si+d.y*co);d.y+=.10*sin(d.x*4.+r*20.);float e=length(vec2(max(abs(d.x)-.40,0.),d.y)),w=1.-smoothstep(.085,.135,e);if(w>m){m=w;al=(1.-e/.135)*(.6+.4*r)+.35*float(L);}}}return vec2(m,al);}
void bordeP(vec2 u,float se,out float R,out float an,out float b1,out float b2){b1=nP(u*1.9+se);b2=nP(u*6.3+se*1.7);R=1.+.06*(b1-.5)+.022*(b2-.5);an=.185+.05*(b1-.5);}
`
// A: ángulo del gajo, semilla, lo abierta que está (0 bola, 1 disco) y lo hecha · B: salsa, queso, sabor, – · C: lo que cae el borde, onda, fase, lo que dobla la punta
const FORMA=`
vec4 formaP(float s,float a,vec4 A,vec4 B,vec4 C){
 vec2 u=vec2(cos(a),sin(a));float R,an,b1,b2;bordeP(u,A.y,R,an,b1,b2);float h=clamp(A.w,0.,1.),al=(.050+.088*h)*(.66+.55*b1+.42*(b2-.35)*(.35+.65*h)),ri=R-an,r,y;
 if(s<${S0}){float k=s/${S0};r=ri*k;vec2 p=u*r;float n=nP(p*4.1+A.y),q=nP(p*8.5+A.y*2.3),lleno=1.-smoothstep(.86,1.,k);y=.030+lleno*(.010*B.x+B.y*(.014+.030*n+h*.040*smoothstep(.60,.86,q)));}
 else if(s<${S1}){float t=(s-${S0})/${(S1-S0).toFixed(2)}*3.14159;r=ri+an*.5*(1.-cos(t));y=.030*(.5+.5*cos(t))+al*pow(max(0.,sin(t)),.82);}
 else{float k=(s-${S1})/${(1-S1).toFixed(2)};r=R*(1.-k);y=0.;}
 float v=min(1.,s/${S1})*2.,rb=.46*sin(v)*(1.+.05*(b1-.5)),yb=.40*(cos(v)+.416);if(s>${S1}){rb*=1.-(s-${S1})/${(1-S1).toFixed(2)};yb=0.;}
 float ab=smoothstep(0.,1.,A.z);r=mix(rb,r,ab);y=mix(yb,y,ab);
 float cae=ab*(-C.x*r*r+C.y*r*r*sin(2.*a+C.z)-C.w*(1.-min(r,1.))*(1.-min(r,1.)));
 return vec4(u.x*r,y+cae,u.y*r,cae);}
`
// El gajo: tapa y fondo en un abanico, y las dos caras del corte.
let gajo=null
export function geometriaGajo(){
 if(gajo)return gajo
 const P=[],N=[],I=[],NA=10,aros=[.004,.09,.19,.29,.39,.48,.56,.61,.65,.69,.735,.78,.825,.865,.90,.93,.96,.999],n=aros.length
 for(const s of aros)for(let i=0;i<=NA;i++){P.push(s,i/NA*TAU/GAJOS,0);N.push(0,1,0)}
 for(let k=0;k<n-1;k++)for(let i=0;i<NA;i++){const a=k*(NA+1)+i,b=a+1,c=a+NA+1,d=c+1;I.push(a,b,c,b,d,c)}
 for(const lado of [0,1]){const o=P.length/3,L=aros.filter(s=>s<=S1);for(const s of L)for(const f of [1,2,3]){P.push(s,lado*TAU/GAJOS,f);N.push(lado?1:-1,0,0)}for(let k=0;k<L.length-1;k++)for(let q=0;q<2;q++){const a=o+k*3+q,b=a+1,c=a+3,d=c+1;lado?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return gajo=g}
export function materialPizza({suelta=false}={}){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.7});m.name='Pizza';const uA=new T.Vector4(0,1,1,1),uB=new T.Vector4(1,1,0,0),uC=new T.Vector4();m.uni={uA:{value:uA},uB:{value:uB},uC:{value:uC}}
 m.customProgramCacheKey=()=>'pizza'+(suelta?1:0)
 m.onBeforeCompile=s=>{deshace(s);if(suelta)Object.assign(s.uniforms,m.uni)
  s.vertexShader=(suelta?'uniform vec4 uA,uB,uC;\n#define iA uA\n#define iB uB\n#define iC uC\n':'attribute vec4 iA,iB,iC;\n')+'varying vec3 vPz;varying vec4 vPa,vPb;\n'+RUIDO+FORMA+s.vertexShader
  .replace('#include <beginnormal_vertex>',`float sP=position.x,aP=position.y+iA.x,mP=position.z;vec4 pP=formaP(sP,aP,iA,iB,iC);vec3 objectNormal;
   if(mP>.5){pP.y=mix(pP.w,pP.y,mP>2.5?0.:mP>1.5?.5:1.);objectNormal=vec3(-sin(aP),0.,cos(aP))*normal.x;}
   else{float s0=max(sP,.03);vec3 p0=formaP(s0,aP,iA,iB,iC).xyz,p1=formaP(s0+.014,aP,iA,iB,iC).xyz,p2=formaP(s0,aP+.035,iA,iB,iC).xyz;objectNormal=normalize(cross(p2-p0,p1-p0)+vec3(0.,1e-6,0.));}
   vPz=vec3(pP.x,pP.y-pP.w,pP.z);vPa=iA;vPb=vec4(iB.xyz,mP);`)
  .replace('#include <begin_vertex>','vec3 transformed=pP.xyz;')
  s.fragmentShader='varying vec3 vPz;varying vec4 vPa,vPb;float gAltP,gLisoP;\n'+RUIDO+`vec3 bultoP(vec3 p,vec3 n,float h){vec3 dx=dFdx(p),dy=dFdy(p),a=cross(dy,n),b=cross(n,dx);float d=dot(dx,a);return normalize(abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b));}\n`+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 p=vPz.xz;float r=length(p),h=vPa.w,se=vPa.y,ab=smoothstep(.45,.95,vPa.z);vec2 u=p/max(r,1e-4);float R,an,b1,b2;bordeP(u,se,R,an,b1,b2);float ri=R-an;vec2 p0=p;p+=vPz.y*(1.-ab)*vec2(.83,-.61);
    float n1=nP(p*4.1+se),n2=nP(p*8.5+se*2.3),n3=nP(p*21.+se*5.),n4=nP(p*57.+3.);
    // La masa: del blanco roto al oro, y de ahí a las pecas negras del horno de leña.
    float alto=clamp(vPz.y/.13,0.,1.),t=h*(.54+.54*alto+.34*(n2-.5)+.18*(b2-.5));vec3 c=mix(vec3(.86,.72,.50),vec3(.90,.88,.80),.35*n4*(1.-h));
    c=mix(c,vec3(.90,.60,.25),smoothstep(.10,.42,t));c=mix(c,vec3(.80,.41,.10),smoothstep(.42,.86,t));c=mix(c,vec3(.47,.19,.048),smoothstep(1.03,1.40,t+.14*n3));
    float peca=smoothstep(.74,.86,nP(p*17.+se*3.))*smoothstep(.60,1.05,h)*smoothstep(.35,.8,alto);c=mix(c,vec3(.13,.055,.022),peca*.62);c=mix(c,vec3(.030,.018,.013),smoothstep(1.18,1.62,h*(.72+.55*alto)+.35*(n2-.5)));
    gAltP=(n3-.5)*.0011*(.4+h)+(n4-.5)*.00030+peca*.0007;gLisoP=.10+.16*smoothstep(.2,.9,h);
    float dentro=(1.-smoothstep(ri-.035,ri+.012,r+.055*(n2-.5)))*ab,g=atan(u.y,u.x)/6.28318+.5,k=r/ri*4.,vuelta=floor(k-g+.5)+g;
    float ms=dentro*smoothstep(0.,.10,vPb.x*4.9-vuelta+.25*(n3-.5))*step(.001,vPb.x);
    vec3 salsa=mix(vec3(.62,.060,.012),vec3(.43,.036,.010),clamp(h,0.,1.)*.8)*(.82+.36*n3);salsa=mix(salsa,vec3(.10,.018,.010),smoothstep(1.1,1.5,h)*.7);c=mix(c,salsa*.88,ms);gLisoP=mix(gLisoP,.34,ms);gAltP=mix(gAltP,.0005+(n3-.5)*.0007,ms);
    // El queso: virutas cuando cae, charcos que burbujean cuando se hace.
    vec2 ra=h<.62&&vPb.y>.001?rallaP(p,se*3.1,vPb.y*.86):vec2(0.);
    float charco=1.-(.50*n1+.34*n2+.16*n3),der=smoothstep(.12,.62,h),falta=charco*1.28-.18,mq=dentro*mix(ra.x,smoothstep(0.,.13,vPb.y*.74-falta*.98),der)*step(.001,vPb.y);
    float ampolla=smoothstep(.60,.84,n2),dora=smoothstep(.45,1.05,h);vec3 queso=mix(vec3(.98,.93,.78)*(.72+.34*ra.y),mix(vec3(.98,.70,.24),vec3(.95,.54,.12),n3*.75),der);queso=mix(queso,vec3(.52,.205,.045),dora*ampolla*(.35+.65*n3)*.95);queso=mix(queso,vec3(.07,.032,.016),smoothstep(1.12,1.5,h+.4*(ampolla-.5)));
    float canto=mq*(1.-mq)*4.;c=mix(c,queso,mq);c=mix(c,vec3(.70,.24,.035),canto*der*.45);gLisoP=mix(gLisoP,mix(.26,.60,der)*(1.-.4*smoothstep(1.1,1.5,h)),mq);gAltP=mix(gAltP,.0021+(n2-.5)*.0016*der+ampolla*.0012*dora+.0030*ra.y*(1.-der),mq);
    // Por debajo y en el corte: miga con sus ojos, y el tomate asomando.
    if(vPb.w>.5&&ab>.5){float y=vPz.y,poro=nP(vec2(r*46.,y*210.));vec3 mi=mix(vec3(.90,.77,.55),vec3(.66,.44,.21),smoothstep(.62,.80,poro)*.8);mi=mix(mi,c,smoothstep(.030,.034,y)*step(r,ri));mi=mix(mi,vec3(.55,.27,.08),smoothstep(.012,.0,y)*clamp(h,0.,1.));if(r<ri)mi=mix(mi,salsa,smoothstep(.022,.027,y)*(1.-smoothstep(.034,.040,y))*vPb.x);c=mi;gLisoP=.15;gAltP=poro*.0006;}
    diffuseColor.rgb*=c;}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(1.-gLisoP,.16,1.);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=bultoP(-vViewPosition,normal,gAltP);')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {float c=1.-clamp(dot(normal,geometryViewDir),0.,1.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.24,.17,.10)*(.35+.65*c);}`)}
 return conLuz(m)}
// ── El lote. Cada pizza es un objeto con números; `pinta()` los lleva a la malla si algo ha cambiado ──
export function crearPizzas(cuantas){
 const n=cuantas*GAJOS,g=geometriaGajo().clone(),A=new T.InstancedBufferAttribute(new Float32Array(n*4),4),B=new T.InstancedBufferAttribute(new Float32Array(n*4),4),C=new T.InstancedBufferAttribute(new Float32Array(n*4),4);for(const q of [A,B,C])q.setUsage(T.DynamicDrawUsage)
 g.setAttribute('iA',A);g.setAttribute('iB',B);g.setAttribute('iC',C);const malla=new T.InstancedMesh(g,materialPizza(),n);malla.name='Pizzas';malla.instanceMatrix.setUsage(T.DynamicDrawUsage);malla.frustumCulled=false;malla.castShadow=false;malla.receiveShadow=true;malla.count=0
 const M0=new T.Matrix4(),M1=new T.Matrix4(),M2=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3(),L=[]
 for(let k=0;k<cuantas;k++)L.push({ve:false,x:0,y:0,z:0,giro:0,rx:0,rz:0,k:1,abre:1,hecho:1,salsa:1,queso:1,sabor:0,semilla:k*3.7+1.3,cae:0,onda:0,fase:0,q:null,ex:1,ey:1,ez:1,
  gajos:Array.from({length:GAJOS},()=>({ve:true,x:0,y:0,z:0,rx:0,ry:0,rz:0,abre:0,dobla:0,matriz:null,m:new T.Matrix4()})),m:new T.Matrix4()})
 function pinta(){
  let i=0;for(const p of L){if(!p.ve)continue;if(p.q)q.copy(p.q);else q.setFromEuler(e.set(p.rx,p.giro,p.rz,'YXZ'));M0.compose(v.set(p.x,p.y,p.z),q,s.set(RADIO_P*p.k*p.ex,RADIO_P*p.k*p.ey,RADIO_P*p.k*p.ez));p.m.copy(M0)
   for(let j=0;j<GAJOS;j++){const w=p.gajos[j];if(!w.ve)continue;const a=(j+.5)*TAU/GAJOS;
    if(w.matriz)M1.copy(w.matriz);else{M1.copy(M0);if(w.x||w.y||w.z||w.rx||w.rz||w.ry||w.abre){M2.compose(v.set((w.x+cos(a)*w.abre)/RADIO_P,w.y/RADIO_P,(w.z+sin(a)*w.abre)/RADIO_P),q.setFromEuler(e.set(w.rx,w.ry,w.rz,'YXZ')),s.set(1,1,1));M1.multiply(M2)}}
    w.m.copy(M1);malla.setMatrixAt(i,M1);A.setXYZW(i,j*TAU/GAJOS,p.semilla,p.abre,p.hecho);B.setXYZW(i,p.salsa,p.queso,p.sabor,0);C.setXYZW(i,p.cae,p.onda,p.fase,w.dobla);i++}}
  malla.count=i;malla.visible=i>0;malla.instanceMatrix.needsUpdate=A.needsUpdate=B.needsUpdate=C.needsUpdate=true}
 // La altura del relleno en un punto (metros, en los ejes de la pizza): para posar encima lo que le caiga.
 return {malla,L,pinta,entera(p){for(const w of p.gajos)Object.assign(w,{ve:true,x:0,y:0,z:0,rx:0,ry:0,rz:0,abre:0,dobla:0,matriz:null})}}}
export const altura=(r,p)=>{const u=r/RADIO_P;return RADIO_P*(u<.78?.044+.030*p.queso*(1-u*.2):u<.98?.05+.07*min(1,p.hecho)*sin((u-.78)/.2*PI):0)}
// ── La porción que se lleva en la mano: el mismo gajo, suelto, con sus bocados ──
export function crearGajo(material=materialPizza({suelta:true})){const g=geometriaGajo(),m=new T.Mesh(g,material);m.scale.setScalar(RADIO_P);m.frustumCulled=false;m.castShadow=true;return m}
