// La limonera que se le posa en la nariz. Vuela a tirones, como vuelan las de verdad:
// tres aleteos, un hueco, y otra vez arriba.
import * as T from 'three'
const {sin,cos,min,max,PI,atan2,hypot}=Math
const suave=v=>{v=max(0,min(1,v));return v*v*(3-2*v)},sube=(t,a,b)=>suave((t-a)/(b-a)),mez=(a,b,t)=>a+(b-a)*t
function ala(){
 // Dos lóbulos: el de arriba, en punta; el de abajo, redondo. El color va del cuerpo al borde.
 const P=[],C=[],I=[],amarillo=new T.Color(0xffd93b),claro=new T.Color(0xfff3a0),naranja=new T.Color(0xf58a2a),pardo=new T.Color(0x8a5a22),k=new T.Color()
 const lobulo=(borde,mancha)=>{const o=P.length/3,n=borde.length;P.push(0,0,0);C.push(...k.copy(amarillo).lerp(naranja,.45).toArray())
  for(const f of [.62,1])for(const [x,z] of borde){P.push(x*f,.004*sin(f*PI),z*f);k.copy(f<1?amarillo:claro);if(f===1)k.lerp(pardo,.55);if(f<1&&mancha)k.lerp(naranja,mancha);C.push(...k.toArray())}
  for(let i=0;i<n-1;i++){I.push(o,o+1+i,o+2+i,o+1+i,o+1+n+i,o+2+i,o+2+i,o+1+n+i,o+2+n+i)}}
 lobulo([[.004,.010],[.020,.036],[.040,.050],[.050,.047],[.047,.030],[.043,.013],[.034,0]],.55)
 lobulo([[.032,.002],[.037,-.012],[.032,-.028],[.021,-.035],[.010,-.030],[.004,-.010]],.12)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g
}
export function crearMariposa(padre){
 let raiz=null,alas=[],fase=0
 const p=new T.Vector3(),antes=new T.Vector3(),n=new T.Vector3()
 function hacer(){
  raiz=new T.Group();raiz.name='Mariposa';const g=ala(),m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  for(const s of [-1,1]){const a=new T.Group(),h=new T.Mesh(g,m);h.scale.x=s;a.add(h);raiz.add(a);alas.push(a)}
  const cuerpo=new T.Mesh(new T.CapsuleGeometry(.0036,.030,3,7),new T.MeshBasicMaterial({color:0x4a3a26}));cuerpo.rotation.x=PI/2;raiz.add(cuerpo)
  padre.add(raiz)
 }
 // u: de 0 a 1 en la ficha; nariz y ojos, en los ejes de los pies. Devuelve a dónde hay que mirar.
 const ruta=(t,s,v)=>{const a=1-sube(t,.1,2.62),g=t*2.7;return v.set(n.x+s*a*(1.15*cos(g*.8)+.25*sin(g*2.1)),n.y+.010+a*(.50+.34*sin(g*1.15+.6)),n.z+.012+a*(.62+.45*sin(g*.9)))}
 const huida=(t,s,v)=>{const q=max(0,t-5.42),a=q*q*.30+q*.22;return v.set(n.x-s*(a*.92+.10*sin(q*5.2)*min(1,q)),n.y+.010+q*.36+.085*sin(q*7.4)*min(1,q*1.5),n.z+.012+.22*sin(min(1.6,q*1.7))+.10*q)}
 function actualizar(dt,t,D,s,nariz,cabeza,mira){
  if(!raiz)hacer();if(!raiz.visible||t<.05){raiz.visible=true}
  n.copy(nariz);const posada=t>2.62&&t<5.42;if(posada)p.set(n.x,n.y+.010,n.z+.012);else if(t<=2.62)ruta(t,s,p);else huida(t,s,p)
  const vx=p.x-antes.x,vz=p.z-antes.z;antes.copy(p)
  // Posada abre y cierra las alas despacio; en el aire, a rachas.
  const racha=.5+.5*sin(t*4.1),rapidez=posada?1.6+5*Math.exp(-(t-2.62)*3):34*(.55+.45*racha);fase+=dt*rapidez
  const abre=posada?mez(.86,1.42,.5+.5*sin(fase)):mez(-.35,1.25,.5+.5*sin(fase))
  if(!posada)p.y+=.016*sin(fase)
  raiz.position.copy(p);raiz.rotation.set(posada?-.55:-.25,posada?PI+.25*sin(t*.8):hypot(vx,vz)>1e-5?mezcla(raiz.rotation.y,atan2(vx,vz),.12):raiz.rotation.y,0)
  alas[0].rotation.z=-abre;alas[1].rotation.z=abre
  raiz.scale.setScalar(1.6*sube(t,0,.35)*(1-sube(t,D-.45,D-.02)))
  const x=p.x-cabeza.x,y=p.y-cabeza.y,z=p.z-cabeza.z;mira.x=atan2(x,max(.05,z));mira.y=-atan2(y,hypot(x,z));mira.w=posada?0:sube(t,.15,.45)*(1-sube(t,7.0,7.8))
 }
 const mezcla=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k
 return {actualizar,quita(){if(raiz)raiz.visible=false},get raiz(){return raiz}}
}
