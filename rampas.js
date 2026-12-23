// Las rampas caseras: un tablero sobre ladrillos. Aquí, dónde están y cuánto levantan; se dibujan en rampas3d.js.
// `giro` es hacia dónde se sube (como el rumbo de quien juega). Añadir una es añadir una línea.
const {sin,cos,hypot}=Math
export const rampas=[]
const R=()=>rampas.map(r=>({...r,s:sin(r.giro),c:cos(r.giro),r:hypot(r.largo,r.ancho)/2+.1}))
let listas=null
export function alzaRampa(x,z){
 listas??=R()
 for(const r of listas){
  const dx=x-r.x,dz=z-r.z;if(dx>r.r||dx<-r.r||dz>r.r||dz<-r.r)continue
  const u=(dx*r.s+dz*r.c)/r.largo+.5,w=dx*r.c-dz*r.s
  if(u>=0&&u<=1&&w>-r.ancho/2&&w<r.ancho/2)return r.alto*perfil(u)
 }
 return 0
}
// Un poco cóncava: empieza suave y al final empuja hacia arriba.
export const perfil=u=>.55*u+.45*u*u
