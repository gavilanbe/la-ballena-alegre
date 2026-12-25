// El género del súper: cada artículo con su envase, su etiqueta y su volumen (los nuevos, en super/genero.js).
// Una malla por artículo, que pasa del estante a la cesta, a la cinta y a la bolsa.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {etiquetas,recetas as nuevas,poses} from './super/genero.js'
const {PI,sin,cos,abs,min,max}=Math
const LADO=1024,ALTO=2048,zonas=[]
const crema='#fff4d7',rojo='#df3327',azul='#16357a',verde='#0f7d6f',amarillo='#fbd21a',negro='#22262c'
export function crearGenero(vestir=m=>m){
 const lienzo=document.createElement('canvas');lienzo.width=LADO;lienzo.height=ALTO
 const g=lienzo.getContext('2d'),mapa=new T.CanvasTexture(lienzo);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=8
 zonas.length=0
 let u=0,v=0,fila=0
 function zona(w,h,dibujo){
  if(u+w>LADO){u=0;v+=fila+4;fila=0}
  const z={x:u,y:v,w,h,dibujo};u+=w+4;fila=max(fila,h);zonas.push(z);return z
 }
 const liso=zona(16,16,()=>{g.fillStyle='#fff';g.fillRect(0,0,16,16)})
 function pintar(){
  for(const {x,y,w,h,dibujo} of zonas){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.textAlign='center';g.textBaseline='middle';dibujo(w,h);g.restore()}
  mapa.needsUpdate=true
 }
 const fondo=(w,h,c)=>{g.fillStyle=c;g.fillRect(-2,-2,w+4,h+4)}
 const letra=(s,x,y,t,c,giro=0,borde='')=>{g.save();g.translate(x,y);g.rotate(giro);g.font=`900 ${t}px Rotulo,Arial`;if(borde){g.lineJoin='round';g.lineWidth=t*.26;g.strokeStyle=borde;g.strokeText(s,0,0)}g.fillStyle=c;g.fillText(s,0,0);g.restore()}
 const punto=(x,y,r,c,ry=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,PI*2);g.fill()}
 const gajo=(x,y,r,c1,c2)=>{punto(x,y,r,c1);punto(x,y,r*.86,'#fff6da');g.fillStyle=c2;for(let i=0;i<8;i++){g.beginPath();g.moveTo(x,y);g.arc(x,y,r*.76,i*PI/4+.07,(i+1)*PI/4-.07);g.fill()}}
 const L={
  agua:zona(260,130,(w,h)=>{fondo(w,h,'#1f6fc4');g.fillStyle='#fff';g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=20)g.lineTo(x,88+12*sin(x*.05));g.lineTo(w,h);g.fill();letra('FONT GROGA',w/2,38,34,'#fff');letra('aigua fresca',w/2,68,20,'#cfeaff');letra('1,5 L',w/2,114,20,'#1f6fc4')}),
  zumo:zona(180,250,(w,h)=>{fondo(w,h,'#ff9b1c');fondo(w,52,verde);letra('SUC',w/2,29,40,'#fff');gajo(w/2,132,60,'#f07a10','#ffa22e');letra('NARANJA',w/2,218,34,'#fff',-.05,'#c9540a')}),
  limonada:zona(260,130,(w,h)=>{fondo(w,h,'#ffe14a');gajo(45,66,38,'#8fbf2e','#d9ec6c');gajo(w-40,30,26,'#8fbf2e','#d9ec6c');letra('LIMÓN',w/2+22,62,46,verde,-.08,'#fff');letra('con gas',w/2+26,104,20,verde)}),
  galletas:zona(260,190,(w,h)=>{fondo(w,h,rojo);g.fillStyle=amarillo;g.fillRect(0,h-26,w,26);punto(182,108,62,'#a85a1d');punto(182,105,60,'#eeb055');for(let i=0;i<12;i++)punto(182+45*cos(i*PI/6),105+45*sin(i*PI/6),4,'#b86f28');letra('María',182,105,30,'#9a531b');letra('GALLETAS',w/2,30,42,'#fff');punto(70,112,44,'#a85a1d');punto(70,109,42,'#e8a548');for(let i=0;i<10;i++)punto(70+30*cos(i*PI/5),109+30*sin(i*PI/5),3,'#b86f28')}),
  cacao:zona(300,130,(w,h)=>{fondo(w,h,amarillo);g.fillStyle=rojo;g.fillRect(0,0,w,16);g.fillRect(0,h-16,w,16);letra('CACAO',w/2,58,60,rojo,-.05,'#fff');letra('del bueno',w/2,99,22,'#5a2c18')}),
  patatas:zona(230,290,(w,h)=>{fondo(w,h,amarillo);g.fillStyle=rojo;g.beginPath();g.moveTo(0,190);g.quadraticCurveTo(w/2,120,w,190);g.lineTo(w,h);g.lineTo(0,h);g.fill();for(const [x,y,r,a] of [[70,212,38,.4],[160,206,40,-.5],[115,236,42,.1]]){g.save();g.translate(x,y);g.rotate(a);punto(0,3,r,'#c8821a',r*.68);punto(0,0,r,'#ffcf55',r*.66);punto(-6,-4,r*.5,'#ffe08a',r*.26);g.restore()}letra('PATATAS',w/2,62,46,rojo,-.06,'#fff');letra('de la churrería',w/2,104,22,azul,-.04);letra('150 g',w/2,276,17,'#fff')}),
  tarrina:zona(300,110,(w,h)=>{fondo(w,h,'#ff8fb0');for(let x=0;x<w;x+=30){g.fillStyle='#fff';g.fillRect(x,0,15,h)}punto(w/2,h/2,96,'#fff',44);letra('Fresa',w/2,46,42,'#e0446f');letra('i nata',w/2,78,22,'#e0446f')}),
  tapa:zona(150,150,(w,h)=>{fondo(w,h,'#fff');punto(75,75,75,'#e0446f');punto(75,75,64,'#ffd5e0');letra('Fresa',75,76,38,'#e0446f',-.12)}),
  chapa:zona(60,60,(w,h)=>{fondo(w,h,'#fff');letra('★',30,32,44,rojo)}),
  ...etiquetas({g,zona,fondo,letra,punto,gajo})
 }
 const material=vestir(new T.MeshLambertMaterial({map:mapa,vertexColors:true,side:T.DoubleSide}))
 let partes,lustre=.3
 const M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion()
 function pon(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,z0=liso){
  let o=geo.index?geo.toNonIndexed():geo
  o.applyMatrix4(M.compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),new T.Vector3(sx,sy,sz)))
  const n=o.attributes.position.count,c=new T.Color(color),a=new Float32Array(3*n),b=new Float32Array(2*n),uv=o.attributes.uv
  for(let i=0;i<n;i++){
   a.set([c.r,c.g,c.b],3*i);b[2*i]=lustre
   if(z0===liso)uv.setXY(i,8/LADO,1-8/ALTO)
   else uv.setXY(i,(z0.x+uv.getX(i)*z0.w)/LADO,1-(z0.y+(1-uv.getY(i))*z0.h)/ALTO)
  }
  o.setAttribute('color',new T.BufferAttribute(a,3));o.setAttribute('acabado',new T.BufferAttribute(b,2));partes.push(o);return o
 }
 const caja=(c,x,y,z,w,h,d,...r)=>pon(new T.BoxGeometry(w,h,d),c,x,y,z,...r)
 const bola=(c,x,y,z,a,b=a,d=a,rx=0,ry=0,rz=0,k=20)=>pon(new T.SphereGeometry(1,k,Math.ceil(k*.6)),c,x,y,z,rx,ry,rz,a,b,d)
 const torno=(c,pares,n=26)=>pon(new T.LatheGeometry(pares.map(p=>new T.Vector2(...p)),n),c)
 const toro=(c,x,y,z,r,t,rx=PI/2,ry=0,rz=0,arco=2*PI)=>pon(new T.TorusGeometry(r,t,10,34,arco),c,x,y,z,rx,ry,rz)
 // Etiqueta pegada a un envase redondo, centrada al frente
 const pega=(z,r,y,h,arco=2.5,r2=r,c='#fff')=>{for(const f of [0,PI])pon(new T.CylinderGeometry(r2,r,h,20,1,true,-arco/2,arco),c,0,y,0,0,f,0,1,1,1,z)}
 const cara=(z,x,y,q,w,h)=>{pon(new T.PlaneGeometry(w,h),'#fff',x,y,q,0,0,0,1,1,1,z);pon(new T.PlaneGeometry(w,h),'#fff',x,y,-q,0,PI,0,1,1,1,z)}
 const curva=(c,puntos,r,n=26,q=9)=>pon(new T.TubeGeometry(new T.CatmullRomCurve3(puntos.map(p=>new T.Vector3(...p))),n,r,q),c)
 function botella(vidrio,tapon,z,r=.052,h=.3){
  lustre=1;torno(vidrio,[[0,0],[r*.8,0],[r,.012],[r,h*.55],[r*.9,h*.66],[r*.42,h*.82],[r*.36,h*.86],[r*.36,h*.93],[0,h*.93]])
  pon(new T.CylinderGeometry(r*.44,r*.44,h*.085,18),tapon,0,h*.945,0)
  toro('#ffffff',0,h*.60,0,r*.965,.0022)
  lustre=.35;pega(z,r+.001,h*.32,h*.32)
 }
 // Cuánto brilla cada cosa: el pan nada, la fruta un poco, la lata y el plástico mucho.
 const LUSTRE=[.10,.30,.28,.5,1,.2,.18,.55,.55,.85,.7,.35,.12,.35,1,.65,.9,.4]
 const recetas=[
  // 0 Barra de pan, con sus cortes
  ()=>{bola('#d98e36',0,.2,0,.042,.21,.038);bola('#e9ac52',0,.2,.007,.036,.19,.034)
   for(let i=-2;i<=2;i++)bola('#ffe3a6',.002,.2+i*.066,.036-abs(i)*.003,.03,.012,.007,0,0,.55,12)},
  // 1 Cruasán
  ()=>{for(let i=-3;i<=3;i++){const a=i*.42,k=1-abs(i)*.2;bola(i%2?'#c26f26':'#e29a42',.082*sin(a),.03+.012*k,.075-.082*cos(a),.03*k+.007,.034*k+.004,.046*k+.004,0,-a,0,16)}},
  // 2 Melocotón
  ()=>{bola('#ffa14d',-.004,.052,0,.052,.05,.053);bola('#f2653e',.018,.056,.012,.038,.042,.042);toro('#d9572f',-.002,.055,0,.0505,.0012,0,.5,0)
   curva('#6b4526',[[0,.098,0],[.004,.113,0],[.012,.122,0]],.0035,6);bola('#5d9c33',.034,.115,.004,.028,.004,.013,.2,.3,.3,12)},
  // 3 Sandía, con una tajada delante
  ()=>{bola('#3f8f3a',0,.098,0,.112,.098,.1);for(let i=0;i<9;i++){const o=new T.TorusGeometry(.1005,.0052,6,30,PI*.94);pon(o,'#1f5f2c',0,.098,0,0,i*PI/9*2,PI/2*.06,1.115,.978,1)}
   curva('#6d5a2c',[[0,.193,0],[.01,.209,0],[.026,.211,.004]],.005,8)
   const m=(c,r,d,z)=>{const s=new T.Shape();s.absarc(0,0,r,PI,2*PI);pon(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:22}),c,.045,.082,z,-.16,.1,.08)}
   m('#3f8f3a',.08,.026,.1);m('#f6f2cf',.075,.028,.099);m('#f0384a',.069,.030,.098)
   for(const [x,y] of [[-.036,-.018],[-.012,-.034],[.014,-.034],[.036,-.017],[0,-.014]])bola(negro,.045+x,.084+y,.136-y*.16,.0032,.0055,.003,0,0,x*9,8)},
  // 4 Agua
  ()=>botella('#7fd0f2','#1f6fc4',L.agua),
  // 5 Zumo en cartón, con tapón
  ()=>{caja('#ff9b1c',0,.1,0,.1,.2,.078);const s=new T.Shape();s.moveTo(-.039,0);s.lineTo(.039,0);s.lineTo(.004,.046);s.lineTo(-.004,.046)
   pon(new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false}),'#ffb648',-.05,.2,0,0,PI/2,0);caja('#fff1cd',0,.254,0,.1,.02,.007)
   pon(new T.CylinderGeometry(.015,.015,.018,18),verde,0,.229,.027,.84);cara(L.zumo,0,.1,.0395,.098,.198)},
  // 6 Galletas
  ()=>{caja(rojo,0,.075,0,.2,.15,.062);caja(amarillo,0,.075,0,.202,.012,.064);cara(L.galletas,0,.075,.0325,.199,.149)},
  // 7 Cacao en bote
  ()=>{pon(new T.CylinderGeometry(.056,.056,.15,30),'#6b3520',0,.075,0);pon(new T.CylinderGeometry(.059,.059,.024,30),amarillo,0,.158,0);pon(new T.CylinderGeometry(.05,.05,.006,30),'#ffe88a',0,.172,0);toro('#4d2413',0,.006,0,.0555,.004);pega(L.cacao,.0572,.077,.108,2.7)},
  // 8 Pala y cubo
  ()=>{torno('#12a99b',[[0,.004],[.058,0],[.066,.01],[.084,.13],[.088,.13],[.088,.142],[.08,.142],[.062,.014],[0,.012]]);toro(amarillo,0,.139,0,.0865,.006)
   toro('#fff4d7',0,.13,0,.088,.004,.35,0,0,PI);for(let i=0;i<5;i++){const a=(i-2)*.55;pon(new T.CircleGeometry(.013,5),amarillo,.0762*sin(a),.072,.0762*cos(a),-.14,a,0)}
   curva(rojo,[[.02,.03,0],[.05,.15,0],[.074,.25,0]],.0085,10);toro(rojo,.081,.279,0,.02,.0075,0,0,0);bola(rojo,.012,.045,0,.03,.045,.012,0,0,-.25)},
  // 9 Pelota de playa
  ()=>{for(let i=0;i<6;i++)pon(new T.SphereGeometry(.105,9,18,i*PI/3,PI/3),['#ef4b3a','#fffbe8','#1f8fd0','#fffbe8','#ffc52e','#fffbe8'][i],0,.105,0,.55,0,.42)
   bola('#fff',0,.105,0,.001);pon(new T.CylinderGeometry(.018,.018,.004,20),'#fffbe8',-.0365,.187,.0508,.55,0,.42)},
  // 10 Polo de naranja, con un mordisco de escarcha
  ()=>{caja('#e3b47a',0,.035,0,.022,.08,.009);const s=new T.Shape();s.moveTo(-.036,0);s.lineTo(.036,0);s.lineTo(.036,.1);s.absarc(0,.1,.036,0,PI);s.lineTo(-.036,0)
   pon(new T.ExtrudeGeometry(s,{depth:.02,bevelSize:.005,bevelThickness:.005,bevelSegments:3,curveSegments:16}),'#ff8a1f',0,.068,-.01)
   for(const x of [-.016,.016])caja('#ffb457',x,.124,.016,.0085,.085,.003);bola('#ffd9a0',.02,.197,.004,.012,.01,.012,0,0,0,10)},
  // 11 Cucurucho
  ()=>{pon(new T.ConeGeometry(.041,.13,24,1,true),'#e0a04c',0,.067,0,PI);for(let i=0;i<7;i++){const a=i*PI*2/7;for(const d of [-1,1])curva('#b8742c',[[.0005,.006,0],[.0215*cos(a),.068,.0215*sin(a)],[.0415*cos(a+d*.6),.13,.0415*sin(a+d*.6)]],.0013,8)}
   toro('#c98638',0,.131,0,.04,.005);bola('#fff3d6',0,.155,0,.044,.04,.044);bola('#8a4a2c',0,.196,0,.036,.032,.036);bola(rojo,.004,.236,0,.012);curva('#7a2a1c',[[.004,.246,0],[.012,.262,0]],.0018,4)},
  // 12 Ensaimada, con su nieve de azúcar
  ()=>{const p=[];for(let i=0;i<=70;i++){const a=i*.265,r=.011+.0052*a;p.push([r*cos(a),.026+.018*(1-i/70),r*sin(a)])}curva('#d98b38',p,.0155,150)
   for(let i=0;i<=62;i+=1){const a=i*.29,r=.011+.0052*a;bola(i%3?'#fffaf0':'#f7e6c8',r*cos(a),.0405+.018*(1-a/18.5),r*sin(a),.0125,.0035,.0095,0,-a,0,8)}},
  // 13 Plátanos
  ()=>{for(let i=-1;i<=1;i++){const a=i*.62,l=1-.06*abs(i)
    // Cada plátano es un tubo curvo que se afila hacia las puntas.
    const ptos=[];for(let k=0;k<=6;k++){const s=k/6;ptos.push(new T.Vector3(sin(a)*(.006+.078*sin(s*PI*.86)),.182-.172*s*l,cos(a)*(.006+.078*sin(s*PI*.86))-.03))}
    const c=new T.CatmullRomCurve3(ptos),geo=new T.TubeGeometry(c,24,.0215,6),q=geo.attributes.position,eje=new T.Vector3(),v=new T.Vector3()
    for(let n=0;n<q.count;n++){const s=Math.floor(n/7)/24;c.getPointAt(min(1,s),eje);v.fromBufferAttribute(q,n).sub(eje).multiplyScalar(min(1,.36+s*3.4)*min(1,.3+(1-s)*4.6)).add(eje);q.setXYZ(n,v.x,v.y,v.z)}
    geo.computeVertexNormals();const o=pon(geo,'#ffd42e'),col=o.attributes.color,h=o.attributes.position
    for(let n=0;n<col.count;n++){const y=h.getY(n);if(y<.026)col.setXYZ(n,.13,.08,.02);else if(y>.158)col.setXYZ(n,.38,.42,.05)}
   }pon(new T.CylinderGeometry(.011,.014,.032,9),'#8a7a2a',0,.188,-.026)},
  // 14 Limonada
  ()=>botella('#cfe85a',amarillo,L.limonada),
  // 15 Patatas fritas: bolsa inflada con sus dos cierres
  ()=>{const o=new T.PlaneGeometry(.17,.215,14,14),q=o.clone();for(const [m,s] of [[o,1],[q,-1]]){const p=m.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/.085,y=p.getY(i)/.1075;p.setZ(i,s*.034*Math.pow(max(0,(1-x**4)*(1-y**4)),.6));p.setX(i,p.getX(i)*(1-.05*(1-y*y)))}}
   q.rotateY(0);const uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));o.computeVertexNormals();q.computeVertexNormals()
   for(const m of [o,q])pon(m,'#fff',0,.1175,0,0,0,0,1,1,1,L.patatas)
   for(const y of [.008,.227])caja('#e9e4d2',0,y,0,.168,.016,.004)},
  // 16 Flotador a rayas, puesto de pie
  ()=>{for(let i=0;i<8;i++)pon(new T.TorusGeometry(.08,.033,14,8,PI/4),i%2?'#fffbe8':'#1f8fd0',0,.113,0,0,0,i*PI/4);bola(amarillo,.0,.113+.113,.012,.008,.01,.008)},
  // 17 Tarrina de fresa
  ()=>{torno('#ff8fb0',[[0,0],[.047,0],[.06,.085],[.064,.085],[.064,.092],[0,.092]]);pon(new T.CylinderGeometry(.0605,.0478,.08,30,1,true),'#fff',0,.043,0,0,0,0,1,1,1,L.tarrina)
   pon(new T.CylinderGeometry(.066,.066,.012,30),'#e0446f',0,.095,0);const t=new T.CircleGeometry(.062,30);pon(t,'#fff',0,.1016,0,-PI/2,0,0,1,1,1,L.tapa);caja('#e3b47a',.03,.106,.01,.018,.005,.09,0,.6,0)},
 ]
 for(const [i,f] of Object.entries(nuevas({pon,caja,bola,torno,toro,pega,cara,curva,botella,brillo:v=>{lustre=v}},L)))recetas[i]=f
 // Escala de escaparate, giro de reposo y altura del giro: la barra va tumbada.
 const pose={0:{e:1.12,rz:-PI/2+.05,rx:0,y:.043},1:{e:1.45},2:{e:1.35},3:{e:1.12},4:{e:1.05},5:{e:1.1},6:{e:1.12},7:{e:1.18},8:{e:1.1},9:{e:1.18},10:{e:1.35},11:{e:1.15},12:{e:1.35,rx:.42,y:.045},13:{e:1.25},14:{e:1.05},15:{e:1.12},16:{e:1.12},17:{e:1.45},...poses}
 const mallas=recetas.map((f,i)=>{
  partes=[];lustre=LUSTRE[i]??.3;f()
  for(const p of partes)for(const k of Object.keys(p.attributes))if(!['position','normal','uv','color','acabado'].includes(k))p.deleteAttribute(k)
  const geo=mergeGeometries(partes);geo.computeBoundingBox();partes=null
  const m=new T.Mesh(geo,material),b=geo.boundingBox
  m.name='Género · '+i;m.castShadow=true;m.visible=false;m.userData.nivelFijo=true
  m.userData.pose={e:1,rx:0,ry:0,rz:0,y:0,...pose[i]}
  m.userData.id=i;m.userData.caja=b
  m.userData.caben=min(1,.2/(b.max.y-b.min.y),.135/(b.max.x-b.min.x),.135/(b.max.z-b.min.z))
  return m
 })
 pintar();document.fonts?.ready.then(()=>document.fonts.load('900 40px Rotulo')).then(pintar)
 return mallas
}
