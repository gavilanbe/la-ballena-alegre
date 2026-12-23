// Una foto de carrete de las de 2005: el flash quema el centro, las esquinas se quedan cortas y la fecha
// sale en naranja. La usan la foto de grupo y la primera que hace la cámara que cuelga del pino.
import * as T from 'three'
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'}
export function fecha(x,txt,X,Y,h){const w=h*.52,g=h*.13;x.save();x.transform(1,0,-.10,1,X,Y);x.strokeStyle='#ff9a3c';x.lineCap='round';x.lineWidth=g;x.shadowColor='#ff5a1e';x.shadowBlur=h*.35;let u=0;for(const c of txt){if(c===' '){u+=w*.75;continue}if(c==="'"){x.beginPath();x.moveTo(u+g,0);x.lineTo(u+g*.6,h*.2);x.stroke();u+=w*.5;continue}const m=h/2,k={a:[0,0,w,0],b:[w,0,w,m],c:[w,m,w,h],d:[0,h,w,h],e:[0,m,0,h],f:[0,0,0,m],g:[0,m,w,m]};for(const q of SEG[c]){const [a,b,e,f]=k[q],r=g*.55,l=Math.hypot(e-a,f-b),p=(e-a)/l*r,s=(f-b)/l*r;x.beginPath();x.moveTo(u+a+p,b+s);x.lineTo(u+e-p,f-s);x.stroke()}u+=w+g*1.9}x.restore();return u}
let blanco=null
export function fogonazo(quieto){if(!blanco){blanco=document.createElement('div');blanco.id='fogonazo';document.body.append(blanco)}
 blanco.hidden=false;blanco.getAnimations().forEach(a=>a.cancel());blanco.animate([{opacity:1},{opacity:.95,offset:.12},{opacity:0}],{duration:quieto?260:620,easing:'ease-out'}).onfinish=()=>{blanco.hidden=true}}
export const sinFogonazo=()=>{if(blanco)blanco.hidden=true}
// {ojo, mira, fov, arriba (para torcerla), w, h, dia, encima(x,w,h) lo que tape el objetivo, donde: puntos del mundo}
// Devuelve el lienzo; `lienzo.donde` dice en qué parte de la foto cayó cada punto, de 0 a 1.
export function retrata(K,{ojo,mira,fov=40,arriba=[0,1,0],w=1200,h=800,dia="31 8 '05",encima,donde=[],oscuro=true}){
 const R=K.renderer,C=K.camera,a=C.clone(),t=R.getSize(new T.Vector2()),pr=R.getPixelRatio(),c=document.createElement('canvas'),x=c.getContext('2d'),e=w/1200;c.width=w;c.height=h
 try{C.clearViewOffset();C.position.set(...ojo);C.up.set(...arriba);C.lookAt(...mira);C.fov=fov;C.aspect=w/h;C.updateProjectionMatrix();C.updateMatrixWorld()
  R.setDrawingBufferSize(w,h,1);const pinta=()=>R.render(K.scene,C),q=oscuro&&K.scene.userData.flash;if(!oscuro)x.filter='contrast(1.09) saturate(1.13)';q?q(new T.Vector3(...ojo),new T.Vector3(...mira),pinta):pinta();x.drawImage(R.domElement,0,0);x.filter='none';c.donde=donde.map(p=>{const v=p.clone().project(C);return [(v.x+1)/2,(1-v.y)/2]})}finally{C.copy(a);C.updateProjectionMatrix();R.setDrawingBufferSize(t.x,t.y,pr)}
 let g=x.createRadialGradient(w/2,h*.5375,w*.1,w/2,h*.5375,w*.467);g.addColorStop(0,'rgba(255,240,214,'+(oscuro?.16:.08)+')');g.addColorStop(1,'rgba(255,240,214,0)');x.globalCompositeOperation='screen';x.fillStyle=g;x.fillRect(0,0,w,h)
 encima?.(x,w,h)
 g=x.createRadialGradient(w/2,h*.525,w*.317,w/2,h*.525,w*.658);g.addColorStop(0,'rgba(20,16,46,0)');g.addColorStop(1,'rgba(20,16,46,.62)');x.globalCompositeOperation='source-over';x.fillStyle=g;x.fillRect(0,0,w,h);fecha(x,dia,w*.803,h*.9075,34*e)
 return c}
