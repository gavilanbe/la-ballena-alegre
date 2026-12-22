import * as T from 'three'
import {declaraciones} from './sombras.js'

// Un único material para los siete bloques. Cada vértice lleva su tinte y el
// número de su acabado; el resto sale de la posición dentro del edificio. Así el
// azulejo casa de una pared a otra y todo comparte la misma luz: la que entra por
// los paños translúcidos del tejado, por la puerta y por la celosía.
export const LISO=0,LADRILLO=1,AZULEJO=2,TERRAZO=3,ROTULO=4,LOZA=5,CROMO=6,PINTURA=7,LAMAS=8,CHAPA=9,LUZ=10,MADERA=11,ESPEJO=12,PIEDRA=13

// Sección de cada bloque. xc: eje de simetría. pi,p: la sala, a cada lado del
// eje. W: hasta dónde llega el porche. z0,z1: fondo y puerta. xs,ws: centro y
// medio ancho del paño translúcido, a la altura H. n: lavabos en línea.
export const salas=[
 {xc:0,pi:.07,p:8.75,W:12.25,z0:-5.89,z1:4.88,xs:4.38,ws:.86,H:3.64,n:3,puerta:2.93,banda:1},
 {xc:-4.52,pi:.07,p:4.585,W:4.585,z0:-3.6,z1:3.163,xs:2.23,ws:.52,H:2.78,n:3,puerta:2.236,banda:0},
 {xc:0,pi:.07,p:7.34,W:9.75,z0:-6.39,z1:5.38,xs:3.675,ws:.62,H:2.80,n:4,puerta:3.67,banda:1},
 {xc:0,pi:.07,p:4.81,W:7.22,z0:-9.855,z1:9.855,xs:2.408,ws:.60,H:3.05,n:3,puerta:2.405,banda:1},
 {xc:0,pi:.07,p:7.24,W:9.65,z0:-12.18,z1:12.18,xs:3.62,ws:.62,H:2.80,n:4,puerta:3.62,banda:1},
 {xc:0,pi:2.27,p:8.109,W:8.109,z0:-6.107,z1:5.986,xs:5.188,ws:.98,H:2.72,n:3,puerta:5.188,banda:0},
 {xc:0,pi:0,p:0,W:0,z0:0,z1:0,xs:0,ws:.01,H:2,n:0,puerta:0,banda:0}
]
// El despiece vertical: hiladas de 17,4 cm y las dos cenefas marrones a la
// altura de la repisa y por encima del espejo, como en las fotos 76 y 77.
export const hilada=.174,cenefa=.76,cenefa2=cenefa+6*hilada

