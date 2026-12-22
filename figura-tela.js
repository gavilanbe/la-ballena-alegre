// Materiales de Anahí. El dibujo de la tela, las costuras y el brillo del pelo se
// calculan sobre la postura de reposo: no se deslizan aunque la prenda se doble.
import * as T from 'three'
import {rebote} from './luz-personas.js'
export const CARA_Y=1.234
const comun=`
varying float vSombra,vTipo;varying vec3 vDato,vLocal;
float azar2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azar2(i),azar2(i+vec2(1,0)),f.x),mix(azar2(i+vec2(0,1)),azar2(i+vec2(1,1)),f.x),f.y);}
float franja(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
float campanada(float x,float w){return exp(-x*x/(w*w));}
// Relieve fino a partir de una altura en metros.
vec3 abulta(vec3 N,float h){
 vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r=cross(b,N),q=cross(N,a);float d=dot(a,r);
 vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*q);return normalize(abs(d)*N-g);
}
`
const vCab=`attribute float sombra;attribute vec3 dato;attribute float tipo;varying float vSombra,vTipo;varying vec3 vDato,vLocal;
`
const vCuerpo=`#include <begin_vertex>
 vSombra=sombra;vDato=dato;vTipo=tipo;vLocal=position;
`
// La luz ambiente se cuela menos en los pliegues; el sol, algo.
const oclusion=`
 float hueco=clamp(vSombra,0.,1.);vec3 tibio=mix(vec3(.60,.44,.42),vec3(1.),hueco);
 reflectedLight.indirectDiffuse*=tibio*mix(.50,1.,hueco);reflectedLight.directDiffuse*=mix(vec3(.70,.60,.58),vec3(1.),smoothstep(0.,.72,hueco));reflectedLight.indirectSpecular*=hueco;reflectedLight.directSpecular*=hueco;
`
const cambia=(s,pares)=>{for(const [a,b] of pares){if(!s.includes(a))throw Error('Falta '+a);s=s.replace(a,b)}return s}

