// Cómo se ven las rampas: tablones con la ballena pintada, ladrillos o cajas de refrescos debajo, estacas con los
// metros y la banderita de quien juega, clavada en su mejor salto. Dónde están y cuánto levantan: rampas.js.
import * as T from 'three'
import {crearKit} from './bici-kit.js'
import {telaBici,TIPO as t} from './bici-tela.js'
import {rampas,perfil} from './rampas.js'
import {floorAt} from './fisica.js'
import {deshace} from './luz-personas.js'
const {sin,cos,PI,abs,min,max,exp,hypot}=Math
const METROS=[2,4,6,8,10,12],LADO=1.02
const letra=(x,px)=>{x.font='900 '+px+'px Rotulo,"Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle'}
function forma(clase){
 const k=crearKit(1),{de,caja,rejilla,bola,tubo}=k,[W,L,H]=[1.12,1.56,.43],y=u=>H*perfil(u)
 // Cuatro tablones, cada uno cortado un poco a su manera
 de(t.madera,'#fff6e2',()=>{for(let n=0;n<4;n++){
  const a=-W/2+n*W/4+.004,b=a+W/4-.008,d0=[.004,-.010,.007,-.005][n],d1=[.010,-.006,.012,.002][n],g=.019
  rejilla(16,4,(i,j)=>{const u=min(1,max(0,i/16)),z=-L/2+d0+(L+d1-d0)*u,q=[[a,0],[b,0],[b,-g],[a,-g]][j%4];return [q[0],max(-.02,y(u)+q[1]+.004),z]},{cierraJ:true,uv:(i,j)=>[n*1.7+i/16*L,n*.31+(j%4)*.07]})
  rejilla(1,1,(i,j)=>[i?b:a,y(1)+(j?0:-g)+.004,L/2+d1],{uv:(i,j)=>[n+i*.2,j*.02]})
 }})
 // Listones por debajo y clavos
 de(t.madera,'#fff6e2',()=>{for(const u of [.42,.93])caja(0,y(u)-.040,-L/2+L*u,W*.98,.046,.060,.003,-Math.atan((y(u+.05)-y(u-.05))/(.1*L)),0,0,(x,y,z)=>[x+u*3,z+y])})
 de(t.cromo,'#fff6e2',()=>{for(const u of [.42,.93])for(let n=0;n<4;n++)for(const s of [-1,1])bola(-W/2+(n+.5)*W/4+s*.075,y(u)+.0055,-L/2+L*u+s*.006,.0062,.0022,.0062,8)})
 if(clase==='ladrillos'){
  let n=0;const ladrillo=(x,y,z,g)=>{n++;de(t.tela,['#b5533a','#c4623f','#a84a36','#bd6a48','#cf7a52'][n*7%5],()=>caja(x+.008*sin(n*5),y,z+.006*cos(n*3),.225,.056,.108,.006,0,g+.06*sin(n*2.3)))}
  for(const s of [-1,1])for(const [u,p] of [[.93,H],[.50,0]]){const alto=y(u)-.055,c=Math.floor(alto/.058+.35);for(let i=0;i<c;i++){const z=-L/2+L*u;if(i%2)for(const q of [-1,1])ladrillo(s*.37+q*.056,.029+i*.058,z,PI/2);else for(const q of [-1,1])ladrillo(s*.37,.029+i*.058,z+q*.056,0)}}
 }else{
  // Dos cajas de refrescos boca abajo, con sus ventanas
  for(const s of [-1,1]){const x=s*.29,z=L/2-.112,hh=.318,w=.40,l=.26,c=s>0?'#d8392b':'#f2b62c'
   de(t.plastico,c,()=>{for(const q of [-1,1]){for(let i=0;i<5;i++)caja(x+q*(w/2-.008),hh/2,z-l/2+.012+i*(l-.024)/4,.016,hh,.022,.004);for(const yy of [.018,hh*.36,hh*.68,hh-.022]){caja(x+q*(w/2-.007),yy,z,.013,.034,l,.004);caja(x,yy,z+q*(l/2-.007),w,.034,.013,.004)}for(let i=0;i<6;i++)caja(x-w/2+.02+i*(w-.04)/5,hh/2,z+q*(l/2-.008),.022,hh,.016,.004)}caja(x,hh-.004,z,w,.012,l,.004)})
  }
  de(t.madera,'#fff6e2',()=>{for(const s of [-1,1])caja(s*.36,.062,-.05,.26,.115,.10,.004,0,.12*s,0,(x,y,z)=>[x,y+z])})
 }
 return k.geometria()
}
// La pintura del tablero: una flecha ancha y la ballena saltando
let pintada=null
function pintura(){
 if(pintada)return pintada;const c=document.createElement('canvas');c.width=384;c.height=512;const x=c.getContext('2d');x.fillStyle=x.strokeStyle='#fff'
 for(let i=0;i<3;i++){const y=470-i*62;x.beginPath();x.moveTo(60,y);x.lineTo(192,y-62);x.lineTo(324,y);x.lineTo(324,y-28);x.lineTo(192,y-90);x.lineTo(60,y-28);x.closePath();x.fill()}
 x.save();x.translate(196,150);x.rotate(-.42);x.scale(1.72,1.72);x.translate(-104,-82);x.beginPath();x.moveTo(168,82);x.bezierCurveTo(160,46,92,42,74,78);x.bezierCurveTo(66,84,58,80,54,66);x.bezierCurveTo(46,66,40,60,38,50);x.bezierCurveTo(30,62,28,74,34,84);x.bezierCurveTo(44,108,72,116,104,116);x.bezierCurveTo(140,116,166,106,168,82);x.fill()
 x.globalCompositeOperation='destination-out';x.beginPath();x.arc(140,78,5.4,0,7);x.fill();x.lineWidth=5;x.beginPath();x.arc(140,86,20,.5,1.7);x.stroke();x.restore()
 // Gastada por las ruedas: se come por el centro y por las vetas
 x.globalCompositeOperation='destination-out';let s=7;const r=()=>(s=s*16807%2147483647)/2147483647
 for(let i=0;i<620;i++){const u=r(),px=192+(r()+r()-1)*(r()<.55?70:190);x.globalAlpha=.25+.5*r();x.fillRect(px,r()*512,1.4+2.2*r(),8+46*u)}
 for(let i=1;i<4;i++){x.globalAlpha=1;x.fillRect(i*96-2,0,4,512)}
 pintada=new T.CanvasTexture(c);pintada.anisotropy=8;pintada.colorSpace=T.SRGBColorSpace;return pintada
}
function capaPintada(){
 const n=16,P=[],U=[],I=[],[W,L,H]=[1.10,1.52,.43];for(let i=0;i<=n;i++)for(const s of [0,1]){const u=i/n;P.push((s-.5)*W,H*perfil(.013+u*.974)+.0062,-L/2+L*u);U.push(1-s,u);if(i<n){const a=i*2+s;if(!s)I.push(a,a+2,a+1);else I.push(a,a+1,a+2)}}
 // Dos triángulos por tramo
 I.length=0;for(let i=0;i<n;i++){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g
}
// Lo que oscurece el suelo debajo, aunque no le dé el sol.
function penumbra(){
 const c=document.createElement('canvas');c.width=96;c.height=128;const x=c.getContext('2d'),im=x.createImageData(96,128);for(let j=0;j<128;j++)for(let i=0;i<96;i++){const u=i/95,v=1-j/127,X=max(0,abs(u-.5)-.36)/.14,Z=v<.16?(.16-v)/.16:v>.84?(v-.84)/.16:0,b=max(0,1-hypot(X,Z)),k=.60*b*b*(3-2*b)*(1-.40*v);im.data[(j*96+i)*4+3]=255*k}x.putImageData(im,0,0)
 const t=new T.CanvasTexture(c),m=new T.MeshBasicMaterial({map:t,color:'#000000',transparent:true,depthWrite:false});m.color.set('#1c130c');return m
}
export function crearRampas(scene){
 const grupo=new T.Group();grupo.name='Rampas';scene.add(grupo)
 const formas={},tela=telaBici('#ffffff','#ef5b3f'),capa=capaPintada(),base=r=>floorAt(r.x-sin(r.giro)*(r.largo/2+.12),r.z-cos(r.giro)*(r.largo/2+.12))
 const sitio=(r,d,l)=>{const s=sin(r.giro),c=cos(r.giro),D=r.largo/2+d;return [r.x+s*D+c*l,r.z+c*D-s*l]}
 const oscuro=penumbra(),huella=new T.PlaneGeometry(1.46,1.62).rotateX(-PI/2).rotateY(PI).translate(0,0,.17)
 const mallas=rampas.map(r=>{
  const g=new T.Group();g.name='Rampa '+r.id;g.position.set(r.x,base(r),r.z);g.rotation.y=r.giro;grupo.add(g)
  const m=new T.Mesh(formas[r.clase]??=forma(r.clase),tela);m.name='Tablones';m.castShadow=m.receiveShadow=true;g.add(m)
  const mat=new T.MeshLambertMaterial({map:pintura(),color:r.color,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mat.onBeforeCompile=deshace
  const p=new T.Mesh(capa,mat);p.name='Pintura';p.receiveShadow=true;g.add(p)
  const o=new T.Mesh(huella,oscuro);o.name='Penumbra';o.position.set(r.x,g.position.y+.010,r.z);o.rotation.y=r.giro;o.renderOrder=1;grupo.add(o);return g})
 // Las estacas: un tablilla blanca con los metros, de cara a quien viene
 {const k=crearKit(.8),P=[],N=[],U=[],I=[],c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');METROS.forEach((n,i)=>{const X=(i%3)*170,Y=Math.floor(i/3)*128;x.fillStyle='#fbf3df';x.fillRect(X,Y,170,128);x.strokeStyle='#2a62a8';x.lineWidth=7;x.strokeRect(X+11,Y+11,148,106);x.fillStyle='#20508f';letra(x,96);x.fillText(n,X+85,Y+70)})
  for(const r of rampas)METROS.forEach((n,i)=>{const [X,Z]=sitio(r,n,-LADO),y=floorAt(X,Z),incl=.05*sin(i*7+r.x),m=new T.Matrix4().compose(new T.Vector3(X,y,Z),new T.Quaternion().setFromEuler(new T.Euler(0,r.giro+.10*sin(i*3+r.z),incl,'YXZ')),new T.Vector3(1,1,1))
   k.en(m,()=>{k.de(t.madera,'#fff6e2',()=>{k.caja(0,.19,.013,.034,.48,.018,.002,0,0,0,(x,y,z)=>[y,x+z]);k.caja(0,.375,0,.290,.206,.013,.004,0,0,0,(x,y,z)=>[x,y])})})
   const v=new T.Vector3(),o=P.length/3,q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const [a,b] of q){v.set(-a*.138,.375+b*.096,-.0074).applyMatrix4(m);P.push(v.x,v.y,v.z);v.set(0,0,-1).transformDirection(m);N.push(v.x,v.y,v.z);const u0=(i%3)*170/512,v0=1-(Math.floor(i/3)+1)*.5;U.push(u0+(a+1)/2*.332,v0+(b+1)/2*.5)}I.push(o,o+2,o+1,o,o+3,o+2)})
  const g=k.geometria(),e=new T.Mesh(g,tela);e.name='Estacas';e.castShadow=e.receiveShadow=true;grupo.add(e)
  const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('normal',new T.Float32BufferAttribute(N,3));h.setAttribute('uv',new T.Float32BufferAttribute(U,2));h.setIndex(I)
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const mt=new T.MeshLambertMaterial({map:tx,side:T.DoubleSide,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.20});mt.onBeforeCompile=s=>{deshace(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n if(!gl_FrontFacing)diffuseColor.rgb=vec3(.50,.34,.19);').replace('#include <emissivemap_fragment>','if(gl_FrontFacing)totalEmissiveRadiance*=texture2D(emissiveMap,vEmissiveMapUv).rgb;else totalEmissiveRadiance*=0.;')};mt.customProgramCacheKey=()=>'estaca';const l=new T.Mesh(h,mt);l.name='Metros';l.receiveShadow=true;grupo.add(l)
  grupo.userData.repinta=()=>{tx.needsUpdate=true}}
 // La banderita del récord: una por rampa, y salta de sitio cuando se mejora
 const palo=new T.CylinderGeometry(.0105,.0125,1.12,8).translate(0,.56,0),paño=new T.PlaneGeometry(.46,.26,12,1).translate(.24,.965,0),madera=new T.MeshLambertMaterial({color:'#c79a62'});madera.onBeforeCompile=deshace
 const banderas=rampas.map(r=>{
  const g=new T.Group();g.name='Récord '+r.id;g.visible=false;const a=new T.Mesh(palo,madera);a.castShadow=true;const c=document.createElement('canvas');c.width=192;c.height=108;const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
  const mt=new T.MeshLambertMaterial({map:tx,side:T.DoubleSide,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.16}),u={uT:{value:0}};mt.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u);s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float f=(position.x-.01)/.46;transformed.z+=sin(f*7.-uT*6.)*.032*f;transformed.y-=f*f*.026;')
   // El número se lee por las dos caras.
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec2 dUv=gl_FrontFacing?vMapUv:vec2(1.-vMapUv.x,vMapUv.y);diffuseColor*=texture2D(map,dUv);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=texture2D(emissiveMap,dUv).rgb;')};mt.customProgramCacheKey=()=>'banderita'
  const b=new T.Mesh(paño,mt);b.castShadow=true;g.add(a,b);grupo.add(g);return {r,g,c,tx,u,d:0,de:0,t:9,giro:0}})
 function clava(i,d,color,texto,anima=false){
  const b=banderas[i];if(!b)return;b.de=b.g.visible?b.d:0;b.d=d;b.t=anima?0:9;b.g.visible=true
  const x=b.c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,192,108);x.fillStyle='#fff6e2';x.fillRect(0,0,14,108);letra(x,58);x.fillText(texto,104,58);b.tx.needsUpdate=true;coloca(b,1)}
 function coloca(b,u){const e=u*u*(3-2*u),d=b.de+(b.d-b.de)*e,[x,z]=sitio(b.r,d,LADO),y=floorAt(x,z);b.g.position.set(x,y-.045+(u<1?.9*sin(PI*u):0),z);b.g.rotation.set(u<1?-.5*sin(PI*u*2):0,b.r.giro+.30,b.giro)}
 // El tablero cede al subir y se queda vibrando cuando se sale volando.
 const cede=rampas.map(()=>({x:0,v:0}))
 return {grupo,mallas,banderas,clava,sitio,golpe(i,f){if(cede[i])cede[i].v+=f},
  tick(dt,tt,p){const h=min(dt,1/40);cede.forEach((c,i)=>{if(!c.v&&!c.x)return;c.v+=(-620*c.x-13*c.v)*h;c.x+=c.v*h;if(abs(c.x)<.0004&&abs(c.v)<.01)c.x=c.v=0;mallas[i].scale.y=1-max(-.10,min(.10,c.x*1.5));mallas[i].rotation.x=c.x*.35})
   for(const b of banderas){if(!b.g.visible)continue;b.u.uT.value=tt;if(b.t<2){const antes=b.t;b.t+=dt;const u=min(1,b.t/.62);b.giro=b.t>.62?.34*exp(-6*(b.t-.62))*sin((b.t-.62)*34):0;coloca(b,u);if(antes<.62&&b.t>=.62)b.alClavar?.()}}
   if(p)for(const g of mallas)g.visible=hypot(g.position.x-p.x,g.position.z-p.z)<130}}
}
