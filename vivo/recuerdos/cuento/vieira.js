// La vieira de la orilla: clavada en la arena como un abanico, en un corro de piedrecitas. Se
// escucha con los ojos cerrados y se deja donde estaba. Quien juega la puede volver a oír cuando quiera.
import * as T from 'three'
import {sv,mz,tramo,pose,dos,crearCarga} from '../escenas.js'
import {bulto} from '../bulto.js'
const {sin,cos,PI,exp,min,max}=Math,E=.23,G=PI
let geo=null
// Una valva esmaltada por dentro y con costillas por fuera.
function valva(){
 if(geo)return geo;const p=[],tintes=[],color=new T.Color()
 const perfil=(j,k,signo)=>{const a=(j-22)*.0519,u=k/6,r=.537*u,cresta=.5-.5*cos(j*PI*.5),cola=.92+.085*cos(a*1.969)+.038*cresta;return [sin(a)*r*cola,cos(a)*r*cola-.201,signo*(.036+.113*sin(u*PI))*(1-.89*a*a*.56)*(.27+.77*u)+cresta*.046*u]}
 const cara=(t,a,b,c)=>{p.push(...a,...b,...c);color.setHex(t);for(let j=0;j<3;j++)tintes.push(color.r,color.g,color.b)}
 for(let j=0;j<44;j++){for(const s of [-1,1])for(let k=0;k<6;k++){const a=perfil(j,k,s),b=perfil(j+1,k,s),c=perfil(j+1,k+1,s),d=perfil(j,k+1,s),L=s===1?[0xc46b40,0xffa456,0xffd498,0xffefcb]:[0xf9dfbf,0xffefdd,0xfff6e5,0xf5c1a8],t=k===5?0xffe6c6:k===1?0xf9a05f:L[j%4];cara(t,a,b,c);cara(t,a,c,d)}
  const a=perfil(j,6,1),b=perfil(j+1,6,1),c=perfil(j+1,6,-1),d=perfil(j,6,-1);cara(0xd27553,a,b,c);cara(0xd27553,a,c,d)}
 for(const j of [0,44])for(let k=0;k<6;k++){const a=perfil(j,k,1),b=perfil(j,k,-1),c=perfil(j,k+1,-1),d=perfil(j,k+1,1);cara(0xe1825b,a,b,c);cara(0xffc48b,a,c,d)}
 geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(tintes,3));geo.computeVertexNormals();return geo}
