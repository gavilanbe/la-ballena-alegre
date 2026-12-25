import {mesasAzules,haySilla,pilaresToldo,palmaBar} from './terraza-poniente.js'
import {dentroAgua,enCesped,cierreAgua,hamacasAgua,brezos,quitasoles,arcosAgua,aparcabicis,bancosDeAgua} from './recinto.js'
import {lavado} from './lavacoches.js'
import {sobreAcera} from './almacenes.js'
import {sueloAcampada,cierresParcelas} from './acampada.js'
import {sueloDeporte,colisionesPistas} from './pistas.js'
import {cota} from './relieve.js'
import {alzaRampa} from './rampas.js'
import {vallasPlaya} from './perimetro.js'
import {fuentes,enFuente,sueloFuente} from './fuente.js'
import {cuerdaN5} from './lindes.js'
import {callesN,esTierraN5} from './n5.js'
import {sueloPiscina} from './piscina.js'
import {choques} from './alrededores.js'
import {nivelAlcorque} from './alcorque.js'
import {crasas,shoreline,forest,buildings,cabins,cars,lots,poolOutline,courts} from './model.js'
import {Vector3} from 'three'
const {cos,sin,abs,min,max,sqrt,hypot,floor}=Math
export const clamp=(n,a,b)=>max(a,min(b,n))
export const mix=(a,b,f)=>a+(b-a)*f
export function angle(a,b,f){return a+Math.atan2(sin(b-a),cos(b-a))*f}
const bins=new Map(),cell=(x,z)=>floor(z/10)*1024+floor(x/10)
export function add(x,z,w,d,a=0,h=4,round=false){
 let r=hypot(w/2,d/2)+1.4
 // Lo delgado no frena a la cámara de paseo. 1: ni se nota, o se deshace al ponerse delante; 2: un pilar, que puede llegar a tapar.
 let body={x,z,w:w*.5,d:d*.5,c:cos(a),s:sin(a),h,round,fino:round&&w<.25?1:max(w,d)<.34?2:9}
 for(let i=floor((x-r)/10);i<=floor((x+r)/10);i++)for(let j=floor((z-r)/10);j<=floor((z+r)/10);j++){
 let k=i+j*1024;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(body)
 }
 return body
}
export function quitar(body){for(const l of bins.values()){const i=l.indexOf(body);if(i>=0)l.splice(i,1)}}
function tree(x,z,r,h=8){return add(x,z,2*r,2*r,0,h,true)}
function wall(x,z,X,Z,h,w=.075){add((X+x)/2,(Z+z)/2,hypot(X-x,Z-z),w,Math.atan2(Z-z,X-x),h)}
// Los troncos tampoco: se deshacen al ponerse entre la lente y quien juega (`asomar`, en arboles.js).
for(let [x,z,r] of forest)tree(x,z,.11+.028*r).fino=1
// Las pitas pinchan: se rodean.
for(const [x,z,r,h] of crasas)tree(x,z,r,h)
for(let b of [...buildings,...cabins])if(!b.bungalo&&![287,221.4,241].includes(b[0]))add(...b,b[0]===188.5?22:b[2]<8?2.8:4)
cierresParcelas(add)
for(let c of cars)add(...c,c.alto+c.base)
for(let {bounds:[x,z,X,Z],partial,side} of lots.filter(l=>!l.lev&&!l.cruce)){let k=side==='S'?z:Z,h=partial?.59:.9
 if(side!=='W')wall(x,z,x,Z,h,.39);if(side!=='E')wall(X,z,X,Z,h,.39);if(side!=='N')wall(x,z,X,z,h,.39);if(side!=='S')wall(x,Z,X,Z,h,.39)}
