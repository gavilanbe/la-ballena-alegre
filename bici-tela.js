// De qué está hecha la bici. Un solo material para todo: cada vértice dice su tipo y el dibujo (costuras, mimbre,
// taco de la rueda, la cara de la ballena) se calcula aquí, así que se ve igual de cerca que de lejos.
// Los metales y la pintura reflejan un pinar inventado: cielo, copas, tierra y sol.
import * as T from 'three'
import {deshace} from './luz-personas.js'
export const TIPO={pintura:0,acento:1,cromo:2,gomaD:3,gomaT:4,cuero:5,mimbre:6,tela:7,laton:8,foco:9,piloto:10,ballena:11,cadena:12,plastico:13,cable:14,toalla:15,madera:16,ambar:17,vichy:18,puno:19,pan:20,pulpo:21}
// Tarde y noche valen para todas las bicis a la vez. Las pone main.js.
export const cielo={tarde:{value:0},noche:{value:0}}
const cabeza=`
varying vec4 vTela;varying vec3 vSitio;
uniform vec3 uPintura,uAcento;uniform vec2 uRodada;uniform float uVeloz,uCadena,uFoco,uPiloto,uTardeB,uNocheB;
`
const util=`
float azarB(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruidoB(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azarB(i),azarB(i+vec2(1.,0.)),f.x),mix(azarB(i+vec2(0.,1.)),azarB(i+vec2(1.,1.)),f.x),f.y);}
float rayaB(float d,float a,float w){return 1.-smoothstep(a-w,a+w,abs(d));}
vec3 entornoB(vec3 r,float b){
 float s=.03+.34*b,g=atan(r.z,r.x);
 vec3 zen=mix(vec3(.09,.31,.66),vec3(.22,.17,.36),uTardeB),hor=mix(vec3(.80,.93,1.),vec3(1.12,.62,.30),uTardeB),c=mix(hor,zen,smoothstep(-.05,.85,r.y));
 float copa=.30+.16*sin(g*3.+.7)+.09*sin(g*7.+2.)+.05*sin(g*17.);
 c=mix(mix(vec3(.035,.075,.028),vec3(.13,.19,.055),smoothstep(copa-.42,copa,r.y)),c,smoothstep(copa-s,copa+s,r.y));
 float tronco=smoothstep(.62,.80,sin(g*19.+2.*sin(g*4.)))*smoothstep(.30,.05,r.y);c=mix(c,vec3(.10,.062,.040),tronco*(1.-b));
 vec3 tierra=mix(vec3(.46,.35,.22),vec3(.17,.125,.080),smoothstep(-.02,-.85,r.y));c=mix(tierra,c,smoothstep(-.02-s,-.02+s,r.y));
 float sol=max(0.,dot(r,normalize(vec3(-.42,.74,.52))));c+=vec3(1.,.90,.68)*(pow(sol,mix(900.,26.,sqrt(b)))*mix(7.,.65,sqrt(b)));
 return c;
}
vec3 bultoB(vec3 n,float h){vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}
`
const cuerpo=`
 int tB=int(vTela.x+.5);float uB=vTela.y,vB=vTela.z,ocB=vTela.w,rugB=.5,metB=0.,refB=.04,altB=0.,luzB=0.;vec3 cB=diffuseColor.rgb;
 float fw=length(fwidth(vSitio)),cercaB=1.-smoothstep(.0005,.0020,fw),medioB=1.-smoothstep(.0020,.0065,fw);
 if(tB==0||tB==1){ // Esmalte al horno: brillo limpio, un hilo claro y algún desconchón
  vec3 pinB=tB==0?uPintura:uAcento;float n=ruidoB(vSitio.yz*46.+vSitio.x*31.);
  float hilo=step(.5,diffuseColor.g);cB=pinB;
  if(vB>9.){float e=abs(vB-10.5),w=max(fwidth(vB),.004);cB=mix(cB,vec3(.93,.83,.62),rayaB(e-.350,.026,w)*hilo);}
  else if(vB>=0.&&vB<1.01){float w=max(fwidth(vB),.002),l=min(abs(vB-.25),abs(vB-.75));cB=mix(cB,vec3(.93,.83,.62),rayaB(l-.052,.0085,w)*smoothstep(.045,.060,uB)*hilo);}
  cB*=.94+.12*n;rugB=.26+.10*n;refB=.075;
 }else if(tB==2){cB=mix(vec3(.80,.83,.84),cB,.35);rugB=.13+.07*ruidoB(vSitio.yz*90.);metB=1.;}
 else if(tB==3||tB==4){ // Goma: taco en espiga y flanco crema
  float s=abs(vB-.5)*2.,w=max(fwidth(s),.003),r=tB==3?uRodada.x:uRodada.y,U=uB+r,quieta=1.-smoothstep(1.6,5.5,uVeloz);
  // s: 1 en la banda de rodadura, 0 junto a la llanta
  float banda=smoothstep(.700-w,.700+w,s),crema=smoothstep(.235-w,.235+w,s)*(1.-smoothstep(.645-w,.645+w,s));
  float x=(vB<.5?-1.:1.)*(1.-s),es=abs(fract(U/.0235+abs(x)*3.1)-.5)*2.,ta=smoothstep(.34,.52,es);float centro=1.-smoothstep(.030,.045,abs(x));ta=max(ta,centro);float bl=smoothstep(.10,.20,abs(fract(U/.0235*.5)-.5))*smoothstep(.12,.16,abs(x));
  altB=.0016*ta*banda*quieta*medioB;
  cB=mix(vec3(.026,.028,.031),vec3(.86,.76,.56),crema);cB=mix(cB,mix(vec3(.013),vec3(.050,.050,.052),mix(.6,ta,quieta*medioB)),banda);
  float polvo=ruidoB(vec2(uB*30.,s*14.));cB=mix(cB,vec3(.34,.27,.19),banda*.16*polvo+crema*.12*polvo);
  float fino=rayaB(s-.665,.012,w)*.5;cB=mix(cB,vec3(.02),fino);rugB=.86;refB=.022;
 }
 else if(tB==5){ // Cuero con pespunte
  float g=ruidoB(vSitio.xz*420.)*.6+ruidoB(vSitio.xz*900.)*.4,m=ruidoB(vSitio.xz*24.);altB=.00022*g*cercaB;
  cB*=.84+.30*m;cB*=mix(vec3(1.),vec3(1.30,1.22,1.10),(1.-smoothstep(.04,.20,abs(vB-.25))));
  if(vB>=0.&&vB<=1.){float d=min(abs(vB-.045),abs(vB-.455)),w=max(fwidth(vB),.0015),sur=rayaB(d,.012,w);altB-=.0012*sur*medioB;float hilo=rayaB(d,.0050,w)*step(.30,fract(uB/.0105));cB=mix(cB*(1.-.45*sur),vec3(.93,.80,.55),hilo*max(medioB,.35));}
  rugB=.50+.16*g;refB=.045;
 }
 else if(tB==6){ // Mimbre: las tiras pasan por encima y por debajo de las varas
  float a=uB/.0225,b=vB/.0098,fi=floor(b),co=floor(a),pa=mod(co+fi,2.),fa=fract(a)-.5,fb=fract(b)-.5;
  float tira=sqrt(max(0.,1.-4.*fb*fb)),onda=.5+.5*cos(fa*3.1416)*(pa*2.-1.),vara=sqrt(max(0.,1.-pow(fa/.21,2.)))*(1.-pa);
  float h=max(tira*(.42+.58*onda),vara*.72),t=azarB(vec2(fi,3.))*.5+azarB(vec2(co,fi))*.5;altB=.0032*h*medioB;
  vec3 pajaB=mix(vec3(.50,.235,.075),vec3(.86,.56,.24),t)*(.90+.20*ruidoB(vec2(uB*260.,vB*900.)));cB=mix(pajaB*.16,pajaB,smoothstep(.10,.62,h));cB=mix(cB,vec3(.60,.33,.125)*(.75+.5*t),1.-max(medioB,.25));rugB=.62;refB=.035;
 }
 else if(tB==7){altB=.0005*cercaB*sin(uB*2400.)*sin(vB*2400.);rugB=.92;refB=0.;}
 else if(tB==8){cB=vec3(.93,.60,.17);rugB=.17+.10*ruidoB(vSitio.xz*120.);metB=1.;}
 else if(tB==9){ // Faro: cristal con dibujo y bombilla
  float r=length(vec2(uB,vB)),e=.5+.5*cos(vB*620.);cB=mix(vec3(.88,.90,.84),vec3(1.,.95,.72),.4);altB=.0009*e*cercaB;rugB=.10;refB=.10;luzB=uFoco*(1.25-.55*smoothstep(0.,.034,r));cB=mix(cB,vec3(1.,.90,.58),uFoco);}
 else if(tB==10){ // Piloto: prisma rojo que se enciende al frenar
  vec2 q=vec2(uB,vB)*210.;float e=abs(fract(q.x+.5*floor(q.y))-.5)+abs(fract(q.y)-.5);cB=mix(vec3(.42,.012,.010),vec3(.95,.055,.030),.35+.5*e);altB=.0008*e*cercaB;rugB=.12;refB=.09;luzB=uPiloto*(1.1-.35*length(vec2(uB,vB))/.024);}
 else if(tB==11){ // La ballena del cubrecadenas
  vec2 p=vec2(uB,vB);float w=max(fwidth(p.x),.0003);vec3 azulB=mix(vec3(.012,.10,.20),uPintura*.16,.35),nata=vec3(1.,.965,.86);
  cB=nata*(.97+.05*ruidoB(p*60.));
  float plie=0.;for(int i=0;i<4;i++){float f=float(i),y=-.040-.0135*f+.010*sin((p.x+.1)*14.);plie=max(plie,rayaB(p.y-y,.0011,w)*smoothstep(.060-.012*f,.045-.012*f,p.x)*smoothstep(-.150+.022*f,-.120+.022*f,p.x));}
  cB=mix(cB,azulB*1.6+.10,plie*.75);
  float son=rayaB(length(vec2((p.x-.070)*.86,p.y-.020))-.041,.0021,w)*step(p.y,-.004)*smoothstep(.018,.028,p.x)*(1.-smoothstep(.106,.112,p.x));cB=mix(cB,azulB,son);
  float com=1.-smoothstep(.0034-w,.0034+w,length(p-vec2(.0262,-.0035)));cB=mix(cB,azulB,com);
  vec2 o=p-vec2(.066,.028);float d=length(o*vec2(1.,.86));cB=mix(cB,azulB,1.-smoothstep(.0112-w,.0112+w,d));cB=mix(cB,vec3(1.),1.-smoothstep(.0038-w,.0038+w,length(o-vec2(.0034,.0042))));
  float moj=1.-smoothstep(.002,.0125,length((p-vec2(.040,.002))*vec2(1.,1.35)));cB=mix(cB,vec3(.96,.42,.30),moj*.70);
  rugB=.28;refB=.07;
 }
 else if(tB==12){float e=fract((uB+uCadena)/.0132),h=smoothstep(.0,.16,e)*(1.-smoothstep(.72,.88,e));altB=.0014*h*medioB;cB=mix(vec3(.05,.052,.055),vec3(.42,.41,.38),h*(.55+.45*step(.5,fract((uB+uCadena)/.0264))));cB=mix(cB,vec3(.20,.195,.185),smoothstep(1.2,4.,uVeloz));rugB=.38;metB=1.;}
 else if(tB==13){rugB=.42;refB=.055;}
 else if(tB==14){rugB=.62;refB=.03;}
 else if(tB==15){ // Toalla doblada: rayas anchas y rizo
  float w=max(fwidth(uB),.0006),f=smoothstep(-w,w,abs(fract(uB/.060)-.5)*.060-.0125),g=rayaB(abs(fract(uB/.060)-.5)*.060-.0205,.0012,w);cB=mix(uAcento,vec3(.96,.90,.77),f);cB=mix(cB,uAcento*.9,g);
  altB=.0007*cercaB*(ruidoB(vec2(uB*900.,vB*900.))-.5);cB*=.93+.14*ruidoB(vec2(uB*150.,vB*150.));rugB=.95;refB=0.;}
 else if(tB==16){float g=ruidoB(vec2(uB*16.,vB*160.))*.7+ruidoB(vec2(uB*60.,vB*420.))*.3;cB=mix(vec3(.42,.21,.085),vec3(.80,.50,.24),g);rugB=.58;refB=.04;}
 else if(tB==17){vec2 q=vec2(uB,vB)*230.;float e=abs(fract(q.x)-.5)+abs(fract(q.y)-.5);cB=mix(vec3(.90,.26,.010),vec3(1.,.56,.045),e);altB=.0007*e*cercaB;rugB=.14;refB=.09;luzB=.10;}
 else if(tB==18){vec2 q=abs(fract(vec2(uB,vB)/.026)-.5),w=vec2(max(fwidth(uB),fwidth(vB))/.026);vec2 s=smoothstep(.25-w,.25+w,q);cB=mix(vec3(.96,.93,.86),vec3(.86,.115,.085),(s.x+s.y)*.5);altB=.0004*cercaB*sin(uB*2600.)*sin(vB*2600.);rugB=.93;refB=0.;}
 else if(tB==19){float e=fract(uB/.0105),h=smoothstep(.0,.25,e)*(1.-smoothstep(.70,.95,e));altB=.0013*h*medioB;cB=uAcento*mix(.62,1.05,h);rugB=.60;refB=.04;}
 else if(tB==20){ // Pan: corteza con greñas y harina
  float g=fract(uB/.052+(abs(vB-.5))*.55),gr=smoothstep(.0,.10,g)*(1.-smoothstep(.20,.34,g))*smoothstep(.30,.12,abs(vB-.5)),n=ruidoB(vec2(uB*90.,vB*26.));cB=mix(vec3(.62,.27,.075),vec3(.84,.47,.15),n);cB=mix(cB,vec3(.97,.78,.46),gr);altB=.0016*gr*medioB;cB=mix(cB,vec3(.97,.92,.82),.22*smoothstep(.55,.9,ruidoB(vec2(uB*40.,vB*9.))));rugB=.78;refB=.012;}
 else if(tB==21){float w=max(fwidth(uB)/.022,.01),e=abs(fract(uB/.022+vB)-.5);cB=mix(vec3(.86,.09,.055),vec3(1.,.72,.10),smoothstep(.25-w,.25+w,e));altB=.0005*cercaB*sin((uB+vB*.022)*1700.);rugB=.80;refB=.01;}
 diffuseColor.rgb=cB*mix(.50,1.,ocB);
`
// `color` y `acento` son de cada bici; el programa es el mismo para todas.
export function telaBici(color='#16ad9d',acento='#ef5b3f'){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0,side:T.DoubleSide})
 const u=m.userData.u={uPintura:{value:new T.Color(color)},uAcento:{value:new T.Color(acento)},uRodada:{value:new T.Vector2()},uVeloz:{value:0},uCadena:{value:0},uFoco:{value:0},uPiloto:{value:0},uTardeB:cielo.tarde,uNocheB:cielo.noche}
 m.onBeforeCompile=s=>{
  deshace(s);Object.assign(s.uniforms,u)
  s.vertexShader='attribute vec4 aTela;varying vec4 vTela;varying vec3 vSitio;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTela=aTela;vSitio=position;')
  s.fragmentShader=cabeza+s.fragmentShader.replace('#include <common>','#include <common>\n'+util)
   .replace('#include <color_fragment>','#include <color_fragment>\n'+cuerpo)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=rugB;').replace('#include <metalnessmap_fragment>','float metalnessFactor=metB*.94;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n if(altB!=0.||medioB>0.)normal=bultoB(normal,altB);')
   .replace('#include <opaque_fragment>',`
    {vec3 ojoB=normalize(vViewPosition),rB=inverseTransformDirection(reflect(-ojoB,normal),viewMatrix);float frB=pow(1.-clamp(dot(ojoB,normal),0.,1.),5.),dB=mix(1.,.10,uNocheB);
     vec3 enB=entornoB(rB,rugB)*dB*ocB;
     if(metB>.5)outgoingLight=outgoingLight*.55+cB*enB*(.92+.5*frB);else outgoingLight+=enB*(refB+(.62-.5*rugB)*frB*step(.001,refB))+cB*vec3(.075,.070,.066)*ocB*dB;
     outgoingLight=mix(outgoingLight,cB*1.35+(tB==9?vec3(.30,.20,.08):vec3(0.)),clamp(luzB,0.,1.)*.86);}
    #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'bici'
 return m
}
