// Piel, pelo y ropa de cualquiera que no sea Anahí, en un solo material. Cada vértice
// dice qué es (tipo) y de qué ranura de la paleta toma el color; el dibujo de la tela se
// calcula en reposo, como el de ella.
import * as T from 'three'
import {pesosActivos} from './sombras.js'
import {reboteGente} from './luz-personas.js'
import {CARA_Y,comun,cambia,oclusion,tonoPiel,pasoCalido,mejilla,mira,rasgosFrag,asienta} from './figura-tela.js'
import {moldeGLSL} from './molde.js'
export const RANURAS=16
// Rubor, pecas y nacimiento del pelo, a partir del tono de cada piel.
const piel=tonoPiel.replace('vec3(.905,.155,.090)','(pielC*vec3(1.02,.40,.36)+vec3(.035,.004,.002))')
 .replace('vec3(1.,.46,.36),.62','pielC*vec3(1.12,.92,.90)+.03,.62')
 .replace(' }\n',`
  if(pecas>.01&&C.z>.10){vec2 q=vec2(abs(C.x),C.y);float d=9.;for(int i=0;i<7;i++){float a=float(i);vec2 c=vec2(.092+.0145*a+.004*sin(a*5.),-.058+.0085*sin(a*2.7)+(C.x>0.?.003:0.));d=min(d,length(q-c)-.0024-.0009*sin(a*3.1));}
   diffuseColor.rgb=mix(diffuseColor.rgb,pielC*vec3(.62,.36,.26),pecas*.75*(1.-smoothstep(0.,.0014,d)));}
  if(marca.w>.01&&C.z>.05){ // Se le olvidó la crema
   float n=ruido(C.xy*46.),e=max(1.-smoothstep(.7,1.35,length((C.xy-vec2(0.,-.046))/vec2(.040,.034))),1.-smoothstep(.55,1.25,length((vec2(abs(C.x),C.y)-vec2(.128,-.062))/vec2(.058,.040))));e*=.82+.36*n;
   diffuseColor.rgb=mix(diffuseColor.rgb,pielC*vec3(1.08,.46,.42),.62*clamp(e,0.,1.));float d=9.;for(int i=0;i<4;i++){float a=float(i);d=min(d,length((C.xy-vec2(-.020+.0150*a,-.034-.010*sin(a*2.3)))*vec2(1.,1.5))-.0034-.0016*sin(a*4.1));}diffuseColor.rgb=mix(diffuseColor.rgb,pielC*vec3(1.16,.96,.90)+.02,.55*(1.-smoothstep(-.0008,.0010,d)));}
  if(marca.z>.01&&C.z>.05){float l=length(C.xy-vec2(marca.z>1.5?.072:-.062,marca.z>1.5?-.076:-.104));diffuseColor.rgb=mix(diffuseColor.rgb,pielC*vec3(.20,.10,.09),1.-smoothstep(.0036,.0050,l));}
  if(marca.y>.01&&C.z>.05){ // Crema de protección total: una raya en la nariz y dos en los mofletes
   float n=ruido(C.xy*150.),a=max(abs(C.x)-.030-.010*n,abs(C.y+.038-.05*C.x*C.x)-.0115-.0045*n);vec2 q=vec2(abs(C.x)-.140,C.y+.058);q=vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34);
   float b=max(abs(q.x)-.029,abs(q.y-.0095)-.0052),c=max(abs(q.x)-.025,abs(q.y+.0095)-.0052),d=min(a,min(b,c)+.0036*(n-.5));float k=1.-smoothstep(-.0012,.0016,d);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.93,.95,.98),marcaC,.86)*(.90+.14*n),k*(.90+.08*n));}
  if(marca.x>.01&&C.z>.05){ // Una tirita de dibujos
   vec2 q=C.xy-(marca.x>1.5?vec2(-.142,-.070):vec2(.002,-.036));float g=marca.x>1.5?.62:-.20;q=vec2(q.x*cos(g)+q.y*sin(g),q.y*cos(g)-q.x*sin(g));vec2 m=vec2(marca.x>1.5?.036:.044,.0128);
   float d=length(max(abs(q)-m+.0088,0.))-.0088,k=1.-smoothstep(-.0004,.0012,d);vec3 t=mix(vec3(.93,.55,.10),vec3(1.,.82,.45),step(abs(q.x),.0135));
   vec2 h=fract(vec2(q.x,q.y)/.0088)-.5;t=mix(t,vec3(.86,.20,.12),(1.-smoothstep(.20,.30,length(h)))*step(.0165,abs(q.x)));t*=1.-.30*smoothstep(-.0030,-.0002,d)-.16*campanada(abs(q.x)-.0135,.0009);
   diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.22*(1.-smoothstep(.0,.0050,d))),t,k);}
  if(edad>.01&&C.z>.05){float f=campanada(C.y-.108-.010*sin(C.x*22.),.0022)+campanada(C.y-.130-.008*sin(C.x*20.+1.),.0020);f*=smoothstep(.13,.07,abs(C.x));
   vec2 g=vec2(abs(C.x)-.092-.32*(-.078-C.y),0.);f+=1.2*campanada(g.x,.0022)*smoothstep(-.125,-.105,C.y)*smoothstep(-.066,-.080,C.y);diffuseColor.rgb*=1.-.20*edad*min(1.,f);}
  if(barbaP>.5&&C.z>-.03){float a=abs(atan(C.x,C.z+.004)),al=mix(-.170,-.106,smoothstep(.17,.33,a));al=mix(al,-.116,smoothstep(.36,.66,a));al=mix(al,-.014,smoothstep(.74,1.27,a));
   float ba=mix(-.285,-.082,smoothstep(.40,1.36,a)),n=ruido(vec2(C.x*210.+C.z*160.,C.y*90.))*.6+ruido(vec2(C.x*420.-C.z*300.,C.y*160.))*.4,s=smoothstep(.016,-.010,C.y-al+(n-.5)*.022)*smoothstep(-.020,.012,C.y-ba+(n-.5)*.02);
   s*=1.-smoothstep(.250,.262,abs(C.x));if(barbaP>1.5)s*=smoothstep(.46,.34,a);s=max(s,(barbaP<1.5?.8:0.)*smoothstep(.052,.040,abs(C.x))*smoothstep(-.078,-.084,C.y)*smoothstep(-.104,-.096,C.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.55,peloC*.42,.72),s*(.55+.40*n));}
 }
`)
const cab=`uniform vec3 pielC,irisC,peloC,marcaC;uniform vec4 marca;uniform float pecas,edad,mella,barbaP;
`
const rasgos=rasgosFrag.replace(tonoPiel,piel)
 .replace('/*MELLA*/','if(mella!=0.&&vDato.x>.24){float m=abs(C.x-mella*.00825);diffuseColor.rgb=mix(vec3(.16,.018,.018),diffuseColor.rgb,smoothstep(.0068,.0076,m));}')
 .replace('mix(vec3(.050,.016,.012),vec3(.40,.155,.055)','mix(irisC*.14,irisC').replace('vec3(.62,.27,.09)','(irisC*1.5+.03)')
 .replace('mix(vec3(.030,.012,.014),vec3(.105,.044,.040),h)','mix(peloC*.42,peloC*mix(1.05,.60,smoothstep(.05,.35,dot(peloC,vec3(.3,.5,.2)))),.5+.7*(h-.5))')
 .replace('mix(vec3(.72,.150,.105),vec3(.86,.235,.180),','mix(pielC*vec3(.80,.36,.32),pielC*vec3(.95,.52,.46),')
 .replace('vec3(.55,.13,.075)','pielC*vec3(.60,.34,.28)').replace('vec3(.46,.105,.080)','pielC*vec3(.50,.28,.25)')
