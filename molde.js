// La forma de cada cara. Un mismo molde deforma la piel esculpida, los rasgos que se
// mueven, la barba y las gafas, así que nada se despega. Las medidas van en los ejes de
// la cabeza. Está escrito dos veces: aquí para la malla y en GLSL para los rasgos.
const {abs,exp,max,min,hypot,sign,sin,cos}=Math
const lim=v=>v<0?0:v>1?1:v,paso=(a,b,v)=>{const t=lim((v-a)/(b-a));return t*t*(3-2*t)}
// ojoX, ojoY, ojoGiro, ojoEsc · nariz ancha, larga, altura, puente · mandíbula, barbilla, moflete, bocaY · orejas, papada, frente, bocaAncho
export const MOLDE=['ojoX','ojoY','ojoGiro','ojoEsc','nariz','narizZ','narizY','puente','mandibula','barbilla','moflete','bocaY','orejas','papada','frente','bocaX']
export const molde=(f={})=>MOLDE.map(k=>f[k]||0)
export const liso=m=>!m||m.every(v=>Math.abs(v)<1e-4)
export function moldea(m,x,y,z,o){
 const s=x<0?-1:1,a=abs(x),delante=paso(.02,.12,z);let X=0,Y=0,Z=0
 // Cada rostro usa solo parte de los rasgos. Evitar el cálculo del
 // relieve donde todos sus coeficientes son cero, también al tomar las
 // dos muestras vecinas para la normal.
 if(delante&&(m[0]||m[1]||m[2]||m[3])){// Ojos: se corren, giran y crecen con su cuenca entera.
  const u=a-.104,v=y+.013,w=delante*(1-paso(.92,1.62,hypot(u/.082,v/.070)))
  if(w>0){const g=m[2],e=1+m[3],c=cos(g)*e,q=sin(g)*e;X+=s*w*paso(0,.05,a)*(m[0]+c*u-q*v-u);Y+=w*(m[1]+q*u+c*v-v);Z-=w*.42*m[0]}
 }
 if(m[4]||m[5]||m[6]){// Nariz: una bola que crece hacia delante y a los lados, y su puente.
  const u=x/.038,v=(y+.054)/.036,q=(z-.258)/.048,w=1-paso(.18,1.62,hypot(u,v,q));X+=x*m[4]*w;Z+=m[5]*w;Y+=m[6]*w
 }
 if(m[7]&&delante)Z+=m[7]*exp(-(x*x)/.00062)*paso(-.070,-.030,y)*(1-paso(.012,.066,y))*delante
 if(m[8]){const w=paso(-.015,-.135,y)*(1-paso(-.225,-.300,y));X+=x*m[8]*w;Z+=z*m[8]*.22*w*delante}
 if(m[9]){const u=x/.092,v=(y+.206)/.066,q=(z-.105)/.090,w=exp(-u*u-v*v-q*q);Y-=m[9]*w;Z+=m[9]*.42*w}
 if(m[10]){const u=(a-.128)/.074,v=(y+.090)/.062,q=(z-.130)/.085,w=exp(-u*u-v*v-q*q)*m[10];X+=s*.74*w;Z+=.58*w;Y-=.16*w}
 if(delante&&(m[11]||m[15])){const w=delante*(1-paso(.55,1.5,hypot(x/.092,(y+.126)/.052)));Y+=m[11]*w;X+=x*m[15]*w}
 if(m[12]){const u=a-.250,v=y+.048,q=z+.012,w=(1-paso(.052,.088,hypot(u*1.5,v,q)))*paso(.238,.264,a)*m[12];X+=s*u*1.4*w+s*.010*w;Y+=v*w;Z+=q*w}
 if(m[13]){const u=(a-.105)/.070,v=(y+.196)/.050,q=(z-.075)/.085,w=exp(-u*u-v*v-q*q)*m[13];X+=s*.50*w;Y-=.72*w;Z+=.24*w}
 if(m[14]&&delante)Z+=m[14]*delante*exp(-(((y-.045)/.034)**2))*(1-paso(.12,.19,a))
 o[0]=x+X;o[1]=y+Y;o[2]=z+Z;return o
}
// La normal, de tres puntos vecinos ya deformados.
const A=[0,0,0],B=[0,0,0],C=[0,0,0]
export function moldeaCon(m,x,y,z,nx,ny,nz,p,n){
 let tx,ty,tz;if(abs(ny)<.8){tx=nz;ty=0;tz=-nx}else{tx=0;ty=-nz;tz=ny}
 let l=hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx,e=.0016
 moldea(m,x,y,z,A);moldea(m,x+tx*e,y+ty*e,z+tz*e,B);moldea(m,x+bx*e,y+by*e,z+bz*e,C)
 const ax=B[0]-A[0],ay=B[1]-A[1],az=B[2]-A[2],cx=C[0]-A[0],cy=C[1]-A[1],cz=C[2]-A[2];let X=ay*cz-az*cy,Y=az*cx-ax*cz,Z=ax*cy-ay*cx
 l=hypot(X,Y,Z)||1;p[0]=A[0];p[1]=A[1];p[2]=A[2];n[0]=X/l;n[1]=Y/l;n[2]=Z/l
}
export const moldeGLSL=`
uniform float molde[16];
vec3 moldea(vec3 c){
 float s=c.x<0.?-1.:1.,a=abs(c.x),delante=smoothstep(.02,.12,c.z);vec3 o=vec3(0.);
 {vec2 e=vec2(a-.104,c.y+.013);float w=delante*(1.-smoothstep(.92,1.62,length(e/vec2(.082,.070)))),k=1.+molde[3],q=sin(molde[2])*k,p=cos(molde[2])*k;
  o.x+=s*w*smoothstep(0.,.05,a)*(molde[0]+p*e.x-q*e.y-e.x);o.y+=w*(molde[1]+q*e.x+p*e.y-e.y);o.z-=w*.42*molde[0];}
 {vec3 n=(c-vec3(0.,-.054,.258))/vec3(.038,.036,.048);float w=1.-smoothstep(.18,1.62,length(n));o+=vec3(c.x*molde[4],molde[6],molde[5])*w;
  o.z+=molde[7]*exp(-(c.x*c.x)/.00062)*smoothstep(-.070,-.030,c.y)*(1.-smoothstep(.012,.066,c.y))*delante;}
 {float w=(1.-smoothstep(-.135,-.015,c.y))*smoothstep(-.300,-.225,c.y);o.x+=c.x*molde[8]*w;o.z+=c.z*molde[8]*.22*w*delante;}
 {vec3 q=(c-vec3(0.,-.206,.105))/vec3(.092,.066,.090);float w=exp(-dot(q,q))*molde[9];o.y-=w;o.z+=.42*w;}
 {vec3 q=(vec3(a,c.yz)-vec3(.128,-.090,.130))/vec3(.074,.062,.085);float w=exp(-dot(q,q))*molde[10];o+=vec3(s*.74,-.16,.58)*w;}
 {float w=delante*(1.-smoothstep(.55,1.5,length(vec2(c.x/.092,(c.y+.126)/.052))));o.y+=molde[11]*w;o.x+=c.x*molde[15]*w;}
 {vec3 q=(vec3(a,c.yz)-vec3(.105,-.196,.075))/vec3(.070,.050,.085);float w=exp(-dot(q,q))*molde[13];o+=vec3(s*.50,-.72,.24)*w;}
 {float q=(c.y-.045)/.034;o.z+=molde[14]*delante*exp(-q*q)*(1.-smoothstep(.12,.19,a));}
 return c+o;
}
vec3 moldeaN(vec3 c,vec3 n){
 vec3 t=normalize(abs(n.y)<.8?vec3(n.z,0.,-n.x):vec3(0.,-n.z,n.y)),b=cross(n,t),p=moldea(c);
 return normalize(cross(moldea(c+t*.0016)-p,moldea(c+b*.0016)-p));
}
`
