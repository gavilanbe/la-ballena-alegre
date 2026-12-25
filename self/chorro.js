// Lo que cae del grifo y del cazo: un hilo liso que nace gordo, se afina al coger velocidad y deja pasar la luz por el
// medio. Donde llega se ensancha y salta en gotas; al cerrar se corta en cuentas, y siempre queda una última.
// El de la casa (tacto.js) sirve de lejos; con la cara pegada al vaso parecía una cuerda.
import * as T from 'three'
import {deshace} from '../luz-personas.js'
const {min,max,sin,cos,exp,random,hypot}=Math,G=9.8,NACE=.40,GOTAS=20
export function crearCano(){
 const v=x=>({value:x}),u={uDe:v(new T.Vector3()),uA:v(new T.Vector3(0,-1,0)),uCabeza:v(0),uCola:v(0),uT:v(0),uGrueso:v(.004),uLlega:v(0),uCorta:v(0),uCrema:v(new T.Color('#fff'))}
 const m=new T.MeshStandardMaterial({color:'#d8472a',roughness:.12,transparent:true,opacity:.9});m.customProgramCacheKey=()=>'self-chorro'
 m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u)
  s.vertexShader='uniform vec3 uDe,uA;uniform float uCabeza,uCola,uT,uGrueso,uLlega,uCorta;varying float vCae,vPie,vSeno;\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>',`float fC=mix(uCola,uCabeza,position.y),altoC=max(.02,uDe.y-uA.y),hC=fC*altoC;
    vec3 objectNormal=normalize(vec3(position.x,.17*cos(hC*300.-uT*58.)+.10*cos(hC*121.-uT*33.),position.z)+vec3(0.,1e-4,0.));`)
   // Lo que cae más deprisa pasa más fino. Las ondas bajan con el agua y apenas la mueven; al cortarse, se hacen cuentas.
   .replace('#include <begin_vertex>',`float pieC=uLlega*smoothstep(.012,0.,altoC-hC),r=uGrueso*pow(1.+27.*hC,-.25)*(1.+(.018+.030*fC)*sin(hC*300.-uT*58.)+.022*sin(hC*121.-uT*33.));
    r*=mix(1.,max(.04,.62+.78*sin(hC*235.-uT*14.)),uCorta);float punta=(1.-uLlega)*max(0.,position.y*10.-9.),rabo=step(.0005,uCola)*max(0.,1.-position.y*10.);
    r*=sqrt(max(0.,1.-punta*punta))*sqrt(max(0.,1.-rabo*rabo))*(1.+1.7*pieC*pieC);float ladoC=1.-(1.-fC)*(1.-fC);
    vec3 transformed=vec3(mix(uDe.x,uA.x,ladoC)+.0009*fC*sin(uT*6.3+fC*3.),mix(uDe.y,uA.y,fC),mix(uDe.z,uA.z,ladoC)+.0007*fC*sin(uT*5.1+fC*4.+1.))+vec3(position.x,0.,position.z)*r;vCae=hC;vPie=pieC;vSeno=normalize(normalMatrix*vec3(position.x,0.,position.z)).x;`)
  // Un cilindro de líquido hace de lente: los cantos, hondos; la luz se junta en el lado contrario al que entra, y por el
  // que entra le corre el brillo de la ventana. `vSeno`: de -1, su canto izquierdo, a 1, el derecho.
  s.fragmentShader='uniform vec3 uCrema;uniform float uT;varying float vCae,vPie,vSeno;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    {float canto=smoothstep(.55,1.,abs(vSeno)),foco=exp(-pow((vSeno-.34)/.34,2.));vec3 c=diffuseColor.rgb;c=mix(c*(.85+1.35*foco)+.10*foco*vec3(1.,.55,.2)*c.r,c*.42,canto);diffuseColor.rgb=mix(c,uCrema,.7*vPie);diffuseColor.a*=mix(.86,1.,max(canto,.6*foco));}`)
   .replace('#include <opaque_fragment>',`{float baila=.05*sin(vCae*170.-uT*34.),raya=exp(-pow((vSeno+.46+baila)/.17,2.))*(.80+.20*sin(vCae*95.-uT*21.)),otra=exp(-pow((vSeno-.80+baila)/.07,2.));outgoingLight+=vec3(1.,.98,.94)*(.95*raya+.35*otra)*(1.-.85*vPie);}
    #include <opaque_fragment>`)}
 const grupo=new T.Group(),hilo=new T.Mesh(new T.CylinderGeometry(1,1,1,12,40,true).translate(0,.5,0),m);grupo.name='Lo que cae';hilo.name='Chorro';hilo.frustumCulled=false;hilo.visible=false
 // Las gotas: las que saltan del hoyo y la última, que se queda colgando del grifo y cae sola.
 const mg=new T.MeshStandardMaterial({color:'#d8472a',roughness:.10,transparent:true,opacity:.92});mg.onBeforeCompile=deshace;mg.customProgramCacheKey=()=>'self-gotas'
 const gotas=new T.InstancedMesh(new T.SphereGeometry(1,8,6),mg,GOTAS),L=Array.from({length:GOTAS},()=>({p:new T.Vector3(),v:new T.Vector3(),r:0,viva:false,ultima:false})),m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Vector3(),nada=new T.Matrix4().makeScale(0,0,0);gotas.name='Gotas del chorro';gotas.frustumCulled=false;gotas.visible=false;grupo.add(hilo,gotas)
 let a=0,b=0,va=0,vb=0,debe=0,dentro=.027,cuelga=-1,quedan=0
 const salta=(p,n,k)=>{for(const o of L){if(!n)break;if(o.viva)continue;n--;const g=random()*6.283,l=(.05+.17*random())*k;o.viva=true;o.ultima=false;o.r=.0011+.0015*random();o.p.set(p.x+cos(g)*.004,p.y+.002,p.z+sin(g)*.004);o.v.set(cos(g)*l,(.30+.48*random())*k,sin(g)*l)}}
 const c={grupo,malla:hilo,uniforms:u,cayo:false,
  // Qué cae: su color, el de la espuma que levanta, lo gordo que sale y hasta dónde pueden saltar las gotas.
  echa({color,crema=color,grueso=.004,opaco=.9,hueco=.027}){m.color.set(color);m.opacity=opaco;mg.color.set(color).lerp(u.uCrema.value.set(crema),.15);u.uGrueso.value=grueso;dentro=hueco},
  // Devuelve si ya está llegando abajo.
  avanza(dt,abierto,de,hasta){if(de)u.uDe.value.copy(de);if(hasta)u.uA.value.copy(hasta);const D=u.uDe.value,A=u.uA.value,alto=max(.02,D.y-A.y);u.uT.value+=dt
   if(abierto){if(b>0||a<=0){a=b=0;va=NACE;u.uT.value=random();u.uLlega.value=u.uCorta.value=0}va+=G*dt;a=min(1,a+va*dt/alto);cuelga=-1}
   else if(a>0){if(!b){vb=NACE;cuelga=.10}vb+=G*dt;va+=G*dt;b+=vb*dt/alto;a=min(1,a+va*dt/alto);u.uCorta.value=min(1,u.uCorta.value+dt*9);if(b>=a)a=b=0}
   const llega=a>=1;u.uLlega.value+=((llega?1:0)-u.uLlega.value)*(1-exp(-45*dt));u.uCabeza.value=a;u.uCola.value=b;hilo.visible=a>.001
   if(llega&&(debe+=dt*30)>1){debe=0;salta(A,1+(random()*2|0),1)}
   return llega},
  // Cada cuadro, haya chorro o no: las gotas acaban de caer aunque el grifo esté cerrado.
  sigue(dt){c.cayo=false;if(cuelga>0&&(cuelga-=dt)<=0){const o=L.find(o=>!o.viva);if(o){o.viva=o.ultima=true;o.r=.0030*min(1.5,u.uGrueso.value/.0042);o.p.copy(u.uDe.value);o.v.set(0,-.1,0)}}
   const A=u.uA.value;let n=0;for(const [i,o] of L.entries()){if(!o.viva){if(gotas.visible)gotas.setMatrixAt(i,nada);continue}o.v.y-=G*dt;o.p.addScaledVector(o.v,dt)
    const dx=o.p.x-A.x,dz=o.p.z-A.z,d=hypot(dx,dz);if(d>dentro){o.p.x=A.x+dx/d*dentro;o.p.z=A.z+dz/d*dentro;o.v.x*=-.3;o.v.z*=-.3}
    if(o.v.y<0&&o.p.y<A.y+.001){o.viva=false;gotas.setMatrixAt(i,nada);if(o.ultima){c.cayo=true;salta(A,5,.8)}continue}
    n++;const s=1+min(1.1,Math.abs(o.v.y)*.35);gotas.setMatrixAt(i,m4.compose(o.p,q4.identity(),e3.set(o.r/Math.sqrt(s),o.r*s,o.r/Math.sqrt(s))))}
   if(n||quedan){gotas.visible=n>0;gotas.instanceMatrix.needsUpdate=true}quedan=n},
  seca(){a=b=0;cuelga=-1;debe=0;hilo.visible=gotas.visible=false;quedan=0;u.uCabeza.value=u.uCola.value=0;for(const o of L)o.viva=false}}
 return c
}
