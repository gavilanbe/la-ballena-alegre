// La megafonía del camping, que nunca se sabe por dónde va a salir.
const {random}=Math
const AVISOS=['Se ha encontrado una chancla. Solo una.','Por favor, no den de comer al gato. Miente.','La piscina cierra a las ocho. A las ocho de verdad.','Probando… ¿Se oye? ¿Hola?','Quien tenga la sombrilla verde: era la mía.','El pan sale en cinco minutos. Sin empujar.','Hoy, paella. Repito: paella.','Un erizo ha entrado en recepción. Está bien atendido.','Han aparecido unas gafas dentro de un melón.','Se vende nevera. Enfría casi siempre.','En la Murtra hay medusas. Dicen que simpáticas.','Falta una persona para el mus. Urge.','Quien haya perdido un diente: lo tiene Mireia.','La siesta empieza ya. Bajito, por favor.']
const TARDE=['Las chicharras acaban a las nueve. Paciencia.','Esta noche, estrellas. Entrada libre.','Quien haya dejado la barbacoa sola: ya está sola del todo.','Buenas noches a la parcela C72. Y a las demás.']
let ultimo=-1
export default {
 id:'megafonia',nombre:'Atención, atención',pista:'Cerca de una bocina',peso:1,cada:120,lejos:80,discreto:true,
 icono(d){d.forma('M8 26L20 26L46 10L46 54L20 40L8 40Z','#cfd3c6').ovalo(47,32,7,22,'#eceadb').ovalo(48,32,3,9,'#8d9186').linea('M14 40L16 54L24 54L21 41').linea('M57 20Q61 24 60 29M58 44Q62 40 61 35',{g:2.6})},
 donde:M=>M.megafono.POSTES.reduce((a,b)=>M.dist(a)<=M.dist(b)?a:b),
 busca(M){const q=M.megafono.POSTES.find(q=>M.dist(q)<24);return q&&{q,donde:{x:q.x,z:q.z}}},
 empieza(M,s){
  const L=M.K.dia>.5?TARDE:AVISOS;let i;do i=random()*L.length|0;while(L.length>1&&L[i]===ultimo);ultimo=L[i];s.dura=2.1+L[i].length*.045
  M.megafono.di(L[i],{din:true,dur:s.dura})
  // Quien anda cerca levanta la cabeza, y a más de uno le hace gracia.
  s.oyen=M.K.gente.filter(b=>!b.wet&&M.libre(b.i)&&Math.hypot(b.p.x-s.q.x,b.p.z-s.q.z)<15).slice(0,4);s.gente=s.oyen.map(b=>b.i);M.tomar(s,s.gente)
  for(const b of s.oyen)M.luego(.5+random()*.5,()=>{if(M.ratos.va===s)M.mandar(b.i,{ruta:null,mira:{x:s.q.x,y:b.p.y+2.7,z:s.q.z},espera:true})})
  M.luego(1.2+s.dura*.72,()=>{if(M.ratos.va!==s)return;for(const b of s.oyen)if(random()<.75)M.gesto(b.i,M.elige(['risa','rasca','suspira','barriga']),1.7);s.vive()})},
 tick(dt,M,s){if(s.t>1.4+s.dura+1.5)return false}
}
