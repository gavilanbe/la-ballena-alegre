// Dónde cabe un precio: ni bajo el título, ni bajo los botones, ni bajo la nota de casa, sea como sea la pantalla.
// Medir obliga al navegador a maquetar: se hace un par de veces por segundo y los rótulos solo consultan.
import {abs,max,min} from './comun.js'
const AIRE=7
export function crearHuecos(ui,bajo,ancho){
 const cabeza=[0,0,0,0],nota=[0,0,0,0],pie=[0,0,0,0],R=[cabeza,nota,pie],q={x:0,y:0};let falta=0,turno=0,lado=0,sube=0
 const vacia=r=>{r[0]=r[1]=1e5;r[2]=r[3]=-1e5},suma=(r,el)=>{const b=el.getBoundingClientRect();if(!b.width||!b.height)return;r[0]=min(r[0],b.left);r[1]=min(r[1],b.top);r[2]=max(r[2],b.right);r[3]=max(r[3],b.bottom)}
 function mide(){
  falta=.4;turno++;R.forEach(vacia);suma(cabeza,ui.dejarEstante);suma(cabeza,ui.titulo);suma(nota,ui.nota);suma(pie,ui.sumaTienda);suma(pie,ui.listaTienda);suma(pie,ui.sigueTienda)
  // Con el móvil tumbado, nota y botones hacen columna a la derecha: el género se encuadra en lo que queda.
  lado=bajo()&&pie[0]>innerWidth*.5?innerWidth-min(nota[0],pie[0])+AIRE:0
  // De pie, la nota va arriba: cuánto queda por debajo del centro el hueco libre, en medias pantallas.
  sube=ancho()?max(0,(max(cabeza[3],nota[3])+min(innerHeight,pie[1]))/innerHeight-1):0
 }
 return {mide,get turno(){return turno},get lado(){return lado},get sube(){return sube},
  avanza(dt){if((falta-=dt)<0)mide()},
  // Aparta el rótulo lo justo de lo que lo taparía, sin sacarlo de la pantalla.
  libra(x,y,w,h){
   const L=innerWidth,H=innerHeight;q.x=max(4,min(L-w-4,x));q.y=max(4,min(H-h-6,y))
   for(let v=0;v<3;v++){let toca=false
    for(const r of R){if(q.x>=r[2]+AIRE||q.x+w<=r[0]-AIRE||q.y>=r[3]+AIRE||q.y+h<=r[1]-AIRE)continue
     const iz=r[0]-AIRE-w,de=r[2]+AIRE,ar=r[1]-AIRE-h,ab=r[3]+AIRE;let d=1e9,nx=q.x,ny=q.y
     if(iz>=4&&abs(iz-q.x)<d){d=abs(iz-q.x);nx=iz;ny=q.y}
     if(de+w<=L-4&&abs(de-q.x)<d){d=abs(de-q.x);nx=de;ny=q.y}
     if(ar>=4&&abs(ar-q.y)<d){d=abs(ar-q.y);nx=q.x;ny=ar}
     if(ab+h<=H-6&&abs(ab-q.y)<d){d=abs(ab-q.y);nx=q.x;ny=ab}
     if(d<1e9&&(nx!==q.x||ny!==q.y)){q.x=nx;q.y=ny;toca=true}}
    if(!toca)break}
   return q}}
}
