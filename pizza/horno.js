// El fuego del horno: llamas al fondo, brasa que respira y el resplandor que se sale por la boca. Un solo dibujo.
import * as T from 'three'
import {BOCA,LUZ} from './taller.js'
const {sin,PI}=Math
const [bx]=BOCA
export function crearHorno(){
 const P=[],U=[],K=[],I=[],q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3()
 // clase: 0 llama, 1 brasa, 2 resplandor, 3 chispas que suben
 const hoja=(x,y,z,w,h,clase,sem,rx=0,ry=0,pie=0)=>{q.setFromEuler(e.set(rx,ry,0,'YXZ'));const j=P.length/3;for(const [a,b] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]){v.set(a*w,(b-pie)*h,0).applyQuaternion(q);P.push(x+v.x,y+v.y,z+v.z);U.push(a+.5,b);K.push(clase,sem)}I.push(j,j+1,j+2,j,j+2,j+3)}
 for(const [dx,dz,w,h,s,r] of [[-.17,-.64,.34,.33,0,0],[-.21,-.56,.24,.25,3.1,.7],[-.10,-.60,.22,.21,5.7,-.6],[-.15,-.50,.18,.15,8.3,.2]])hoja(bx+dx,1.205,BOCA[2]+dz,w,h,0,s,0,r)
 hoja(bx-.16,1.222,BOCA[2]-.58,.40,.34,1,1.7,-PI/2,0,.5);hoja(bx-.05,1.196,BOCA[2]-.38,.26,.16,1,4.2,-PI/2,.3,.5)
 hoja(bx,1.40,BOCA[2]+.115,1.10,.90,2,0,0,0,.5);hoja(bx-.12,1.22,BOCA[2]-.45,.34,.40,3,2.2)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('aClase',new T.Float32BufferAttribute(K,2));g.setIndex(I)
 const u={uT:{value:0},uFuego:LUZ.uFuego},m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'attribute vec2 aClase;varying vec2 vU,vK;void main(){vU=uv;vK=aClase;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uT,uFuego;varying vec2 vU,vK;float hF(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.);}
float nF(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hF(i),hF(i+vec2(1.,0.)),f.x),mix(hF(i+vec2(0.,1.)),hF(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 c=vec3(0.);float a=0.;vec2 u=vU;
 if(vK.x<.5){float t=uT*1.35+vK.y,n=nF(vec2(u.x*4.2+vK.y,u.y*3.1-t*1.7))*.62+nF(vec2(u.x*9.+vK.y*2.,u.y*6.4-t*3.1))*.38,w=(u.x-.5+(n-.5)*.34*u.y)*2.,f=1.-abs(w)*(1.05+1.5*u.y)-u.y*(.72-.25*uFuego)+(n-.5)*.75;f*=smoothstep(0.,.10,u.y+.05);a=smoothstep(.02,.42,f);c=mix(vec3(1.,.13,.012),vec3(1.,.52,.08),smoothstep(.10,.55,f));c=mix(c,vec3(1.,.90,.50),smoothstep(.50,.95,f));c*=1.25*uFuego;}
 else if(vK.x<1.5){vec2 p=(u-.5)*2.;float r=length(p),n=nF(u*9.+vK.y),b=nF(u*21.-uT*.10+vK.y),l=.55+.45*sin(uT*1.1+n*9.);a=(1.-smoothstep(.55,1.,r+.35*(n-.5)))*smoothstep(.36,.66,n*.55+b*.45);c=mix(vec3(1.,.10,.01),vec3(1.,.50,.10),b*l)*(.55+.75*l)*uFuego;}
 else if(vK.x<2.5){float r=length((u-.5)*vec2(2.,2.));a=pow(max(0.,1.-r),2.2)*.34*uFuego;c=vec3(1.,.37,.075);}
 else{vec2 g=vec2(u.x*7.,u.y*5.-uT*(.55+.25*hF(vec2(floor(u.x*7.),vK.y))));vec2 id=floor(g),f=fract(g)-.5;float h=hF(id+vK.y),d=length(f+vec2(.30*sin(uT*2.+h*9.),0.)*.6);a=step(.80,h)*smoothstep(.13,.02,d)*smoothstep(1.,.45,u.y)*smoothstep(.0,.2,u.y);c=vec3(1.,.55,.15)*1.5;}
 if(a<.004)discard;gl_FragColor=vec4(c*a,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`})
 const malla=new T.Mesh(g,m);malla.name='Fuego del horno';malla.renderOrder=5
 let t=0,soplo=0
 return {malla,
  // Un soplo de aire: al abrir o al meter leña, la llama se levanta y vuelve sola.
  aviva(k=.6){soplo=Math.max(soplo,k)},
  avanza(dt){t+=dt;u.uT.value=t;soplo*=Math.exp(-1.6*dt);LUZ.uFuego.value=1+.10*sin(t*1.7)+.07*sin(t*4.3+1)+.045*sin(t*9.1+2)+soplo;LUZ.uRato.value=t}}}
