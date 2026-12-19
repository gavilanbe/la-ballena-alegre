import * as T from 'three'
import {tramosN5,parcelasDelCruce} from './lindes.js'

// Una sección irregular de seto podado. La parte baja deja asomar los tallos.
// Usamos instancias de la misma malla en las tres hileras bajo los pinos.
function mata(){
 const perfil=[[.04,-.23],[.21,-.423],[.68,-.488],[.918,-.442],[.985,-.26],
   [1,.041],[.977,.299],[.876,.457],[.51,.49],[.19,.414],[.04,.264]]
 const c=[],n=perfil.length
 function punto(i,j){
  const [y,z]=perfil[j%n]
  const q=(i===0||i===3),a=i*45.62+j%n*87.1
  const u=(i/3-.5)*(1-.24*Math.pow(2*y-1,4))+.027*Math.sin(a)
  return [u,y*(q?.933:1)+.022*Math.cos(a),z*(q?.823:1)+.019*Math.sin(a)]
 }
 function cara(a,b,d){c.push(...a,...b,...d)}
 for(let i=0;i<3;i++)for(let j=0;j<n;j++){
  const a=punto(i,j),b=punto(i,j+1),d=punto(i+1,j+1),e=punto(i+1,j)
  cara(a,b,e);cara(b,d,e)
 }
 for(let j=0;j<n;j++){
  cara([-.499,.57,0],punto(0,j+1),punto(0,j))
  cara([.499,.57,0],punto(3,j),punto(3,j+1))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(c,3))
 g.computeVertexNormals()
 return g
}
// Tres pares de hojas en abanico. Las caras se orientan al exterior.
function ramillete(){
 const pos=[]
 for(let i=0;i<3;i++){
  const a=(i-1)*.97,b=i===1?.52:.41,x=b*Math.cos(a),z=b*Math.sin(a)
  const A=[-.158,-.087,0],B=[x,.044+i*.018,z],C=[x*.52-.229*z,.115,z*.52+.229*x],D=[x*.51+.229*z,.092,z*.51-.229*x]
  pos.push(...A,...C,...B,...A,...B,...D)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.computeVertexNormals()
 return g
}
export function plantarCruce({area,geo,obj,frame,barriers,slab}){
 const {hypot,cos,sin,atan2,PI}=Math
 let estado=150136
 const r=()=>((estado=(Math.imul(1664525,estado)+1013904223)>>>0)/4294967296)
 const elige=l=>l[Math.floor(r()*l.length)]
 const honda=['#405e30','#426532','#4b672b','#4a672f','#425e2c']
 const verde=['#526c31','#516b35','#45642e','#57753a','#5a763a']
 const tierno=['#72903d','#809542','#8a9c45','#70893c','#9da949']
 geo.setoN5=mata()
 geo.broteN5=ramillete()
 geo.ramaN5=new T.OctahedronGeometry(.5)
 geo.gravaN5=new T.TetrahedronGeometry(.5)
 for(const {a:[x,z],b:[u,v],h,w,clase} of tramosN5){
  const L=hypot(u-x,v-z),ang=atan2(v-z,u-x),n=Math.ceil(L/1.49),paso=L/n
  const calle=clase==='calle'
  // La colisión no se prolonga sobre los pasos y coincide con el volumen podado.
  barriers.push([x,z,u,v,h,w*.874])
  frame(x,z,ang,()=>{
   area('Setos de la fuente y el pinar')
   for(let i=0;i<n;i++){
    const s=(i+.5)*paso,H=h*(.959+r()*.061),D=w*(.97+r()*.079)
    obj('setoN5',s,-.017,0,paso+.218,H,D,elige(calle?honda:verde),i%2?PI:0,0,(r()-.5)*.043)
    obj('horquilla',s,.144,.012,.104,.404,.091,'#715638',.42,0,.312)
    // Romper la línea del recorte con pequeños mechones de reflejo más claro.
    for(let j=0;j<3;j++){
     const a=s+paso*(j-1)*.304
     obj('ramaN5',a,H*(.932+r()*.031),(.5-r())*D*.52,.49+r()*.24,.15+.121*r(),D*.631,elige(verde),r()*.4,0,.15-r()*.3)
    }
   }
   area('Brotes y hojarasca de los setos')
   // Brotes nuevos y ramas laterales en el encuentro con el camino.
   for(let k=0;k<L;k+=.278+r()*.27){
    const y=h*(.96+.042*r())
    const l=.154+.19*r()
    obj('broteN5',k,y,(r()-.5)*w*.67,l,l,l,elige(tierno),r()*6,.31,.48+r()*.78)
    for(const signo of [-1,1]){
     const d=w*signo,b=.26+.594*r(),rot=(.13-.25*r())-signo*PI/2
     obj('ramaN5',k,h*b,.419*d,.425+r()*.32,.309+r()*.273,.144+r()*.077,elige(b>.58?verde:honda),r()*.22,.19*signo,r()*.47-.23)
     obj('broteN5',k,h*b,.493*d,.34,.36,.33,elige(b>.45?tierno:verde),rot,r()*.67-.3,.49)
     if(r()<.6){
      const o=.096+r()*.102
      obj('broteN5',k,-.017,d*.485,o,o,o,elige(verde),rot,.77*r(),.66)
      obj('aciculas',k,.006,d*(.63+r()*.32),.127,.075,.128,'#aa8046',r()*PI)
     }
    }
   }
   for(let e of [0,L])for(let i=0;i<5;i++){
    const l=.16+r()*.11
    obj('broteN5',e,h*(.235+i*.151),(r()-.5)*w*.63,l,l,l,elige(verde),e?0:PI,.317,.108+r()*.49)
   }
  })
 }
 // Agrupaciones de hojas en el perfil soleado. Se reutiliza el lote
 // de brotes de proximidad sin alterar la semilla de las posiciones.
 area('Brotes y hojarasca de los setos')
 for(const {a:[x,z],b:[u,v],h,w,clase} of tramosN5){
  const ang=atan2(v-z,u-x),l=hypot(u-x,v-z)
  frame(x,z,ang,()=>{
   for(let s=.075;s<l-.06;s+=.24+.099*(1+cos(s*32))){
    const fase=sin(3.62*s+z*2.15),cara=fase<0?-1:1
    const tono=sin(x*21+s*36)>0?'#84a041':'#adc253'
    const k=clase==='calle'?.33:.274
    for(let i of [-1,0,1]){
     const y=h*(.978+.032*cos(s*3.79))-.049*Math.abs(i)
     obj('broteN5',s+.066*i,y,w*cara*(.218+.073*i),k,k,k,i?'#6f913c':tono,ang+s+i*1.92,.17,.43+fase*.37+i*.202)
    }
    const a=cos(9.75*s+x),j=.359+a*.078
    obj('broteN5',s,h*(.689+.16*fase),w*.478*cara,j,j,j,tono,cara*PI/2+a*.52,.31,.4-a*.21)
   }
  })
 }
 area('Suelo de las parcelas · claros entre los setos')
 const vertices=[]
 for(let [i,{contorno,puerta:[x,z],side,hueco}] of parcelasDelCruce.entries()){
  // La tierra batida se mete por el hueco, con pinaza en los bordes.
  const signo=side==='S'?-1:1
  for(const a of [0,2,1,0,3,2]){
   const [u,v]=contorno[a]
   vertices.push(u-238,0,v-250)
  }
  const l=hueco*.49
  slab(x,z,l*1.76,2.13,i%2?'#c3ab84':'#cab38a',.006,.021*cos(i))
  for(let k=0;k<29;k++){
   const a=k%2?-1:1,s=.018+r()*.053
   const u=x+a*(.23+r()*.83)*l,v=z+signo*(r()*2.2-.73)
   obj('gravaN5',u,.007,v,s,.014,s*.72,elige(['#b9a17c','#eee0b1','#b59874']),r()*3)
  }
 }
 const firme=new T.BufferGeometry()
 firme.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 firme.computeVertexNormals()
 geo.baseCruce=firme
 obj('baseCruce',238,.001,250,1,1,1,'#c1ae88')
}

// Ejemplos de ocupación estival, ajenos a la numeración histórica.
// Se insertan al final para conservar el reparto de vehículos, enseres y pinos.
export function acamparCruce({vans,tents,equipo}){
 for(const [x,z,a,c] of [
  [233.68,243.71,.053,'#2c7976'],[209.37,241.11,.021,'#a6583d'],
  [217.76,256.43,3.18,'#456374'],[229.56,271.11,3.02,'#c38a43'],
  [258.05,278.42,3.16,'#53786d']
 ]){
  tents.push([x,z,3.8,4,a]);equipo.canadienses.push({x,z,a,c})
 }
 for(const [x,z,a,c,mesa] of [
  [227.1,243.76,.042,'#438779',true],
  [227.34,257.14,3.07,'#b8673e',false],
  [219.43,271.48,3.01,'#547295',true],
  [257.13,261.72,.035,'#b98436',true]
 ]){
  vans.push([x,z,a])
  const estancia=x===227.34?{nevera:true,side:1}:x===219.43?{termo:'#e9a845',side:-1}:{}
  equipo.caravanas.push({x,z,a,c,mesa,claro:false,body:'#f4f0dc',...estancia})
 }
}
