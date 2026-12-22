// El exterior de Jonás, calcado del vuelo del 3 de julio de 2005 (7 px por metro):
// dos cubiertas plegadas en abanico unidas por una franja verde, dos jardines de
// césped cerrados con setos hacia la torre y una explanada con mesas.
import * as T from 'three'
const {PI,cos,sin,hypot,atan2}=Math
const P3=[168.1,169],F0=[155,177.3]
const izq={c:[161.1,171.2,6.35],b:[[158.2,164.4],[164.6,164.4],P3,[166.1,174.4],[162.4,177.6],[161.2,182.1],F0,[153.4,173.4],[154.2,168.5]]}
const der={c:[172.2,175.6,5.75],b:[P3,[175.3,169.4],[178.1,174.3],[177.4,179.4],[171.9,184.7],[168.4,183.9],[168.8,179.2],[168,175.2]]}
const verde={c:[165.4,178.7,5.2],b:[[166.1,174.4],[168,175.2],[168.8,179.2],[168.4,183.9],[165.2,187.2],[161.2,182.1],[162.4,177.6]]}
export const pilares=[[177.5,174.4],[176.8,179],[171.6,184.1],[165.3,186.6],[161.4,181.6],[155.6,176.9],[158.6,165],[164.3,165],[154.8,169],[175,170]]
const alto=([x,z])=>{for(const [a,h] of [[[166.1,174.4],4.75],[[168,175.2],4.6],[[162.4,177.6],4.7],[[168.8,179.2],4.35],[P3,3.95]])if(x===a[0]&&z===a[1])return h;return 3.86}
export function cubiertaJonas(techo){
 const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d')
 for(let x=0;x<128;x++){const v=205+42*sin(x/128*PI*2*8);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,0,1,128)}
 for(let i=0;i<160;i++){g.fillStyle=i%2?'#00000014':'#ffffff18';g.fillRect((i*37)%128,(i*71)%128,2+i%5,3+i%19)}
 for(const y of [0,64]){g.fillStyle='#0000002c';g.fillRect(0,y,128,3)}
 const tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const pos=[],uv=[],col=[],c=new T.Color()
 const abanico=({c:[cx,cz,ch],b},tonos)=>b.forEach((p,i)=>{
  const q=b[(i+1)%b.length],L=hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L
  c.set(tonos[i%tonos.length])
  for(const [x,y,z] of [[p[0],alto(p),p[1]],[cx,ch,cz],[q[0],alto(q),q[1]]]){pos.push(x,y,z);const a=(x-p[0])*ux+(z-p[1])*uz,b=(x-p[0])*-uz+(z-p[1])*ux;uv.push(a/1.6,b/2.4);col.push(c.r,c.g,c.b)}
 })
 abanico(izq,['#8d827a','#9b9087','#857b73','#a0958c']);abanico(der,['#8a8078','#9d9289','#91867d']);abanico(verde,['#8fc3a0','#7db592','#9accaa'])
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;techo.add(m)
 // Cumbreras, canalones y las tiras claras que se ven en el vuelo.
 const piezas=[],o=new T.Object3D(),barra=(a,b,w,h,color,sube=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2+sube,(a[2]+b[2])/2);o.lookAt(b[0],b[1]+sube,b[2]);o.scale.set(w,h,hypot(dx,dy,dz));o.updateMatrix();piezas.push([o.matrix.clone(),color])}
 for(const [f,claro] of [[izq,[1,2,4,5]],[der,[0,7]],[verde,[]]]){const [cx,cz,ch]=f.c
  f.b.forEach((p,i)=>{const A=[p[0],alto(p),p[1]],C=[cx,ch,cz];barra(A,C,.13,.07,f===verde?'#a9d3b6':claro.includes(i)?'#efeade':'#77695f',.03);barra(A,C,.10,.16,'#6a4a33',-.10)
   const q=f.b[(i+1)%f.b.length],B=[q[0],alto(q),q[1]];if(alto(p)<4&&alto(q)<4){barra(A,B,.07,.34,'#f3ead6',-.10);barra(A,B,.09,.06,'#5c6a6a',.07)}})}
 const bar=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),piezas.length);piezas.forEach(([mm,co],i)=>{bar.setMatrixAt(i,mm);bar.setColorAt(i,c.set(co))});bar.castShadow=true;bar.computeBoundingSphere();techo.add(bar)
}
// Celosía triangulada de toda la sala, como en la foto de la web de 1998.
export function celosiaJonas(box,w,d,y,zc){
 for(let k=0;k<3;k++){const a=k*PI/3+PI/6,nx=-sin(a),nz=cos(a),tx=cos(a),tz=sin(a),paso=.92
  for(let i=-12;i<=12;i++){const c=i*paso;let lo=-20,hi=20;for(const [o,t,m] of [[c*nx,tx,w/2],[c*nz,tz,d/2]]){if(Math.abs(t)<1e-6){if(Math.abs(o)>m)hi=lo;continue}const p=(-m-o)/t,q=(m-o)/t;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))}
   if(hi-lo<.3)continue;const t=(lo+hi)/2;box(c*nx+t*tx,y+k*.024,zc+c*nz+t*tz,hi-lo,.07,.04,k===1?0x8a4a38:0x6d3b34,a)}}
}
export function jardinesJonas({scene,jardin,quad,texture,hit,floor,cyl,box,label,cota}){
 const r=(()=>{let s=91;return (a=0,b=1)=>{s=(s*16807)%2147483647;return a+(b-a)*s/2147483647}})()
 const cesped=texture(g=>{g.fillStyle='#86984a';g.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const x=r(0,256),y=r(0,256),a=r(0,6.3),l=r(3,9);g.strokeStyle=['#6f8a3c','#93a552','#a8ad5c','#5f7c36','#b9b268'][i%5];g.globalAlpha=r(.35,.8);g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*l,y+sin(a)*l);g.stroke()}g.globalAlpha=1})
 const prados=[[159.1,160.9,10.6,6.2],[169.95,161.3,7.1,7]]
 for(const [x,z,w,d] of prados)quad(cesped,x,.088,z,w,d,0,0,0,w/2.3,d/2.3,-PI/2)
 // Matas de hierba con volumen
 const geo=new T.BufferGeometry(),v=[],cc=[];for(let i=0;i<7;i++){const a=i*2.4,b=.035+.018*(i%3),h=.10+.035*(i%4),w=.011,x=cos(a)*b*.5,z=sin(a)*b*.5,tx=cos(a)*b*2,tz=sin(a)*b*2;v.push(x-sin(a)*w,0,z+cos(a)*w,x+sin(a)*w,0,z-cos(a)*w,x+tx,h,z+tz);for(const l of [.62,.62,1.12])cc.push(l,l,l)}
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(cc,3));geo.setAttribute('normal',new T.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3))
 const n=3000,hierba=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),n),o=new T.Object3D(),c=new T.Color();let k=0
 const zonas=[...prados,[178.5,161.6,10,7]]
 while(k<n){const [x,z,w,d]=zonas[k%5<2?0:k%5<4?1:2],X=x+r(-w/2,w/2),Z=z+r(-d/2,d/2);o.position.set(X,.085,Z);o.rotation.y=r(0,6.3);const s=r(.8,1.7);o.scale.set(s,s*r(.7,1.25),s);o.updateMatrix();hierba.setMatrixAt(k,o.matrix);hierba.setColorAt(k,c.set(['#7f9a45','#93a552','#6d8a3b','#b0ae62'][k%4]));k++}
 hierba.name='Césped de Jonás';hierba.receiveShadow=true;hierba.computeBoundingSphere();scene.add(hierba)
 const seto=(x,z,u,w,alto=1.15)=>{const L=hypot(u-x,w-z),m=Math.max(1,Math.round(L/1.25)),a=atan2(w-z,u-x);for(let i=0;i<m;i++){const t=(i+.5)/m;jardin.push({g:'copa.seto',x:x+(u-x)*t,y:.03,z:z+(w-z)*t,w:.86,h:alto/1.4,a:-a+(i%2?PI:0),c:['#4a6b31','#507236','#446430'][i%3]})}hit((x+u)/2,(z+w)/2,L,.8,alto,a)}
 seto(153.3,157.4,180.6,157.4);seto(153.3,158,153.3,163.6);seto(165.5,158,165.5,162.9)
 // Seto bajo al pie de la fachada en diagonal
 seto(154.7,177.5,161.9,184.7,.95)
 // La adelfa rosa y las matas que cierran el rincón
 const mata=(x,z,w,h,col,a)=>jardin.push({g:'copa.mata'+(a%2),x,y:.03,z,w:w/1.3,h:h/1.2,a,c:col})
 const adelfa=(x,z,w,h)=>{mata(x,z,w,h,'#5d7a45',1);hit(x,z,w*.55,w*.55,h);for(let i=0;i<70;i++){const a=i*2.4,t=Math.sqrt((i+.5)/70),d=w*.5*t;jardin.push({g:'corola',x:x+cos(a)*d,y:h*(1.0-.62*t**2.2)+.02,z:z+sin(a)*d,w:.17,h:.17,a,c:['#ef9bb2','#f6b9c8','#e27f9d','#fbd6dd'][i%4]})}}
 adelfa(168.3,159.6,3.1,2.7);adelfa(171.2,159,2.2,2.1)
 for(const [x,z,w,h,a] of [[167.2,166.4,2.3,1.9,2],[170.6,167.4,2.1,1.5,3],[173.3,167.2,1.7,1.2,4]]){mata(x,z,w,h,'#4e6e33',a);hit(x,z,w*.6,w*.6,h)}
 // Explanada de cemento y mesas de terraza, bajo los pinos
 floor(166.3,192.4,16.4,9.4,0xcbc1ae,2.2,.071)
 const silla=(x,z,a,c)=>{const p=(u,v)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)];const b=(u,y,v,w,h,d,rx=0)=>{const [X,Z]=p(u,v);box(X,y,Z,w,h,d,c,a,rx)};b(0,.47,0,.44,.045,.42);for(let i=-2;i<=2;i++)b(i*.088,.72,.215,.058,.36,.026,.16);b(0,.93,.252,.45,.09,.045,.16);b(0,.555,.19,.44,.05,.04,.16);for(const s of [-1,1]){b(s*.225,.66,.02,.04,.04,.42);for(const t of [-1,1])b(s*.19,.27,t*.17,.045,.42,.045)}}
 for(const [i,[x,z]] of [[161.2,195.6],[164.9,196.2],[168.7,195.4],[172.1,196.1],[170.6,192.3]].entries()){
  cyl(x,.74,z,.46,.035,0xfdfaf0);cyl(x,.70,z,.40,.05,0xe9e4d4);cyl(x,.40,z,.045,.6,0xfdfaf0);cyl(x,.10,z,.24,.05,0xe9e4d4);hit(x,z,.9,.9,.76)
  for(let j=0;j<4;j++){const a=j*PI/2+i*.5+.25,d=.78+.07*((i+j)%3);silla(x-sin(a)*d*-1,z+cos(a)*d,a,(i+j)%3?0xfdfaf0:0x1d4fa3)}
  if(i%2===0){cyl(x+.12,.83,z-.1,.032,.14,0xd9822b);cyl(x-.14,.80,z+.08,.045,.08,0x8a9a9a)}
 }
}
