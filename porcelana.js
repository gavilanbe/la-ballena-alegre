import * as T from 'three'

// Perfiles de loza, desde el pie hasta el desagüe. El exponente de cada
// anillo pasa del cuenco elíptico al borde de esquinas redondeadas.
function vasija(anillos,n){
 const p=[],t=[],ix=[]
 const sp=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e)
 for(let i=0;i<anillos.length;i++){
  const [a,y,b,d,e,luz]=anillos[i]
  for(let j=0;j<n;j++){
   const k=j*2*Math.PI/n
   p.push(a*sp(Math.cos(k),e),y,d+b*sp(Math.sin(k),e))
   t.push(luz)
   if(i){
    const u=i*n+j,v=i*n+(j+1)%n
    ix.push(u-n,u,v,v,v-n,u-n)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('luz',new T.Float32BufferAttribute(t,1))
 g.setIndex(ix)
 return g
}
export function loza(){
 const lavabo=vasija([
  [.041,.594,.041,.32,1,.65],[.102,.609,.086,.32,1,.73],
  [.254,.687,.164,.303,.85,.82],[.32,.759,.204,.276,.47,.97],
  [.333,.798,.231,.254,.34,1],[.335,.823,.239,.252,.32,1],
  [.322,.84,.231,.252,.34,1],[.277,.839,.164,.304,.75,.98],
  [.267,.821,.157,.304,.75,.91],[.229,.762,.127,.307,.83,.83],
  [.13,.707,.081,.319,.96,.77],[.035,.689,.035,.32,1,.67]
 ],20)
 const pila=vasija([
  [.074,.533,.066,.329,1,.72],[.37,.57,.165,.337,.42,.76],
  [.476,.635,.248,.353,.19,.92],[.489,.811,.27,.353,.15,.96],
  [.488,.858,.269,.353,.15,1],[.461,.866,.24,.353,.18,1],
  [.428,.852,.196,.345,.27,.95],[.391,.674,.169,.341,.31,.76],
  [.31,.649,.133,.336,.36,.66],[.043,.621,.043,.329,1,.51]
 ],16)
 // El eje de la boca se inclina hacia el usuario. Dorso adosado a la pared.
 const urinario=vasija([
  [.137,.012,.241,0,.68,.74],[.199,.114,.285,0,.71,.83],
  [.2,.185,.29,0,.76,1],[.186,.218,.268,0,.82,1],
  [.146,.226,.219,0,.91,.89],[.135,.19,.213,0,.91,.77],
  [.101,.068,.142,0,.95,.56],[.029,.047,.03,.067,1,.44]
 ],16)
 const v=urinario.getAttribute('position')
 for(let j=0;j<v.count;j++){
  const y=v.getY(j),z=v.getZ(j)
  v.setXYZ(j,v.getX(j)*(1-z*.67),.886-z,y*(1.15+1.93*z))
 }
 return {lavabo,pila,urinario}
}