// ── Ropa y equipaje ─────────────────────────────────────────────────────────
const tejidos=`
 float altura=0.,rug=.92,metal=0.,pelusa=.0;
 float t=floor(vTipo+.5),px=length(fwidth(vLocal)),cerca=1.-smoothstep(.0007,.0034,px),medio=1.-smoothstep(.0022,.0075,px);
 vec3 L=vLocal;
 if(t<.5){ // punto elástico: cuello, vueltas, cordones
  altura=.00016*cerca*sin((L.x+L.z)*1500.)*sin(L.y*1500.);pelusa=.6;
 }else if(t<1.5){ // camiseta marinera
  float v=vDato.x,m=vDato.y,r=vDato.z,w=max(fwidth(v)*.75,.0003),q=mod(v+.0195,.073);
  float torso=franja(q,.018,.0505,w)*(1.-smoothstep(.340,.344,v)),manga=franja(m,.0815,.0985,max(fwidth(m)*.75,.0003)),k=smoothstep(-.0012,.0012,r);
  float roja=mix(torso,manga,k);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.895,.052,.026),roja);
  // Costura de la sisa, dobladillos a dos agujas y punto fino.
  altura-=.0011*campanada(r,.0021)*medio;diffuseColor.rgb*=1.-.16*campanada(r,.0016)*medio;
  float dob=mix(v+.0150,m-.1060,k);altura-=medio*.0007*(campanada(dob,.0010)+campanada(dob-.0042,.0010));
  altura+=.00015*cerca*sin(L.x*1750.+sin(L.y*1750.)*.8)*sin(L.y*1750.);pelusa=1.;
  // La ballena bordada en el pecho.
  if(L.z>.05&&k<.5){
   vec2 p=vec2(L.x-.0405,v-.2715);p*=1.08;
   float cu=length(vec2(p.x+.002,p.y*(p.y>0.?1.72:2.05)))-.0335;
   vec2 c=p-vec2(.021,-.003),d=vec2(.0215,.0205);float h=clamp(dot(c,d)/dot(d,d),0.,1.);cu=min(cu,length(c-d*h)-mix(.0105,.0036,h));
   vec2 a=mat2(.80,.60,-.60,.80)*(p-vec2(.0375,.0232)),b=mat2(.72,-.69,.69,.72)*(p-vec2(.0505,.0180));
   cu=min(cu,min(length(vec2(a.x,a.y*2.1))-.0100,length(vec2(b.x,b.y*2.1))-.0100));
   float an=max(fwidth(p.x),.0004),dentro=1.-smoothstep(-an,an,cu);
   float panza=smoothstep(-an,an,-p.y-.0052-9.*(p.x+.008)*(p.x+.008))*step(p.x,.0225);
   vec3 hilo=mix(vec3(.006,.052,.105),vec3(.93,.80,.58),panza*(.72+.28*step(.35,fract((p.y+.02)*330.))));
   float ojito=1.-smoothstep(.0021,.0021+an,length(p-vec2(-.0185,.0012)));hilo=mix(hilo,vec3(1.,.93,.80),ojito);
   float chorro=1.-smoothstep(.0011,.0011+an,min(abs(length(p-vec2(-.0125,.0232))-.0068)+max(0.,(.0218-p.y))*4.,abs(length(p-vec2(.0015,.0232))-.0068)+max(0.,(.0218-p.y))*4.));
   diffuseColor.rgb=mix(diffuseColor.rgb,hilo,dentro);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.30,.36),chorro);
   altura+=max(dentro,chorro)*(.0008+.00020*cerca*sin((p.x*.6+p.y)*4200.));
  }
 }else if(t<2.5){ // pantalón de sarga
  float w=max(fwidth(vDato.y),.0003),lado=step(.045,vDato.z),b=franja(vDato.y,-.0095,.0095,w)*lado;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.86,.72),b);
  altura+=medio*(.0009*b-.0011*lado*(campanada(abs(vDato.y)-.0108,.0010)));
  altura-=.0012*medio*campanada(L.x,.0014)*step(L.y,.56);
  // Bolsillos en diagonal, con su pespunte.
  float bo=(abs(L.x)-.072)*.62+(L.y-.548)*.78;
  float en=step(0.,L.z)*step(.462,L.y);altura-=medio*en*(.0013*campanada(bo,.0011)+.0006*campanada(bo-.0052,.0008));diffuseColor.rgb*=1.-.22*medio*en*campanada(bo,.0012);
  altura+=.00013*cerca*sin((L.x+L.y*1.5+L.z)*1900.);diffuseColor.rgb*=1.+.05*cerca*sin((L.x+L.y*1.5+L.z)*1900.);pelusa=.7;
 }else if(t<3.5){ // calcetín de canalé
  float w=max(fwidth(vDato.x),.0003),r=franja(vDato.x,-.3165,-.3085,w)+franja(vDato.x,-.3330,-.3250,w);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.050,.030),r);
  float g=atan(L.z+.003,abs(L.x)-.092-(.528-L.y)*.06);altura+=.00045*medio*sin(g*34.);diffuseColor.rgb*=1.-.10*medio*smoothstep(.1,1.,-sin(g*34.));pelusa=.8;
 }else if(t<4.5){ // lona
  float k=940.;vec2 u=vec2(L.x+.45*L.z,L.y+.35*L.z)*k;altura+=.00019*cerca*(sin(u.x)*sin(u.y)+.4*sin(.5*(u.x+u.y)));
  diffuseColor.rgb*=1.+.055*cerca*sin(u.x)*sin(u.y)+.05*(ruido(L.xy*34.+L.z*20.)-.5);rug=.86;pelusa=.35;
  if(vDato.x>.0005){float e=franja(vDato.x,.0078,.0102,max(fwidth(vDato.x),.0002))*medio,p=smoothstep(.10,.22,abs(fract(vDato.y/.0105)-.5));
   altura-=.0010*e;altura+=.0018*e*p;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.62,.26),e*p*.92);}
 }else if(t<5.5){ // cuero
  float n=ruido(L.xy*420.+L.z*260.);altura+=.00022*cerca*n;diffuseColor.rgb*=.90+.22*ruido(L.xy*60.+L.z*40.);rug=.50+.12*n;
 }else if(t<6.5){rug=.38;diffuseColor.rgb*=1.+.02*(ruido(L.xz*90.)-.5);}
 else if(t<7.5){rug=.26;metal=1.;}
 else{ // rizo de toalla
  float n=ruido(L.xy*520.+L.z*410.)*.6+ruido(L.zx*760.+L.y*300.)*.4;altura+=.0007*medio*n;diffuseColor.rgb*=.90+.20*mix(.5,n,medio);rug=1.;pelusa=1.6;
 }
`
function visteTela(s,mojada){
 s.uniforms.mojada=mojada
 s.vertexShader=vCab+cambia(s.vertexShader,[['#include <begin_vertex>',vCuerpo]])
 s.fragmentShader='uniform float mojada;\n'+cambia(s.fragmentShader,[
  ['#include <common>','#include <common>\n'],
  ['void main() {',comun+'void main() {'],
  ['#include <color_fragment>','#include <color_fragment>\n'+tejidos+' diffuseColor.rgb*=mix(1.,.62,mojada*(1.-metal));'],
  ['#include <roughnessmap_fragment>','float roughnessFactor=mix(rug,.34,mojada*.8);'],
  ['#include <normal_fragment_maps>','if(altura!=0.)normal=abulta(normal,altura);'],
  ['#include <aomap_fragment>',oclusion],
  ['#include <opaque_fragment>',`
   vec3 V=normalize(vViewPosition);float canto=1.-clamp(dot(V,normal),0.,1.);
   // El borde de la tela recoge algo de luz, como la pelusa del algodón.
   outgoingLight+=diffuseColor.rgb*pelusa*.16*canto*canto*hueco;
   if(metal>.5){vec3 R=reflect(-V,normal);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float e=dot(R,up);
    outgoingLight=diffuseColor.rgb*(.34+.95*smoothstep(-.35,.75,e)-.40*smoothstep(-.10,-.45,e))*mix(.45,1.,hueco)+reflectedLight.directSpecular*1.6+vec3(1.,.92,.74)*.55*smoothstep(.80,.97,e)*hueco;}
   #include <opaque_fragment>`]])
 rebote(s)
}
// ── Piel: rubor, orejas y nudillos más vivos y un paso cálido hacia la sombra ─
const tonoPiel=`
 vec3 C=vLocal-vec3(0.,${CARA_Y.toFixed(3)},0.);float altura=0.,rug=.74;
 {
  float calor=0.;
  if(C.y>-.36&&vLocal.y>.99){
   vec2 m=vec2(abs(C.x)-.149,C.y+.069)/vec2(.066,.046);calor+=(.27+.30*sonrojo)*exp(-dot(m,m)*1.35)*smoothstep(.06,.13,C.z);
   vec3 n=(C-vec3(0.,-.056,.262))/vec3(.030,.024,.030);calor+=.36*exp(-dot(n,n));
   calor+=.34*smoothstep(.252,.272,abs(C.x))*smoothstep(-.115,-.09,C.y)*smoothstep(.02,-.01,C.y);
   calor+=.10*exp(-dot(C-vec3(0.,-.200,.17),C-vec3(0.,-.200,.17))*900.);
  }else calor+=.34*vDato.x;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.905,.155,.090),clamp(calor,0.,.8));
  diffuseColor.rgb*=1.+.035*(ruido(vLocal.xy*46.+vLocal.z*31.)-.5);
 }
`
const pasoCalido=`
 #if NUM_DIR_LIGHTS > 0
 {float nl=dot(normal,directionalLights[0].direction);
  float paso=smoothstep(-.42,.06,nl)*(1.-smoothstep(.06,.52,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.36,.075,.030)*paso*directionalLights[0].color*.17*piel;}
 #endif
`
const mejilla=`
 vec3 H=position-vec3(0.,ALTO,0.);
 {vec2 u=(vec2(abs(H.x),H.y)-vec2(.145,-.073))/vec2(.079,.042);
  float g=(1.-smoothstep(0.,1.,dot(u,u)))*smoothstep(.125,.176,H.z)*step(-.4,H.y)*sonrojo;transformed.y+=.0060*g;transformed.z+=.0040*g;}
`
// ── Rasgos: 1 ojo · 2 pestaña · 3 ceja · 4 labio · 5 boca · 6 diente · 7 lengua · 8 borde del párpado
const rasgosFrag=`
${tonoPiel} float t=floor(vTipo+.5);
 if(t>.5){
  piel=0.;
  if(t<1.5){
   vec2 p=vDato.xy;float v=vDato.z,r=length(p),R=.0345,w=max(fwidth(r),.0003);
   vec3 blanco=mix(vec3(.94,.90,.85),vec3(.92,.74,.66),.55*smoothstep(.040,.060,abs(C.x-sign(C.x)*.104)));
   float a=atan(p.y,p.x),f=ruido(vec2(a*7.,r*190.))*.6+ruido(vec2(a*15.,r*90.))*.4;
   // Más oscuro arriba y con el ámbar encendido abajo, como si la luz lo cruzara.
   float baja=smoothstep(.55,-1.,p.y/R);
   vec3 iris=mix(vec3(.050,.016,.012),vec3(.40,.155,.055),baja*smoothstep(.36,.80,r/R));iris*=.80+.46*f;
   iris=mix(iris,vec3(.62,.27,.09),.55*campanada(r/R-.74,.16)*smoothstep(-.15,-.9,p.y/max(r,.0001)));
   iris=mix(iris,vec3(.020,.008,.010),smoothstep(.80,.98,r/R));
   iris=mix(vec3(.010,.005,.007),iris,smoothstep(.40,.50,r/R));
   vec3 col=mix(iris,blanco,smoothstep(R-w,R+w,r));
   // Sombra del párpado sobre el globo.
   col*=mix(vec3(1.),vec3(.50,.40,.42),smoothstep(.56,1.,v)*.92);
   diffuseColor.rgb=col;rug=.16;propio=.46;
   float fig=clamp((vTipo-1.)/.4,0.,1.);
   vec2 b=p-vec2(-.0112,.0118);float g1=1.-smoothstep(.0078,.0078+w*1.6,length(b*vec2(1.,.90)));
   vec2 c=p-vec2(.0118,-.0118);float g2=1.-smoothstep(.0036,.0036+w*1.6,length(c));
   destello=vec3(1.,.985,.95)*(g1*.95+g2*.55)*fig;
  }else if(t<2.5){diffuseColor.rgb=vec3(.013,.006,.009);rug=.7;propio=.72;}
  else if(t<3.5){
   // Ceja peinada: pelos cortos en diagonal, más densos en el centro.
   float h=ruido(vec2(vDato.x*520.-vDato.y*3.,vDato.x*40.));diffuseColor.rgb=mix(vec3(.030,.012,.014),vec3(.105,.044,.040),h);altura=.0008*h;rug=.8;
  }else if(t<4.5){
   // vDato.x: 0 en la piel, 1 en el centro del labio; vDato.y: abajo o arriba.
   float k=smoothstep(.12,.72,vDato.x);vec3 l=mix(vec3(.72,.150,.105),vec3(.86,.235,.180),.5+.5*sin(vDato.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,l,k*.70);diffuseColor.rgb*=1.-.05*k*sin(C.x*1500.);rug=mix(.70,.34,k);piel=1.;
  }else if(t<5.5){float h=clamp(vDato.x,0.,1.);diffuseColor.rgb=mix(vec3(.090,.010,.012),vec3(.34,.050,.040),h);rug=.55;propio=.20;}
  else if(t<6.5){
   float g=abs(fract(C.x/.0165+.5)-.5)*.0165;diffuseColor.rgb=vec3(.96,.90,.80)*(1.-.26*campanada(g,.0010));diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,.55,vDato.x));rug=.22;propio=.26;
  }else if(t<7.5){diffuseColor.rgb=mix(vec3(.62,.115,.100),vec3(.92,.300,.240),vDato.x);diffuseColor.rgb*=1.-.22*campanada(C.x,.0032);rug=.36;propio=.16;}
  else {diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.105,.080),vDato.x);rug=.45;}
 }else if(vDato.z>.001){
  // Pliegue del párpado y hoyuelos.
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.13,.075),vDato.z);
 }
`
function vistePiel(s,u,rostro){
 s.uniforms.sonrojo=u.sonrojo;s.uniforms.mojada=u.mojada
 s.vertexShader='uniform float sonrojo;\n'+vCab+cambia(s.vertexShader,[['#include <begin_vertex>',vCuerpo+mejilla.replace('ALTO',rostro?'0.':CARA_Y.toFixed(3))+(rostro?`vLocal=position+vec3(0.,${CARA_Y.toFixed(3)},0.);`:'')]])
 s.fragmentShader='uniform float sonrojo,mojada;\n'+cambia(s.fragmentShader,[
  ['void main() {',comun+'void main() {'],
  ['#include <color_fragment>','#include <color_fragment>\n float piel=1.,propio=0.;vec3 destello=vec3(0.);'+(rostro?rasgosFrag:tonoPiel+' if(vTipo>6.5){piel=0.;diffuseColor.rgb=vec3(1.,.50,.045);rug=.24;propio=.35;}')],
  ['#include <roughnessmap_fragment>','float roughnessFactor=mix(rug,.30,mojada*.75*piel);'],
  ['#include <normal_fragment_maps>',rostro?'if(altura!=0.)normal=abulta(normal,altura);':''],
  ['#include <aomap_fragment>',oclusion+pasoCalido],
  ['#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.02,propio)+destello;\n#include <opaque_fragment>']])
 rebote(s)
}
// ── Pelo: hebras, borde oscuro entre mechones y dos brillos que siguen la caída ─
const peloFrag=`
 float u=vDato.x*2.,largo=vDato.y*2.,id=vDato.z/.9+.5,px=length(fwidth(vLocal)),medio=1.-smoothstep(.0020,.0090,px);
 float h1=ruido(vec2(u*7.+id*53.,largo*9.+id*7.)),h2=ruido(vec2(u*21.+id*91.,largo*16.));
 float hebras=mix(.5,h1*.58+h2*.42,.35+.65*medio),capa=vColor.r;
 vec3 raiz=vec3(.0110,.0058,.0092),claro=vec3(.066,.031,.030);
 diffuseColor.rgb=mix(raiz,claro,clamp(capa*.62+.42*(hebras-.5)+.18*smoothstep(.15,.55,largo),0.,1.));
 float entre=smoothstep(1.02,.60,abs(u));diffuseColor.rgb*=mix(.46,1.,entre);
 float altura=.0011*medio*(h1*.7+h2*.3);
`
function vistePelo(s,mojada){
 s.uniforms.mojada=mojada
 s.vertexShader='attribute vec3 hebra;varying vec3 vHebra;\n'+vCab+cambia(s.vertexShader,[['#include <begin_vertex>',vCuerpo],
  ['#include <skinnormal_vertex>','#include <skinnormal_vertex>\n vec3 hb=hebra;\n#ifdef USE_SKINNING\n hb=(skinMatrix*vec4(hb,0.)).xyz;\n#endif\n vHebra=normalMatrix*hb;']])
 s.fragmentShader='uniform float mojada;varying vec3 vHebra;\n'+cambia(s.fragmentShader,[
  ['void main() {',comun+'void main() {'],
  ['#include <color_fragment>',peloFrag+' diffuseColor.rgb*=mix(1.,.60,mojada);'],
  ['#include <normal_fragment_maps>','normal=abulta(normal,altura);'],
  ['#include <aomap_fragment>',`
   float hueco=clamp(vSombra,0.,1.);reflectedLight.indirectDiffuse*=mix(.36,1.,hueco);reflectedLight.directDiffuse*=mix(.42,1.,smoothstep(.0,.8,hueco));reflectedLight.directSpecular*=0.;reflectedLight.indirectSpecular*=0.;`],
  ['#include <opaque_fragment>',`
   vec3 V=normalize(vViewPosition),H0=normalize(vHebra),up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
   float sv=mix(.55,1.,entre)*mix(.35,1.,hueco);
   #define BRILLO(L,K,P) pow(max(0.,sqrt(max(0.,1.-pow(dot(normalize(H0+normal*(K)),normalize(L+V)),2.)))),P)
   #if NUM_DIR_LIGHTS > 0
   {vec3 S=directionalLights[0].direction;float da=smoothstep(-.12,.38,dot(normal,S));float luz=dot(reflectedLight.directDiffuse,vec3(.4))/max(.0006,dot(diffuseColor.rgb,vec3(.4)));luz=clamp(luz*1.15,0.,1.);
    float k=(hebras-.5)*.34;
    outgoingLight+=sv*da*luz*(vec3(1.,.78,.60)*.165*BRILLO(S,.12+k,mix(150.,230.,mojada))+vec3(.55,.22,.14)*.130*BRILLO(S,-.12+k,44.))*(.55+.9*h2);}
   #endif
   {float k=(hebras-.5)*.30;vec3 cielo=normalize(up+V*.35);float a=BRILLO(cielo,.06+k,52.)*smoothstep(-.05,.55,dot(normal,up)*.6+.4);outgoingLight+=sv*vec3(.50,.56,.74)*.042*a*(.4+1.2*h1);}
   float canto=pow(1.-clamp(dot(V,normal),0.,1.),3.);outgoingLight+=vec3(.30,.17,.13)*.115*canto*hueco;
   #include <opaque_fragment>`]])
}
const hecho=(m,clave,f)=>{m.onBeforeCompile=f;m.customProgramCacheKey=()=>'anahi-'+clave;return m}
export function telasAnahi(){
 const u={sonrojo:{value:0},mojada:{value:0},pelo:{value:0}}
 const base={vertexColors:true,roughness:.9}
 return {u,
  piel:hecho(new T.MeshStandardMaterial({...base,color:0xf3a67a,name:'Piel de Anahí',vertexColors:false}),'piel',s=>vistePiel(s,u,false)),
  rostro:hecho(new T.MeshStandardMaterial({...base,color:0xf3a67a,name:'Rasgos de Anahí',vertexColors:false,side:T.DoubleSide}),'rostro',s=>vistePiel(s,u,true)),
  tela:hecho(new T.MeshStandardMaterial({...base,name:'Tela de Anahí'}),'tela',s=>visteTela(s,u.mojada)),
  pelo:hecho(new T.MeshStandardMaterial({...base,name:'Pelo de Anahí',side:T.DoubleSide}),'pelo',s=>vistePelo(s,u.pelo))}
}
