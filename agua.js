import * as T from 'three'
import {cielo} from './fuente.js'
import {reflejos} from './acabados.js'

// El agua que comparten la fuente y los lavabos: los hilos que caen, las gotas
// que saltan, los aros donde dan y el rastro mojado que dejan.
const {sin,cos,sqrt,min,max,PI,floor}=Math,tau=2*PI
export const lim=(x,a=0,b=1)=>min(b,max(a,x)),suave=x=>(x=lim(x))*x*(3-2*x),mezcla=(a,b,f)=>a+(b-a)*f
export const G=9.8,R0=.0108
// Tiempo que tarda en caer h metros si sale a v metros por segundo.
export const caida=(h,v)=>(sqrt(v*v+2*G*max(0,h))-v)/G

// Uniformes comunes a toda el agua de un sitio, y los propios de cada hilo: de
// dónde sale, con qué velocidad y qué tramo se ve.
export const corriente=()=>({tiempo:{value:0},pinosA:{value:0},nivelA:{value:0},golpeA:{value:new T.Vector3()}})
export const hebra=(comun,grueso,vel,roto)=>({...comun,salidaA:{value:new T.Vector3()},frenteA:{value:new T.Vector3()},rangoA:{value:new T.Vector2()},sujetaA:{value:new T.Vector2(1,1)},tosA:{value:0},hiloA:{value:new T.Vector3(grueso,vel,roto)}})

// Lo que refleja el agua dentro de un aseo: el paño de luz, la chapa oscura del
// tejado, el azulejo y el suelo. La franja oscura es la que dibuja los bordes.
export const sala=`
 vec3 salaF(vec3 r){
  vec3 claro=mix(vec3(1.02,1.045,1.03),vec3(1.12,.74,.46),tardeVidrio);
  vec3 c=mix(vec3(.42,.37,.26),claro*vec3(.80,.79,.74),smoothstep(-.62,-.05,r.y));
  c=mix(c,vec3(.19,.17,.12),smoothstep(.30,.46,r.y)*(1.-smoothstep(.64,.76,r.y)));
  return mix(c,claro*1.35,smoothstep(.72,.84,r.y));
 }
`
const nombres='uniform float tiempo,pinosA,tosA,nivelA;uniform vec3 salidaA,frenteA,golpeA,hiloA;uniform vec2 rangoA,sujetaA;varying vec3 vAguaP;\n'
// Transparente en el centro y clara en los bordes, como un hilo de vidrio. Sobre
// la loza blanca es al revés: el borde se oscurece y el centro deja ver el fondo.
// `tono` la apaga en los sitios con poca luz y `brillo` baja lo que refleja del techo.
export function agua(scene,clave,{vertice=s=>s,claro='',lado=T.FrontSide,uni,loza=false,extra='',tono=1,brillo=1}={}){
 const m=new T.MeshLambertMaterial({color:'#ffffff',transparent:true,depthWrite:false,side:lado})
 m.customProgramCacheKey=()=>'agua-'+(loza?'loza-':'fuente-')+clave
 m.onBeforeCompile=s=>{
  reflejos(s,scene);Object.assign(s.uniforms,uni)
  s.vertexShader=nombres+extra+vertice(s.vertexShader).replace('#include <project_vertex>','#include <project_vertex>\n vAguaP=position;')
  const corte=s.fragmentShader.indexOf('#define LAMBERT')
  s.fragmentShader=(s.fragmentShader.slice(0,corte)+cielo+sala+nombres+extra+s.fragmentShader.slice(corte))
   .replace('#include <opaque_fragment>',`
   {
    vec3 ojo=normalize(vViewPosition),n=normalize(normal);
    float hueco=0.,espuma=0.,fino=1.,cubre=0.;
    ${claro}
    float f=1.-abs(dot(ojo,n)),borde=smoothstep(.34,.92,f);
    vec3 r=inverseTransformDirection(reflect(-ojo,n),viewMatrix);
    vec3 tinte=mix(vec3(.47,.75,.86),vec3(.86,.56,.42),tardeVidrio);
    float sol=pow(max(0.,dot(n,normalize(ojo+vec3(.38,.72,.44)))),48.);
    vec3 blanco=mix(vec3(.93,.98,1.),vec3(1.,.83,.68),tardeVidrio);
    ${loza?`
    vec3 c=salaF(r)${brillo===1?'':`*${mezcla(.5,1,brillo).toFixed(2)}`};
    outgoingLight=mix(tinte*vec3(.80,.94,.97)*(.60+.42*c.g),c*vec3(.60,.76,.84),.22+.55*borde);
    outgoingLight=mix(outgoingLight,blanco*1.02,max(espuma,max(sol*.9,${(.62*brillo).toFixed(2)}*smoothstep(.86,1.1,c.g)*(1.-borde))));
    diffuseColor.a*=max(fino*clamp(.26+.60*borde+.75*sol+.8*espuma-hueco,0.,1.),espuma*cubre);`:`
    vec3 c=cieloF(r,pinosA*.5);
    outgoingLight=mix(tinte*(.62+.5*c.g),c*.95+mix(vec3(.22,.27,.29),vec3(.26,.17,.12),tardeVidrio),.24+.66*borde);
    outgoingLight=mix(outgoingLight,blanco,max(espuma,sol*.85));
    diffuseColor.a*=clamp(.30+.58*borde+.75*sol+.8*espuma-hueco,0.,1.);`}
    ${tono===1?'':`outgoingLight*=${tono.toFixed(2)};`}
   }
   #include <opaque_fragment>`)
 }
 return m
}
export function tubo(){
 const filas=34,radios=16,pos=[],ind=[]
 for(let i=0;i<=filas;i++)for(let j=0;j<=radios;j++)pos.push(j/radios*tau,i/filas,0)
 for(let i=0;i<filas;i++)for(let j=0;j<radios;j++){const k=i*(radios+1)+j;ind.push(k,k+1,k+radios+2,k,k+radios+2,k+radios+1)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(pos.length).fill(1),3));g.setIndex(ind)
 return g
}
// Cada anillo es agua que salió del caño hace `s` segundos: acelera, se
// adelgaza y tiembla más cuanto más ha caído.
export const verTubo=v=>v.replace('#include <beginnormal_vertex>',`
  float s=mix(rangoA.x,rangoA.y,position.y),sale=tiempo-s;
  float vy=hiloA.y+${G.toFixed(1)}*s;
  float largo=max(.0001,rangoA.y-rangoA.x);
  float punta=mix(sqrt(clamp((s-rangoA.x)/.016,0.,1.)),1.,sujetaA.x)*mix(sqrt(clamp((rangoA.y-s)/.020,0.,1.)),1.,sujetaA.y);
  float radio=${R0}*hiloA.x*sqrt(hiloA.y/vy)*punta;
  radio*=1.+(.05+.55*s)*sin(sale*83.+position.x*2.)+(.03+.35*s)*sin(sale*137.+1.7-position.x);
  radio*=1.-max(tosA*.86,hiloA.z*smoothstep(.02,.16,s))*smoothstep(-.1,.7,sin(sale*61.)*sin(sale*23.+.8));
  // Al tocar la palma o la rejilla se abre.
  radio*=1.+sujetaA.y*1.5*smoothstep(.022,.0,rangoA.y-s);
  vec3 lado=vec3(cos(position.x),0.,sin(position.x));
  vec3 objectNormal=normalize(lado+vec3(0.,.12*sin(sale*83.+position.x*2.),0.));`)
 .replace('#include <begin_vertex>',`
  vec3 transformed=salidaA+frenteA*s+vec3(0.,-hiloA.y*s-${(G/2).toFixed(2)}*s*s,0.)+lado*radio;
  transformed.x+=.0075*s*sin(sale*31.);transformed.z+=.0075*s*sin(sale*27.+2.);`)
