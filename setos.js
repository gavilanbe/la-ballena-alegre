import * as T from 'three'
import {SETO} from './arboles.js'
import {tramosN5,parcelasDelCruce} from './lindes.js'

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
 const {hypot,cos,atan2,PI}=Math
 let estado=150136
 const r=()=>((estado=(Math.imul(1664525,estado)+1013904223)>>>0)/4294967296)
 const elige=l=>l[Math.floor(r()*l.length)]
 const honda=['#405e30','#426532','#4b672b','#4a672f','#425e2c']
 const verde=['#526c31','#516b35','#45642e','#57753a','#5a763a']
 const tierno=['#72903d','#809542','#8a9c45','#70893c','#9da949']
 geo.broteN5=ramillete()
 geo.gravaN5=new T.TetrahedronGeometry(.5)
 for(const {a:[x,z],b:[u,v],h,w,clase} of tramosN5){
  const L=hypot(u-x,v-z),ang=atan2(v-z,u-x),n=Math.max(1,Math.round(L/1.35)),paso=L/n
  const calle=clase==='calle'
  // La colisión no se prolonga sobre los pasos y coincide con el volumen podado.
  barriers.push([x,z,u,v,h,w*.874])
  frame(x,z,ang,()=>{
   area('Setos de la fuente y el pinar')
   for(let i=0;i<n;i++)
    obj('copa.seto',(i+.5)*paso,0,0,(paso+.05)/SETO[0],h*(.965+r()*.06)/SETO[1],w*(.96+r()*.09)/SETO[2],elige(calle?honda:verde),i%2?PI:0)
   area('Brotes y hojarasca de los setos')
   // Renuevos y pinaza al pie, en el encuentro con el camino.
   for(let k=0;k<L;k+=.278+r()*.27)for(const signo of [-1,1])if(r()<.6){
    const d=w*signo,o=.08+r()*.08
    obj('broteN5',k,-.017,d*.485,o,o,o,elige(r()<.3?tierno:verde),(.13-.25*r())-signo*PI/2,.77*r(),.66)
    obj('aciculas',k,.006,d*(.63+r()*.32),.127,.075,.128,'#aa8046',r()*PI)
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
