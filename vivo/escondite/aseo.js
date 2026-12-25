// Lo que el escondite pone en el edificio del WC 2, con el mismo material que el resto de los aseos:
// la pila larga de muchos grifos de la foto 101 y una cabina con la puerta de verdad.
// Las medidas están en los ejes del bloque; `h` son las ayudas de dibujo de aseos.js.
import * as T from 'three'
const {PI,sin}=Math
// Lo que el juego necesita encontrar luego: la hoja de la puerta, los grifos y cómo se mueven.
export const WC2={puerta:null,pilas:[],colocar:null,girar:null}
// En la foto, una caja de ladrillo colgada de la pared, el azulejo por encima y nada debajo: se cabe tumbada.
export const LARGA={u:.30,v:.42,ancho:5.30,grifos:9,fondo:.60,bajo:.485}
export function pilaLarga({frame,b,tub,add,tube,wall,pon,piezas,grifos,floron,punto,mando,pilas,bocas,agarres,P1,poner,light,ladrillo,LISO,LADRILLO,AZULEJO,LOZA,PINTURA,CROMO}){
 const {u,v,ancho:w,grifos:n}=LARGA,plata='#dfe5e6'
 const rama=(x,y,z,l,r,c,mat)=>add(tube,x,y,z,r,l,r,c,mat,0,0,PI/2)
 frame(u,v,-PI/2,()=>{
  const f=.0745,U=(w-.10)/n,esc=U/P1.ancho
  // El peto de azulejo tapa los pilares; por detrás llega hasta el ladrillo y hace de repisa.
  b(0,.99,0,w,.76,.149,'#fbfaf3',AZULEJO);b(0,.30,0,w,.62,.149,ladrillo,LADRILLO)
  b(0,1.383,-.075,w+.03,.030,.330,'#fbf8ee',LOZA)
  for(const s of [-1,1])b(s*(w/2-.02),.69,-.115,.04,1.36,.10,ladrillo,LADRILLO)
  wall(0,f+.22,w,.52,0,.80,1)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*U,q=x+P1.x*esc
   pon(piezas.pila.arriba,x,0,f,'#fdfcf6',LOZA,esc);pon(piezas.pila.debajo,x,0,f,'#e9ddc4',LISO,esc)
   tub(q,P1.desague+.003,f+P1.centro,.050,.005,'#a8b0b0',.050,0,CROMO)
   for(const [a,c] of [[0,0],[.012,0],[-.012,0],[0,.012],[0,-.012]])tub(q+a,P1.desague+.0062,f+P1.centro+c,.007,.0015,'#25282a')
   pon(grifos.pared,q,0,f,plata,CROMO);pon(floron,q,0,f,plata,CROMO)
   const o={...punto(q,.76),pared:punto(q,f),grifo:punto(q,f+P1.boca.z),pila:true,lado:x>0?-1:1,esc,mando:mando('pared',q,f,grifos.mandos.pared),boca:bocas.pared,agarre:agarres.pared,
    jabonEn:{x:(P1.jabon.x-P1.x)*esc+.010*sin(j*2.7),y:P1.jabon.y+.0045,z:P1.jabon.z+.020*sin(j*1.9)},
    jabon:mando('jabon',x+P1.jabon.x*esc,f,poner(.010*sin(j*2.7),P1.jabon.y+.0045,P1.jabon.z+.020*sin(j*1.9),0,.55*sin(j*3.3))),n:pilas.length}
   pilas.push(o);WC2.pilas.push(o)
   // Cada desagüe baja a un colector que corre por debajo, pegado a la pared.
   tub(q,.545,f+P1.centro,.052,.045,'#efece2',.052,0,PINTURA)
   add(tube,q,.492,f+.150,.034,.205,.034,'#f3f0e6',PINTURA,0,1.12)
  }
  // La caja: frente y costados de ladrillo, y el fondo de hormigón que se ve al agacharse.
  b(0,.655,f+.497,w,.205,.062,ladrillo,LADRILLO)
  b(0,.762,f+.500,w+.02,.022,.080,'#fbf8ee',LOZA);for(const s of [-1,1])b(s*(w/2-.026),.762,f+.245,.072,.022,.45,'#fbf8ee',LOZA)
  for(const s of [-1,1])b(s*(w/2-.031),.655,f+.245,.062,.205,.442,ladrillo,LADRILLO)
  b(0,.566,f+.245,w-.13,.026,.44,'#b9b2a2',LISO)
  rama(0,.450,f+.060,w-.24,.066,'#f3f0e6',PINTURA)
  for(let j=0;j<5;j++)b((j-2)*1.16,.450,f+.025,.026,.080,.056,'#8f9a98',PINTURA)
  add(tube,w/2-.13,.228,f+.060,.066,.445,.066,'#f3f0e6',PINTURA)
  // Franja de barro cocido por donde se escurre el agua, canaleta y rejilla.
  b(0,.0045,f+.60,w,.009,.94,'#c9b79c',LISO)
  for(let j=0;j<26;j++)for(let i=0;i<4;i++)b(-w/2+(j+.5)*w/26,.0062,f+.150+(i+.5)*.225,w/26-.010,.0085,.215,['#e3b48c','#dba982','#e8bd97','#d6a078','#dfb594'][(j*7+i*11+(j*i)%5)%5],LISO)
  b(0,.009,f+.115,w-.02,.012,.10,'#3d4442',LISO)
  for(let j=0;j<7;j++)b(-w/2+.34+j*.036,.0165,f+.115,.016,.010,.10,'#a9b1b0',CROMO)
  // En la repisa, lo que se va dejando la gente.
  b(-1.92,1.436,-.055,.086,.076,.056,'#6fae7a',LISO);b(-1.92,1.480,-.055,.050,.016,.040,'#f4f1e2',LISO)
  tub(.86,1.440,-.050,.072,.084,'#e36f52',.072,0,PINTURA);add(tube,.872,1.505,-.044,.009,.13,.009,'#4fa3d1',PINTURA,0,.16,-.22);add(tube,.845,1.500,-.058,.009,.12,.009,'#f2c84b',PINTURA,0,-.14,.25)
  b(1.74,1.415,-.060,.150,.034,.096,'#f1d65a',LISO,.35);b(1.74,1.436,-.060,.148,.010,.094,'#4f9a63',LISO,.35)
  tub(2.21,1.474,-.060,.068,.150,'#5b86c4',.050,0,PINTURA);tub(2.21,1.562,-.060,.030,.030,'#f4f1e2',.030,0,PINTURA)
  for(const x of [-1.5,1.35])light(x,1.86,f+.02,1.10)
 })
}
// La cabina del medio, junto a la lavandería: siempre estaba cerrada. Dentro hay un váter como los demás, pero no
// cuenta para tirar de la cadena. La hoja se cuece aparte, en los ejes del bloque, para poder girarla por la bisagra.
export function cabinaSecreta({punto,punto0,hinge,centro,depth,ancho,step,montar,batches,tiposMando,mandos,bloque}){
 tiposMando.puertaSecreta=montar(batches[1]);mandos.puertaSecreta=[new T.Matrix4()]
 WC2.puerta={tipo:'puertaSecreta',i:0,m:new T.Matrix4(),bloque,eje:punto0(hinge,depth),mundo:punto(hinge,depth),fuera:punto(centro,depth),dentro:punto(centro,depth*.5),fondo:punto(centro,.068),ancho,step,depth}
}
const A=new T.Matrix4(),B=new T.Matrix4()
// 0 cerrada; hacia dentro, positivo.
export function abrirCabina(g){const o=WC2.puerta;if(!o||!WC2.colocar)return;const [x,z]=o.eje;A.makeRotationY(g).setPosition(x,0,z);B.makeTranslation(-x,0,-z);WC2.colocar(o,A.multiply(B))}
