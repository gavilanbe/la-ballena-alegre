import * as T from 'three'
import {geometriaAccesorio} from './bici.js'
import {deshace} from './luz-personas.js'
const {sin,cos,PI}=Math
const mantel=0xffefce,teja=0xe45141,agua=0x16877c,leche=0xfff9e3,acero=0xa9bbc0
const papel=0xc48247,pliegue=0xe8a95d,miga=0xffcf80,corteza=0xca6e21
const acabado=new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
acabado.onBeforeCompile=deshace
function poner(mesa,nombre,dibujo){
 const m=new T.Mesh(geometriaAccesorio('N5 · '+nombre,dibujo),acabado)
 m.name='N5 · '+nombre;m.receiveShadow=true;mesa.add(m);return m
}
function cubiertos({caja,tubo,bola}){
 caja(mantel,0,.006,0,1.505,.014,.865,.006)
 for(let s of [-1,1]){
  caja(teja,0,-.055,s*.431,1.489,.122,.008)
  caja(mantel,0,-.08,s*.436,1.49,.018,.006)
  for(let i=0;i<2;i++){
   caja(teja,0,.014,s*(.36+i*.041),1.497,.002,.013)
   caja(teja,s*(.66+i*.043),.014,0,.012,.002,.858)
  }
  const x=s*.502,z=s*.035
  tubo(0xd8bc97,.16,[x,.014,z],[x,.026,z],24)
  tubo(agua,.166,[x,.026,z],[x,.04,z],24)
  tubo(leche,.157,[x,.04,z],[x,.045,z],24)
  const u=x-.013*s,v=z-.254*s
  tubo(s<0?teja:agua,.054,[u,.015,v],[u,.138,v],14)
  tubo(leche,.057,[u,.135,v],[u,.145,v],14)
  tubo(0xf4ac35,.048,[u,.145,v],[u,.147,v],14)
  tubo(teja,.005,[u,.146,v],[u+s*.022,.209,v],7)
  const c=z+.205*s
  caja(agua,x,.019,c,.243,.009,.078,.003)
  caja(acero,x,.026,c,.206,.009,.013,.004)
  caja(0xffc545,x+s*.071,.031,c,.104,.014,.022,.006)
  bola(acero,x-.105*s,.032,c,.033,.007,.024)
 }
}
function panConTomate({bola,caja}){
 for(let s of [-1,1]){
  const x=s*.504,z=s*.032
  bola(corteza,x,.067,z,.107,.022,.074)
  bola(miga,x,.077,z,.096,.018,.066)
  for(let j=0;j<4;j++)bola(j%2?teja:0xea6938,x+.041*sin(3*j),.093,z+.029*cos(4*j),.042,.006,.02)
  caja(0xffd865,x+.012,.103,z+.014,.119,.012,.068,.005,0,.26*s)
 }
 bola(corteza,-.12,.066,.136,.237,.051,.056,0,.29)
 for(let j=0;j<4;j++)caja(miga,-.246+j*.083,.112,.171-j*.023,.022,.008,.056,.003,0,-.39)
 for(let j=0;j<3;j++)bola(miga,.127+j*.042,.062,.047,.03,.044,.058,.02,.203,-.52)
}
function vacia({caja,curva}){
 caja(papel,-.092,.029,-.158,.399,.028,.212,.013,0,.16)
 caja(pliegue,-.081,.046,-.158,.364,.014,.192,.006,0,.16)
 caja(mantel,-.134,.055,-.146,.114,.008,.063,.003,0,.16)
 caja(teja,-.134,.06,-.146,.085,.005,.012,.002,0,.16)
 for(const s of [-1,1])curva(0x98603f,.006,[[.064,.04,-.178+s*.069],[.154,.035,-.171+s*.057],[.187,.021,-.177],[.139,.034,-.149-s*.05],[.103,.04,-.157-s*.06]])
}
function miguitas({bola,caja}){
 for(const s of [-1,1]){
  for(let i=0;i<14;i++){
   const k=i*2.39,x=(.502+.097*sin(k)*cos(i))*s,z=(.035+.103*cos(k))*s
   bola(i%3?0xe09440:corteza,x,.05,z,.006+i%4*.002,.004,.006+i%3*.002)
  }
  caja(0xfff6df,.31*s,.039,.2*s,.093,.058,.068,.016,.18,.7*s,.24)
 }
 for(let i=0;i<18;i++)bola(i%3?miga:corteza,.239*sin(i*3.713),.019,.156+.097*cos(i*4.974),.014,.006,.009)
}
// La mesa pertenece al mismo avance que los dos asientos plegables.
// Al entregarla, la bolsa conserva la transformación de la mano.
export function prepararPicnic(scene,alex){
 const mesa=new T.Group();mesa.name='La mesa de N5';mesa.visible=false;scene.add(mesa)
 const mantelP=poner(mesa,'Mantel y dos servicios',cubiertos)
 const bocatas=poner(mesa,'Pan con tomate',panConTomate)
 const bolsa=poner(mesa,'La bolsa doblada',vacia)
 const migas=poner(mesa,'La sobremesa',miguitas)
 const compra=alex.obj.clone();compra.name='N5 · La compra';mesa.add(compra)
 const llegada=new T.Vector3(.078,.416,.259),giro=new T.Quaternion(),escala=new T.Vector3(1,1,1)
 const relativa=new T.Matrix4()
 let lista=false
 return function servir(p,fase,fuera){
  const soporte=scene.userData.mesaN5
  if(!soporte)return
  if(!lista){
   soporte.decompose(mesa.position,mesa.quaternion,mesa.scale);mesa.position.y+=.779
   mesa.updateMatrixWorld();lista=true
  }
  const ver=mesa.visible=!fuera&&p.distanceToSquared(mesa.position)<42*42
  if(!ver)return
  const entrega=alex.entrega||0
  mantelP.visible=true
  compra.visible=fase===1
  bolsa.visible=fase>=2;bocatas.visible=fase===2;migas.visible=fase===3
  if(fase===1){
   compra.position.copy(llegada);compra.quaternion.copy(giro);compra.scale.copy(escala)
  }else if(!fase&&entrega>.4&&alex.actor.root.visible){
   alex.obj.updateWorldMatrix(true,false)
   relativa.copy(mesa.matrixWorld).invert().multiply(alex.obj.matrixWorld)
   relativa.decompose(compra.position,compra.quaternion,compra.scale)
   const f=(entrega-.4)/.6,k=f*f*(3-2*f)
   compra.position.lerp(llegada,k);compra.position.y+=.107*sin(f*PI)
   compra.quaternion.slerp(giro,k);compra.scale.lerp(escala,k)
   compra.visible=true;alex.obj.visible=false
  }
 }
}
