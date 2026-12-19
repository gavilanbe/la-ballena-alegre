import * as T from 'three'

// Una máscara compartida por los suelos. Las huellas de los mismos tabiques
// que usa la colisión atenúan la luz bajo las paredes y los aparatos.
export function luzDeAseos(mats){
 const cv=document.createElement('canvas')
 cv.width=1024;cv.height=512
 const ctx=cv.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,1024,512)
 const textura=new T.CanvasTexture(cv)
 function sombra(id,x,z,w,d,a,peso=1){
  ctx.save()
  ctx.translate(((id-1)%4)*256+128,id>4?384:128)
  ctx.scale(8,8);ctx.translate(x,z);ctx.rotate(a)
  for(const [delta,op] of [[.42,.037],[.31,.048],[.22,.066],[.15,.082],[.093,.125],[.046,.185],[.02,.224]]){
   ctx.fillStyle='rgba(0,0,0,'+peso*op+')'
   ctx.fillRect(-w/2-delta,-d/2-delta,w+delta*2,d+delta*2)
  }
  ctx.restore()
 }
 for(let i=0;i<mats.length;i++){
  const m=mats[i]
  m.onBeforeCompile=shader=>{
   const mascara=i===3?'uniform sampler2D huellasWC;':''
   if(i===3)shader.uniforms.huellasWC={value:textura}
   shader.vertexShader='varying vec4 vAseo;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float xx=modelMatrix[3].x;
    float bloque=xx<155.?0.:xx<190.?6.:xx<260.?1.:xx<350.?2.:xx<440.?3.:xx<510.?4.:5.;
    vAseo=vec4(position,bloque);`)
   shader.fragmentShader='varying vec4 vAseo;\n'+mascara+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 pWC=vAseo.xyz;
   float modulo=vAseo.w;
   float cercaWC=1.-smoothstep(8.,22.,length(vViewPosition));
   float poniente=1.-step(.5,modulo);
   float luz=0.;
   if(modulo<5.5){
    vec2 l=pWC.xz+vec2(.35,.25)*(2.78-pWC.y);
    float banda=1.-smoothstep(.72,1.22,abs(abs(l.x)-3.97));
    float viga=smoothstep(.04,.19,abs(fract(l.y/2.113+.5)-.5)*2.113);
    float borde=smoothstep(4.85,7.44,abs(l.y));
    luz=mix(0.,max(borde,banda*(.36+.64*viga)),poniente);
    if(modulo>4.5)luz=1.-smoothstep(.57,1.55,abs(abs(l.x)-1.56));
    float techo=1.-smoothstep(2.49,2.77,pWC.y);
    float rebote=1.-smoothstep(.02,1.06,pWC.y);
    outgoingLight*=vec3(1.+.085*techo,.992+.052*techo,.95-.057*techo);
    outgoingLight+=diffuseColor.rgb*(vec3(.106,.092,.057)+.51*luz*vec3(1.,.89,.59))*techo;
    outgoingLight*=1.-.086*rebote;
   }
   ${i===3?`
   vec2 atlas=(vec2(mod(modulo,4.),floor(modulo/4.))+.5+pWC.xz/32.)/vec2(4.,2.);
   float ocl=texture2D(huellasWC,vec2(atlas.x,1.-atlas.y)).r;
   outgoingLight*=mix(.48,1.,ocl);
   outgoingLight+=vec3(.072,.067,.053)*luz*ocl*cercaWC;`:''}
   ${i!==1?`
   vec3 vistaWC=normalize(vViewPosition);
   vec3 reflejoWC=reflect(-vistaWC,normal);
   float brilloWC=pow(max(0.,dot(normal,normalize(vistaWC+vec3(-.26,.55,.72)))),${i===0?'32.':'65.'});
   float lateral=1.-smoothstep(.09,.24,abs(reflejoWC.x+.45));
   float ventana=lateral*smoothstep(-.35,.38,reflejoWC.y);
   float barniz=pow(1.-clamp(dot(normal,vistaWC),0.,1.),3.);
   outgoingLight+=cercaWC*vec3(.95,.972,1.)*(brilloWC*${i===0?'.24':'.106'}+ventana*${i===4?'.127':'.05'}+barniz*.068);`:''}
   ${i===4?'outgoingLight=outgoingLight*.72+diffuseColor.rgb*.445;':''}
   #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=> 'aseo-luz-'+i
 }
 return sombra
}
