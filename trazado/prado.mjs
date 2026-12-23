// Saca del vuelo de julio de 2005 dónde había hierba seca entre las piscinas y las casetas: el prado de
// levante, con sus casitas, y la franja pegada a la valla de la playa. Lo pardo es hierba; lo claro, tierra pisada.
// Uso: node trazado/prado.mjs   (necesita ImageMagick)
import {execFileSync} from 'child_process'
import {writeFileSync} from 'fs'
import {fileURLToPath} from 'url'
const X0=108,Z0=354,W=520,H=106,PX=7,foto=fileURLToPath(new URL('../vueloCompleto.jpg',import.meta.url))
const w=W*PX,h=H*PX,b=execFileSync('magick',[foto,'-crop',`${w}x${h}+${Math.round((X0+18.9)*PX)}+${Math.round((Z0+79.9)*PX)}`,'+repage','rgb:-'],{maxBuffer:1e8})
const {max,min,round,hypot}=Math,clip=v=>max(0,min(1,v)),v=new Float32Array(W*H).fill(-1)
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let s=0,n=0,q=0
 for(let y=0;y<PX;y++)for(let x=0;x<PX;x++){
  const o=3*((j*PX+y)*w+i*PX+x),r=b[o],g=b[o+1],a=b[o+2],L=.3*r+.59*g+.11*a
  // Copas, sombras, coches y caravanas no dicen nada del suelo.
  if(g-r>-1&&g-a>2||L<78||L>186||a-r>7)continue
  s+=L;q+=L*L;n++
 }
 // Lo moteado cuenta más que lo liso: la arena mojada también es oscura, pero no tiene grano.
 if(n>18){const m=s/n,d=Math.sqrt(max(0,q/n-m*m));v[j*W+i]=clip((153-m)/50)*clip(.45+d/10)}
}
// Bajo un árbol o un coche, lo mismo que alrededor.
const lleno=v.slice()
for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(v[j*W+i]<0){let s=0,n=0;for(let R=2;R<=9&&n<9;R++){s=n=0;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const I=i+x,J=j+y;if(I<0||J<0||I>=W||J>=H||hypot(x,y)>R)continue;const q=v[J*W+I];if(q>=0){s+=q;n++}}}lleno[j*W+i]=n?s/n:0}
// Solo el prado: a poniente de las piscinas, nada más que la franja de la valla.
const vale=(x,z)=>x>347?z<455.7&&!(z<363&&x<528):z>449.5&&z<455.7
const N='.abcde',cel=i=>vale(X0+i%W+.5,Z0+(i/W|0)+.5)?round(lleno[i]*5):0
let t='',k=0;while(k<W*H){const c=cel(k);let n=1;while(k+n<W*H&&cel(k+n)===c)n++;t+=N[c]+(n>1?n.toString():'');k+=n}
writeFileSync(new URL('../prado-datos.js',import.meta.url),`// Generado por trazado/prado.mjs a partir del vuelo del ICGC de 2005: hierba seca, un dato por metro, de . a e.\nexport const X0=${X0},Z0=${Z0},ANCHO=${W},ALTO=${H}\nexport const HIERBA='${t}'\n`)
if(process.argv[2]){const p=Buffer.alloc(W*H);for(let i=0;i<W*H;i++)p[i]=cel(i)*51;writeFileSync(process.argv[2],Buffer.concat([Buffer.from(`P5\n${W} ${H}\n255\n`),p]))}
console.log('celdas',W*H,'texto',t.length)
