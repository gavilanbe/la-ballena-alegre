// Formato de intercambio local. Se importan únicamente valores y referencias válidas.
const validar=b=>{if(!b)throw Error('Datos incompatibles')}
import {leerMontaje} from './partitura.js'
import {leerCompra,leerSuper} from './surtido.js'
import {leerFila} from './historias.js'
import {leerCabanas} from './cabana.js'
import {leerPinones} from './pinones.js'
import {leerLoco,leerAlcorque} from './vivo/loco/memoria.js'
import {leerMasa} from './pizza/guarda.js'
import {leerVivo} from './vivo/guardar.js'
import {leerSelf} from './self/recuerdo.js'
import {leerBar} from './vivo/barplaza/memoria.js'
export function leerCopia(texto,{hallazgos,tasks,rutas,places}){
 const doc=JSON.parse(texto)
 validar(doc?.juego==='La última verbena'&&doc.version===1&&doc.aventura)
 const origen=doc.aventura,a={marcas:{}}
 const unicos=(lista,acepta)=>{
  validar(Array.isArray(lista)&&lista.every(acepta))
  return [...new Set(lista)]
 }
 for(const k of ['iniciada','bici','fin','iman','cometa','pato','estrellas']){
  validar(typeof origen[k]==='boolean')
  a[k]=origen[k]
 }
 a.items=unicos(origen.items,id=>hallazgos.some(h=>h.id===id))
 a.amistad=unicos(origen.amistad,i=>Number.isInteger(i)&&i>=0&&i<24)
 a.sonidos=unicos(origen.sonidos,id=>[0,2,23,31,32].includes(id))
 // Una bici recogida puede seguir pendiente de la primera toma.
 validar((a.bici||!a.sonidos.includes(0))&&(!a.fin||a.sonidos.length===5))
 if(origen.tomas!=null){
  a.tomas={}
  for(const id of [0,2])if(a.sonidos.includes(id)&&[0,1].includes(origen.tomas[id]))a.tomas[id]=origen.tomas[id]
 }
 if([0,2].includes(origen.ensayoN5)&&[0,2].every(id=>a.sonidos.includes(id)))a.ensayoN5=origen.ensayoN5
 for(const k of ['guiaN5','aplazarN5','automaticaN5','gotasN5'])if(typeof origen[k]==='boolean')a[k]=origen[k]
 for(const r of rutas){
  const n=origen.marcas?.[r.id]
  if(Number.isFinite(n)&&n>0&&n<86400)a.marcas[r.id]=n
 }
 a.color=Number.isInteger(origen.color)&&origen.color>=0&&origen.color<=8?origen.color:0
 // Campos opcionales. Una partida anterior no tiene por qué contenerlos.
 if(['columpio','tobogan','esfera','muelle','trepador','casita'].includes(origen.juegoParque))a.juegoParque=origen.juegoParque
 if(origen.saltos&&typeof origen.saltos==='object'){
  a.saltos={}
  for(const k of ['columpio','columpioB','columpio2','levante','levanteB','bomba']){const n=origen.saltos[k];if(Number.isInteger(n)&&n>0&&n<900)a.saltos[k]=n}
 }
 for(const k of ['rival','dedicatoria','buscando','eco'])if(typeof origen[k]==='boolean')a[k]=origen[k]
 if(origen.carrete)a.carrete=unicos(origen.carrete,i=>Number.isInteger(i)&&i>=0&&i<6)
 const valido=q=>q&&Number.isInteger(q.sonidos)&&q.sonidos>=0&&q.sonidos<=a.sonidos.length
 if(origen.compra)a.compra=leerCompra(origen.compra)
 if(origen.super){const q=leerSuper(origen.super);if(Object.keys(q).length)a.super=q}
 const cabanas=leerCabanas(origen.cabanas);if(cabanas)a.cabanas=cabanas
 const pinones=leerPinones(origen.pinones);if(pinones)a.pinones=pinones
 const loco=leerLoco(origen.loco);if(loco)a.loco=loco
 const alcorque=leerAlcorque(origen.alcorque);if(alcorque)a.alcorque=alcorque
 const masa=leerMasa(origen.masa);if(masa)a.masa=masa
 const vivo=leerVivo(origen.vivo);if(vivo)a.vivo=vivo
 const self=leerSelf(origen.self);if(self)a.self=self
 // La bici: dónde se quedó y qué lleva colgado.
 if(Array.isArray(origen.aparcada)&&origen.aparcada.length===4&&origen.aparcada.every(Number.isFinite)&&origen.aparcada[0]>-80&&origen.aparcada[0]<760&&origen.aparcada[1]>-150&&origen.aparcada[1]<740)a.aparcada=origen.aparcada
 if(Array.isArray(origen.adornos))a.adornos=[...new Set(origen.adornos.filter(k=>typeof k==='string'&&/^[a-z]{1,16}$/.test(k)))].slice(0,24)
 const {picnic,colada}=origen
 if(valido(picnic)&&[1,2,3].includes(picnic.fase))a.picnic={fase:picnic.fase,sonidos:picnic.sonidos}
 if(valido(colada))a.colada={sonidos:colada.sonidos,recogida:colada.recogida===true,seca:colada.seca===true}
 if(origen.recuerdos){
  a.recuerdos={}
  for(const i of a.amistad){
   const f=origen.recuerdos[i]
   if(!Array.isArray(f)||!places.some(p=>p.id===f[0])||typeof f[1]!=='boolean'||typeof f[2]!=='string'||f[2].length>256)continue
   a.recuerdos[i]=f.slice(0,3)
  }
 }
 if(origen.vueltas){
  a.vueltas={}
  for(const r of rutas){
   const v=origen.vueltas[r.id]
   if(!v||!a.marcas[r.id])continue
   const h=v.huella,t=v.tramos,fin=Math.ceil(a.marcas[r.id]*100)+1
   validar(Array.isArray(t)&&t.length===r.puntos.length&&t.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=fin&&(!i||n>=t[i-1])))
   validar(Array.isArray(h)&&h.length<=3600&&h.every((q,i)=>Array.isArray(q)&&q.length===4&&q.every(Number.isInteger)&&q[0]>=0&&q[0]<=fin&&(!i||q[0]>h[i-1][0])&&q[1]>-8000&&q[1]<76000&&q[2]>-15000&&q[2]<74000&&Math.abs(q[3])<1000000))
   a.vueltas[r.id]={huella:h,tramos:t}
  }
 }
 if(Number.isInteger(origen.julio)&&origen.julio>=0&&origen.julio<=2)a.julio=origen.julio
 if(Number.isSafeInteger(origen.numero)&&origen.numero>1&&origen.numero<100000)a.numero=origen.numero
 if(origen.oroVisto===true)a.oroVisto=true
 if(origen.luzManual===true)a.luzManual=true
 if(origen.margen===true)a.margen=true
 if(origen.barPlaza)a.barPlaza=leerBar(origen.barPlaza)
 leerFila(a,origen);leerMontaje(a,origen)
 const q=origen.pos
 if(q!=null){
  validar(Array.isArray(q)&&q.length===7&&q.slice(0,3).every(Number.isFinite))
  validar(q[0]>-80&&q[0]<760&&q[1]>-150&&q[1]<740&&Math.abs(q[2])<1000000)
  validar(typeof q[3]==='boolean'&&[0,1].includes(q[4])&&typeof q[5]==='boolean'&&places.some(p=>p.id===q[6]))
  a.pos=q
 }
 return {aventura:a,stamps:unicos(doc.stamps,id=>tasks.some(t=>t[0]===id))}
}
export function descargarCopia(aventura,stamps){
 const b=new Blob([JSON.stringify({juego:'La última verbena',version:1,aventura,stamps})],{type:'application/json'})
 const a=document.createElement('a'),url=URL.createObjectURL(b)
 a.href=url;a.download='La Ballena Alegre · Verano '+(aventura.numero||1)+' · '+new Date().toISOString().slice(0,10)+'.json'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),12000)
}
