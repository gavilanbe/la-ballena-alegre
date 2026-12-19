import * as T from 'three'
import {recortador} from './ambiente.js'

// Las caras conservan índices, vértices y normales originales, también en las
// uniones de la rampa. Solo cambia el orden de los triángulos del pase de juego.
export function dividirRasante(mesh){
 const g=mesh.geometry,p=g.attributes.position.array,ix=g.index.array
 const bloques=new Map(),v=new T.Vector3()
 for(let i=0;i<ix.length;i+=3){
  const u=ix[i]*3,w=ix[i+1]*3,s=ix[i+2]*3
  const x=Math.floor((p[u]+p[w]+p[s])/42),z=Math.floor((p[u+2]+p[w+2]+p[s+2])/42)
  const id=z*128+x
  let t=bloques.get(id)
  if(!t){t={caja:new T.Box3(),orden:id,indices:[]};bloques.set(id,t)}
  for(let j=i;j<i+3;j++){t.indices.push(ix[j]);t.caja.expandByPoint(v.fromArray(p,ix[j]*3))}
 }
 const tramos=[...bloques.values()].sort((a,b)=>a.orden-b.orden)
 let inicio=0
 for(const t of tramos){
  ix.set(t.indices,inicio);t.inicio=inicio;inicio+=t.indices.length;t.fin=inicio;delete t.indices
 }
 return recortador(mesh,tramos)
}