for(const [a,b] of cierreAgua)wall(...a,...b,1.29,.138)
for(const [a,b] of bancosDeAgua)wall(...a,...b,.971,.69)
for(const {poste,z} of arcosAgua)tree(poste,z,.048,2.36)
for(const x of aparcabicis)add(x,404.11,.53,1.74,0,1.15)
add(249.24,409.44,2.15,.22,-.46,2.29)
add(249.77,410.12,2.35,.89,-.46,.76)
for(const [x,z] of [...brezos,...quitasoles])tree(x,z,.072,2.56)
for(let [x,u] of vallasPlaya)wall(x,455.8,u,455.8,1.09)
for(let x of [153,220,289,387,457,547])for(let s of [-1,1]) add(x+s*2,455,.33,2.4,0,1.48)
for(let q of [[246,242,.85,.85],[251.88,242.12,.83,.88],[250.2,242.38,.8,1.72],[249.5,240.82,.8,1.7],[248.84,239.14,.91,1.61],[181,159,.28],[193.8,159,.28]])tree(...q)
// La peana de las fuentes: bloque trasero, tambor del desagüe y columna.
for(const f of fuentes){
 const atras=enFuente(f,0,0,-.14),taza=enFuente(f,0,0,.255),h=f.base-cota(f.x,f.z)
 add(atras.x,atras.z,.66,.40,f.a,h+.28);tree(taza.x,taza.z,.225,h+.37);tree(f.x,f.z,.16,h+1.52)
}
for(const {placa:t} of callesN)tree(t.x,t.z,t.pie*.78,t.alto+t.ancho/2)
for(let x of [230,239.8])add(x,192,.35,6,0,1.12)
for(let x of [231.7,235.1,238.4])add(x,192.4,.48,1.68,0,1.28)
for(let x of [185.4,199.8,214.2,223.4])add(x,220.3,2.24,.5,0,.57)
for(let x of [266.5,270,273.5,277])for(let z of [398.3,401.3])tree(x,z,.87,.96)
for(const [x,z] of mesasAzules){
 tree(x,z,.88,.966)
 for(let i=0;i<4;i++)if(haySilla(x,z,i))tree(x+.918*sin(i*Math.PI/2),z+.918*cos(i*Math.PI/2),.204,1.02)
}
for(const x of pilaresToldo)for(const z of [394.86,400.66])tree(x,z,.047,3.33)
tree(...palmaBar,.276,6.6)
for(const [x,z,a] of hamacasAgua)add(x,z,.745,1.98,a,.65)


