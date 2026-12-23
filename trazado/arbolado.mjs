// Pies de árbol y de palmera del prado de levante, leídos en el vuelo de julio de 2005.
// Uso: node trazado/arbolado.mjs [comprobación.png]   (necesita ImageMagick)
import {execFileSync} from 'child_process'
import {writeFileSync} from 'fs'
import {fileURLToPath} from 'url'
const X0=345,Z0=360,AN=262,AL=78,PX=7,foto=fileURLToPath(new URL('../vueloCompleto.jpg',import.meta.url)),{min,max,hypot,PI,round}=Math
const W=AN*PX,H=AL*PX,corte=`${W}x${H}+${round((X0+18.9)*PX)}+${round((Z0+79.9)*PX)}`
const b=execFileSync('magick',[foto,'-crop',corte,'+repage','-blur','0x0.9','rgb:-'],{maxBuffer:1e8})
// Las palmeras se distinguen a ojo por la estrella de sus plumas: dos hileras junto a la avenida, el seto de
// los bungalós y las sueltas. x, z y diámetro.
const palmas=[[359.6,416,4.4],[369.2,415.7,3.6],[379.5,415.6,4.4],[395.5,415.9,4.4],[403.5,416.1,5],[412.6,416.3,4.4],[422.6,416.4,4.4],[441.4,416.9,4.6],[450.5,417.1,3.2],[459.4,417.2,5],[478.5,416.9,4.4],[487.6,417.3,5.6],[503.5,418.2,4],[506.4,418.4,4.6],
 [357.4,422.3,4.8],[365.2,422.7,3.8],[381,423.2,3.8],[395.2,423.7,2.2],[402.8,423.3,3],[410.8,423.8,2.5],[418.8,424.1,3.6],[427,424.7,3],[434.6,424.8,3.5],[442.4,424.8,3],[449.8,425,3.3],[456.4,425.2,4.6],[464.2,425.7,4.4],[470.5,426.2,3.2],[478.7,426.5,2],[486,426.2,3.8],[494.2,425.7,2.6],[501.5,427,2.4],[509.9,427.3,2.8],
 [516.7,406.8,4.6],[525.8,407.4,4.4],[526.9,412.9,6],[533,418.2,4],[542.5,419,3.6],[551.3,419.2,4.6],[559.4,418.6,5],[568.6,419.2,5],[578.7,418.6,5.4],[580.8,426.4,3.9]]
