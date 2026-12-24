// El cuerpo de Anahí: una malla continua por prenda sobre un esqueleto de 102 huesos.
// Las articulaciones de personaje.js mandan; aquí se reparten entre codos, rodillas,
// hombros, muñecas, dedos y puntas de los pies para que la piel y la tela se doblen.
import * as T from 'three'
import {Esqueleto} from './sombras.js'
import {datosAnahi} from './figura-datos.js'
import {telasAnahi} from './figura-tela.js'
import {crearPeinado} from './peinado.js'
import {componer,pintar,contorno,apartaBrazo} from './persona.js'
import {telasPersona} from './persona-tela.js'
import {mideLente} from './luz-personas.js'
const {sin,cos,min,max,abs,PI,exp,hypot,atan2}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v)),paso=(a,b,v)=>{const t=lim((v-a)/(b-a));return t*t*(3-2*t)}
// Forma de cada agarre. d: flexión de las dos falanges, del índice al meñique.
// p: oposición, cierre y flexión del pulgar. a: abanico. El giro lleva la mano que
// cuelga (dedos abajo, palma al muslo) al sistema en que se define cada gesto.
const G=(giro,d,p,a=0)=>({giro,d,p,a})
export const AGARRES={
 libre:G('reposo',[.30,.34,.40,.44,.50,.54,.58,.60],[.42,.10,.16,.22]),
 foto:G('poste',[.95,.85,1.0,.95,1.05,1.0,1.1,1.05],[.75,.15,.20,.25]),
 vaso:G('poste',[.72,.72,.78,.78,.84,.84,.92,.92],[.95,-.05,.20,.30]),
 palo:G('poste',[1.38,1.45,1.42,1.5,1.45,1.5,1.45,1.5],[1.05,.35,.40,.55]),
 cuchara:G('poste',[1.15,1.35,1.35,1.5,1.45,1.5,1.45,1.5],[1.0,.30,.30,.45]),
 plato:G('plato',[.28,.30,.26,.28,.28,.30,.34,.36],[-.10,-.10,.30,.45],.10),
 borde:G('frente',[1.05,.95,1.08,1.0,1.12,1.0,1.15,1.05],[.55,.25,.25,.40]),
 indice:G('frente',[.02,.06,1.35,1.5,1.45,1.5,1.45,1.5],[.95,.45,.45,.60]),
 pinza:G('frente',[.72,.80,.82,.92,1.15,1.2,1.25,1.3],[1.02,.12,.18,.36]),
 barra:G('frente',[1.30,1.45,1.32,1.48,1.34,1.5,1.36,1.5],[1.05,.40,.35,.50]),
 agua:G('frente',[.10,.14,.08,.12,.10,.14,.16,.18],[.10,.35,.05,.10],-.08),
 poste:G('poste',[.98,1.05,1.0,1.08,1.02,1.1,1.05,1.12],[1.0,.10,.25,.40]),
 cuenco:G('cuenco',[.34,.46,.36,.48,.38,.50,.44,.54],[.10,.42,.12,.18],-.10),
 aro:G('frente',[.62,.86,.72,.94,.82,1.0,.92,1.05],[1.05,-.10,.10,.28]),
 bici:G('frente',[1.15,1.30,1.2,1.35,1.25,1.4,1.28,1.42],[.95,.30,.30,.45]),
 cinta:G('cuenco',[.75,.95,.80,1.0,.85,1.0,.90,1.05],[.30,-.10,.45,.55]),
 abierta:G('reposo',[-.10,.04,-.12,.02,-.10,.04,-.06,.06],[-.18,-.22,-.05,.02],.24),
 puño:G('reposo',[.95,1.05,1.02,1.12,1.08,1.18,1.12,1.2],[.90,.22,.34,.46])
}
const DEDOS=['indice','corazon','anular','menique'],ABANICO=[1,.25,-.45,-1.15]
const base=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
const V=(x,y,z)=>new T.Vector3(x,y,z)
const GIROS={}
for(const s of [-1,1])GIROS[s]={reposo:new T.Quaternion(),
 frente:base(V(0,s,0),V(0,0,-1),V(-s,0,0)),poste:base(V(1,0,0),V(0,0,-1),V(0,1,0)),
 cuenco:base(V(0,-s,0),V(0,0,-1),V(s,0,0)),plato:base(V(0,-s,0),V(s,0,0),V(0,0,1))}
const nada=new T.Quaternion(),uno=new T.Vector3(1,1,1)

