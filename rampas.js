// Las rampas caseras: un tablero sobre ladrillos o sobre cajas de refrescos. Aquí, dónde están y cuánto levantan;
// se dibujan en rampas3d.js. `giro` es hacia dónde se sube (como el rumbo de quien juega). Añadir una es añadir una línea,
// en un sitio con unos veinte metros libres antes y quince después. El `id` no se cambia: con él se guarda la mejor marca.
const {sin,cos,hypot,PI}=Math
const de=(id,x,z,giro,clase,color)=>({id,x,z,giro,clase,color,largo:1.56,ancho:1.12,alto:.43})
export const rampas=[
 de('pinos',232,307,PI/2,'ladrillos','#f4c542'),
 de('levante',527.6,262,0,'cajas','#e8402f'),
 de('playa',262,466,PI/2,'cajas','#2f7fd0'),
 de('poniente',57,330,PI/2,'ladrillos','#ef7a3a')
]
let listas=null
const prepara=()=>rampas.map(r=>({...r,s:sin(r.giro),c:cos(r.giro),r:hypot(r.largo,r.ancho)/2+.1}))
// En qué rampa se está: u va de 0 (entrada) a 1 (labio) y w, a lo ancho.
export function enRampa(x,z){
 listas??=prepara()
 for(let i=0;i<listas.length;i++){
  const r=listas[i],dx=x-r.x,dz=z-r.z;if(dx>r.r||dx<-r.r||dz>r.r||dz<-r.r)continue
  const u=(dx*r.s+dz*r.c)/r.largo+.5,w=dx*r.c-dz*r.s
  if(u>=0&&u<=1&&w>-r.ancho/2&&w<r.ancho/2)return {i,r,u,w}
 }
 return null
}
// Yendo recto de (x,z) hasta `lejos` metros en la dirección (dx,dz), lo que levanta la rampa por donde se entra:
// casi nada por delante, y el canto entero de lado o por detrás.
export function cantoRampa(x,z,dx,dz,lejos){
 if(enRampa(x,z))return 0
 const q=enRampa(x+dx*lejos,z+dz*lejos);if(!q)return 0
 let a=0,b=lejos;for(let i=0;i<9;i++){const m=(a+b)/2;if(enRampa(x+dx*m,z+dz*m))b=m;else a=m}
 const e=enRampa(x+dx*b,z+dz*b)||q;return e.r.alto*perfil(e.u)
}
export function alzaRampa(x,z){const q=enRampa(x,z);return q?q.r.alto*perfil(q.u):0}
// Un poco cóncava: empieza suave y al final empuja hacia arriba.
export const perfil=u=>.55*u+.45*u*u
