import {tiempos,hundir,alturaGrifo,presionGrifo} from './contactos.js'
import * as T from 'three'
const {cos,sin,PI,hypot}=Math
export function detallesVivos(scene,audio){
 const o=new T.Object3D(),col=new T.Color(),cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,16),bola=new T.IcosahedronGeometry(.5,0)
 const luz=new T.MeshBasicMaterial(),mate=new T.MeshLambertMaterial()
 function inst(geo,n,mat=mate){
  const m=new T.InstancedMesh(geo,mat,n)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.name='Pequeños recuerdos'
  m.frustumCulled=false;m.visible=false;scene.add(m);return m
 }
 function put(m,n,c,x,y,z,w,h,d,a=0,b=0,r=0){
  o.position.set(x,y,z);o.rotation.set(b,-a,r,'YXZ');o.scale.set(w,h,d);o.updateMatrix()
  m.setMatrixAt(n,o.matrix);m.setColorAt(n,col.setHex(c));m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 }
 const cine=inst(cube,39,luz),timbre=inst(cyl,3),chorro=inst(cyl,2),gotas=inst(bola,22,luz)
 const spa=inst(new T.TorusGeometry(.44,.07,4,9),58,luz),vaso=inst(cyl,6)
 const cartel=inst(cube,9),altavoz=inst(cyl,9)
 const toalla=inst(cube,11)
 const huellas=inst(cyl,10,new T.MeshBasicMaterial({transparent:true,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 const punto=inst(bola,2,luz)
 const pulsadores=inst(cyl,96)
 pulsadores.name='Pulsadores de los grifos'
 let llaves
 const escena=[pulsadores,cine,timbre,chorro,gotas,spa,vaso,cartel,altavoz,toalla,huellas,punto]
 let arcos=[],timer=0,lavar=null,ultimo=null,proxima=0,estadoSpa=0,imp=0,salida=0,prevWet=false,marcas=[],rastro=0
 for(let j=0;j<6;j++)arcos.push([186.482+j*1.015,180.833,0])
 for(let j=0;j<4;j++)arcos.push([184.987,184.881+1.106*j,-PI/2])
 for(let j=0;j<3;j++)arcos.push([198.438,183.081+j*1.055,PI/2])
 const mod=(a,b)=>a-b*Math.floor(a/b)
 function update(t,dt,camera,p,a,motion,swim,story,documental,wc){
  const c=camera.position,cerca=(x,z,d)=>Math.abs(x-c.x)<d&&Math.abs(z-c.z)<d
  const modo=a?.type
  punto.visible=motion.ayuda&&a?.ride?.tipo==='trepador'&&motion.action==='climb'&&!documental
  if(punto.visible){
   const b=motion.activa.muestra.yaw,h=.133+Math.min(a.ride.lift,Math.ceil((p.y-.133+.726)/.276)*.276)
   for(let j=0;j<2;j++)put(punto,j,0xffdb55,p.x+sin(b)*.282+(j-.5)*cos(b)*.266,h,p.z+cos(b)*.282-(j-.5)*sin(b)*.266,.071,.071,.071)
  }
  timbre.visible=cerca(246,215,16)
  if(timbre.visible){
    let u=modo==='bell'?a.t-tiempos.campana:-1
    let h=modo==='bell'?hundir(a.t):0
    put(timbre,0,0x96602b,246.636,1.094,215,.218,.019,.218)
    put(timbre,1,u>=0&&u<.18?0xffeb9f:0xfff9ea,246.636,1.225-h,215,.048,.015,.048)
    put(timbre,2,0xe6a640,246.636,1.199-h*.42,215,.021,.043-h,.021)
  }
  cine.visible=cerca(192,185,21)
  if(cine.visible)for(const [i,[x,z,r]] of arcos.entries()){
   const px=cos(r),pz=sin(r)
   const f=Math.floor(t*4.4+i*3)
   for(let j=0;j<3;j++){
    const u=j===2?-.271+mod(f,9)*.065:(j-.5)*.49,v=j===2?.498:.564
    put(cine,i*3+j,[0xffd457,0x8cfff3,0xff8167,0xecfff1][mod(f+j*2,4)],x+px*u-pz*v,j===2?1.39+.114*sin(f*.42):1.899,z+pz*u+px*v,j===2?.051:.129,.017,.007,r)
   }
  }
  llaves??=[...wc.lavabos,...wc.pilas]
  let n=0
  for(const l of llaves){
   const {x,z}=l.grifo
   if(!cerca(x,z,8)||n>=96)continue
   const altura=alturaGrifo(l),h=modo==='wash'&&l===a.lavabo?presionGrifo(a.t):0
   put(pulsadores,n++,0x85969a,x,altura-.039,z,.048,.036,.048)
   put(pulsadores,n++,0xdce9eb,x,altura-.016-h,z,.056,.028,.056)
   put(pulsadores,n++,0x2488ac,x,altura-.003-h,z,.037,.006,.037)
  }
  pulsadores.count=n;pulsadores.visible=n>0
  if(modo==='wash'&&a.abierta&&a.t<1.835){lavar=a.lavabo;timer=.29}
  else if(modo!=='wash'||a.lavabo!==lavar||!a.abierta)timer=0
  else timer-=dt
  chorro.visible=gotas.visible=!!lavar&&timer>0&&cerca(lavar.x,lavar.z,9)
  if(chorro.visible){
   const {grifo,base,a:r}=lavar,k=Math.min(1,Math.max(0,timer/.29)),x=grifo.x,z=grifo.z
   const suelo=lavar.pila?.663:.751,tope=lavar.pila?1.083:.906
   const altura=(tope-suelo)*k
   put(chorro,0,0xb6eef4,x,base+tope-altura/2,z,.019*k,altura,.017*k)
   put(chorro,1,0x90d5db,x-.035*sin(r),base+suelo,z+.035*cos(r),.155*k,.007,.16*k)
   for(let i=0;i<22;i++){
    const u=mod(t*3+i*.631,1),b=i*2.412,l=.118*u
    put(gotas,i,0xd5fcff,x+sin(b)*l,base+suelo+.34*u*(1-u),z+cos(b)*l,.008*k,.011*k,.009*k)
   }
  }
  if(modo==='laundry')ultimo=a.maquina.tambor
  if(ultimo&&ultimo.userData.resta<=0){if(cerca(241,362,14))audio.fx('ding');ultimo=null}
  if(!documental&&t>proxima&&hypot(p.x-192,p.z-182)<5.4){audio.fx('arcade',{pan:-.4});proxima=t+34}
  if(modo==='bar')imp=6.9;else imp-=dt
  vaso.visible=imp>0&&cerca(578,329,15)
  if(vaso.visible){
    let f=modo==='bar'?Math.min(1,a.t*1.51):1,x=578.54,z=327.994+f*.543
    put(vaso,0,0xaa8760,x,1.339,z,.142,.004,.142)
    put(vaso,1,0xcfbda5,x,1.342,z,.117,.004,.117)
    let h=modo==='bar'&&a.t<1.46?1:.001
    put(vaso,2,0xec9233,x,1.445,z,.112*h,.201*h,.112*h)
    put(vaso,3,0xffefb7,x,1.539,z,.117*h,.019*h,.117*h)
    put(vaso,4,0xfcf1de,x,1.363,z,.118*h,.023*h,.118*h)
    put(vaso,5,0xe84e38,x+.034,1.58,z,.013*h,.171*h,.013*h,0,0,-.243)
  }
  if(modo==='spa')estadoSpa=1
  else estadoSpa=Math.max(0,estadoSpa-dt*.72)
  spa.visible=estadoSpa>0&&cerca(309,440.34,45)
  if(spa.visible)for(let i=0;i<58;i++){
    const u=mod(t*(.5+.09*(i%6))+i*.613,1),s=.192*(1-u)*Math.min(1,Math.max(.0001,2.4*estadoSpa-i%5*.26))
    put(spa,i,i%2?0xd5ffff:0x9dece5,309+1.49*sin(i*75.2),.214+.051*sin(i+6*t),440.34+1.18*cos(i*67),s,s,s,0,-PI*.5)
  }
  if(prevWet&&!swim)salida=6
  prevWet=swim
  if(salida&&motion.step&&cerca(286,425,66)&&p.y>=0&&p.y<.46){
   const {x,z,angle}=motion.step;marcas.push({x,z,r:angle,y:Math.max(p.y,.155)+.008,t,k:salida--});if(marcas.length>5)marcas.shift()
  }
  while(marcas.length&&t-marcas[0].t>5.7)marcas.shift()
  huellas.visible=marcas.length>0&&cerca(286,425,68);huellas.count=marcas.length*2
  if(huellas.visible)for(let [i,m] of marcas.entries()){
   const f=Math.min(1,5.7-t+m.t)*(.56+m.k*.074)
   for(let j=0;j<2;j++)put(huellas,i*2+j,0x795b42,m.x+.102*sin(m.r)*j,m.y,m.z+.102*cos(m.r)*j,(j?.113:.078)*f,.005,.112*f,-m.r)
  }
  cartel.visible=altavoz.visible=story&&!documental&&cerca(221,405,63)
  if(cartel.visible){
   const a=1.025,loc=(m,i,c,x,y,z,w,h,d,b=0)=>put(m,i,c,221.4+x*cos(a)-z*sin(a),y,405.44+x*sin(a)+z*cos(a),w,h,d,a,b)
   loc(cartel,0,0x232e39,3.2,1.96,1.43,.791,1.34,.687)
   loc(cartel,1,0x425267,3.2,1.966,1.076,.742,1.263,.059)
   loc(cartel,2,0x315066,2.11,1.545,1.521,1.124,.51,.575)
   for(let k=0;k<2;k++){
    let y=1.709+.574*k
    loc(altavoz,k*2,0x17202b,3.2,y,1.026,.536-k*.211,.063,.536-k*.211,PI/2)
    loc(altavoz,k*2+1,0x5d6260,3.2,y,.993,.226-k*.082,.076,.226-k*.082,PI/2)
    for(let j=0;j<3;j++)loc(cartel,3+3*k+j,0x99978c,1.616+j*.48,1.358+k*.376,1.232,.051,.096,.028)
   }
   for(let k=0;k<5;k++)loc(altavoz,4+k,k%2?0x363840:0x1d242b,2.097,1.815+.024*k,1.51,.378,.035,.347)
  }
  toalla.visible=cerca(312,394,29)
  if(toalla.visible)for(let j=0;j<11;j++){
   const x=-.412+j*.071,a=.43
   put(toalla,j,j%2?0xefada1:0xc65a48,312.85+(1.069+x*.76)*cos(a)+2.64*sin(a),1.755,390.6-(1.069+x*.76)*sin(a)+2.64*cos(a)+.032*sin(t*2+j*.25),.061,1.113,.016,-a,.022*cos(t*2))
  }
 }
 return {update,escena}
}
