import {declaraciones} from './sombras.js'
import {poolOutline} from './model.js'

// Una muestra de luz compartida para todos los cristales. El reflejo se
// obtiene a partir del rayo de vista, sin cámaras ni cubemaps adicionales.
const vidrio=`
 uniform float tardeVidrio;
 uniform sampler2D granoVidrio;
 vec3 entorno(vec3 r){
   vec3 zenit=mix(vec3(.151,.554,.821),vec3(.48,.28,.46),tardeVidrio);
   vec3 bajo=mix(vec3(.894,.887,.651),vec3(1.,.461,.176),tardeVidrio);
   vec3 cielo=mix(bajo,zenit,smoothstep(.04,.79,r.y));
   float arbol=texture2D(granoVidrio,r.xz*1.6).r;
   float borde=.31*arbol+.084;
   float paso=smoothstep(borde-.031,borde+.027,r.y);
   vec3 tierra=mix(vec3(.231,.211,.13),vec3(.069,.145,.093),smoothstep(-.28,.001,r.y));
   return mix(tierra,cielo,paso)+.093*arbol;
 }
`
export function reflejos(s,scene){
 s.uniforms.granoVidrio=scene.userData.granoJulio
 s.uniforms.tardeVidrio=scene.userData.tardeJulio
 s.fragmentShader=vidrio+s.fragmentShader
}

export function escaparate(mat,scene){
 mat.onBeforeCompile=s=>{
  reflejos(s,scene)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 ojo=normalize(vViewPosition);
   vec3 r=inverseTransformDirection(reflect(-ojo,normal),viewMatrix);
   float luz=1.-abs(dot(ojo,normal));
   outgoingLight=mix(outgoingLight,entorno(r),.37+.53*luz);
   diffuseColor.a*=.64+1.49*luz;
   #include <opaque_fragment>`)
 }
}

// Las letras rojas son de chapa pintada. El calado gris queda en segundo
// plano. La parte de la celosía más próxima al suelo recibe menos cielo.
export function deposito(mat,scene){
 mat.onBeforeCompile=s=>{
  s.uniforms.trama=scene.userData.granoJulio
  s.vertexShader='varying vec3 torreLocal;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   torreLocal=position;`)
  s.fragmentShader='varying vec3 torreLocal;uniform sampler2D trama;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 p=torreLocal;
   float nivel=smoothstep(.21,6.38,p.y);
   float cal=smoothstep(.38,.76,diffuseColor.g);
   float tramaCal=texture2D(trama,p.xy*vec2(.121,.082)).r;
   diffuseColor.rgb*=mix(vec3(.72,.79,.92),vec3(1.026,1.016,1.),nivel);
   diffuseColor.rgb*=1.+cal*((tramaCal-.5)*.117+.103*nivel);
   if(p.y<.34)diffuseColor.rgb*=mix(.738,1.,smoothstep(.0,.32,p.y));
  `).replace('#include <opaque_fragment>',`
   float rojo=smoothstep(.29,.48,diffuseColor.r-diffuseColor.g)*smoothstep(8.,10.,torreLocal.y);
   float esmalte=pow(max(0.,dot(normal,normalize(normalize(vViewPosition)+vec3(.38,.72,.44)))),26.);
   outgoingLight+=rojo*(diffuseColor.rgb*.102+vec3(.21,.149,.061)*esmalte);
   #include <opaque_fragment>`)
 }
}

