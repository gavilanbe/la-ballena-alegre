// Calcula las copas que faltan comparando el modelo con el vuelo de 2005.
// Uso: node trazado/pinar.mjs <modelo.mjs sin relleno> <D.bin> <estorbos.json>
// D.bin: distancia en metros al borde de la mancha de pinar, a medio metro por
// celda, 1360 × 1300 desde (-18,9, -79,9).
import {pathToFileURL} from 'url'
import {readFileSync,writeFileSync} from 'fs'
const m=await import(pathToFileURL(process.argv[2]).href),b=readFileSync(process.argv[3])
const D=new Float32Array(b.buffer,b.byteOffset,b.length/4),W=1360,H=1300,X0=-18.9,Z0=-79.9
const {hypot,min,max,floor,ceil,PI}=Math,I=(x,z)=>{const i=floor((x-X0)*2),j=floor((z-Z0)*2);return i<0||j<0||i>=W||j>=H?-1:j*W+i}
const tapado=new Uint8Array(W*H)
const recorre=(x,z,r,f)=>{for(let j=max(0,ceil((z-r-Z0)*2));j<=min(H-1,(z+r-Z0)*2);j++)for(let i=max(0,ceil((x-r-X0)*2));i<=min(W-1,(x+r-X0)*2);i++)if(hypot(i/2+X0-x,j/2+Z0-z)<=r)f(j*W+i)}
const cuenta=(x,z,r)=>{let dentro=0,nuevo=0,n=0;recorre(x,z,r,k=>{n++;if(D[k]>0){dentro++;if(!tapado[k])nuevo++}});return [dentro/n,nuevo/4]}
// 1. Las copas que ya hay crecen mientras sigan dentro de la mancha real.
const ensanche={},copas=m.forest.map(([x,z,r])=>{
 let k=1;if(D[I(x,z)]>1&&r>2.4)for(const q of [1.12,1.24,1.36,1.48])if(r*q<6.3&&cuenta(x,z,r*q)[0]>.86)k=q
 if(k>1)ensanche[x.toFixed(1)+','+z.toFixed(1)]=k
 return [x,z,r*k]
})
for(const [x,z,r] of copas)recorre(x,z,r,k=>tapado[k]=1)
// 2. En lo que queda descubierto, los pies nuevos: el que más tapa, primero.
// Fuera las dos lonas verdes, el campo de deportes y sus pistas.
const zona=(x,z)=>!(x>441&&x<479&&z>314&&z<327)&&!(x>511&&x<542&&z>16&&z<98)&&x>-14&&x<640&&z>70&&z<400&&!(z<150&&x<235)&&!(x>330&&z<128&&x<402)
// Gente, recorridos y puntos con algo que hacer, anotados desde el juego en marcha.
const estorbos=process.argv[4]?JSON.parse(readFileSync(process.argv[4])):[]
const lejos=(x,z)=>{
 if(estorbos.some(([a,c,r])=>hypot(a-x,c-z)<r))return false
 if(!m.hueco(x,z,.95))return false
 for(const [a,c,w,d] of [...m.tents,...m.cars])if(hypot(a-x,c-z)<max(w,d)*.55+.9)return false
 for(const [a,c] of m.vans)if(hypot(a-x,c-z)<5.1)return false
 for(const [a,c,w,d] of [...m.cabins,...m.buildings])if(hypot(a-x,c-z)<max(w,d)*.6+1)return false
 return copas.every(([a,c])=>hypot(a-x,c-z)>3.4)
}
const cand=[]
for(let x=-14;x<640;x+=1.5)for(let z=70;z<400;z+=1.5){const k=I(x,z);if(k<0||D[k]<1.6||!zona(x,z)||!lejos(x,z))continue
 const r=min(5.7,max(3.1,D[k]+.9)*(.9+.2*((x*7.13+z*3.77)%1)));cand.push([x,z,r])}
const relleno=[];let vivos=cand.map(c=>[...c,cuenta(...c)[1]])
while(vivos.length){
 let q=0;for(let i=1;i<vivos.length;i++)if(vivos[i][3]>vivos[q][3])q=i
 const [x,z,r]=vivos[q],g=cuenta(x,z,r)[1]
 if(g<vivos[q][3]-.3){vivos[q][3]=g;continue}
 if(g<13)break
 recorre(x,z,r,k=>tapado[k]=1)
 const s=(x*12.9+z*78.2)%1,h=8+3.6*s+(r>5?.7:0),dx=((x*3.3)%1-.5)*.6
 const X=+(m.hueco(x+dx,z,.95)?x+dx:x).toFixed(1);copas.push([X,z,r]);relleno.push([X,z,+r.toFixed(2),+h.toFixed(1),r>4.9?(s>.5?0:4):floor(s*3.99)===3?5:floor(s*3.99)])
 vivos=vivos.filter(([a,c])=>hypot(a-x,c-z)>3.4)
}
let real=0,ok=0;for(let k=0;k<W*H;k++)if(D[k]>0){const z=floor(k/W)/2+Z0,x=(k%W)/2+X0;if(z>150&&z<400&&x<640){real++;if(tapado[k])ok++}}
console.log('ensanchadas',Object.keys(ensanche).length,'nuevos',relleno.length,'cubierto',(ok/real).toFixed(3))
writeFileSync(new URL('../pinar2005.js',import.meta.url),'// Generado por trazado/pinar.mjs a partir del vuelo del ICGC de 2005.\n// Ensanche de las copas que ya estaban, y pies nuevos: x, z, radio, alto, modelo.\nexport const ensanche='+JSON.stringify(ensanche)+'\nexport const relleno='+JSON.stringify(relleno)+'\n')
