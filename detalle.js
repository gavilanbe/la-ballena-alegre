import * as T from 'three'

// Agrupar por pieza entera conserva las juntas. Se reutilizan los mismos
// vértices a cualquier escala y al exportar se incluyen todos los índices.
const cortes=new WeakMap()
const umbrales=[.41,.25,.135,.076,.044,0]
export function tamano(x,y,z){
  const a=Math.max(x,y,z), b=x+y+z-a-Math.min(x,y,z)
  return Math.max(.19*a,Math.sqrt(a*b))
}
export function escalonar(g,inicios){
  if(!inicios?.length||g.index.count<500)return
  const p=g.attributes.position.array,ix=g.index.array
  const grupos=umbrales.map(()=>[])
  for(let i=0;i<inicios.length;i++){
    let a=inicios[i],b=inicios[i+1]??ix.length
    let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
    for(let k=a;k<b;k++){
      const n=ix[k]*3
      x=Math.min(x,p[n]);y=Math.min(y,p[n+1]);z=Math.min(z,p[n+2])
      X=Math.max(X,p[n]);Y=Math.max(Y,p[n+1]);Z=Math.max(Z,p[n+2])
    }
    const size=tamano(X-x,Y-y,Z-z)
    let j=0
    while(size<umbrales[j])j++
    const dst=grupos[j]
    for(let k=a;k<b;k++)dst.push(ix[k])
  }
  let n=inicios[0]
  cortes.set(g,grupos.map(a=>{ix.set(a,n);return n+=a.length}))
}
export function escalonarInstancias(m,lista){
  if(lista.length<8||m.material.transparent)return
  lista.sort((a,b)=>b[2]-a[2])
  let i=0
  cortes.set(m,umbrales.map(u=>{
    while(i<lista.length && lista[i][2]>=u)i++
    return i
  }))
}

// Las puertas, balancines y tambores interiores también quedan dentro
// del margen de sus cajas. No modificar visible, reservado para los techos
// y las interacciones. El modo de exportación nunca invoca este paso.
export function visibilidad(scene,roots){
  const piezas=[],f=new T.Frustum(),pv=new T.Matrix4(),v=new T.Vector3()
  for(const root of roots){
    root.updateWorldMatrix(true,true)
    root.traverse(m=>{
      // Las alfombras de hierba van con la cámara: su caja no dice dónde están.
      if(!m.isMesh||m.userData.alfombra)return
      const geom=m.isInstancedMesh?m:m.geometry
      if(!geom.boundingBox)geom.computeBoundingBox()
      if(m.isInstancedMesh&&!m.boundingSphere)m.computeBoundingSphere()
      const box=geom.boundingBox.clone().applyMatrix4(m.matrixWorld).expandByScalar(m.userData.margen??2.6)
      piezas.push({m,box,r:m.userData.nivelFijo?null:cortes.get(geom),mask:m.layers.mask,menudo:m.userData.menudo||1})
    })
  }
  return camera=>{
    if(!camera?.isPerspectiveCamera)return
    camera.updateMatrixWorld()
    const c=camera.position
    const scale=(scene.fog?.far<130?2.54:1.96)/camera.projectionMatrix.elements[5]
    f.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const fog=scene.fog?.far||Infinity
    const e=camera.matrixWorldInverse.elements
    for(let i=0;i<piezas.length;i++){
      const {m,box,r,mask,menudo}=piezas[i],a=box.min,b=box.max
      const d=box.clampPoint(c,v).distanceToSquared(c)
      const z=-(e[2]*(e[2]>0?b.x:a.x)+e[6]*(e[6]>0?b.y:a.y)+e[10]*(e[10]>0?b.z:a.z)+e[14])
      if((!m.castShadow||d>8500)&&(z>fog||!f.intersectsBox(box))){
        m.layers.mask=0
        continue
      }
      m.layers.mask=mask
      if(!r)continue
      const q=d*scale*scale*menudo
      const n=r[q>21025?0:q>9216?1:q>3600?2:q>1296?3:q>529?4:5]
      if(m.isInstancedMesh)m.count=n
      else m.geometry.drawRange.count=n
      if(!n)m.layers.mask=0
    }
  }
}
