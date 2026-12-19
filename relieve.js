// Poniente, T18. Desnivel relativo al vial de la plaza, en metros.
// El sentido de la cuesta procede del testimonio de un campista. El vuelo AMB
// de 2020 orienta la escala, no documenta el perfil exacto de julio de 2005.
// Cuadrícula de cuatro metros con la misma diagonal que la malla de terreno.
export const xmin=116,xmax=208,zmin=340,zmax=416,paso=4
const ancho=(xmax-xmin)/paso+1,alto=(zmax-zmin)/paso+1
const tabla=new Float32Array(ancho*alto)
function tramo(a,b,v){
 const t=Math.max(0,Math.min(1,(v-a)/(b-a)))
 return t*t*(3-2*t)
}
for(let j=0;j<alto;j++)for(let i=0;i<ancho;i++){
 const x=xmin+i*paso,z=zmin+j*paso
 // Vaguada a poniente del cruce. Las calles vecinas enlazan sin saltos.
 const largo=.56*tramo(xmax,158,x)+.71*tramo(186,156,x)
 tabla[j*ancho+i]=largo*tramo(xmin,154,x)*tramo(zmin,368,z)*tramo(zmax,382,z)
}
export function cota(x,z){
 if(x<=xmin||x>=xmax||z<=zmin||z>=zmax)return 0
 let u=(x-xmin)/paso,v=(z-zmin)/paso,i=u|0,j=v|0
 u-=i;v-=j
 const k=j*ancho+i,a=tabla[k],b=tabla[k+1],c=tabla[k+ancho],d=tabla[k+ancho+1]
 return u+v<=1?a+u*(b-a)+v*(c-a):d+(1-u)*(c-d)+(1-v)*(b-d)
}
// Derivada centrada en el sentido de marcha. Muestreo más largo que el
// contacto de una rueda para filtrar los empalmes entre triángulos.
export function pendiente(x,z,dx,dz,r=1.1){
 if(x<xmin-r||x>xmax+r||z<zmin-r||z>zmax+r)return 0
 return (cota(x+dx*r,z+dz*r)-cota(x-dx*r,z-dz*r))/(2*r)
}
// Plano tangente bajo un conjunto de piezas. Conserva la vertical de los
// puntales, y las pisadas de sus cuatro esquinas quedan en el mismo plano.
export function apoyar(m,r=1.35){
 const a=m.elements,x=a[12],z=a[14],y=cota(x,z)
 if(y===0)return m
 const gx=pendiente(x,z,1,0,r),gz=pendiente(x,z,0,1,r)
 for(let j=0;j<12;j+=4)a[j+1]+=a[j]*gx+a[j+2]*gz
 a[13]+=y
 return m
}
export function inclinar(m,x,z,a){
 const s=Math.sin(a),c=Math.cos(a)
 m.rotation.set(-Math.atan(pendiente(x,z,s,c)),a,Math.atan(pendiente(x,z,c,-s)),'YXZ')
}
