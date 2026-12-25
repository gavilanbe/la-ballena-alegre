// Cada ronda tiene su pillo: a alguien se le escapa la risa todo el rato, y además pasa una de estas cosas, nunca la misma dos veces seguidas:
//   muda  → en cuanto no miras, alguien se cambia de rincón a la carrera (si lo pescas corriendo, ya sabes dónde está)
//   chiva → alguien que ya está en casa se chiva de otro
//   sale  → alguien asoma medio cuerpo, te ve y se vuelve a meter
// Y cuando para otra persona, la trampa es suya: se come números, mira por entre los dedos… o cuenta como es debido.
import {elige,baraja,random,desmonta,testa} from './comun.js'
const MIAS=['muda','chiva','sale'],SUYAS=['salta','mira','legal']
export function crearPicardias(S,RINCONES,{esconde}){
 const otra=(L,k)=>elige(L.filter(q=>q!==k))
 // Los rincones de los que se sale andando, sin escaleras, tapas ni puertas de por medio.
 const facil=R=>!R.solo&&!R.trepa&&!R.baja&&!R.hundida&&!R.puerta&&!R.y&&!R.alza
 function muda(M,j){
  const {K}=M,vacios=RINCONES.filter(([k,R])=>!R.solo&&!j.gente.some(o=>o.rincon===k)&&M.dist(R.busca)>5),L=j.gente.filter(o=>!o.visto&&o.sitio&&!o.actua&&facil(o.r)&&M.dist(o.r)>4.5&&M.dist(o.r)<30)
  for(const o of baraja(L)){const q=vacios.find(([,R])=>!(S.gorra.has(o.i)&&R.sinGorra));if(!q)continue
   const b=M.vecino(o.i),p=o.r.salida||[],desde=o.r;desmonta(b,true);M.pose(o.i,null);testa(M,o.i);o.sitio=false;if(p.length)M.plantar(o.i,p[p.length-1][0],p[p.length-1][1],{rumbo:desde.g});M.sonar(desde.llega||'esc:hojas',{x:b.p.x,z:b.p.z,y:1,fuerza:1.4})
   j.corre=o;esconde(M,o,q[0],4.3,()=>{if(j.corre===o)j.corre=null;const s=o.r;M.sonar(s.llega||'esc:roza',{x:s.x,z:s.z,y:1,fuerza:1.4})});return true}
  return false}
 function chiva(M,j){
  const p=j.gente.filter(o=>o.preso&&o.visto),L=j.gente.filter(o=>!o.visto&&o.sitio&&!o.actua);if(!p.length||L.length<1)return false;const o=elige(L),c=elige(p)
  M.dice(c.i,`¡Chist! ¡Mira ${o.r.pista||'por ahí'}!`,{dur:1.9});M.gesto(c.i,'senala',1.5);M.luego(1.7,()=>{if(j.gente?.includes(o)&&!o.visto&&j.pa==='busca'){M.sonar('esc:ahogada',{x:o.r.x,z:o.r.z,y:.8,fuerza:2});M.dice(o.i,'¡Eso es trampa!',{dur:1.2})}});return true}
 function sale(M,j){
  const o=baraja(j.gente).find(o=>!o.visto&&o.sitio&&!o.actua&&M.dist(o.r)>3.5&&M.dist(o.r)<16);if(!o)return false
  M.sonar('esc:boquea',{x:o.r.x,z:o.r.z,y:1,fuerza:1.6,tono:1.2});M.dice(o.i,elige(['¡Uy, que me ve!','¿Sigue ahí?','¡Que viene, que viene!']),{dur:1.1});M.luego(1.2,()=>{if(j.gente?.includes(o)&&!o.visto)M.sonar(o.r.llega||'esc:roza',{x:o.r.x,z:o.r.z,y:1,fuerza:1.5})});return true}
 const HACE={muda,chiva,sale}
 return {
  // Al empezar: a quién le entra la risa y qué trampa toca esta vez.
  sortea(j){j.mia=otra(MIAS,j.mia);j.suya=otra(SUYAS,j.suya);j.flojo=otra(S.gente,j.flojo);j.toca=8+6*random();j.veces=0;j.corre=null},
  tick(M,dt,j){
   const o=j.corre,{K}=M;if(o&&!j.gente.includes(o))j.corre=null
   // Si lo pescas a media carrera, se le escapa.
   else if(o&&!o.grita&&!o.sitio&&!K.activo){const b=M.vecino(o.i);if(M.dist(b.p)<15&&M.enPantalla(b.p.x,b.p.z)&&M.seVe(b.p.x,b.p.z,.9)){o.grita=true;M.dice(o.i,'¡No mires, no mires!',{dur:1.2});M.sonar('esc:susto',{x:b.p.x,z:b.p.z,y:1,fuerza:.8,tono:1.3})}}
   if(K.activo||j.veces>1||(DEBUG&&j.fuerza)||(j.toca-=dt)>0)return;if(HACE[j.mia](M,j)){j.veces++;j.toca=22+8*random()}else j.toca=2.5}}
}
