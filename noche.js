// La noche cerrada: luna en vez de sol, cielo con estrellas y un revelado que enfría
// y apaga lo que no da luz. De día vale 0 y no cambia ni un píxel.
import * as T from 'three'
const {min,max}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
// Los materiales con toneMapped=false (halos, rótulos, luciérnagas) siguen encendidos.
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 color){
 float n=1.-toneMappingExposure;if(n<=.0005)return color;
 return mix(color*mix(vec3(1.),vec3(.50,.58,.84),n),color,smoothstep(1.,1.9,max(color.r,max(color.g,color.b))));}`)
const c=h=>new T.Color(h),lado=new T.Vector3(6,3,4),luna=c('#a9bdff'),cenit=c('#5f7be0'),suelo=c('#4d4a86'),canto=c('#8fa6ff'),bruma=c('#33457f')
export function crearNoche(renderer,scene){
 const valor=scene.userData.noche={value:0};renderer.toneMapping=T.CustomToneMapping;renderer.toneMappingExposure=1
 // `luces` se llama cada vez que se ponen las del día o la tarde, justo después.
 // Una luz de ambiente alrededor de quien juega (farolillos, luciérnagas): color, fuerza y de dónde viene.
 const cerca=scene.userData.luzCerca={k:0,color:new T.Color('#ffd9a0'),de:new T.Vector3(0,1,.4)}
 const cercana=rim=>{const k=cerca.k;if(k>.002){rim.color.lerp(cerca.color,min(1,k*1.5));rim.intensity+=((cerca.f||2.1)-rim.intensity)*k;rim.position.lerpVectors(lado,cerca.de,min(1,k*1.5))}else rim.position.copy(lado)}
 return {valor,luces({sun,hemi,rim}){const n=valor.value;renderer.toneMappingExposure=1-n;if(!n)return cercana(rim)
  sun.color.lerp(luna,n);sun.intensity+=(1.28-sun.intensity)*n;hemi.color.lerp(cenit,n);hemi.groundColor.lerp(suelo,n);hemi.intensity+=(1.02-hemi.intensity)*n
  rim.color.lerp(canto,n);rim.intensity+=(.50-rim.intensity)*n;scene.fog.color.lerp(bruma,n);cercana(rim)}}
}
// Quien quiera noche la pide; solo cierra cuando ya ha caído la tarde.
export function crearReloj(){let quiere=0,n=0;return {pide(v){quiere=v?1:0},get valor(){return n},get pedida(){return quiere},avanzar(dt,dia){const m=quiere*suave((dia-.45)/.5);n+=(m-n)*(1-Math.exp(-1.5*dt));if(Math.abs(m-n)<.002)n=m;return n}}}
export const cieloDeNoche=`
 uniform float noche;
 vec3 nocturno(vec3 c){return mix(c,c*vec3(.14,.20,.42),noche);}
 vec3 cieloNoche(vec3 d,float y,float a){
  vec3 c=mix(vec3(.036,.062,.215),vec3(.0035,.0075,.044),pow(y,.52));
  c=mix(haze,c,1.-exp(-y*9.));
  c+=vec3(.085,.115,.24)*exp(-a*30.)+vec3(.20,.24,.34)*exp(-a*520.);
  return mix(c,vec3(1.,.965,.84),1.-smoothstep(.00105,.00122,a));
 }
 float azarE(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float estrellas(vec3 d,float k,float t){
  vec3 q=d*k,i=floor(q),f=fract(q)-.5;float h=azarE(i);if(h<.952)return 0.;
  vec3 o=(vec3(azarE(i+3.1),azarE(i+7.7),azarE(i+11.3))-.5)*.44;float g=azarE(i+19.9),r=length(cross(f-o,d));
  return smoothstep(.055+.075*g*g,.012,r)*(.35+.65*g)*(.78+.22*sin(t*(1.4+2.6*g)+g*40.));
 }
`