// Vetas blancas que bajan con el agua.
export const vetas=`
    float corre=sin(vAguaP.x*3.+tiempo*9.+vAguaP.y*7.)*sin(tiempo*41.-vAguaP.y*24.+vAguaP.x);
    espuma=.34*smoothstep(.35,.95,corre)+.45*smoothstep(.93,1.,vAguaP.y)*sujetaA.y;`

export function disco(){
 const g=new T.RingGeometry(0,1,48,9);g.rotateX(-PI/2);return g
}
export const arriba=new T.Vector3(0,1,0)
// Azar con semilla: el agua salta igual en cada prueba.
export function dado(semilla){
 return (a=0,b=1)=>{semilla^=semilla<<13;semilla^=semilla>>>17;semilla^=semilla<<5;return a+(b-a)*(semilla>>>0)/4294967296}
}
// Reserva de gotas, aros y manchas. `mover` pregunta dónde está el fondo de cada
// gota y avisa cuando llega; `cuelgan` pinta las que aún no se han soltado.
export function crearGotas(raiz,{material,N=190,A=34,M=72,semilla=20051,filo=.66}){
 const bola=new T.IcosahedronGeometry(1,2),V=()=>new T.Vector3(),azar=dado(semilla)
 const gotas=new T.InstancedMesh(bola,material,N)
 gotas.frustumCulled=false;gotas.renderOrder=4;gotas.count=0;raiz.add(gotas)
 const aros=A&&new T.InstancedMesh(new T.RingGeometry(filo,1,30).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),A)
 if(aros){aros.frustumCulled=false;aros.renderOrder=2;raiz.add(aros)}
 const manchas=new T.InstancedMesh(new T.CircleGeometry(1,14).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false,blending:T.MultiplyBlending,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),M)
 manchas.frustumCulled=false;manchas.renderOrder=1;raiz.add(manchas)
 const nulo=new T.Matrix4().makeScale(0,0,0),tono=new T.Color()
 for(let i=0;i<A;i++){aros.setMatrixAt(i,nulo);aros.setColorAt(i,tono.setRGB(0,0,0))}
 for(let i=0;i<M;i++){manchas.setMatrixAt(i,nulo);manchas.setColorAt(i,tono.setRGB(1,1,1))}
 const vivas=Array.from({length:N},()=>({p:V(),v:V(),r:0,vida:0,o:null}))
 const ondas=Array.from({length:A},()=>({t:9,dura:1,r:0})),puntos=Array.from({length:M},()=>({t:99,dura:1}))
 let sig=0,sigAro=0,sigMancha=0
 const m4=new T.Matrix4(),q4=new T.Quaternion(),esc=V(),dir=V(),aux=V()
 function soltar(p,vx,vy,vz,r,o){
  const g=vivas[sig++%N];g.p.copy(p);g.v.set(vx,vy,vz);g.r=r;g.vida=1.6;g.o=o;return g
 }
 function aro(x,y,z,r,fuerza=1,dura=.42){
  const i=sigAro++%A;Object.assign(ondas[i],{x,y,z,r,fuerza,dura,t:0})
 }
 function mancha(x,y,z,r){
  const i=sigMancha++%M;Object.assign(puntos[i],{t:0,dura:azar(6,10)})
  manchas.setMatrixAt(i,m4.compose(aux.set(x,y,z),q4.setFromAxisAngle(arriba,azar(0,tau)),esc.set(r*azar(.8,1.3),1,r)))
  manchas.instanceMatrix.needsUpdate=true
 }
 // Reparte emisiones por segundo en cuadros de cualquier duración.
 let deuda={}
 function cuantas(id,ritmo,dt){const d=(deuda[id]||0)+ritmo*dt,n=floor(d);deuda[id]=d-n;return min(n,14)}
 function mover(dt,fondo,cae,cuelgan){
  let n=0
  for(const g of vivas){
   if(g.vida<=0)continue
   g.vida-=dt;g.v.y-=G*dt;g.p.addScaledVector(g.v,dt)
   const [y,donde]=fondo(g)
   if(g.vida<=0)continue
   if(g.p.y<y){g.vida=0;cae(g,y,donde);g.suena=0;continue}
   const rapidez=g.v.length(),estira=1+min(1.7,rapidez*.34),r=g.r*min(1,g.vida*9)
   gotas.setMatrixAt(n++,m4.compose(g.p,q4.setFromUnitVectors(arriba,dir.copy(g.v).multiplyScalar(1/max(rapidez,.001))),esc.set(r/sqrt(estira),r*estira,r/sqrt(estira))))
  }
  cuelgan?.((x,y,z,r,alto=1.32)=>{if(n<N)gotas.setMatrixAt(n++,m4.compose(aux.set(x,y,z),q4.identity(),esc.set(r,r*alto,r)))})
  gotas.count=n;gotas.visible=n>0;gotas.instanceMatrix.needsUpdate=true
  let hayAros=false,hayManchas=false
  ondas.forEach((a,i)=>{
   if(a.t>=a.dura)return
   a.t+=dt;const u=lim(a.t/a.dura),r=a.r*(.25+.75*sqrt(u)),k=a.fuerza*(1-u)**1.6*.5
   if(u>=1)aros.setMatrixAt(i,nulo);else{hayAros=true;aros.setMatrixAt(i,m4.makeScale(r,1,r).setPosition(a.x,a.y,a.z));aros.setColorAt(i,tono.setRGB(k*.8,k*.95,k))}
  })
  if(aros){aros.visible=hayAros;if(hayAros){aros.instanceMatrix.needsUpdate=true;aros.instanceColor.needsUpdate=true}}
  puntos.forEach((a,i)=>{
   if(a.t>=a.dura)return
   a.t+=dt;const u=lim(a.t/a.dura),k=(1-u*u)*.62;hayManchas=true
   manchas.setColorAt(i,tono.setRGB(1-.72*k,1-.66*k,1-.60*k));if(u>=1)manchas.setMatrixAt(i,nulo)
  })
  manchas.visible=hayManchas;if(hayManchas){manchas.instanceMatrix.needsUpdate=true;manchas.instanceColor.needsUpdate=true}
 }
 return {bola,material,azar,soltar,aro,mancha,cuantas,mover,saldar(){deuda={}},vivas}
}
