// La gente de lejos: una silueta por sitio, para que la playa y las calles no parezcan vacías a sesenta metros.
// Todas las que comparten postura van en una sola malla, y cada cual lleva los colores de su ficha.
// Cuando te acercas, gentio.js pone a la persona de verdad en el mismo sitio y la silueta se quita.
import * as T from 'three'
import {recortarInstancias} from '../../recorte.js'
import {figurante} from './figurantes.js'
const {PI,max}=Math
// Articulaciones en centímetros, sacadas de las posturas de verdad: cuello, cabeza, cara y, por cada lado
// (derecha e izquierda), hombro, codo, mano, cadera, rodilla, tobillo y punta del pie.
const P={
 tumbado:[[0,24,-44],[0,34,-70],[-1,52,-62],[-19,23,-39],[-17,18,-57],[-9,18,-78],[-9,13,0],[-10,10,26],[-11,5,48],[-12,7,60],[18,22,-39],[20,18,-58],[9,18,-78],[9,13,0],[12,31,19],[9,12,30],[10,3,38]],
 siesta:[[0,24,-44],[0,32,-71],[-1,52,-64],[-19,24,-36],[-13,29,-16],[1,31,-12],[-9,13,0],[-10,10,26],[-11,5,48],[-12,6,60],[19,23,-37],[13,27,-16],[0,29,-9],[9,13,0],[11,9,25],[11,5,47],[13,6,60]],
 boca:[[0,34,-40],[0,48,-64],[0,31,-75],[18,30,-35],[19,15,-50],[14,7,-63],[9,12,0],[11,11,26],[10,32,30],[9,45,33],[-19,30,-35],[-18,16,-50],[-14,7,-63],[-9,12,0],[-10,11,26],[-9,31,35],[-9,41,42]],
 arena:[[0,56,8],[0,84,12],[-2,83,32],[-19,49,9],[-11,37,25],[-1,22,37],[-9,11,0],[-10,26,22],[-8,12,40],[-9,3,47],[19,49,8],[12,37,24],[1,22,37],[9,11,0],[10,26,22],[8,12,40],[9,3,47]],
 atras:[[-1,52,-19],[-1,79,-28],[-3,82,-7],[-20,45,-16],[-23,24,-20],[-26,4,-24],[-9,11,0],[-11,11,26],[-11,8,48],[-14,9,60],[18,45,-17],[23,24,-21],[26,4,-24],[9,11,0],[11,30,18],[9,12,32],[9,3,39]],
 rodillas:[[0,61,25],[0,84,41],[-1,75,59],[-19,55,21],[-27,35,24],[-19,14,42],[-9,25,-2],[-16,2,1],[-11,6,-20],[-10,1,-26],[19,55,21],[27,36,24],[19,14,42],[9,25,-2],[16,2,1],[11,6,-20],[10,1,-26]],
 silla:[[0,93,-9],[0,121,-9],[-1,121,11],[-19,86,-9],[-24,64,0],[-12,61,24],[-9,49,-4],[-11,47,30],[-10,12,32],[-10,3,45],[19,86,-9],[24,64,0],[12,61,24],[9,49,-4],[11,47,30],[10,12,32],[10,3,45]],
 pie:[[-3,103,-1],[-5,132,-1],[-6,132,20],[-22,95,-1],[-25,73,-1],[-23,52,6],[-10,59,1],[-8,34,3],[-6,12,-1],[-6,3,7],[16,97,0],[21,76,4],[20,55,11],[9,57,-1],[14,36,10],[14,14,5],[15,3,9]],
 manos:[[-3,103,-1],[-5,132,-1],[-6,132,20],[-22,97,-1],[-37,111,-3],[-36,135,6],[-10,59,1],[-8,34,3],[-6,12,-1],[-6,3,7],[16,100,0],[29,116,0],[34,139,8],[9,57,-1],[14,36,10],[14,14,5],[15,3,9]]
}
P.hamaca=P.siesta.map(([x,y,z])=>[x,y+30+Math.max(0,-z-20)*.28+Math.max(0,z)*.12,z+18])
// En la tumbona, la siesta con la espalda levantada; en el bordillo, la silla sin silla.
P.tumbona=P.siesta.map(([x,y,z])=>z<-3?[x,(y-13)*.73-z*.68+48,z*.73+(y-13)*.68-26]:[x,y+35,z-26])
P.bordillo=P.silla.map(([x,y,z])=>[x,y-39,z-8])
// En el jacuzzi, hundida y echada hacia atrás: asoman la cabeza y los hombros.
P.burbujas=P.silla.map(([x,y,z],i)=>i<6||i>9&&i<13?[x*(i>3?1.5:1),(y-49)*.92+12,z-4-(y-49)*.36]:[x,y-37,z-4])
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
function silueta(nombre){
 const J=P[nombre].map(p=>new T.Vector3(...p).multiplyScalar(.01)),pos=[],nor=[],zona=[],m=new T.Matrix4(),q=new T.Quaternion(),arriba=new T.Vector3(0,1,0)
 const mete=(g,z,M)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(M);const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));zona.push(typeof z==='function'?z(p.getX(i),p.getY(i),p.getZ(i)):z)}}
 const tubo=(p,r,r0,r1,z,n=5)=>{a.subVectors(r,p);const l=max(.01,a.length());q.setFromUnitVectors(arriba,a.normalize());m.compose(b.addVectors(p,r).multiplyScalar(.5),q,c.set(1,1,1));mete(new T.CylinderGeometry(r1,r0,l*1.06,n,1,true),z,m)}
 const bola=(p,r,z,e=[1,1,1],d=1)=>{m.compose(p,q.identity(),c.set(...e));mete(new T.IcosahedronGeometry(r,d),z,m)}
 const [cuello,cabeza,cara]=J,med=(u,v,t)=>new T.Vector3().lerpVectors(u,v,t)
 for(const k of [3,10]){tubo(J[k],J[k+1],.052,.042,0);tubo(J[k+1],J[k+2],.042,.034,0);bola(J[k+2],.045,0,[1,1,1],0)
  const muslo=med(J[k+3],J[k+4],.55);tubo(J[k+3],muslo,.098,.080,3,6);tubo(muslo,J[k+4],.076,.060,0);tubo(J[k+4],J[k+5],.060,.042,0);tubo(J[k+5],J[k+6],.046,.034,0)}
 const cadera=med(J[6],J[13],.5),pecho=med(J[3],J[10],.5);bola(cadera,.150,3,[1,.86,.86]);tubo(cadera,pecho,.146,.168,2,8);bola(pecho,.166,2,[1.08,.80,.80]);tubo(pecho,cuello,.07,.055,0)
 const frente=new T.Vector3().subVectors(cara,cabeza).normalize();bola(cabeza,.205,0,[.98,1.04,.98]);bola(cabeza.clone().addScaledVector(frente,-.050).add(new T.Vector3(0,nombre==='tumbado'||nombre==='siesta'||nombre==='hamaca'?0:.040,0)),.214,1,[1.03,1.02,1.03])
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('zona',new T.Float32BufferAttribute(zona,1));return g}
// Un material para muchas cosas iguales con cuatro colores cada una: `zona` dice cuál toca en cada vértice.
export function materialZonas(){
 const mat=new T.MeshLambertMaterial();mat.customProgramCacheKey=()=>'lejanos';mat.onBeforeCompile=s=>{
  s.vertexShader='attribute float zona;attribute vec3 cPiel,cPelo,cRopa,cBajo;varying vec3 vTinte;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTinte=zona<.5?cPiel:zona<1.5?cPelo:zona<2.5?cRopa:cBajo;')
  s.fragmentShader='varying vec3 vTinte;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vTinte;')}
 return mat}
