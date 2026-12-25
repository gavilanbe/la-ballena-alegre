// Con qué está hecho el bar de la plaza. Una sola pintura para todo: cada pieza dice de qué es (ladrillo, pino,
// mármol, acero, gres…) y la veta, las juntas y los reflejos los pone el sombreador. Así el local entero son
// dos mallas, y de cerca no hay ni una caja lisa.
import * as T from 'three'
import {escalonar} from './detalle.js'
import {BP,vanos,ALTO,taburetes} from './barplaza-planta.js'
const {PI,sin,cos,hypot}=Math
export const LISO=0,LADRILLO=1,PINO=2,MARMOL=3,ACERO=4,GRES=5,PLACA=6,TUBO=7,BOTELLA=8,TEJA=9,RASILLA=10,AZULEJO=11,CALIDA=12,CELOSIA=13,LONA=14,CANA=15,REJILLA=16,LETRERO=17,CRISTAL=18,PERSIANA=19,FICHA=20,HIELO=21,VELADOR=22,BOMBILLA=23,ROTULO=24
// Lo que cambia en el local: cuánto está subida cada persiana, los tubos, la luz de la barra, el día.
export const luces={uAb:{value:new T.Vector3()},uTubos:{value:0},uCalor:{value:0},uDia:{value:1},uNoche:{value:0},uSolB:{value:new T.Vector3(1.05,.98,.86)},uGira:{value:0},uCubas:{value:new T.Vector2(.86,.80)},uLetras:{value:new T.Vector2(0,0)}}
const f=n=>n.toFixed(3),v3=a=>'vec3('+a.map(f).join(',')+')'
const COMUN=`uniform vec3 uAb,uSolB;uniform float uTubos,uCalor,uDia,uNoche,uDentro,uGira;uniform vec2 uLetras;varying vec3 vL,vNl,vWm;varying float vTm;
const vec3 VC=${v3(vanos.map(v=>v[0]))},VM=${v3(vanos.map(v=>v[1]/2))};
float hB(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float nB(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hB(i),hB(i+vec2(1.,0.)),f.x),mix(hB(i+vec2(0.,1.)),hB(i+vec2(1.,1.)),f.x),f.y);}
float fB(vec2 p){return nB(p)*.55+nB(p*2.1+3.7)*.30+nB(p*4.3+9.1)*.15;}
float banda(float x,float m,float b){return smoothstep(-b,b,m-abs(x));}
float raya(float d,float w,float px){return (1.-smoothstep(w-px*.6,w+px*.9,d))*min(1.,w*2.4/(px+w));}
// Los huecos de la fachada: la persiana sube, así que se abre por abajo.
float huecoB(float z,float y,float b){vec3 o=smoothstep(vec3(-b),vec3(b),VM-abs(vec3(z)-VC))*smoothstep(vec3(b),vec3(-b),vec3(y)-${f(ALTO)}*uAb);return max(o.x,max(o.y,o.z));}
float entraB(vec3 p,vec3 n,float v,float w,float ab){if(ab<.004)return 0.;float alto=${f(ALTO)}*ab;vec3 d=vec3(-9.4,clamp(p.y,alto*.3,alto*.75),clamp(p.z,v-w*.8,v+w*.8))-p;float r=dot(d,d);d*=inversesqrt(r+.01);
 return (max(0.,dot(n,d))*.9+.10)*(.35+.65*max(0.,-d.x))*alto*w*.5/(.9+r*.17);}
float tuboB(vec3 p,vec3 n,float z){vec3 d=vec3(-6.3,2.98,z)-p;float r=dot(d,d);d*=inversesqrt(r+.01);return (max(0.,dot(n,d))*.85+.15)*1.6/(1.+r*.33);}
float canaB(vec3 p,vec3 n){if(p.z<-4.96||p.z>3.95||p.x<-1.80&&p.y>2.44)return 0.;vec2 d=vec2(-1.33,2.70)-p.xy;float r=dot(d,d);d*=inversesqrt(r+.004);return (max(0.,dot(n.xy,d))*.8+.2)*.55/(.10+r*1.15);}
float focoB(vec3 p,vec3 n){float h=2.44-p.y;if(h<0.||p.z<-4.96||p.z>4.0||p.x<-4.9||p.x>-2.)return 0.;vec2 q=vec2(p.x+3.52,mod(p.z+4.8,1.6)-.8);float r=length(q)/(.16+h*.55);return (max(0.,n.y)*.8+.2*(1.-abs(n.y)))*smoothstep(1.,.12,r)/(.35+h*.5);}
// Lo que se refleja en el suelo y en el acero: la plaza por los huecos, los tubos, la pared encendida.
// ceraB: 0, un espejo; más, encerado: cuanto más lejos está lo que se mira en él, más se deshace y menos se ve.
float ceraB=0.;
vec3 salaB(vec3 p,vec3 r){
 if(uDentro<.5)return r.y>0.?mix(vec3(.86,.90,.92),vec3(.34,.58,.86),smoothstep(0.,.55,r.y))*uDia:vec3(.62,.54,.42)*uDia*(1.+.5*r.y);
 vec3 t3=max((vec3(-9.35,.12,-6.7)-p)/r,(vec3(-1.1,3.05,6.7)-p)/r);float t=min(t3.x,min(t3.y,t3.z));vec3 h=p+r*t;float b=.03+(.045+ceraB)*t;
 // Pared y techo se funden en la esquina: un suelo fregado no recorta los reflejos.
 float tw=min(t3.x,t3.z),yw=p.y+r.y*tw;vec3 w=vec3(0.),q=p+r*t3.y;float claro=uDia*dot(uAb,vec3(.33)),luz=.13+.28*uTubos+.14*claro,esq=smoothstep(-b,b,t3.z-t3.x);
 if(esq>0.){vec3 g=p+r*t3.x;
  if(r.x<0.){vec3 a=mix(vec3(1.22,1.06,.82),vec3(.42,.52,.34),smoothstep(.55,1.05,g.y));a=mix(a,vec3(.62,.84,1.12),smoothstep(1.7,2.3,g.y+.2*sin(g.z*2.1)));w=mix(vec3(.30,.27,.24)*luz,a*uDia*1.15,huecoB(g.z,g.y,b));}
  else w=mix(vec3(.70,.64,.52)*luz,vec3(.74,.46,.20)*(.10+.22*uTubos+uCalor*(.30+1.25*smoothstep(1.,2.6,g.y))),banda(g.z+.55,4.4,b));w*=esq;}
 if(esq<1.){vec3 g=p+r*t3.z;w+=(1.-esq)*(r.z>0.?mix(vec3(.52,.33,.16)*luz,vec3(.74,.86,.92)*(.12+uDia*.55),banda(g.y-1.95,.68,b)*smoothstep(-2.+b,-2.-b,g.x)):vec3(.72,.68,.58)*luz);}
 if(r.y<0.)return mix(vec3(.07,.075,.07),w,smoothstep(.12-b,.12+b,yw));
 vec3 c;if(q.x>-4.5)c=vec3(.80,.72,.58)*(.18+.4*uTubos+.3*uCalor);else{float z=min(min(abs(q.z+3.),abs(q.z-.3)),abs(q.z-3.7));c=vec3(.74,.76,.76)*(.16+.40*uTubos+.26*claro)+vec3(1.5,1.85,2.05)*uTubos*banda(q.x+6.3,.30,b)*banda(z,.62,b);}
 return mix(c,w,smoothstep(3.05+b*3.,3.05-b*3.,yw))/(1.+ceraB*t*t*.16);}
// La propia barra también se mira en el suelo, y se deshace por los bordes como todo lo demás.
vec3 entornoB(vec3 p,vec3 r){
 r+=vec3(1e-4);if(uDentro<.5||r.x<0.||p.x>-3.8)return salaB(p,r);
 float k=(-3.75-p.x)/r.x,e=.02+(.045+ceraB)*k;vec3 q=p+r*k;float en=q.y<.12?0.:smoothstep(1.13+e,1.11-e,q.y)*banda(q.z+.57,4.37,e*1.8);if(en<.01)return salaB(p,r);
 vec3 b=mix(vec3(.52,.34,.29),vec3(.80,.52,.25),smoothstep(.62-e,.62+e,q.y));b=mix(b,vec3(.95,.98,1.),smoothstep(.95-e,.96+e,q.y));b=mix(vec3(.22,.24,.26),b,smoothstep(.22,.27+e,q.y))*(.10+.20*uTubos+.34*uDia*dot(uAb,vec3(.33)))/(1.+ceraB*k*k*.16);
 return en>.99?b:mix(salaB(p,r),b,en);}
// El terrazo encerado: el reflejo se estira hacia quien mira (varias miradas, unas más tumbadas que otras).
// moja: donde está recién fregado no hay cera que valga, es agua: casi un espejo.
vec3 enceradoB(vec3 p,vec3 r,float moja){
 if(uDentro<.5)return salaB(p,r);ceraB=.10-.085*moja;vec3 s=vec3(0.);
 for(int i=0;i<5;i++){float k=float(i)-1.6;s+=entornoB(p,normalize(vec3(r.x,max(.015,r.y)*exp2(k*.62*(1.-.72*moja)),r.z)))*exp(-k*k*.38);}
 ceraB=0.;s*=.36;return mix(s,vec3(dot(s,vec3(.34,.52,.14))),.18+.40*moja);}
`
const PIEL=`
 {vec3 p=vL,n=normalize(vNl)*(gl_FrontFacing?1.:-1.);float px=length(fwidth(p));int m=int(vTm+.5);
 vec3 V=cameraPosition-vWm;V=normalize(vec3(V.x*.99595-V.z*.08988,V.y,V.z*.99595+V.x*.08988));
 vec3 po=PIEZA,no=GIRADA;vec2 q=abs(no.y)>.72?po.xz:abs(no.x)>abs(no.z)?vec2(po.z,po.y):vec2(po.x,po.y);float ver=1.-smoothstep(.004,.03,px),refl=0.;vec3 c=diffuseColor.rgb,eco=vec3(0.),propio=vec3(0.);
 if(m==0)c*=1.+.05*ver*(nB(q*31.)-.5)+.07*(nB(q*2.3)-.5);
 else if(m==1){float fila=floor(q.y/.064),x=q.x/.252+.5*mod(fila,2.),id=hB(vec2(floor(x),fila+7.)),id2=hB(vec2(floor(x)+31.,fila));
  float dx=min(fract(x),1.-fract(x))*.252,dy=min(fract(q.y/.064),1.-fract(q.y/.064))*.064,j=max(raya(dx,.0045,px),raya(dy,.0045,px));
  c*=mix(vec3(.74,.70,.70),vec3(1.24,1.14,1.02),id);c=mix(c,c*vec3(.55,.50,.52),step(.86,id2)*.8);c*=1.+.16*ver*(nB(q*90.)-.5);c=mix(c,vec3(.50,.43,.36),j*.85);}
 else if(m==2){vec2 w=abs(n.y)>.72?p.zx:q;float t=w.x/.094,b=floor(t),x=fract(t),a=hB(vec2(b,3.)),d=min(x,1.-x)*.094;vec2 celda=vec2(b,floor(w.y/.62+a*9.));float k=hB(celda+5.);
  vec2 o=vec2((x-.5+(k-.5)*.5)*.094,(fract(w.y/.62+a*9.)-.5+(hB(celda)-.5)*.6)*.62);float rn=length(o*vec2(1.,.55)),hay=step(.56,k);
  float veta=.5+.5*sin((x*.094)*330.+a*40.+3.2*nB(vec2(w.x*9.+a*7.,w.y*1.5))+hay*7.*exp(-rn*42.));
  c*=mix(vec3(.86,.80,.70),vec3(1.12,1.10,1.06),a);c*=1.-.20*ver*veta*veta;c*=1.+.10*(nB(vec2(w.x*70.,w.y*3.))-.5);
  c=mix(c,vec3(.30,.13,.045),hay*smoothstep(.0125,.006,rn)*.86);c*=1.-hay*.25*smoothstep(.028,.012,rn);c*=1.-.60*raya(d,.0028,px);refl=.05;}
 else if(m==3){float g=fB(q*5.3+fB(q*2.1)*2.2),h=fB(q*17.+3.);c=mix(c*vec3(.70,.60,.55),c*vec3(1.22,1.18,1.12),g);c=mix(c,c*vec3(.62,.50,.47),smoothstep(.56,.72,h)*.7);c*=1.-.55*raya(min(fract(q.x/.92),1.-fract(q.x/.92))*.92,.004,px);refl=.10;}
 else if(m==4){vec3 nn=normalize(n+.009*ver*vec3(nB(vec2(q.y*420.,q.x*3.))-.5,nB(vec2(q.x*5.,q.y*380.))-.5,nB(vec2(q.y*400.,q.x*4.)+9.)-.5));eco=entornoB(p,reflect(-V,nn));eco=mix(eco,vec3(dot(eco,vec3(.35,.5,.15)))*vec3(.90,1.,1.04),.62)*(.66+.12*nB(q*vec2(3.,60.)));eco/=1.+.75*max(0.,max(eco.r,eco.b)-.50);c*=.40;refl=-1.;}
 else if(m==5){vec2 b=q/.40,i=floor(b);vec2 d=min(fract(b),1.-fract(b))*.40;float id=hB(i);c*=.86+.26*id;
  vec2 g=q*46.;float s=hB(floor(g)+i*3.),y=length(fract(g)-.5-.3*(vec2(hB(floor(g)+2.),s)-.5));c=mix(c,mix(vec3(.62,.60,.50),vec3(.16,.19,.17),step(.90,s)),ver*step(.78,s)*smoothstep(.36,.20,y)*.65);
  c*=1.-.45*raya(min(d.x,d.y),.003,px);vec3 nn=normalize(n+.0075*vec3(nB(q*3.1)-.5+.5*(hB(i)-.5),0.,nB(q*3.1+4.)-.5+.5*(hB(i+9.)-.5)));float F=.10+.95*pow(1.-max(0.,dot(V,nn)),2.4);
  // La cera no es pareja: más gastada donde se pisa, nada en las juntas, y cada china brilla a su aire.
  F*=(.66+.68*fB(q*.83+3.))*(1.-.7*raya(min(d.x,d.y),.003,px))*(1.+.30*ver*(s-.5));
  // Lo fregado hace un momento, delante del cartel: pasadas de fregona que se van secando por los bordes.
  float moja=0.;vec2 fr=q-vec2(-5.98,-2.42);if(dot(fr,fr)<3.4){float a=.35*sin(fr.y*3.1+1.),pasa=.5+.5*sin((fr.y+.22*fr.x+a*.3)*17.);float h=length(fr*vec2(.92,1.12))+.34*(fB(q*2.3+5.)-.5)+.17*(1.-pasa)*smoothstep(.45,1.1,length(fr));moja=smoothstep(1.03,.90,h);
   // Y las gotas que han saltado del cubo, alrededor.
   vec2 go=q/.19,gi=floor(go);float gr=hB(gi+4.);moja=max(moja,step(.66,gr)*smoothstep(.026*gr,.026*gr-.006,length((fract(go)-.5-.8*(vec2(hB(gi),hB(gi+9.))-.5))*.19)*(1.+.5*nB(q*60.)))*smoothstep(1.55,1.05,length(fr)));
   c*=1.-.50*moja;F=mix(F,.05+.95*pow(1.-max(0.,dot(V,nn)),3.1),moja);}
  eco=enceradoB(p,reflect(-V,mix(nn,normalize(n+.004*vec3(nB(q*9.)-.5,0.,nB(q*9.+3.)-.5)),moja)),moja)*F;refl=-1.;}
 else if(m==6){vec2 b=q/.60;vec2 d=min(fract(b),1.-fract(b))*.60;c*=.97+.05*hB(floor(b));c*=1.-.30*raya(min(d.x,d.y),.008,px);c*=1.-.16*ver*step(.70,nB(q*160.));}
 else if(m==7){vec2 g=abs(fract(q*vec2(9.,9.))-.5);propio=c*uTubos*(1.12+.35*smoothstep(.5,.2,max(g.x,g.y)*1.05));c*=.5;}
 else if(m==8){float g=canaB(p,vec3(1.,.6,0.)),fr=pow(1.-abs(dot(V,n)),2.);propio=c*c*uCalor*(.12+.75*min(2.2,g))*(1.-.75*fr);eco=entornoB(p,reflect(-V,n))*(.05+.50*fr)+vec3(.55,.52,.46)*uCalor*smoothstep(.955,.985,dot(n,vec3(-.80,.10,.592)));c*=.40;refl=-1.;}
 else if(m==9){vec2 w=p.xz;float col=floor(w.y/.1175),des=.2*hB(vec2(floor(w.y/.235),1.)),l=abs(w.x)/.36+des,d=fract(l)*.36,id=hB(vec2(col,floor(l)));c*=mix(vec3(.72,.66,.62),vec3(1.22,1.16,1.05),id);c=mix(c,vec3(.80,.62,.40),step(.82,hB(vec2(id*91.,col)))*.5);
  c*=1.-.42*raya(d,.012,px)-.18*smoothstep(.10,0.,d);c*=.70+.42*smoothstep(-.9,.9,cos(w.y*26.737));c=mix(c,vec3(.50,.50,.36),smoothstep(.60,.80,fB(w*1.7))*.35);}
 else if(m==10){vec2 b=vec2(q.x/.145,q.y/.29);b.y+=.5*mod(floor(b.x),2.);vec2 d=min(fract(b),1.-fract(b))*vec2(.145,.29);c*=mix(vec3(.80,.78,.76),vec3(1.18,1.12,1.05),hB(floor(b)));c*=1.+.12*(nB(q*2.)-.5)+.10*ver*(nB(q*60.)-.5);c=mix(c,vec3(.66,.58,.47),raya(min(d.x,d.y),.005,px)*.8);}
 else if(m==11){vec2 b=q/.15,d=min(fract(b),1.-fract(b))*.15;c*=.95+.08*hB(floor(b));c*=1.-.26*raya(min(d.x,d.y),.0022,px);refl=.14;}
 else if(m==12){propio=c*uCalor*1.25;c*=.4;}
 else if(m==13){float x=p.z/.118,y=p.y/.155+.5*mod(floor(x),2.),cx=abs(fract(x)-.5),cy=abs(fract(y)-.5);float hueco=smoothstep(.02,-.02,cx*1.25+cy*.62-.27);
  if(ver>.10&&hueco>.5)discard;c*=1.-.62*hueco*step(ver,.10);c*=.80+.20*smoothstep(.0,.16,abs(cx*1.25+cy*.62-.27))-.22*raya(abs(cx-.5)*.118,.004,px);c*=1.-.20*smoothstep(.35,.0,p.y)*nB(q*8.);}
 else if(m==14){float s=fract(p.z/.56);float r1=step(.5,s);c=mix(vec3(.93,.88,.76),vec3(.34,.21,.14),r1);c=mix(c,vec3(.80,.62,.36),raya(min(min(abs(s-.44),abs(s-.06)),1.)*.56,.010,px)*.8);c*=.94+.08*nB(q*70.)*ver;if(n.y<0.){propio=c*uDia*vec3(.30,.26,.19);c*=.86;}}
 else if(m==15){float s=q.y/.026,id=hB(vec2(floor(s),2.)),nudo=step(.965,fract(q.x*1.9+id*7.));float hueco=step(.80,fract(s))*step(.35,hB(vec2(floor(s),floor(q.x*3.))));if(ver>.2&&hueco>.5)discard;c*=mix(.66,1.18,id)*(1.-.35*nudo)*(.70+.5*sin(fract(s)*3.14));}
 else if(m==16){vec2 b=fract(q/.05);c*=1.-.62*max(step(.72,b.x),step(.72,b.y));}
 else if(m==17){propio=c*uTubos*(.38+.73*uNoche);}
 // Las bombillas del letrero se encienden en fila, y la chapa roja se enciende con ellas.
 else if(m==23){float k=fract((p.z*.62+p.y*.38)*.62-uLetras.y);propio=c*uLetras.x*(.62+1.25*smoothstep(0.,.10,k)*smoothstep(.62,.20,k));c*=.55;}
 else if(m==24){propio=c*uLetras.x*(.52+.50*uNoche)*(abs(n.x)>.5?1.:.45);}
 else if(m==19){vec3 dz=abs(vec3(p.z)-VC);float i=dz.x<dz.y?(dz.x<dz.z?0.:2.):(dz.y<dz.z?1.:2.),ab=i<.5?uAb.x:i<1.5?uAb.y:uAb.z,vc=i<.5?VC.x:i<1.5?VC.y:VC.z,y=p.y-${f(ALTO)}*ab,x=p.z-vc;
  c*=.90+.12*nB(vec2(x*2.,y*3.))+.05*ver*nB(vec2(x*160.,y*9.));c=mix(c,c*vec3(.80,.66,.52),smoothstep(.55,.12,y)*(.35+.65*nB(vec2(x*5.+i*9.,y*2.))));c*=1.-.28*smoothstep(.62,.9,nB(vec2(x*7.,y*.8+i)));
  if(p.x<-9.2){float r=length(vec2(x,y-1.52)),mella=smoothstep(.30,.52,nB(vec2(x*19.,y*23.)));float d=mix(.0,1.,smoothstep(.80,.79,r))*mella;vec3 l=mix(vec3(.93,.42,.10),vec3(.96,.92,.82),smoothstep(.012,-.012,abs(y-1.52-.13*sin(x*7.+1.2))-.075));l=mix(l,vec3(.96,.92,.82),smoothstep(.012,-.012,abs(r-.70)-.028));c=mix(c,l*.95,d*.80);eco=entornoB(p,reflect(-V,n))*.16;}
  // Por dentro manda la oscuridad del local; por fuera, el sol.
  else c*=.10+.34*uTubos+.30*uDia*dot(uAb,vec3(.33));refl=-1.;}
 else if(m==20){vec2 v=floor(diffuseColor.rg*6.+.5);c=vec3(.95,.93,.85);if(no.y>.7){vec2 w=vec2(po.x,abs(po.z)-.0125);float k=po.z<0.?v.x:v.y,o=0.;vec2 z=w/.0066;
   #define PINTA(a,b) o=max(o,smoothstep(.40,.26,length(z-vec2(a,b))));
   if(k==1.||k==3.||k==5.){PINTA(0.,0.)}if(k>1.5){PINTA(-1.,-1.)PINTA(1.,1.)}if(k>3.5){PINTA(1.,-1.)PINTA(-1.,1.)}if(k>5.5){PINTA(-1.,0.)PINTA(1.,0.)}
   o=max(o,smoothstep(.0009,.0004,abs(po.z))*step(abs(po.x),.0105));c=mix(c,vec3(.07,.07,.08),o);}else if(no.y<-.5)c=vec3(.10,.10,.12);eco=vec3(.5)*pow(1.-abs(dot(V,n)),3.);refl=-1.;}
 else if(m==21){float a=atan(po.y-.09,po.z)+po.x*21.-uGira;float g=fB(q*vec2(27.,32.)+vec2(uGira*.35,0.));vec2 e=mat2(.80,.60,-.60,.80)*(q*215.+vec2(uGira*2.1,0.)),ec=floor(e);float eh=hB(ec),es=.10+.30*eh*eh;float s=step(.40,hB(ec+7.3))*smoothstep(es,es*.3,length((fract(e)-.5-.62*(vec2(hB(ec+3.1),hB(ec+5.7))-.5))*vec2(1.,.7+.6*eh)))*(.35+.65*hB(ec+1.7));
  c*=.72+.46*g+.22*smoothstep(.2,1.,sin(a));c=mix(c,vec3(1.),s*.72*ver+.16*g);propio=c*(.10+.16*uTubos+.10*uCalor);}
 // El mármol blanco de los veladores: vetas finas y grises, y los cercos de mil cafés.
 else if(m==22){float a=fB(q*3.1+4.),b=fB(q*7.3+1.),v1=abs(sin((q.x*.8+q.y*1.3)*8.+a*6.5)),v2=abs(sin((q.x*1.4-q.y*.6)*15.+b*7.));c*=.95+.07*b;c=mix(c,c*vec3(.55,.58,.63),pow(1.-v1,11.)*.62*smoothstep(.22,.66,a));c=mix(c,c*vec3(.66,.68,.72),pow(1.-v2,17.)*.42*smoothstep(.3,.7,b));
  vec2 w=q/.29,i=floor(w);float r=length((fract(w)-.5-.3*(vec2(hB(i),hB(i+3.))-.5))*.29);c*=1.-.13*ver*raya(abs(r-.031),.0014,px)*step(.55,hB(i+8.))*smoothstep(.25,.6,nB(q*40.));refl=.11;}
 else if(m==18){eco=entornoB(p,reflect(-V,n))*(.10+.75*pow(1.-abs(dot(V,n)),3.));refl=-1.;}
 if(uDentro>.5){
  float ao=mix(1.,.62,exp(-max(0.,p.y-.12)*4.2)*(1.-abs(n.y)));
  if(n.y>.7&&p.y<.2){ao*=1.-.62*exp(-3.*max(0.,-3.78-p.x)*step(-4.95,p.z)*step(p.z,3.85)-9.*step(p.x,-3.8)*step(3.85,p.z));ao*=1.-.30*exp(-2.6*(p.z+6.7))-.22*exp(-3.*(6.7-p.z));
   float dv=min(min(abs(fract((p.z+3.95)/.8)-.5)*.8+step(.05,p.z)*9.,abs(p.z-1.15)),abs(p.z-2.75));ao*=1.-.42*exp(-14.*(dv*dv+(p.x+4.14)*(p.x+4.14)));ao*=1.-.42*exp(-3.2*dot(p.xz-vec2(-6.75,4.9),p.xz-vec2(-6.75,4.9)))-.36*exp(-3.4*dot(p.xz-vec2(-6.9,-4.95),p.xz-vec2(-6.9,-4.95)))-.38*exp(-3.*dot(p.xz-vec2(-6.95,-.10),p.xz-vec2(-6.95,-.10)))-.30*exp(-9.*dot(p.xz-vec2(-7.95,.12),p.xz-vec2(-7.95,.12)))-.40*exp(-22.*dot(p.xz-vec2(-5.62,-2.02),p.xz-vec2(-5.62,-2.02)));}
  if(p.x>-3.1&&p.x<-1.&&p.y<.9&&p.z<3.8)ao*=.55;
  float dia=entraB(p,n,VC.x,VM.x,uAb.x)+entraB(p,n,VC.y,VM.y,uAb.y)+entraB(p,n,VC.z,VM.z,uAb.z);
  float ventana=max(0.,dot(n,normalize(vec3(-5.,1.9,6.7)-p)))*uDia*.9/(1.+.16*dot(vec3(-5.,1.9,6.7)-p,vec3(-5.,1.9,6.7)-p));
  float tubo=tuboB(p,n,-3.)+tuboB(p,n,.3)+tuboB(p,n,3.7);if(p.y>2.96||p.x>-4.45&&p.y>2.44)tubo*=.45;
  vec3 calor=vec3(1.,.76,.44)*(canaB(p,n)*.62+focoB(p,n)*.70)*uCalor;
  float claro=uDia*dot(uAb,vec3(.33));
  // Lo que rebota: el techo blanco vive de la luz que le devuelve el suelo de la plaza.
  vec3 cielo=(vec3(.20,.21,.23)*(.22+.78*min(1.,uTubos+dot(uAb,vec3(.42))))+vec3(.20,.18,.15)*claro)*ao+vec3(.36,.33,.29)*max(0.,-n.y)*claro+uSolB*(dia+ventana)*mix(.6,1.,ao);
  vec3 arte=(vec3(.86,.95,1.)*(tubo*.30+.21*max(0.,-n.y))*uTubos+vec3(1.,.80,.52)*.10*max(0.,-n.y)*step(-4.5,p.x)*uCalor+calor)*ao;
  totalEmissiveRadiance+=c*arte*mix(.72,1.,uNoche)+propio+eco*(refl<0.?1.:0.)*mix(.7,1.,ao);
  if(refl>0.){float F=refl+.5*refl*pow(1.-max(0.,dot(V,n)),2.);totalEmissiveRadiance+=entornoB(p,reflect(-V,n))*F*ao;}
  totalEmissiveRadiance+=c*vec3(.15,.16,.17)*max(0.,-n.y)*claro*ao;c*=cielo;
 }else{if(p.y<.6&&abs(n.y)<.5&&m!=13)c*=.80+.20*smoothstep(.10,.55,p.y);totalEmissiveRadiance+=propio+eco*(refl<0.?.75:0.);}
 diffuseColor.rgb=c;}
`
const base=new Map()
// `dentro`: con la luz del local. `map`: los carteles, que además llevan dibujo.
export function materia({dentro=false,map=null,suelto=false}={}){
 const k=(dentro?1:0)+(suelto?2:0)+(map?map.id*4+4:0);if(base.has(k))return base.get(k)
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map,alphaTest:map?.5:0});m.name='Bar de la plaza';m.customProgramCacheKey=()=>'barplaza'+(suelto?'S':'')+(DEBUG&&window.__verBar||'')
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,luces,{uDentro:{value:dentro?1:0}})
  // Lo suelto (un taburete, un vaso, una ficha) lleva su veta consigo y toma la luz del rincón donde esté.
  s.vertexShader='attribute float tipo;uniform vec2 uCubas;uniform float uGira;varying vec3 vL,vNl,vWm,vO,vNo;varying float vTm;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vL=position;vNl=normal;
   #ifdef USE_INSTANCING
    vL=(instanceMatrix*vec4(position,1.)).xyz;vNl=mat3(instanceMatrix)*normal;
   #endif
   vTm=tipo;vWm=(modelMatrix*vec4(vL,1.)).xyz;
   ${suelto?`vO=position;vNo=normal;{vec3 d=vWm-vec3(${f(BP.x)},0.,${f(BP.z)}),e=mat3(modelMatrix)*vNl;float co=${Math.cos(BP.a).toFixed(5)},se=${Math.sin(BP.a).toFixed(5)};
    vL=vec3(d.x*co+d.z*se,vWm.y,d.z*co-d.x*se);vNl=vec3(e.x*co+e.z*se,e.y,e.z*co-e.x*se);}
    if(tipo>20.5&&tipo<21.5&&position.y>.1){float n=position.z<0.?uCubas.x:uCubas.y;transformed.y=mix(.012,position.y,n)+.010*sin(position.x*46.-uGira)*sin(position.z*39.+uGira*.7);}`:''}`)
  s.fragmentShader='varying vec3 vO,vNo;\n#define PIEZA '+(suelto?'vO':'p')+'\n#define GIRADA '+(suelto?'normalize(vNo)':'n')+'\n'+COMUN+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+PIEL)}
 base.set(k,m);return m
}
// Las aristas matadas son lo que hace que una caja parezca un mueble: 44 triángulos con su bisel.
function bisel(w,h,d,r){
 const P=[],N=[],a=w/2,b=h/2,c=d/2,V=(i,sx,sy,sz)=>[sx*(a-(i===0?0:r)),sy*(b-(i===1?0:r)),sz*(c-(i===2?0:r))]
 const tri=(p,q,s)=>{const u=q.map((x,i)=>x-p[i]),v=s.map((x,i)=>x-p[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=hypot(...n)||1;n=n.map(x=>x/l);if(n[0]*p[0]+n[1]*p[1]+n[2]*p[2]<0){n=n.map(x=>-x);[q,s]=[s,q]}P.push(...p,...q,...s);N.push(...n,...n,...n)}
 const cara=(p,q,s,t)=>{tri(p,q,s);tri(p,s,t)}
 for(const s of [-1,1]){cara(V(0,s,-1,-1),V(0,s,1,-1),V(0,s,1,1),V(0,s,-1,1));cara(V(1,-1,s,-1),V(1,1,s,-1),V(1,1,s,1),V(1,-1,s,1));cara(V(2,-1,-1,s),V(2,1,-1,s),V(2,1,1,s),V(2,-1,1,s))
  for(const t of [-1,1]){cara(V(0,s,t,-1),V(0,s,t,1),V(1,s,t,1),V(1,s,t,-1));cara(V(0,s,-1,t),V(0,s,1,t),V(2,s,1,t),V(2,s,-1,t));cara(V(1,-1,s,t),V(1,1,s,t),V(2,1,s,t),V(2,-1,s,t));for(const u of [-1,1])tri(V(0,s,t,u),V(1,s,t,u),V(2,s,t,u))}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g
}
const cubo=new T.BoxGeometry(),cils=new Map(),bolas=new Map()
const cilindro=(k,n,tapas)=>{const c=k.toFixed(3)+'_'+n+tapas;if(!cils.has(c))cils.set(c,new T.CylinderGeometry(k,1,1,n,1,!tapas));return cils.get(c)}
const esfera=(n,m)=>{const c=n*100+m;if(!bolas.has(c))bolas.set(c,new T.SphereGeometry(1,n,m));return bolas.get(c)}
// El taller: junta piezas. `de(ACERO)` cambia de qué son las siguientes.
export function obra(){
 let P=[],N=[],C=[],M=[],I=[],UV=new Map(),ini=[],tipo=0
 const col=new T.Color(),q=new T.Quaternion(),m=new T.Matrix4(),e=new T.Euler(),a=new T.Vector3(),n=new T.Vector3(),s=new T.Vector3(),b=new T.Vector3(),arriba=new T.Vector3(0,1,0)
 const pila=[]
 const marco=new T.Matrix4(),nm=new T.Matrix3()
 function meter(g,color,mat){
  mat=mat.premultiply(marco);nm.getNormalMatrix(mat);col.set(color);const {position:p,normal:t}=g.attributes,j=P.length/3;ini.push(I.length)
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(mat);n.fromBufferAttribute(t,i).applyMatrix3(nm).normalize();P.push(a.x,a.y,a.z);N.push(n.x,n.y,n.z);C.push(col.r,col.g,col.b);M.push(tipo)}
  if(g.index)for(const k of g.index.array)I.push(k+j);else for(let i=0;i<p.count;i++)I.push(j+i)
 }
 const o={
  de(t){tipo=t;return o},
  // Lo que se haga dentro de `en` va en otro sitio y girado: una mesa, una silla, una botella tumbada.
  // `marco` y `con`: el sitio donde se está, para repetirlo luego en otra malla (el vidrio de un vaso que ya lleva algo).
  get marco(){return marco.clone()},con(mat,f){pila.push(marco.clone());marco.copy(mat);f();marco.copy(pila.pop());return o},
  en(x,y,z,giro,f,tumba=0,ladea=0,k=1){pila.push(marco.clone());marco.multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(tumba,giro,ladea,'YXZ')),new T.Vector3(k,k,k)));f();marco.copy(pila.pop());return o},
  poner(g,color,x=0,y=0,z=0,w=1,h=1,d=1,ry=0,rx=0,rz=0){meter(g,color,m.compose(a.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(w,h,d)));return o},
  caja(color,x,y,z,w,h,d,r=0,ry=0,rx=0,rz=0){return r>0?o.poner(bisel(w,h,d,Math.min(r,w*.45,h*.45,d*.45)),color,x,y,z,1,1,1,ry,rx,rz):o.poner(cubo,color,x,y,z,w,h,d,ry,rx,rz)},
  // Cilindro de r0 (abajo) a r1 (arriba), con y en su base.
  cil(color,x,y,z,r0,r1,h,n=14,tapas=true){if(r0<1e-4)return o.poner(new T.CylinderGeometry(r1,0,h,n,1,!tapas),color,x,y+h/2,z);return o.poner(cilindro(r1/r0,n,tapas),color,x,y+h/2,z,r0,h,r0)},
  bola(color,x,y,z,rx,ry=rx,rz=rx,n=10,mm=7){return o.poner(esfera(n,mm),color,x,y,z,rx,ry,rz)},
  tubo(color,A,B,r=.012,n=7){a.fromArray(A);b.fromArray(B);const l=a.distanceTo(b);if(l<1e-5)return o;const d=b.clone().sub(a).normalize();q.setFromUnitVectors(arriba,d);meter(cilindro(1,n,false),color,m.compose(a.add(b).multiplyScalar(.5),q,s.set(r,l,r)));return o},
  curva(color,r,pts,pasos=pts.length*3,n=6,cierra=false){return o.poner(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),cierra),pasos,r,n,cierra),color)},
  aro(color,x,y,z,R,r,n=22,k=6,rx=PI/2){return o.poner(new T.TorusGeometry(R,r,k,n),color,x,y,z,1,1,1,0,rx)},
  torno(color,x,y,z,perfil,n=12,k=1){return o.poner(new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),n),color,x,y,z,k,k,k)},
  cara(color,A,B,Cc,D){const u=new T.Vector3().fromArray(B).sub(a.fromArray(A)),w=new T.Vector3().fromArray(D||Cc).sub(a);u.cross(w).normalize();const g=new T.BufferGeometry(),L=D?[A,B,Cc,D]:[A,B,Cc];g.setAttribute('position',new T.Float32BufferAttribute(L.flat(),3));g.setAttribute('normal',new T.Float32BufferAttribute(L.flatMap(()=>[u.x,u.y,u.z]),3));g.setIndex(D?[0,1,2,0,2,3]:[0,1,2]);return o.poner(g,color)},
  // Un perfil [salida,altura] que recorre una línea en planta y dobla en las esquinas: cantos, zócalos, canalones.
  moldura(color,linea,perfil,cierra=false){
   const L=linea.length,dir=i=>{const p=linea[i],t=linea[(i+1)%L],l=hypot(t[0]-p[0],t[1]-p[1])||1;return [(t[0]-p[0])/l,(t[1]-p[1])/l]},pt=(i,[s,y])=>{const d0=dir(cierra?(i+L-1)%L:Math.max(0,i-1)),d1=dir(cierra?i:Math.min(L-2,i));let nx=d0[1]+d1[1],nz=-d0[0]-d1[0];const l=hypot(nx,nz)||1;nx/=l;nz/=l;const k=s/Math.max(.3,nx*d1[1]-nz*d1[0]);return [linea[i][0]+nx*k,y,linea[i][1]+nz*k]}
   for(let i=0;i<(cierra?L:L-1);i++)for(let j=0;j<perfil.length-1;j++){const k=(i+1)%L;o.cara(color,pt(i,perfil[j]),pt(k,perfil[j]),pt(k,perfil[j+1]),pt(i,perfil[j+1]))}
   return o},
  // Una chapa con dibujo: `uv` es el rectángulo del atlas.
  lamina(x,y,z,w,h,ry,[u0,v0,u1,v1],rx=0,rz=0){const j=P.length/3;o.poner(new T.PlaneGeometry(1,1),'#ffffff',x,y,z,w,h,1,ry,rx,rz);[[u0,v1],[u1,v1],[u0,v0],[u1,v0]].forEach((p,i)=>UV.set(j+i,p));return o},
  get piezas(){return ini.length},get triangulos(){return I.length/3},
  unir(nombre,material,{sombra=false,recibe=true,niveles=true}={}){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('tipo',new T.Float32BufferAttribute(M,1))
   if(material.map){const t=new Float32Array(P.length/3*2),{width:W,height:H}=material.map.image;for(let i=0;i<t.length;i+=2){t[i]=1.5/W;t[i+1]=1-1.5/H}for(const [i,p] of UV){t[i*2]=p[0];t[i*2+1]=p[1]}g.setAttribute('uv',new T.BufferAttribute(t,2))}
   g.setIndex(I);if(niveles)escalonar(g,ini)
   const r=new T.Mesh(g,material);r.name=nombre;r.castShadow=sombra;r.receiveShadow=recibe;P=[];N=[];C=[];M=[];I=[];UV=new Map();ini=[];tipo=0;return r}
 }
 return o
}
// Un pliego de carteles: se pide sitio, se pinta y devuelve su rectángulo.
export function pliego(W=2048,H=1024){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),baldas=[];let y=3
 g.fillStyle='#fff';g.fillRect(0,0,4,4)   // lo que no lleva dibujo apunta a esta esquina blanca
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 // Por baldas: cada dibujo va a la más ajustada en la que quepa, y si no, abre otra.
 return {cv,g,tex,dibuja(w,h,pinta){
  let b=null;for(const q of baldas)if(h<=q.alto&&h>q.alto*.55&&q.x+w+4<=W&&(!b||q.alto<b.alto))b=q
  if(!b){if(y+h+4>H)for(const q of baldas)if(h<=q.alto&&q.x+w+4<=W)b=q;if(!b){if(y+h+4>H)throw Error('No caben más carteles en el bar');baldas.push(b={x:baldas.length?3:9,y,alto:h});y+=h+5}}
  const x=b.x,v=b.y;b.x+=w+5;g.save();g.beginPath();g.rect(x,v,w,h);g.clip();g.translate(x,v);pinta(g,w,h);g.restore();return [(x+1)/W,1-(v+h-1)/H,(x+w-1)/W,1-(v+1)/H]}}
}