// Qué tramo de cada malla lleva puesto en cada conjunto, de la primera zona a la última.
const CONJUNTO={rayas:{piel:['cuerpo','calzada'],ropa:['munecas','bajo'],pelo:['melena','base']},
 blusa:{piel:['cuerpo','calzada'],ropa:['bajo','munecas2'],pelo:['melena','base']},
 agua:{piel:['descalza','cuerpo'],ropa:['banador','munecas'],pelo:['base','recogido']}}
export function crearFigura({root,balanceo,hip,upper,head,pack,cantimplora,toalla,limbs,hat,flor,goggles,arnes}){
 const datos=datosAnahi(),telas=telasAnahi(),H={},huesos=[],inversas=[]
 const atar=(n,padre,x=0,y=0,z=0)=>{const b=new T.Bone();b.name='H '+n;b.position.set(x,y,z);padre.add(b);H[n]=b;return b}
 atar('pelvis',hip);atar('cintura',hip);atar('pecho',upper);atar('cuello',upper,0,.40,0);atar('cabeza',head)
 atar('arnes',arnes);atar('gorro',hat);atar('flor',flor);atar('gafas',goggles);atar('gafasM',head);atar('rodete',head,0,.255,-.207);atar('carga',pack);atar('bidon',cantimplora);atar('toalla',toalla)
 for(const l of limbs){
  const k=l.s<0?'D':'I',s=l.s
  atar('clavicula'+k,upper,s*.045,.335,-.01);atar('hombro'+k,upper,s*.179,.336,0);atar('brazo'+k,l.arm);atar('codo'+k,l.arm,0,-.192,0)
  atar('antebrazo'+k,l.fore);atar('giroA'+k,l.fore,0,-.145,0);atar('giroB'+k,l.fore,0,-.145,0);atar('mano'+k,l.wrist)
  for(const d of [...DEDOS,'pulgar']){atar(d+'1'+k,H['mano'+k]);atar(d+'2'+k,H[d+'1'+k])}
  atar('cadera'+k,hip,s*.092,0,0);atar('muslo'+k,l.thigh);atar('rodilla'+k,l.thigh,0,-.218,0);atar('pierna'+k,l.knee);atar('tobillo'+k,l.knee,0,-.188,0);atar('pie'+k,l.ankle);atar('punta'+k,l.ankle,0,-.098,.072);atar('dedosPie'+k,l.ankle,0,-.0575,.072)
 }
 const M=new T.Matrix4(),eje=new T.Vector3(0,0,1),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3()
 for(const [n,x,y,z,a] of datos.huesos){if(!H[n])throw Error('Hueso '+n);huesos.push(H[n]);inversas.push(new T.Matrix4().compose(v1.set(x,y,z),q1.setFromAxisAngle(eje,a),uno).invert())}
 const peinado=crearPeinado(datos,{root,balanceo,hip,upper,head,pack,limbs,bultos:telas.u.melena})
 peinado.huesos.forEach((h,i)=>{huesos.push(h);inversas.push(new T.Matrix4().makeTranslation(-peinado.reposo[i].x,-peinado.reposo[i].y,-peinado.reposo[i].z))})
 const esqueleto=new Esqueleto(huesos,inversas),mallas={}
 const NOMBRE={piel:'Piel de Anahí',ropa:'Ropa de Anahí',equipaje:'Equipaje',pelo:'Melena de Anahí',sombrero:'Sombrero de paja',gafas:'Gafas de bucear',cristal:'Cristales de las gafas'}
 {// Relojes y pulseras se repiten al final del orden: así también quedan junto a la blusa.
  const g=datos.mallas.ropa,z=g.userData.zonas
  if(!z.munecas2){const I=g.index.array,[o,n]=z.munecas,N=new Uint32Array(I.length+n);N.set(I);N.set(I.subarray(o,o+n),I.length);z.munecas2=[I.length,n];g.setIndex(new T.BufferAttribute(N,1))}
 }
 for(const [n,o] of Object.entries(datos.mallas)){
  // Cada Anahí elige su tramo; los datos de la malla los comparten todas.
  const g=new T.BufferGeometry();for(const k in o.attributes)g.setAttribute(k,o.attributes[k]);g.setIndex(o.index);g.boundingSphere=o.boundingSphere;g.userData=o.userData
  const m=new T.SkinnedMesh(g,telas[n]||telas.tela);m.name=NOMBRE[n]||n
  m.bind(esqueleto,new T.Matrix4());m.castShadow=m.receiveShadow=n!=='cristal';m.renderOrder=n==='cristal'?2:21;m.boundingSphere=new T.Sphere(new T.Vector3(0,.75,0),1.5);mideLente(m,head,telas.u.lejos);root.add(m);mallas[n]=m
 }
 // Personaje propio: otra malla sobre los mismos huesos. La melena larga es la de Anahí, teñida.
 let propia=null,bulto=contorno({arriba:{tipo:'camiseta'},abajo:{tipo:'corto'}})
 function persona(look,talla={ancho:1,grueso:1}){
  const mia=!!look
  if(mia&&!propia){
   const t=telasPersona(telas.u.melena);t.u.mojada=telas.u.mojada;t.u.sonrojo=telas.u.sonrojo;t.u.carne=telas.u.carne;t.u.uLejos=telas.u.lejos
   const esq=new Esqueleto(huesos,inversas.map(m=>m.clone())),m=new T.SkinnedMesh(undefined,t.cuerpo)
   m.name='Personaje propio';m.bind(esq,new T.Matrix4());m.castShadow=m.receiveShadow=true;m.renderOrder=21;m.boundingSphere=new T.Sphere(new T.Vector3(0,.75,0),1.5)
   m.layers.mask=mallas.piel.layers.mask;mideLente(m,head,telas.u.lejos);root.add(m);propia={t,esq,malla:m}
  }
  if(propia){
   propia.malla.visible=mia
   if(mia){
    const antes=propia.ropa;propia.ropa=componer(look);propia.ropa.usos=(propia.ropa.usos||0)+1;if(antes)antes.usos--;propia.malla.geometry=propia.ropa.cerca;pintar(propia.t.u,look)
    const E=new T.Matrix4(),{ancho:a,grueso:g}=talla,b=(1+g)/2
    datos.huesos.forEach(([n],i)=>{const r=n.replace(/[DI]$/,'');const e=['pelvis','cintura','pecho','clavicula','arnes'].includes(r)?[a,g]:['hombro','brazo','codo','antebrazo','cadera','muslo','rodilla','pierna'].includes(r)?[b,b]:[1,1];propia.esq.boneInverses[i].copy(E.makeScale(e[0],1,e[1])).multiply(inversas[i])})
    telas.u.melena.tinte.value.set(look.pelo.color)
   }
  }
  telas.u.melena.conTinte.value=mia?1:0
  mallas.piel.visible=mallas.ropa.visible=!mia;mallas.pelo.visible=!mia||look.pelo.estilo==='melena'
  mallas.equipaje.skeleton=mia?propia.esq:esqueleto
  bulto=mia?contorno(look,talla):suyo(traje)
  return mia?propia:null
 }
 // Datos fijos de cada dedo, en los ejes de la mano.
 const E={brazo:.66,ded:[[-.066,.0305,.20,.047],[-.069,.0100,.05,.052],[-.067,-.0105,-.10,.047],[-.062,-.0295,-.26,.038]],pulgar:{o:[-.004,-.020,.030],d:[-.20,-.66,.72],l:.030}}
 const manos=limbs.map(l=>{
  const s=l.s,k=s<0?'D':'I',f=E.ded.map(([y,z,a,l],i)=>({a:H[DEDOS[i]+'1'+k],b:H[DEDOS[i]+'2'+k],eje:V(0,-s*sin(a),-s*cos(a)),o:V(0,y,z),m:V(0,y-cos(a)*l*.5,z+sin(a)*l*.5)}))
  const h=hypot(...E.pulgar.d),u=V(E.pulgar.d[0]*s/h,E.pulgar.d[1]/h,E.pulgar.d[2]/h),o=V(E.pulgar.o[0]*s,E.pulgar.o[1],E.pulgar.o[2])
  const p={a:H['pulgar1'+k],b:H['pulgar2'+k],eje:u.clone().cross(V(-s*.80,-.30,-.52)).normalize(),o,m:o.clone().addScaledVector(u,E.pulgar.l)}
  return {l,s,k,f,p,val:Float32Array.from([...AGARRES.libre.d,...AGARRES.libre.p,0]),meta:new Float32Array(13),giro:new T.Quaternion(),peso:0,tuerce:0}
 })
 const gira=(h,q,o)=>{h.quaternion.copy(q);h.position.copy(o).sub(v2.copy(o).applyQuaternion(q))}
 // Parte de un giro que es vuelta sobre el eje del miembro.
 const vuelta=q=>2*atan2(q.y,q.w),cerca=(a,b)=>a+2*PI*Math.round((b-a)/(2*PI))
 const suyo=t=>contorno(t==='agua'?{arriba:{tipo:'entero'}}:{arriba:{tipo:t==='blusa'?'blusa':'camiseta'},abajo:{tipo:'corto'}})
 let traje='',primera=true,reloj=0,bota=0,botaV=0,ladeo=0
 function vestir(que){
  if(que===traje)return
  traje=que;telas.u.banador.value=que==='agua'?1:0;if(!propia?.malla.visible)bulto=suyo(que)
  for(const [n,[a,b]] of Object.entries(CONJUNTO[que])){const g=mallas[n].geometry,z=g.userData.zonas;g.setDrawRange(z[a][0],z[b][0]+z[b][1]-z[a][0])}
 }
 vestir('rayas')
 function abre(tipo){return AGARRES[tipo]||AGARRES.libre}
 function mueveMano(m,dt,state,andar,correr){
  const {l,s}=m,tipo=l.palma.geometry,g=abre(tipo),quieto=tipo==='libre',f=primera?1:1-exp(-dt*(quieto?9:17)),abierta=l.abierta||0,cierra=quieto?.72*correr+.10*andar:0
  const A=AGARRES.abierta,Z=AGARRES.puño,L=AGARRES.libre,j=l.mando,w0=quieto&&j?j.w:0
  for(let i=0;i<13;i++){
   const toma=q=>i<8?q.d[i]:i<12?q.p[i-8]:q.a
   let v=toma(g)
   if(quieto){v+=(toma(Z)-v)*cierra;v+=.045*sin(reloj*.9+i*1.7+s)*(1-correr);if(abierta)v+=(toma(A)-v)*abierta}
   if(w0>.001){
    // Un gesto de la biblioteca: cuánto cierra la mano, cuánto la abre, y si estira el índice o el pulgar.
    let u=toma(L)+(toma(Z)-toma(L))*j.agarre;u+=(toma(A)-u)*max(j.abre,.6*lim(1-j.agarre*7));if(i<2)u+=(.03-u)*j.indice;if(i>7&&i<12)u+=(toma(A)-u)*j.pulgar;v+=(u-v)*w0
   }
   m.val[i]+=(v-m.val[i])*(w0>.05?1-exp(-dt*19):f)
  }
  // El giro del gesto entra con el mismo peso con que el brazo llega a él.
  const meta=quieto?0:1,w=primera?1:1-exp(-dt*16);m.peso+=(meta-m.peso)*w
  if(!quieto)m.giro.slerp(GIROS[s][g.giro],m.peso<.35?1:w)
  q1.copy(nada).slerp(m.giro,m.peso)
  // Colgando, la palma mira un poco hacia atrás y la muñeca cede.
  const suelta=(1-m.peso)*(1-w0);q1.multiply(q2.setFromAxisAngle(v1.set(0,1,0),-s*.42*suelta)).multiply(q2.setFromAxisAngle(v1.set(0,0,1),s*(.10+.05*andar)*suelta))
  H['mano'+m.k].quaternion.copy(q1)
  q2.copy(l.wrist.quaternion).multiply(q1);m.tuerce=lim(cerca(vuelta(q2),primera?0:m.tuerce),-3.6,3.6)
  H['giroA'+m.k].quaternion.setFromAxisAngle(v1.set(0,1,0),m.tuerce*.45);H['giroB'+m.k].quaternion.setFromAxisAngle(v1.set(0,1,0),m.tuerce*.88)
  for(let i=0;i<4;i++){
   const d=m.f[i];q1.setFromAxisAngle(d.eje,m.val[i*2]);q1.premultiply(q2.setFromAxisAngle(v1.set(1,0,0),-m.val[12]*ABANICO[i]));gira(d.a,q1,d.o)
   q1.setFromAxisAngle(d.eje,m.val[i*2+1]);gira(d.b,q1,d.m)
  }
  const [op,ci,f1,f2]=m.val.subarray(8,12)
  q1.setFromAxisAngle(v1.set(0,1,0),-s*op).multiply(q2.setFromAxisAngle(v1.set(1,0,0),ci)).multiply(q3.setFromAxisAngle(m.p.eje,f1));gira(m.p.a,q1,m.p.o)
  q1.setFromAxisAngle(m.p.eje,f2);gira(m.p.b,q1,m.p.m)
 }
 function update(t,dt,state){
  reloj+=dt
  const velocidad=state.speed||0,andar=lim(velocidad/1.6),correr=state.bike||state.swim?0:paso(3.2,5.2,velocidad)
  H.cintura.quaternion.copy(nada).slerp(upper.quaternion,.5);H.cintura.position.copy(upper.position).multiplyScalar(.5)
  H.cuello.quaternion.copy(nada).slerp(head.quaternion,.42)
  // El tronco se comprime al caer y se estira al despegar.
  const e=state.estira||0;H.pecho.scale.set(1-.42*e,1+e,1-.42*e);H.cintura.scale.set(1-.55*e,1+e*.9,1-.55*e);H.arnes.scale.copy(H.pecho.scale)
  for(const m of manos){
   const {l,s,k}=m,q=l.arm.quaternion,cede=l.cede||1
   // Con la mano libre, el brazo rodea lo que abulta la ropa. Al soltar algo lo hace poco a poco, sin latigazo.
   m.libre=l.palma.geometry!=='libre'?0:m.libre==null?1:min(1,m.libre+dt*4)
   if(!state.swim)apartaBrazo(l,l.arm,l.fore,l.wrist,upper,bulto,m.libre)
   H['codo'+k].position.y=-.192*cede;H['giroA'+k].position.y=H['giroB'+k].position.y=-.145*cede
   // El hombro acompaña la dirección del brazo, no su vuelta.
   const tw=vuelta(q);q1.setFromAxisAngle(v1.set(0,1,0),-tw*.72);q2.copy(q).multiply(q1)
   v2.set(0,-1,0).applyQuaternion(q);const alza=lim((v2.y+.72)*.62)+.18*lim(v2.x*s),frente=lim(v2.z,-1,1)
   const c=H['clavicula'+k];c.quaternion.setFromAxisAngle(v1.set(0,0,1),s*.34*alza).multiply(q3.setFromAxisAngle(v1.set(0,1,0),-s*.20*frente))
   H['hombro'+k].quaternion.copy(q2)
   v1.set(s*.134,0,.01).applyQuaternion(c.quaternion).sub(v2.set(s*.134,0,.01));H['hombro'+k].position.copy(l.arm.position).addScaledVector(v1,.55)
   c.position.set(s*.045,.335,-.01).addScaledVector(v1,.12)
   H['codo'+k].quaternion.copy(nada).slerp(l.fore.quaternion,.5)
   // Pantalón y muslo comparten dirección; el pliegue de la rodilla se reparte.
   const p=l.thigh.quaternion,tp=vuelta(p);H['cadera'+k].quaternion.copy(p).multiply(q1.setFromAxisAngle(v1.set(0,1,0),-tp*.6)).slerp(nada,.10)
   H['cadera'+k].position.copy(l.thigh.position)
   H['rodilla'+k].quaternion.copy(nada).slerp(l.knee.quaternion,.5);H['tobillo'+k].quaternion.copy(nada).slerp(l.ankle.quaternion,.5)
   H['punta'+k].quaternion.setFromAxisAngle(v1.set(1,0,0),-(l.punta||0));H['dedosPie'+k].quaternion.copy(H['punta'+k].quaternion)
   mueveMano(m,dt,state,andar,correr)
  }
  H.bidon.scale.setScalar(cantimplora.visible?1:.0001);H.toalla.scale.setScalar(toalla.visible?1:.0001)
  mallas.equipaje.visible=pack.visible;mallas.sombrero.visible=hat.visible
  mallas.gafas.visible=mallas.cristal.visible=goggles.visible
  // La cinta de las gafas reparte su giro: delante acompaña al cristal y en la nuca se queda.
  H.gafasM.quaternion.copy(nada).slerp(goggles.quaternion,.5);H.gafasM.position.copy(goggles.position).multiplyScalar(.5)
  H.gafasM.scale.x=1-.022*min(1,abs(goggles.rotation.x)/.58)
  peinado.update(t,dt,state,mallas.pelo.visible||!!propia?.malla.visible,traje!=='agua'||!mallas.pelo.visible)
  H.rodete.quaternion.copy(peinado.mono)
  primera=false
 }
 // Un punto de la suela en el mundo: pasada la raíz de los dedos manda la puntera.
 function suela(l,x,z,v){
  const k=l.s<0?'D':'I',agua=traje==='agua'
  if(z>.072)return v.set(x,-.0245,z-.072).applyMatrix4(H[(agua?'dedosPie':'punta')+k].matrixWorld)
  return v.set(x,agua?-.082:-.1225,z).applyMatrix4(l.ankle.matrixWorld)
 }
 return {get tronco(){return propia?.malla.visible?[propia.malla]:[mallas.ropa,mallas.piel]},mallas,telas,datos,H,manos,peinado,vestir,persona,update,suela,reset(){peinado.reset();primera=true}}
}