export function crearLejanos(K,plazas,oficios){
 const mat=materialZonas()
 const por={},mallas=[],nada=new T.Matrix4().makeScale(0,0,0),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Vector3(),p=new T.Vector3(),Y=new T.Vector3(0,1,0),col=new T.Color()
 for(const s of plazas){const k=s.silueta||oficios[s.oficio]?.silueta||'pie';(por[k]=por[k]||[]).push(s)}
 for(const k in por){
  const L=por[k],M=new T.InstancedMesh(silueta(k),mat,L.length);M.name='Siluetas · '+k;M.frustumCulled=false;M.castShadow=false;M.receiveShadow=true
  const A={};for(const n of ['cPiel','cPelo','cRopa','cBajo'])M.geometry.setAttribute(n,A[n]=new T.InstancedBufferAttribute(new Float32Array(L.length*3),3))
  L.forEach((s,i)=>{const f=figurante(s.id,s.sem,s.lugar==='playa'?'playa':'calle'),ropa=f.arriba?.colores?.[0]??f.piel,pon=(n,h)=>{col.set(h);A[n].setXYZ(i,col.r,col.g,col.b)};pon('cPiel',f.piel);pon('cPelo',f.pelo.color);pon('cRopa',ropa);pon('cBajo',f.abajo?.colores?.[0]??ropa)
   const z=f.alto/1.58;s.lejana={M,i,z,ve:false};M.setMatrixAt(i,nada)})
  const colocar=recortarInstancias(K.scene,M,{movil:true,atributos:Object.values(A)})
  for(const s of L)s.lejana.colocar=colocar
  K.scene.add(M);mallas.push(M)}
 // La enseña o la guarda. `y` es el suelo que pisa.
 function pon(s,ve,y){const l=s.lejana;if(!l||l.ve===ve)return;l.ve=ve;if(ve){m.compose(p.set(s.x,y,s.z),q.setFromAxisAngle(Y,s.a),e.setScalar(l.z));l.colocar(l.i,m)}else l.colocar(l.i,null)}
 return {pon,mallas,quita(){for(const M of mallas)K.scene.remove(M)},ve(si){for(const M of mallas)M.visible=si}}
}
