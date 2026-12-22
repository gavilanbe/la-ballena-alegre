import * as T from 'three'

// Textura periódica de varias escalas, común a las agujas, la corteza,
// los setos y el paso de luz. Sólo se calcula al crear la escena.
export function trama(){
 const n=256,a=new Uint8Array(n*n*4),signal=new Float32Array(n*n)
 let seed=2985
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 const suavizar=t=>t*t*(3-2*t)
 const byte=f=>Math.min(255,Math.max(0,Math.round(255*f)))
 for(let count=4;count<=128;count*=2){
  const grid=Float32Array.from({length:count**2},rand)
  const amp=[1,.72,.58,.47,.32,.21][Math.log2(count)-2]
  for(let j=0,k=0;j<n;j++){
   const y=count*j/n,iy=y|0,z=iy*count,w=(iy+1)%count*count,t=suavizar(y-iy)
   for(let i=0;i<n;i++,k++){
    const x=count*i/n,l=x|0,r=(l+1)%count,f=suavizar(x-l)
    const v=(grid[z+l]*(1-f)+grid[z+r]*f)*(1-t)+(grid[w+l]*(1-f)+grid[w+r]*f)*t
    signal[k]+=v*amp
    if(count===8)a[4*k+2]=byte(.5+signal[k]*.77)
    if(count===32)a[4*k+1]=byte(.5+signal[k]*.69)
    if(count===128){
     a[4*k]=byte(.5+.666*signal[k])
     a[4*k+3]=byte(.5+v*.78+.12*rand())
    }
   }
  }
 }
 const tex=new T.DataTexture(a,n,n)
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.needsUpdate=true
 return {value:tex}
}
