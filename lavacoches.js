import * as T from 'three'

// El croquis de la guía sitúa el servicio en el codo de la calle.
// La foto 1-02_lavacoche1 fija el alzado. No da el rumbo ni la escala.
// El vuelo del 3 de julio sitúa la solera con las franjas transversales
// al final del ramal, junto a las bóvedas. Se conserva el rótulo de la web.
export const lavado={x:138.56,z:211.96}
const {x:X,z:Z}=lavado,H=2.19,ancho=9.6,pi=Math.PI
export const cochesLavado=[
 {plaza:161,cx:X+2.99,cz:Z+2.15,angulo:pi-.337,tipo:1,color:'#c42c25',lado:1,grifo:1.55,nombre:'compacto'},
 {plaza:164.6,cx:X+2.65,cz:Z-2.31,angulo:pi-.246,tipo:0,color:'#e34328',lado:-1,grifo:-1.84,nombre:'utilitario'}
]
const azar=i=>{const n=Math.sin(93.7*i+1.79)*34891;return n-Math.floor(n)}
function pintura(canvas){
 const {g,tex}=canvas(2048,480)
 const cal=g.createLinearGradient(0,0,0,480)
 for(const [d,c] of [[0,'#fffef1'],[.47,'#f8f6e8'],[.81,'#e1e9de'],[1,'#96bbc0']])cal.addColorStop(d,c)
 g.fillStyle=cal;g.fillRect(0,0,2048,480)
 const rotulos=['LAVACOCHES','WAGEN WASCHEN','LAVAGE DE VOITURES','CAR WASH']
 for(let k=0;k<4;k++){
   const x=512*k
   g.fillStyle='#56645536';g.fillRect(x,0,21,480);g.fillRect(x+491,0,21,480)
   g.fillStyle='#f9fff47d';g.fillRect(x,1,512,7)
   const txt=rotulos[k],espacio=Math.min(35,454/txt.length)
   g.textAlign='center';g.fillStyle='#182a2d';g.font='1000 48px Arial, sans-serif';g.lineWidth=1.5;g.strokeStyle=g.fillStyle
   for(let j=0;j<txt.length;j++){
     const u=x+256+(j-(txt.length-1)/2)*espacio,v=76+azar(k*81+j)*3
     g.strokeText(txt[j],u,v,espacio-2);g.fillText(txt[j],u,v,espacio-2)
   }
 }
 for(let i=0;i<14400;i++){
   const u=azar(i)*2048,v=azar(i+17289)*480
   g.fillStyle=i%2?'#ffffff49':'#6d867c15'
   g.fillRect(u,v,1+azar(i+399)*4,i<220&&v>175?azar(i+31)*140:2)
 }
 return new T.MeshLambertMaterial({map:tex,emissive:0x151617})
}
function solera(canvas){
 const {g,tex}=canvas(1024,768)
 g.fillStyle='#9faaa3';g.fillRect(0,0,1024,768)
 const mancha=(x,y,w,h,color)=>{
   g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,pi*2);g.fill()
 }
 for(let i=0;i<6500;i++){
   const u=azar(i)*1024,v=azar(i+329)*768
   mancha(u,v,azar(i+912)*(i<1400?36:4),azar(i+12)*4,i%2?'#fcf2d627':'#3e544e24')
 }
 for(const x of [271,749]){
   // Láminas de agua bajo cada coche. El reflejo se rompe en vetas al secarse.
   for(let i=0;i<140;i++){
     const v=135+azar(i)*480
     mancha(x+(azar(i+324)-.5)*294,v,33+azar(i+790)*103,azar(i+19)*29,'#668b9e6d')
   }
   mancha(x,324,113,219,'#304d55ad')
   for(let i=0;i<390;i++){
     const dx=(azar(i+613)-.5)*363,v=132+azar(i+143)*463
     const c=Math.abs(dx)<121&&v<548?i%3?'#1f373c75':'#b53e2b53':'#d0edf471'
     mancha(x+dx+.14*(v-320),v,azar(i+37)*23,azar(i+623)*3.1,c)
   }
 }
 for(let j=0;j<5;j++){
   g.fillStyle='#58666075';g.fillRect(j*256-1,0,2,768)
   if(j<3)g.fillRect(0,j*256-1,1024,2)
 }
 return new T.MeshPhongMaterial({map:tex,specular:0x6a939f,shininess:27})
}
export function crearLavacoches({frame,block,box,cyl,hit,canvas,quad}){
 frame(X,Z,-pi/2,()=>{
   const hierro=0x465659,cromo=0xb6c1bd
   block(0,0,ancho,.185,H,0xeaece1)
   quad(pintura(canvas),0,.065+H/2,.095,ancho,H)
   for(let i=-2;i<=2;i++){
     box(i*2.4,1.235,0,.151,2.38,.249,0xf6f6eb)
     box(i*2.4,2.411,0,.168,.044,.269,0xe4e8d8)
   }
   box(0,.01,3.54,ancho,.126,7.23,0xb7b6a8)
   quad(solera(canvas),0,.076,3.54,ancho,7.21,0,0,0,1,1,-pi/2)
   for(const s of [-1,1]){
     box(s*4.77,.102,3.498,.061,.084,6.897,0xd4ceba)
     // Desagüe enrasado y regueros.
     box(s*2.38,.082,5.69,3.96,.012,.22,hierro)
     for(let k=0;k<63;k++)box(s*2.38-1.947+k*.0628,.09,5.69,.029,.009,.207,0x899490)
     for(const a of [-1,1])box(s*2.38,.093,5.69+a*.104,3.96,.011,.02,cromo)
   }
   // Paños de lona, retornos blancos y bastidores abiertos visibles en la foto 70.
   // Dejar libre el paso de una manguera a la otra.
   box(7.54,.009,3.54,5.48,.126,7.23,0xb7b6a8)
   block(7.54,0,5.48,.164,2.185,0xf5f1e7)
   for(const u of [-4.84,4.84,10.26]){
    block(u,1.187,.125,2.375,2.184,0xf7f5eb)
    for(const z of [.05,2.41,7.032]){
     cyl(u,1.482,z,.043,2.91,cromo)
     cyl(u,.143,z,.083,.167,hierro)
    }
    hit(u,7.032,.128,.128,2.92)
    cyl(u,2.889,3.541,.042,7.073,cromo,pi/2)
    box(u,2.31,4.695,.056,.047,4.68,cromo)
    for(let i=0;i<24;i++){
     const v=i/23,h=2.119-.039*Math.sin(v*pi)
     box(u+.034*Math.sin(14*v),2.27-h/2,2.505+i*.191,.051,h,.201,[0xbc3c45,0xdc4b54,0xd54750,0xca404b][i%4])
     if(i%4===0)cyl(u,2.283,2.505+i*.191,.016,.076,hierro)
    }
    hit(u,4.7,.105,4.647,2.31)
   }
   for(const u of [-2.4,2.4,7.55]){
    cyl(u,2.89,7.032,.036,u>5?5.4:4.88,cromo,0,pi/2)
    cyl(u,2.72,1.52,.033,2.78,cromo,pi/2)
    cyl(u,2.496,.153,.045,.528,cromo)
    cyl(u,2.574,2.856,.026,.29,hierro)
   }
   for(let j=0;j<57;j++)box(5.61+j*.067,.08,5.714,.053,.015,.201,hierro)
   for(const {grifo,lado} of cochesLavado){
     const u=-grifo
     cyl(u,1.18,.142,.074,.099,hierro,pi/2)
     cyl(u,1.18,.245,.031,.196,0xb48343,pi/2)
     cyl(u,1.262,.265,.022,.128,cromo)
     box(u,1.33,.265,.156,.033,.036,0xcb4332)
     cyl(u,1.27,.343,.033,.191,0xb48343)
     cyl(u,1.37,.343,.04,.06,cromo)
     for(const y of [.76,1.02])box(u+lado*.43,y,.19,.09,.04,.198,hierro)
   }
   // Cubo esmaltado y esponja al pie del muro, fuera del paso de los coches.
   const u=-4.26
   cyl(u,.252,.58,.174,.35,0x298591)
   cyl(u,.423,.58,.184,.023,0xd5eee6)
   cyl(u,.434,.58,.162,.013,0x7ad0df)
   box(u,.459,.62,.178,.073,.117,0xffcf56,-.27)
   hit(u,.58,.327,.327,.47)
 })
 // Las marcas del vuelo siguen por delante de las cocheras.
 frame(172.86,216.76,.031,()=>{
   for(let i=-2;i<=2;i++)box(i*2.92,.053,0,.084,.013,5.37,0xf4eeda)
 })
}

