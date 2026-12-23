// Un plan entero y pequeño, para copiar y cambiar. No sale en el juego: solo en las pruebas (?ejemplo),
// que lo pasan de punta a punta para que siempre funcione. Está explicado en COMO-ANADIR.md.
import {COLOR as C,cielo,suelo,sol,pino} from '../fondos.js'
import {monigote} from '../monigotes.js'
const {sin,PI,round}=Math
const ALEX=3,SU_SITIO={x:236.4,z:229.6,rumbo:-2.6},CAIDO={x:242.2,z:235}
const sombrero=(d,x,y,k=1)=>d.en(x,y,k,d=>d.forma('M-26 6Q0 -4 26 6Q24 13 0 13Q-24 13 -26 6Z',C.madera).forma('M-13 4Q-14 -14 0 -14Q14 -14 13 4Q0 8 -13 4Z',C.madera).raya('M-13 1Q0 5 13 1',C.rojo,{g:4}))
let j=null
export default {
 // ── Quién, dónde y cuándo ──
 id:'ejemplo',titulo:'El sombrero volador',de:ALEX,donde:'La calle de recepción',picto:'gorra',semilla:61,
 puesto:SU_SITIO,llama:'¡Mi sombrero!',meta:1,manual:true,menos:true,repite:true,
 pide:[{t:'¡Se me ha volado el sombrero!',g:'pelo'},{t:'¿Me lo traes? ¡Corre!',g:'senala'}],
 recuerda:'¡Por allí!',gesto:'viva',alegria:'viva',dato:e=>'En '+e.marca+' s',
 // ── Lo dibujado: el globo y la nota (64×64), y la hoja del cuaderno (320×240) ──
 icono:d=>sombrero(d,32,34),
 dibujo(d){cielo(d,C.cielo,.5);sol(d,280,36);suelo(d,C.tierra,.5);pino(d,40,190,140)
  monigote(d,'yo',{x:128,y:218,h:120,cara:'risa',md:[36,-62]});monigote(d,ALEX,{x:230,y:218,h:132,cara:'risa',mi:[-32,-60]});sombrero(d,178,140,.95)},
 musica:{aire:'swing',ritmo:120,acordes:'C Am Dm G7 C',timbre:'silbido',melodia:'G4 .5, C5 .5, E5 1, D5 .5, C5 .5, A4 1, D5 .5, F5 .5, E5 1, D5 1, C5 2'},
 // ── Lo que pasa ──
 // Una vez, al entrar en el camping: aquí se construye lo que haga falta.
 preparar(M){j={m:M.prop('Sombrero de paja',({sumar})=>{const {T}=M;sumar(new T.CylinderGeometry(.235,.250,.012,32),'#e2bd78');sumar(new T.CylinderGeometry(.112,.142,.115,28),'#e2bd78',0,.060,0);sumar(new T.CylinderGeometry(.140,.146,.030,28),'#c8452f',0,.022,0)})}},
 // Al aceptar. `vuelve` es true si se entra al juego con el plan a medias.
 empezar(M,e,r,vuelve){
  j.donde='suelo';j.m.rotation.set(0,0,0);M.poner(j.m,CAIDO.x,CAIDO.z,.01,.6)
  r.coger=M.sitio({...CAIDO,r:1.6,texto:'Coger el sombrero',icono:'usar',altura:.4,permite:()=>r.activa&&j.donde==='suelo',usa:()=>coge(M)})
  r.dar=M.sitio({x:SU_SITIO.x,z:SU_SITIO.z,r:2.4,prio:-3,texto:'Devolver el sombrero',icono:'usar',altura:1.7,permite:()=>r.activa&&j.donde==='mano'&&!M.hablaCon(),usa:()=>da(M,e,r)})
 },
 tick(dt,M,e){e.datos.t=(e.datos.t||0)+dt},
 // A dónde apunta la flecha ahora mismo (o null).
 objetivo:()=>j.donde==='suelo'?{...CAIDO,nombre:'El sombrero'}:j.donde==='mano'?{...SU_SITIO,nombre:'Àlex'}:null,
 // Se acaba, bien o porque se deja a medias: se recoge todo lo que se había puesto.
 acabar(M,e,r,bien){r.coger?.quitar();r.dar?.quitar();M.cuerpo(null);if(!bien||r.otra)M.quitar(j.m)},
 despues(M){M.quitar(j.m)},          // al cerrar la celebración
 limpiar(M){if(j)M.quitar(j.m)}      // al cargar otra partida
}
// Se agacha, lo agarra y se queda con él en la mano.
function coge(M){
 M.mirar(CAIDO.x,CAIDO.z)
 M.anima(.8,u=>{const k=sin(PI*u);M.cuerpo({agacha:.42*k,inclina:.5*k,nuca:-.2*k,cara:{ceja:.6*k},mano:s=>s<0?{k,x:-.12,y:.24+.5*(1-k),z:.36,rx:-.5,forma:'pinza'}:null})
  if(u>.5&&j.donde==='suelo'){j.donde='mano';M.mano('yo',0).add(j.m);j.m.position.set(0,-.10,.16);j.m.rotation.set(1.3,0,0);M.sonar('zas',{tono:1.2,fuerza:.6})}},()=>M.cuerpo(null))
}
// Vuela hasta su cabeza, se encaja y da las gracias.
function da(M,e,r){
 const b=M.vecino(ALEX);j.donde='aire';M.gesto(ALEX,'recibe',1)
 M.vuela(j.m,v=>M.cabeza(b,v).setY(b.p.y+b.eyes+.10),{dur:.55,alto:.55,giro:2*PI,al(){
  M.cabezaDe(ALEX).attach(j.m);M.sonar('brinco');M.golpe(.05);M.dice(b,'¡Este es! ¡Gracias!');M.gesto(ALEX,'calarse',1.2)
  const s=round(e.datos.t);M.luego(1.3,()=>r.fin({oro:s<30,marca:s}))}})
}
