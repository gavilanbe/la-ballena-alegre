import {esHierba} from './hierba.js'
import {dividirRasante} from './parcelar.js'
import {recolector} from './lotes.js'
import {modelarTerreno} from './modelar-terreno.js'
import * as T from 'three'
import {esArbol} from './arboles.js'
import {esCrasa} from './crasas.js'
import {esPalma} from './palmeras.js'
import {parts} from './model.js'

// Las posiciones y colores permanecen en bloques contiguos. El recorrido
// consultará sólo las celdas que cortan el campo de visión ampliado.
const skip=new Set(['Piscinas y terraza','Tobogán y pasarela','Rocas y palmeras antiguas','Mediterráneo','Torre de agua','Torre · celosía, palmeras y letras'])
const {floor,max,min}=Math
function limite(nombre,g,a,micro){
 if(esArbol(g))return /seto|mata/.test(g)?160:189
 if(esCrasa(g))return 150
 if(g==='gravaN5')return 13
 if(g==='brote')return 27
 if(g==='rock'&&micro)return 22
 if(esHierba(g))return 34
 if(g==='broteN5')return 28
 if(micro)return 48
 if(nombre==='Corteza y copas')return 76
 if(nombre==='Lindes y entradas')return g==='leaf'?145:80
 const sx=a[0]**2+a[1]**2+a[2]**2,sy=a[4]**2+a[5]**2+a[6]**2,sz=a[8]**2+a[9]**2+a[10]**2
 const long=max(sx,sy,sz)
 if(long<.058)return 43
 if(long<.4)return 65
 if(long<2.34)return 105
 if(long<6.25)return 145
 return 189
}
// Cada celda conserva un solo búfer inmutable por forma. Los elementos
// voluminosos van delante y el detalle fino al final. Para simplificar una
// zona lejana basta con cambiar el número visible de instancias.
export function organizar(scene,mat,arboleda,renderer){
 modelarTerreno(parts)
 // Una sola llamada para la rasante multicolor.
 const terreno=mat.clone()
 terreno.vertexColors=true
 terreno.defines={...mat.defines,RASANTE:1}
 terreno.onBeforeCompile=mat.onBeforeCompile
 terreno.customProgramCacheKey=()=>mat.customProgramCacheKey()+'-terreno'
 // Estas mallas ya contienen el color de la hoja o del guijarro. No necesitan
 // la función de la rasante, que incluye piscina, teselas, arena y pinaza.
 const briznas=new T.MeshLambertMaterial({color:0xf5f6ef})
 briznas.onBeforeCompile=scene.userData.filtroSol
 const grupos=renderer.isWebGLRenderer?recolector(scene):null
 const groups=new Map()
 // Ramas, hojas sueltas y piedras se agrupan en celdas más pequeñas.
 // No hace falta enviar una calle completa de pinaza por ver su esquina.
 const fino=new Set(['brote','broteN5','gravaN5','rock','hierba','liebre'])
 for(let [nombre,shapes] of Object.entries(parts)){
  if(skip.has(nombre))continue
  const micro=/Brotes y hojarasca de los setos|Flores silvestres|Vida en las parcelas|hojarasca|Raíces|Perfiles de las caravanas|Avances y cañizos/.test(nombre)
  for(const [g,l] of Object.entries(shapes)){
   const big=g.startsWith('base'),tree=esArbol(g),pine=tree&&g[0]==='c'
   const cast=tree||esCrasa(g)||!big&&!nombre.startsWith('Caminos')&&!micro
   const cell=fino.has(g)?9:tree||esCrasa(g)||g==='leaf'||g==='horquilla'||g==='stem'?16:28
   const clave=g+(pine?' pinos':cast?'':' decorado')
   for(let i=0;i<l.m.length;i++){
    let a=l.m[i].elements
    const ix=floor(a[12]/cell),iz=floor(a[14]/cell)
    const faldon=Math.abs(a[14]-400.50)<.13&&Math.abs(a[13]-3.06)<.15
    const key=clave+' '+ix+','+iz+(faldon?' faldón':'')
    let bucket=groups.get(key)
    if(!bucket)groups.set(key,bucket={name:clave,cast:cast&&!faldon,shape:l.shape,pine,tree,g,big,count:0,levels:new Map()})
    let dist=big?Infinity:limite(nombre,g,a,micro)
    let group=bucket.levels.get(dist)
    if(!group)bucket.levels.set(dist,group={m:[],c:[]})
    group.m.push(l.m[i]);group.c.push(l.c[i]);bucket.count++
   }
  }
 }
 let rasante
 const low={horquilla:new T.CylinderGeometry(.128,.5,1,4,1,true),leaf:new T.IcosahedronGeometry(.5,0),round:new T.CylinderGeometry(.5,.5,1,9),ball:new T.SphereGeometry(.5,8,5),
    stem:new T.CylinderGeometry(.31,.5,1,5,1,true),cap:new T.CylinderGeometry(.16,.5,1,5,1,true),
    cyl:new T.CylinderGeometry(.5,.5,1,5),dome:new T.CylinderGeometry(.13,.5,1,12)}
 for(const v of groups.values()){
  const m=new T.InstancedMesh(v.shape,v.pine?esPalma(v.g)?arboleda.palma:arboleda.copa:v.tree?arboleda.madera:esCrasa(v.g)?arboleda.crasa:v.shape.attributes.nivelLocal?terreno:esHierba(v.g)?arboleda.hierba:fino.has(v.g)?briznas:mat,v.count)
  // Las superficies opacas de mayor tamaño llenan antes el búfer de profundidad.
  m.renderOrder=v.pine?14:v.g==='broteN5'||v.g==='brote'?10:v.g==='leaf'?7:v.big?4:0
  m.castShadow=v.cast;m.receiveShadow=true;m.userData.campo=true
  m.name='Camping · '+v.name
  if(v.pine)m.customDepthMaterial=esPalma(v.g)?arboleda.sombraPalma:arboleda.sombra
  const limits=[],qty=[]
  let index=0
  for(const [cut,rows] of Array.from(v.levels).sort((a,b)=>b[0]-a[0])){
   for(let i=0;i<rows.m.length;i++){
    m.setMatrixAt(index,rows.m[i]);m.setColorAt(index,rows.c[i]);index++
   }
   limits.push(cut);qty.push(index)
  }
  m.computeBoundingBox();m.boundingSphere=m.boundingBox.getBoundingSphere(new T.Sphere())
  m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
  if(v.big||!grupos)scene.add(m)
  if(!grupos)continue
  // Los lotes solo dibujan lo que está cerca: aquí queda dónde está cada pino, por si alguien quiere trepar o esconderse.
  if(/^madera\.pino/.test(v.g))(scene.userData.pinos??=[]).push({forma:v.shape,matrices:m.instanceMatrix.array,n:v.count})
  if(v.pine)(scene.userData.copas??=[]).push({forma:v.shape,matrices:m.instanceMatrix.array,n:v.count})
  if(v.g==='basePoniente')rasante=dividirRasante(m)
  if(v.big)continue
  const pad=min(24,m.boundingSphere.radius*.57),r=m.boundingSphere.radius
  for(let i=0;i<limits.length;i++)limits[i]=(limits[i]+pad)**2
  const celda={m,r,menor:fino.has(v.g),box:m.boundingBox.expandByScalar(.16),limits,qty,x:m.boundingSphere.center.x,y:m.boundingSphere.center.y,z:m.boundingSphere.center.z,
   h:v.shape,l:v.shape.userData.lejos||low[v.g]||v.shape,range:(183+r)**2,eco:(111+r)**2,normal:((v.tree?31:esCrasa(v.g)?17:v.g==='horquilla'?37:v.g==='leaf'?38:57)+pad)**2,lite:((v.pine?22:30)+pad)**2}
  grupos.registrar(celda)
 }
 // El exportador estático vuelve a leer las matrices originales en su propio proceso.
 if(renderer.isWebGLRenderer){for(const key of Object.keys(parts))delete parts[key]}
 const frustum=new T.Frustum(),pv=new T.Matrix4()
 return function seleccionar(camera,eco,shadows){
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const zoom=max(1,camera.projectionMatrix.elements[5]/2.15),detail=1/(zoom*zoom)
  grupos?.seleccionar(camera,frustum,eco,shadows,detail)
  rasante?.(frustum,camera,eco?117:182)
 }
}