// La solera se abre donde está el agua: debajo hay un vaso de verdad.
export const huecos=`
 bool enVaso(vec2 p){
  vec2 a=mat2(.998,.062,-.062,.998)*(p-vec2(263.25,421.55)),b=mat2(.998,.062,-.062,.998)*(p-vec2(242.,420.5));
  if(abs(a.x)<12.5&&abs(a.y)<6.2||abs(b.x)<3.3&&abs(b.y)<3.375||distance(p,vec2(296.,421.6))<7.12||distance(p,vec2(309.,440.34))<2.155)return true;
  if(p.x<306.||p.y<416.||p.y>439.)return false;
  vec2 L[${poolOutline.length}];${poolOutline.map(([x,z],i)=>`L[${i}]=vec2(${x.toFixed(3)},${z.toFixed(3)});`).join('')}
  bool d=false;
  for(int i=0;i<${poolOutline.length};i++){vec2 u=L[i],v=L[i==${poolOutline.length-1}?0:i+1];if((u.y>p.y)!=(v.y>p.y)&&p.x<(v.x-u.x)*(p.y-u.y)/(v.y-u.y)+u.x)d=!d;}
  return d;
 }
`
export function solarium(mat,scene){
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,scene.userData.pasos,{trama:scene.userData.granoJulio})
  s.vertexShader='varying vec3 terraza;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   terraza=position;`)
  s.fragmentShader=declaraciones+huecos+'varying vec3 terraza; uniform sampler2D trama;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 xy=terraza.xz;
   vec2 uv=xy+vec2(.43,.71)*terraza.y;
   float cerca=1.-smoothstep(8.,36.,length(vViewPosition));
   vec4 tierra=texture2D(trama,uv*.226);
   vec4 caliza=texture2D(trama,uv*1.48);
   float grano=.084*(tierra.g-.5)+cerca*(.119*(caliza.r-.5)+.058*(caliza.a-.5));
   if(terraza.y<.165&&enVaso(xy))discard;
   // Solo lo que está tumbado es suelo: el pie del zócalo y el canto de las losas también andan por esa cota.
   if(terraza.y<.151&&abs(normalize(cross(dFdx(terraza),dFdy(terraza))).y)>.5){
    if(terraza.y<.119){
     // Césped regado: rodales de distinto verde, dos escalas cruzadas para que no se repitan, y poco tostado.
     vec4 rodal=texture2D(trama,mat2(.8,.6,-.6,.8)*xy*.061);
     vec4 mota=texture2D(trama,xy*4.7);
     float tupido=clamp(.46+1.15*(rodal.g-.5)+.55*(tierra.b-.5)+.42*(caliza.g-.5)+cerca*.85*(mota.r-.5),0.,1.);
     diffuseColor.rgb=mix(vec3(.082,.158,.030),vec3(.222,.338,.066),tupido);
     float seco=smoothstep(.62,.86,rodal.r+.34*(tierra.g-.5)+.2*(caliza.r-.5));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.345,.330,.115),seco*.38);
    }else{
     // Juntas de dilatación. Desaparecen al ocupar menos de un píxel.
     vec2 patio=mat2(.998,.062,-.062,.998)*(xy-vec2(286.6,420.26))/2.33;
     vec2 junta=abs(fract(patio+.5)-.5);
     float borde=1.-smoothstep(.001,.006+fwidth(patio.x),min(junta.x,junta.y));
     if(xy.x>280.)grano-=.114*borde*cerca;
     float orilla=min(abs(length(xy-vec2(296.,421.6))-7.2),abs(length(xy-vec2(242.,420.5))-3.31));
     vec2 caja=abs(xy-vec2(263.25,421.55))-vec2(12.5,6.2);
     orilla=min(orilla,length(max(vec2(0.),caja)));
     float agua=(1.-smoothstep(.32,1.12,orilla+.82*(tierra.r-.5)+.4*(caliza.r-.5)))*cerca;
     diffuseColor.rgb*=mix(vec3(1.),vec3(.698,.754,.791),agua);
     float roca=length((xy-vec2(293.67,431.71))*vec2(.73,1.05));
     grano-=.246*(1.-smoothstep(2.83,5.25,roca+.49*tierra.b));
    }
   }else if(terraza.y>.23){
    float piedra=smoothstep(.066,.139,diffuseColor.r-diffuseColor.b);
    grano*=1.+.895*piedra;
    grano-=piedra*.226*(1.-smoothstep(.13,1.02,terraza.y));
   }
   diffuseColor.rgb*=sombraPasos(terraza)*(1.+grano);
  `)
 }
}

