// La ropa del creador: ni la piel asoma por encima de la tela ni las manos se meten por debajo, quieta, andando y corriendo.
const path=require('path')
require('./banco-prueba.cjs')(async({ev,assert})=>{
 const A=await import(path.join(__dirname,'aspecto.js')),dado=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 // Todas las prendas de arriba con todas las de abajo, en las tres tallas, y unos cuantos aspectos a suerte.
 const L=[];A.ARRIBA.forEach((a,i)=>A.ABAJO.forEach((b,j)=>{if(a==='vestido'&&j)return;const l=A.copia(A.BASE);l.arriba={...l.arriba,tipo:a};l.abajo={...l.abajo,tipo:b};l.talla=(i+j)%3;L.push([a+'+'+b+' '+l.talla,l])}))
 for(let i=1;i<9;i++)L.push(['azar '+i,A.alAzar(dado(i*7919))])
 const r=await ev(L=>{
  const c=test.creador,uno=document.createElement('canvas'),out=[];uno.width=uno.height=32
  for(const [n,look] of L)for(const v of [0,1.4])for(const paso of v?[0,9,18,27]:[20]){
   let w=0;c.retratar(look,[.8,1.7],uno,{giro:0,pose:'calma',posar:v?61+paso:paso,paso:v?1/60:.05,mueve:v?(i,d)=>{w+=v*d;return {speed:v,vz:v,vx:0,walked:w,portrait:'',portraitTime:0,focus:false}}:undefined})
   const q=c.taller.p,M=q.figura.tronco[0],g=M.geometry,P=g.attributes.position,F=g.attributes.ficha,I=g.index.array,N=P.count;q.root.updateMatrixWorld(true);M.skeleton.update()
   const u=M.position.clone(),X=new Float32Array(N*3);for(let i=0;i<N;i++){u.fromBufferAttribute(P,i);M.applyBoneTransform(i,u);X[i*3]=u.x;X[i*3+1]=u.y;X[i*3+2]=u.z}
   const S=i=>(Math.abs(P.getX(i))-.179)*.613+(.864-P.getY(i))*.790,tipo=i=>F.getY(i),manga=i=>Math.abs(P.getX(i))>.165&&P.getY(i)>.66&&S(i)>0,tela=i=>tipo(i)<29.5&&F.getW(i)<.5&&P.getY(i)>.14&&P.getY(i)<.93&&!manga(i),piel=i=>tipo(i)>29.5&&tipo(i)<39.5,mano=i=>piel(i)&&Math.abs(P.getX(i))>.24&&S(i)>.17,cuerpo=i=>piel(i)&&Math.abs(P.getX(i))<.20&&P.getY(i)>.40&&P.getY(i)<.73
   const H=.02,caja=dentro=>{const B=new Map();for(let t=0;t<I.length;t+=3){const [a,b,d]=[I[t],I[t+1],I[t+2]];if(!dentro(a)||!dentro(b)||!dentro(d))continue;const y=[a,b,d].map(i=>X[i*3+1]);for(let k=Math.floor(Math.min(...y)/H);k<=Math.floor(Math.max(...y)/H);k++)(B.get(k)||B.set(k,[]).get(k)).push(a*3,b*3,d*3)}return B},T=caja(tela),C=caja(cuerpo)
   // El corte más lejano de un rayo horizontal con una lista de triángulos
   let quien=0;const corta=(l,x,y,z,dx,dz)=>{let m=-1;if(l)for(let t=0;t<l.length;t+=3){const a=l[t],b=l[t+1],d=l[t+2],e1x=X[b]-X[a],e1y=X[b+1]-X[a+1],e1z=X[b+2]-X[a+2],e2x=X[d]-X[a],e2y=X[d+1]-X[a+1],e2z=X[d+2]-X[a+2],px=-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)continue;const f=1/det,sx=x-X[a],sy=y-X[a+1],sz=z-X[a+2],p=f*(sx*px+sy*py+sz*pz);if(p<0||p>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,k=f*(dx*qx+dz*qz);if(k<0||p+k>1)continue;const h=f*(e2x*qx+e2y*qy+e2z*qz);if(h>m&&h<.35){m=h;quien=a/3}}return m}
   const eje=k=>{const l=T.get(k);if(!l)return null;let a=9,b=-9,e=9,f=-9;for(const i of l){a=Math.min(a,X[i]);b=Math.max(b,X[i]);e=Math.min(e,X[i+2]);f=Math.max(f,X[i+2])}return [(a+b)/2,(e+f)/2]},ejes=new Map(),E=k=>{if(!ejes.has(k))ejes.set(k,eje(k));return ejes.get(k)}
   let tapada=0,donde='',asoma=0,peor=0,sale='';for(let i=0;i<N;i+=2)if(mano(i)){const x=X[i*3],y=X[i*3+1],z=X[i*3+2],k=Math.floor(y/H),e=E(k);if(!e)continue;const l=Math.hypot(x-e[0],z-e[1])||1,h=corta(T.get(k),x,y,z,(x-e[0])/l,(z-e[1])/l);if(h>tapada&&h<.12){tapada=h;donde=P.getX(i).toFixed(2)}}
   // La cadera marca la altura: del bajo de la camiseta a las costillas
   const base=q.root.position.y;for(let j=0;j<9;j++){const y=base+.55+j*.017,k=Math.floor(y/H),e=E(k);if(!e)continue;for(let a=0;a<40;a++){const d=[Math.sin(a*.157),Math.cos(a*.157)],t=corta(T.get(k),e[0],y,e[1],...d),s=corta(C.get(k),e[0],y,e[1],...d);if(s>0&&s>t+.0008){asoma++;if(s-t>peor){peor=s-t;sale=[P.getX(quien),P.getY(quien),P.getZ(quien)].map(q=>q.toFixed(2))+' '+Math.round((s-t)*1000)+' mm (tela '+t.toFixed(2)+')'}}}}
   out.push([n,v,paso,+(tapada*1000).toFixed(1),asoma,donde,sale])}
  return out},L)
 // Menos de un centímetro es un codo que roza el cinto: no se ve.
 const mal=r.filter(x=>x[3]>10||x[4]>0);if(mal.length)console.log(mal.slice(0,40).map(x=>x.join(' ')).join('\n'))
 assert.equal(mal.length,0,'ropa y cuerpo se cruzan en '+mal.length+' de '+r.length);console.log('ropa: '+r.length+' posturas sin cruces')
 // Por detrás, el peto también es peto
 const peto=await ev(l=>{const c=test.creador,uno=document.createElement('canvas');uno.width=uno.height=64;c.retratar(l,[.62,.5],uno,{giro:Math.PI,pose:'calma'});const d=uno.getContext('2d').getImageData(26,30,12,12).data;let a=0;for(let i=0;i<d.length;i+=4)if(d[i+2]>d[i]*1.3)a++;return a/(d.length/4)},(()=>{const l=A.copia(A.BASE);l.arriba={tipo:'peto',colores:[0xfff3df,0xe5503c],dibujo:0};l.abajo={tipo:'largo',colores:[0x2b62b0,0xf6c23a],dibujo:0};return l})())
 assert(peto>.6,'el peto tiene espalda '+peto)
})
