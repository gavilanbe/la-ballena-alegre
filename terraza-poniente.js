import * as T from 'three'

// Vista de la terraza desde el bar (186) y detalle del toldo (176).
// Compartir los centros con la física evita colocar sillas en el pasillo.
export const palmaBar=[243.82,394.19]
export const mesasAzules=[]
for(let i=0;i<9;i++){
 const x=236.1+Math.floor(i/3)*9.41+(i%3-1)*2.99
 for(const z of [395.45,398.46]){
  if(z===395.45&&(i===4||i===8))continue
  mesasAzules.push([x,z])
 }
}
// El seto de la plaza impide colocar una silla en el extremo sur.
export const haySilla=(x,z,j)=>!(x<234&&z>398&&j===0)
export const pilaresToldo=[231.56,240.81,250.22,259.61]
const {sin,cos,PI}=Math
export function instalarTerraza({box,frame,obj,post,geo,palm}){
 const azul='#1c55a2',claro='#2969b4',borde='#173f78',hueso='#f5ecd5',acero='#adafa8'
 // Las franjas siguen la caída de cada paño suspendido entre dos guías.
 const paño=new T.Shape()
 paño.moveTo(-.5,0)
 for(let j=1;j<=8;j++)paño.lineTo(j/8-.5,-sin(PI*j/8))
 for(let j=8;j>=0;j--)paño.lineTo(j/8-.5,-sin(PI*j/8)-.052)
 paño.closePath()
 geo.lonaOndulada=new T.ExtrudeGeometry(paño,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
 const metal='#e7e4dc',alto=3.325,z1=394.86,z2=400.66
 for(const x of pilaresToldo){
  for(const z of [z1,z2]){
   post(x,z,.12,alto-.09,.082,metal);box(x,.142,z,.265,.028,.254,acero)
   post(x,z,.147,.152,.113,acero);post(x,z,alto-.08,.198,.117,acero)
   for(let j of [-1,1])box(x+j*.068,.251,z,.03,.232,.054,metal,0,0,j*.366)
  }
  box(x,alto+.012,(z1+z2)/2,.089,.091,z2-z1,metal)
 }
 for(let i=0;i<3;i++){
  const a=pilaresToldo[i],b=pilaresToldo[i+1],w=(b-a)/5
  for(const z of [z1,z2]){
   box((a+b)/2,alto,z,b-a,.055,.058,acero)
   box((a+b)/2,alto+.062,z,b-a,.036,.034,metal)
   box((a+b)/2,alto-.12,z,1.31,.074,.102,hueso)
   for(let s of [-1,1])post((a+b)/2+s*.49,z,alto-.12,.129,.026,acero)
  }
  for(let k=0;k<5;k++){
   const x=a+w*(k+.5)
   for(let j=0;j<25;j++){
    const d=(z2-z1)/25
    obj('lonaOndulada',x,alto-.038,z1+d*(j+.5),w,.282+.027*cos(k*6.5+i)+.021*sin(j/25*PI),d+.001,j%2?'#f8ebc6':'#234378')
   }
   if(k)box(x-w/2,alto-.032,(z1+z2)/2,.048,.045,z2-z1,acero)
   for(const z of [z1,z2])obj('lonaOndulada',x,alto-.052,z,w,.292+.027*cos(k*6.5+i),.019,'#f3d9a1')
  }
 }
 // Respaldo de resina, con arco y recorte inferior entre las patas.
 const perfil=new T.Shape()
 perfil.moveTo(-.178,-.146);perfil.lineTo(-.254,.051)
 perfil.bezierCurveTo(-.311,.392,.311,.392,.254,.051)
 perfil.lineTo(.178,-.146);perfil.quadraticCurveTo(0,-.105,-.178,-.146)
 geo.respaldoBar=new T.ExtrudeGeometry(perfil,{depth:.027,bevelEnabled:true,bevelSize:.011,bevelThickness:.007,bevelSegments:1,curveSegments:7}).translate(0,0,-.014)
 for(let i=0;i<mesasAzules.length;i++){
  const [x,z]=mesasAzules[i]
  frame(x,z,0,()=>{
   box(0,.881,0,1.112,.095,1.098,borde)
   box(0,.938,0,1.104,.031,1.088,claro)
   box(0,.958,0,1.068,.011,1.048,azul)
   for(const s of [-1,1])for(const u of [-1,1]){
    box(s*.453,.492,u*.442,.078,.737,.078,azul,0,u*.049,-s*.039)
    box(s*.468,.147,u*.462,.082,.039,.083,borde)
   }
   for(let j=0;j<4;j++)if(haySilla(x,z,j))frame(0,0,j*PI/2,()=>{
    const k=sin(i*11+j*7.5)
    frame(.027*k,.89+.031*k,.09*k,()=>{
     const c=(i+j)%3?azul:claro
     box(0,.553,0,.512,.073,.478,c)
     obj('round',0,.553,-.218,.066,.496,.066,c,0,0,PI/2)
     obj('respaldoBar',0,.829,.214,1,1,1,c,0,.197)
     for(const s of [-1,1]){
      box(s*.234,.746,-.025,.051,.056,.405,c,0,.037)
      box(s*.234,.648,-.195,.044,.171,.053,c,0,-.062)
      for(const u of [-1,1])box(s*.211,.337,u*.188,.053,.438,.064,c,0,-u*.102,s*.058)
     }
    })
   })
  })
 }
 const [px,pz]=palmaBar
 palm(px,pz,6.83)
 box(px,.133,pz,1.09,.025,1.16,'#806345')
 for(const s of [-1,1]){
  box(px+s*.558,.149,pz,.064,.053,1.224,'#cab995')
  box(px,.149,pz+s*.582,1.124,.053,.059,'#cab995')
 }
 for(let j=0;j<6;j++){
  const a=j*1.047+.3,h=.30+.10*sin(j*2.3)
  obj('copa.mata'+j%2,px+.37*cos(a),.12,pz+.40*sin(a),.42/1.3,h/1.2,.42/1.3,j%3?'#5f7d3a':'#6f8c42',a*3)
 }
}

// Impresión a dos caras de la foto 176. Una sola textura para toda la terraza.
export function rotularSillas(parent){
 const lienzo=document.createElement('canvas'),c=lienzo.getContext('2d')
 lienzo.width=384;lienzo.height=256
 c.fillStyle='#feffeb';c.beginPath();c.arc(241,127,116,0,PI*2);c.fill()
 c.save();c.clip()
 c.fillStyle='#ec3527';c.beginPath();c.moveTo(98,81)
 c.bezierCurveTo(226,162,242,14,393,109);c.lineTo(393,-5);c.lineTo(98,-5);c.fill()
 c.fillStyle='#1666b3';c.beginPath();c.moveTo(98,147)
 c.bezierCurveTo(216,218,285,88,393,171);c.lineTo(393,266);c.lineTo(98,266);c.fill()
 c.restore();c.translate(108,255);c.rotate(-PI/2);c.font='bold italic 81px Arial';c.fillText('PEPSI',0,0,248)
 const tex=new T.CanvasTexture(lienzo);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const material=new T.MeshLambertMaterial({map:tex,alphaTest:.49})
 const g=new T.PlaneGeometry(.288,.192),impresos=new T.InstancedMesh(g,material,mesasAzules.length*8)
 const m=new T.Matrix4(),r=new T.Matrix4()
 let n=0
 for(const [i,[x,z]] of mesasAzules.entries())for(let j=0;j<4;j++)if(haySilla(x,z,j)){
  const k=sin(i*11+j*7.5)
  for(let s of [-1,1]){
   m.makeRotationY(-j*PI/2).setPosition(x,0,z)
   m.multiply(r.makeRotationY(-.09*k).setPosition(.027*k,0,.89+.031*k))
   m.multiply(r.makeRotationX(.197).setPosition(0,.829,.214))
   m.multiply(r.makeRotationY(s<0?PI:0).setPosition(-.014*s,.064,.023*s))
   impresos.setMatrixAt(n++,m)
  }
 }
 impresos.count=n;impresos.receiveShadow=true;impresos.name='Poniente · sillas de refrescos'
 parent.add(impresos)
}
