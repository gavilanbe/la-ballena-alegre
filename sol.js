import * as T from 'three'

// PCF suave separable. Cada consulta de profundidad interpolada resuelve un
// bloque de 2 × 2 texelas. Las cuatro consultas mantienen los pesos del filtro
// de 16 muestras del sombreado anterior, incluidos los márgenes de la sombra.
const bloque=`
uniform highp sampler2DShadow mapaSol;
float sombraSol(vec2 size,float bias,float radius,vec4 coord){
 vec3 uvw=coord.xyz/coord.w;
 uvw.z+=bias;
 if(any(lessThan(uvw.xy,vec2(0.)))||any(greaterThan(uvw,vec3(1.))))return 1.;
 vec2 st=uvw.xy*size-.5;
 vec2 f=fract(st),a=2.-f,b=1.+f,origen=floor(st)+.5;
 vec2 lo=(origen-1.+1./a)/size;
 vec2 hi=(origen+1.+f/b)/size;
 float v=a.x*a.y*texture(mapaSol,vec3(lo,uvw.z))+
   b.x*a.y*texture(mapaSol,vec3(hi.x,lo.y,uvw.z))+
   a.x*b.y*texture(mapaSol,vec3(lo.x,hi.y,uvw.z))+
   b.x*b.y*texture(mapaSol,vec3(hi,uvw.z));
 return v*(1./9.);
}
`
const iluminacion=T.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap[ i ],','sombraSol(')
export function filtroSolar(renderer,sol){
 const profundidad={value:null},yo={ajustar,aplicar,mojar:null}
 function ajustar(n){
  sol.shadow.mapSize.set(n,n)
  if(!renderer.isWebGLRenderer)return
  const t=new T.DepthTexture(n,n,T.UnsignedIntType)
  t.compareFunction=T.LessEqualCompare
  t.minFilter=t.magFilter=T.LinearFilter
  sol.shadow.map=new T.WebGLRenderTarget(n,n,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:t})
  profundidad.value=t
 }
 function aplicar(shader){
  shader.uniforms.mapaSol=profundidad
  shader.fragmentShader=bloque+shader.fragmentShader.replace('#include <lights_fragment_begin>',iluminacion)
  yo.mojar?.(shader)
 }
 return yo
}

