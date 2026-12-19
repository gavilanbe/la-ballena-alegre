import * as T from 'three'

// Flores y brotes en relieve. Cada corola o ramillete es una sola instancia.
// Secuencia local para conservar las coordenadas del arbolado y las parcelas.
export function jardines({obj,geo,frame}){
 const {sin,cos}=Math
 let s=480112
 function azar(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
 const verde=['#55742f','#709040','#60903c','#85a74a','#466b33','#83a241']
 function forma(n,perfil,centro,desvio,escala){
  const pos=[]
  for(let i=0;i<n;i++){
   let a=i*6.283185307/n,h=desvio*i,f=1+escala*sin(i*2.35)
   function punto([x,y,z]){return [cos(a)*x*f-z*sin(a),y+h,sin(a)*x*f+cos(a)*z]}
   const C=punto(centro)
   for(let j=0;j<perfil.length;j++){
    const A=punto(perfil[j]),B=punto(perfil[(j+1)%perfil.length])
    pos.push(...C,...B,...A,...C,...A,...B)
   }
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
  return g
 }
 geo.corola=forma(5,[[0,0,0],[.22,.05,-.13],[.38,.157,-.16],[.502,.148,-.08],[.482,.143,.091],[.37,.132,.153],[.195,.078,.115]],[.31,.064,.008],.004,.063)
 geo.brote=forma(3,[[0,0,0],[.246,.112,-.128],[.535,.211,0],[.32,.133,.122]],[.293,.174,0],.008,.26)
 // Puntas partidas, nervio en relieve y radios no intercambiables.
 function formaLibre(dibujar){
  const pos=[]
  const tri=(a,b,c)=>pos.push(...a,...b,...c)
  const dos=(a,b,c)=>{tri(a,b,c);tri(c,b,a)}
  dibujar(tri,dos)
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.computeVertexNormals()
  return g
 }
 geo.aciculas=formaLibre(tri=>{
  for(let [a,x,z] of [[.28,-.43,.04],[.61,-.39,.037],[2,.31,-.54],[-.48,-.17,.25]]){
   const b=[x+cos(a),.018,z+sin(a)]
   tri([x,0,z],b,[x+.047*sin(a),.019,z-.047*cos(a)])
  }
 })
 // Los dos extremos se embeben en tronco y follaje. Sin tapas internas.
 geo.horquilla=formaLibre(tri=>{
  // El fuste se abre de forma oblicua hasta el extremo de la rama.
  // El tirante corto lateral forma una segunda horquilla bajo la copa.
  function aro(x,y,z,r){
   return [[x+r,y,z],[x,y,z+r],[x-r,y,z],[x,y,z-r]]
  }
  function tramo(a,b){
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    tri(a[i],b[i],a[j]);tri(b[i],b[j],a[j])
   }
  }
  const codo=aro(.414,-.097,.379,.34)
  tramo(aro(0,-.5,0,.543),codo)
  tramo(codo,aro(0,.5,0,.126))
  const brote=aro(.405,-.113,.385,.24)
  for(let i=0;i<4;i++)tri(brote[i],[1.81,.346,1.31],brote[(i+1)%4])
 })
 geo.raiz=formaLibre(tri=>{
  const arco=(u,y,v,r)=>[[u,-.118,v-r],[u,y,v],[u,-.118,v+r]]
  function tramo(a,b){
   for(let j=0;j<2;j++){tri(a[j],a[j+1],b[j]);tri(b[j],a[j+1],b[j+1])}
  }
  const inicio=arco(.035,.452,0,.255),nudo=arco(.37,.218,.048,.193)
  tramo(inicio,nudo)
  const codo=arco(.726,.076,-.073,.089)
  tramo(nudo,codo);tramo(codo,arco(1.047,-.077,-.019,.044))
  tramo(arco(.307,.166,.097,.105),arco(.93,-.068,.339,.036))
 })
 // El pino del depósito se puede mirar a ras del suelo. Secciones ovales,
 // estrechas al nacer y muy bajas al desaparecer entre las acículas.
 geo.raizVista=formaLibre(tri=>{
  function rama(perfil){
   let anterior
   for(const [x,y,z,alto,ancho] of perfil){
    const ronda=[]
    for(let i=0;i<8;i++){
     const a=piRaiz*i/7
     ronda.push([x+.052*ancho*sin(a*2),y+alto*sin(a)*(1+.051*sin(x*19+i)),z-ancho*cos(a)])
     if(i&&anterior){
      tri(anterior[i-1],anterior[i],ronda[i-1])
      tri(ronda[i-1],anterior[i],ronda[i])
     }
    }
    anterior=ronda
   }
  }
  const piRaiz=Math.PI
  rama([[.02,-.066,0,.561,.175],[.195,-.06,.013,.348,.176],[.274,-.074,.042,.254,.136],[.48,-.077,.026,.23,.107],
    [.65,-.073,-.03,.169,.085],[.714,-.055,-.036,.148,.086],[.856,-.059,.024,.094,.069],
    [1.01,-.05,-.015,.076,.064],[1.174,-.042,-.075,.029,.03]])
  rama([[.44,-.055,.019,.182,.087],[.56,-.042,.078,.147,.072],[.63,-.044,.149,.106,.064],
    [.761,-.042,.167,.063,.04],[.865,-.032,.237,.016,.018]])
 })
 for(let k=0;k<3;k++){
  const curvar=t=>[2.26,1.58,.81][k]*t-[.49,1.57,2.24][k]*t*t
  geo['palma'+k]=formaLibre((tri,dos)=>{
   const hoja=(t,l=0)=>[t,curvar(t)-Math.abs(l)*.22,l]
   for(let j=0;j<12;j++){
    const t=j/12,u=t+1/12,d=.039+.449*sin((t+.04)*Math.PI)**.76
    for(let sign of [-1,1]){
     const a=hoja(t),b=hoja(u),c=hoja(t+.078,d*sign),m=hoja(t+.137,d*.94*sign)
     dos(a,b,c);dos(c,b,m)
    }
   }
  })
 }
 for(let k=0;k<2;k++)geo['penca'+k]=formaLibre((tri,dos)=>{
  const fila=(x,y,w)=>[[x+.042,y,-w],[x,y,0],[x+.042,y,w]]
  const r=[fila(0,0,.048),fila(-.069,.38,.115),fila(-.014,.73,.081)]
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   dos(r[i][j],r[i][j+1],r[i+1][j]);dos(r[i][j+1],r[i+1][j],r[i+1][j+1])
  }
  for(let j=0;j<2;j++)dos(...r[2].slice(j,j+2),[.093,k?.912+j*.089:1,k?(j-.5)*.084:0])
 })
 function hojas(x,y,z,l,a,t=.09){
  obj('brote',x,y,z,l,l,l,verde[~~(azar()*verde.length)],a,.45*azar()-.245,t)
 }
 function adelfa(x,y,z,color,peq=false){
  const r=(.187+azar()*.057)*(peq?.61:1),a=azar()*6.28
  const b=.06+azar()*.95
  obj('corola',x,y,z,r,r,r,color,a,b)
  obj('rock',x+sin(a)*-sin(b)*r*.041,y+cos(b)*r*.041,z+cos(a)*sin(b)*r*.041,r*.265,r*.18,r*.275,'#ffb647',a,b)
  obj('cyl',x,y-.128,z,.009,.245,.01,'#517733')
  hojas(x,y-.049,z,r*1.41,a,.13)
  if(!peq){
   hojas(x,y-.13,z,r*1.63,1.3+a,.09)
   const u=x-.073*cos(a),v=z-.073*sin(a)
   obj('cyl',x-.037*cos(a),y-.094,z-.037*sin(a),.008,.158,.008,'#709238',a,0,.48)
   obj('corola',u,y-.033,v,r*.65,r*.74,r*.64,color,a+.94,-.4)
   obj('brote',u,y-.056,v,r*.69,r*.68,r*.61,'#99b84e',a,.71,0)
   obj('rock',u,y-.029,v,r*.17,r*.18,r*.16,'#ffe689')
   obj('stem',x+.054*cos(a),y-.061,z+.054*sin(a),.032,.094,.035,'#819d4b',a,0,-.63)
   obj('rock',x+.082*cos(a),y-.019,z+.082*sin(a),.041,.067,.039,color,a,0,-.63)
  }
 }
 function follaje(x,z,h,s){
  for(let j=0;j<9;j++){
   let a=azar()*6.28,d=(.217+azar()*.195)*s,b=h*(.38+.396*azar()),r=.238+.123*azar()
   if(j%2===0)obj('leaf',x+d*cos(a),b,z+d*sin(a),r*1.41,r*.79,r*1.15,verde[~~(azar()*4)],a,.31,azar()*.44-.22)
   hojas(x+(d+.042)*cos(a),b+.09,z+(d+.042)*sin(a),r*1.07,a,azar()*.7-.1)
  }
  for(let i=0;i<5;i++){
   let a=azar()*6.28,d=s*(.085+.289*azar())
   hojas(x+d*cos(a),h*(.793+azar()*.074),z+d*sin(a),.26+azar()*.13,a,.21+azar()*.22)
  }
 }
 function orilla(){
  frame(226,250,Math.atan2(1,18),()=>{
   for(let i=0;i<395;i++){
    let lado=i%2?1:-1,u=azar()*14.57,v=lado*(1.59+.66*azar())
    let d=.042+azar()**2*.24
    let y=Math.abs(v)<1.76?.054:Math.abs(v)<2.023?.038:-.021
    obj('rock',u,y,v,d,.021+.02*azar(),.018+d*.71,['#c4a274','#d0b88e','#e1c49c','#ad9363','#c7ad7d'][i%5],azar()*3)
    if(i%4===0&&Math.abs(v)>1.91)hojas(u,y+.002,v,.105+azar()*.114,azar()*6.28,.6)
   }
   for(let i=0;i<109;i++){
    let u=azar()*14.61,v=(azar()-.5)*3.49
    obj('rock',u,.055,v,.015+azar()*.072,.008+azar()*.012,.025+azar()*.04,i%4?'#b8a073':'#fbefd0',azar()*3.14)
   }
  })
  // El polvo no termina en el canto del aglomerado. Dejar libre la placa de N5.
  for(let i=0;i<248;i++){
   const k=sin(i*11.18),z=250.823+1.901*k
   const x=240.2+.15*(z-246)+.016+1.13*(.5+.499*cos(i*9.137))**2.5
   const r=.022+.036*(.5+.5*cos(i*713))**2
   obj('rock',x,.081,z,r,.011+.009*r,.78*r,['#dbc59b','#b09770','#9f8c72','#ece2c6','#b79f74'][i%5],i*2.4)
  }
  for(let j=0;j<18;j++){
   let b=azar()*6.28,r=.16+azar()*.19
   hojas(240.56+cos(b)*r,.052,252.91+sin(b)*r,.14+azar()*.121,b,.46)
  }
 }
 return {adelfa,follaje,orilla}
}