export default {
 sello:32,
 monta(K,M,o){
  o.y=M.suelo(o.x,o.z);const m=new T.Mesh(valva(),new T.MeshStandardMaterial({roughness:.36,vertexColors:true,side:T.DoubleSide}));m.name='El rumor de las olas · vieira';m.castShadow=m.receiveShadow=true;m.scale.setScalar(E)
  const g=o.g=new T.Group();g.add(m);K.capa.add(g);o.planta=()=>{g.position.set(o.x,o.y+.052,o.z);g.rotation.set(-.20,G+.18,.07,'YXZ');g.updateMatrixWorld(true)};o.planta()
  o.monton=bulto(K,o.x,o.z,(u,a)=>.034*(1-u*u)**1.5*(1+.22*sin(a*3+1)+.12*sin(a*7)),{r:.20,N:28,A:7,tinte:u=>.93+.07*u});if(o.monton)K.capa.add(o.monton)
  // El corro: piedrecitas, algún cristal de los que deja el mar y tres conchas pequeñas.
  o.corro=M.prop('Corro de piedrecitas',({bola,caja})=>{const C=['#d9cdb8','#b9ad9c','#efe6d6','#a59a8f','#c9b196','#8f9aa0'];// La entrada, con dos piedras de las buenas.
   for(const s of [-1,1]){const a=PI+s*.21;bola(s>0?'#e9dfcd':'#9aa4a8',sin(a)*.51,.022,cos(a)*.51,.046,.036,.040,s)}
   for(let i=0;i<25;i++){const a=PI+.36+(i+.32*sin(i*12.9))/24.6*(2*PI-.74),r=.50+.030*sin(i*4.7),e=.018+.016*((i*.618)%1),x=sin(a)*r,z=cos(a)*r,h=0;if(i%9===4)bola(['#6fb7a4','#7fa9c9','#e3efe6'][i/9|0],x,h+.010,z,.024,.011,.017,a);else if(i%9===8)bola('#f6d9c4',x,h+.011,z,.030,.013,.024,a);else bola(C[i%6],x,h+e*.35,z,e*1.25,e*.75,e,a*2)}},M.lustre);o.corro.position.set(o.x,o.y,o.z);K.capa.add(o.corro)},
 quita(M,o){M.quitar(o.g);M.quitar(o.corro);o.monton?.quita()},
 escena(K,M,o,{ya}){
  const g=o.g,carga=crearCarga(K,M,g);let S=null,mar=null
  const arena=(n,f=.4,v=g.position)=>M.motas({x:v.x,y:v.y-.02,z:v.z},{n,color:['#e3cd98','#d3ba85','#efdcae'],vel:f,sube:.1,cae:4.4,roza:.5,dur:.7,tam:.011,crece:1,suave:.1,ancho:.07,alfa:1})
  return {empieza(s){S=s},x:o.x,z:o.z+.42,bx:o.x,bz:o.z+.42,g:G,estorba:{x:o.x,z:o.z,r:.56},despeja:1.7,
   llegando:()=>({nuca:.24,cara:{ceja:.5,contenta:.5}}),
   pasos:[
    // La saca con las dos manos, por debajo.
    {dur:1.45,v:13,salta:.9,toma:()=>({ojo:S.L(...(S.alta?[-.80,.95,2.35]:[-.95,.80,1.85])),mira:S.L(0,.62,.16),fov:S.alta?52:48,k:3.6}),
     hace(t,dt,s){const b=sv(t/.36),u=sv((t-.60)/.62);if(t>.42&&s.una('arena')){M.sonar('palada',{fuerza:.55,tono:1.3});arena(14,.5)}if(t>.64&&s.una('sale'))M.sonar('arenita');if(u>.2&&u<.9&&(s.va=(s.va||0)-dt)<0){s.va=.05;arena(2,.12)}
      return {agacha:mz(.98*b,.04,u),inclina:mz(.80*b,.02,u),nuca:mz(0,.16,u),vista:M.vista(...g.position.toArray()),cara:{contenta:.8+.5*u,ceja:.6},mano:dos(mz(.115,.085,u),mz(mz(.7,.115,b),.985,u),mz(mz(.25,.42,b),.285,u),mz(-.95,-1.30,u),0,mz(0,.12,u),'cuenco',.92,-.1)}},
     sigue(t,dt){if(t<.58){o.planta();return}carga.lleva({x:0,y:.055,z:.075,rx:-.55,ry:0,k:12},dt)}},
    // Un soplido para quitarle la arena.
    {dur:.95,v:13,salta:.5,hace(t,dt,s){const f=tramo(t,.22,.32,.55,.68);if(t>.26&&s.una('sopla')){M.sonar('soplido',{tono:2.1,fuerza:1.2});for(let i=0;i<3;i++)M.luego(i*.09,()=>arena(8,.75))}return {inclina:.06+.05*f,nuca:.12,cara:{hincha:1.9*f,pasma:.6*f,bosteza:.15*f,contenta:1*(1-f),ceja:.4},vista:M.vista(...g.position.toArray()),mano:dos(.085,.995,.285,-1.30,0,.12,'cuenco',.92,-.1)}},
     sigue(t,dt){carga.lleva({x:0,y:.055,z:.075,rx:-.55,k:14},dt)}},
    // Y a escuchar. El camping se queda lejos.
    {dur:4.6,v:7,salta:1.5,toma:t=>({ojo:S.L(...(S.alta?[-.62-.10*t/4.6,1.24,1.95-.35*sv(t/4.6)]:[-.92+.10*t/4.6,1.24,1.30-.30*sv(t/4.6)])),mira:S.L(-.05,1.24,.02),fov:S.alta?40:38,k:2.2}),entra(){mar=M.suena('caracola',{vol:0,agudos:900,tono:.8,aparta:5.4});M.luego(1.5,()=>{if(S.oye)M.suena('olita',{agudos:1500,tono:.86}).pon(.8)});M.luego(2.9,()=>{if(S.oye)M.suena('caracola',{agudos:1400,tono:.74,vol:.9})})},
     hace(t,dt,s){const k=sv(t/.55),q=sv((t-.55)/.5),r=sin(t*1.45);s.oye=t<4.3;mar?.pon(k,900+900*q,.2);if(t>1.6)s.mio=true;const fin=sv((t-4.05)/.35);return {ladea:-.17*k*(1-.5*fin)+.02*r*q,giro:.05*r*q,nuca:-.05*q+.02*r,cadera:.03*r*q,cara:{cierra:q*(1-fin),contenta:.9*k+.5*fin,arquea:.5*q,ceja:.45*q},mano:z=>z<0?pose(mz(-.085,-.262,k),mz(.995,1.225,k),mz(.285,.075,k),mz(-1.30,-2.75,k),0,mz(-.12,.20,k),'cuenco',.98,.25*k):pose(mz(.085,.16,k),mz(.995,.80,k),mz(.285,.10,k),mz(-1.30,-.4,k),0,mz(.12,-.2,k),'reposo',.9,0)}},
     sigue(t,dt){const k=sv(t/.55);carga.lleva({de:0,x:mz(.085,-.012,k),y:mz(.055,.085,k),z:mz(.075,.012,k),rx:mz(-.55,0,k),ry:-PI/2*k,rz:-.12*k,k:13},dt)}},
    // Se queda aquí, donde la oiga cualquiera.
    {dur:1.5,v:12,salta:.6,toma:()=>({ojo:S.L(...(S.alta?[-.80,.95,2.35]:[-.95,.80,1.85])),mira:S.L(0,.62,.16),fov:S.alta?52:48,k:3}),
     hace(t,dt,s){const u=sv(t/.50),v=sv((t-.95)/.42);if(t>.60&&s.una('clava')){M.sonar('palada',{fuerza:.5,tono:1.1});arena(10,.4,{x:o.x,y:o.y+.05,z:o.z})}return {agacha:mz(0,.98,u)*(1-v),inclina:mz(0,.80,u)*(1-v),vista:v<.5?M.vista(o.x,o.y+.08,o.z):null,cara:{contenta:1.2,ceja:.3},mano:v<.6?dos(mz(.09,.115,u),mz(1.0,.115,u),mz(.285,.42,u),mz(-1.3,-.95,u),0,0,'cuenco',.92,-.1):null}},
     sigue(t,dt){if(t>.58){const f=1-exp(-18*dt),p=g.position.clone(),q=g.quaternion.clone();o.planta();g.position.lerpVectors(p,g.position.clone(),f);const r=g.quaternion.clone();g.quaternion.copy(q).slerp(r,f)}else carga.lleva({x:0,y:.055,z:.075,rx:-.45,k:14},dt)}}],
   fin(s){s.oye=false;mar?.corta();o.planta()}}}
}