add(cuerdaN5.x,cuerdaN5.z,1.14,.043,0,1.24)
add(256.86,250.15,1.92,.1,0,2.14)
colisionesPistas(add)
for(const c of choques)add(...c)
for(let [x,z,w,d,a] of courts){
 let p=(u,v)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)]
 for(let k of [-1,1]){
 wall(...p(-w/2,k*d/2),...p(w/2,k*d/2),3.7)
 for(let s of [-1,1])wall(...p(k*w/2,s*d/2),...p(k*w/2,s*1.72),3.7)
 }
}
const none=[]
export function resolve(p,y=0,r=.29,lente=0){
 // Los obstáculos están medidos desde el suelo local.
 if(y>0)y-=cota(p.x,p.z)
 let hit=false
 for(let b of bins.get(cell(p.x,p.z))||none){
 if(b.h<y+.04||b.fino<=lente)continue
 let x=(p.x-b.x)*b.c+(p.z-b.z)*b.s,z=(p.z-b.z)*b.c-(p.x-b.x)*b.s
 if(abs(x)>b.w+r||abs(z)>b.d+r)continue
 if(b.round){
 let d=hypot(x,z)
 if(d>=r+b.w)continue
 // Un pin del plano puede coincidir exactamente con el centro de un tronco.
 if(d<1e-8){x=0;z=r+b.w}
 else{x*=((b.w+r)/d-1);z*=((b.w+r)/d-1)}
 }else{
 let u=b.w+r-abs(x),v=b.d+r-abs(z)
 if(u<v){x=(x<0?-1:1)*u;z=0}else{x=0;z=(z<0?-1:1)*v}
 }
 hit=true;p.x+=x*b.c-z*b.s;p.z+=x*b.s+z*b.c
 }
 p.x=clamp(p.x,11,626);p.z=clamp(p.z,-23,601)
 return hit
}
// La pinaza necesita solo el primer contacto a ras de suelo. En lugar
// de buscar los obstáculos desde cada punto, recorrer las huellas de
// los obstáculos que cruzan el trozo. Los centros quedan en la misma
// cuadrícula de resolve, incluso si se parte entre dos celdas de 10 m.
export function marcarSuelo(mapa,ix,iz,n,paso,r){
 const x0=ix+.5,z0=iz+.5
 const i1=floor((x0+n-1)*paso/10),j1=floor((z0+n-1)*paso/10)
 mapa.fill(0)
 for(let j=floor(z0*paso/10);j<=j1;j++)for(let i=floor(x0*paso/10);i<=i1;i++){
  const lista=bins.get(i+j*1024)
  if(!lista)continue
  for(const b of lista){
   if(b.h<.04||b.fino<=0)continue
   const w=b.w+r,d=b.d+r,ancho=abs(b.c)*w+abs(b.s)*d,alto=abs(b.c)*d+abs(b.s)*w
   const u0=max(0,floor((b.x-ancho)/paso-x0)),u1=min(n-1,Math.ceil((b.x+ancho)/paso-x0))
   if(u0>u1)continue
   const v0=max(0,floor((b.z-alto)/paso-z0)),v1=min(n-1,Math.ceil((b.z+alto)/paso-z0))
   for(let v=v0;v<=v1;v++){
    const Z=(z0+v)*paso
    if(floor(Z/10)!==j)continue
    const dz=Z-b.z
    for(let u=u0;u<=u1;u++){
     const k=v*n+u,X=(x0+u)*paso
     if(mapa[k]||floor(X/10)!==i)continue
     const dx=X-b.x,x=dx*b.c+dz*b.s,z=dz*b.c-dx*b.s
     if(abs(x)<=w&&abs(z)<=d&&(!b.round||hypot(x,z)<w))mapa[k]=1
    }
   }
  }
 }
}
const sample=new Vector3()
// `lente`: el brazo de la cámara de paseo, que pasa de largo por troncos y postes (1) y por pilares (2).
export function boom(start,end,radio=.14,lente=0){
 let l=start.distanceTo(end)
 // Incluir el último tramo y acotar el primer contacto. Así el zoom
 // no salta en escalones de 22 cm al avanzar junto a una pared.
 for(let y=.2;y<l+.2;y+=.2){
  sample.lerpVectors(start,end,min(y/l,1))
  if(!resolve(sample,sample.y,radio,lente))continue
  let a=y-.2,b=min(l,y)
  for(let i=0;i<5;i++){
   const k=(a+b)*.5
   sample.lerpVectors(start,end,k/l)
   if(resolve(sample,sample.y,radio,lente))b=k
   else a=k
  }
  return max(.22,a-.032)
 }
 return l
}
function inside(x,z,p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 let [a,b]=p[i],[c,d]=p[j]
 if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function coast(x){
 for(let i=1;i<shoreline.length;i++){
 let [X,Z]=shoreline[i], [u,v]=shoreline[i-1]
 if(X>=x)return mix(v,Z,(x-u)/(X-u))}
 return 533
}
export function vaso(x,z){
 if(x<238||x>335||z<412||z>443)return 0
 if(x<278){
  const grande=x>248,u=x-(grande?263.25:242),v=z-(grande?421.55:420.5)
  return abs(u*.998-v*.062)<(grande?12.5:3.3)&&abs(v*.998+u*.062)<(grande?6.17:3.36)?(grande?1:2):0
 }
 if(hypot(x-296,z-421.6)<7.16)return 3
 if(hypot(x-309,z-440.34)<2.16)return 4
 return inside(x,z,poolOutline)?5:0
}
export function pool(x,z){return vaso(x,z)!==0}
// La piedra que corona las piscinas sobresale de la solera (rim, en piscina.js).
export function coronacion(x,z){
 if(x<238||x>335||z<412||z>443)return false
 if(x<278){
  const grande=x>248,ancho=grande?.271:.249,u=x-(grande?263.25:242),v=z-(grande?421.55:420.5)
  return abs(u*.998-v*.062)<(grande?12.5:3.3)+ancho&&abs(v*.998+u*.062)<(grande?6.2:3.375)+ancho
 }
 if(hypot(x-296,z-421.6)<7.5)return true
 return x>306&&poolOutline.some((a,i)=>dist(x,z,a,poolOutline[(i+1)%poolOutline.length])<.317)
}
import {firme,grounds,dist,explanadaAgua} from './model.js'
// La pinaza consulta miles de cotas en cada salto. Por franja de 10 m
// solo cuentan los lados del recinto que puede cortar el rayo horizontal.
const bordes=new Map(),roadIndex=new Map()
for(let i=0,j=grounds.length-1;i<grounds.length;j=i++){
 const [a,b]=grounds[i],[c,d]=grounds[j]
 if(b===d)continue
 const lado={a,b,dx:c-a,dz:d-b,desde:min(b,d),hasta:max(b,d)}
 for(let k=floor(lado.desde/10);k<=floor(lado.hasta/10);k++){
  if(!bordes.has(k))bordes.set(k,[])
  bordes.get(k).push(lado)
 }
}
for(const [a,b,r,y] of firme){
 const dx=b[0]-a[0],dz=b[1]-a[1]
 const tramo={x:a[0],z:a[1],dx,dz,l2:dx*dx+dz*dz||1,r,y}
 for(let i=floor((min(a[0],b[0])-r)/10);i<=floor((max(a[0],b[0])+r)/10);i++)
 for(let j=floor((min(a[1],b[1])-r)/10);j<=floor((max(a[1],b[1])+r)/10);j++){
 let k=i+1024*j;if(!roadIndex.has(k))roadIndex.set(k,[]);roadIndex.get(k).push(tramo)
 }
}
function terrain(x,z){
 let dentro=false
 for(const l of bordes.get(floor(z/10))||none){
  if(z>=l.desde&&z<l.hasta&&x<l.dx*(z-l.b)/l.dz+l.a)dentro=!dentro
 }
 let h=dentro?-.017:-.078
 for(const f of roadIndex.get(cell(x,z))||none){
  if(f.y<=h)continue
  const u=x-f.x,v=z-f.z,t=min(1,max(0,(u*f.dx+v*f.dz)/f.l2))
  if(hypot(u-f.dx*t,v-f.dz*t)<f.r)h=f.y+.007
 }
 return h
}
import {sueloAseos} from './aseos.js'
import {sueloInterior} from './entradas.js'
import {montar,sueloEscenario} from './escenario.js'
import {sueloParques} from './parques.js'
montar(add)
export function floorAt(x,z){return sueloFuente(x,z)??cota(x,z)+nivelLocal(x,z)+alzaRampa(x,z)}
export function nivelLocal(x,z){
 const deporte=sueloDeporte(x,z);if(deporte!=null)return deporte
 const piso=sueloAcampada(x,z);if(piso!=null)return piso
 const nivel=sueloAseos(x,z);if(nivel!=null)return nivel
 const recinto=sueloInterior(x,z)??sueloEscenario(x,z)??sueloParques(x,z);if(recinto!=null)return recinto
 if(z>511&&z<573&&abs(x-159.55)<5)return -.045+min(1,(z-511)/27,(573-z)/5)*(1.23-.031*(x-159.55)**2)
 if(z>457){if(z<472&&[153,220,289,387,457,547].some(a=>abs(a-x)<1))return .04;return -.048-clamp((z-coast(x))*.32,0,.869)}
 const piscina=sueloPiscina(x,z);if(piscina!=null)return piscina
 if(pool(x,z))return -.675
 if(coronacion(x,z))return .241
 if(x>214&&x<349&&z>379&&z<445.5){
  if(dentroAgua(x,z))return enCesped(x,z)?.126:.155
  // Fuera de la valla: el aparcamiento de asfalto y, detrás, la tierra de los bungalós.
  if(x>292.4&&z<416)return inside(x,z,explanadaAgua)?.086:max(-.02,terrain(x,z))
  if(z<445)return .155
 }
 const hoyo=nivelAlcorque(x,z);if(hoyo!=null)return hoyo
 if(x>209&&x<225&&z>366&&z<398)return .132
 if(x>241&&x<258&&z>236&&z<245)return .115
 if(esTierraN5(x,z))return .06
 if(x>236&&x<258&&z>234&&z<264)return .091
 if(x>172&&x<195&&z>153&&z<167)return .091
 if(x>30&&x<210&&z>245&&z<448)return max(terrain(x,z),.014)
 if(z<149&&x<210)return terrain(x,z)
 if(x>529&&z<81||x>339&&x<385&&z>118&&z<177)return .102
 if(x>568&&z>322&&z<340)return .101
 if(x>137&&x<147&&z>171&&z<218){
  if(x>=lavado.x-.075&&x<=lavado.x+7.155&&z>lavado.z-10.28&&z<lavado.z+4.8)return .076
  if(sobreAcera(x,z))return .128
 }
 if(x>217&&x<270&&z>170&&z<231||x>155&&x<240&&z>168&&z<231)return .076
 if(z>447)return max(-.037,terrain(x,z))
 if(x>346&&x<604&&z>361&&z<450)return max(z>406?-.017:-.036,terrain(x,z))
 if(x>565&&z>130||x<360&&z>366||x>290&&z>359&&z<450)return .075
 return max(.006,terrain(x,z))
}

import {barriers} from './model.js'
import {sombrillas} from './ambiente.js'
for(let [x,z] of sombrillas)tree(x,z,.05,2.41)
for(let [x,z,u,v,h,w] of barriers)wall(x,z,u,v,w?h*.963:h*.84,w||.55)
import {paredesSelf} from './mostrador.js'
for(const o of paredesSelf)add(...o)
import {detailedWalls} from './model.js'
for(let s of detailedWalls)add(...s)

import {extraWalls} from './levante.js'
for(let wall of extraWalls)add(...wall)

// Proyectar el borde superior de obstáculos bajos sobre la línea entre
// los pies y la cámara. Las celdas ya tienen 1,4 m de margen por lado.
let pasada=0
export function taludVisual(p,dx,dz,radio){
 const largo=hypot(dx,dz)
 if(largo<.6)return 0
 const ux=dx/largo,uz=dz/largo,base=p.y+.035
 let angulo=0,ultima=-1
 ++pasada
 const n=Math.ceil(largo/2)
 for(let i=0;i<=n;i++){
  const k=cell(p.x+dx*i/n,p.z+dz*i/n)
  if(ultima===k)continue
  ultima=k
  for(const b of bins.get(k)||none){
   if(b.pasada===pasada||b.h<.39||b.h>1.48)continue
   b.pasada=pasada
   const x0=p.x-b.x,z0=p.z-b.z
   const x=x0*b.c+z0*b.s,z=z0*b.c-x0*b.s
   const u=ux*b.c+uz*b.s||1e-8,v=uz*b.c-ux*b.s||1e-8
   const w=b.w+radio,d=b.d+radio
   const a=max(((u>0?-w:w)-x)/u,((v>0?-d:d)-z)/v)
   const f=min(((u>0?w:-w)-x)/u,((v>0?d:-d)-z)/v)
   if(f<a||a<.065||a>largo)continue
   const alto=b.h+cota(p.x+a*ux,p.z+a*uz)+.091-base
   // Restar el margen lateral del cálculo de altura en esquinas.
   angulo=max(angulo,alto/(a+radio*.7))
  }
 }
 return angulo
}
