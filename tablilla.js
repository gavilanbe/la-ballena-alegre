import * as T from 'three'
import {callesN,placaD} from './n5.js'

// Trazos en milímetros. La D de la foto 106 queda cerca del talón.
// N5 procede del recuerdo del campista. El ancho de dos caracteres exige algo más de tabla.
function letras(codigo){
 if(codigo==='D'){
  const d=new T.Shape()
  d.moveTo(-17,-28);d.lineTo(-16,-25);d.lineTo(-12,-24);d.lineTo(-13,24)
  d.lineTo(-17,25);d.lineTo(-17,28);d.lineTo(-2,28)
  d.bezierCurveTo(25,28,24,-28,-1,-28);d.closePath()
  const hueco=new T.Path()
  hueco.moveTo(-4,-23);hueco.lineTo(-4,23)
  hueco.bezierCurveTo(12,26,12,-26,-4,-23);hueco.closePath()
  d.holes.push(hueco)
  return [d]
 }
 const n=new T.Shape()
 n.moveTo(-59,-39)
 for(const p of [[-60,39],[-45,39],[-20,-10],[-21,40],[-8,39],[-8,-39],[-21,-39],[-47,12],[-46,-38]])n.lineTo(...p)
 n.closePath()
 const f=new T.Shape()
 // Numerales pintados a mano, en las mismas coordenadas que el 5.
 if(codigo==='N1'){
  f.moveTo(12,21)
  for(const p of [[34,39],[46,39],[46,-27],[59,-27],[59,-39],[14,-39],[14,-27],[32,-27],[32,20],[19,11]])f.lineTo(...p)
 }else if(codigo==='N2'){
  f.moveTo(8,21);f.bezierCurveTo(15,49,60,46,59,17)
  f.bezierCurveTo(59,0,39,-12,26,-26)
  f.lineTo(59,-26);f.lineTo(59,-39);f.lineTo(8,-39);f.lineTo(8,-28)
  f.bezierCurveTo(27,-5,45,5,45,17);f.bezierCurveTo(45,31,24,31,21,17)
 }else if(codigo==='N3'){
  f.moveTo(8,24);f.bezierCurveTo(24,56,81,35,49,3)
  f.bezierCurveTo(80,-24,31,-61,6,-27);f.lineTo(17,-19)
  f.bezierCurveTo(32,-38,56,-23,44,-9);f.bezierCurveTo(40,-5,34,-5,26,-5)
  f.lineTo(26,7);f.bezierCurveTo(46,5,50,21,39,26);f.bezierCurveTo(31,30,23,26,20,19)
 }else if(codigo==='N4'){
  f.moveTo(6,-6)
  for(const p of [[36,39],[52,39],[52,-6],[62,-6],[62,-18],[52,-18],[52,-39],[39,-39],[39,-18],[6,-18]])f.lineTo(...p)
  const ojo=new T.Path()
  ojo.moveTo(21,-6);ojo.lineTo(39,-6);ojo.lineTo(39,21);ojo.closePath();f.holes.push(ojo)
 }else{
 f.moveTo(14,39);f.lineTo(57,39);f.lineTo(57,27);f.lineTo(25,27);f.lineTo(23,9)
 f.bezierCurveTo(39,16,61,9,60,-14)
 f.bezierCurveTo(60,-43,24,-49,8,-28)
 f.lineTo(18,-20);f.bezierCurveTo(31,-35,47,-27,46,-13)
 f.bezierCurveTo(45,0,30,3,21,-6)
 f.lineTo(10,-2)
 }
 f.closePath()
 return [n,f]
}

function poner({geo,obj,frame,box},placa,codigo,esmalte,pintura,claro,oscuro){
 const {x,z,angulo,alto:H,ancho,largo,talon,pie}=placa
 const h=ancho/2,ini=-talon,fin=largo-talon,corte=fin-h*1.04
 const madera='madera'+codigo,tinta='tinta'+codigo
 // El listón acaba en dos cortes rectos, sin ensancharse en la punta.
 const perfil=new T.Shape([ [ini,-h],[corte,-h],[fin,-.001],[fin,.001],[corte,h],[ini,h] ].map(p=>new T.Vector2(...p)))
 geo[madera]=new T.ExtrudeGeometry(perfil,{depth:.021,bevelSize:.0014,bevelThickness:.0014,bevelSegments:1}).translate(0,0,-.0105)
 geo[tinta]=new T.ShapeGeometry(letras(codigo),8).scale(.001,.001,1)
 frame(x,z,angulo,()=>{
  const techo=H-h+.002
  box(0,techo*.5,0,pie,techo,pie,'#b8aa8d')
  box(0,.089,0,pie+.001,.17,pie+.001,'#978566')
  obj(madera,0,H,0,1,1,1,esmalte)
  for(const k of [-1,1]){
   // Ambos lados comparten el corte, pero la pintura se lee desde su propio lado.
   obj(tinta,codigo==='D'?-.004:.028,H,k*.0131,codigo==='D'?1.31:1,1,1,pintura,k<0?Math.PI:0)
   for(let j=0;j<5;j++){
    const u=(j-2.25)*pie*.18,y=.42+.061*j
    box(u,y,k*(pie*.5+.0002),j%2?.0015:.0022,.39+.043*j,.0007,j%2?'#a4977c':'#c8ba9c',0,0,.001-j*.0011)
   }
   box(k*(pie*.5+.0002),.49,.008,.0007,.61,.0027,'#a8997b')
   // Vetas cortas de pintura a lo largo de la fibra, sin recubrir la rotulación.
   for(let j=0;j<13;j++){
    const y=h*.93*Math.sin(j*2.08+k),u=(corte-ini)*(.5+.343*Math.cos(j*2.711+k))+ini
    const l=largo*(.05+.042*(j%4))
    box(u,H+y,k*.01225,l,.00064+(j%3)*.0004,.00032,j%3?claro:oscuro,0,0,.009*Math.cos(j))
   }
   for(const [u,y,w] of [[ini+.023,h-.0009,.019],[corte-.039,-h+.0004,.027],[ini+.072,-h+.0008,.012]]){
    box(u,H+y,k*.01223,w,.0021,.00038,'#c7af86',0,0,.033*k)
   }
  }
 })
}
export function ponerFlecha(api){
 for(const {placa,codigo} of callesN)poner(api,placa,codigo,'#1e67a9','#fffef4','#3375b1','#19598e')
}
export function ponerD(api){
 poner(api,placaD,'D','#e6decf','#492e25','#eae3d7','#d6cdb9')
}