const tela=`
 vec3 A=paleta[int(vRanura+.5)],Bb=paleta[int(vRanura+1.5)],L=vLocal;float t=floor(vTipo+.5),px=length(fwidth(vLocal)),cerca=1.-smoothstep(.0004,.0014,px),medio=1.-smoothstep(.0022,.0075,px);
 float altura=0.,rug=.92,metal=0.,pelusa=0.,brilla=0.;vec3 c=A;
 if(t<.5){altura=.00016*cerca*sin((L.x+L.z)*1500.)*sin(L.y*1500.);pelusa=.6;}
 else if(t<2.5||t>8.5&&t<9.5||t>19.5&&t<20.5||t>24.5&&t<25.5||t>27.5){
  // Prendas con dibujo: arriba (1 y 9), abajo (2) y complementos (20).
  float arriba=t<1.5||t>8.5&&t<9.5||t>24.5&&vRanura<2.5?1.:0.,v=vDato.x,m=vDato.y,k=arriba*smoothstep(-.0012,.0012,vDato.z);if(t>24.5)k=0.;
  float d=floor((arriba>.5?dibujo.x:t<2.5||t>24.5?dibujo.y:dibujo.z)+.5),an=atan(L.x,L.z);
  vec2 p=mix(vec2(an*.150,L.y),vec2(.058*atan(L.z,(abs(L.x)-.179)*.79+(L.y-.864)*.613),m),step(.5,k));if(t>1.5&&t<2.5)p=vec2(.092*atan(abs(L.x)-.080,L.z)*sign(L.x),L.y);if(t>19.5&&t<21.)p=vec2(an*.29,L.y);if(t>24.5)p=vec2(an*mix(.215,.150,smoothstep(.32,.60,L.y)),L.y);
  float w=max(mix(fwidth(L.y),fwidth(m),t<1.5||t>8.5&&t<9.5?step(.5,k):0.),.0004),wx=min(max(fwidth(L.x)+fwidth(L.z),.0004),.02);
  if(d<.5){}
  else if(d<1.5){float q=mod((t<1.5&&k<.5?min(p.y,.897):p.y)+.012,.050);c=mix(A,Bb,franja(q,.012,.033,w));} // rayas
  else if(d<2.5){float q=L.y-.760;float f=franja(q,-.045,.045,w)+franja(q,-.066,-.057,w)+franja(q,.057,.066,w);if(k>.5)f=franja(m,.055,.075,w);if(arriba<.5)f=franja(abs(vDato.y),-.012,.012,w)*step(.045,vDato.z);c=mix(A,Bb,min(f,1.));} // franja
  else if(d<3.5){vec2 q=abs(fract(p/.030)-.5);float a=smoothstep(.25-wx*16.,.25+wx*16.,q.x),b=smoothstep(.25-w*16.,.25+w*16.,q.y);c=mix(A,Bb,(a+b)*.5);} // vichy
  else if(d<4.5){ // flores
   vec2 q=p/.074;q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),f=(fract(q)-.5)+(vec2(azar2(id),azar2(id+7.))-.5)*.30;float a=atan(f.y,f.x)+6.28*azar2(id+3.),r=length(f),e=max(w/.074,.02);
   float hoj=length(vec2(f.x*.8+f.y*.6,(f.y*.8-f.x*.6)*2.8)-vec2(.10,.0))-.36;c=mix(c,mix(A,vec3(.02,.20,.12),.62),1.-smoothstep(-e,e,hoj));
   float s=1.-smoothstep(-e,e,r-.29*(.70+.30*cos(a*5.)));c=mix(c,Bb,s);c=mix(c,vec3(1.,.62,.10),1.-smoothstep(-e,e,r-.062));}
  else if(d<5.5){vec2 q=p/.040;q.x+=.5*mod(floor(q.y),2.);float e=max(w/.040,.03);c=mix(A,Bb,1.-smoothstep(-e,e,length(fract(q)-.5)-.22));} // lunares
  else if(d<6.5){vec2 q=p-vec2(k>.5?0.:.028,k>.5?.055:arriba>.5?.735:.40);float r=length(q),n=ruido(q*34.)-.5,n2=ruido(q*92.+7.)-.5,g=atan(q.y,q.x)*3.+r*74.+2.2*n+.8*n2,o=sin(g);c=mix(A,Bb,smoothstep(-.18-.20*n2,.42+.20*n,o));c=mix(c,mix(A,Bb,.5)*1.04,.42*campanada(o-.12,.30));c*=1.-.05*n2;} // teñida
  else if(d<7.5){float a=franja(abs(fract(p.x/.062)-.5),.0,.17,wx*8.),b=franja(abs(fract(p.y/.062)-.5),.0,.17,w*8.);c=mix(A,Bb,.5*(a+b));float li=max(1.-smoothstep(.02,.02+wx*16.,abs(fract(p.x/.062)-.02)),1.-smoothstep(.02,.02+w*16.,abs(fract(p.y/.062)-.02)));c=mix(c,vec3(.95,.86,.62),.45*li);} // cuadros
  else if(d<8.5){c=A*(.80+.34*ruido(vec2(L.x+L.z,L.y)*210.)*medio+.10);c=mix(c,A*1.5+.03,.35*campanada(L.z-.06,.05)*step(.0,L.z));altura-=.0010*medio*campanada(abs(vDato.y)-.008,.0011);} // vaquero
  else if(d<9.5){c=mix(A,Bb,smoothstep(.62,.88,L.y));} // degradado
  else{c=mix(A,Bb,smoothstep(-w,w,(L.y-.70)+.28*L.x));}
  if(arriba>.5&&t<1.5){altura-=.0011*campanada(vDato.z,.0021)*medio*step(vRanura,2.5);float dob=mix(v+.0150,m-.1060,k);if(vRanura<1.5&&dibujo.w<.5)altura-=medio*.0007*(campanada(dob,.0010)+campanada(dob-.0042,.0010));altura+=.00015*cerca*sin(L.x*1750.+sin(L.y*1750.)*.8)*sin(L.y*1750.);pelusa=1.;}
  else if(t>27.5){float bd=vDato.y>1.5?abs(vDato.x)-.0142:vDato.x;altura+=.00016*cerca*sin((L.x+L.y*1.6+L.z)*1900.);float hilo=max(campanada(bd+.0046,.00085),vDato.y>1.5?0.:campanada(bd+.0086,.00085)),punto=smoothstep(-.62,-.30,sin(vDato.z*980.));
   float luzA=dot(A,vec3(.3,.55,.15));altura-=.0010*medio*max(campanada(bd+.0046,.0016),vDato.y>1.5?0.:campanada(bd+.0086,.0016));c=mix(c,luzA>.45?A*.62:mix(A,vec3(1.,.74,.36),.72),hilo*punto*medio*.9);pelusa=.7;}
  else if(t<2.5){altura-=.0012*medio*campanada(L.x,.0014)*step(L.y,.56)*step(.42,L.y)*(1.-dibujo.w*0.);altura+=.00013*cerca*sin((L.x+L.y*1.5+L.z)*1900.);pelusa=.7;}
  else{altura+=.00013*cerca*sin((L.x+L.y*1.4+L.z)*1700.);pelusa=.6;}
 }
 else if(t<3.5){float r=franja(vDato.x,-.3165,-.3085,.0006)+franja(vDato.x,-.3330,-.3250,.0006);c=mix(A,paleta[5],r);float g=atan(L.z+.003,abs(L.x)-.092-(.528-L.y)*.06);altura+=.00045*medio*sin(g*34.);c*=1.-.10*medio*smoothstep(.1,1.,-sin(g*34.));pelusa=.8;}
 else if(t<4.5){vec2 u=vec2(L.x+.45*L.z,L.y+.35*L.z)*940.;altura+=.00019*cerca*(sin(u.x)*sin(u.y)+.4*sin(.5*(u.x+u.y)));c*=1.+.05*(ruido(L.xy*34.+L.z*20.)-.5);rug=.86;pelusa=.35;}
 else if(t<5.5){float n=ruido(L.xy*420.+L.z*260.);altura+=.00022*cerca*n;c*=.90+.22*ruido(L.xy*60.+L.z*40.);rug=.50+.12*n;}
 else if(t<6.5){rug=.38;}
 else if(t<7.5){rug=.26;metal=1.;}
 else if(t<8.5||t>21.5&&t<22.5){float n=ruido(L.xy*520.+L.z*410.)*.6+ruido(L.zx*760.+L.y*300.)*.4;if(t>9.)c=mix(A,Bb,franja(mod(L.y+(L.z>0.?0.:.02),.075),.0,.030,.001));altura+=.0007*medio*n;c*=.90+.20*mix(.5,n,medio);rug=1.;pelusa=1.6;}
 else if(t<11.5){ // paja
  vec3 h=L-vec3(0.,${(CARA_Y+.196).toFixed(3)},-.022);h=vec3(h.x,h.y*.99449-h.z*.10481,h.y*.10481+h.z*.99449);
  float r=length(h.xz),a=atan(h.x,h.z),arc=a*max(r,.03),s=(min(r,.236)+clamp(.196-h.y,0.,.196)+max(0.,r-.304))/.0118+a*.15915,i=floor(s),f=fract(s)-.5,lomo=1.-pow(abs(f)*2.,3.),q=arc*230.+i*2.1,tr=sin(q+f*5.)*sin(q*.5-f*5.);
  altura+=medio*(.0022*lomo+.0007*tr);c*=mix(.70,1.06,mix(.75,lomo,medio))*(.90+.16*mix(.5,azar2(vec2(i,floor(q*.32))),medio));rug=.74;pelusa=.5;}
 else if(t<21.5){vec2 q=vDato.xy;float e=.0012,r=length(q*vec2(1.,1.15));c=mix(A,paleta[7],franja(r,.036,.041,e));float ol=abs(q.y+.012-.004*sin(q.x*170.));c=mix(c,paleta[8],(1.-smoothstep(.003,.003+e,ol))*step(r,.033));c=mix(c,vec3(1.,.55,.08),(1.-smoothstep(.0125,.0125+e,length(q-vec2(0.,.006))))*step(-.004,q.y));rug=.7;altura+=.0003*cerca*sin((q.x+q.y)*3000.);}
 else if(t>25.5&&t<26.5){vec3 h=L-vec3(0.,${CARA_Y.toFixed(3)},-.024);float g=atan(h.x,h.z)-vDato.x,r=length(h.xz),k=abs(fract(g/1.0472+.5)-.5)*1.0472*r;altura+=medio*(-.0016*campanada(k,.0016)+.0007*campanada(k-.0085,.0011)*smoothstep(-.3,.3,sin(h.y*820.)));
  float o=length(vec2((abs(fract(g/1.0472)-.5))*1.0472*r,(h.y-.232)));c=mix(c,A*.45,(1.-smoothstep(.0042,.0052,o))*step(.12,r));altura+=.0008*medio*campanada(o-.0068,.0018)*step(.12,r)+.00013*cerca*sin((L.x+L.y*1.4+L.z)*1700.);pelusa=.6;}
 else if(t>26.5&&t<27.5){float k=vDato.x*(vDato.y>1.5?0.:1.);if(vDato.y<1.5){float s=fract(k*9.)-.5;altura+=medio*(.0007*campanada(s*.012,.0012)*smoothstep(-.4,.4,sin(atan(L.x,L.z)*170.))-.0006*campanada(s*.012,.0030))*step(.12,k);}altura+=.00013*cerca*sin((L.x+L.y*1.4+L.z)*1700.);pelusa=.6;}
 else if(t>22.5&&t<27.5){rug=.08;brilla=1.;c=mix(A,A*2.6+.02,smoothstep(-.05,.05,L.y-${CARA_Y.toFixed(3)}));}
 diffuseColor.rgb=c;
`
const pelo=`
 float u=vDato.x*2.,largo=vDato.y*2.,id=vDato.z/.9+.5,px=length(fwidth(vLocal)),medio=1.-smoothstep(.0020,.0090,px),capa=vHebra.w;
 h1=ruido(vec2(u*7.+id*53.,largo*9.+id*7.));h2=ruido(vec2(u*21.+id*91.,largo*16.));
 if(vTipo>40.5){float a=atan(vLocal.x,vLocal.z+.004),y=vLocal.y-${CARA_Y.toFixed(3)};u=.62*sin(a*34.+9.*ruido(vec2(a*9.,y*22.))+y*18.);id=.5;largo=.35;h1=ruido(vec2(a*64.+y*20.,y*26.));h2=ruido(vec2(a*170.+y*40.,y*44.));hebras=mix(.5,h1*.58+h2*.42,.35+.65*medio);}
 // El pelo pegado al casco se peina por dirección, sin mechones propios.
 if(vTipo<40.5&&vDato.x>2.){float a=atan(vLocal.x,vLocal.z+.022);u=0.;id=.5;h1=ruido(vec2(a*30.,largo*5.));h2=ruido(vec2(a*88.,largo*9.));}
 if(vTipo<40.5)hebras=mix(.5,h1*.58+h2*.42,.35+.65*medio);
 float claro=dot(peloC,vec3(.3,.5,.2));vec3 raiz=peloC*mix(.20,.46,smoothstep(.02,.30,claro));
 float nace=vTipo<40.5&&vDato.x<2.?smoothstep(.0,.055,largo):1.;float mezcla=clamp(mix(.24,capa,nace)*.62+mix(.30,.42,smoothstep(.45,.10,claro))*(hebras-.5)+.18*smoothstep(.15,.55,largo),0.,1.);diffuseColor.rgb=mix(raiz,peloC*(1.+.35*id*(1.-smoothstep(.1,.5,claro))),mezcla);
 entre=max(smoothstep(1.02,.60,abs(u)),1.-nace);diffuseColor.rgb*=mix(mix(.46,.66,smoothstep(.05,.4,claro)),1.,entre);altura=.0011*medio*(h1*.7+h2*.3);rug=1.;
`
// De lejos no hay malla de rasgos: ojos, cejas y boca van pintados en la piel.
const pintar=`
 if(pintada>.5&&C.z>.08){sombraP=mix(sombraP,1.,smoothstep(-.20,-.15,C.y)*.85);vec2 q=vec2(abs(C.x)-.104,C.y+.013);float e=length(q/vec2(.053,.034*ojoAlto));vec3 ojo=mix(vec3(.93,.89,.84),mix(irisC*.35,irisC,smoothstep(.0,-.03,q.y)),1.-smoothstep(.031,.036,length(q)));ojo*=mix(1.,.45,smoothstep(.008,.032,q.y));
  float ab=1.-smoothstep(.92,1.06,e);diffuseColor.rgb=mix(diffuseColor.rgb,ojo,ab);propio=max(propio,.40*ab);float pe=campanada(length(q/vec2(.055,.037*ojoAlto))-1.,.10)*smoothstep(-.004,.014,q.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.01,.012),pe);
  float br=1.-smoothstep(.0070,.0095,length(q-vec2(C.x>0.?-.011:.011,.012)));destello=vec3(br*.9);
  float ce=abs(C.y-.056-cejaY-.0110*(.5-pow(q.x/.053,2.)))-.0062*cejaG;diffuseColor.rgb=mix(diffuseColor.rgb,peloC*.7,(1.-smoothstep(-.001,.003,ce))*step(abs(q.x),.052));
  float bo=C.y+.1205-.9*C.x*C.x*2.2+.004;float bm=(1.-smoothstep(.0022,.0052,abs(bo)))*step(abs(C.x),.052);diffuseColor.rgb=mix(diffuseColor.rgb,pielC*vec3(.42,.18,.16),bm);}
`
// La misma línea de nacimiento que esculpe gente.mjs, con el pelillo que la difumina.
const nuca=`
 {vec3 c=vec3(vLocal.x,vLocal.y-${CARA_Y.toFixed(3)},vLocal.z+.022);float a=abs(atan(c.x,c.z));
 if(rapado>.5&&(c.y<.20||rapado>3.5)&&c.y>-.30&&(rapado<2.5||rapado>3.5||a>1.06)){float l=mix(.137,.150,smoothstep(.10,.62,a));l=mix(l,-.026,smoothstep(1.04,1.20,a));l=mix(l,.024,smoothstep(1.33,1.42,a));l=mix(l,-.055,smoothstep(1.66,1.84,a));l=mix(l,-.190,smoothstep(1.82,2.75,a));
  float h=ruido(vec2(a*74.,c.y*13.))*.62+ruido(vec2(a*190.,c.y*22.))*.38,d=c.y-l,s=smoothstep(-.016,.010,d+(h-.5)*mix(.015,.024,step(2.5,rapado)));if(rapado>2.5&&rapado<3.5)s*=smoothstep(.150,.085,c.y)*smoothstep(1.06,1.42,a);if(rapado>3.5){float g=atan(c.x,c.z),e=acos(clamp(c.y/length(c),-1.,1.)),m=ruido(vec2(g*sin(e)*62.,e*62.))*.55+ruido(vec2(g*sin(e)*130.+9.,e*130.))*.45;s*=mix(.97,.80+.20*m,1.-smoothstep(.0012,.0045,length(fwidth(vLocal))));}
  diffuseColor.rgb=mix(diffuseColor.rgb,peloC*mix(.30,.60,smoothstep(.05,.35,dot(peloC,vec3(.3,.5,.2)))),s*s*mix(.45+.45*h,.97,smoothstep(.0,.030,d)));}
 }
`
const vertice=`attribute vec4 ficha;attribute vec3 dato;attribute vec4 extra;varying float vSombra,vTipo,vRanura;varying vec3 vDato,vLocal;varying vec4 vHebra;
`
function vistePersona(s,u,suelto){
 pesosActivos(s)
 Object.assign(s.uniforms,u.persona)
 if(suelto)for(const k of ['bultoA','bultoB','tronco','troncoV','saco','sacoV','conSaco'])s.uniforms[k]=suelto[k]
 s.vertexShader='uniform float sonrojo;uniform vec2 carne;\n'+(suelto?asienta:'')+vertice+cambia(s.vertexShader,[
  ['#include <begin_vertex>',`#include <begin_vertex>
   vSombra=ficha.x/63.;vTipo=ficha.y;vRanura=ficha.z;vDato=ficha.w>.5?vec3(0.):dato;vLocal=ficha.w>.5?dato:position;vHebra=vec4(0.);
   // La barba se mueve con la quijada, como la piel.
   if(vTipo>29.5&&vTipo<30.5||vTipo>39.5&&position.y>.9&&position.z>.04){${mejilla.replace('ALTO',CARA_Y.toFixed(3))}}`],
  ...(suelto?[['#include <skinning_vertex>',`#include <skinning_vertex>\n if(vTipo>39.5){float suelto=smoothstep(.02,-.12,position.y-${CARA_Y.toFixed(3)})*smoothstep(.05,-.03,position.z);if(suelto>0.)transformed=mix(transformed,asienta(transformed),suelto);}`]]:[]),
  ['#include <skinnormal_vertex>','#include <skinnormal_vertex>\n vec3 hb=extra.xyz;\n#ifdef USE_SKINNING\n hb=(skinMatrix*vec4(hb,0.)).xyz;\n#endif\n vHebra=vec4(normalMatrix*hb,extra.w);']])
  .replace('vHebra=vec4(0.);','')
 s.fragmentShader=cab+`uniform vec3 paleta[${RANURAS}];uniform vec4 dibujo;uniform float sonrojo,mojada,pintada,rapado,ojoAlto,cejaG,cejaY;varying float vRanura;varying vec4 vHebra;\n`+cambia(s.fragmentShader,[
  ['void main() {',comun+'void main() {'],
  ['#include <color_fragment>',`
   float sombraP=vSombra,piel=0.,propio=0.,entre=1.,h1=0.,h2=0.,hebras=.5,ALT=0.,RUG=.9,MET=0.,PEL=0.,BRI=0.;vec3 destello=vec3(0.);
   if(vTipo>39.5){float altura=0.,rug=1.;${pelo} diffuseColor.rgb*=mix(1.,.60,mojada);ALT=altura;}
   else if(vTipo>29.5){diffuseColor.rgb=pielC;piel=1.;${piel}${nuca}${pintar}RUG=rug;}
   else{${tela} diffuseColor.rgb*=mix(1.,.62,mojada*(1.-metal));ALT=altura;RUG=rug;MET=metal;PEL=pelusa;BRI=brilla;}`],
  ['#include <roughnessmap_fragment>','float roughnessFactor=mix(RUG,.32,mojada*.75);'],
  ['#include <normal_fragment_maps>','if(ALT!=0.)normal=abulta(normal,ALT);'],
  ['#include <aomap_fragment>',`if(vTipo>39.5){float hueco=clamp(vSombra,0.,1.);reflectedLight.indirectDiffuse*=mix(.36,1.,hueco);reflectedLight.directDiffuse*=mix(.42,1.,smoothstep(.0,.8,hueco));reflectedLight.directSpecular*=0.;reflectedLight.indirectSpecular*=0.;}
   else{${oclusion.replaceAll('vSombra','sombraP')}${pasoCalido}}`],
  ['#include <opaque_fragment>',`
   {vec3 V=normalize(vViewPosition);float hueco=clamp(vSombra,0.,1.),canto=1.-clamp(dot(V,normal),0.,1.);
   if(vTipo>39.5){
    vec3 H0=normalize(vHebra.xyz),up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),luzP=mix(vec3(1.),peloC/max(.02,max(peloC.r,max(peloC.g,peloC.b))),.55);float sv=mix(.55,1.,entre)*mix(.35,1.,hueco),fuerza=1.+1.1*smoothstep(.05,.45,dot(peloC,vec3(.33)));
    #define BRILLO(L,K,P) pow(max(0.,sqrt(max(0.,1.-pow(dot(normalize(H0+normal*(K)),normalize(L+V)),2.)))),P)
    #if NUM_DIR_LIGHTS > 0
    {vec3 S=directionalLights[0].direction;float da=smoothstep(-.12,.38,dot(normal,S)),luz=dot(reflectedLight.directDiffuse,vec3(.4))/max(.0006,dot(diffuseColor.rgb,vec3(.4)));luz=clamp(luz*1.15,0.,1.);float k=(hebras-.5)*.34;
     outgoingLight+=sv*da*luz*fuerza*(luzP*vec3(1.,.82,.66)*.165*BRILLO(S,.12+k,mix(150.,230.,mojada))+luzP*peloC*vec3(1.4,1.1,1.)*.42*BRILLO(S,-.12+k,44.))*(.55+.9*h2);}
    #endif
    {float k=(hebras-.5)*.30;vec3 cielo=normalize(up+V*.35);float a=BRILLO(cielo,.06+k,52.)*smoothstep(-.05,.55,dot(normal,up)*.6+.4);outgoingLight+=sv*mix(vec3(.50,.56,.74),luzP,.4)*.042*a*(.4+1.2*h1);}
    outgoingLight+=(peloC*.8+vec3(.16,.09,.07))*.115*canto*canto*canto*hueco;
   }else{
    outgoingLight+=diffuseColor.rgb*PEL*.16*canto*canto*hueco;
    if(MET>.5||BRI>.5){vec3 R=reflect(-V,normal),up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float e=dot(R,up);
     if(MET>.5)outgoingLight=diffuseColor.rgb*(.34+.95*smoothstep(-.35,.75,e)-.40*smoothstep(-.10,-.45,e))*mix(.45,1.,hueco)+reflectedLight.directSpecular*1.6+vec3(1.,.92,.74)*.55*smoothstep(.80,.97,e)*hueco;
     else outgoingLight+=vec3(.42,.55,.66)*(.10+.5*canto)*smoothstep(-.2,.9,e);}
   }}
   outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.02,propio)+destello;vec3 sinRebote=outgoingLight;
   #include <opaque_fragment>`]])
 reboteGente(s,u.persona.uLejos);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(vTipo>39.5)outgoingLight=sinRebote;\n#include <opaque_fragment>')
}
function visteRostro(s,u){
 Object.assign(s.uniforms,u.persona)
 s.vertexShader=moldeGLSL+'uniform float sonrojo;uniform vec2 carne;varying vec3 vVista;attribute float sombra;attribute vec3 dato;attribute float tipo;varying float vSombra,vTipo;varying vec3 vDato,vLocal;\n'+cambia(s.vertexShader,[['#include <beginnormal_vertex>','vec3 objectNormal=moldeaN(position,normal);'],['#include <begin_vertex>',`vec3 transformed=moldea(position);\n vSombra=sombra;vDato=dato;vTipo=tipo;${mejilla.replace('ALTO','0.')}vLocal=position+vec3(0.,${CARA_Y.toFixed(3)},0.);${mira}`]])
 s.fragmentShader=cab+'uniform float sonrojo,mojada;varying vec3 vVista;\n'+cambia(s.fragmentShader,[
  ['void main() {',comun+'void main() {'],
  ['#include <color_fragment>','diffuseColor.rgb=pielC;float piel=1.,propio=0.;vec3 destello=vec3(0.);'+rasgos],
  ['#include <roughnessmap_fragment>','float roughnessFactor=mix(rug,.32,mojada*.75*piel);'],
  ['#include <normal_fragment_maps>','if(altura!=0.)normal=abulta(normal,altura);'],
  ['#include <aomap_fragment>',oclusion+pasoCalido],
  ['#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.02,propio)+destello;\n#include <opaque_fragment>']])
 reboteGente(s,u.persona.uLejos)
}
const color=h=>new T.Color(h)
export function telasPersona(suelto=null){
 const v=x=>({value:x}),persona={marca:v(new T.Vector4()),marcaC:v(color(0xffffff)),pielC:v(color(0xf3a67a)),irisC:v(color(0x6b4a2c)),peloC:v(color(0x3a2a26)),pecas:v(0),edad:v(0),mella:v(0),sonrojo:v(0),carne:v(new T.Vector2()),molde:v(new Array(16).fill(0)),mojada:v(0),pintada:v(0),rapado:v(0),barbaP:v(0),ojoAlto:v(1),cejaG:v(1),cejaY:v(0),uLejos:v(99),
  paleta:v(Array.from({length:RANURAS},()=>color(0xffffff))),dibujo:v(new T.Vector4())},u={persona}
 const cuerpo=new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide,name:'Persona'}),rostro=new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide,name:'Rasgos'})
 cuerpo.onBeforeCompile=s=>vistePersona(s,u,suelto);cuerpo.customProgramCacheKey=()=>'persona-'+(suelto?'sim':'')
 rostro.onBeforeCompile=s=>visteRostro(s,u);rostro.customProgramCacheKey=()=>'persona-rostro'
 return {u:persona,cuerpo,rostro}
}
