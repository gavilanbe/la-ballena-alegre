// Lo que se nota al entrar del sol: las hojas de cristal que se abren solas, el telón de frío que cae de la puerta,
// quien cobra que levanta la mano, y la megafonía, que se acuerda de lo que hiciste ayer.
import {frio} from '../tacto.js'
import {abs,hypot,min,max,lim,elige,entre,random,V} from './comun.js'
const PUERTAS=[{x:4.203,z:7.1,n:1,w:2.341},{x:1.63,z:-7.1,n:-1,w:2.427}]
export function crearAmbiente(S){
 const {memo}=S,telon=frio({n:40,radio:1.0,alto:2.25,talla:.62,denso:1.15,color:"#f4fbff"}),P=V()
 telon.malla.position.set(PUERTAS[0].x,2.36,6.52);telon.malla.scale.set(1.18,1,.44);S.sitio.grupo.add(telon.malla)
 let antes=null,fuera=99,dentroT=0,aviso=26,saludada=false,fresco=0,ultimo=''
 S.saludaCajera=0
 // Lo que suelta la megafonía cuando nadie la ha llamado. Si has hecho alguna, lo dice.
 function anuncio(){
  const L=['Señora Engracia, su número ya ha pasado. Dos veces.','Las sandías se eligen con los nudillos. Con cariño.','El niño del arcón: tu madre está en la caja uno.','Hoy, ensaimada. Mañana, ya veremos.','Se ruega no abrazar los melones.','Han encontrado una chancla en Bebidas. Solo una.']
  if(memo.torre)L.push('Nos quedan noventa y una latas. Las tenemos contadas.','Las latas de abajo no se tocan. Va por quien va.')
  if((memo.cuscurro||0)>2)L.push('Alguien se come los cuscurros. Sabemos quién es.')
  if(memo.pegas)L.push('Quien pega precios en las paredes: tiene buena letra.')
  if(memo.ballenita)L.push('La ballenita de la puerta pregunta por ti.')
  if((memo.veces||0)>4)L.push('Un aplauso para quien más compra del camping.')
  let s=elige(L);if(s===ultimo)s=L[(L.indexOf(s)+1)%L.length];ultimo=s;return s
 }
 function vive(dt,u,dentro){
  if(!u)return
  const c=S.camera.position
  for(const q of PUERTAS){
   // La misma cuenta que hacen las hojas en edificios.js, para que el motor suene cuando se mueven.
   const l=abs(u.x-q.x),d=abs(u.z-q.z),m=q.abre?.33:0,si=l<q.w*.5+.49+m&&d<3.02+m;if(si===!!q.abre)continue;q.abre=si
   if(!S.puestoAbierto&&d<8)S.suena('s:puertas',{tono:si?entre(.97,1.04):entre(.84,.90),vol:si?.95:.55,en:P.set(q.x,1.2,q.z)})}
  if(antes!=null&&antes!==dentro){
   const q=PUERTAS[u.z>0?0:1];if(abs(u.x-q.x)<q.w&&abs(u.z-q.z)<1.6)dentro?entra(q):sale()
  }
  antes=dentro;fuera=dentro?0:fuera+dt;dentroT=dentro?dentroT+dt:0
  fresco=max(0,fresco-dt);const z=hypot(u.x-PUERTAS[0].x,u.z-PUERTAS[0].z);telon.avanza(dt,fresco>0?1:PUERTAS[0].abre?.34:z<9?.10:0,[0,dentro?-.12:.10])
  S.saludaCajera=max(0,S.saludaCajera-dt)
  if(!dentro){if(fuera>40)saludada=false;return}
  // Quien está en la caja levanta la mano la primera vez que te ve.
  if(!saludada&&!S.e&&dentroT>.5&&hypot(u.x-8.38,u.z+1.15)<5.2){saludada=true;S.saludaCajera=1.7;S.cajera.root.getWorldPosition(S.quienCobra.p);S.dice(S.quienCobra,memo.veces>1?elige(['¡Hombre, la mejor clientela!','¿Ya te has comido lo de ayer?','Pasa, pasa, que aquí se está fresco.']):elige(['¡Buenas! Pasa, que aquí se está fresco.','¡Hola! Las cestas, en la puerta.']))}
  // Y de vez en cuando, din, don.
  if(!S.e&&(aviso-=dt)<0){aviso=entre(55,95);const g=S.vivo?.()?.M.megafono;if(g&&!S.puestos?.torre.faena){{/* Sale del altavoz del techo, encima del directorio de la entrada. */S.mundo(4.21,0,3.05,P);g.di(anuncio(),{en:{x:P.x,z:P.z,y:2.95},din:true})}}}
 }
 function entra(q){
  fresco=1.9;S.suena('s:dindon',{delay:.12,vol:.8});S.suena('s:frioSale',{vol:.75,tono:.86});if(aviso<9)aviso=entre(9,16)
  if(fuera>14)S.dice('yo',elige(['¡Qué fresquito!','Buf. Qué gusto.','Aquí me quedo a vivir.','Aaah… aire.']),{dur:1.5})
 }
 function sale(){S.suena('s:frioSale',{vol:.35,tono:1.25});if(dentroT>45)S.dice('yo',elige(['Uf. El sol sigue ahí.','¡Quema el suelo!','Con lo bien que se estaba…']),{dur:1.5})}
 return {vive}
}
