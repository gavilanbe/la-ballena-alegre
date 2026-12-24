// Cómo rueda la bici: gas, manillar, salto con los pies, derrape, golpes y vuelos. Aquí no se dibuja ni suena nada:
// deja en `sucesos` lo que ha pasado en el paso y quien quiera (bici-efectos.js, la cámara, el sonido) lo cuenta.
//   {tipo:'salta'|'cae'|'choca'|'bordillo'|'derrapa'|'tiron'|'arranca', f: fuerza, …}
// Va a pasos fijos y cortos: lo mismo a 30 que a 120 imágenes por segundo.
import {floorAt,resolve,clamp} from './fisica.js'
import {cota} from './relieve.js'
import {alzaRampa,cantoRampa} from './rampas.js'
const {sin,cos,abs,min,max,ceil,exp,hypot,atan2,sign}=Math
const vuelta=a=>atan2(sin(a),cos(a)),hacia=(a,b,k,h)=>a+(b-a)*(1-exp(-k*h))
// agarra: lo que tarda la rueda en seguir al manillar; suelta: lo mismo con la rueda bloqueada; frena: m/s² derrapando.
export const FIRMES={asfalto:{agarra:26,suelta:1.05,frena:8.4,cuesta:2.86},grava:{agarra:15,suelta:.72,frena:6.3,cuesta:3.69},pinaza:{agarra:12,suelta:.66,frena:5.8,cuesta:3.9},arena:{agarra:11,suelta:1.35,frena:8.6,cuesta:5.2}}
const PASO=1/125,SALTO=3.5,G={sube:12.6,corta:23,baja:17},TOPE=1.34
export function crearConduccion({vetado=()=>false}={}){
 const pun={x:0,z:0},B={}
 function parar(rumbo=0,p=null){Object.assign(B,{v:0,giro:0,rumbo,curso:rumbo,deriva:0,aire:false,vy:0,vs:0,alto:0,cima:0,tAire:0,agacha:-1,pide:0,patina:0,tDerrape:0,ladoDerrape:0,caballito:0,vCab:0,morro:0,vMor:0,cola:0,corre:0,remo:0,sale:null,golpeado:9,sucesos:B.sucesos||[]});B.sucesos.length=0;if(p)B.y=p.y;return B}
 const pasa=(tipo,f,mas)=>B.sucesos.push({tipo,f,...mas})
 function choque(vn,nx,nz){
  if(vn<1.5||B.golpeado<.22)return
  B.golpeado=0;const frente=vn/max(.1,abs(B.v));pasa('choca',vn,{nx,nz,frente})
  // De frente rebota; de refilón se queda con lo que iba a lo largo de la pared.
  if(frente>.66){B.vMor+=.44*min(9,vn);B.v*=-.26;B.patina=0;B.curso=B.rumbo;B.deriva=0}else B.v*=1-.42*frente
 }
 function sub(h,m,p){
  const F=FIRMES[m.firme]||FIRMES.asfalto,parada=abs(B.v)<.06
  B.golpeado+=h;B.pide=max(0,B.pide-h)
  B.giro=hacia(B.giro,m.volante,m.volante?11:17,h)
  // ── Salto: un encogerse cortísimo y arriba. Mantener la tecla lo alarga.
  if(B.pide>0&&B.agacha<0&&(!B.aire||B.tAire<.10&&!B.sale?.salto)){B.agacha=0;B.pide=0}
  if(B.agacha>=0){B.agacha+=h;if(B.agacha>.052){
   B.agacha=-1;const extra=max(0,B.vs);B.vy=SALTO+.24*min(1,abs(B.v)/8)+.75*extra;if(B.aire&&B.sale)B.sale.salto=true;else B.sale={x:p.x,z:p.z,y:p.y,v:B.v,salto:true,rampa:alzaRampa(p.x,p.z)>.05};B.aire=true;B.tAire=0;B.cima=p.y;B.curso=B.rumbo-B.deriva;pasa('salta',B.vy,{v:B.v,rampa:B.sale.rampa})}}
  // ── Gas, freno y rodar solo
  const v0=B.v
  if(!B.aire){
   const gas=m.gas,atras=m.frenaAtras
   const quiere=atras&&abs(B.v)>1.5?1:0;B.patina=hacia(B.patina,quiere,quiere?13:16,h);if(B.patina<.004)B.patina=0
   const rasca=B.patina>.3&&abs(B.v)>.5
   let meta=m.meta,acel
   if(atras){meta=0;acel=abs(B.v)>1.5?F.frena*(1+.75*abs(sin(B.deriva)))*(.55+.45*B.patina):15}
   else if(gas*B.v<0)acel=14
   else acel=gas?7.8*m.fuerza:F.cuesta+9.81*m.rasante*sign(B.v)
   if(m.agua){meta*=.52;if(abs(B.v)>abs(meta)*1.02)acel=max(acel,12)}
   // Arrancar a tope levanta la rueda.
   if(m.corre&&!B.corre&&gas>.4&&B.v<6.4&&B.v>-.2){B.vCab+=2.5+1.5*max(0,1-B.v/6.4);pasa('arranca',1-B.v/6.4)}
   const frenazo=gas<0&&B.v>3||0;B.morro=hacia(B.morro,frenazo?.155*clamp((B.v-3)/5.5,0,1):0,frenazo?9:7,h)
   B.v+=clamp(meta-B.v,-h*acel,h*acel)
   if(!gas&&!atras&&abs(B.v)<.02)B.v=0
   if(rasca){B.tDerrape+=h;if(!B.ladoDerrape){B.ladoDerrape=1;pasa('derrapa',B.v)}}
   else if(B.ladoDerrape){
    // Al soltar, la rueda muerde: si iba cruzada, sale disparada hacia donde mira.
    if(B.tDerrape>.24&&abs(B.deriva)>.26&&B.v>2.1){const f=min(1,B.tDerrape/.85)*min(1,abs(B.deriva)/.7);B.v=min(12.6,B.v+.7+2.0*f);B.vCab+=.9*f;pasa('tiron',f)}
    B.ladoDerrape=0;B.tDerrape=0
   }
  }else{B.patina=hacia(B.patina,0,6,h);B.morro=hacia(B.morro,0,7,h);B.v*=1-.03*h}
  B.corre=m.corre?1:0
  // De frente, la rueda de atrás se levanta y cae.
  B.vMor+=(-150*B.cola-13*B.vMor)*h;B.cola=max(0,B.cola+B.vMor*h);if(!B.cola&&B.vMor<0){if(B.vMor<-1)pasa('cae',1.4,{aire:0,largo:0,alto:0,x:p.x,z:p.z,cola:true});B.vMor=0}
  B.vCab+=(-74*B.caballito-9.5*B.vCab)*h;B.caballito=max(-.01,B.caballito+B.vCab*h)
  // ── Rumbo de la bici y rumbo de la marcha: derrapar es que no coincidan
  const mano=(2.49-.071*abs(B.v))*(B.v<-.4?-1:1)*(B.aire?.78:1+1.15*B.patina)
  B.rumbo+=B.giro*mano*h
  if(m.guia&&!B.aire){const r=m.guia(B);if(r!=null)B.rumbo+=vuelta(r-B.rumbo)*(1-exp(-min(1,B.v/4)*h*6.2))}
  if(!B.aire){
   B.deriva=vuelta(B.rumbo-B.curso);const agarre=F.agarra+(F.suelta-F.agarra)*B.patina
   B.deriva=abs(B.v)<.5?0:clamp(B.deriva*exp(-agarre*h),-TOPE,TOPE);B.curso=B.rumbo-B.deriva
  }else B.deriva=clamp(vuelta(B.rumbo-B.curso),-TOPE,TOPE)
  // ── Avanzar
  const d=(B.v+v0)*.5*h,x0=p.x,z0=p.z,dx=sin(B.curso),dz=cos(B.curso)
  p.x+=dx*d;p.z+=dz*d
  let toca=resolve(p,p.y,.43)
  // La rueda de delante también ocupa sitio.
  const s=B.v<-.2?-1:1;pun.x=p.x+s*.43*sin(B.rumbo);pun.z=p.z+s*.43*cos(B.rumbo);const px=pun.x,pz=pun.z
  if(resolve(pun,p.y,.25)){p.x+=pun.x-px;p.z+=pun.z-pz;toca=true}
  if(toca){let nx=p.x-x0-dx*d,nz=p.z-z0-dz*d;const l=hypot(nx,nz);if(l>1e-7){nx/=l;nz/=l;const vn=-(nx*dx+nz*dz)*B.v;if(vn>0)choque(vn,nx,nz)}}
  // ── Suelo, bordillos y vuelos
  let f=floorAt(p.x,p.z)
  const rampa=alzaRampa(p.x,p.z)>.002,escalon=f-p.y
  // La rueda de delante va .62 por delante del centro: es ella la que da con el canto de una rampa.
  const canto=B.v?cantoRampa(p.x,p.z,sign(B.v)*sin(B.curso),sign(B.v)*cos(B.curso),.62):0
  if(canto>max(0,p.y-f)+.07||vetado(p.x,p.z,f,p.y,B)||escalon>(rampa?.15:.33)&&!B.aire||B.aire&&escalon>(rampa?.17:.12)){
   const vn=abs(B.v);p.x=x0;p.z=z0;f=floorAt(x0,z0);pasa('vetado',vn);if(vn>1.5)choque(vn,-dx,-dz);else B.v=0;if(abs(B.v)<.35)B.v=0
  }
  if(B.aire){
   const g=B.vy>0?(m.mantiene||!B.sale?.salto?G.sube:G.corta):G.baja
   p.y+=B.vy*h-.5*g*h*h;B.vy-=g*h;B.tAire+=h;B.cima=max(B.cima,p.y)
   if(p.y<=f){
    const golpe=max(0,-B.vy)+max(0,(f-p.y)*4);p.y=f;B.aire=false;B.vs=0
    pasa('cae',golpe,{aire:B.tAire,largo:B.sale?hypot(p.x-B.sale.x,p.z-B.sale.z):0,alto:B.cima-f,x:p.x,z:p.z,sale:B.sale});B.sale=null;B.vy=0;B.tAire=0
    B.curso=vuelta(B.curso)
   }
  }else{
   // Con lo que venía subiendo, ¿seguiría por el aire? Entonces vuela.
   const vs=clamp((f-p.y)/h,-9,9),libre=p.y+B.vs*h-.5*G.baja*h*h
   if(f<libre-.011&&abs(B.v)>2.4&&(libre-f>.045||B.vs>.9)){B.aire=true;B.vy=B.vs;B.tAire=0;B.cima=p.y;B.sale={x:x0,z:z0,y:p.y,v:B.v,salto:false,rampa:alzaRampa(x0,z0)>.05};p.y=libre;pasa('vuela',B.vy,{v:B.v,rampa:B.sale.rampa})}
   else{
    if(escalon>.03&&abs(vs)>2.2&&!rampa&&abs(B.v)>1.2)pasa('bordillo',min(1,escalon*abs(B.v)*1.3))
    B.vs=hacia(B.vs,clamp(rampa?vs:vs*.8,-4.5,4.5),rampa?70:26,h);p.y=f
   }
  }
  B.alto=max(0,p.y-f);if(!parada&&B.v===0)B.vs=0
 }
 // m: {gas,meta,volante,frenaAtras,corre,mantiene,firme,fuerza,rasante,agua,guia}
 function paso(dt,m,p){
  B.sucesos.length=0;if(!(dt>0))return B
  const n=max(1,ceil(dt/PASO-1e-6)),h=dt/n;for(let i=0;i<n;i++)sub(h,m,p)
  B.rumbo=vuelta(B.rumbo);B.curso=vuelta(B.curso);return B
 }
 parar()
 return {B,paso,parar,salta(){B.pide=.15}}
}
