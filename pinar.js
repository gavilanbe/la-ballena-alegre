import * as T from 'three'

// Una copa se forma con varias ramas. Cada extremo tiene una base quebrada,
// una cornisa irregular y un lomo aplanado. Las dos mallas comparten perfil.
export function abanico(n=8){
 const pts=[],tau=2*Math.PI
 const anillo=(r,h,offset)=>Array.from({length:n},(_,i)=>{
  const t=(i+offset)*tau/n
  const pulso=.84+.102*Math.sin(3*t+.47)+.059*Math.sin(4*t+2.6)
  return [r*Math.cos(t)*pulso,h+.086*Math.sin(2*t+1.3)+.063*Math.cos(t*4+.41),r*Math.sin(t)*pulso]
 })
 const a=anillo(.564,-.133,0),b=anillo(.475,.23,.31)
 for(let i=0;i<n;i++){
  const j=(i+1)%n
  pts.push(.042,-.438,.04,...a[i],...a[j], ...a[i],...b[i],...a[j],
   ...b[i],...b[j],...a[j], -.049,.456,-.066,...b[j],...b[i])
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geom.computeVertexNormals()
 // Matizar las aristas sin perder los planos de luz.
 const {normal,position}=geom.attributes,p=new T.Vector3(),v=new T.Vector3()
 for(let i=0;i<normal.count;i++){
  p.fromBufferAttribute(position,i).normalize()
  v.fromBufferAttribute(normal,i).lerp(p,.58).normalize()
  normal.setXYZ(i,v.x,v.y,v.z)
 }
 return geom
}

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

// La proyección está anclada al camping. Las manchas mantienen su sitio
// cuando el mapa de sombras acompaña a Bruna a otra celda.
export function calado(textura,sol){
 const mat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 mat.onBeforeCompile=s=>{
  s.uniforms.trama=textura;s.uniforms.sol=sol
  s.vertexShader='varying vec2 rama; uniform vec2 sol;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec3 pino=(instanceMatrix*vec4(transformed,1.)).xyz;
   rama=(pino.xz+sol*pino.y)/8.45;`)
  s.fragmentShader='varying vec2 rama; uniform sampler2D trama;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   vec4 claro=texture2D(trama,rama);
   float luz=claro.r*.61+texture2D(trama,rama*3.27).r*.39;
   if(luz>.589)discard;`)
 }
 return mat
}

export const dibujoCopa=`
 varying vec3 localPos;
 varying vec3 brote;
 uniform sampler2D trama;
`
export const hojas=`
 // Grupos de acículas, con caras inferiores azuladas y brotes soleados.
 vec2 plano=localPos.xz+localPos.y*vec2(.793,-.471)+brote.xz*.19;
 vec4 masa=texture2D(trama,plano*.285);
 vec4 fino=texture2D(trama,plano*.941);
 float bordes=smoothstep(.317,.49,length(brote.xz));
 float detalle=1.-smoothstep(27.,62.,length(vViewPosition));
 float mechon=masa.r*.68+fino.r*.32;
 float puntas=smoothstep(.684,.923,mechon+bordes*.246)*detalle;
 float altura=smoothstep(-.37,.46,brote.y+mechon*.39-.19);
 vec3 base=mix(vec3(.58,.82,.92),vec3(1.46,1.31,1.01),altura);
 float claros=smoothstep(.48,.82,mechon+.12*brote.y);
 diffuseColor.rgb*=base*(.79+.41*masa.g+detalle*((fino.r-.5)*.38+.138*(fino.a-.5)));
 diffuseColor.rgb+=vec3(.11,.099,.009)*claros*(.18+.82*altura)+puntas*vec3(.043,.047,.003);
`
