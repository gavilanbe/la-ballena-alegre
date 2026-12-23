// Los rivales de la liga del patio. Cada uno tiene su manera de jugar y su punto flaco.
// lee: lo que tarda en ver el tiro; piernas: metros por segundo; alcance: hasta dónde llega con el brazo.
// ritmo: segundos que tarda su tiro en botar; corta y globo: cuánto los usa; abre: lo que busca los lados.
export const RIVALES=[
 {i:7,a:5,lee:.28,piernas:.86,alcance:.38,ritmo:[.66,.86],corta:0,globo:.40,abre:.28,remata:0,falla:.185,teme:{rapida:.34,abierta:.16},color:'#ffc931',
  entra:'¡A que no me ganas!',gana:'¡Otra! ¡Otra vez!',pierde:'¡He ganaaado!'},
 {i:5,a:7,lee:.20,piernas:1.02,alcance:.41,ritmo:[.60,.74],corta:.62,globo:.08,abre:.40,remata:.06,falla:.172,teme:{rapida:.30,alta:.24,abierta:.12},color:'#3f9f6c',
  entra:'Yo corto. Tú levántala.',gana:'Muy bien levantadas.',pierde:'El efecto no perdona.'},
 {i:2,a:7,lee:.17,piernas:.80,alcance:.52,ritmo:[.42,.56],corta:.04,globo:.06,abre:.44,remata:.85,falla:.140,teme:{corta:.60,cortada:.24,rapida:.10,abierta:.08},color:'#1f55a8',
  entra:'Como me la dejes alta…',gana:'Las cortas me matan.',pierde:'¡Alta, alta me la has dejado!'},
 {i:10,a:9,lee:.11,piernas:1.50,alcance:.43,ritmo:[.40,.50],corta:.06,globo:.02,abre:.56,remata:.60,falla:.126,teme:{cortada:.38,rapida:.13,abierta:.10},color:'#ea5140',
  entra:'La copa es mía desde junio.',gana:'¿Dónde has aprendido eso?',pierde:'Sigue entrenando.'},
 {i:16,a:11,lee:.04,piernas:.95,alcance:.45,ritmo:[.38,.66],corta:.36,globo:.10,abre:.66,remata:.52,falla:.098,teme:{abierta:.32,corta:.18,rapida:.11},color:'#8d6cc4',
  entra:'¿Y yo qué? Llevo aquí desde el 62.',gana:'Ya puedo jubilarme tranquila.',pierde:'Más sabe el diablo por viejo.'}
]
const {min,max}=Math
// Qué hace con la que le llega: `q` = {y, v, dist (lo que se ha estirado), rapida, corta, cortada}
export function decide(r,q,peloteo,random=Math.random){
 const entre=(a,b)=>a+(b-a)*random()
 const alta=q.y>1.34,estira=max(0,q.dist-.16)/r.alcance
 let p=r.falla+.20*estira*estira+.004*peloteo+(r.teme.rapida||0)*q.rapida+(r.teme.corta||0)*q.corta*.62+(r.teme.cortada||0)*q.cortada+(r.teme.abierta||0)*estira+(r.teme.alta||0)*(alta?.5:0)
 if(random()<min(.80,p))return {u:.8,v:entre(-.4,.4),T:entre(...r.ritmo),fallo:random()<.55?'red':'fuera'}
 if(alta&&random()<r.remata)return {u:1.0,v:entre(-1,1)*r.abre*.9,T:entre(.26,.32),remate:true}
 if(random()<r.globo||estira>.95)return {u:entre(.75,1.12),v:entre(-.6,.6)*r.abre,T:entre(.78,.92)}
 if(random()<r.corta)return {u:entre(.45,.95),v:entre(-1,1)*r.abre,T:entre(...r.ritmo)*1.06,corta:entre(.6,1)}
 // Busca el lado contrario a donde estás, tanto como abre el juego.
 const l=random()<.62?-Math.sign(q.yo||1):Math.sign(q.yo||1)
 return {u:entre(.72,1.10),v:l*entre(.25,1)*r.abre,T:entre(...r.ritmo)*(1+.25*min(1,estira)),lado:random()<.3?entre(-1,1):0}
}
