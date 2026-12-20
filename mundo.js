import {filtroSolar} from './sol.js'
import {tablaGrano} from './grano.js'
import {trama,calado,dibujoCopa,hojas} from './pinar.js'
import {crearLuzLocal} from './porches.js'
import {vientoGLSL} from './brisa.js'
import {vestirParcelas} from './parcelas.js'
import {crearBarreras} from './barreras.js'
import {callesN,placaD} from './n5.js'
import {crearVehiculos} from './vehiculos.js'
import {organizar} from './sectores.js'
import {declaraciones} from './sombras.js'
import {indicaciones} from './indicaciones.js'
import * as T from 'three'
import {parts,roads,firme,signs,forest,cars,vans,buildings,cabins,tents,franjas,barriers} from './model.js'
import {mesasAzules,haySilla,palmaBar} from './terraza-poniente.js'
import {crearAmbiente,sombrillas} from './ambiente.js'
import {superficieDeportiva} from './superficies-deportes.js'
import {crearTorre} from './torre.js'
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
 for(let [x,z,w] of [[247.45,243.5,.9],[250.2,242,2],[249.5,240.7,2],[248.8,239,2],...callesN.map(({placa})=>[placa.x,placa.z,.31]),[placaD.x,placaD.z,.28],[300.4,397.2,.98],[150.7,407.55,.98],[188.5,158.3,5]])shade(x,z,w,w)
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
// Pinaza sobre el suelo. Mapa local de 4 x 4 metros y máscara continua para las manchas bajo los pinos.
function pinaza(){
 const c=document.createElement('canvas'),p=c.getContext('2d')
 c.width=c.height=768
 let state=15720,rd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 for(let n=0;n<6700;n++){
 let x=rd()*768,y=rd()*768,h=7+rd()*23,a=rd()*6.28,dx=Math.sin(a)*h,dz=Math.cos(a)*h
 p.beginPath();p.strokeStyle=['#a17241','#c78d4d','#cbab70','#87623b','#987045','#e0c895'][n%6]
 p.lineWidth=rd()*1.04+.63;p.moveTo(x,y);p.quadraticCurveTo(x+dx*.5+rd()*2,y+dz*.5-rd()*2,x+dx,y+dz);if(n%3===0)p.lineTo(x-3,y+3);p.stroke()
 }
 let t=new T.CanvasTexture(c);t.wrapT=t.wrapS=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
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
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 sun.castShadow=true
 const filtro=filtroSolar(renderer,sun)
 scene.userData.filtroSol=filtro.aplicar
 let size=Math.min(eco?1536:3072,renderer.capabilities.maxTextureSize);filtro.ajustar(size)
 Object.assign(sun.shadow.camera,{left:-54,right:54,top:54,bottom:-54,near:1,far:240});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.027;sun.shadow.bias=-.000095
 scene.fog=new T.Fog('#c4e6df',68,185);scene.background=col('#9bddeb')
 scene.add(sun,sun.target,hemi,rim)
 const mat=new T.MeshLambertMaterial(),ao=ambientMap(),pin=pinaza()
 const textura=scene.userData.granoJulio=trama(),ruido={value:tablaGrano()},sol={value:new T.Vector2()}
 const hora=scene.userData.tardeJulio={value:0}
 const temporal=scene.userData.horaToldo={value:0}
 const viento={value:0},humedad=scene.userData.humedad={value:0}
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

 Object.assign(shader.uniforms,scene.userData.pasos,{viento,humedad})
 shader.uniforms.trama=textura;shader.uniforms.ruido=ruido
 shader.uniforms.under={value:ao};shader.uniforms.pino={value:pin}
 shader.vertexShader=vientoGLSL+`uniform float viento; varying vec3 localPos;
 #ifdef COPA
 varying vec3 brote;
 #endif
 #ifdef RASANTE
 attribute float nivelLocal;
 varying float materialY;
 #endif
 `+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 localPos=(instanceMatrix*vec4(transformed,1.0)).xyz;
 #ifdef COPA
 brote=position;
 #endif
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
 if(this.defines?.COPA){
  shader.fragmentShader=dibujoCopa+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+hojas)
  return
 }
 shader.fragmentShader=declaraciones+`varying vec3 localPos;
 #ifdef RASANTE
 varying float materialY;
 #endif
 uniform sampler2D under,pino,trama,ruido; uniform float humedad,viento;
 float hash2(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float grain(vec2 p){vec2 b=floor(p),u=fract(p);u=u*u*(3.0-2.0*u);return textureLod(ruido,(b+u+.5)*(1./1024.),0.).r-.5;}
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 #ifdef RASANTE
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
  if(distance(vec2(247.45,243.52),punto.xz)<1.17&&punto.y>.109&&punto.y<.121){
    vec2 grid=punto.xz*4.86;vec2 q=floor(grid);float first=30.,second=30.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 b=q+vec2(float(i),float(j));
      float dist=length(b+vec2(hash2(b),hash2(b+32.))-grid);
      if(dist<first){second=first;first=dist;}else if(dist<second)second=dist;
    }
    lum*=mix(.53,1.,smoothstep(.017,.068,second-first));
    vec2 dif=punto.xz-vec2(247.325,243.814);
    float h=length(dif*vec2(.91,1.14))-.17*t3-.16*t2;
    float isla=1.-smoothstep(.296,.472+.317*humedad,h);
    lum*=mix(.58,1.,smoothstep(.19,.89,h));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.215,.149),isla*(.56+.31*humedad));
    diffuseColor.rgb+=isla*humedad*vec3(.05,.074,.091)*smoothstep(.71,.95,sin(h*37.-viento*8.15));
    lum*=mix(.78,1.,smoothstep(.0,.051,abs(punto.z-244.1-.08*(punto.x-246.5))));
  }
  vec3 mapa=texture2D(under,punto.xz/640.).rgb;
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
  if(punto.y>.026&&punto.y<.082){
   float arcen=smoothstep(.38,.93,orilla+.24*t2+.22*t3);
   float paso=1.-smoothstep(.068,.292,abs(orilla-.219+.071*t2));
   float tierra=1.-smoothstep(.012,.029,abs(punto.y-.047));
   float polvo=clamp((.59+.47*t1+.3*t2)*arcen,0.,.86);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.444,.315,.174)+dry*.116,polvo*tierra*.76);
   lum-=tierra*(.068*paso+.095*arcen-.027*(1.-orilla));
  }
  if(punto.y>.041&&punto.y<.082){
   float asphalt=1.-smoothstep(.013,.082,abs(diffuseColor.r-diffuseColor.b));
   float pebbles=grain(pos2*21.6+51.)+.4*grain(pos2*43.);
   lum+=mix(.155,.041,asphalt)*micro*pebbles+nearDetail*(dry*.083+.036*t2);
   lum-=asphalt*(.048*t2+.056*t3*nearDetail);
   diffuseColor.rgb+=asphalt*vec3(.012,.017,.024);
   float pasoTierra=1.-smoothstep(.064,.44,orilla);
   float polvo=clamp(mapa.b/max(.006,occlusion),0.,1.);
   float salpica=smoothstep(.15,.83,polvo+.19*t3+.28*t2+.39*pebbles);
   if(punto.y>.069&&punto.y<.073){
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.676,.52,.317),salpica*(.28+.61*pasoTierra));
   }
   #ifdef RASANTE
   // Rodadas irregulares en el tramo de tierra. Se funden antes de los cruces.
   float centro=378.84+.009*(punto.x-190.)-.036*max(0.,171.-punto.x);
   float paso=abs(punto.z-centro+.047*t1+.091*t2);
   float marcaSuelo=smoothstep(155.7,161.,punto.x)*(1.-smoothstep(201.,207.,punto.x));
   float surcos=1.-smoothstep(.043,.39,abs(paso-.783+.078*t3));
   float broza=smoothstep(1.11,1.64,paso)*(1.-smoothstep(1.67,1.915,paso));
   lum-=marcaSuelo*(.103*surcos*(.84+.44*dry+.31*t1)+.19*broza*(.89+.44*t2));
   #endif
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
  float zone=smoothstep(130.,159.,pos2.y)*(1.-smoothstep(335.,378.,pos2.y))*(1.-smoothstep(571.,596.,pos2.x));
  if(zone>0.&&nearDetail>0.){
   vec4 layer=texture2D(pino,pos2*.25);
   float mass=smoothstep(.04,.74,t1*.68+.27*t3+2.29*(1.-occlusion)-.034);
   float dose=punto.y<.01?.976:(punto.y<.084?.204:.035);
   if(punto.y>.025&&punto.y<.059){
    dose+=.64*smoothstep(.33,.9,orilla);
    mass=max(mass,.74*orilla+.23*t3);
   }
   dose*=mass*zone*nearDetail;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.292,.164,.071),dose*.54);
   diffuseColor.rgb=mix(diffuseColor.rgb,layer.rgb,min(1.,dose*layer.a*1.67));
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
   #ifdef SETO
   vec2 d=plano*vec2(17.,27.)+hoja.rg*.51;
   d.x+=.45*floor(d.y);
   float brillo=hash2(floor(d));
   d=fract(d)-.5;d.x+=d.y*(brillo-.5)*1.71;
   float luz=1.-smoothstep(.029,.213,d.x*d.x*2.7+d.y*d.y);
   diffuseColor.rgb+=vec3(.054,.064,.019)*luz*brillo*micro*smoothstep(.29,.782,hoja.g);
   #endif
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
 const airy=calado(textura,sol)
 const seleccionar=organizar(scene,mat,airy,renderer)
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
 viento.value=t;hora.value=tarde;luzLocal(tarde)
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
 torre?.update(t,dt,camera);mar?.update(t,dt,camera,tarde)
 return barreras(t,dt,pos)
 }
}
let shadeMap
function sombraContacto(){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=canvas.height=96
 let gradient=c.createRadialGradient(48,48,3,48,48,48)
 for(let [n,color] of [[0,'#2f1e20a9'],[.47,'#26112a77'],[1,'#28172c00']])gradient.addColorStop(n,color)
 c.fillStyle=gradient;c.fillRect(0,0,96,96)
 return new T.CanvasTexture(canvas)
}
export function contact(scene,size=.95){
 const sh=new T.Mesh(new T.PlaneGeometry(size*1.2,size),new T.MeshBasicMaterial({map:shadeMap??=sombraContacto(),depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1}))
 sh.rotation.x=-Math.PI*.5;scene.add(sh);return sh
}
