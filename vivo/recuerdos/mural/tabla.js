// La tabla que cuelga entre los dos pinos: cinco tablones con el dibujo, que se va pintando chapa a chapa.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {lienzos,HUECOS,ANCHO,ALTO,METRO,CUANTAS,TABLAS} from './dibujo.js'
import {chapasJuntas} from '../../../coleccion.js'
const {sin,cos,exp,PI,min,max,abs,atan2,hypot}=Math
export const W=ANCHO/METRO,H=ALTO/METRO,RADIO=.071,CENTRO=.80,SALE=.022
// Un punto del dibujo, en metros desde el centro de la tabla: a la derecha de quien la mira y hacia arriba.
export const enTabla=([x,y])=>[x/METRO-W/2,H/2-y/METRO]
export const hueco=i=>enTabla(HUECOS[i])
export function materialMural(scene,u){
 const mat=new T.MeshStandardMaterial({roughness:.86,color:'#fff',polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 mat.customProgramCacheKey=()=>'mural';mat.onBeforeCompile=s=>{scene.userData.filtroSol?.(s);Object.assign(s.uniforms,u)
  s.fragmentShader='uniform float avance,mojada,luzMural;uniform sampler2D pintada,orden;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec4 deQuien=texture2D(orden,vMapUv);float toca=floor(deQuien.r*255./9.+.5)+deQuien.g*.97;
   diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(pintada,vMapUv).rgb,smoothstep(0.,.05,avance-toca))*(1.-.26*mojada);`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*luzMural;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,mojada);')}
 return mat
}
// A: {x,z,y,g,troncos:[izquierda,derecha]}
export function crearTabla(K,M,A){
 const raiz=new T.Group(),tabla=new T.Group(),u={avance:{value:0},pintada:{value:null},orden:{value:null},mojada:{value:0},luzMural:{value:.2}}
 raiz.name='Mural de la ballena';raiz.position.set(A.x,A.y+CENTRO+H/2,A.z);raiz.rotation.y=A.g;tabla.position.y=0;raiz.add(tabla);K.capa.add(raiz)
 // Cinco tablones de verdad y, pegado a la cara de cada uno, su trozo de dibujo: por detrás son madera.
 const h=H/TABLAS,LARGO=[.02,-.03,.012,-.012,.026],TUERCE=[.002,-.003,.0015,-.002,.003],CORRE=[-.006,.012,.004,-.012,.006],SACA=[0,.003,-.002,.004,.001],L=[]
 for(let i=0;i<TABLAS;i++){const g=new T.PlaneGeometry(W+LARGO[i],h-.004);g.rotateZ(TUERCE[i]);g.translate(CORRE[i],-h*(i+.5),.0142+SACA[i]);const p=g.attributes.position,q=g.attributes.uv;for(let j=0;j<p.count;j++)q.setXY(j,min(.999,max(.001,p.getX(j)/W+.5)),min(.999,max(.001,1+p.getY(j)/H)));L.push(g)}
 tabla.add(M.prop('Tablones del mural',({sumar,caja})=>{for(let i=0;i<TABLAS;i++)sumar(new T.BoxGeometry(W+LARGO[i],h-.004,.026),['#c79b66','#bd915d','#c9a06c','#b98c59','#c4975f'][i],CORRE[i],-h*(i+.5),SACA[i],0,0,TUERCE[i]);for(let i=1;i<TABLAS;i++)caja('#a67d50',0,-h*i,-.016,W*.985,.030,.008)}))
 const mat=materialMural(K.scene,u),frente=new T.Mesh(mergeGeometries(L),mat);L.forEach(g=>g.dispose());frente.receiveShadow=true;frente.visible=false;tabla.add(frente)
 // Por detrás, dos listones; arriba, las cuerdas a los pinos.
 tabla.add(M.prop('Listones del mural',({caja})=>{for(const x of [-.96,.96])caja('#8f6b45',x,-H/2,-.028,.075,H*.97,.026)}))
 const v={},lado=(s,t)=>{M.fauna.eje(t,A.y*0+CENTRO+H/2+.30,v);const dx=v.x-A.x,dz=v.z-A.z;return [dx*cos(A.g)-dz*sin(A.g),v.y-raiz.position.y,dx*sin(A.g)+dz*cos(A.g),v.r]}
 raiz.add(M.prop('Cuerdas del mural '+A.x,({curva,sumar,bola})=>{const aro=(c,x,y,z,r,d,u=0,w=0)=>sumar(new T.TorusGeometry(r,d,7,30).rotateX(u),c,x,y,z,w);for(const s of [-1,1]){const [x,y,z,r]=lado(s,A.troncos[s<0?0:1]),c='#d8c49a';for(let i=0;i<3;i++)aro(i%2?'#c7b083':c,x,y+.027*i-.027,z,r*1.07+.012,.0135,PI/2,.06*(i-1)*s);bola(c,x-s*(r*1.07+.022),y+.01,z+.02,.03,.034,.03)
   const a=[x-s*(r*1.07+.014),y,z],b=[s*(W/2-.10),.03,.006];for(const d of [0,.05])curva(d?'#c7b083':c,.0105,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2-.035-d*.3,(a[2]+b[2])/2],[b[0]-s*d,b[1],b[2]]],10);for(const d of [0,.05])aro('#8d8f92',b[0]-s*d,b[1]-.018,.006,.018,.005);curva(c,.008,[[b[0],.03,.006],[b[0]+s*.012,-.07,.024],[b[0]+s*.02,-.14,.022]],6)}},M.lustre))
 const J=chapasJuntas(CUANTAS,i=>{const [x,y]=hueco(i);return [x,y-H/2]},RADIO);tabla.add(J.malla)
 // Prepararla lleva su rato: a trozos, uno por fotograma.
 let P=lienzos(K.tactil?1.7:2.2),angulo=0,vel=0,cuelga=0,baja=0,vb=0,ondas=[]
 const T_=(c,nada)=>{const t=new T.CanvasTexture(c);if(!nada){t.colorSpace=T.SRGBColorSpace;t.anisotropy=8}else{t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false}return t}
 const caps=[];let meta=0
 return {raiz,tabla,u,J,get lista(){return !P},
  prepara(){if(!P)return true;const r=P.next();if(!r.done)return false;P=null;mat.map=T_(r.value.liso);u.pintada.value=T_(r.value.color);u.orden.value=T_(r.value.orden,true);mat.needsUpdate=true;frente.visible=true;return true},
  // Las que ya están: una lista de chapas, en el orden en que se clavaron.
  pon(L){for(let i=0;i<CUANTAS;i++)if(L[i]){if(caps[i]!==L[i]){caps[i]=L[i];J.pon(i,L[i],{az:this.gira(i),z:SALE})}}else if(caps[i]){caps[i]=null;J.quita(i)}u.avance.value=meta=L.length},
  // Una más: entra de golpe, y su trozo se pinta detrás.
  clava(i,h){caps[i]=h;J.pon(i,h,{az:this.gira(i),z:SALE});meta=i+1},
  gira:i=>.5*sin(i*2.7),
  // Un golpe: tiembla toda.
  golpe(k=1){vel-=.34*k},
  // Alguien colgado del canto: cede un poco y se vence hacia fuera.
  peso(k){cuelga=k},
  // Un temblor que recorre las chapas, para que el sol pase por ellas.
  onda(i,k=1){ondas.push({i,t:0,k})},
  // Dónde está un punto de la tabla en el mundo (x, y desde el centro; fuera, hacia quien mira).
  punto(x,y,z=0,out=new T.Vector3()){return tabla.localToWorld(out.set(x,y-H/2,z))},
  tick(dt){u.luzMural.value=.32*(1-.6*K.dia)*(1-.9*K.oscuro);if(u.avance.value<meta)u.avance.value=min(meta,u.avance.value+dt*max(1.7,(meta-u.avance.value)*2.6))
   const w=11,a=-w*w*(angulo-.030*cuelga)-2*.13*w*vel;vel+=a*dt;angulo+=vel*dt;vb+=(-260*(baja+.018*cuelga)-13*vb)*dt;baja+=vb*dt;if(abs(vel)+abs(angulo)*9+abs(vb)+abs(baja)*9>.0006){tabla.rotation.x=angulo;tabla.position.y=baja;tabla.updateMatrixWorld(true)}
   for(let j=ondas.length-1;j>=0;j--){const o=ondas[j];o.t+=dt;const f=exp(-o.t*4.5)*sin(o.t*21)*o.k;if(caps[o.i])J.pon(o.i,caps[o.i],{ax:-.42*f,ay:.34*f,az:this.gira(o.i),z:SALE+.010*abs(f),x:1+.10*exp(-o.t*9)*o.k});if(o.t>1.1){if(caps[o.i])J.pon(o.i,caps[o.i],{az:this.gira(o.i),z:SALE});ondas.splice(j,1)}}},
  quita(){raiz.parent?.remove(raiz);J.suelta();frente.geometry.dispose();mat.map?.dispose();u.pintada.value?.dispose();u.orden.value?.dispose();mat.dispose()}}
}
