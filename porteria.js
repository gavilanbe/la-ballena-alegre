import {malla,oesteA,oesteB,torreA,torreB,norteA,norteB,izq,der,paso} from './perimetro.js'
import * as T from 'three'
import {escalonar} from './detalle.js'

// Frente de la torre y control de acceso. El vuelo de julio de 2005 delimita
// los jardines y el aparcamiento. 68 y 137 muestran las barreras, la acera y
// las barandillas. 146 muestra los mástiles y 1952, ya después del cierre,
// la malla sobre zócalo de obra. Las hojas abiertas, la fábrica de las pilas
// y los tramos ocultos bajo los pinos son una interpretación, no un levantamiento.
export function crearPorteria(scene){
 const grupo=new T.Group(),walls=[]
 grupo.name='Portería · cerramiento del camping'
 scene.add(grupo)
 const {sin,cos,hypot,atan2,PI}=Math
 const verde=0x225d50,esmalte=0x326e58,borde=0x558568,sombra=0x1b403e,metal=0xa8aca1,bronce=0xbb8954,
       zocalo=0xbcab91,caliza=0xebddbd,marfil=0xfff3d9,teja=0xab5e42
 const cubo=new T.BoxGeometry(),tubo=new T.CylinderGeometry(.5,.5,1,8),
       forma=new T.SphereGeometry(.5,12,8),mata=new T.DodecahedronGeometry(.5),
       tapa=new T.CylinderGeometry(.24,.5,1,8)
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 const v=new T.Vector3(),rgb=new T.Color(),up=new T.Vector3(0,1,0),q=new T.Quaternion(),m=new T.Matrix4(),norm=new T.Matrix3(),f=new T.Matrix4()
 const vec=(x,y,z)=>new T.Vector3(x,y,z),centro=vec(0,0,0),tam=vec(0,0,0)
 let pos=[],nor=[],col=[],ix=[],tramos=[]
 let origenX=0,origenZ=0,giro=0,cosA=1,sinA=0
 function marco(x,z,a=0){
  origenX=x;origenZ=z;giro=a;cosA=cos(a);sinA=sin(a)
  f.makeRotationY(-a).setPosition(x,0,z)
 }
 function pieza(g,x,y,z,w,h,d,c,rot){
  const n=pos.length/3,at=g.attributes
  tramos.push(ix.length)
  m.compose(centro.set(x,y,z),rot||q.identity(),tam.set(w,h,d)).premultiply(f)
  norm.getNormalMatrix(m);rgb.set(c)
  for(let i=0;i<at.position.count;i++){
   v.fromBufferAttribute(at.position,i).applyMatrix4(m)
   pos.push(v.x,v.y,v.z)
   v.fromBufferAttribute(at.normal,i).applyNormalMatrix(norm)
   nor.push(v.x,v.y,v.z);col.push(rgb.r,rgb.g,rgb.b)
  }
  if(g.index)for(const id of g.index.array)ix.push(n+id)
  else for(let j=0;j<at.position.count;j++)ix.push(n+j)
 }
 const caja=(...a)=>pieza(cubo,...a)
 function tuboY(x,y,z,r,h,c){pieza(tubo,x,y,z,2*r,h,2*r,c)}
 function barra(x,y,z,X,Y,Z,r,c){
  v.set(X-x,Y-y,Z-z);const l=v.length()
  if(l<.0001)return
  pieza(tubo,(x+X)/2,(y+Y)/2,(z+Z)/2,2*r,l,2*r,c,q.setFromUnitVectors(up,v.normalize()))
 }
 function impacto(x,z,w,d,h,a=0){
  walls.push([origenX+cosA*x-sinA*z,origenZ+sinA*x+cosA*z,w,d,giro+a,h])
 }
 function poner(nombre,g,material,sombra=true){
  const p=new T.Mesh(g,material);p.name=nombre;p.castShadow=sombra;p.receiveShadow=true
  p.matrixAutoUpdate=false;grupo.add(p);return p
 }
 function terminar(nombre){
  if(!ix.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(ix)
  escalonar(g,tramos)
  poner(nombre,g,mat)
  pos=[];nor=[];col=[];ix=[];tramos=[]
 }
 function lienzo(w,h){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  return cv.getContext('2d')
 }
 function mapa(ctx){
  const t=new T.CanvasTexture(ctx.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
 }
 // Tela de simple torsión con dos brillos distintos. El canal alfa evita
 // modelar miles de hilos en cada sección y conserva los huecos en el GLB.
 const hilo=lienzo(128,128)
 for(const signo of [-1,1])for(let i=-1;i<3;i++){
  const z=i*128
  for(const [color,ancho,d] of [['#244840',7.4,0],[signo===1?'#658878':'#8d9f90',2.2,-2]]){
   hilo.strokeStyle=color;hilo.lineWidth=ancho;hilo.beginPath()
   hilo.moveTo(-2,z-signo*2+d);hilo.lineTo(130,z+130*signo+d);hilo.stroke()
  }
 }
 const red=mapa(hilo)
 red.wrapS=red.wrapT=T.RepeatWrapping
 const tejido=new T.MeshLambertMaterial({map:red,side:T.DoubleSide,alphaTest:.32,alphaToCoverage:true})
 let paramento=[],uv=[],caras=[]
 function alambre(x,y,X,Y,z=0){
  const n=paramento.length/3
  for(const [u,v] of [[x,y],[X,y],[X,Y],[x,Y]]){
   paramento.push(origenX+u*cosA-z*sinA,v,origenZ+u*sinA+z*cosA)
   uv.push(u/.105,v/.126)
  }
  caras.push(n,n+1,n+2,n,n+2,n+3)
 }
 function cerrarRed(nombre){
  if(!caras.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(paramento,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(caras);g.computeVertexNormals()
  poner(nombre,g,tejido,false)
  paramento=[];uv=[];caras=[]
 }
 function cerca(points,cuidada=false){
  let acumulada=0
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[u,v]=points[j],a=atan2(v-z,u-x),l=hypot(u-x,v-z)
   const n=Math.ceil(l/2.98),paso=l/n,top=cuidada?2.135:2.165
   for(let i=0;i<n;i+=6){
    const l1=Math.min(n-i,6)*paso
    marco(x+paso*i*cos(a),z+paso*i*sin(a),a)
    impacto(l1/2,0,l1+.012,.164,top)
    caja(l1/2,.095,0,l1+.02,.444,.157,zocalo)
    caja(l1/2,.318,0,l1+.025,.065,.185,caliza)
    caja(l1/2,.202,0,l1+.015,.012,.16,0x9e8d75)
    alambre(0,.348,l1,top-.026)
    for(const y of [.365,1.204,top-.036])caja(l1/2,y,0,l1+.01,.015,.022,0x4b6a58)
    if(cuidada)barra(0,top-.014,0,l1,top-.014,0,.022,esmalte)
    for(let k=i;k<Math.min(n,i+6);k++){
     const x1=(k-i)*paso
     const fuerte=k===0||k%7===0
     tuboY(x1,1.245,0,fuerte?.049:.036,1.91,verde)
     caja(x1,.155,0,.016,.297,.164,0x897d6a)
     if(cuidada||fuerte){
      tuboY(x1,.386,0,.066,.094,borde)
      tuboY(x1,2.184,0,.055,.073,esmalte)
      pieza(tapa,x1,2.232,0,.105,.044,.105,verde)
      for(const y of [.433,1.211,2.045])tuboY(x1,y,0,.052,.025,metal)
     }
     if((fuerte||k===n-1)&&paso>1.15){
      const s=k===n-1?-1:1,base=k===n-1?x1+paso:x1
      barra(base,1.974,0,base+s*1.092,.361,0,.029,verde)
      tuboY(base+s*1.092,.365,0,.047,.068,borde)
     }
    }
    if(i===0){
     caja(0,.15,0,.208,.352,.208,zocalo)
     caja(0,.334,0,.221,.044,.221,caliza)
    }
    if(i+6>=n&&j===points.length-1){
     tuboY(l1,1.235,0,.048,1.913,verde)
     tuboY(l1,.374,0,.076,.064,borde)
     pieza(tapa,l1,2.208,0,.124,.052,.124,esmalte)
    }
    acumulada+=l1
    if(acumulada>=48){
     terminar('Zócalo y postes');cerrarRed('Malla de rombos');acumulada=0
    }
   }
  }
  terminar('Zócalo y postes');cerrarRed('Malla de rombos')
 }
 // Los pasos de mantenimiento quedan abiertos sobre los ejes T08, T07
 // y T31. No se levanta una barrera invisible en las calles transitables.
 function servicio(A,B,angulo,anguloB=angulo){
  const largo=hypot(B[0]-A[0],B[1]-A[1])*.5-.122
  for(const punto of [A,B]){
   marco(...punto,punto===A?angulo:anguloB)
   tuboY(0,1.129,0,.091,2.36,verde)
   pieza(tapa,0,2.335,0,.202,.084,.202,borde)
   caja(0,.113,0,.324,.37,.324,zocalo)
   for(const h of [.348,1.884]){
    tuboY(0,h,0,.106,.102,metal);caja(.104,h,0,.202,.05,.077,sombra)
   }
   for(const h of [.217,1.103,2.062])caja(.134+largo*.5,h,0,largo,.068,.071,verde)
   for(const x1 of [.135,.134+largo])caja(x1,1.135,0,.067,1.902,.074,verde)
   alambre(.135,.21,.134+largo,2.052)
   barra(.134,.24,0,.125+largo,2.044,0,.027,esmalte)
   caja(.111+largo,1.057,.05,.084,.265,.069,sombra)
   barra(largo-.087,1.104,.094,largo+.12,1.104,.094,.021,metal)
   impacto((largo+.13)*.5,0,largo+.34,.139,2.128)
  }
  terminar('Puerta de servicio');cerrarRed('Malla de la puerta')
 }
 // Límite oeste, desde la última valla de la playa hasta el camino de servicio.
 // El cierre de levante ya comienza en (569.85,134), en levante.js.
 cerca(malla[0])
 servicio(oesteA,oesteB,1.495)
 cerca(malla[1])
 cerca(malla[2],true)
 servicio(torreA,torreB,-1.23,-1.56)
 cerca(malla[3])
 servicio(norteA,norteB,-.354)
 cerca(malla[4])
 // Embocadura pavimentada. Las cercas acompañan los setos, llegan
 // a los pilares del control y dejan paso hacia el jardín de la torre.
 cerca(malla[5],true)
 cerca(malla[6],true)
 // El carril de salida tenía la plataforma de asfalto más ancha que la
 // banda regular de ocho metros. Se salva el borde en torno al lector.
 marco(0,0)
 caja(240.13,.054,188.45,.402,.131,21.786,caliza)
 for(let i=-16;i<22;i++){
  const z=186.27+i*.591
  caja(241.253,.041,z,2.277,.073,.586,i%5===1?0xcebba0:0xd9c8ac)
  for(let k=0;k<3;k++)caja(240.38+k*.566,.079,z,.011,.003,.576,0xb7a58d)
 }
 terminar('Acera del control')
 function pilar(x,z,s){
  marco(x,z)
  const w=s?.475:.575
  caja(0,1.087,0,w,2.356,w,0xd4b394)
  caja(0,.171,0,w+.124,.474,w+.124,zocalo)
  caja(0,.397,0,w+.146,.096,w+.146,caliza)
  for(let j=0;j<18;j++){
   const y=.496+j*.095
   for(const signo of [-1,1]){
    const c=[0xb96c4b,0xc37852,teja,0xc28464,0xb46a4e][(j+signo+3)%5]
    caja(0,y,signo*w*.5,w+.008,.084,.022,c)
    caja(signo*w*.5,y,0,.022,.084,w-.009,c)
    caja(w*signo*(j%2?.21:0),y,signo*(w*.5+.011),.009,.088,.005,0xe2c5a5)
    caja(signo*(w*.5+.011),y,w*signo*(j%2?0:.21),.006,.089,.009,0xe2c5a5)
   }
  }
  for(const [y,b,h,c] of [[2.187,.093,.122,marfil],[2.28,.046,.078,zocalo],[2.356,.181,.091,marfil],[2.423,.074,.047,caliza]])
   caja(0,y,0,w+b,h,w+b,c)
  // Luminaria opalina con collar y tornillos de latón.
  tuboY(0,2.48,0,.159,.068,sombra);tuboY(0,2.545,0,.118,.089,verde)
  tuboY(0,2.588,0,.12,.021,bronce)
  pieza(forma,0,2.764,0,.428,.442,.428,0xfff6d4)
  for(const l of [-1,1])tuboY(l*.125,2.518,0,.012,.023,metal)
  impacto(0,0,w+.106,w+.106,2.935)
 }
 function puerta(x,z,s,peatonal=false){
  const L=peatonal?2.158:4.511
  marco(x+s*(peatonal?.304:.358),z+(peatonal?.21:-.199),peatonal?1.612:-PI/2+s*.118)
  // Paños de tubo rectangular, bisagras con perno, cerradero y rueda.
  const medio=L*.5
  for(const t of [0,L]){
   caja(t,1.214,0,.085,2.128,.093,verde)
   caja(t,2.302,0,.101,.043,.115,borde)
   tuboY(t,2.348,0,.04,.055,bronce)
   pieza(forma,t,2.401,0,.101,.108,.101,bronce)
  }
  for(const h of [.199,.57,.981,1.961,2.216]){
   caja(medio,h,0,L,.077,.081,verde)
   caja(medio,h+.04,0,L,.013,.084,borde)
  }
  const n=Math.round(L/.127)
  for(let i=1;i<n;i++){
   const u=L*i/n
   caja(u,1.298,0,.028,1.84,.031,esmalte)
   caja(u,2.105,0,.052,.129,.054,i%3===0?bronce:borde)
  }
  for(let i=1;i<(peatonal?2:4);i++){
   const u=L*i/(peatonal?2:4)
   caja(u,1.285,0,.063,1.957,.082,verde)
  }
  for(let i=0;i<(peatonal?2:4);i++){
   const w=L/(peatonal?2:4),u=w*(i+.5)
   caja(u,.385,0,w-.048,.326,.065,verde)
   caja(u,.386,0,w-.142,.23,.073,esmalte)
   for(let k=0;k<4;k++)caja(u+(k-1.5)*.167,.381,0,.025,.18,.079,borde)
  }
  for(const y of [.338,1.128,2.124]){
   caja(-.042,y,0,.276,.077,.106,sombra)
   tuboY(-.1,y,0,.071,.168,esmalte)
   tuboY(-.1,y+.109,0,.042,.058,bronce)
   for(const l of [-1,1])pieza(forma,.049,y,l*.056,.03,.034,.021,metal)
  }
  caja(L-.099,.971,0,.185,.31,.095,sombra)
  for(const s of [-1,1]){
   caja(L-.099,1.032,s*.08,.05,.042,.131,metal)
   barra(L-.27,1.026,s*.13,L-.095,1.026,s*.13,.019,bronce)
   pieza(forma,L-.102,.932,s*.056,.038,.06,.021,bronce)
  }
  caja(L-.151,.181,0,.072,.155,.112,sombra)
  barra(L-.151,.144,-.062,L-.151,.144,.062,.069,0x2a3736)
  barra(L-.151,.144,-.073,L-.151,.144,.073,.034,metal)
  for(const k of [-1,1]){
   caja(L-.151,.169,.071*k,.108,.107,.015,esmalte)
   barra(L-.151,.144,.077*k,L-.151,.144,.092*k,.017,bronce)
   for(const y of [.338,1.128,2.124])tuboY(-.1,y-.097,0,.06,.031,metal)
  }
  impacto(medio,0,L+.182,.14,2.313)
 }
 pilar(...izq);pilar(...der);pilar(...paso,true)
 puerta(...izq,1);puerta(...der,-1);puerta(...paso,-1,true)
 terminar('Portones abiertos · pasos de vehículos y peatones')
 // Pasamanos galvanizados y remate del murete antes de las barreras móviles.
 marco(0,0)
 for(const x of [230,239.8]){
  for(const z of [189.3,190.61,191.95,193.29,194.65]){
   tuboY(x,1.099,z,.065,.114,verde);tuboY(x,1.278,z,.027,.369,esmalte)
  }
  barra(x,1.439,189.13,x,1.439,194.88,.031,verde)
  barra(x,1.305,189.13,x,1.305,194.88,.018,borde)
 }
 // Chapas de tope en el suelo y pestillo de los dos batientes.
 caja(234.9,.079,188.577,.35,.016,.198,0x69716b)
 for(const x of [234.817,234.983]){
  tuboY(x,.09,188.572,.036,.014,0x36413d)
  tuboY(x,.098,188.572,.02,.004,0x242d2a)
 }
 // Caras de los lectores orientadas a los vehículos que llegan.
 for(const x of [231.7,235.1,238.4]){
  caja(x,.168,191.83,.409,.184,.453,sombra)
  caja(x,1.314,191.83,.399,.056,.442,borde)
  caja(x,1.102,191.612,.312,.18,.036,0x244439)
  caja(x,1.104,191.588,.171,.035,.02,0xffd764)
  for(const dx of [-.128,.128]){
   caja(x+dx,.701,191.609,.036,.559,.034,0x3e9a73)
   pieza(forma,x+dx,1.104,191.591,.018,.019,.011,metal)
  }
  caja(x,.314,191.609,.345,.033,.026,marfil)
 }
 for(let i=0;i<5;i++){
  const z=189.33+i*1.613
  tuboY(242.614,.476,z,.033,.831,esmalte)
  tuboY(242.614,.153,z,.066,.148,verde)
 }
 for(const h of [.346,.595,.874])barra(242.614,h,189.07,242.614,h,195.843,h===.874?.031:.02,verde)
 impacto(242.614,192.456,.09,6.8,.89)
 // Placas esmaltadas en la cara exterior de los pilares, al lado del paso.
 // Un atlas de rótulos mantiene el texto nítido de cerca en una única llamada.
 const placa=lienzo(1024,512)
 function rect(i,texto,tinte,simbolo){
  const u=(i%2)*512,v=Math.floor(i/2)*256
  placa.save();placa.translate(u,v)
  placa.fillStyle=tinte;placa.fillRect(0,0,512,256)
  placa.strokeStyle='#ffefd2';placa.lineWidth=7;placa.strokeRect(12,12,488,232)
  placa.fillStyle='#ffefd2';placa.textAlign='center';placa.textBaseline='middle'
  placa.font='bold 69px Arial';placa.fillText(texto,256,186,455)
  if(simbolo===0){
   placa.fillStyle='#e75136';placa.beginPath();placa.arc(256,85,58,0,2*PI);placa.fill()
   placa.fillStyle='#fff7e2';placa.fillRect(208,74,96,23)
  }else if(simbolo===1){
   placa.beginPath();placa.moveTo(256,30);placa.lineTo(303,83);placa.lineTo(269,83)
   placa.lineTo(269,139);placa.lineTo(243,139);placa.lineTo(243,83);placa.lineTo(209,83);placa.closePath();placa.fill()
  }else{
   placa.lineCap='round';placa.lineJoin='round';placa.lineWidth=13
   placa.beginPath();placa.arc(264,43,12,0,PI*2);placa.fill()
   placa.beginPath();placa.moveTo(222,94);placa.lineTo(233,70);placa.lineTo(255,66)
   placa.lineTo(276,83);placa.lineTo(297,83);placa.moveTo(254,67);placa.lineTo(247,102)
   placa.lineTo(221,133);placa.moveTo(248,100);placa.lineTo(272,112);placa.lineTo(279,139);placa.stroke()
  }
  placa.restore()
 }
 rect(0,'SALIDA','#216353',0);rect(1,'ENTRADA','#216353',1)
 rect(2,'PEATONES','#216353',2);rect(3,'RECEPCIÓN','#216353',1)
 const g=new T.BufferGeometry(),p=[],tc=[],indices=[]
 function placaFrente(i,x,y,z,w){
  const u=(i%2)*.5,v=i<2?1:.5,h=w/2,k=p.length/3
  caja(x,y,z+.024,w+.026,h+.023,.04,sombra)
  p.push(x+w/2,y+h/2,z,x-w/2,y+h/2,z,x-w/2,y-h/2,z,x+w/2,y-h/2,z)
  tc.push(u+.001,v-.001,u+.499,v-.001,u+.499,v-.499,u+.001,v-.499)
  indices.push(k,k+2,k+1,k,k+3,k+2)
  for(const s of [-1,1])pieza(forma,x+w*.466*s,y,z-.002,.014,.014,.014,bronce)
 }
 // Mirando al sur, la entrada circula a la derecha (x decreciente).
 placaFrente(1,230,1.632,188.434,.51)
 placaFrente(0,239.8,1.632,188.434,.51)
 placaFrente(2,242.61,1.632,188.491,.43)
 placaFrente(3,242.61,1.331,188.491,.43)
 // También deben poder leerse desde el acceso cuando las hojas están abiertas.
 for(const [x,s] of [[230,1],[239.8,-1]]){
  const u=x+s*(.358+4.511*sin(.118)),z=188.581-4.511*cos(.118)
  caja(u,1.534,z-.072,.072,.379,.078,verde)
  for(const h of [1.409,1.652])caja(u,h,z-.102,.528,.026,.032,metal)
  placaFrente(s===1?1:0,u,1.53,z-.16,.681)
  impacto(u,z-.085,.698,.132,1.717)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(tc,2))
 g.setIndex(indices);g.computeVertexNormals()
 poner('Señales del control',g,new T.MeshLambertMaterial({map:mapa(placa)}),false)
 // Garita. Reconstrucción del puesto a partir de la planta del acceso.
 // El mobiliario y el contenido de la mesa son ambientación de verano.
 caja(228.4,.42,196.6,3.6,.84,4.7,0xbfa990)
 caja(228.4,.27,196.6,3.78,.48,4.88,marfil)
 caja(228.4,.819,196.6,3.66,.08,4.77,caliza)
 caja(228.4,2.878,196.6,3.6,.568,4.7,0xd7c8b3)
 caja(228.4,2.88,196.6,3.84,.26,4.94,marfil)
 caja(228.4,3.22,196.6,4.7,.24,5.8,0xe0e0cb)
 caja(228.4,3.171,196.6,4.725,.038,5.82,0x679582)
 caja(228.4,2.585,196.6,3.55,.026,4.67,0x8e876c)
 caja(228.4,1.71,198.882,3.6,1.76,.136,0x9a8b73)
 caja(228.4,1.704,198.958,3.42,1.75,.034,0xe3c99e)
 caja(228.4,1.75,198.979,1.761,1.113,.07,0x496c69)
 for(const x of [226.68,230.12]){
  for(const z of [194.329,196.089,197.798,198.856]){
   caja(x,1.71,z,.147,1.79,.139,marfil)
   caja(x,2.502,z,.156,.186,.153,0xe6dcbf)
  }
  caja(x,1.71,198.328,.148,1.78,1.096,0xc0ad8e)
  caja(x,2.393,196.074,.146,.069,3.65,marfil)
  caja(x,1.177,196.074,.146,.063,3.65,marfil)
  caja(x,.895,196.074,.338,.064,3.63,caliza)
 }
 for(const x of [227.533,229.263]){
  caja(x,2.393,194.277,1.65,.061,.14,marfil)
  caja(x,1.181,194.277,1.65,.061,.14,marfil)
  caja(x,1.715,194.276,.039,1.76,.087,metal)
 }
 caja(228.4,1.731,194.289,.125,1.83,.123,marfil)
 // Ventanillas correderas parcialmente abiertas y visera en el lateral.
 const cristalPos=[],cristalUV=[]
 function luna(x,z,X,Z,y,Y){
  cristalPos.push(x,y,z,X,y,Z,X,Y,Z,x,y,z,X,Y,Z,x,Y,z)
  cristalUV.push(0,0,1,0,1,1,0,0,1,1,0,1)
 }
 luna(226.68,194.29,228.37,194.29,.926,2.58)
 luna(228.429,194.29,230.118,194.29,1.185,2.58)
 luna(226.677,194.32,226.677,197.83,.96,2.58)
 luna(230.12,194.32,230.12,197.83,1.187,2.58)
 luna(230.12,196.087,230.12,197.83,.929,1.193)
 const vidriera=new T.BufferGeometry()
 vidriera.setAttribute('position',new T.Float32BufferAttribute(cristalPos,3))
 vidriera.setAttribute('uv',new T.Float32BufferAttribute(cristalUV,2))
 vidriera.computeVertexNormals()
 const reflejo=lienzo(128,128)
 const banda=reflejo.createLinearGradient(0,64,128,112)
 for(const [x,c] of [[0,'#74abc632'],[.46,'#9cc1c93d'],[.464,'#e1fcff85'],[.505,'#efffff91'],[.51,'#78a8c231'],[.528,'#a8c9d334'],[.535,'#eaf6ff77'],[.548,'#ddf5ff66'],[.556,'#7aacbf32'],[1,'#90c0d145']])banda.addColorStop(x,c)
 reflejo.fillStyle=banda;reflejo.fillRect(0,0,128,128)
 poner('Ventanillas de control',vidriera,new T.MeshPhongMaterial({map:mapa(reflejo),side:T.DoubleSide,transparent:true,opacity:.81,depthWrite:false,shininess:27,specular:0x9eb7b6}),false)
 // Mesa, plano enrollado en los extremos y hoja de turnos sobre el tablero.
 caja(228.544,.928,194.716,3.086,.096,.824,0x896843)
 caja(228.544,.984,194.716,3.087,.019,.826,0xd5b586)
 caja(228.532,1.004,194.654,.879,.009,.488,0xf2e5b7)
 for(const x of [228.102,228.969]){
  barra(x,1.046,194.39,x,1.046,194.924,.047,0xeddfb8)
  barra(x,1.046,194.386,x,1.046,194.93,.031,0x927c56)
 }
 for(let i=0;i<5;i++)caja(228.303+i*.118,1.013,194.632,.09,.005,.238,0x688458)
 caja(229.761,1.511,194.428,.454,.682,.041,0x9b6946)
 caja(229.761,1.497,194.395,.398,.566,.01,0xfffcde)
 caja(229.761,1.777,194.375,.207,.061,.039,metal)
 caja(229.761,1.68,194.38,.354,.047,.009,verde)
 for(let i=0;i<7;i++){
  const y=1.623-.057*i
  caja(229.761,y,194.381,.343,.006,.003,0xb9ae8e)
  caja(229.714+.062*cos(i*2.35),y-.021,194.379,.125,.018,.004,i===3?0xcb623e:0x6a8183)
 }
 for(let i=0;i<6;i++)caja(229.15+i*.073,1.129,194.906,.066,.275+.03*sin(i),.186,[verde,caliza,teja][i%3])
 // Ventilador de sobremesa, con rejilla radial delante del rotor.
 const vx=227.804,vy=1.408,vz=194.633
 pieza(forma,vx,1.031,vz,.356,.079,.269,0x7ca391)
 tuboY(vx,1.206,vz,.035,.347,verde)
 barra(vx,vy,vz-.07,vx,vy,vz+.151,.071,verde)
 const aro=new T.TorusGeometry(.23,.006,5,32)
 for(const dz of [-.082,.066])pieza(aro,vx,vy,vz+dz,1,1,1,metal)
 pieza(aro,vx,vy,vz-.099,.57,.57,.57,metal);aro.dispose()
 for(let n=0;n<16;n++){
  const a=PI*n/8,x=vx+.229*cos(a),y=vy+.229*sin(a)
  barra(vx,vy,vz-.104,x,y,vz-.082,.0038,metal)
  if(n%2===0)barra(x,y,vz-.082,x,y,vz+.066,.0047,metal)
 }
 pieza(forma,vx,vy,vz-.108,.112,.112,.041,marfil)
 const palas=new T.Group()
 palas.position.set(vx,vy,vz-.029);grupo.add(palas)
 const resina=new T.MeshLambertMaterial({color:0x44a1a1})
 for(let i=0;i<3;i++){
  const alpha=i*PI*2/3,b=new T.Mesh(forma,resina)
  b.rotation.z=alpha+.24;b.position.set(.131*cos(alpha),.131*sin(alpha),0)
  b.scale.set(.161,.082,.022);palas.add(b)
 }

 caja(228.4,.109,194.132,3.83,.166,.385,caliza)
 caja(228.4,2.733,193.998,4.027,.142,.721,marfil)
 for(const x of [226.65,228.4,230.15]){
  barra(x,2.557,194.24,x,2.68,193.77,.029,verde)
  caja(x,1.56,194.145,.052,2.161,.055,marfil)
 }
 caja(228.402,.845,194.108,3.63,.092,.295,caliza)
 for(let j=0;j<7;j++)caja(228.4,2.748,193.644+j*.049,4.034,.052,.016,0xe9dcc1)
 terminar('Barandillas y control de acceso')
 // Mástiles en el jardín que bordea el estacionamiento. El número exacto
 // y la sucesión de colores no pueden leerse en la fotografía de 2005.
 const ro=0xd14134,bl=0xfffae7,az=0x34659b,am=0xf5c54a,ve=0x308057
 const banderas=[[ro,am,ro,am,ro,am,ro,am,ro],[ro,am,am,ro],[az,bl,ro],[ro,bl,az],[0x343e45,ro,am],[ve,bl,ro],[0x39464d,am,ro],[ro,bl,ro]]
 const telas=[],tintes=[],carasTela=[]
 for(let i=0;i<banderas.length;i++){
  const x=198.45+i*2.83,z=157.665+i*.454,h=5.543+.131*cos(i*1.84)
  caja(x,.153,z,.319,.353,.319,caliza);tuboY(x,.381,z,.098,.17,verde)
  tuboY(x,h*.5,z,.041,h,0xd1d4c9)
  pieza(forma,x,h+.048,z,.127,.133,.127,bronce)
  barra(x+.085,1.315,z,x+.066,h-.14,z,.006,zocalo)
  caja(x+.068,1.288,z,.04,.143,.044,metal)
  impacto(x,z,.237,.237,h)
  const vertical=i===2||i===5||i===6,b=banderas[i]
  for(let j=0;j<12;j++)for(let k=0;k<(vertical?1:b.length);k++){
   const t=telas.length/3
   rgb.set(vertical?b[Math.floor(j/4)]:b[k])
   for(let [du,dv] of [[0,0],[1,0],[1,1],[0,1]]){
    const u=(j+du)/12,v=vertical?dv:(k+dv)/b.length
    const ola=sin(8*u+i*1.23-v*.594)
    telas.push(x+.057+1.172*u-.032*v,h-.118-.796*v-.211*u+.086*u*ola,z+u*.36+.203*u*ola)
    const s=.908+.089*ola;tintes.push(rgb.r*s,rgb.g*s,rgb.b*s)
   }
   carasTela.push(t,t+1,t+2,t,t+2,t+3)
  }
 }
 const tela=new T.BufferGeometry()
 tela.setAttribute('position',new T.Float32BufferAttribute(telas,3))
 tela.setAttribute('color',new T.Float32BufferAttribute(tintes,3))
 tela.setIndex(carasTela);tela.computeVertexNormals()
 poner('Jardín de las banderas',tela,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 // Seto de hoja perenne detrás del cierre y adelfas en los márgenes de recepción.
 function seto(x,z,X,Z,h,flores=false){
  const n=Math.ceil(hypot(X-x,Z-z)/.713),a=atan2(Z-z,X-x)
  for(let i=0;i<n;i++){
   const u=(i+.5)/n,x1=x+(X-x)*u,z1=z+(Z-z)*u
   marco(x1,z1,a)
   const altura=h*(1+.133*cos(i*.66)+.058*sin(i*3))
   pieza(mata,0,.444*altura,0,1.371,altura*1.177,1.028,0x446630)
   for(let j=0;j<3;j++){
    const l=sin(i*4.29+j*17.67),r=cos(j*32.52+i*12.7)
    pieza(mata,.219*l,altura*(.698+.119*r),.319*r,.964,.611*altura,.656,[0x658442,0x77994c,0x587336][(j+i)%3])
    if(flores&&l>.26)for(let k=0;k<4;k++){
     pieza(mata,.188*l+.066*cos(2.41*k),altura*(.83+.064*k),r*.44,.114,.125,.129,k===2?0xf9c8b3:0xdc715c)
    }
   }
  }
 }
 seto(168,156.61,181.6,156.42,1.47)
 seto(197.49,156.295,217.2,156.918,1.153)
 seto(217.22,156.919,224.74,159.932,1.435)
 seto(225.18,160.31,229.272,172.91,1.31)
 seto(240.95,157,241.43,166.74,1.398)
 seto(241.43,166.74,243.2,177.89,1.31)
 seto(243.33,189.26,243.33,195.39,1.287,true)
 seto(228.15,188.13,226.97,193.02,1.052,true)
 terminar('Mástiles, setos y adelfas')
 for(const g of [cubo,tubo,forma,mata,tapa])g.dispose()
 return {walls,update(t,dt,camera){
  palas.visible=!camera||camera.position.distanceToSquared(palas.position)<26**2
  if(palas.visible)palas.rotation.z=t*9.85
 }}
}
