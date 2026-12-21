// «Lo que suena en julio» · composición de Anahí para cinta, cuerdas y piano.
// El itinerario de la aventura nunca se reordena. Solo cambia el corte.
import {frase,ritmo,escala} from './melodia.js'
export const coleccion=[0,2,23,31,32]
const juegos=['columpio','muelle','trepador','tobogan','esfera','casita']
const nombresJuego=['Columpio','Muelle','Trepador','Tobogán','Esfera','Casita']
export const lugarToma={0:'Mi bicicleta',2:'Recepción',23:'El parque',31:'La piscina',32:'La orilla'}
export const pegar={0:'bici',2:'campana',23:'columpio',31:'tobogan',32:'concha'}
export const juegoDe=a=>(a.parque===29?'29':'23')+'-'+(juegos.includes(a.juegoParque)?a.juegoParque:'columpio')
export function parquesDe(a){
 if(!a.sonidos.includes(23))return []
 const opciones=[juegoDe(a)]
 if(Array.isArray(a.juegosGrabados))for(const s of a.juegosGrabados){
  if(typeof s==='string'&&/^(23|29)-[a-z]+$/.test(s)&&juegos.includes(s.slice(3))&&!opciones.includes(s))opciones.push(s)
 }
 return opciones
}
export function tituloJuego(s){
 const [p,j]=s.split('-')
 return nombresJuego[juegos.indexOf(j)]+' · '+(p==='29'?'Levante':'Plaza')
}
export function recordarJuego(a,zona,juego){
 const clave=juegoDe({parque:zona,juegoParque:juego})
 const lista=parquesDe(a)
 if(!lista.length||lista.includes(clave))return
 a.juegosGrabados=lista.concat(clave)
 return tituloJuego(clave)
}
export function leerMontaje(a,o){
 if(!a.sonidos.length)return
 const parques=parquesDe({...a,juegosGrabados:o.juegosGrabados})
 if(parques.length>1)a.juegosGrabados=parques
 const m=o.montaje
 if(!m||typeof m!=='object')return
 const orden=Array.isArray(m.orden)?[...new Set(m.orden.filter(i=>a.sonidos.includes(i)))]:[]
 const extras={}
 for(let id of [0,2,31,32])if(a.sonidos.includes(id)&&typeof m.extras?.[id]==='boolean')extras[id]=m.extras[id]
 a.montaje={orden,extras,juego:parques.includes(m.juego)?m.juego:undefined}
}
export function corte(a){
 const m=a.montaje||{},sonidos=[...new Set([...(m.orden||[]),...a.sonidos].filter(id=>a.sonidos.includes(id)&&coleccion.includes(id)))]
 const doble=id=>[0,2].includes(id)?!!a.tomas?.[id]&&m.extras?.[id]!==false:m.extras?.[id]!==false
 const juego=parquesDe(a).includes(m.juego)?m.juego:juegoDe(a)
 return {sonidos,juego,doble}
}
export function iconoDe(c,id){
 if(id!==23)return pegar[id]
 return ({tobogan:'tobogan',casita:'parque',trepador:'trepar',esfera:'trepar',muelle:'muelle'})[c.juego.slice(3)]||'columpio'
}
export function nombrePista(c,id){
 if(id===23)return tituloJuego(c.juego)
 const dos=c.doble(id)
 return ({0:dos?'Dos bicis en N5':'Solo mi timbre',2:dos?'Campanilla y llaves':'Solo la campanilla',31:dos?'Chapuzón y gotas':'El chapuzón',32:dos?'Concha y gaviota':'La concha'})[id]
}
const D=[38,54,57,62,64,69],Bm=[35,54,57,62,66,71],G=[43,55,59,62,66,69],A=[45,55,59,61,64,69]
const Em=[40,55,59,62,66,71],DF=[42,54,57,62,64,69],D6=[38,54,59,62,64,69],As=[45,55,59,62,64,69]
const acordes=[[D,DF],[G,D6],[Bm,Em],[DF,G],[Em,A]]
const fuente={0:'bici',2:'bell',31:'splash',32:'shell'}
const zona={0:'pino',2:'sala',23:'brisa',31:'vaso',32:'espuma'}
export function partitura(a,modo='cancion',solo){
 const c=corte(a)
 const pasos=solo==null?c.sonidos:[solo]
 const eventos=[],tramos=[]
 const baile=modo==='baile',breve=modo==='entrada'||baile,cruda=modo==='solo'
 const u=baile?.307:30/114,compas=u*6,largo=cruda?2.45:breve?compas:compas*2
 const inicio=baile?.095:.18
 const pon=(canal,tipo,t,g,pan=0,vel=1,dur=0)=>eventos.push({canal,tipo,t,g,pan,vel,dur})
 const voz=(tipo,m,t,g,pan,d)=>pon('musica',tipo,t,g,pan,2**((m-60)/12),d)
 const pua=(m,t,g,pan=-.26,d=1.28)=>voz('nylon',m,t,g,pan,d)
 const tecla=(m,t,g,pan=.19,d=1.62)=>voz('piano',m,t,g,pan,d)
 const luz=(m,t,g,pan=.025,d=1.18)=>voz('lamina',m,t,g,pan,d)
 function armonia(ac,t,n,dinamica=1){
  const [b,x,y,z,w,v]=ac
  const impar=n%2
  // Cada ataque de guitarra tiene un pequeño desfase respecto de la mano izquierda.
  voz('bajo',b,t+.004,.175*dinamica,-.035,compas*.69)
  if(impar||n>=4)voz('bajo',b+((n===7||n===9)?-5:7),t+3*u+.013,.105*dinamica,.015,.61)
  pua(x,t+.014,.102*dinamica,-.23,.86)
  pua(z,t+.036,.086*dinamica,-.16,.94)
  pua(impar?w:y,t+1.013*u,.097*dinamica)
  pua(impar?y:w,t+2.06*u,.071*dinamica)
  pua(y,t+2.997*u,.123*dinamica,-.28,.72)
  pua(impar?z:v,t+3.066*u,.077*dinamica,-.31)
  pua(x,t+4.94*u,.064*dinamica,-.18,.52)
  for(const [j,m] of [y,z,w].entries())tecla(m,t+.042+j*.013,(impar?.066:.044)*dinamica,.36-j*.084,1.58)
  if(n>0&&n<14){
   for(const [j,g] of [[0,.057],[2,.034],[3,.048],[5,.025]])pon('musica','escoba',t+u*j+.012,g*dinamica,.35,1+j*.018)
   if(n>=3)pon('musica','caja',t+3*u+.008,.075*dinamica,-.22,.987)
  }
 }
 for(const [i,id] of pasos.entries()){
  const t=inicio+i*largo
  const fx=(tipo,dt,g,pan=0,r=1)=>pon('efectos',tipo,t+dt,g*(baile?.48:cruda?1:.74),pan,r)
  const aire=(tipo,dt,g,pan=0,r=1,d=0)=>pon('ambiente','aire-'+tipo,t+dt,g,pan,r,d)
  const [donde,juego]=c.juego.split('-')
  const doble=c.doble(id),eco=breve?3*u:.91
  const instrumento=({tobogan:'slide',trepador:'climb',esfera:'climb',muelle:'spring',casita:'slide'})[juego]||'swing'
  const titulo=nombrePista(c,id)
  const respuesta=({0:'Contesta la bici vecina',2:'Suenan las llaves',23:titulo,31:'Caen las gotas',32:'Contesta la gaviota'})[id]
  tramos.push({id,t,titulo,icono:iconoDe(c,id),eco:id!==23&&doble?t+eco:null,respuesta})
  if(!baile)aire(zona[id],-.12,id===32?.081:.059,i%2?.13:-.13,.99,largo+.27)
  if(id===23){
   const iz=donde==='29'?1:-1
   fx(instrumento,0,.341,iz*.17,donde==='29'?1.09:.975)
   if(instrumento==='climb')fx('climb',u,.29,-iz*.25,1.174)
   if(instrumento!=='slide')fx(instrumento,3*u,.261,-iz*.25,.831)
   if(!breve&&!cruda){
    if(instrumento!=='slide')fx(instrumento,6*u,.115,iz*.21,.98)
    if(donde==='29')aire('vasoBar',.44,.106,.42)
    else aire('brisa',.16,.053,-.37,1.09,2.4)
   }
  }else{
   fx(fuente[id],0,({0:.38,2:.313,31:.327,32:.278})[id],-.032)
   if(doble){
    if(id===0){fx('bici',eco,.221,-.46,1.26);fx('bici',eco+.242,.173,-.43,1.201)}
    if(id===2)fx('llaves',eco,.352,.32)
    if(id===31){aire('gota',eco,.206,.28);aire('gota',eco+u*.88,.123,-.13,1.46)}
    if(id===32&&!baile)aire('gaviota',eco,.119,.34,.97)
   }
  }
  if(cruda||baile)continue
  if(breve){
   const ac=acordes[i][0]
   voz('bajo',ac[0],t,.127,-.02,1.27)
   pua(ac[1],t+u,.089);pua(ac[2],t+2*u,.074)
   luz(escala[frase[i]],t+4*u,.205)
   if(i===4)luz(62,t+5*u,.212)
   continue
  }
  // Una pareja de compases por recuerdo. El sonido abre el primero.
  armonia(acordes[i][0],t,i*2,.68)
  armonia(acordes[i][1],t+compas,i*2+1,1)
  const m=escala[frase[i]],rev=acordes[i][1]
  luz(m,t+4.55*u,.302)
  tecla(m-12,t+4.55*u,.095,-.08)
  // El segundo compás contesta con la articulación del objeto.
  const frases={
   0:[[0,2],[1,4],[3,5],[4.5,4]],
   2:[[0,3],[2,4],[3,5],[5,3]],
   23:instrumento==='slide'?[[0,5],[1,4],[2,3],[3,2],[4,1]]:[[0,2],[1.5,4],[3,2],[4.5,5]],
   31:[[0,3],[1,5],[2,4],[4,3],[5,2]],
   32:[[0,5],[3,4],[4,2]]
  }
  for(const [j,[pulso,k]] of frases[id].entries()){
   const n=rev[k],at=t+compas+pulso*u+(j%2?.009:0)
   if(id===0||id===23)pua(n,at,.184,.146,.93)
   else tecla(n,at,.182,.17,1.02)
   if(id===2&&j===0||id===31&&j===1||id===23&&j%2===0)luz(n+12,at+.013,.062,-.25,.78)
  }
 }
 let fin=inicio+pasos.length*largo,inicioB=null,finB=null
 if(!breve&&!cruda&&pasos.length){
  if(a.margen){
   const b=motivoB(a.julio||0)
   inicioB=fin+u*7.5;finB=inicioB+b.fin
   for(const e of b.eventos)eventos.push({...e,g:e.g*.67,t:inicioB+e.t})
  }
  if(a.gotasN5)pon('ambiente','aire-fuente',fin-.44,.047,.22,1,compas*3.48)
  for(const [i,ac] of [D6,G,As,A].entries())armonia(ac,fin+i*compas,10+i,i<2?.92:.73)
  for(const [i,n] of frase.entries()){
   const t=fin+ritmo[i]*u
   luz(escala[n],t,.254,.05);pua(escala[n],t+.013,.114,-.34)
   tecla(escala[n]+12,t+.018,.062,.36)
  }
  for(const [pulso,m,g] of [[9,66,.153],[10,67,.16],[12,71,.201],[15,69,.19],[16,66,.172],[18,64,.224],[21,61,.118],[22,64,.106],[24,62,.23]]){
   tecla(m,fin+pulso*u,g,.083)
   if(pulso===24||pulso===15)luz(m+12,fin+pulso*u,.111,.21)
  }
  fin+=4*compas
  voz('bajo',38,fin,.17,0,1.52)
  for(const [i,m] of D6.slice(1).entries())pua(m,fin+.037*i,.117-i*.009,-.15+i*.076,2.24)
  fin+=2.38
 }else if(!baile)fin+=.27
 return {eventos,tramos,fin,modo,largo,inicioB,finB}
}

export function motivoB(i){
 const golpes=[[.24,.71,1.56],[.24,.62,1.52],[.24,1.05,1.73,2.52]][i]
 const eventos=golpes.map((t,j)=>{
  if(i===0)return {t,tipo:'lamina',canal:'musica',vel:2**(([62,69,71][j]-60)/12),pan:.1,g:.28,dur:1.25}
  if(i===1)return {t,tipo:'cucharas',canal:'efectos',g:.28,pan:j===2?.29:-.18,vel:j===2?.72:1.24}
  const ave=j===0||j===3
  return {t,tipo:ave?'aire-gaviota':'aire-espuma',canal:'ambiente',g:ave?.101:.223,pan:ave?-.26:.28,vel:ave?1.18:.93,dur:ave?.69:1}
 })
 return {golpes,eventos,fin:golpes.at(-1)+1.2}
}