const v=new Uint8Array(W*H)
for(let i=0;i<W*H;i++){const r=b[3*i],g=b[3*i+1],a=b[3*i+2],L=.3*r+.59*g+.11*a;if(g-(r+a)/2>3.2&&g-r>1&&L<118)v[i]=1}
for(const [x,z,d] of palmas)for(let y=-d*PX*.62|0;y<=d*PX*.62;y++)for(let u=-d*PX*.62|0;u<=d*PX*.62;u++){const i=round((x-X0)*PX+u),j=round((z-Z0)*PX+y);if(hypot(u,y)<d*PX*.62&&i>=0&&j>=0&&i<W&&j<H)v[j*W+i]=0}
// Distancia al borde de la mancha, en píxeles.
const D=new Float32Array(W*H);for(let i=0;i<W*H;i++)D[i]=v[i]?1e4:0
for(let j=1;j<H;j++)for(let i=1;i<W-1;i++){const k=j*W+i;if(v[k])D[k]=min(D[k],D[k-1]+1,D[k-W]+1,D[k-W-1]+1.414,D[k-W+1]+1.414)}
for(let j=H-2;j>=0;j--)for(let i=W-2;i>0;i--){const k=j*W+i;if(v[k])D[k]=min(D[k],D[k+1]+1,D[k+W]+1,D[k+W+1]+1.414,D[k+W-1]+1.414)}
// La copa más ancha primero; cada una se lleva su mancha, hasta que lo que queda es ruido.
const libre=v.slice(),pies=[],cel=[];for(let j=0;j<H;j+=2)for(let i=0;i<W;i+=2)if(D[j*W+i]>6)cel.push(j*W+i)
cel.sort((a,b)=>D[b]-D[a])
for(const k of cel){
 if(!libre[k])continue
 const x=k%W,y=k/W|0,R=min(D[k]*1.12+1,3.6*PX);let nuevo=0,todo=0
 for(let q=-R|0;q<=R;q++)for(let p=-R|0;p<=R;p++)if(hypot(p,q)<=R){const i=x+p,j=y+q;if(i<0||j<0||i>=W||j>=H)continue;todo++;if(libre[j*W+i])nuevo++}
 if(nuevo<todo*.62)continue
 for(let q=-R*1.18|0;q<=R*1.18;q++)for(let p=-R*1.18|0;p<=R*1.18;p++)if(hypot(p,q)<=R*1.18){const i=x+p,j=y+q;if(i>=0&&j>=0&&i<W&&j<H)libre[j*W+i]=0}
 pies.push([+(X0+x/PX).toFixed(1),+(Z0+y/PX).toFixed(1),+(2*R/PX).toFixed(1)])
}
// Fuera lo que no es arbolado del prado: el césped de la piscina, los setos de la calle y el borde del pinar.
const fuera=(x,z)=>x<353.5||x<393.4&&z<378||x>525&&x<528.4&&z<392||x>596&&z>415&&z<420||z<362.6&&!(x>397&&x<412)||x>397&&x<425&&z<360||x>492&&x<507&&z<367||x>558&&z<374
let L=pies.filter(([x,z])=>!fuera(x,z))
// Los trozos de una misma copa se juntan.
for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const [x,z,d]=L[i],[u,w,e]=L[j],q=hypot(x-u,z-w);if(d<4.4&&e<4.4&&q<(d+e)*.56){const k=d*d/(d*d+e*e);L[i]=[x*k+u*(1-k),z*k+w*(1-k),q+(d+e)/2];L.splice(j,1);j=i}}
// La cara en sombra de las copas menudas no se separa bien del suelo: se les devuelve.
L=L.map(([x,z,d])=>[+(x-(d<4.4?.25:0)).toFixed(1),+z.toFixed(1),+(d<4.4?min(5,d*1.22+.35):d).toFixed(1)])
// Los más pequeños se han leído a mano sobre la ampliación, en metros.
for(const [x,z,d] of [[394.2,430.8,5.6],[435.4,432.2,3.6],[442.3,432.4,4.4],[450.9,432.9,3.6],[457.3,432.3,4.6],[471.2,432.7,4.2],[493.9,433.8,4.4],[501.1,433.8,2.6],[510.2,433.8,3.8],[517.9,434,4.8],[526.9,434.1,3.8],[535.6,433.1,4.3],[546.4,432.6,3.6],[551.9,432.7,4.8],[560.6,432.3,2.1],[571.4,431.7,2.6],[592.2,430.2,3],[599.4,430.3,2.6]]){const k=L.findIndex(q=>hypot(q[0]-x,q[1]-z)<3.4);k<0?L.push([x,z,d]):L[k]=[x,z,d]}
L.sort((a,b)=>a[1]-b[1]||a[0]-b[0])
const lista=l=>'['+l.map(e=>'['+e.join(',')+']').join(',')+']'
writeFileSync(new URL('../levante2005.js',import.meta.url),`// Generado por trazado/arbolado.mjs a partir del vuelo del ICGC de 2005: x, z y diámetro de copa.\nexport const arbolitos=${lista(L)}\nexport const palmeras=${lista(palmas)}\n`)
console.log('árboles',L.length,'palmeras',palmas.length)
if(process.argv[2]){const c=(l,s)=>l.map(([x,z,d])=>`circle ${(x-X0)*PX},${(z-Z0)*PX} ${(x-X0+d/2)*PX},${(z-Z0)*PX}`).join(' ');execFileSync('magick',[foto,'-crop',corte,'+repage','-fill','none','-stroke','#ffe000','-strokewidth','2','-draw',c(L),'-stroke','#ff3080','-draw',c(palmas),process.argv[2]])}
