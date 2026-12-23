import * as T from 'three'
import {alojamientos} from './bungalos.js'
import {entradas} from './entradas.js'

// Luz difusa pintada en planta. Las tres capas se leen con una sola muestra
// y el encendido gradual no modifica ni invalida la caché de sombras.
export function crearLuzLocal(scene,material,parts){
 const map=document.createElement('canvas'),g=map.getContext('2d')
 map.width=1024;map.height=640
 g.scale(1024/640,640/400);g.translate(0,-100)
 g.fillStyle='black';g.fillRect(0,100,640,400);g.globalCompositeOperation='lighter'
 const tonos=['#ff0000','#00ff00','#0000ff']
 const pools=tonos.map(color=>{
  const c=g.createRadialGradient(0,0,0,0,0,1)
  c.addColorStop(0,color);c.addColorStop(.24,color+'d1');c.addColorStop(1,color+'00')
  return c
 })
 function luz(x,z,w,d,a,canal,op=1){
  g.save();g.translate(x,z);g.rotate(a);g.scale(w,d)
  g.fillStyle=pools[canal];g.globalAlpha=op;g.fillRect(-1,-1,2,2)
  g.restore()
 }
 for(let e of entradas){
  const u=e.dx-e.puertaX,v=e.dz-e.puertaZ,a=Math.atan2(v,u)
  luz(e.dx+u*.88,e.dz+v*.88,4.14,e.ancho*1.82,a,0,.91)
  luz(e.x,e.z,2.38,e.ancho*1.31,a,1,.97)
 }
 for(const b of alojamientos)luz(b.x,b.z,3.8,3.41,b.a,0,.7)
 for(let [x,z,r] of [[244.6,217,5],[188,206,6],[193,188,6],[269,387,10],[283,376,6],[578,328,9],[214,206,10]]){
   luz(x,z,r,r*.79,0,0,.67)
 }
 // Tomar las posiciones ya transformadas de las tulipas y los globos.
 const crema=new T.Color('#fff6b8')
 for(const [zona,formas] of Object.entries(parts)){
  if(!formas.leaf)continue
  const pista=zona==='Luminarias y detalles'
  const {m,c}=formas.leaf
  for(let i=0;i<c.length;i++){
   if(!pista&&!crema.equals(c[i]))continue
   const e=m[i].elements
   luz(e[12],e[14],pista?3.92:2.79,pista?3.92:2.79,0,pista?2:1,.92)
  }
 }
 for(let x of [153,220,289,387,457,547])luz(x+2,456,3.8,3.91,0,2,.97)
 const tex=new T.CanvasTexture(map);tex.flipY=false
 const uniforme={value:tex},hora={value:0},lista=new Set()
 const marfil=`
  float cal=smoothstep(.52,.84,min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b));
  vec3 esmalte=mix(vec3(.972,1.002,1.047),vec3(1.,.992,.957),smoothstep(.42,.91,outgoingLight.g));
  outgoingLight*=mix(vec3(1.),esmalte,cal);
  #include <opaque_fragment>`
 function instalar(m,soloColor=false){
  if(!m||lista.has(m)||(!m.isMeshLambertMaterial&&!m.isMeshStandardMaterial)||m.transparent)return
  lista.add(m)
  const base=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+(soloColor?'-blancos':'-luces-del-paseo')
  m.onBeforeCompile=function(shader,renderer){
   base.call(this,shader,renderer)
   if(soloColor){
    // Usar el acabado integrado por parcelas sin recalcular la iluminación.
    const extra=shader.fragmentShader.includes('varying vec3 vParcela;')?`
     if(acabado<.5 && vParcela.y>1.91){
      float lavado=clamp(dot(normal,viewMatrix[1].xyz)-.314,0.,.61);
      outgoingLight+=lavado*vec3(.078,.059,.041);
     }
    `:''
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',extra+marfil)
    return
   }
   Object.assign(shader.uniforms,{luzDePaso:uniforme,horaDorada:hora})
   shader.vertexShader='varying vec3 patio;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec4 localPaso=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     localPaso=instanceMatrix*localPaso;
    #endif
    patio=(modelMatrix*localPaso).xyz;`)
   shader.fragmentShader='varying vec3 patio; uniform sampler2D luzDePaso;uniform float horaDorada;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(patio.y<4.64 && patio.z>110. && patio.z<480. && (horaDorada>.36 || patio.y>1.81)){
     vec3 mapaDeLuz=texture2D(luzDePaso,(patio.xz-vec2(0.,100.))/vec2(640.,400.)).rgb;
     float cieloLocal=dot(normal,viewMatrix[1].xyz);
     float techoBajo=smoothstep(1.81,2.34,patio.y)*(1.-smoothstep(3.21,4.47,patio.y));
     float interior=mapaDeLuz.r*smoothstep(.36,.709,horaDorada);
     float porche=mapaDeLuz.g*smoothstep(.669,.923,horaDorada);
     float exterior=mapaDeLuz.b*smoothstep(.88,1.,horaDorada);
     float luzSuave=(.587*interior+.604*porche+.354*exterior)*(.82+.21*cieloLocal)*(1.+1.9*max(horaDorada-1.,0.));
     vec3 suave=diffuseColor.rgb+vec3(.039);
     outgoingLight+=suave*vec3(1.,.691,.36)*luzSuave;
     outgoingLight+=suave*techoBajo*max(-cieloLocal,0.)*(vec3(.16,.131,.086)*mapaDeLuz.g+vec3(.073,.089,.097)*mapaDeLuz.r);
     if(patio.x>567.&&patio.x<590.&&patio.z>324.&&patio.z<336.){
      float clave=smoothstep(.41,.96,horaDorada);
      float interiorBar=1.-smoothstep(332.,336.,patio.z);
      outgoingLight+=suave*vec3(.323,.182,.062)*interiorBar*(.34+.66*clave);
     }
     float lampara=(1.-smoothstep(.17,.44,abs(patio.y-2.37)))*smoothstep(.58,.78,porche);
     float farola=(1.-smoothstep(.13,.33,abs(patio.y-4.01)))*smoothstep(.65,.86,exterior);
     outgoingLight+=vec3(.986,.651,.214)*smoothstep(.499,.785,diffuseColor.g)*(lampara+farola);
    }
    ${marfil}`)
  }
 }
 instalar(material)
 let listo=false
 return tarde=>{
  if(!listo){
   listo=true
   // El mundo se construye antes de equipar los locales. Encadenar durante
   // el primer fotograma, antes de que Three compile sus materiales.
   for(let grupo of scene.children)if(/^(Parcela · |Depósito · |Celosía)/.test(grupo.name)){
    instalar(grupo.material,true)
   }else if(/^(Servicios de la entrada|Bungaló · |WC |Lavandería y WC|Duchas curvas)/.test(grupo.name)){
    grupo.traverse(m=>{if(m.isMesh)instalar(m.material)})
   }
  }
  hora.value=tarde
 }
}