const lista=f=>salas.map(s=>'vec4('+f(s).map(n=>n.toFixed(3)).join()+')').join()
const comun=`
 const vec4 SA[7]=vec4[7](${lista(s=>[s.xc,s.pi,s.p,s.W])});
 const vec4 SB[7]=vec4[7](${lista(s=>[s.z0,s.z1,s.H,s.puerta])});
 const vec4 SC[7]=vec4[7](${lista(s=>[s.xs,s.ws,s.n,s.banda])});
`
const cabecera=`
 varying vec3 vP,vNl,vTinte,vMundo;
 varying vec2 vPieza;
 flat varying vec3 vOjo;
 flat varying ivec2 vId;
 uniform sampler2D huellasWC,terrazoWC,rotulosWC,granoWC;
 uniform float horaWC;
 uniform mat3 normalMatrix;
 ${comun}
 float hash12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float ruidoWC(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),mix(hash12(i+vec2(0.,1.)),hash12(i+1.),f.x),f.y);}
 // Junta de una cuadrícula con el ancho del píxel ya integrado.
 float juntas(float p,float ancho,float w){
  w=max(w,1e-4);
  float a=p-.5*w,b=p+.5*w,k=ancho;
  return clamp((floor(b)+min(fract(b)/k,1.)-floor(a)-min(fract(a)/k,1.))*k/w,0.,1.);
 }
 // Luz difusa de un hueco alargado, visto en sección: a y b son sus dos bordes.
 float hueco(vec2 p,vec3 n,vec2 a,vec2 b){
  vec2 u=normalize(a-p),v=normalize(b-p);
  float ang=acos(clamp(dot(u,v),-1.,1.));
  vec2 e=.5*vec2(v.y-u.y,u.x-v.x);
  if(dot(e,u+v)<0.)e=-e;
  return max(0.,dot(e,n.xy))+n.z*ang*.159;
 }
 vec3 claroWC(){return mix(vec3(1.02,1.045,1.03),vec3(1.12,.70,.40),horaWC);}
 // Lo que se ve reflejado: chapa oscura, correas, el paño de luz, la puerta y,
 // en los porches, la celosía con la raya de cielo por encima.
 vec3 reflejoSala(vec3 p,vec3 r,float k0){
  vec4 A=SA[vId.x],B=SB[vId.x],C=SC[vId.x];
  float u=p.x-A.x,s=u<0.?-1.:1.;u*=s;float rx=r.x*s;
  vec3 claro=claroWC(),pared=mix(vec3(.55,.49,.33),vec3(.44,.28,.17),horaWC),c=pared;
  bool porche=u>A.z;
  float tz=r.z>0.?(B.y-p.z)/max(r.z,1e-3):(p.z-B.x)/max(-r.z,1e-3);
  if(r.y>.004){
   float t=(B.z-p.y)/r.y,k=k0*(.35+t);
   float U=u+rx*t,Z=p.z+r.z*t;
   vec3 techo=mix(vec3(.20,.165,.095),vec3(.17,.10,.065),horaWC);
   float correa=smoothstep(.10+k,.05,abs(fract(Z/1.062)-.5)*1.062);
   techo=mix(techo,vec3(.60,.52,.27),correa*.75*smoothstep(1.2,.1,k));
   if(!porche)techo=mix(techo,claro*1.32,smoothstep(C.y+k,C.y-k*.6-.02,abs(U-C.x)));
   float dentro=smoothstep(k+.05,-k,max(U-(porche?A.w+.4:A.z),(porche?A.z:A.y)-U))*smoothstep(k+.05,-k,max(Z-B.y,B.x-Z));
   c=mix(pared,techo,dentro);
  }else{
   float t=p.y/max(-r.y,.004);
   vec3 suelo=mix(vec3(.60,.54,.40),vec3(.50,.32,.20),horaWC);
   c=mix(suelo,pared,smoothstep(1.2,4.,t));
  }
  if(r.z>.02){
   float Y=p.y+r.y*tz,U=u+rx*tz,k=k0*(.5+tz)*1.3+.02;
   float medio=porche?1.55:.93,puerta=smoothstep(medio+k,medio-k,abs(U-(porche?(A.z+A.w)*.5:B.w)))*smoothstep(2.32+k,2.32-k,Y)*smoothstep(-k,k,Y+.02);
   c=mix(c,claro*mix(vec3(.80,.98,.74),vec3(1.),smoothstep(.3,1.9,Y)),puerta);
  }
  if(porche&&rx>.02){
   float t=(A.w-u)/rx,Y=p.y+r.y*t,Z=p.z+r.z*t,k=k0*(.5+t)+.02;
   if(t<tz){
    float reja=smoothstep(2.47+k,2.47-k,Y)*smoothstep(-k,k,Y);
    float cal=mix(.5,smoothstep(.10,.16,abs(fract(Z/.209)-.5))*smoothstep(.10,.16,abs(fract(Y/.209)-.5)),smoothstep(.16,.03,k));
    c=mix(c,mix(vec3(.30,.10,.07),claro*vec3(.92,1.,.82),.25+.6*cal),reja);
    c=mix(c,claro*1.3,smoothstep(2.45-k,2.5+k,Y)*smoothstep(2.74+k,2.70-k,Y));
   }
  }
  return c;
 }
 // Tubos fluorescentes. De día apenas suman; al caer la tarde bañan el azulejo.
 float tubos(vec3 p,vec3 n,float u,float sn){
  vec4 A=SA[vId.x],B=SB[vId.x],C=SC[vId.x];
  vec2 d;float cosa,ventana;
  if(u<A.z){
   float az=abs(B.x)==abs(B.y)?abs(p.z)-.27:p.z-B.x-.31;
   d=vec2(az,p.y-1.88);ventana=smoothstep(1.7,.45,abs(u-C.x));
   float sz=abs(B.x)==abs(B.y)&&p.z<0.?-1.:1.;
   cosa=-dot(normalize(d+1e-4),vec2(n.z*sz,n.y));
  }else{
   d=vec2(u-A.z-.36,p.y-2.02);ventana=.62;cosa=-dot(normalize(d+1e-4),vec2(n.x*sn,n.y));
  }
  float l=length(d);
  return ventana*max(0.,.22+.78*cosa)*.20/(.10+l*l*1.1+l*.25);
 }
`
const superficie=`
 int tipo=vId.y;
 vec4 salaA=SA[vId.x],salaB=SB[vId.x],salaC=SC[vId.x];
 vec3 V=normalize(vOjo-vP),Nl=normalize(vNl);
 if(dot(Nl,V)<0.)Nl=-Nl;
 float lejos=length(vViewPosition),px=lejos*.0011,cerca=1.-smoothstep(16.,30.,lejos);
 vec3 albedo=vTinte;
 float brillo=0.,aspero=.05,emite=0.,F0=.045;
 vec3 aN=abs(Nl);
 bool plano=aN.y>.7;
 vec2 uvP=plano?vP.xz:vec2(aN.x>aN.z?vP.z:vP.x,vP.y);
 vec3 ejeU=plano||aN.z>=aN.x?vec3(1.,0.,0.):vec3(0.,0.,1.),ejeV=plano?vec3(0.,0.,1.):vec3(0.,1.,0.);
 vec2 anchoPx=max(fwidth(uvP),vec2(1e-5));
 vec2 dTx=dFdx(uvP),dTy=dFdy(uvP),dRx=dFdx(vPieza),dRy=dFdy(vPieza);
 vec2 anchoPieza=max(fwidth(vPieza),vec2(1e-5)),dSx=dFdx(vP.xz),dSy=dFdy(vP.xz);
 float grano=textureGrad(granoWC,uvP*.73,dTx*.73,dTy*.73).r-.5;
 float banda=0.;bool bajoTecho=false;
 if(tipo==${AZULEJO}){
  bool cuadro=salaC.w<.5;
  bool plato=plano;
  vec2 lado=plato?vec2(.0435):cuadro?vec2(.13):vec2(.087,${hilada});
  vec2 g=vec2(uvP.x,uvP.y-(plato||cuadro?0.:${cenefa.toFixed(3)}))/lado,gw=anchoPx/lado;
  vec2 celda=floor(g),f=fract(g);
  vec2 ran=vec2(hash12(celda+7.*float(vId.x)),hash12(celda.yx+31.));
  float fino=smoothstep(.42,.10,max(gw.x,gw.y));
  if(!plato&&!cuadro&&(celda.y==0.||celda.y==6.))banda=1.;
  vec3 tono=albedo*(.985+.045*(ran.x-.5)*fino);
  if(banda>0.){
   // Esmalte marrón con vetas, un poco distinto en cada pieza.
   float veta=textureGrad(granoWC,vec2(uvP.x*5.1+ran.x,uvP.y*.61+ran.y*3.),dTx*4.,dTy*1.).g-.5;
   tono=mix(vec3(.052,.0215,.0125),vec3(.098,.044,.024),.42+.9*veta+.45*(ran.y-.5)*fino);
  }
  float j=1.-(1.-juntas(g.x,(plato?.0032:.0021)/lado.x,gw.x))*(1.-juntas(g.y,(plato?.0032:.0021)/lado.y,gw.y));
  vec3 lechada=plato?albedo*.62:mix(vec3(.50,.455,.37),vec3(.42,.36,.28),.5+grano);
  albedo=mix(tono,lechada,j*(banda>0.?.80:.72));
  // Cada pieza asienta con una inclinación mínima y tiene el canto redondeado.
  vec2 d=min(f,1.-f)*lado,signo=vec2(f.x<.5?-1.:1.,f.y<.5?-1.:1.);
  vec2 canto=signo*(1.-smoothstep(.0,.0062,d))*.24*smoothstep(.0050,.0018,max(anchoPx.x,anchoPx.y));
  vec2 inc=(ran-.5)*.030+canto+(vec2(textureGrad(granoWC,uvP*2.3,dTx*2.3,dTy*2.3).ga)-.5)*.010;
  Nl=normalize(Nl+(ejeU*inc.x+ejeV*inc.y)*fino*cerca);
  brillo=(1.-j*.85)*(plato?.55:1.);aspero=plato?.10:.022;F0=banda>0.?.050:.046;
 }else if(tipo==${LADRILLO}){
  // Ladrillo visto a soga, largo y bajo.
  vec2 lado=vec2(.246,.0615);float fila=floor(uvP.y/lado.y);
  vec2 g=vec2(uvP.x/lado.x+.5*mod(fila,2.),uvP.y/lado.y),gw=anchoPx/lado;
  vec2 celda=floor(g),f=fract(g);
  float fino=smoothstep(.55,.12,max(gw.x,gw.y));
  float a=hash12(celda),b=hash12(celda+53.);
  vec3 tono=albedo*(.93+(.30*(a-.5)+(b>.90?-.16:0.))*fino);
  tono*=mix(vec3(1.),vec3(1.05,.97,.93),(b-.5)*1.2*fino);
  tono*=1.+(textureGrad(granoWC,uvP*3.1,dTx*3.1,dTy*3.1).g-.5)*.34*cerca+grano*.18;
  float j=1.-(1.-juntas(g.x,.034,gw.x))*(1.-juntas(g.y,.135,gw.y));
  albedo=mix(tono,albedo*mix(.36,.52,.5+grano),j);
  vec2 d=min(f,1.-f)*lado;
  vec2 canto=vec2(f.x<.5?-1.:1.,f.y<.5?-1.:1.)*(1.-smoothstep(.002,.011,d))*.62;
  Nl=normalize(Nl+(ejeU*canto.x+ejeV*canto.y)*fino*cerca);
 }else if(tipo==${TERRAZO}){
  vec3 tex=textureGrad(terrazoWC,uvP/1.6,dTx/1.6,dTy/1.6).rgb;
  if(vId.x==5&&abs(vP.x)>2.3&&abs(vP.x)<8.2&&abs(vP.z)<6.2){
   // Mosaico naranja de los pasillos de la 122.
   vec2 g=uvP/.0385,gw=anchoPx/.0385;vec2 celda=floor(g);
   float j=1.-(1.-juntas(g.x,.13,gw.x))*(1.-juntas(g.y,.13,gw.y)),fino=smoothstep(.45,.1,max(gw.x,gw.y));
   tex=mix(vec3(1.)+.30*(hash12(celda)-.5)*fino,vec3(.60,.56,.52),j);
  }
  albedo*=tex*(1.+grano*.10);
  brillo=.92+.45*grano;aspero=.055;F0=.042;
 }else if(tipo==${PIEDRA}){
  // La losa de la foto 121: gris verdoso, con nubes y corros de motas negras.
  float ve=smoothstep(.0040,.0012,max(anchoPx.x,anchoPx.y));
  float nube=ruidoWC(uvP*vec2(5.2,3.1)+3.7)*.62+ruidoWC(uvP*vec2(13.,8.)+9.1)*.38;
  float polvo=ruidoWC(uvP*330.)*.5+ruidoWC(uvP*165.+4.)*.5;
  float corro=smoothstep(.40,.66,ruidoWC(uvP*vec2(6.3,5.1)+21.)*.68+ruidoWC(uvP*23.+5.)*.32);
  float trama=ruidoWC(uvP*vec2(236.,207.))*.56+ruidoWC(uvP*vec2(121.,139.)+8.)*.44;
  float mota=smoothstep(.0,.06,trama-mix(.80,.585,corro));
  albedo*=mix(.78,1.12,nube)*(1.+(polvo-.5)*.50*ve);
  albedo=mix(albedo,vec3(.026,.030,.028),mix(corro*.20,mota*.93,ve));
  brillo=.40;aspero=.12;F0=.04;
 }else if(tipo==${ROTULO}){
  albedo*=textureGrad(rotulosWC,vPieza,dRx,dRy).rgb;brillo=.7;aspero=.05;
 }else if(tipo==${LOZA}){
  brillo=1.;aspero=.016;F0=.052;
 }else if(tipo==${PINTURA}){
  brillo=.62;aspero=.11;albedo*=1.+grano*.05;
 }else if(tipo==${LAMAS}){
  // Lamas machihembradas: una ranura con sombra a un lado y luz al otro.
  float g=vPieza.x/.0925,w=anchoPieza.x/.0925,f=fract(g);
  float sur=juntas(g,.075,w);
  albedo*=1.-.34*sur;albedo*=1.+.05*(hash12(vec2(floor(g),3.))-.5)+grano*.05;
  Nl=normalize(Nl+vec3(Nl.z,0.,-Nl.x)*(smoothstep(.10,.0,f)-smoothstep(.90,1.,f))*.35*cerca);
  brillo=.55;aspero=.13;
 }else if(tipo==${MADERA}){
  float w=vPieza.x*11.+.35*sin(vPieza.y*2.6)+2.2*(textureGrad(granoWC,vec2(vPieza.x*1.7,vPieza.y*.16),dRx*1.7,dRy*.16).r-.5);
  float veta=.5+.5*sin(w*6.2832);
  albedo*=.80+.30*veta*smoothstep(.9,.2,anchoPieza.x*11.)+.12*grano;
  brillo=.45;aspero=.14;
 }else if(tipo==${CHAPA}){
  // Fibrocemento: claro y lavado por arriba, oscuro por debajo.
  float mancha=textureGrad(granoWC,vP.xz*.31,dSx*.31,dSy*.31).g-.5;
  bajoTecho=vOjo.y<vP.y;
  if(bajoTecho!=(Nl.y<0.))Nl=-Nl;
  float ladera=Nl.x+Nl.z;
  if(vPieza.x>.5){
   emite=vPieza.x*(.97+.30*mancha+.16*ladera);albedo=vec3(.90,.90,.82);
  }else if(bajoTecho)albedo=mix(vec3(.150,.122,.072),vec3(.250,.212,.135),clamp(.5+1.5*mancha+.6*grano,0.,1.))*(1.+.62*ladera);
  else albedo*=1.+.30*mancha+.16*grano;
 }else if(tipo==${LUZ}){
  float nerv=.5+.5*sin(vPieza.x*6.2832/.012);
  emite=.92+.10*nerv*smoothstep(.006,.002,anchoPieza.x);
 }
 normal=normalize(normalMatrix*Nl);
 diffuseColor.rgb=albedo;
`
const iluminacion=`
 vec3 dentroP=vP+Nl*.15;
 float uu=dentroP.x-salaA.x,sgn=uu<0.?-1.:1.;uu*=sgn;
 bool doble=abs(salaB.x)==abs(salaB.y);
 float enZ=smoothstep(salaB.x-.04,salaB.x+.04,dentroP.z)*smoothstep(salaB.y+.04,salaB.y-.04,dentroP.z)*(1.-smoothstep(salaB.z+.35,salaB.z+.55,vP.y));
 float sala=enZ*step(salaA.y,uu)*step(uu,salaA.z);
 float porche=enZ*step(salaA.z,uu)*step(uu,salaA.w+.05);
 if(vId.x==5)porche=enZ*step(uu,salaA.y);
 float interior=max(sala,porche*.92);
 vec3 paso=vec3(1.);
 #if NUM_DIR_LIGHTS > 1
  vec3 contra=max(0.,dot(normal,directionalLights[1].direction))*directionalLights[1].color*BRDF_Lambert(diffuseColor.rgb);
  vec3 solar=max(vec3(0.),reflectedLight.directDiffuse-contra);
  // La sombra de Anahí solo cae donde de verdad da el sol.
  if(uLocalSun>.001)solar*=clamp(1.-(1.-sombraPasos(vMundo))/uLocalSun,0.,1.);
  if(sala>.01){
   // El sol que cruza un paño translúcido llega tamizado y con las ondas marcadas.
   vec3 aSol=normalize(inverseTransformDirection(directionalLights[0].direction,viewMatrix));
   vec2 giro=vec2(dot(aSol,normalize(vEjeX)),dot(aSol,normalize(vEjeZ)));
   float t=(salaB.z-vP.y)/max(.08,aSol.y);
   vec2 q=vec2(abs(vP.x+giro.x*t-salaA.x),vP.z+giro.y*t);
   float tela=vId.x==5?0.:smoothstep(salaC.y+.12,salaC.y,abs(q.x-salaC.x));
   solar*=mix(vec3(1.),vec3(.70,.675,.60)*(.90+.18*cos(q.y*35.5)),tela*sala);
  }
  reflectedLight.directDiffuse=solar+contra*(1.-.62*interior);
 #endif
 vec3 cieloH=vec3(1.),sueloH=vec3(.6);
 #if NUM_HEMI_LIGHTS > 0
  cieloH=hemisphereLights[0].skyColor;sueloH=hemisphereLights[0].groundColor;
 #endif
 if(interior>.005){
  vec3 ns=vec3(Nl.x*sgn,Nl.y,abs(Nl.z));
  float ujo=abs(vP.x-salaA.x);
  vec2 sec=vec2(ujo,min(vP.y,salaB.z-.12));
  float az=doble?abs(vP.z):vP.z,nz=doble&&vP.z<0.?-Nl.z:Nl.z,fondo=doble?.126:salaB.x;
  float E=0.;
  if(sala>porche){
   E=hueco(sec,ns,vec2(salaC.x+salaC.y,salaB.z),vec2(salaC.x-salaC.y,salaB.z))*(vId.x==5?4.4:7.0);
   float cabina=smoothstep(1.36,1.86,abs(ujo-salaC.x))*smoothstep(fondo+.9,fondo+1.5,az);
   E*=1.-.62*cabina;
   float dz=max(.25,salaB.y-az);
   E+=hueco(vec2(az,vP.y),vec3(nz,Nl.y,abs(Nl.x)),vec2(salaB.y+.05,2.3),vec2(salaB.y+.05,.0))*4.2/(1.+.62*dz)*(1.-.7*cabina);
  }else if(vId.x==5)E=1.05+.45*Nl.y;
  else E=hueco(sec,ns,vec2(salaA.w,2.72),vec2(salaA.w,2.44))*7.5+hueco(sec,ns,vec2(salaA.w,2.44),vec2(salaA.w,.15))*2.7;
  vec3 rebote=mix(sueloH,cieloH,.42)*mix(vec3(1.10,1.02,.83),vec3(1.05,1.04,.80),horaWC);
  float base=1.14+.16*Nl.y+.12*smoothstep(1.4,2.6,vP.y);
  vec3 irr=cieloH*vec3(1.17,1.04,.86)*E+rebote*base;
  irr*=1.66/(1.+.23*irr);
  // Rincones: la huella de los tabiques, un palmo por delante de la superficie.
  vec3 q=vP+Nl*(tipo==${TERRAZO}?0.:.24);
  vec2 atlas=(vec2(mod(float(vId.x),4.),floor(float(vId.x)/4.))+.5+q.xz/32.)/vec2(4.,2.);
  float ocl=texture2D(huellasWC,vec2(atlas.x,1.-atlas.y)).r;
  ocl=tipo==${TERRAZO}?mix(.40,1.,ocl):mix(.62,1.,smoothstep(.42,.97,ocl));
  if(!plano)ocl*=1.-.26*exp(-vP.y*5.5);
  // Sombra recogida debajo de cada lavabo.
  if(sala>.5&&nz>.6&&az-fondo<.6&&salaC.z>0.){
   float m=ujo-salaC.x+(mod(salaC.z,2.)<.5?.4145:0.),k=abs(fract(m/.829+.5)-.5)*.829;
   if(abs(ujo-salaC.x)<salaC.z*.4145)ocl*=1.-.36*smoothstep(.40,.20,k)*smoothstep(.80,.71,vP.y)*smoothstep(.10,.58,vP.y);
  }
  irr*=ocl;
  irr+=vec3(1.,.90,.68)*3.1*mix(.12,.85,horaWC)*tubos(vP,Nl,ujo,sgn)*step(.5,salaC.z);
  reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,irr*BRDF_Lambert(diffuseColor.rgb),interior);
 }else if(tipo==${TERRAZO}){
  vec2 atlas=(vec2(mod(float(vId.x),4.),floor(float(vId.x)/4.))+.5+vP.xz/32.)/vec2(4.,2.);
  reflectedLight.indirectDiffuse*=mix(.46,1.,texture2D(huellasWC,vec2(atlas.x,1.-atlas.y)).r);
 }
`
const reflexion=`
 if(emite>0.){
  vec3 claro=claroWC();
  outgoingLight=tipo==${LUZ}?mix(outgoingLight*.55+vTinte*.42,vTinte*vec3(1.,.97,.88)*emite,.35+.65*horaWC)
   :(bajoTecho?claro*vec3(.99,.985,.90)*emite:outgoingLight*.86+claro*.10);
 }
 if(tipo==${CROMO}){
  vec3 r=reflect(-V,Nl);
  vec3 claro=claroWC(),c=interior>.01||vId.x==1?reflejoSala(vP,r,.02):mix(vec3(.36,.33,.24),claro,smoothstep(-.1,.35,r.y));
  // A la altura de los ojos, azulejo claro cortado por la cenefa; debajo, la loza.
  float y=r.y;
  vec3 zocalo=mix(vec3(.50,.43,.26),vec3(.84,.83,.79),smoothstep(-.30,-.52,y));
  c=mix(c,claro*vec3(.80,.77,.70),smoothstep(.40,.26,y)*smoothstep(.05,.09,y));
  c=mix(c,vec3(.060,.040,.032),smoothstep(.09,.055,y));
  c=mix(c,zocalo,smoothstep(-.07,-.13,y));
  float f=pow(1.-max(0.,dot(Nl,V)),4.);
  outgoingLight=vTinte*vec3(.93,.97,1.)*(c*(.84+.35*f)+.02)+solarWC*.30*vTinte;
 }else if(tipo==${ESPEJO}){
  outgoingLight=reflejoSala(vP,reflect(-V,Nl),.012)*vec3(.90,.965,.93)*.95;
 }else if(brillo>.01&&cerca>.004){
  vec3 r=reflect(-V,Nl);
  float nv=max(0.,dot(Nl,V)),F=F0+(1.-F0)*pow(1.-nv,tipo==${TERRAZO}?3.6:5.)*(tipo==${TERRAZO}?1.:tipo==${PINTURA}||tipo==${LAMAS}||tipo==${MADERA}?.42:.86);
  if(interior>.01)outgoingLight=mix(outgoingLight,reflejoSala(vP,r,aspero),clamp(F*brillo*cerca*interior,0.,.9));
  else outgoingLight+=F*brillo*cerca*.4*mix(vec3(.35,.33,.24),claroWC(),smoothstep(-.1,.4,r.y));
 }
 // Rodilla suave: a pleno sol el blanco no se quema y la junta se sigue leyendo.
 if(tipo==${AZULEJO}||tipo==${LOZA}||tipo==${TERRAZO}){
  vec3 alto=max(vec3(0.),outgoingLight-.70);
  outgoingLight=min(outgoingLight,vec3(.70))+.29*(1.-exp(-alto/.34));
 }
`
// Terrazo: baldosas de 40 cm con piedra de río de tres tamaños.
function terrazo(){
 const n=1024,cv=document.createElement('canvas'),c=cv.getContext('2d');cv.width=cv.height=n
 let s=71;const R=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296
 const lado=n/4
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){const l=226+R()*12;c.fillStyle='rgb('+l+','+(l-3)+','+(l-11)+')';c.fillRect(i*lado,j*lado,lado,lado)}
 const tonos=['#8d6f4c','#a58a63','#fffaf0','#6f5a45','#c9b48d','#fff6e2','#9c7a55','#efe3c6']
 for(let k=0;k<11500;k++){
  const x=R()*n,y=R()*n,r=k<650?3+R()*3.2:k<4200?1.6+R()*1.5:.7+R()*.9,m=5+(R()*3|0),g=R()*7
  c.fillStyle=tonos[R()*tonos.length|0];c.globalAlpha=.26+R()*.42
  for(const [dx,dy] of [[0,0],[n,0],[-n,0],[0,n],[0,-n]]){
   if(dx&&Math.abs(x+dx-n/2)>n/2+r||dy&&Math.abs(y+dy-n/2)>n/2+r)continue
   c.beginPath();for(let q=0;q<m;q++){const a=g+q/m*6.283,h=r*(.7+.45*Math.sin(k*1.7+q*2.4)**2);c.lineTo(x+dx+Math.cos(a)*h*1.15,y+dy+Math.sin(a)*h)}c.fill()
  }
 }
 c.globalAlpha=1
 for(let i=0;i<4;i++){
  c.fillStyle='#8f7f63';c.fillRect(i*lado-1.3,0,2.6,n);c.fillRect(0,i*lado-1.3,n,2.6)
  c.fillStyle='#fff7';c.fillRect(i*lado+1.4,0,1,n);c.fillRect(0,i*lado+1.4,n,1)
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 return t
}
export function materiaAseos(scene,rotulos){
 // Huella en planta de tabiques y aparatos. Recorta la luz del suelo y los rincones.
 const E=16,cv=document.createElement('canvas'),ctx=cv.getContext('2d')
 cv.width=128*E;cv.height=64*E
 ctx.fillStyle='white';ctx.fillRect(0,0,cv.width,cv.height)
 const huellas=new T.CanvasTexture(cv);huellas.format=T.RedFormat
 function sombra(id,x,z,w,d,a,peso=1,vuelo=0){
  ctx.save()
  ctx.beginPath();ctx.rect(((id-1)%4)*32*E,(id>4?32:0)*E,32*E,32*E);ctx.clip()
  ctx.translate((((id-1)%4)*32+16)*E,(id>4?48:16)*E)
  ctx.scale(E,E);ctx.translate(x,z);ctx.rotate(a)
  for(const [delta,op] of vuelo?[[.22,.05],[.15,.06],[.08,.08],[0,.10],[-.07,.12],[-.13,.12]]:[[.42,.037],[.31,.048],[.22,.066],[.15,.082],[.093,.125],[.046,.185],[.02,.224]]){
   if(w+delta*2<=0||d+delta*2<=0)continue
   ctx.fillStyle='rgba(0,0,0,'+peso*op+')'
   ctx.beginPath();ctx.roundRect(-w/2-delta,-d/2-delta,w+delta*2,d+delta*2,Math.max(0,delta));ctx.fill()
  }
  ctx.restore()
 }
 const uni={huellasWC:{value:huellas},terrazoWC:{value:terrazo()},rotulosWC:{value:rotulos}}
 const material=new T.MeshLambertMaterial({side:T.DoubleSide})
 material.onBeforeCompile=s=>{
  scene.userData.filtroSol?.(s)
  Object.assign(s.uniforms,uni,scene.userData.pasos,{granoWC:scene.userData.granoJulio,horaWC:scene.userData.tardeJulio})
  s.vertexShader=`
   attribute vec4 tinte;
   varying vec3 vP,vNl,vTinte,vMundo;
   varying vec2 vPieza;
   flat varying vec3 vOjo;flat varying ivec2 vId;
   flat varying vec3 vEjeX,vEjeZ;
  `+s.vertexShader.replace('#include <project_vertex>',`
   vP=transformed;vNl=objectNormal;
   #ifdef USE_INSTANCING
    vP=(instanceMatrix*vec4(transformed,1.)).xyz;vNl=mat3(instanceMatrix)*objectNormal;
   #endif
   vTinte=tinte.rgb*tinte.rgb;
   #ifdef USE_INSTANCING_COLOR
    vTinte*=instanceColor;
   #endif
   vPieza=uv;
   vMundo=(modelMatrix*vec4(vP,1.)).xyz;
   vOjo=(vec4(cameraPosition-modelMatrix[3].xyz,0.)*modelMatrix).xyz;
   vEjeX=modelMatrix[0].xyz;vEjeZ=modelMatrix[2].xyz;
   float bx=modelMatrix[3].x;
   vId=ivec2(bx<155.?0:bx<190.?6:bx<260.?1:bx<350.?2:bx<440.?3:bx<510.?4:5,int(tinte.a*17.+.5));
   #include <project_vertex>`)
  s.fragmentShader='flat varying vec3 vEjeX,vEjeZ;\n'+declaraciones+cabecera+s.fragmentShader
   .replace('#include <emissivemap_fragment>',superficie+'\n#include <emissivemap_fragment>')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nvec3 solarWC=vec3(0.);\n'+iluminacion+'\nsolarWC=reflectedLight.directDiffuse;')
   .replace('#include <opaque_fragment>',reflexion+'\n#include <opaque_fragment>')
 }
 material.customProgramCacheKey=()=>'aseos'
 return {material,sombra,listo(){huellas.needsUpdate=true}}
}
