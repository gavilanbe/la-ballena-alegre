// Materiales de Anahí. El dibujo de la tela, las costuras y el brillo del pelo se
// calculan sobre la postura de reposo: no se deslizan aunque la prenda se doble.
import * as T from 'three'
import {pesosActivos} from './sombras.js'
import {reboteGente,deshaceGente} from './luz-personas.js'
export const CARA_Y=1.234
export const comun=`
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
export const vCab=`attribute float sombra;attribute vec3 dato;attribute float tipo;varying float vSombra,vTipo;varying vec3 vDato,vLocal;
`
export const vCuerpo=`#include <begin_vertex>
 vSombra=sombra;vDato=dato;vTipo=tipo;vLocal=position;
`
// La luz ambiente se cuela menos en los pliegues; el sol, algo.
export const oclusion=`
 float hueco=clamp(vSombra,0.,1.);vec3 tibio=mix(vec3(.60,.44,.42),vec3(1.),hueco);
 reflectedLight.indirectDiffuse*=tibio*mix(.50,1.,hueco);reflectedLight.directDiffuse*=mix(vec3(.70,.60,.58),vec3(1.),smoothstep(0.,.72,hueco));reflectedLight.indirectSpecular*=hueco;reflectedLight.directSpecular*=hueco;
`
export const cambia=(s,pares)=>{for(const [a,b] of pares){if(!s.includes(a))throw Error('Falta '+a);s=s.replace(a,b)}return s}

// ── Ropa y equipaje ─────────────────────────────────────────────────────────
const dibujos=`
float ballena(inout vec3 tela,vec2 p,float cerca){
 if(abs(p.x)>.075||abs(p.y)>.06)return 0.;
 float cu=length(vec2(p.x+.002,p.y*(p.y>0.?1.72:2.05)))-.0335;
 vec2 c=p-vec2(.021,-.003),d=vec2(.0215,.0205);float h=clamp(dot(c,d)/dot(d,d),0.,1.);cu=min(cu,length(c-d*h)-mix(.0105,.0036,h));
 vec2 a=mat2(.80,.60,-.60,.80)*(p-vec2(.0375,.0232)),b=mat2(.72,-.69,.69,.72)*(p-vec2(.0505,.0180));
 cu=min(cu,min(length(vec2(a.x,a.y*2.1))-.0100,length(vec2(b.x,b.y*2.1))-.0100));
 float an=max(fwidth(p.x),.0004),dentro=1.-smoothstep(-an,an,cu);
 float panza=smoothstep(-an,an,-p.y-.0052-9.*(p.x+.008)*(p.x+.008))*step(p.x,.0225);
 vec3 hilo=mix(vec3(.006,.052,.105),vec3(.93,.80,.58),panza*(.72+.28*step(.35,fract((p.y+.02)*330.))));
 float ojito=1.-smoothstep(.0021,.0021+an,length(p-vec2(-.0185,.0012)));hilo=mix(hilo,vec3(1.,.93,.80),ojito);
 float chorro=1.-smoothstep(.0011,.0011+an,min(abs(length(p-vec2(-.0125,.0232))-.0068)+max(0.,(.0218-p.y))*4.,abs(length(p-vec2(.0015,.0232))-.0068)+max(0.,(.0218-p.y))*4.));
 tela=mix(tela,hilo,dentro);tela=mix(tela,vec3(.012,.30,.36),chorro);
 return max(dentro,chorro)*(.0008+.00020*cerca*sin((p.x*.6+p.y)*4200.));
}
float flor5(vec2 p,float r){float a=atan(p.y,p.x);return length(p)-r*(.74+.26*cos(a*5.));}
float hoja(vec2 p,vec2 o,float g,float l){p-=o;p=vec2(cos(g)*p.x+sin(g)*p.y,-sin(g)*p.x+cos(g)*p.y);return length(vec2(p.x,p.y*2.6))-l;}
`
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
  if(L.z>.05&&k<.5)altura+=ballena(diffuseColor.rgb,vec2(L.x-.0405,v-.2715)*1.08,cerca);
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
  if(t>8.5){rug=.92;altura=0.;pelusa=0.;diffuseColor.rgb=vColor.rgb;}
 }
 if(t>8.5){
 if(t<9.5){ // blusa de algodón: canesú, vainica en el bajo y ramo bordado a cada lado
  float v=vDato.x,m=vDato.y,r=vDato.z,k=smoothstep(-.0012,.0012,r);
  altura-=.0011*campanada(r,.0021)*medio;diffuseColor.rgb*=1.-.13*campanada(r,.0016)*medio;
  float can=campanada(v-.3110,.0014)*(1.-k);altura-=.0012*can*medio;diffuseColor.rgb*=1.-.14*can*medio;
  altura+=.00011*cerca*sin(L.x*2000.)*sin(L.y*2000.);pelusa=1.;
  float g=atan(L.x,L.z)*4.7746,w=max(fwidth(v),.0004);
  if(k<.5&&v<.02){
   vec2 q=vec2(fract(g)-.5,(v+.0105)/.0370);float oj=length(q*vec2(1.,1.))-.165;
   float an=max(fwidth(q.x),.03);float ag=1.-smoothstep(-an,an,oj);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.30,.25),ag*.72*medio);altura+=medio*(.0009*campanada(oj-.05,.05)-.0016*ag);
   float li=campanada(v-.0040,.0011);altura-=.0008*li*medio;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.36,.38),franja(v,.0062,.0088,w));
  }
  if(k<.5&&L.z>.03){
   vec2 p=vec2(abs(L.x),v);float an=max(fwidth(p.x),.0004),y=p.y;
   float tx=.0470+.0120*sin((y-.150)*40.),ta=abs(p.x-tx)-.0011;ta=max(ta,max(.150-y,y-.292));
   float ho=1.;for(int i=0;i<5;i++){float q=.166+float(i)*.0245,l=mod(float(i),2.)<.5?1.:-1.,x=.0470+.0120*sin((q-.150)*40.);ho=min(ho,hoja(p,vec2(x+l*.0085,q+.0050),l>0.?.62:2.52,.0092));}
   vec3 c=diffuseColor.rgb;float md=0.,s=1.-smoothstep(-an,an,min(ta,ho));c=mix(c,vec3(.010,.330,.330)*(.86+.28*step(.5,fract((p.x+p.y)*620.))),s);md=s;
   vec2 f1=p-vec2(.0560,.2930),f2=p-vec2(.0325,.2500),f3=p-vec2(.0660,.2080),f4=p-vec2(.0330,.1720);
   s=1.-smoothstep(-an,an,flor5(f1,.0150));c=mix(c,vec3(.900,.090,.050),s);md=max(md,s);
   s=1.-smoothstep(-an,an,flor5(f2,.0125));c=mix(c,vec3(1.,.44,.055),s);md=max(md,s);
   s=1.-smoothstep(-an,an,flor5(f3,.0115));c=mix(c,vec3(.900,.090,.050),s);md=max(md,s);
   s=1.-smoothstep(-an,an,flor5(f4,.0090));c=mix(c,vec3(.030,.40,.42),s);md=max(md,s);
   float ce=min(min(length(f1)-.0040,length(f2)-.0034),min(length(f3)-.0031,length(f4)-.0026));s=1.-smoothstep(-an,an,ce);c=mix(c,vec3(1.,.66,.16),s);
   diffuseColor.rgb=c;altura+=md*medio*(.0007+.0002*cerca*sin((p.x*.8+p.y)*3600.));
  }
 }else if(t<10.5){ // neopreno: rosa arriba, azul abajo, costadillo y olas en la cintura
  float v=vDato.x,m=vDato.y,k=smoothstep(-.0010,.0010,vDato.z),an=atan(L.x,L.z),w=max(fwidth(v)*.8,.0004);
  vec3 rosa=diffuseColor.rgb,azul=vec3(.0075,.092,.170),menta=vec3(.24,.86,.64),nata=vec3(1.,.88,.64),coral=vec3(1.,.095,.050);
  float o=v-.0620-.0115*sin(an*4.+.6)-.0045*sin(an*7.+2.),bj=(abs(L.x)-.092)*.05996-(L.y-.528)*.9982;
  // Costadillo: una curva que baja de la sisa y se ensancha en la cadera.
  float cz=L.z+.004-.020*smoothstep(.14,.30,v),an2=mix(.030,.062,smoothstep(.32,.06,v)),co=abs(cz)-an2;float la=max(fwidth(co)*.8,.0004);
  vec3 c=mix(rosa,azul,1.-smoothstep(-la,la,co));c=mix(c,nata,franja(co,.0002,.0046,la));
  c=mix(c,azul,1.-smoothstep(-w,w,o));c=mix(c,menta,franja(o,.0000,.0085,w));c=mix(c,nata,franja(o,.0085,.0145,w));c=mix(c,coral,franja(o,.0145,.0255,w));
  float wb=max(fwidth(bj)*.8,.0004),pier=step(v,.0);c=mix(c,menta,franja(bj,.0905,.0965,wb)*pier);c=mix(c,coral,smoothstep(-wb,wb,bj-.1025)*pier);
  float wm=max(fwidth(m)*.8,.0004);vec3 cm=mix(rosa,nata,franja(m,.0690,.0750,wm));cm=mix(cm,coral,smoothstep(-wm,wm,m-.0830));c=mix(c,cm,k);
  diffuseColor.rgb=c;
  altura-=medio*(.0010*campanada(vDato.z,.0018)+.0009*(1.-k)*step(.0,o)*campanada(co,.0012)+.0008*campanada(o,.0012));
  // Cremallera corta en el pecho.
  if(k<.5&&L.z>.02&&v>.205){float x=abs(L.x);diffuseColor.rgb=mix(diffuseColor.rgb,azul*.7,1.-smoothstep(.0052,.0052+w,x));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.62,.13),(1.-smoothstep(.0022,.0022+w,x))*mix(.7,step(.42,fract(v*260.)),cerca));altura+=medio*(.0012*campanada(x-.0062,.0012)+.0008*campanada(x,.0018)*step(.42,fract(v*260.)));}
  // Sol sobre las olas, como el de la mochila.
  if(k<.5&&L.z>.02){vec2 p=vec2(L.x-.0600,v-.2620);float r=length(p),e=max(fwidth(p.x),.0004);
   if(r<.045){vec3 d=nata;float a=atan(p.y,p.x);d=mix(d,azul,1.-smoothstep(.0270,.0270+e,r));
    float so=length(p-vec2(0.,-.0010))-.0125;float ra=step(abs(fract(a*2.5465)-.5),.20)*step(.0152,length(p-vec2(0.,-.001)))*step(length(p-vec2(0.,-.001)),.0205)*step(-.002,p.y);
    d=mix(d,vec3(1.,.50,.045),max((1.-smoothstep(-e,e,so))*step(-.0055,p.y),ra));
    float ol=min(abs(p.y+.0085-.0016*sin(p.x*380.)),abs(p.y+.0150-.0016*sin(p.x*380.+2.)));d=mix(d,menta,(1.-smoothstep(.0012,.0012+e,ol))*step(r,.0245));
    float s=1.-smoothstep(.0310,.0310+e,r);diffuseColor.rgb=mix(diffuseColor.rgb,d,s);altura+=medio*s*.0006;}}
  // La ballena, grande, en la espalda.
  if(k<.5&&L.z<-.02){vec2 p=vec2(-L.x+.0060,v-.2130)*.56;vec3 d=diffuseColor.rgb;
   float e=max(fwidth(p.x),.0004);vec2 f=p*vec2(1.,1.35)-vec2(.006,.007);d=mix(d,nata,1.-smoothstep(.0480,.0480+e,length(f)));altura+=medio*ballena(d,p,cerca);diffuseColor.rgb=d;}
  altura+=.00010*cerca*ruido(L.xy*900.+L.z*700.);rug=.58;pelusa=.25;
 }else if(t<11.5){ // paja trenzada
  // La trenza va cosida en espiral desde el centro de la copa: se mide lo recorrido hasta aquí.
  vec3 h=L-vec3(0.,${(CARA_Y+.196).toFixed(3)},-.022);h=vec3(h.x,h.y*.99449-h.z*.10481,h.y*.10481+h.z*.99449);
  float r=length(h.xz),a=atan(h.x,h.z),arc=a*max(r,.03),s=(min(r,.236)+clamp(.196-h.y,0.,.196)+max(0.,r-.304))/.0118+a*.15915,i=floor(s),f=fract(s)-.5;
  float lomo=1.-pow(abs(f)*2.,3.),q=arc*230.+i*2.1,tr=sin(q+f*5.)*sin(q*.5-f*5.);
  altura+=medio*(.0022*lomo+.0007*tr);
  float hoja2=azar2(vec2(i,floor(q*.32)));
  diffuseColor.rgb*=mix(.70,1.06,mix(.75,lomo,medio))*(.90+.16*mix(.5,hoja2,medio))*(1.+.10*medio*tr);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.86,.62),.45*step(.80,hoja2)*medio);rug=.74;pelusa=.5;
 }else if(t<12.5){ // cinta y cuello: pespunte a lo largo del borde
  float b=vDato.x;altura-=medio*.0007*campanada(b-.0052,.0009);
  if(vDato.y>.5){altura+=.00030*cerca*sin(atan(L.x,L.z+.022)*560.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.36,.20),franja(b,.0065,.0092,max(fwidth(b),.0003)));}
  else{float g=atan(L.x,L.z+.018);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.36,.38),franja(b,.0072,.0098,max(fwidth(b),.0003))*mix(.8,step(.30,fract(g*16.)),medio));altura+=.00012*cerca*sin(L.x*2000.)*sin(L.z*2000.);}
  pelusa=.8;
 }else{ // cinta elástica
  float w=max(fwidth(vDato.x),.0003);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.56,.05),franja(abs(vDato.x),-.0045,.0045,w));altura+=.0004*medio*sin(vDato.y*900.);rug=.66;pelusa=.3;
 }
 }
`
function visteTela(s,u){
 s.uniforms.mojada=u.mojada
 s.vertexShader=vCab+cambia(s.vertexShader,[['#include <begin_vertex>',vCuerpo]])
 s.fragmentShader='uniform float mojada;\n'+cambia(s.fragmentShader,[
  ['#include <common>','#include <common>\n'],
  ['void main() {',comun+dibujos+'void main() {'],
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
 reboteGente(s,u.lejos)
}
// ── Piel: rubor, orejas y nudillos más vivos y un paso cálido hacia la sombra ─
export const tonoPiel=`
 vec3 C=vLocal-vec3(0.,${CARA_Y.toFixed(3)},0.);float altura=0.,rug=.74;
 {
  float calor=0.;
  if(C.y>-.36&&vLocal.y>.99){
   vec2 m=vec2(abs(C.x)-.149,C.y+.069)/vec2(.066,.046);calor+=(.27+.30*sonrojo)*exp(-dot(m,m)*1.35)*smoothstep(.06,.13,C.z);
   vec3 n=(C-vec3(0.,-.056,.262))/vec3(.030,.024,.030);calor+=.36*exp(-dot(n,n));
   calor+=.34*smoothstep(.252,.272,abs(C.x))*smoothstep(-.115,-.09,C.y)*smoothstep(.02,-.01,C.y);
   calor+=.10*exp(-dot(C-vec3(0.,-.200,.17),C-vec3(0.,-.200,.17))*900.);
  }else{calor+=.34*vDato.x;if(vDato.y>.5){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.46,.36),.62);rug=.34;}}
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.905,.155,.090),clamp(calor,0.,.8));
  diffuseColor.rgb*=1.+.035*(ruido(vLocal.xy*46.+vLocal.z*31.)-.5);
 }
`
export const pasoCalido=`
 #if NUM_DIR_LIGHTS > 0
 {float nl=dot(normal,directionalLights[0].direction);
  float paso=smoothstep(-.42,.06,nl)*(1.-smoothstep(.06,.52,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.36,.075,.030)*paso*directionalLights[0].color*.17*piel;}
 #endif
`
export const mejilla=`
 vec3 H=transformed-vec3(0.,ALTO,0.);
 {vec2 u=(vec2(abs(H.x),H.y)-vec2(.145,-.073))/vec2(.079,.042);
  float g=(1.-smoothstep(0.,1.,dot(u,u)))*smoothstep(.125,.176,H.z)*step(-.4,H.y)*sonrojo;transformed.y+=.0060*g;transformed.z+=.0040*g;}
 // carne: x baja la quijada al abrir la boca; y hincha los carrillos (de 1 en adelante, a reventar).
 if(carne.x+carne.y>.001&&H.y>-.34){vec3 q=(H-vec3(0.,-.204,.112))/vec3(.122,.074,.120);float w=exp(-dot(q,q))*carne.x;transformed.y-=.0175*w;transformed.z-=.0040*w;
  q=(vec3(abs(H.x),H.yz)-vec3(.112,-.112,.142))/(vec3(.064,.054,.080)*(1.+.20*max(0.,carne.y-1.)));w=exp(-dot(q,q))*carne.y;transformed+=vec3(sign(H.x)*.0150,.0010,.0110)*w;}
`
// Hacia dónde queda la cámara, en los ejes de la cara.
export const mira='vVista=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-transformed;'
// ── Rasgos: 1 ojo · 2 pestaña · 3 ceja · 4 labio · 5 boca · 6 diente · 7 lengua · 8 borde del párpado
export const rasgosFrag=`
${tonoPiel} float t=floor(vTipo+.5);
 if(t>.5){
  piel=0.;
  if(t<1.5){
   // El iris queda hundido tras la córnea: al mirar de lado se corre un poco, como en un ojo de verdad.
   vec2 q0=vDato.xy,p=q0-clamp(vVista.xy/max(vVista.z,.30*length(vVista)),-1.1,1.1)*.0052;float v=vDato.z,r=length(p),R=.0345,w=max(fwidth(r),.0003);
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
   diffuseColor.rgb=col;rug=1.;propio=.46;
   float fig=clamp((vTipo-1.)/.4,0.,1.);
   vec2 b=q0-vec2(-.0112,.0118);float g1=1.-smoothstep(.0078,.0078+w*1.6,length(b*vec2(1.,.90)));
   vec2 c=q0-vec2(.0118,-.0118);float g2=1.-smoothstep(.0036,.0036+w*1.6,length(c));
   destello=vec3(1.,.985,.95)*(g1*.95+g2*.55)*fig;
  }else if(t<2.5){diffuseColor.rgb=vec3(.013,.006,.009);rug=.7;propio=.72;}
  else if(t<3.5){
   // Ceja peinada: pelos cortos en diagonal, más densos en el centro.
   float h=ruido(vec2(vDato.x*520.-vDato.y*3.,vDato.x*40.));diffuseColor.rgb=mix(vec3(.030,.012,.014),vec3(.105,.044,.040),h);altura=.0008*h;rug=.8;
  }else if(t<4.5){
   // vDato.x: 0 en la piel, 1 en el centro del labio; vDato.y: abajo o arriba.
   float k=smoothstep(.12,.72,vDato.x);vec3 l=mix(vec3(.72,.150,.105),vec3(.86,.235,.180),.5+.5*sin(vDato.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,l,k*.66);diffuseColor.rgb*=1.-.035*k*sin(C.x*1500.)*(1.-smoothstep(.0004,.0012,fwidth(C.x)));diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.44,.44),smoothstep(.70,1.,vDato.z)*.85);rug=mix(.70,.30,k);piel=1.;
  }else if(t<5.5){float h=clamp(vDato.x,0.,1.);diffuseColor.rgb=mix(vec3(.090,.010,.012),vec3(.34,.050,.040),h);rug=.55;propio=.20;}
  else if(t<6.5){
   float g=abs(fract(C.x/.0165+.5)-.5)*.0165;diffuseColor.rgb=vec3(.96,.90,.80)*(1.-.26*campanada(g,.0010));diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,.55,vDato.x));rug=.22;propio=.26;/*MELLA*/
  }else if(t<7.5){diffuseColor.rgb=mix(vec3(.62,.115,.100),vec3(.92,.300,.240),vDato.x);diffuseColor.rgb*=1.-.22*campanada(C.x,.0032);rug=.36;propio=.16;}
  else {vec3 base=diffuseColor.rgb;diffuseColor.rgb=mix(mix(base,vec3(.80,.300,.235),.38),base*vec3(.40,.25,.24),vDato.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.185,.150),.65*vDato.y);rug=.32;}
 }else if(vDato.z>.001){
  // Pliegue del párpado y hoyuelos.
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.13,.075),vDato.z);
 }
`
// Nacimiento del pelo en la nuca: pelusa que sube desde la piel y se espesa hasta los mechones.
const nacimiento=`
 {vec3 c=vec3(vLocal.x,vLocal.y-${CARA_Y.toFixed(3)},vLocal.z+.022);float a=abs(atan(c.x,c.z));
 if(a>1.6&&c.y<.02&&c.y>-.34){
  float linea=mix(.004,-.209,smoothstep(1.52,2.86,a)),h=ruido(vec2(a*74.,c.y*13.))*.62+ruido(vec2(a*190.,c.y*22.))*.38;
  float sube=smoothstep(-.026,.010,c.y-linea+(h-.5)*.026);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.0085,.0095),sube*sube*(.55+.45*h));}}
`
function vistePiel(s,u,rostro){
 s.uniforms.sonrojo=u.sonrojo;s.uniforms.mojada=u.mojada;s.uniforms.carne=u.carne;s.uniforms.banador=u.banador
 // Con el bañador puesto, el muslo que tapa la tela se mete un poco para no asomar en las zancadas largas.
 s.vertexShader='uniform float sonrojo,banador;uniform vec2 carne;\n'+(rostro?'varying vec3 vVista;\n':'')+vCab+cambia(s.vertexShader,[['#include <begin_vertex>',vCuerpo+mejilla.replace('ALTO',rostro?'0.':CARA_Y.toFixed(3))+(rostro?`vLocal=position+vec3(0.,${CARA_Y.toFixed(3)},0.);${mira}`:'if(banador>.5&&position.y<.66&&abs(position.x)<.19)transformed-=normal*.016*smoothstep(.408,.450,position.y);\n')]])
 s.fragmentShader='uniform float sonrojo,mojada;\n'+(rostro?'varying vec3 vVista;\n':'')+cambia(s.fragmentShader,[
  ['void main() {',comun+'void main() {'],
  ['#include <color_fragment>','#include <color_fragment>\n float piel=1.,propio=0.;vec3 destello=vec3(0.);'+(rostro?rasgosFrag:tonoPiel+nacimiento+' if(vTipo>6.5){piel=0.;diffuseColor.rgb=vec3(1.,.50,.045);rug=.24;propio=.35;}')],
  ['#include <roughnessmap_fragment>','float roughnessFactor=mix(rug,.30,mojada*.75*piel);'],
  ['#include <normal_fragment_maps>',rostro?'if(altura!=0.)normal=abulta(normal,altura);':''],
  ['#include <aomap_fragment>',oclusion+pasoCalido],
  ['#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.02,propio)+destello;\n#include <opaque_fragment>']])
 reboteGente(s,u.lejos)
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
// Un mechón que caería dentro del brazo, de la espalda, del saco o del bidón se acomoda por
// encima. La cuenta conserva el orden: lo que iba más hondo queda debajo.
export const asienta=`
uniform vec4 bultoA[7],bultoB[7];uniform mat4 tronco,troncoV,saco,sacoV;uniform float conSaco;
float posa(float d){return d<.02?.02*exp(d*50.-1.)-d:0.;}
vec3 asienta(vec3 p){
 vec3 q=(troncoV*vec4(p,1.)).xyz;
 if(q.y>-.04&&q.y<.40){float e=smoothstep(.42,.33,q.y);vec2 r=vec2(.166,.140)*e+.008,c=vec2(q.x,q.z-.002);float k=length(c/r),l=length(c),d=l*(1.-1./max(k,.05));if(d<.02&&l>1e-3){c*=1.+posa(d)/l;q.x=c.x;q.z=c.y+.002;p=(tronco*vec4(q,1.)).xyz;}}
 for(int i=0;i<7;i++){
  float r=bultoA[i].w;if(r<=0.)continue;
  vec3 a=p-bultoA[i].xyz,e=bultoB[i].xyz;a-=e*clamp(dot(a,e)/dot(e,e),0.,1.);float l=length(a);if(l>1e-4)p+=a/l*posa(l-r);
 }
 if(conSaco>.5){
  q=(sacoV*vec4(p,1.)).xyz+vec3(0.,.098,.052);
  vec3 h=vec3(.170-.040*smoothstep(.10,.17,q.y),.180,.104+.030*smoothstep(.0,-.05,q.y)),s=vec3(sign(q.x),1.,-1.);
  vec3 w=vec3(abs(q.x)-h.x,q.y-h.y,-q.z-h.z)+.050,o=max(w,0.);float f=max(w.x,max(w.y,w.z)),d=length(o)+min(f,0.)-.050;
  if(d<.02&&q.y>-.22&&q.z<.16){vec3 n=f>0.?normalize(o):vec3(step(f,w.x),step(f,w.y),step(f,w.z));p+=mat3(saco)*(n*s)*posa(d);}
 }
 return p;
}
`
function vistePelo(s,U){
 const u=U.melena
 for(const k of ['mojada','bultoA','bultoB','tronco','troncoV','saco','sacoV','conSaco'])s.uniforms[k]=u[k]
 Object.assign(s.uniforms,{tinte:u.tinte,conTinte:u.conTinte});s.vertexShader='attribute vec3 hebra;varying vec3 vHebra;\n'+asienta+vCab+cambia(s.vertexShader,[['#include <begin_vertex>',vCuerpo],
  ['#include <skinning_vertex>',`#include <skinning_vertex>\n {float suelto=smoothstep(.02,-.12,position.y-${CARA_Y.toFixed(3)})*smoothstep(.05,-.03,position.z);if(suelto>0.)transformed=mix(transformed,asienta(transformed),suelto);}`],
  ['#include <skinnormal_vertex>','#include <skinnormal_vertex>\n vec3 hb=hebra;\n#ifdef USE_SKINNING\n hb=(skinMatrix*vec4(hb,0.)).xyz;\n#endif\n vHebra=normalMatrix*hb;']])
 s.fragmentShader='uniform vec3 tinte;uniform float conTinte,mojada;varying vec3 vHebra;\n'+cambia(s.fragmentShader,[
  ['void main() {',comun+'void main() {'],
  ['#include <color_fragment>',peloFrag+' if(conTinte>.5){float cl=dot(tinte,vec3(.3,.5,.2)),mz=clamp(capa*.62+.42*(hebras-.5)+.18*smoothstep(.15,.55,largo),0.,1.);diffuseColor.rgb=mix(tinte*mix(.20,.46,smoothstep(.02,.30,cl)),tinte*1.1,mz)*mix(mix(.46,.66,smoothstep(.05,.4,cl)),1.,entre);} diffuseColor.rgb*=mix(1.,.60,mojada);'],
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
    outgoingLight+=sv*da*luz*(vec3(1.,.78,.60)*.165*BRILLO(S,.12+k,mix(150.,230.,mojada))+(conTinte>.5?tinte*vec3(1.4,1.1,1.)*.42*(1.+1.1*smoothstep(.05,.45,dot(tinte,vec3(.33)))):vec3(.55,.22,.14)*.130)*BRILLO(S,-.12+k,44.))*(.55+.9*h2);}
   #endif
   {float k=(hebras-.5)*.30;vec3 cielo=normalize(up+V*.35);float a=BRILLO(cielo,.06+k,52.)*smoothstep(-.05,.55,dot(normal,up)*.6+.4);outgoingLight+=sv*vec3(.50,.56,.74)*.042*a*(.4+1.2*h1);}
   float canto=pow(1.-clamp(dot(V,normal),0.,1.),3.);outgoingLight+=vec3(.30,.17,.13)*.115*canto*hueco;
   #include <opaque_fragment>`]])
 deshaceGente(s,U.lejos)
}
// ── Cristal de las gafas: deja ver los ojos, con reflejo de cielo y agua ─────
function visteCristal(s,u){
 s.vertexShader=vCab+cambia(s.vertexShader,[['#include <begin_vertex>',vCuerpo]])
 s.fragmentShader=cambia(s.fragmentShader,[
  ['void main() {',comun+'void main() {'],
  ['#include <opaque_fragment>',`
   vec3 V=normalize(vViewPosition),R=reflect(-V,normal),up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float f=pow(1.-clamp(dot(V,normal),0.,1.),3.),e=dot(R,up);
   vec2 p=vec2(abs(vLocal.x)-.101,vLocal.y-CARA+.010);
   float franjaL=franja(p.x*.82+p.y*.57,-.034,-.012,.0016)+.7*franja(p.x*.82+p.y*.57,-.005,.002,.0014);
   outgoingLight=mix(vec3(.030,.330,.430),vec3(.42,.86,.92),smoothstep(-.4,.8,e))*(.55+.6*max(dot(reflectedLight.directDiffuse,vec3(.4)),.25))+reflectedLight.directSpecular*2.+vec3(.95,1.,1.)*franjaL*.55;
   diffuseColor.a=clamp(.34+.50*f+.34*franjaL+max(reflectedLight.directSpecular.r,0.)*.8,0.,.92);
   #include <opaque_fragment>`.replace('CARA',CARA_Y.toFixed(3))]])
 deshaceGente(s,u.lejos)
}
const hecho=(m,clave,f)=>{m.onBeforeCompile=s=>{f(s);pesosActivos(s)};m.customProgramCacheKey=()=>'anahi-'+clave;return m}
export function telasAnahi(){
 const u={sonrojo:{value:0},banador:{value:0},carne:{value:new T.Vector2()},mojada:{value:0},pelo:{value:0},lejos:{value:99}},matriz=()=>({value:new T.Matrix4()}),siete=()=>({value:Array.from({length:7},()=>new T.Vector4())})
 // Los bultos que el pelo ha de rodear los escribe peinado.js en cada cuadro.
 u.melena={tinte:{value:new T.Color(0x3a2622)},conTinte:{value:0},mojada:u.pelo,bultoA:siete(),bultoB:siete(),tronco:matriz(),troncoV:matriz(),saco:matriz(),sacoV:matriz(),conSaco:{value:0}}
 const base={vertexColors:true,roughness:.9}
 return {u,
  piel:hecho(new T.MeshStandardMaterial({...base,color:0xf3a67a,name:'Piel de Anahí',vertexColors:false}),'piel',s=>vistePiel(s,u,false)),
  rostro:hecho(new T.MeshStandardMaterial({...base,color:0xf3a67a,name:'Rasgos de Anahí',vertexColors:false,side:T.DoubleSide}),'rostro',s=>vistePiel(s,u,true)),
  tela:hecho(new T.MeshStandardMaterial({...base,name:'Tela de Anahí'}),'tela',s=>visteTela(s,u)),
  cristal:hecho(new T.MeshStandardMaterial({color:0xffffff,roughness:.12,transparent:true,name:'Cristal de las gafas'}),'cristal',s=>visteCristal(s,u)),
  pelo:hecho(new T.MeshStandardMaterial({...base,name:'Pelo de Anahí',side:T.DoubleSide}),'pelo',s=>vistePelo(s,u))}
}
