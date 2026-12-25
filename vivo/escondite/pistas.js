// Lo que se deja sin querer quien va a esconderse: huellas mojadas que se secan, un grifo abierto, pisadas en la arena.
// Unas llevan a alguien y otras se han andado de espaldas para despistar.
import * as T from 'three'
import {deshace} from '../../luz-personas.js'
import {chorro} from '../../tacto.js'
import {sin,cos,PI,min,max,hypot,atan2,lim,sv,random} from './comun.js'
import {WC2} from './aseo.js'
// Dos pies descalzos en un mismo lienzo: el derecho y el izquierdo, con sus dedos.
function lienzo(arena){
 const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d')
 for(const s of [0,1]){x.save();x.translate(64+128*s,132);if(s)x.scale(-1,1)
  const pinta=(k,a)=>{x.fillStyle=arena?`rgba(70,46,24,${a})`:`rgba(20,34,44,${a})`;x.beginPath();x.moveTo(-24*k,-26);x.bezierCurveTo(-34*k,-56,-10,-62*k,8*k,-58*k);x.bezierCurveTo(30*k,-54,34*k,-30,26*k,-8);x.bezierCurveTo(18*k,16,24*k,34,22*k,56);x.bezierCurveTo(20*k,84*k,-20*k,86*k,-24*k,58);x.bezierCurveTo(-26*k,34,2-8*k,10,-24*k,-26);x.fill();for(const [a,b,r] of [[-27,-78,11],[-9,-86,9],[7,-84,8],[20,-76,7],[31,-65,6]]){x.beginPath();x.ellipse(a,b,r*k,r*1.25*k,0,0,7);x.fill()}}
  if(arena){x.filter='blur(3px)';pinta(1.10,.30);x.filter='blur(1.5px)';pinta(.96,.55);x.filter='none'}else{x.filter='blur(1.4px)';pinta(1,.44);x.filter='none';x.globalCompositeOperation='lighter';x.fillStyle='rgba(190,220,235,.13)';x.beginPath();x.ellipse(6,-34,14,9,.5,0,7);x.ellipse(-2,62,11,9,0,0,7);x.fill()}
  x.restore()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function crearHuellas(M,{arena=false,n=64,vida=70}={}){
 const g=new T.BufferGeometry(),P=new Float32Array(n*12),U=new Float32Array(n*8),C=new Float32Array(n*16).fill(1),N=new Float32Array(n*12),I=[];for(let i=0;i<n;i++){for(let k=0;k<4;k++)N[i*12+k*3+1]=1;I.push(i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3)}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,4));g.setIndex(I);g.boundingSphere=new T.Sphere(new T.Vector3(),1e4)
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map:lienzo(arena),vertexColors:true,transparent:true,depthWrite:false,roughness:arena?1:.12,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.material.onBeforeCompile=deshace;m.name='Huellas del escondite';m.receiveShadow=true;m.renderOrder=1;m.visible=false;M.K.scene.add(m)
 const L=[];let i=0,reloj=0,late=0
 const ladrillo=(o)=>{const k=o.i*12,a=.052,b=.092,s=o.s,cx=o.x+cos(o.g)*s*.062,cz=o.z-sin(o.g)*s*.062,y=M.suelo(cx,cz)+(arena?.012:.0085);[[-a,b],[a,b],[-a,-b],[a,-b]].forEach(([u,v],j)=>{P[k+j*3]=cx+cos(o.g)*-u+sin(o.g)*v;P[k+j*3+1]=y;P[k+j*3+2]=cz-sin(o.g)*-u+cos(o.g)*v;const U0=(s<0?0:.5),q=o.i*8+j*2;U[q]=U0+(u>0?.5:0);U[q+1]=v>0?1:0});g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true}
 return {malla:m,L,
  // Una fila de huellas por una ruta; `reves`: andadas de espaldas. Aparecen según se pasa.
  anda(p,ruta,{reves=false,v=3.6,tarda=0,hasta=1e9}={}){const Q=[[p.x,p.z],...ruta];let s=0,k=0,resto=.18;for(let j=1;j<Q.length;j++){const [ax,az]=Q[j-1],[bx,bz]=Q[j],l=hypot(bx-ax,bz-az),g0=atan2(bx-ax,bz-az);while(resto<l&&s+resto<hasta){const u=resto/l;L.push({x:ax+(bx-ax)*u,z:az+(bz-az)*u,g:g0+(reves?PI:0),s:k++%2?1:-1,t:-(tarda+(s+resto)/v),i:-1,w:1-.45*min(1,(s+resto)/14)});resto+=.31}s+=l;resto-=l}},
  tick(dt){if(!L.length){m.visible=false;return}reloj+=dt;for(const o of L){o.t+=dt;if(o.i<0&&o.t>=0){o.i=i++%n;const q=L.find(z=>z!==o&&z.i===o.i&&z.t>0);if(q)q.t=1e9;ladrillo(o)}}
   m.visible=true;if((late-=dt)<0){late=.12;for(const o of L){if(o.i<0)continue;const a=o.t>=vida?0:o.w*(1-sv((o.t-vida*.45)/(vida*.55)))*sv(o.t/.12);for(let j=0;j<4;j++)C[o.i*16+j*4+3]=a}g.attributes.color.needsUpdate=true;for(let k=L.length-1;k>=0;k--)if(L[k].t>vida)L.splice(k,1)}},
  borra(){L.length=0;C.fill(0);for(let k=0;k<n*4;k++){C[k*4]=C[k*4+1]=C[k*4+2]=1}g.attributes.color.needsUpdate=true;m.visible=false}}
}
// Uno de los nueve grifos de la pila larga, que alguien ha dejado corriendo.
export function crearGrifo(M){
 const c=chorro({color:'#bfe6f2',grueso:.0075,opaco:.62});M.K.scene.add(c.malla);let o=null,k=0,va=0,son=0,s=null
 const a=new T.Vector3(),b=new T.Vector3()
 return {get abierto(){return !!o&&va>0},get pila(){return o},
  abre(n){if(o)WC2.girar(o,0);o=WC2.pilas[n];va=1;a.set(o.grifo.x,o.base+.972,o.grifo.z);b.set(o.grifo.x,o.base+.705,o.grifo.z)},
  cierra(){if(!o||!va)return;va=0;M.sonar('esc:llave',{x:o.grifo.x,z:o.grifo.z,y:1.1});M.luego(.5,()=>M.sonar('gotita',{x:a.x,z:a.z,y:.9}))},
  tick(dt){if(!o)return;const v=k;k+=(va-k)*(1-Math.exp(-9*dt));if(Math.abs(k-v)>1e-4)WC2.girar(o,k);c.avanza(dt,va>0,a,b);if(va&&(son-=dt)<0){son=1.32;M.sonar('esc:chorro',{x:a.x,z:a.z,y:.9,fuerza:1.6})}if(!va&&k<.004&&!c.malla.visible){WC2.girar(o,0);o=null;k=0}},
  borra(){if(o)WC2.girar(o,0);o=null;va=k=0;c.malla.visible=false;c.avanza(9,false,a,b);c.avanza(9,false,a,b)}}
}
