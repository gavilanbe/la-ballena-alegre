// Donde la bici toca el suelo: un apoyo oscuro bajo cada rueda, un velo bajo el cuadro y otro punto bajo la pata de cabra.
// Es el mismo la lleve alguien, esté aparcada o tumbada: mira dónde está la malla y nada más.
//   tick(ver) una vez por fotograma, con la bici ya colocada · ocultar() para las vistas sin nadie
import * as T from 'three'
import {contact} from './mundo.js'
import {floorAt} from './fisica.js'
const {sin,cos,abs,min,max,exp,atan2,PI}=Math
const LARGO=1.42,ANCHO=.72,EJE=.43
const suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
function mancha(){
 const W=96,H=192,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const X=(i/(W-1)-.5)*ANCHO,Z=(j/(H-1)-.5)*LARGO,g=(dx,dz,sx,sz)=>exp(-.5*((dx/sx)**2+(dz/sz)**2))
  const rueda=g(X,Z-EJE,.026,.062)+g(X,Z+EJE,.026,.062),aro=g(X,Z-EJE,.052,.135)+g(X,Z+EJE,.052,.135),cuadro=g(X,max(0,abs(Z)-.40),.105,.095)
  // En el borde no queda nada: si no, se vería el rectángulo.
  const borde=suave((ANCHO/2-abs(X))/.10)*suave((LARGO/2-abs(Z))/.10),k=(1-(1-.62*min(1,rueda))*(1-.40*min(1,aro))*(1-.30*cuadro))*borde,n=(j*W+i)*4
  im.data[n]=im.data[n+1]=im.data[n+2]=255;im.data[n+3]=255*k
 }
 x.putImageData(im,0,0);return new T.CanvasTexture(c)
}
export function crearApoyoBici(escena,bici){
 const velo=contact(escena,1,true),punto=contact(escena,.13,true),P=new T.Vector3(),D=new T.Vector3(),A=new T.Vector3(),v=new T.Vector3()
 velo.geometry.dispose();velo.geometry=new T.PlaneGeometry(ANCHO,LARGO);velo.material.map=mancha();velo.name='Contacto · bici';punto.name='Contacto · pata de cabra'
 velo.rotation.order=punto.rotation.order='YXZ'
 const pata=bici.getObjectByName('Pata de cabra'),punta=new T.Vector3()
 if(pata){const p=pata.geometry.attributes.position;let y=9;for(let i=0;i<p.count;i++)y=min(y,p.getY(i));let n=0;for(let i=0;i<p.count;i++)if(p.getY(i)<y+.008){punta.add(v.fromBufferAttribute(p,i));n++}punta.divideScalar(n||1);punta.y=y}
 const ocultar=()=>{velo.visible=punto.visible=false}
 ocultar()
 function tick(ver){
  let o=bici,se=ver;while(o&&se){se=o.visible;o=o.parent}if(!se||!bici.parent){ocultar();return}
  bici.updateWorldMatrix(true,false);const m=bici.matrixWorld;P.setFromMatrixPosition(m);D.set(0,0,1).transformDirection(m);A.set(0,1,0).transformDirection(m)
  const giro=atan2(D.x,D.z),s=sin(giro),c=cos(giro),lado=A.x*c-A.z*s,cae=suave((abs(lado)-.34)/.42)
  // Tumbada, la sombra es la del cuadro entero y queda del lado al que ha caído.
  const x=P.x+c*lado*.36*cae,z=P.z-s*lado*.36*cae,y=floorAt(P.x,P.z),h=max(0,P.y-y)
  if(h>2.4){ocultar();return}
  const del=floorAt(P.x+s*EJE,P.z+c*EJE),tras=floorAt(P.x-s*EJE,P.z-c*EJE),llano=abs(del-tras)<.42
  velo.visible=true;velo.position.set(x,(llano?(del+tras)/2:y)+.013,z);velo.rotation.set(-PI/2-(llano?atan2(del-tras,2*EJE):0),giro,0)
  velo.scale.set(1+1.25*cae+.5*h,1-.10*cae+.12*h,1);velo.material.opacity=(1-.22*cae)*exp(-2.1*h)
  punto.visible=!!pata&&bici.userData.pata<.4&&cae<.1
  if(punto.visible){pata.updateWorldMatrix(true,false);v.copy(punta).applyMatrix4(pata.matrixWorld);const f=floorAt(v.x,v.z),d=max(0,v.y-f);punto.position.set(v.x,f+.014,v.z);punto.rotation.set(-PI/2,giro,0);punto.material.opacity=.95*exp(-40*d)}
 }
 return {tick,ocultar}
}
