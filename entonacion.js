// Pequeña partitura de gestos para las voces instrumentales del camping.
// Se prepara al abrir cada bocadillo. El reloj del juego también funciona
// en silencio, al cambiar de pestaña o si se salta una intervención.
const {min,max,sin,PI}=Math
const suave=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
const pulso=(x,a,b,c,d)=>suave((x-a)/(b-a))*suave((d-x)/(d-c))
const timbre={a:[1,.06],e:[.66,.03],i:[.44,.02],o:[.82,.76],u:[.54,.95]}
const simple=v=>v.normalize('NFD')[0]
const debil=v=>/[iuü]/.test(v)
function nucleos(palabra){
 const grupos=[]
 let fin=-2
 for(let i=0;i<palabra.length;i++){
  const c=palabra[i]
  if(!/[aeiouáéíóúü]/.test(c))continue
  if(c==='u'&&/[gq]/.test(palabra[i-1])&&/[eiéí]/.test(palabra[i+1]||''))continue
  if(fin===i-1&&(debil(palabra[fin])||debil(c))){
   if(!debil(c))grupos[grupos.length-1]=i
  }else grupos.push(i)
  fin=i
 }
 return grupos
}
export function frase(texto,voz=0,limite=5.8){
 const notas=[]
 const tempo=.154+.012*sin(voz*2.39)
 let t=.043,pausa=0,exclama=false,pregunta=false
 for(const token of texto.toLowerCase().match(/[a-záéíóúüñ]+|\.{3}|[.,;:!?¿¡…]/gu)||[]){
  if(token==='¿'||token==='¡'){pregunta=token==='¿';exclama=!pregunta;continue}
  if(/^[.,;:!?…]/.test(token)){
   const anterior=notas.at(-1)
   if(anterior){
    anterior.final=token==='?'?1:token==='!'?-.7:0
    anterior.respiro=true
   }
   pausa=max(pausa,token==='…'||token==='...'? .37:token===','?.148:.235)
   exclama=pregunta=false
   continue
  }
  const vocales=nucleos(token)
  const escrita=token.search(/[áéíóú]/)
  const acento=escrita>=0?vocales.indexOf(escrita):max(0,vocales.length-(/[aeiouns]$/.test(token)?2:1))
  const enlace=/^(?:mi|el|la|al|a|del|con|un|y|de|se|me|que|le|lo|en|te|los|si|nos)$/.test(token)
  let inicio=0
  for(let i=0;i<vocales.length;i++){
   const j=vocales[i],entre=token.slice(inicio,j)
   const cierre=/[mbpv]/.test(entre)
   const fuerte=acento===i&&!enlace
   const [alto,redonda]=timbre[simple(token[j])]
   const duracion=tempo*(fuerte?1.31:enlace?.76:.97)+.013*min(3,entre.length)
   t+=pausa+(cierre?.027:0)
   notas.push({t,duracion,apertura:alto*(fuerte?1:enlace?.55:.78),redonda,cierre,
    fuerza:fuerte?(exclama?1:.82):.24,pregunta,final:0,respiro:false})
   t+=duracion;pausa=0;inicio=j+1;exclama=false
  }
 }
 // En frases largas, agrupar sílabas débiles en vez de hacer vibrar la
 // mandíbula al ritmo de cada letra. Mantener oclusiones y puntuación.
 if(t>limite){
  for(let i=notas.length-2;i>0;i--){
   const a=notas[i],b=notas[i+1]
   if(!a.respiro&&!a.cierre&&!b.cierre&&a.fuerza<.3&&a.redonda<.5&&b.duracion<.26){
    b.duracion+=a.duracion;b.t=a.t;notas.splice(i,1)
   }
  }
  const k=limite/t
  for(const n of notas){n.t*=k;n.duracion*=k}
  t=limite
 }
 const fuerte=notas.find(n=>n.fuerza>.5)
 const pausaCentral=notas.find(n=>n.respiro&&n.t>t*.18&&n.t<t*.76)
 return {notas,total:notas.length?t+.048:0,primero:fuerte?.t??.09,
  pausa:pausaCentral?pausaCentral.t+pausaCentral.duracion:t*.63}
}
function interpretar(f,t,s){
 s.t=t;s.habla=t>=0&&t<f.total
 s.abrir=s.redondear=s.acento=s.pausa=s.tono=0
 if(!s.habla)return
 const ns=f.notas
 // Buscar por tiempo absoluto permite saltar una frase a mitad de una vocal.
 let j=0
 while(j+1<ns.length&&t>=ns[j+1].t)j++
 const n=ns[j],sig=ns[j+1]
 const q=(t-n.t)/n.duracion
 if(q<0)return
 if(q>=1){
  s.pausa=n.respiro?pulso(t-n.t-n.duracion,0,.053,.155,.235):0
  return
 }
 const entra=ns[j-1]&&!ns[j-1].respiro&&!n.cierre
 const sale=sig&&!n.respiro&&!sig.cierre
 const contacto=(a,b)=>.34*min(a.apertura,b.apertura)
 const ini=entra?contacto(ns[j-1],n):0,fin=sale?contacto(n,sig):0
 const abrir=suave((q-(n.cierre?.116:0))/(n.cierre?.395:.43)),cerrar=suave((q-.56)/.44)
 s.abrir=(ini+(n.apertura-ini)*abrir)*(1-cerrar)+fin*cerrar
 s.redondear=n.redonda*(1-cerrar)+(sale?sig.redonda*cerrar:0)
 s.acento=n.fuerza*sin(PI*q)**2
 s.tono=(n.final||.25*+n.pregunta)*suave(q)
}
// Charla de fondo: frases sueltas para quien habla sin que se lea lo que dice.
const DICHOS=['¿Y tú qué tal? Aquí hace mucho calor, ¿no?','Pues mira, ayer fuimos a la playa y volvimos tarde.','¡Anda, si ya son las seis! Hay que ir a por el pan.','A mí me gusta más este sitio, da la sombra.','No sé, luego lo miramos con calma.','¡Que no, que era por el otro lado!','Dos de estas y una de aquellas, y ya está.','Ponte crema, que te vas a quemar.']
export function murmullo(voz=0){
 const lista=DICHOS.map((_,i)=>frase(DICHOS[(i*3+voz)%DICHOS.length],voz)),total=lista.reduce((a,f)=>a+f.total+.55,0)
 return (t,s)=>{t=((t%total)+total)%total;for(const f of lista){if(t<f.total+.55){interpretar(f,t,s);s.habla=t<f.total+.2;return s}t-=f.total+.55}}
}
// Un solo reloj para las dos caras y los objetos que se enseñan.
export function iniciarVoces(e,texto,replica='',demostracion=0){
 const k=e.historia,visita=!!k
 const ella=frase(replica,5,visita?1.55:.424)
 const otra=frase(texto,e.vecino?.i??3,visita?5.8:2.16)
 const inicio=max(ella.total+(replica ? .114 : .048),demostracion)
 const afecto=k==='orilla'||/abuelo|de pequeñas|me recuerda|cerrar el maletero/i.test(texto)?'nostalgia':
  /ha salido|te guardo|primera fila|¡ana!/i.test(texto)?'orgullo':
  /¡|¿a que/i.test(texto)?'asombro':k==='jan'&&demostracion?'atenta':'curiosa'
 e.turno={ella,otra,inicio,afecto,yo:{},otro:{},t:0}
 leerVoces(e,0)
}
export function leerVoces(e,t){
 const v=e.turno
 if(!v)return
 v.t=t
 const {yo,otro,ella,otra,inicio,afecto}=v
 const local=t-inicio
 interpretar(ella,t,yo);interpretar(otra,local,otro)
 e.contesta=yo.habla?t:-1;e.dice=otro.habla?local:-1
 const miraMano=e.historia==='jan'&&v.finRitmo>0?pulso(t,0,.145,v.finRitmo+.115,v.finRitmo+.442):0
 yo.mano=miraMano
 const oye=pulso(local,-.13,.14,otra.total-.12,otra.total+.59)
 const reaccion=pulso(local-otra.primero,.096,.288,.446,.866)
 const piensa=pulso(local-otra.pausa,-.088,.107,.194,.533)
 const final=pulso(local-otra.total,-.167,.14,.53,1.21)
 yo.gesto=miraMano>.12?'atenta':yo.habla?'orgullo':afecto
 yo.intensidad=miraMano>.12?miraMano:yo.habla?.48:max(.34*oye,.96*reaccion,.75*piensa,.58*final)
 yo.escucha=oye;yo.pensar=piensa;yo.reaccion=reaccion;yo.final=final
 // Una pausa para entender, o una leve inclinación al recibir la respuesta.
 yo.asentir=afecto==='nostalgia'?.074*piensa:afecto==='asombro'?-.117*reaccion+.055*final:
  .088*final-.048*reaccion+.021*yo.acento
 yo.respirar=piensa+.44*final
 otro.escucha=pulso(t,0,.129,max(.15,inicio-.085),inicio+.12)
 otro.mano=miraMano
 otro.gesto=otro.escucha>.36?'atenta':afecto
 otro.intensidad=max(.55*otro.escucha,.74*reaccion,.39*oye)
 otro.pensar=otro.pausa;otro.reaccion=reaccion;otro.final=final
 otro.asentir=.044*otro.acento-.088*otro.tono+.058*otro.pausa+.049*otro.escucha
 otro.respirar=otro.pausa+.54*otro.escucha
}
