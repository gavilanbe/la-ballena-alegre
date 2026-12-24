import {filtroSolar} from './sol.js'
import {materialCrasa,alejarJardines} from './crasas.js'
import {laminaPalmera} from './palmeras.js'
import {tablaGrano} from './grano.js'
import {laminaPinaza,laminaArido,mapaPinaza,pinazaGLSL,campoGLSL} from './suelo.js'
import {trama} from './pinar.js'
import {laminas,materialCopa,materialMadera,sombraCopa} from './arboles.js'
import {crearLuzLocal} from './porches.js'
import {crearNoche} from './noche.js'
import {crearTormenta} from './tormenta.js'
import {vientoGLSL} from './brisa.js'
import {vestirParcelas} from './parcelas.js'
import {crearBarreras} from './barreras.js'
import {callesN,placaD} from './n5.js'
import {crearVehiculos} from './vehiculos.js'
import {organizar} from './sectores.js'
import {declaraciones} from './sombras.js'
import {huecos} from './acabados.js'
import {indicaciones} from './indicaciones.js'
import * as T from 'three'
import {plantados} from './levante.js'
import {crearPrado,pradoGLSL} from './prado.js'
import {materialHierba} from './hierba.js'
import {parts,roads,firme,signs,forest,cars,vans,buildings,cabins,tents,franjas,barriers} from './model.js'
import {mesasAzules,haySilla,palmaBar} from './terraza-poniente.js'
import {crearAmbiente,sombrillas} from './ambiente.js'
import {superficieDeportiva} from './superficies-deportes.js'
import {crearTorre} from './torre.js'
import {fuentes,enFuente} from './fuente.js'
const V=T.Vector3, col=s=>new T.Color(s)
function ambientMap(){
 const cv=document.createElement('canvas'),c=cv.getContext('2d')
 cv.width=cv.height=2048
 c.scale(3.2,3.2);c.fillStyle='#fff';c.fillRect(0,0,640,640)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'#0009');g.addColorStop(.42,'#0006');g.addColorStop(1,'#0000')
 c.fillStyle=g
 function shade(x,z,w,d,a=0,op=1){
 c.save();c.translate(x,z);c.rotate(a);c.scale(w,d);c.globalAlpha=op;c.fillRect(-1,-1,2,2);c.restore()}
 for(const [x,z,a] of [[238.26,202.3,.32],[238.26,203.87,.32],[238.26,205.44,.32],[238.26,207.01,.32],[239.142,208.539,.21],[239.751,210.015,.554]]){
  shade(x,z,1.45,.663,a,.971)
  for(let j of [-1,1])shade(x+.61*j*Math.cos(a),z+.61*j*Math.sin(a),.521,.29,a,.982)
 }
 for(let [x,z,r] of forest){
  shade(x,z,1.3,1.3,0,.81);shade(x,z,r,r,0,.28)
  shade(x+.37,z-.21,1.59,1.09,-.34,.63)
 }
 for(const [x,z,d] of plantados){shade(x,z,.95,.95,0,.6);shade(x,z,d*.5,d*.5,0,.24)}
 for(let [x,z,X,Z] of [...franjas,...barriers]){
  const L=Math.hypot(X-x,Z-z)
  shade((x+X)/2,(z+Z)/2,L*.74,1.31,Math.atan2(Z-z,X-x),.79)
 }
 for(let [x,z] of sombrillas){shade(x,z,.67,.67,0,.72);shade(x-.24,z+.35,1.89,2.29,0,.22)}
 for(let [x,z,w,d,a] of [...cars,...buildings,...cabins,...tents]){shade(x,z,w*.85+.96,d*.85+.96,a,.96)}
 for(let [x,z,a] of vans){
  shade(x,z,4.92,4.07,a,.83)
  shade(x+1.41*Math.sin(a),z-1.41*Math.cos(a),3.68,1.67,a,.68)
 }
 // Contactos de las patas y sombra difusa de los toldos de Poniente.
 shade(palmaBar[0],palmaBar[1],1.22,1.21,0,.963)
 for(const [x,z] of mesasAzules){
  shade(x,z,1.58,1.47,0,.812)
  for(let i=0;i<4;i++)if(haySilla(x,z,i))
   shade(x-.89*Math.sin(i*Math.PI/2),z+.89*Math.cos(i*Math.PI/2),.492,.492,0,.83)
 }
 // El porche de Levante conserva la penumbra al pasar al interior.
 for(let u of [-7.36,-4.21,.07,3.46,6.87]){
  const x=578+u*Math.cos(.08)+2.74*Math.sin(.08),z=330-u*Math.sin(.08)+2.74*Math.cos(.08)
  shade(x,z,1.61,1.37,-.08,.64)
  for(let s of [-1,1]){shade(x+.84*s,z,.34,.34,0,.8);shade(x,z+.75*s,.34,.34,0,.8)}
 }
 shade(580.01,328.02,7.77,1.36,-.08,.91)
 for(let [x,z,w] of [[250.2,242,2],[249.5,240.7,2],[248.8,239,2],...callesN.map(({placa})=>[placa.x,placa.z,.31]),[placaD.x,placaD.z,.28],[188.5,158.3,5]])shade(x,z,w,w)
 for(const f of fuentes){const q=enFuente(f,0,0,.09);shade(q.x,q.z,.66,.84,f.a,.9);if(!f.losa)shade(q.x,q.z,.5,.66,f.a,.8)}
 // El canal verde codifica la sección del firme. El rojo conserva la
 // oclusión original, incluso bajo las copas. Los cruces son continuos.
 c.save();c.globalCompositeOperation='multiply';c.lineJoin='round';c.lineCap='round'
 for(let {p,w} of roads){
  if(w<1.6)continue
  c.beginPath();for(let [x,z] of p)c.lineTo(x,z)
  for(let i=0;i<6;i++){
   c.strokeStyle='rgb(255,'+(i===5?0:211-i*29)+',255)'
   c.lineWidth=w+.43-i*Math.min(.47,.153*w);c.stroke()
  }
 }
 // El borde azul identifica sólo calzada. Se ensucia en el contacto
 // con la tierra sin extender la grava al centro de la avenida.
 for(let [a,b,r,h] of firme)if(h===.072){
  c.beginPath();c.moveTo(...a);c.lineTo(...b)
  for(let i=0;i<4;i++){
   c.strokeStyle='rgb(255,255,'+[183,144,104,0][i]+')'
   c.lineWidth=r*2-.31-.287*i;c.stroke()
  }
 }
 c.restore()
 const tex=new T.CanvasTexture(cv);tex.flipY=false;return tex
}
// El exportador GLB requiere el mundo completo en la misma llamada.
export function mundo(...args){
 const trabajo=montarMundo(...args)
 let paso
 do{paso=trabajo.next()}while(!paso.done)
 return paso.value
}
export function* montarMundo(renderer,scene,camera,eco){
 yield [48,'Entre los pinos…']
 const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight('#fff','#fff',1.65),rim=new T.DirectionalLight('#fff4d8',.42)
 rim.position.set(6,3,4)
 // La raíz nunca se mueve. Si se recompone, Three fuerza también la
 // actualización de cada cartel, lote y fachada aunque estén congelados.
 scene.matrixAutoUpdate=false
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 // three rehace los esqueletos cuando cambia este contador, y lo cambia a medio dibujar. Sin adelantarlo, tras cada
 // repaso de sombras el fotograma siguiente repetía la pose del cuerpo con la cara ya puesta en la nueva.
 const dibuja=renderer.render;renderer.render=function(...a){this.info.render.frame++;return dibuja.apply(this,a)}
 // Algunos lotes conservan instancias para otra cámara hasta onBeforeRender
 // u onBeforeShadow. Si el pase queda vacío, evitar también el enlace de
 // atributos y uniformes. Three sigue ejecutando ambos callbacks de salida.
 const enviar=renderer.renderBufferDirect
 if(enviar)renderer.renderBufferDirect=function(c,s,g,mat,o,grupo){
  if(o.isInstancedMesh&&o.count===0||g.drawRange.count===0)return
  return enviar.call(this,c,s,g,mat,o,grupo)
 }
 sun.castShadow=true
 const filtro=filtroSolar(renderer,sun)
 scene.userData.filtroSol=filtro.aplicar
 let size=Math.min(eco?1536:3072,renderer.capabilities.maxTextureSize);filtro.ajustar(size)
 Object.assign(sun.shadow.camera,{left:-54,right:54,top:54,bottom:-54,near:1,far:240});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.027;sun.shadow.bias=-.000095
 scene.fog=new T.Fog('#c4e6df',68,185);scene.background=col('#9bddeb')
 scene.add(sun,sun.target,hemi,rim)
 const noche=crearNoche(renderer,scene),tormenta=crearTormenta(scene);filtro.mojar=tormenta.mojar
 // Un fogonazo: durante un solo dibujo la luz sale de la cámara y el fondo se pierde en lo oscuro.
 scene.userData.flash=(ojo,mira,pinta)=>{
  const f=scene.fog,u=scene.userData.pasos?.uLocalSun,a=[sun.position.clone(),sun.target.position.clone(),sun.color.clone(),sun.intensity,hemi.intensity,hemi.color.clone(),hemi.groundColor.clone(),rim.intensity,renderer.toneMappingExposure,f.color.clone(),f.near,f.far,u?.value]
  const dx=mira.x-ojo.x,dz=mira.z-ojo.z,d=Math.hypot(dx,dz)||1
  sun.position.set(ojo.x-dz/d*.34,ojo.y+.46,ojo.z+dx/d*.34);sun.target.position.copy(mira);sun.color.set('#fff3e0');sun.intensity=3.3;hemi.intensity=.95;hemi.color.set('#dfe6ff');hemi.groundColor.set('#b9a08a');rim.intensity=0
  renderer.toneMappingExposure=.93;f.color.set('#10162f');f.near=d*1.12;f.far=d*4.6;if(u)u.value=0;sun.updateMatrixWorld();sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true
  try{pinta()}finally{sun.position.copy(a[0]);sun.target.position.copy(a[1]);sun.color.copy(a[2]);sun.intensity=a[3];hemi.intensity=a[4];hemi.color.copy(a[5]);hemi.groundColor.copy(a[6]);rim.intensity=a[7];renderer.toneMappingExposure=a[8];f.color.copy(a[9]);f.near=a[10];f.far=a[11];if(u)u.value=a[12];sun.updateMatrixWorld();sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true}}
 const mat=new T.MeshLambertMaterial(),ao=ambientMap(),pin=laminaPinaza(),arido={value:laminaArido()}
 const textura=scene.userData.granoJulio=trama(),ruido={value:tablaGrano()},sol={value:new T.Vector2()}
 const hora=scene.userData.tardeJulio={value:0}
 const temporal=scene.userData.horaToldo={value:0}
 const viento={value:0}
 // El campo guarda lo que Anahí ha movido a su alrededor (pinaza.js).
 const vacio=new T.DataTexture(new Uint8Array(4),1,1);vacio.needsUpdate=true
 const prado=renderer.isWebGLRenderer?scene.userData.prado=crearPrado(scene,{sol:filtro.aplicar,viento,ruido,bajo:ao,ligera:eco||!!globalThis.matchMedia?.('(pointer:coarse)').matches}):null
 const pinar=scene.userData.pinar={pino:{value:pin},manto:{value:mapaPinaza()},campo:{value:vacio},centroCampo:{value:new T.Vector3()},under:{value:ao},ruido}
 scene.userData.sombraSuelo=ao
 scene.userData.pasos={uLocalSun:{value:0},uLocalMatrix:{value:new T.Matrix4()},uLocalDepth:{value:null}}
 mat.onBeforeCompile=function(shader){
 filtro.aplicar(shader)
 shader.uniforms.brisaToldo=temporal
 shader.vertexShader='uniform float brisaToldo;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 if(abs(instanceMatrix[3].z-400.50)<.13&&abs(instanceMatrix[3].y-3.06)<.15){
   float d=(instanceMatrix[3].x-240.)*.84;
   vec3 despl=vec3(0.,.019*sin(brisaToldo*2.15-d),.043*cos(brisaToldo*1.65-d));
   vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   transformed+=(despl*mat3(instanceMatrix))/(s*s+.000001);
 }`)

 Object.assign(shader.uniforms,scene.userData.pasos,{viento})
 shader.uniforms.trama=textura;shader.uniforms.ruido=ruido
 shader.uniforms.under={value:ao};shader.uniforms.arido=arido;Object.assign(shader.uniforms,pinar,prado?.uniforms||{prado:{value:vacio},marcoPrado:{value:new T.Vector4(0,0,0,0)},rastro:{value:vacio},huella:{value:new T.Vector4(0,0,0,-1)}})
 shader.vertexShader=vientoGLSL+`uniform float viento; varying vec3 localPos;
 #ifdef RASANTE
 attribute float nivelLocal;
 varying float materialY;
 #endif
 `+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 localPos=(instanceMatrix*vec4(transformed,1.0)).xyz;
 #ifdef RASANTE
 materialY=nivelLocal;
 #endif
 #ifdef USE_INSTANCING_COLOR
 if(localPos.y>3.32 && instanceColor.g>instanceColor.r*1.14 && instanceColor.g>instanceColor.b*1.08){
  vec3 lateral=vec3(.051,.012,-.112);
  float vuelo=(brisa(viento,localPos.xz,.19)-.49)*smoothstep(3.32,9.,localPos.y);
  localPos+=lateral*vuelo;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(localPos,1.);
 }
 #endif`)
 shader.fragmentShader=declaraciones+huecos+`varying vec3 localPos;
 #ifdef RASANTE
 varying float materialY;
 #endif
 uniform sampler2D under,arido,trama,ruido; uniform float viento;
 ${pinazaGLSL}${campoGLSL}${pradoGLSL}
 float hash2(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float grain(vec2 p){vec2 b=floor(p),u=fract(p);u=u*u*(3.0-2.0*u);return textureLod(ruido,(b+u+.5)*(1./1024.),0.).r-.5;}
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 #ifdef RASANTE
 if(localPos.z>413.&&localPos.z<443.&&localPos.x>238.&&localPos.x<334.&&enVaso(localPos.xz))discard;
 vec3 punto=vec3(localPos.x,materialY,localPos.z);
 #else
 vec3 punto=localPos;
 #endif
 vec2 pos2=punto.xz+punto.y*vec2(.55,.41);
 float nearDetail=1.-smoothstep(9.,42.,length(vViewPosition));
 float micro=1.-smoothstep(3.,16.,length(vViewPosition));
 float t1=grain(pos2*.31),t2=grain(pos2*1.35),t3=grain(pos2*5.15);
 float lum=1.+.093*t1+.072*t2+.072*t3*nearDetail;
 // En la escalera trasera el nivel de referencia para el zócalo es
 // el rellano. Evitar franjas de tierra y asfalto atravesando la puerta.
 vec2 tarima=mat2(.51910,-.85471,.85471,.51910)*(punto.xz-vec2(221.4,405.44));
 bool trasera=punto.y<1.25&&abs(tarima.x-1.94)<2.06&&abs(tarima.y-3.57)<.94;
 if(punto.y<.19&&!trasera){
  // Fuera del plano no hay sombra pintada: antes se estiraba la del borde.
  vec3 mapa=punto.x>1.&&punto.x<639.&&punto.z>1.&&punto.z<639.?texture2D(under,punto.xz/640.).rgb:vec3(1.);
  float occlusion=mapa.r;
  float orilla=clamp(mapa.g/max(.006,mapa.r),0.,1.);
  lum*=.12+.88*occlusion;
  diffuseColor.rgb*=mix(vec3(.81,.869,.998),vec3(1.),smoothstep(.26,.996,occlusion));
  float dry=grain(pos2*.088+t2*.27);
  if(punto.y<.01&&punto.y>-.054){
   float d=clamp(.24+1.9*dry+.71*t1+.16*t3,0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.305,.261,.115)+vec3(.23,.27,.12)*t1,.44*d);
   lum+=.22*dry+.117*grain(pos2*14.)*nearDetail;
  }
  if(nearDetail>0.&&punto.y<-.054&&punto.z>418.){
   float d=min(min(abs(pos2.x-153.),abs(pos2.x-220.)),min(min(abs(pos2.x-289.),abs(pos2.x-387.)),min(abs(pos2.x-457.),abs(pos2.x-547.))));
   float pisado=(1.-smoothstep(.87,2.57,d+.33*t1))*(1.-smoothstep(461.,492.,pos2.y));
   float revuelto=smoothstep(.03,.143,1.-occlusion);
   float grano=grain(pos2*33.)-.27;
   lum+=nearDetail*(.27*grano+.13*grain(pos2*vec2(2.56,6.7)+dry));
   lum-=pisado*(.142+.091*sin(pos2.y*11.+t1*12.));
   lum+=revuelto*(.45*grain(pos2*7.9)+.25*t2);
  }
  if(punto.y>.021&&punto.y<.033&&abs(punto.z-461.)<12.){
   float derrame=smoothstep(452.,475.,pos2.y+t2*3.1+3.1*t3+1.71*grain(pos2*8.3));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.903,.714,.455),derrame);
   lum+=nearDetail*(.187*grain(pos2*vec2(3.58,67.))+.16*t3);
  }
  vec4 piedra=vec4(.5),lejana=vec4(.5);
  if(punto.y<.086){
   piedra=texture2D(arido,punto.xz*.62);
   lejana=texture2D(arido,mat2(.8,.6,-.6,.8)*punto.xz*.171);
  }
  // Tierra apisonada: grava suelta en los lados, dos rodadas limpias y el
  // lomo del centro. El borde se deshace en la parcela, sin bordillo.
  if(punto.y>.026&&punto.y<.0665){
   float arcen=smoothstep(.3,.95,orilla+.3*t2+.26*t3);
   float rodada=1.-smoothstep(.05,.24,abs(orilla-.27+.09*t2+.05*t1));
   float lomo=1.-smoothstep(.02,.2,orilla+.08*t2);
   float suelta=clamp(.34+.5*arcen+.5*lomo-.75*rodada+1.1*dry+.4*t2,0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.53,.4,.245),.62);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.225,.118)+dry*.12,.78*arcen);
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.13,1.1,1.04),rodada*(1.-arcen));
   float china=piedra.a*smoothstep(.25,.7,suelta+.35*(lejana.b-.5));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.53,.42),.5*china);
   lum+=nearDetail*suelta*2.1*(piedra.g-.502)+micro*.34*(piedra.b-.5);
   lum+=.62*suelta*(lejana.g-.502)+.2*(lejana.b-.5)+.19*dry+.09*t1;
   lum-=.05*rodada+.07*arcen;
  }else if(punto.y<.026&&punto.y>-.054){
   // Entre los pinos la tierra es una sola: los tonos de cada parcela se
   // funden y la hierba seca asoma a manchas. El césped regado no se toca.
   float parda=1.-smoothstep(1.06,1.3,diffuseColor.g/max(.01,diffuseColor.r));
   vec3 suelta=mix(vec3(.385,.30,.185),vec3(.50,.405,.265),clamp(.5+1.3*t1+1.2*dry+.5*t2,0.,1.));
   float seca=smoothstep(.05,.3,grain(punto.xz*.19+17.)+.4*t2+.25*(piedra.b-.5));
   suelta=mix(suelta,vec3(.345,.33,.15),.5*seca);
   diffuseColor.rgb=mix(diffuseColor.rgb,suelta,.8*parda);
   lum+=nearDetail*(1.25*(piedra.g-.502)*(.5+t2)+.24*(piedra.b-.5))+.4*(lejana.g-.502);
   // Por el sur la playa se mete a lenguas en la tierra; en el borde ya es toda arena.
   if(punto.z>440.&&punto.x>58.&&punto.x<608.){
    float dentro=452.+.00545*(punto.x-58.)-punto.z;
    float arena=1.-smoothstep(.10,1.,dentro/(1.6+4.6*clamp(t1+.5,0.,1.)+2.4*(t2+.35)+1.1*t3));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.896,.694,.392),arena);
    lum=mix(lum,.12+.88*occlusion+.093*t1+.072*t2+nearDetail*(.072*t3+.27*(grain(pos2*33.)-.27)),arena);
   }
  }
  if(punto.y>.041&&punto.y<.0665){
   #ifdef RASANTE
   // Rodadas irregulares en el tramo de tierra. Se funden antes de los cruces.
   float centro=378.84+.009*(punto.x-190.)-.036*max(0.,171.-punto.x);
   float paso=abs(punto.z-centro+.047*t1+.091*t2);
   float marcaSuelo=smoothstep(155.7,161.,punto.x)*(1.-smoothstep(201.,207.,punto.x));
   float surcos=1.-smoothstep(.043,.39,abs(paso-.783+.078*t3));
   float broza=smoothstep(1.11,1.64,paso)*(1.-smoothstep(1.67,1.915,paso));
   lum-=marcaSuelo*(.103*surcos*(.84+.44*dry+.31*t1)+.19*broza*(.89+.44*t2));
   #endif
  }
  if(punto.y>.0665&&punto.y<.086){
   float gris=(1.-smoothstep(.013,.082,abs(diffuseColor.r-diffuseColor.b)))*(1.-smoothstep(.36,.5,diffuseColor.r))*smoothstep(.12,.22,diffuseColor.r);
   float asphalt=gris;
   float pebbles=grain(pos2*21.6+51.)+.4*grain(pos2*43.);
   // Asfalto viejo de camping: gris cálido, árido a la vista y polvo encima.
   float gasto=clamp(.52+1.5*dry+.55*t1,0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.272,.222),vec3(.47,.42,.335),gasto),gris);
   lum+=gris*(nearDetail*.62*(piedra.r-.42)+.34*(lejana.r-.42)+micro*.2*(piedra.b-.5)+.16*t2*nearDetail);
   lum+=(1.-gris)*micro*.155*pebbles;
   // Parches de alquitrán más nuevos y grietas finas que se cortan solas.
   vec2 losa=floor(punto.xz*.085+.31*t1);
   float parche=step(.86,hash2(losa+3.7))*gris;
   vec2 dentro=abs(fract(punto.xz*.085+.31*t1)-.5);
   parche*=1.-smoothstep(.2,.225,max(dentro.x*1.3,dentro.y)+.012*t3);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.175,.17,.163),.55*parche);
   float veta=grain(punto.xz*.37+9.+.13*t3)+.26*t2;
   float grieta=(1.-smoothstep(.0,.011+.9*fwidth(veta),abs(veta)))*smoothstep(-.02,.16,grain(punto.xz*.21+40.));
   lum-=gris*grieta*.42*nearDetail;
   float pasoTierra=1.-smoothstep(.064,.44,orilla);
   float polvo=clamp(mapa.b/max(.006,occlusion),0.,1.);
   float salpica=smoothstep(.2,.8,polvo+.2*t3+.34*t2+.5*(lejana.b-.5)+.8*(piedra.b-.5));
   if(punto.y<.073){
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.43,.27),salpica*(.3+.6*pasoTierra));
    lum+=salpica*nearDetail*1.3*(piedra.g-.502);
   }
   // Tierra fina que el paso ha ido dejando a manchas.
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.42,.31),gris*.34*smoothstep(.02,.26,dry+.3*t2));
   if(abs(pos2.x-245.)<15.&&abs(pos2.y-249.)<16.){
    float extremo=pos2.x-240.2-.15*(pos2.y-246.);
    float eje=pos2.y-250.-(pos2.x-226.)/18.;
    float ancho=abs(eje)+.244*t2+.254*t3;
    float arena=(1.-smoothstep(1.63,2.11,ancho))*smoothstep(-2.,-.36,extremo);
    if(abs(eje)<4.4&&punto.y>.074){float borde=1.-smoothstep(-.072,.48,extremo+.19*t3+.28*pebbles);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.413,.288,.137),borde*(1.-arena)*(.81-.26*pebbles));}
    if(punto.y>.074)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.766,.598,.353),arena*(1.-smoothstep(.06,.89,extremo+t2*.6+pebbles*.972)));
    float marca=(1.-smoothstep(.036,.267,abs(abs(eje-.017*t3)-.804)))*(1.-smoothstep(.07,.96,extremo));
    marca*=smoothstep(-6.,-2.,extremo+t1)*smoothstep(-.41,.2,pebbles+.44);
    float rodada=1.-smoothstep(.11,.88,abs(abs(pos2.x-245.52+.134*(pos2.y-244.))-.892));
    float remiendo=1.-smoothstep(.243,.318,length((pos2-vec2(246.86,247.27))*vec2(.61,1.12))+.155*t3+.075*t2);
    lum-=.259*marca+asphalt*(.082*rodada+remiendo*.159);
    lum+=asphalt*arena*(.326*pebbles+.204*t3);
   }
  }
  if(punto.x>568.&&punto.x<588.&&abs(punto.y-.093)<.002&&punto.z>323.&&punto.z<338.){
   vec2 suelo=mat2(.9968,.07991,-.07991,.9968)*(punto.xz-vec2(578.,330.));
   vec2 az=suelo*2.35,junta=abs(fract(az)-.5);
   float marca=smoothstep(.464,.497,max(junta.x,junta.y));
   lum+=.104*(hash2(floor(az))-.5)-.144*marca*nearDetail;
   lum*=.73+.27*smoothstep(-1.57,5.88,suelo.y);
   diffuseColor.rgb*=vec3(1.11,1.027,.898);
  }
  if(abs(punto.y-.113)<.002&&abs(pos2.y-386.)<16.&&abs(pos2.x-224.)<7.){
   vec2 mundo=punto.xz-vec2(217.6,371.1);
   lum+=.088*(hash2(floor(mundo*.49))-.5);
   vec2 borde=abs(fract(mundo)-.5);
   lum-=.166*smoothstep(.443,.493,max(borde.x,borde.y));
  }
  if(punto.y<.05&&punto.z>353.&&punto.x>107.){
   float heno=cespedSeco(punto.xz,length(vViewPosition));
   if(heno>.004){
    // Bajo la hierba, tierra parda y paja caída. De lejos manda la paja: ahí ya no se distinguen las briznas.
    float lejano=smoothstep(14.,40.,length(vViewPosition)),fibra=.6*t3+.5*(piedra.g-.5)+.9*(lejana.b-.5);
    vec3 paja=mix(mix(vec3(.215,.150,.075),vec3(.335,.250,.120),lejano),mix(vec3(.40,.295,.145),vec3(.475,.365,.180),lejano),clamp(.42+1.2*t1+fibra,0.,1.));
    paja=mix(paja,vec3(.315,.305,.125),.5*smoothstep(.12,.42,grain(punto.xz*.13+31.)));
    float paso=smoothstep(.04,.62,pisoteado(punto.xz))*smoothstep(.05,.3,heno);
    paja=mix(paja,vec3(.545,.425,.225)*(.84+.6*fibra),.66*paso);
    diffuseColor.rgb=mix(diffuseColor.rgb,paja,max(clamp(1.5*heno+.5*t2,0.,.95)*smoothstep(.0,.1,heno),.8*paso));
    lum+=heno*(nearDetail*.55*(piedra.g-.502)+.12*t2);
   }
  }
  if(punto.y>-.054&&punto.y<.13&&punto.z<452.){
   float capa=espesor(punto.xz);
   if(capa>.0004){
    vec4 aguja=leerPinaza(punto.xz,t1);
    float junta=grain(punto.xz*2.3)*.5+t3*.35;
    // Donde clarea quedan agujas sueltas; donde hay grueso no se ve la tierra.
    float cubre=smoothstep(.0,.034,capa+.016*junta*step(.0015,capa));
    float suelta=smoothstep(1.02-1.25*cubre,1.2-1.25*cubre,aguja.a+.24);
    vec3 paja=aguja.rgb*(1.+.42*t1+.3*t2)*mix(vec3(1.07,1.,.86),vec3(1.19,1.05,.8),smoothstep(-.1,.3,dry));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.14,.077),.62*cubre*smoothstep(.02,.05,capa));
    diffuseColor.rgb=mix(diffuseColor.rgb,paja,suelta);
    lum=mix(lum,1.+.55*(lum-1.),suelta);
   }
  }
  lum+=micro*(.061*(hash2(floor(pos2*28.))-.5)+.022*t3);
 }else{
  lum*=.61+.39*smoothstep(.08,.84,punto.y+(trasera?.993:0.));
  if(punto.x>568.&&punto.x<588.&&punto.z>323.&&punto.z<337.){
   vec2 sitio=mat2(.9968,.07991,-.07991,.9968)*(punto.xz-vec2(578.,330.));
   if(punto.y>3.32&&diffuseColor.r>diffuseColor.g*1.35){
    vec4 fibra=texture2D(trama,sitio*vec2(2.62,.17));
    lum+=.263*(fibra.r-.5);
   }
   if(sitio.y< -4.13&&punto.y<3.41)lum*=.8+.21*smoothstep(.08,1.5,punto.y);
   if(abs(sitio.x)>8.41&&punto.y>1.17&&punto.y<2.88&&diffuseColor.b>diffuseColor.r){
    float cielo=smoothstep(1.61,2.38,punto.y+.21*t1);
    diffuseColor.rgb+=mix(vec3(.033,.087,.069),vec3(.27,.423,.542),cielo);
   }
  }
  if(diffuseColor.r>diffuseColor.g*1.35&&diffuseColor.g>diffuseColor.b*1.21&&diffuseColor.r<.31&&punto.y<9.){
   // Placas alargadas y grietas por cara. Se elige el plano dominante
   // para que la veta no desaparezca en los costados del tronco.
   vec3 norm=cross(dFdx(localPos),dFdy(localPos));
   float lat=abs(norm.x)>abs(norm.z)?punto.z:punto.x;
   vec2 wood=vec2(lat*1.27,punto.y*.221);
   vec4 corteza=texture2D(trama,wood+t1*.06);
   float corte=smoothstep(.71,.81,corteza.g+.21*corteza.a);
   float surco=texture2D(trama,wood*vec2(2.84,1.36)+corteza.r*.059).g;
   lum+=nearDetail*((corteza.b-.5)*.49+(corteza.r-.5)*.37-corte*.26+.49*(surco-.5));
   lum-=.32*smoothstep(.713,.799,surco)*nearDetail;
   float gris=smoothstep(.22,.85,corteza.b);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.131,.105),.21+.42*gris);
  }
  if(punto.y<2.1&&nearDetail>.01&&diffuseColor.g>diffuseColor.r*1.25&&diffuseColor.g>diffuseColor.b*1.65){
   vec3 norm=cross(dFdx(localPos),dFdy(localPos));
   vec2 plano=abs(norm.y)>max(abs(norm.x),abs(norm.z))?punto.xz:vec2(abs(norm.x)>abs(norm.z)?punto.z:punto.x,punto.y);
   vec4 hoja=texture2D(trama,plano*.83);
   vec4 rama=texture2D(trama,plano*.242);
   float edad=smoothstep(.14,1.35,punto.y+.42*(rama.r-.5));
   float brote=smoothstep(.535,.81,hoja.r+.168*(hoja.a-.5));
   float moteado=brote*smoothstep(.32,.68,rama.g);
   diffuseColor.rgb*=mix(vec3(.48,.69,.97),vec3(1.13,1.054,.87),edad);
   diffuseColor.rgb+=vec3(.085,.096,.018)*moteado*(.19+.81*edad)*nearDetail;
   lum+=.34*(rama.g-.5)+nearDetail*(.58*(hoja.g-.5)+.41*(hoja.a-.5));
  }
  if(punto.y>4.5&&diffuseColor.g>diffuseColor.r*1.16){
   lum+=.44*t2+.37*t3+.32*t1+.22*grain(pos2*13.)*nearDetail;
   diffuseColor.rgb*=vec3(1.+.11*t1,1.11,1.04);
  }
 }
 if(abs(punto.x-159.55)<7.96&&punto.z>531.&&punto.z<575.){
  float agua=1.-smoothstep(.113,.241,punto.y+.079*t3+.069*t2+.031*sin(viento*1.29+pos2.x*.34));
  agua*=smoothstep(533.,541.,punto.z);
  diffuseColor.rgb*=mix(vec3(1.09,1.057,1.),vec3(.389,.488,.505),agua);
  lum+=nearDetail*(.2*t3+.12*grain(pos2*17.));
 }
 diffuseColor.rgb*=clamp(lum,.33,1.54)*sombraPasos(localPos);
 `)
 }
 
 yield [59,'Trazando las calles…']
 const luzLocal=crearLuzLocal(scene,mat,parts)
 Object.assign(mat.userData,{sol:filtro.aplicar,pasos:scene.userData.pasos,declaraciones})
 const lamina=laminas(),laminaP=laminaPalmera(),arboleda={base:mat,palma:materialCopa(mat,laminaP,viento,vientoGLSL),sombraPalma:sombraCopa(laminaP,textura,sol),copa:materialCopa(mat,lamina,viento,vientoGLSL),madera:materialMadera(mat,textura),sombra:sombraCopa(lamina,textura,sol),crasa:materialCrasa(mat),hierba:materialHierba(mat,viento,vientoGLSL)}
 scene.userData.arboleda=arboleda
 const seleccionar=organizar(scene,mat,arboleda,renderer)
 yield [67,'Abriendo los avances…']
 const visibilidadCoches=crearVehiculos(scene,cars,!!renderer.isWebGLRenderer)
 const parcelas=vestirParcelas(scene,renderer)
 yield [74,'Buscando la flecha de N5…']
 const placas=[],letreros=new Map()
 for(let s of signs){
  if(s.t==='TORRE'||s.t==='CAMPING')continue
  const key=[s.t,s.color,s.ink,s.w,s.h].join('|')
  let material=letreros.get(key)
  if(!material){
  let cv=document.createElement('canvas')
  cv.width=1024;cv.height=s.t.startsWith("GUIA")?625:s.t==="PANEL"?507:Math.min(800,Math.round(1024*s.h/s.w))
  let c=cv.getContext('2d');c.fillStyle=s.color;c.fillRect(0,0,cv.width,cv.height);c.fillStyle=s.ink
  if(s.t==='PIPI CAN'){
   c.scale(1.024,.8);c.save();c.lineWidth=17;c.lineJoin='round';c.strokeStyle=s.ink
   c.strokeRect(32,32,936,936)
   // Perfil calado sobre azul, legible desde las dos aproximaciones.
   c.beginPath();c.moveTo(251,268);c.quadraticCurveTo(173,238,167,134)
   c.quadraticCurveTo(235,211,297,208);c.lineTo(544,218);c.lineTo(604,136)
   c.lineTo(593,79);c.lineTo(666,119);c.quadraticCurveTo(740,109,773,179)
   c.lineTo(850,188);c.lineTo(839,243);c.quadraticCurveTo(817,273,704,263)
   c.lineTo(654,327);c.lineTo(654,451);c.lineTo(683,473);c.lineTo(681,495);c.lineTo(595,495)
   c.lineTo(581,349);c.lineTo(529,397);c.lineTo(537,476);c.lineTo(462,476);c.lineTo(471,346)
   c.lineTo(387,337);c.lineTo(333,397);c.lineTo(362,459);c.lineTo(336,476);c.lineTo(286,416)
   c.lineTo(240,464);c.lineTo(267,492);c.lineTo(170,492);c.lineTo(192,398)
   c.quadraticCurveTo(262,343,251,268);c.fill()
   c.fillStyle=s.color;c.beginPath();c.arc(705,174,13,0,Math.PI*2);c.fill()
   c.strokeStyle=s.color;c.beginPath();c.moveTo(559,191);c.lineTo(688,298);c.stroke()
   c.restore();c.font='900 231px Arial';c.textAlign='center'
   c.fillText('PIPI',500,729,751);c.fillText('CAN',500,920,751)
  }else if(s.t.startsWith('GUIA')){
   indicaciones(c,s.t==='GUIA_VUELTA')
  }else if(s.t==='PANEL'){
   c.fillStyle='#132e5a';c.fillRect(0,0,1024,56);c.fillStyle='#ebc944';c.font='bold 34px Arial';c.fillText('Camping & Bungalow Park',256,40)
   c.fillStyle='#1f5256';c.font='bold 20px Arial';c.fillText('Usted se encuentra aquí',17,115)
   c.fillStyle='#254b3b';c.beginPath();c.arc(146,191,35,0,6.29);c.fill()
   c.save();c.translate(328,111);c.scale(1.02,.799);c.strokeStyle='#305445';c.lineWidth=3
   for(let r of roads){c.beginPath();for(let pt of r.p)c.lineTo(...pt);c.stroke()}
   c.fillStyle='#c13a24';c.beginPath();c.arc(240,209,11,0,6.29);c.fill();c.restore()
  }else{
   c.font='900 '+Math.min(cv.height*.86,554)+'px Arial';c.textAlign='center';c.textBaseline='middle'
   if(s.t==='D')c.font='bold 675px Times'
   c.fillText(s.t,512,cv.height*.543,926)
  }
  if(s.w<1.6&&!['GUIA','PANEL'].includes(s.t)){
   const scaled=document.createElement('canvas')
   scaled.width=s.w<.64?256:512;scaled.height=Math.max(16,Math.round(cv.height*scaled.width/cv.width))
   const ctx=scaled.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(cv,0,0,scaled.width,scaled.height)
   cv=scaled
  }
  let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());material=new T.MeshLambertMaterial({map:tex});letreros.set(key,material)
  }
  let m=new T.Mesh(new T.PlaneGeometry(s.w,s.h),material);m.name=s.t;m.position.set(s.x,s.y,s.z);m.receiveShadow=true;m.rotation.y=-s.a;m.updateMatrixWorld();m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;scene.add(m);placas.push({m,r:Math.max(30,s.w*58)})
 }
 const barreras=crearBarreras(scene)
 const torre=crearTorre(scene),mar=crearAmbiente(scene),pistas=superficieDeportiva(scene)
 if(!renderer.isWebGLRenderer)pistas({position:{x:360,z:148}})
 const fill=col('#cce2ff'),fill2=col('#c1c4f6'),bounce=col('#f0d7b8'),bounce2=col('#e3a189'),direct=col('#ffefd1'),direct2=col('#ffaf63'),fog=col('#b4d7da'),fog2=col('#ffd4ab')
 const focus=new V(9000,0,0)
 let old=-1
 return (t,dt,tarde,pos,ligero=eco)=>{ temporal.value=t
 viento.value=t;hora.value=tarde;luzLocal(tarde+noche.valor.value)
 const nuevo=Math.min(ligero?1536:3072,renderer.capabilities.maxTextureSize)
 if(size!==nuevo){
  size=nuevo
  sun.shadow.dispose();sun.shadow.map=null
  filtro.ajustar(size)
  renderer.shadowMap.needsUpdate=true
 }
 scene.fog.near=ligero?21:26;scene.fog.far=ligero?113:176

 for(let i=0;i<placas.length;i++){
  const {m,r}=placas[i];m.visible=m.position.distanceToSquared(camera.position)<r*r
 }
 sun.color.copy(direct).lerp(direct2,tarde);sun.intensity=3.104+.334*tarde
 hemi.color.copy(fill).lerp(fill2,tarde);hemi.groundColor.copy(bounce).lerp(bounce2,tarde);hemi.intensity=1.46-tarde*.279
 rim.color.copy(fill).lerp(direct2,tarde);rim.intensity=.39+.041*tarde
 scene.fog.color.copy(fog).lerp(fog2,tarde)
 tormenta.luces({sun,hemi,rim},tarde,noche.valor.value);noche.luces({sun,hemi,rim})
 if(focus.distanceToSquared(pos)>196||Math.abs(old-tarde)>.125||old!==tarde&&(tarde===1||tarde===0)){
 focus.copy(pos);old=tarde
 sol.value.set(45,38).multiplyScalar(1/(70-48*tarde))
 sun.target.position.copy(focus)
 sun.position.set(-45,70-tarde*48,-38).normalize().multiplyScalar(118).add(focus)
 renderer.shadowMap.needsUpdate=true
 }
 pistas(camera)
 seleccionar(camera,ligero,renderer.shadowMap.needsUpdate)
 visibilidadCoches(camera,ligero)
 parcelas(camera,ligero,renderer.shadowMap.needsUpdate,t,pos,dt)
 alejarJardines(scene,camera);torre?.update(t,dt,camera);mar?.update(t,dt,camera,tarde)
 return barreras(t,dt,pos)
 }
}
let shadeMap
function sombraContacto(){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=canvas.height=96
 let gradient=c.createRadialGradient(48,48,3,48,48,48)
 for(let [n,color] of [[0,'#ffffffa9'],[.47,'#ffffff77'],[1,'#ffffff00']])gradient.addColorStop(n,color)
 c.fillStyle=gradient;c.fillRect(0,0,96,96)
 return new T.CanvasTexture(canvas)
}
// La sombra multiplica el suelo: sobre la pinaza oscura también oscurece, sin aclararla ni teñirla.
// «Antes»: se pinta cuando ya está todo el suelo (el último es el 14 de sectores.js) y justo
// antes que Anahí (21, en figura.js): así no tiñe los pies descalzos.
export function contact(scene,size=.95,antes=false){
 const sh=new T.Mesh(new T.PlaneGeometry(size*1.2,size),new T.MeshBasicMaterial({map:shadeMap??=sombraContacto(),color:0x2b2124,depthWrite:false,transparent:true,toneMapped:false,premultipliedAlpha:true,
  blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-1}))
 if(antes){sh.material.transparent=false;sh.renderOrder=20}
 sh.rotation.x=-Math.PI*.5;scene.add(sh);return sh
}