// Dos tomas independientes. Dejar la boquilla colgada en reposo y resolver
// la curva sólo mientras una mano la desplaza. Sin geometría nueva por fotograma.
export function mangueras(scene,player){
 const vec=(...a)=>new T.Vector3(...a),vertical=vec(0,1,0),eje=vec(0,0,1)
 const raiz=new T.Group(),goma=new T.MeshLambertMaterial({color:0x9c422b})
 raiz.name='Mangueras del lavacoches';scene.add(raiz)
 const pieza=new T.CylinderGeometry(1,1,1,7)
 function tubo(parent,mat,r,h,z=0){
   const b=new T.Mesh(pieza,mat)
   b.scale.set(r,h,r);b.rotation.x=pi/2;b.position.z=z
   parent.add(b);return b
 }
 const matriz=new T.Matrix4(),giro=new T.Quaternion(),dir=vec(),medio=vec(),escala=vec()
 const partes=30
 const metal=new T.MeshLambertMaterial({color:0xbacdc8}),negro=new T.MeshLambertMaterial({color:0x253b40})
 const sitios=cochesLavado.map(c=>{
   const pico=new T.Group(),latiguillo=new T.InstancedMesh(pieza,goma,partes)
   raiz.add(pico,latiguillo)
   latiguillo.frustumCulled=false
   tubo(pico,negro,.027,.161)
   tubo(pico,metal,.02,.168,.126);tubo(pico,negro,.026,.057,.199)
   tubo(pico,metal,.023,.04,-.083)
   const z=Z+c.grifo
   const puntos=[vec(X+.343,1.39,z),vec(X+.362,1.95,z),vec(X+.52,2.025,z-.197*c.lado),
     vec(X+.78,1.18,z-.373*c.lado),vec(),vec(),vec(),vec(),vec()]
   return {c,pico,latiguillo,puntos,linea:new T.CatmullRomCurve3(puntos),gancho:vec(X+.26,.917,z-.43*c.lado)}
 })
 const chorro=new T.Group(),palma=vec(),impacto=vec(),punta=vec(),chorrear=vec(),antes=vec(),ahora=vec()
 raiz.add(chorro)
 const agua=new T.MeshBasicMaterial({color:0xc9f9ff,transparent:true,opacity:.58,depthWrite:false})
 const hilo=tubo(chorro,agua,.012,1)
 const burbujas=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),agua,146)
 burbujas.frustumCulled=false;chorro.add(burbujas)
 function mojar(c,pico,t){
   // Barrer desde la aleta delantera al portón. El punto de impacto
   // se mide en ejes del coche para respetar el ángulo de aparcamiento.
   const s=c.lado,a=c.angulo,u=1.12*Math.cos((t-.45)*2.63),h=.79+.45*Math.sin(5.42*t+.43)
   const v=s*((c.tipo?.875:.83)-Math.max(0,h-.95)*.37)
   impacto.set(c.cx+u*Math.cos(a)-v*Math.sin(a),h,c.cz+v*Math.cos(a)+u*Math.sin(a))
   chorrear.subVectors(impacto,pico.position).normalize()
   pico.quaternion.setFromUnitVectors(eje,chorrear)
   punta.copy(pico.position).addScaledVector(chorrear,.222)
   hilo.position.lerpVectors(punta,impacto,.5);hilo.quaternion.setFromUnitVectors(vertical,chorrear)
   hilo.scale.y=punta.distanceTo(impacto)
   for(let j=0;j<burbujas.count;j++){
     const fase=(azar(j+195)+t*(j<72?4.8:2.55))%1
     const r=azar(j+46)*pi*2,R=(.025+.144*azar(j+88))*fase
     if(j<72){
       medio.lerpVectors(punta,impacto,fase)
       medio.y+=Math.sin(r)*R+.12*fase*(1-fase)
       medio.x+=Math.cos(r)*R
     }else{
       medio.copy(impacto)
       medio.x+=2.1*R*Math.cos(r);medio.z-=s*(.035+1.84*R)
       medio.y+=Math.sin(r)*R+.82*fase*(.83-fase)
     }
     escala.setScalar((.009+azar(j+23)*.026)*(1-fase*.64))
     if(j<72)escala.y*=2.6
     burbujas.setMatrixAt(j,matriz.compose(medio,hilo.quaternion,escala))
   }
   burbujas.instanceMatrix.needsUpdate=true
 }
 let anterior
 function mover(o,accion){
   const {pico,gancho,puntos:q,linea,latiguillo,c}=o,s=c.lado
   const f=accion?.agarre||0
   pico.position.copy(gancho);pico.quaternion.setFromUnitVectors(eje,vertical)
   if(f){
     player.limbs[0].palma.getWorldPosition(palma)
     pico.position.lerp(palma,f)
     if(f>.99){
       chorro.visible=true;mojar(c,pico,accion.t)
     }
   }
   q[8].set(0,0,-.093).applyQuaternion(pico.quaternion).add(pico.position)
   const d=q[8].x-X,z=gancho.z
   q[4].set(X+.75+f*.23,.165,z-s*.08)
   q[5].set(X+.49+f*d*.41,.115,z-s*(.21+f*.42))
   q[6].set(X+.32+f*d*.69,.144,z-s*(.19+f*.48))
   q[7].copy(q[8]);q[7].y=.387;q[7].x+=.119-.16*f
   linea.getPoint(0,antes)
   for(let i=0;i<partes;i++){
     linea.getPoint((i+1)/partes,ahora)
     dir.subVectors(ahora,antes)
     escala.set(.017,dir.length()+.005,.017)
     giro.setFromUnitVectors(vertical,dir.normalize())
     latiguillo.setMatrixAt(i,matriz.compose(medio.lerpVectors(antes,ahora,.5),giro,escala))
     antes.copy(ahora)
   }
   latiguillo.instanceMatrix.needsUpdate=true
 }
 for(const o of sitios)mover(o,null)
 chorro.visible=false
 return (accion,cam)=>{
   raiz.visible=Math.abs(cam.position.x-X)<55&&Math.abs(cam.position.z-Z)<55
   const actual=accion?.coche
   if(!anterior&&!actual)return
   chorro.visible=false
   for(const o of sitios)if(o.c===actual||o.c===anterior)mover(o,o.c===actual?accion:null)
   anterior=actual
 }
}
