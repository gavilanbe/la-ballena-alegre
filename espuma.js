import * as T from 'three'
import {sala} from './agua.js'

// La espuma y las pompas de los lavabos y de la ducha.
// La espuma es mate y blanda: luz de arriba, sombra azulada y poros.
export function blanda(scene){
 const m=new T.MeshLambertMaterial({color:'#ffffff'})
 m.customProgramCacheKey=()=>'espuma-aseos'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{tardeVidrio:scene.userData.tardeJulio,granoVidrio:scene.userData.granoJulio})
  s.vertexShader='varying vec3 vPoro;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vPoro=position;')
  s.fragmentShader='varying vec3 vPoro;uniform float tardeVidrio;uniform sampler2D granoVidrio;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   {
    vec3 ojo=normalize(vViewPosition),n=normalize(normal),w=inverseTransformDirection(n,viewMatrix);
    float poro=texture2D(granoVidrio,vPoro.xy*.045+vPoro.zz*.031).r;
    float k=smoothstep(-.95,.80,w.y+.55*dot(n,ojo)-.20*(1.-vColor.r)+.22*(poro-.5));
    vec3 c=mix(vec3(.66,.77,.86),vec3(1.,1.,.985),k)*mix(vec3(1.),vec3(1.,.86,.75),tardeVidrio);
    c+=.10*pow(1.-abs(dot(ojo,n)),3.);
    outgoingLight=c*(.90+.10*vColor.r);
   }
   #include <opaque_fragment>`)
 }
 return m
}

// Película de jabón: casi nada en el centro, colores en el borde y dos ventanas.
export function pelicula(scene,comun){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{tiempo:comun.tiempo,tardeVidrio:scene.userData.tardeJulio,corteA:{value:new T.Vector4()},cortaA:{value:0},ondaA:{value:0}},
  vertexShader:`varying vec3 vP,vN,vTinte;varying float vH;uniform float tiempo,ondaA;
   void main(){
    vec3 p=position,q=position;
    p*=1.+ondaA*(.07*sin(q.y*3.1+tiempo*9.)+.05*sin(q.x*2.7-tiempo*7.3)+.05*sin(q.z*3.3+tiempo*8.1));
    p.y*=1.-.09*ondaA*sin(tiempo*11.);
    mat4 M=modelMatrix;
    #ifdef USE_INSTANCING
    M=M*instanceMatrix;
    #endif
    vTinte=vec3(1.);
    #ifdef USE_INSTANCING_COLOR
    vTinte=instanceColor;
    #endif
    vec4 w=M*vec4(p,1.);vP=w.xyz;vN=mat3(M)*normal;vH=q.y;gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:`varying vec3 vP,vN,vTinte;varying float vH;uniform float tiempo,tardeVidrio,cortaA;uniform vec4 corteA;
   ${sala}
   float ventana(vec2 p,vec2 c,vec2 m){
    p=(p-c)*mat2(.86,.50,-.50,.86);p.y+=.55*p.x*p.x;
    vec2 d=smoothstep(m,m*.72,abs(p));return d.x*d.y*(1.-.75*smoothstep(.035,.018,abs(p.x))*step(.10,m.x));
   }
   void main(){
    if(cortaA>.5&&dot(vP,corteA.xyz)<corteA.w)discard;
    vec3 ojo=normalize(cameraPosition-vP),n=normalize(vN);
    vec2 cara=(viewMatrix*vec4(n,0.)).xy;if(!gl_FrontFacing)n=-n;
    float nv=abs(dot(n,ojo)),f=pow(1.-nv,2.1);
    float remo=sin(vP.x*41.+tiempo*1.7+2.*sin(vP.y*33.-tiempo*1.1))+sin(vP.z*37.-tiempo*1.4+1.7*sin(vP.x*27.+tiempo));
    float grosor=1.15+.55*(.5-.5*vH)+.13*remo;
    vec3 irisa=.5+.5*cos(6.2832*(grosor*(.50+.50*nv)*vec3(1.,1.21,1.44)+vec3(.02,.36,.70)));
    irisa=mix(vec3(dot(irisa,vec3(.33))),irisa,.86)*mix(vec3(1.),vec3(1.,.84,.72),tardeVidrio);
    vec3 c=mix(irisa,salaF(reflect(-ojo,n)),.22+.20*f);
    float tine=1.-min(vTinte.r,min(vTinte.g,vTinte.b));c=mix(c,vTinte*(.62+.50*dot(c,vec3(.33))),.62*tine);
    float luz=gl_FrontFacing?ventana(cara,vec2(-.40,.46),vec2(.20,.25)):.55*ventana(cara,vec2(.44,-.44),vec2(.11,.14));
    c=mix(c,mix(vec3(1.),vec3(1.,.90,.80),tardeVidrio),luz);
    float a=.055+.16*tine+.70*f+.09*smoothstep(.5,1.6,remo);
    gl_FragColor=linearToOutputTexel(vec4(c,clamp(max(a,luz*.92),0.,1.)));
   }`})
}
