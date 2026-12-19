import * as T from 'three'

// Tabla de vértices de ruido. La interpolación cúbica mantiene la textura del
// asfalto y de las agujas sin repetir cuatro hashes por muestra y por píxel.
export function tablaGrano(){
 const n=1024,buf=new Uint8Array(n*n),f=Math.fround
 const xy=new Float32Array(n)
 for(let i=0;i<n;i++)xy[i]=f(i*f(.1031))%1
 const base=f(33.33)
 for(let j=0,k=0;j<n;j++){
  const y=xy[j],b=f(y+base)
  for(let i=0;i<n;i++,k++){
   const x=xy[i],a=f(x+base)
   const d=f(f(f(x*b)+f(y*a))+f(x*a)),z=f(x+d)
   buf[k]=Math.round(255*(f(f(z+f(y+d))*z)%1))
  }
 }
 const tex=new T.DataTexture(buf,n,n,T.RedFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.needsUpdate=true
 return tex
}

