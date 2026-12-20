// Grafo solo de los viales. La línea se detiene al llegar al último vial del destino.
export function giros(roads){
 const red=[],celdas=new Map(),clave=(x,z)=>Math.floor(x/4)+Math.floor(z/4)*256
 const unir=(a,b,d)=>{a.vecinos.push([b,d]);b.vecinos.push([a,d])}
 for(let r of roads){
  let ant
  for(let i=1;i<r.p.length;i++){
   const [x,z]=r.p[i-1],[u,v]=r.p[i],l=Math.hypot(u-x,v-z)
   const pasos=Math.ceil(l/2.5)
   for(let j=ant?1:0;j<=pasos;j++){
    const a={x:x+(u-x)*j/pasos,z:z+(v-z)*j/pasos,via:r.id,vecinos:[],d:Infinity,sig:null}
    if(ant)unir(a,ant,l/pasos)
    ant=a
    const k=clave(a.x,a.z)
    for(let b of [-256,0,256])for(let f of [-1,0,1])for(let p of celdas.get(k+b+f)||[]){
     if(p.via===a.via)continue
     const m=Math.hypot(a.x-p.x,a.z-p.z)
     if(m<2.71)unir(a,p,m+.15)
    }
    if(!celdas.has(k))celdas.set(k,[])
    celdas.get(k).push(a);red.push(a)
   }
  }
 }
 let ex,ez,fin
 function proximo(x,z,umbral){
  let r,d=umbral**2
  for(const a of red){
    let h=(x-a.x)**2+(z-a.z)**2
    if(h<d){d=h;r=a}
  }
  return r
 }
 function camino(q){
  for(const a of red){a.sig=null;a.d=Infinity}
  const pendientes=[q];q.d=0
  while(pendientes.length){
   const f=pendientes.pop()
   for(let [b,l] of f.vecinos)if(f.d+l<b.d){
    b.sig=f;b.d=f.d+l
    if(!b.encolado){pendientes.unshift(b);b.encolado=true}
   }
   f.encolado=false
  }
 }
 return (c,p,dest,plano=null)=>{
  if(dest.x!==ex||dest.z!==ez){
   ex=dest.x;ez=dest.z;fin=proximo(ex,ez,24)
   if(fin)camino(fin)
  }
  if(!fin)return
  let a=proximo(p.x,p.z,plano?24:9)
  if(!a||!a.sig||a.d>Math.hypot(p.x-ex,p.z-ez)*2.2)return
  const salir=a.d,via=a.via
  let marca
  c.save();c.translate(...(plano?plano.origen:[108,108]));c.lineCap='round';c.lineJoin='round'
  c.beginPath();c.moveTo(0,0)
  const escala=plano?.escala??1.58
  while(a&&(plano||salir-a.d<72)){
   const x=(a.x-p.x)*escala,y=(a.z-p.z)*escala
   c.lineTo(x,y)
   if(!marca&&a.via!==via&&salir-a.d>14&&salir-a.d<53)marca=[x,y]
   a=a.sig
  }
  if(plano){
   c.lineWidth=6;c.strokeStyle='#fff9de';c.stroke()
   c.lineWidth=3.6;c.strokeStyle='#de4f23';c.setLineDash([6,5]);c.stroke()
   c.restore();return
  }
  c.strokeStyle='#0a424c';c.lineWidth=8;c.stroke()
  c.strokeStyle='#ffe582';c.lineWidth=4;c.stroke()
  if(marca){
   c.fillStyle='#ffbb47';c.strokeStyle='#fffbea';c.beginPath();c.arc(...marca,6,0,6.284);c.fill();c.stroke()
  }
  c.restore()
 }
}
