import {materiaAseos,salas,cenefa,cenefa2,hilada,AZULEJO,TERRAZO,ROTULO,LOZA,CROMO,PINTURA,LAMAS,CHAPA,LUZ,MADERA,ESPEJO,LISO,LADRILLO,PIEDRA} from './luz-aseos.js'
import {pintarPlacas} from './ceramica.js'
import {espejosDeAseo} from './espejos.js'
import {loza,hueco,lavabo as L1,pila as P1} from './porcelana.js'
import {griferia,bocas,agarres,ducha as D,cadena as K,eslabon,tirador,brazoCisterna} from './griferia.js'
import {torno,tubo,cajon,unir,poner,geometria,superelipse} from './formas.js'
import {tapaVista} from './entradas.js'
import {escalonar} from './detalle.js'
import * as T from 'three'
import {cota} from './relieve.js'
import {WC2,pilaLarga,cabinaSecreta} from './vivo/escondite/aseo.js'

// Los seis emplazamientos se basan en el croquis archivado y los vuelos.
// La asignación de los detalles a cada edificio y el reparto de cabinas
// son interpretativos. Véanse oeleboele 71–77, 87, 93, 100–104, 109–110,
// 119–122, 129–130, 163–173 y la galería del camping «Sanitarios».
const {sin,cos,PI:pi,abs,floor}=Math
const plots=[
// id, centro, giro (plano), anchura, fondo, altura del pavimento, peldaños por lado
 [1,141,292,-.11,24.5,14.4,.396,3],
 [2,241,361.69,pi-.077,18.3,7.57,.14,0],
 [3,293,251,-.09,19.5,15.4,.466,4],
 [4,413,324,.03,14.44,24.35,.372,3],
 [5,468,174,pi-.03,19.3,29,.415,3],
 [6,581,313.23,.991,17,15,.139,0],
 [7,172.6,421.53,0,4.92,6.42,.112,0]
]
const floors=plots.map(([id,x,z,a,w,d,h,n])=>({x,z,c:cos(a),s:sin(a),w:w*.5,d:d*.5,h,n}))
export function sueloAseos(x,z) {
  for(const p of floors) {
    if(abs(x-p.x)>18||abs(z-p.z)>18)continue
    const u=abs((x-p.x)*p.c+(z-p.z)*p.s)
    const v=abs((z-p.z)*p.c-(x-p.x)*p.s)
    if(u<=p.w && v<=p.d) return p.h
    if(p.n && u<=p.w-.47 && v>=p.d && v<p.d+p.n*.36)
      return p.h-(floor((v-p.d)/.36)+1)*(p.h-.07)/(p.n+1)
  }
  return null
}

export const jardin=[]
const sueloJardin=cota
const PAPEL='#f6a9b4'
const cream='#f7edce', white='#fffdf0', sun='#fff4c6', concrete='#d5c6ae', iron='#495758', chrome='#9ea9a4'
const enamel='#fffef5', deep='#213e42', teak='#8a5234', blue='#6899a7', brown='#634531'
function signs() {
  const cv=document.createElement('canvas'), c=cv.getContext('2d')
  cv.width=1024;cv.height=1024
  c.textAlign='center'
  c.textBaseline='middle'
  pintarPlacas(c)
  for(let n=0;n<6;n++) {
    c.fillStyle='#26594e';c.fillRect(0,384+n*96,320,96)
    c.strokeStyle='#ecd8a2';c.lineWidth=2;c.strokeRect(6,390+n*96,308,84)
    c.fillStyle='#fffbda';c.font='bold 60px Georgia';c.fillText('WC  '+(n+1),160,436+n*96)
  }
  c.fillStyle='#fff8e4';c.fillRect(0,960,1024,64)
  c.fillStyle='#483833'; c.font='bold 43px Georgia';c.fillText('LAVANDERÍA   ·   LAVERIE',512,992,820)
  c.fillStyle='#477350';c.fillRect(525,4,190,190)
  c.fillStyle='#fffbdf';c.font='bold 65px Georgia';c.fillText('WCH',620,103)
  c.fillStyle='#f6ead1';c.fillRect(526,220,460,175)
  c.fillStyle='#366460';c.font='bold 35px sans-serif';c.fillText('BUGADERIA',756,269)
  c.font='26px sans-serif';c.fillText('LAVADO   ·   LAVAGE',756,319)
  c.fillText('WASHING   ·   WÄSCHE',756,355)
  let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}

export function crearAseos(scene) {
  const espejos=espejosDeAseo(scene),placas=[],piezas=loza(),grifos=griferia(),cabinas=[],pilas=[],inodoros=[]
  let bloque
  const walls=[], rooms=[], duchas=[], streams=[], drums=[], lavabos=[], maquinas=[]
  const {material,sombra,listo}=materiaAseos(scene,signs())
  const cube=new T.BoxGeometry(1,1,1), disk=new T.CylinderGeometry(.5,.5,1,16)
  const stone=new T.IcosahedronGeometry(.5,0), tube=new T.CylinderGeometry(.5,.5,1,8)
  const quad=new T.PlaneGeometry(1,1)
  let X,Z,Y,A,C,S,batches,ox,oz,angle,id,brick,frameColor,near,tejados,loteTejado,mandos
  const palette=new Map()
  function frame(x,z,a,fn) {
    const bx=ox,bz=oz,b=angle
    ox+=x*cos(b)-z*sin(b);oz+=z*cos(b)+x*sin(b);angle+=a
    fn()
    ox=bx;oz=bz;angle=b
  }
  function punto(x,z){
    const u=ox+x*cos(angle)-z*sin(angle),v=oz+z*cos(angle)+x*sin(angle)
    return {x:X+u*C-v*S,z:Z+u*S+v*C,a:A+angle,base:Y,id}
  }
  function wall(x,z,w,d,a=0,h=2.52,vuelo=0) {
    const u=ox+x*cos(angle)-z*sin(angle),v=oz+z*cos(angle)+x*sin(angle)
    sombra(id,u,v,w,d,angle+a,h<1.14?.7:1,vuelo)
    walls.push([X+u*C-v*S,Z+u*S+v*C,w,d,A+angle+a,Y+h])
  }
  // Un canto redondo no frena de frente: quien lo roza se desliza hacia el hueco.
  function canto(x,z,r,h){wall(x,z,2*r,2*r,0,h);walls.at(-1).push(true)}
  // Un vértice guarda posición, tinte, acabado y la medida dentro de la pieza.
  // uv: cuatro números son un recorte del atlas de rótulos; dos, un valor fijo.
  function add(g,x,y,z,w,h,d,c,mat=0,a=0,tilt=0,roll=0,uv=null) {
    const batch=batches[loteTejado||(near?1:0)]??={p:[],c:[],i:[],uv:[],inicios:[]}
    batch.inicios.push(batch.i.length)
    const n=batch.p.length/3, at=g.attributes.position,U=g.attributes.uv
    if(!palette.has(c))palette.set(c,new T.Color(c))
    const col=palette.get(c)
    const x0=ox+x*cos(angle)-z*sin(angle), z0=oz+z*cos(angle)+x*sin(angle)
    const ca=cos(a+angle),sa=sin(a+angle),ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll)
    const mate=mat===LISO||mat===LADRILLO
    for(let i=0;i<at.count;i++) {
      const px=at.getX(i)*w, py=at.getY(i)*h, pz=at.getZ(i)*d
      const xx=px*cr-py*sr, yy=px*sr+py*cr
      const zz=pz*ct+yy*st
      batch.p.push(x0+xx*ca-zz*sa,y+yy*ct-pz*st,z0+zz*ca+xx*sa)
      // Sombra suave en la base de las piezas y remate más claro.
      const ground=y+yy*ct-pz*st
      let light=mate?(.71+.28*Math.min(1,Math.max(0,ground/.88))):1
      if(g===cube&&mat===0&&d<.25&&h<.2)light*=i>=12&&i<16?.71:i<8?.94:1
      if(g.attributes.luz)light*=g.attributes.luz.getX(i)
      const tinte=v=>Math.round(255*Math.sqrt(Math.min(1,Math.max(0,v*light))))
      batch.c.push(tinte(col.r),tinte(col.g),tinte(col.b),mat*15)
      if(uv?.length===4)batch.uv.push((uv[0]+U.getX(i)*uv[2])/1024,1-(uv[1]+(1-U.getY(i))*uv[3])/1024)
      else if(uv)batch.uv.push(uv[0],uv[1])
      else if(g===cube)batch.uv.push((U.getX(i)-.5)*(i<8?d:w),(U.getY(i)-.5)*(i>=8&&i<16?d:h))
      else batch.uv.push(0,0)
    }
    if(g.index) for(const j of g.index.array)batch.i.push(n+j)
    else for(let j=0;j<at.count;j++)batch.i.push(n+j)
  }
  function montar({p,c,uv,i,inicios}){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('tinte',new T.BufferAttribute(new Uint8Array(c),4,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(i);g.computeVertexNormals()
    if(inicios)escalonar(g,inicios)
    return g
  }
  // Los mandos del agua fría van sueltos, para que gire el que se usa.
  function hornearMando(partes){
    const q={p:[],c:[],uv:[],i:[]}
    for(const [g,c,mat] of partes){
      const n=q.p.length/3,v=g.attributes.position,l=g.attributes.luz,col=new T.Color(c)
      for(let j=0;j<v.count;j++){
        q.p.push(v.getX(j),v.getY(j),v.getZ(j));q.uv.push(0,0)
        const k=l?l.getX(j):1;for(const w of [col.r,col.g,col.b])q.c.push(Math.round(255*Math.sqrt(Math.min(1,w*k))))
        q.c.push(mat*15)
      }
      for(const j of g.index.array)q.i.push(n+j)
    }
    return montar(q)
  }
  const plata='#dfe5e6',tiposMando={
    uve:hornearMando([[grifos.pomo,plata,CROMO],[grifos.punto,'#2f74b5',PINTURA]]),
    mono:hornearMando([[grifos.palanca,plata,CROMO]]),
    pared:hornearMando([[grifos.lenteja,plata,CROMO],[grifos.puntoPila,'#2f74b5',PINTURA]]),
    bola:hornearMando([[piezas.globo,'#fffdf6',LOZA],[piezas.boquilla,plata,CROMO]]),
    jabon:hornearMando([[pastilla(),'#a9bd72',LOZA]]),
    azul:hornearMando([[grifos.pomoDucha,plata,CROMO],[tapaPomo(),'#2f74b5',PINTURA]]),
    rojo:hornearMando([[grifos.pomoDucha,plata,CROMO],[tapaPomo(),'#c23b2c',PINTURA]]),
    rosa:hornearMando([[pastilla(.070,.024,.044),'#f0b9b4',PINTURA]]),
    // El rollo rosa, con la marca de cada vuelta para que se le vea girar, y la tira que cuelga.
    rollo:hornearMando([[unir([torno([[.019,-.047],[.0505,-.0475],[.0525,-.045],[.0525,.045],[.0505,.0475],[.019,.047]],26),poner(0,0,0,pi/2)]),PAPEL,LISO],
      [unir([torno([[.0192,.047],[.0188,-.047]],14),poner(0,0,0,pi/2)]),'#b79a72',LISO],
      [unir(...[.2,2.3,4.3].map(g=>[cajon(.0016,.0075,.0905,.0005,1),poner(.0522*cos(g),.0522*sin(g),0,0,0,g)])),'#d98a96',LISO]]),
    tira:hornearMando([[unir([cajon(.0016,.114,.090,.0005,1),poner(-.0526,-.057,0)]),PAPEL,LISO]]),
    // La tira que se estira con la mano: diecisiete filas, por las dos caras.
    cinta:hornearMando([[cinta(),PAPEL,LISO]]),
    // El brazo de la cisterna y la cadena con su tirador, colgando del cero.
    palanca:hornearMando([[brazoCisterna(),plata,CROMO]]),
    cadena:hornearMando([[unir(...Array.from({length:36},(_,i)=>[eslabon(),poner(0,-.014-i*K.paso,0,0,i%2*pi/2)])),'#b4bcbd',CROMO],...mango(-K.largo+.004)]),
    eslabon:hornearMando([[eslabon(),'#b4bcbd',CROMO]]),mango:hornearMando(mango(0)),
    charco:hornearMando([[charco(),'#c9e9f0',LOZA]])
  }
  function tapaPomo(){return unir([torno([[.0145,0],[.013,.0014],[0,.0018]],14),poner(0,.0375,0)])}
  function cinta(){
    const p=[],i=[],n=17
    for(const c of [0,1])for(let k=0;k<n;k++){for(const s of [-1,1])p.push(0,-k*.01,s*.045);if(k){const a=c*n*2+k*2-2;i.push(...(c?[a,a+1,a+2,a+1,a+3,a+2]:[a,a+2,a+1,a+1,a+2,a+3]))}}
    return geometria(p,i,Array(n*4).fill(1))
  }
  function mango(y){const {madera,metal}=tirador();return [[unir([madera,poner(0,y,0)]),'#a9652f',PINTURA],[unir([metal,poner(0,y,0)]),plata,CROMO]]}
  // El agua quieta de un inodoro, a ras de la loza.
  function charco(){
    const N=32,[a,c,zc]=hueco(.262),p=[0,0,zc],i=[]
    for(let j=0;j<N;j++){const [x,z]=superelipse(a+.003,c+.003,2.15,j/N*2*pi);p.push(x,0,zc+z);i.push(0,1+(j+1)%N,1+j)}
    return geometria(p,i,Array(N+1).fill(1))
  }
  // Pastilla gastada por el uso, con la marca hundida.
  function pastilla(w=.078,h=.027,d=.047){return unir(cajon(w,h,d,.0115,3),[cajon(w*.56,.003,d*.42,.0012,1),poner(0,h/2-.0008,0),.84])}
  function mando(tipo,x,z,M){
    const u=ox+x*cos(angle)-z*sin(angle),v=oz+z*cos(angle)+x*sin(angle)
    const m=poner(u,0,v,0,-angle).multiply(M),l=mandos[tipo]??=[]
    l.push(m);return {tipo,i:l.length-1,m,bloque}
  }
  const b=(...args)=>add(cube,...args)
  const tub=(x,y,z,w,h,c,d=w,tilt=0,mat=0)=>add(disk,x,y,z,w,h,d,c,mat,0,tilt)
  const pipe=(x,y,z,w,h,c,d=w,tilt=0,mat=0)=>add(tube,x,y,z,w,h,d,c,mat,0,tilt)
  function plaque(x,y,z,w,h,uv,a=0){
    frame(x,z,a,()=>{
      b(0,y,0,w+.022,h+.022,.032,'#6c5342')
      add(quad,0,y,.018,w,h,1,white,4,0,0,0,uv)
    })
  }
  const wc=(x,y,z,a=0)=>plaque(x,y,z,.98,.3,[2,386+96*(id-1),316,92],a)
  function icon(x,y,z,k,a=0){
    // Dos columnas de tres azulejos, sujetos a la fábrica con mortero.
    frame(x,z,a,()=>{
      const u=id===2?.223:.209
      const foto=id===1?(k?167:166):id===2?(k?102:103):null
      placas.push({...punto(0,.028),y:y+Y,k,foto})
      b(0,y,-.009,2*u+.012,3*u+.012,.039,'#66513b')
      b(0,y,.009,2*u+.002,3*u+.002,.011,'#c7af84')
      for(let j=0;j<3;j++)for(let i=0;i<2;i++){
        const X=(i-.5)*u,Y=y+(1-j)*u
        b(X,Y,.016,u-.002,u-.002,.009,'#d7c189')
        add(quad,X,Y,.0215+.0004*((i+j)%3),u-.002,u-.002,1,'#fffdf6',4,0,0,0,[k*256+i*128+.65,j*128+.65,126.7,126.7])
      }
    })
  }
  function partition(x,z,w,d,c=brick,mat=1,h=2.54) {
    b(x,h/2,z,w,h,d,c,mat)
    wall(x,z,w,d,0,h)
  }
  function screen(x,z,w,h,col,a=0,cell=.209){
    frame(x,z,a,()=>{
      const rows=Math.round(h/cell),cols=Math.round(w/cell)
      for(let i=0;i<=cols;i++)b(i*w/cols-w/2,h/2,0,.045,h,.148,col)
      for(let j=0;j<=rows;j++)b(0,j*h/rows,0,w+.048,.044,.16,col)
      wall(0,0,w+.052,.158,0,h)
    })
  }
  // Las plantas van con el resto del jardín, no con la obra.
  function bush(x,z,r,flowers=false){
    const q=punto(x,z),k=Math.abs(sin(q.x*9.7+q.z*5.1))
    jardin.push({g:'copa.mata'+(k>.5?1:0),x:q.x,y:sueloJardin(q.x,q.z),z:q.z,w:r*1.08,h:r*1.02,a:k*30,c:['#5a7a38','#4e6e33','#668a42'][floor(k*2.99)]})
    if(flowers)for(let i=0;i<9;i++){
      const a=i*2.4+k,d=r*(.3+.3*((i*.618)%1))
      jardin.push({g:'corola',x:q.x+cos(a)*d,y:r*(1.12-.62*(d/r)**1.5)+(sueloJardin(q.x,q.z)),z:q.z+sin(a)*d,w:.085,h:.085,a,c:['#ef654a','#f7a382','#f5e4ad','#d6464a'][i%4]})
    }
  }
  function agave(x,z,r) {
    const q=punto(x,z),k=Math.abs(sin(q.x*3.7+q.z*8.1))
    jardin.push({g:'crasa.'+(k>.5?'azul':'jaspe')+floor(k*2.99),x:q.x,y:sueloJardin(q.x,q.z),z:q.z,w:r*.92,h:r*.96,a:k*20})
  }
  function bin(x,z){
    if(id===6){
      tub(x,.41,z,.397,.821,enamel)
      tub(x,.811,z,.441,.08,'#275e83')
      add(stone,x,.86,z,.425,.255,.425,enamel)
      b(x,.866,z+.188,.242,.067,.034,deep)
    }else{
      tub(x,.42,z,.44,.84,'#424d48');tub(x,.87,z,.49,.079,iron)
      tub(x,.918,z,.389,.035,'#263f41')
    }
    wall(x,z,.43,.43,0,.91)
  }
  // Griferías, desagües, espejos, piletas y aparatos de las cabinas.
  // Los elementos se dibujan mirando al +z local.
  const bowl=new T.LatheGeometry([new T.Vector2(.208,-.5),new T.Vector2(.325,-.41),new T.Vector2(.428,-.22),new T.Vector2(.491,.26),new T.Vector2(.492,.5)],18)
  const pon=(g,x,y,z,c,mat=LOZA,sx=1)=>add(g,x,y,z,sx,1,1,c,mat)
  const caliente=unir([grifos.pomo,grifos.mandos.caliente]),rojo=unir([grifos.punto,grifos.mandos.caliente])
  const floron=unir([grifos.lenteja,grifos.mandos.floron])
  // Sifón de botella con su codo, y el latiguillo con la llave de escuadra.
  const botella=unir(torno([[.0235,.605],[.0235,.578],[.0175,.576],[.0175,.470],[.0285,.466],[.0300,.455],[.0285,.448],[.0275,.362],[.0300,.356],[.0300,.340],[.0220,.330],[0,.329]].reverse(),14),
    tubo([[0,.418,.0],[0,.418,-.12],[0,.418,-.238]],[.0170,.0170],{tramos:2,lados:10}),[torno([[.034,0],[.033,.006],[.020,.013],[.018,.020]],14),poner(0,.418,-.247,pi/2)])
  const juntas=unir(torno([[.0215,.572],[.0215,.5795]],12),torno([[.0315,.4465],[.0315,.4535]],12))
  const enchufe=unir([cajon(.068,.068,.012,.004,1),poner(0,0,.006)]),hoyoEnchufe=unir([torno([[.024,0],[.0235,.0012],[0,.0014]],16),poner(0,0,.0121,pi/2)])
  function tap(x,y,z,offset=.17) {
    pipe(x,y,z+.055,.07,.092,iron,.07,pi/2)
    pipe(x,y,z+offset*.55,.034,offset,chrome,.03,pi/2)
    pipe(x,y-.033,z+offset,.033,.074,iron)
    pipe(x-.007,y+.012,z+offset*.55,.009,offset,enamel,.009,pi/2)
    for(const s of [-1,1]){
      pipe(x+.137*s,y,z+.031,.069,.056,chrome,.069,pi/2)
      pipe(x+.137*s,y,z+.068,.032,.025,s<0?'#377ea2':'#cd6751',.032,pi/2)
    }
  }
  // Regleta con el difusor estriado y las dos tapas.
  function light(x,y,z,w=1.6){
    b(x,y+.030,z-.012,w,.058,.105,'#eceadd',PINTURA)
    b(x,y-.030,z+.008,w-.07,.066,.108,'#fffbea',LUZ)
    for(const k of [-1,1]) b(x+k*(w*.5-.018),y-.022,z+.004,.040,.094,.122,'#d8d6c6',PINTURA)
  }
  function metal(x,y,z,d=.034,h=.066,tilt=0) {
    tub(x,y,z,d,h,'#c9d0d0',d,tilt,CROMO)
  }
  function vanity(x,z,w,a=0,count=3){
    frame(x,z,a,()=>{
      const f=.0735,paso=.829,L=count*paso,mono=id===2||id===6
      b(0,1.289,0,w,2.578,.147,mono?'#f8f6ee':'#f6f0e0',AZULEJO)
      wall(0,0,w,.147)
      const prev=near;near=true
      const bolas=Array.from({length:count+1},(_,j)=>{const x=(j-count/2)*paso;pon(piezas.horquilla,x,L1.jabon.y,f,plata,CROMO);return mando('bola',x,f,poner(0,L1.jabon.y,L1.jabon.z))})
      // Espejo corrido, apenas separado del azulejo por sus grapas.
      const ancho=L-.14,H=4*hilada,alto=cenefa+2*hilada+H/2
      b(0,alto,f+.003,ancho,H,.006,'#dfe9e4',ESPEJO)
      espejos.registrar(bloque,punto(0,f+.0068),alto,ancho,H)
      for(const s of [-1,1])for(const u of [-.31,.31])b(u*ancho,alto+s*(H/2-.001),f+.006,.030,.014,.012,plata,CROMO)
      add(piezas.balda,0,cenefa+hilada+.030,f,ancho+.03,1,1,'#fbf8ec',LOZA)
      for(let j=0;j<count;j++){
        const sx=((j+.5)-count/2)*paso
        const M=grifos.mandos[mono?'mono':'uve']
        pon(piezas.lavabo,sx,0,f,'#fdfbf4');pon(piezas.rendija,sx,0,f,'#33302a',LISO)
        pon(mono?grifos.mono:grifos.cuerpo,sx,0,f,plata,CROMO)
        if(!mono){pon(caliente,sx,0,f,plata,CROMO);pon(rojo,sx,0,f,'#c23b2c',PINTURA)}
        // Tapón levantado, con la rejilla alrededor.
        tub(sx,L1.desague+.0035,f+L1.centro,.058,.005,'#aeb6b6',.058,0,CROMO);tub(sx,L1.desague+.009,f+L1.centro,.043,.005,plata,.043,0,CROMO)
        pon(botella,sx,0,f+L1.centro,'#f2ecdd',PINTURA);pon(juntas,sx,0,f+L1.centro,'#34322c',LISO)
        pon(enchufe,sx-.04,cenefa+2*hilada-.047,f,'#f6f2e6',PINTURA);pon(hoyoEnchufe,sx-.04,cenefa+2*hilada-.047,f,'#8b877a',LISO)
        for(const k of [-1,1])pipe(sx-.04+k*.0095,cenefa+2*hilada-.047,f+.0135,.006,.002,'#2b2a26',.006,pi/2)
        // Latiguillos y llaves de paso sobre la tubería vista.
        for(const k of [-1,1])pipe(sx+k*.026,.665,f+.052,.011,.14,'#9aa09c')
        b(sx+.085,.598,f+.046,.052,.030,.036,'#3c5c60',PINTURA)
        lavabos.push({...punto(sx,.737),pared:punto(sx,f),grifo:punto(sx,f+L1.boca.z),lado:sx>0?-1:1,mando:mando(mono?'mono':'uve',sx,f,M),boca:bocas[mono?'mono':'uve'],agarre:agarres[mono?'mono':'uve'],jabonEn:{...L1.jabon,x:L1.jabon.x*(sx>0?-1:1)},bolas:[bolas[j],bolas[j+1]],espejo:espejos.lista.length-1,u:sx,n:lavabos.length})
      }
      // La tubería negra corre por debajo y sube por la esquina.
      const cabo=-L/2-.33
      add(tuberia(cabo,L/2-.30,.598,.046),0,0,f,1,1,1,'#33342f',LISO)
      for(let j=0;j<=count;j++)b((j-count/2)*paso+(j?0:.05),.598,f+.022,.020,.030,.052,'#4a4a42')
      light(0,cenefa2+.087,f+.062,Math.min(1.50,ancho*.62))
      wall(0,f+.18,L-.10,.36,0,.96,1)
      near=prev
    })
  }
  const tuberias=new Map()
  function tuberia(x0,x1,y,z){
    const k=[x0,x1].join(),r=.05
    if(!tuberias.has(k))tuberias.set(k,unir(
      tubo([[x1,y,z],[x0+r,y,z]],[.0115,.0115],{tramos:1,lados:8}),
      tubo([[x0+r,y,z],[x0+r*.3,y+r*.3,z],[x0,y+r,z]],[.0140,.0145,.0140],{tramos:5,lados:8}),
      tubo([[x0,y+r,z],[x0,2.45,z]],[.0115,.0115],{tramos:1,lados:8})))
    return tuberias.get(k)
  }
  function laundrySinks(x,z,w,a=0,island=false){
    frame(x,z,a,()=>{
      const high=island?1.309:2.518,f=.0745
      b(0,high*.5,0,w,high,.149,'#fbfaf3',AZULEJO)
      if(island)b(0,high+.014,0,w+.02,.030,.175,'#fbf8ee',LOZA)
      const n=Math.max(2,floor((w-.16)/.916)), U=(w-.18)/n,esc=U/P1.ancho
      wall(0,f+.19,w,.38,0,.949,1)
      const prev=near;near=true
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*U,u=x+P1.x*esc,t=x+.058*esc
        pon(piezas.pila.arriba,x,0,f,'#fdfcf6',LOZA,esc)
        pon(piezas.pila.debajo,x,0,f,'#ead9b9',LISO,esc)
        // Cada pila descarga por su bajante de PVC con el collarín.
        pipe(t,.262,f+.262,.050,.524,'#f7f5ec',.050,0,PINTURA)
        tub(t,.520,f+.262,.066,.075,'#fbf9f1',.066,0,PINTURA);tub(t,.561,f+.262,.056,.010,'#33322d')
        tub(t,.010,f+.262,.082,.020,'#d8d3c2',.082)
        tub(u,P1.desague+.003,f+P1.centro,.056,.005,'#a8b0b0',.056,0,CROMO)
        for(const [dx,dz] of [[0,0],[.012,0],[-.012,0],[0,.012],[0,-.012]])tub(u+dx,P1.desague+.0062,f+P1.centro+dz,.007,.0015,'#25282a')
        pon(grifos.pared,u,0,f,plata,CROMO);pon(floron,u,0,f,plata,CROMO)
        pilas.push({...punto(u,.748),pared:punto(u,f),grifo:punto(u,f+P1.boca.z),pila:true,lado:x>0?-1:1,esc,mando:mando('pared',u,f,grifos.mandos.pared),boca:bocas.pared,agarre:agarres.pared,jabonEn:{x:(P1.jabon.x-P1.x)*esc+.012*sin(j*2.7),y:P1.jabon.y+.0045,z:P1.jabon.z+.020*sin(j*1.9)},
          // Pastilla de jabón verde en el escurridor, cada una dejada a su manera.
          jabon:mando('jabon',x+P1.jabon.x*esc,f,poner(.012*sin(j*2.7),P1.jabon.y+.0045,P1.jabon.z+.020*sin(j*1.9),0,.55*sin(j*3.3))),n:pilas.length})
        if(!island&&j%3===1)light(x,cenefa2+.087,f+.062,1.20)
      }
      if(!island){
        // Bajante negra del rincón, extintor de agua no: solo el aviso amarillo.
        add(tuberia(-w/2+.09,-w/2+.55,1.018,.03),0,0,f,1,1,1,'#2f302c',LISO)
        b(w*.21,1.60,f+.003,.21,.30,.004,'#ecd04e',PINTURA)
        for(let k=0;k<5;k++)b(w*.21,1.70-k*.045,f+.0056,.15-.03*(k%2),.011,.002,'#6a5a26')
      }
      near=prev
    })
  }
  function toilet(x,z,w,d){
    pon(piezas.inodoro.taza,x,0,z,'#fdfbf4');pon(piezas.inodoro.asiento,x,0,z,'#f3eee0')
    // Cisterna alta en sus dos hierros, tubo de bajada y toma de agua con su llave.
    add(piezas.cisterna,x,1.895,z+.004,1,1,1,'#fbf8ee',LOZA)
    for(const k of [-1,1]){b(x+k*.115,1.783,z+.068,.020,.009,.136,iron,PINTURA);b(x+k*.115,1.728,z+.005,.020,.115,.010,iron,PINTURA)}
    add(bajada,x,0,z,1,1,1,'#efe9da',PINTURA)
    // El sifón, oscuro, que solo asoma cuando el remolino abre el ojo.
    tub(x,.2085,z+.326,.062,.004,'#34444a',.072,0,LOZA)
    for(const y of [.86,1.42]){tub(x,y,z+.0465,.046,.016,plata,.046,0,CROMO);b(x,y,z+.012,.012,.014,.030,plata,CROMO)}
    add(latiguillo,x-.150,1.63,z,1,1,1,plata,CROMO)
    b(x+K.pivote.x,K.pivote.y-.004,z+K.pivote.z,.024,.026,.030,plata,CROMO)
    // Portarrollos atornillado al tabique, con su tapa, y escobilla en el rincón.
    const u=x+w/2-.0435,en={x:w/2-.0435-.076,y:.725,z:.46},zr=z+en.z
    b(u-.003,en.y+.012,zr,.006,.090,.138,plata,CROMO)
    for(const k of [-1,1])b(u-.041,en.y,zr+k*.0585,.080,.015,.005,plata,CROMO)
    pipe(x+en.x,en.y,zr,.011,.122,plata,.011,pi/2,CROMO)
    add(visera,x+en.x,en.y,zr,1,1,1,plata,CROMO)
    tub(x-.34,.085,z+.12,.10,.17,'#f3f0e6',.10,0,PINTURA);pipe(x-.34,.29,z+.12,.014,.26,'#e9e6db')
    inodoros.push({...punto(x,z+.30),pared:punto(x,z),ancho:w,fondo:d-z,rolloEn:en,n:inodoros.length,
      rollo:mando('rollo',x,z,poner(en.x,en.y,en.z)),tira:mando('tira',x,z,poner(en.x,en.y,en.z)),
      palanca:mando('palanca',x,z,poner(K.pivote.x,K.pivote.y,K.pivote.z)),cadena:mando('cadena',x,z,poner(K.pivote.x+K.brazo.x,K.pivote.y+K.brazo.y,K.pivote.z+K.brazo.z)),
      charco:mando('charco',x,z,poner(0,.262,0))})
    // El asiento sobresale: se puede llegar hasta rozarlo con las puntas de los pies.
    wall(x,z+.24,.34,.42,0,.42)
  }
  // Del fondo de la cisterna al cuello de la taza, con el codo abajo.
  const bajada=tubo([[0,1.80,.0465],[0,1.20,.0465],[0,.60,.0465],[0,.42,.0465],[0,.362,.054],[0,.344,.082],[0,.342,.110]],[.0175,.0175,.0175,.0175,.0180,.0190,.0190],{tramos:26,lados:14})
  const visera=unir(...Array.from({length:6},(_,i)=>{const g=.10+i*.40;return [cajon(.0275,.0024,.118,.0008,1),poner(.0665*cos(g),.0665*sin(g),0,0,0,g+pi/2)]}))
  const latiguillo=unir(tubo([[0,.17,.012],[0,.17,.05],[.012,.26,.075],[.03,.42,.085]],[.0065,.0065],{tramos:8,lados:8}),[torno([[.020,0],[.019,.004],[.011,.008],[.011,.030]],12),poner(0,.17,0,pi/2)])
  const cuello=tubo([[0,-.02,.004],[0,.055,.030],[.012,.095,.040],[.035,.090,.048],[.048,.050,.055]],[.0075,.0075,.0070],{tramos:12,lados:8})
  function urinal(x,z){
    pon(piezas.urinario,x,0,z,'#fdfbf4')
    // Rejilla, desagüe por detrás y el tubo cromado que baja de la cisterna.
    tub(x,.572,z+.085,.045,.006,'#a9b1b1',.045,0,CROMO)
    pipe(x,.472,z+.075,.040,.115,'#f0eadb',.040,0,PINTURA)
    tub(x,1.035,z+.006,.062,.012,plata,.062,pi/2,CROMO);pipe(x,1.035,z+.040,.022,.070,plata,.022,pi/2,CROMO)
    metal(x,.992,z+.075,.024,.095);tub(x,.947,z+.075,.046,.022,plata,.046,0,CROMO)
    wall(x,z+.13,.34,.30,0,1.03)
  }
  // Mampara de terrazo negro con la esquina redonda, la de la foto 121.
  const biombo=(()=>{const q=new T.Shape(),a=.38,h=1.86,r=.22;q.moveTo(0,0);q.lineTo(a,0);q.lineTo(a,h-r);q.absarc(a-r,h-r,r,0,pi/2);q.lineTo(0,h);q.closePath()
    const g=new T.ExtrudeGeometry(q,{depth:.036,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:8});g.deleteAttribute('normal');return g})()
  const gancho=unir([cajon(.052,.052,.007,.002,1),poner(0,0,.0035)],tubo([[0,-.008,.006],[0,-.012,.030],[0,-.002,.048],[0,.014,.052]],[.0055,.0055,.0045],{tramos:8,lados:8}))
  // `azul`: las cabinas gris azulado de Levante, con la hoja a la derecha y la mampara
  // a la izquierda, como en la foto.
  function shower(w,d,azul=false){
    const f=.068,plato=Math.min(d-.30,.98),z1=f+plato,mampara=d>2.2||azul
    cabinas.push({...punto(0,.558),ancho:w,fondo:d,pared:punto(0,f),ducha:punto(0,.211),plato,
      azul:mando('azul',0,f,poner(D.pomos[1],D.altura,.018,pi/2)),rojo:mando('rojo',0,f,poner(D.pomos[0],D.altura,.018,pi/2)),jabon:mando('rosa',0,f,poner(D.jabon.x,D.jabon.y,D.jabon.z)),n:cabinas.length})
    b(0,.019,f+plato/2,w-.087,.038,plato,'#8db4ab',AZULEJO)
    b(0,.046,z1+.028,w-.087,.092,.056,'#f1ecdd',AZULEJO)
    tub(0,.0395,f+.46,.105,.005,'#aab2b2',.105,0,CROMO)
    for(let i=0;i<8;i++){const a=i*pi/4;tub(.030*cos(a),.0428,f+.46+.030*sin(a),.012,.0016,'#23282a')}
    pon(grifos.alcachofa,0,0,f,plata,CROMO);pon(grifos.florones,0,0,f,plata,CROMO)
    // Jabonera de rejilla con la pastilla.
    b(.29,1.02,f+.052,.115,.006,.085,plata,CROMO);for(const k of [-1,1])b(.29+k*.055,1.034,f+.052,.005,.030,.085,plata,CROMO);b(.29,1.034,f+.094,.115,.005,.004,plata,CROMO)
    if(mampara){
      const corta=azul?.06:0
      add(biombo,-w/2+.043-corta,.0,z1+.010,1,1,1,'#c4cbbb',PIEDRA)
      // El choque se adelanta hacia el rincón: quien recula resbala hasta el paso.
      for(let k=0;k<5;k++)canto(-w/2+.043+.360-corta-.085*k,z1+.028-.040*k,.020,1.86)
    }
    // Banco para la ropa y dos perchas en la pared. Donde hay mampara van detrás de
    // ella, del lado de la puerta: así se sale recto.
    const q=mampara?-1:1,u=q*(w*.5-.043),l=mampara?.44:.50,zb=mampara?z1+.056+l/2:d-.52
    if(d>1.5){
      b(u-q*.105,.46,zb,.21,.030,l,'#f6efdc',LOZA);wall(u-q*.095,zb,.19,l,0,.50)
      for(const k of [-1,1])b(u-q*.080,.30,zb+k*(l/2-.06),.14,.30,.030,'#cfc8b5',PINTURA)
    }
    for(const k of [-1,1])frame(u,(mampara?zb-(azul?.06:0):d*.60)+k*.11,q*pi/2,()=>add(gancho,0,1.62,0,1,1,1,plata,CROMO))
  }
  const pomoPuerta=unir([torno([[.020,0],[.019,.004],[.010,.007],[.009,.020],[.017,.026],[.021,.034],[.018,.042],[0,.045]],14),poner(0,0,0,pi/2)])
  // Una hilera de cabinas. El marco amarillo corre entero por arriba, con el
  // montante abierto sobre cada puerta y una pilastra alicatada entre dos postes.
  function stalls(length,depth=1.64,phase=0,azul=false,secreta=false){
    const count=Math.max(2,Math.round(length/1.26)),step=length/count
    const hoja=azul?'#a9c5cd':id===4?'#c9d3ac':'#f0dd92',marco=azul?'#c3d3d6':id===4?'#dfe0b8':'#ecd987'
    const media=.095,poste=.058,vano=step-2*(media+poste)
    b(0,1.249,0,length,2.494,.136,'#f8f4e8',AZULEJO)
    wall(0,0,length,.145)
    b(0,2.192,depth,length+.30,.090,.080,marco,PINTURA)
    for(let k=0;k<=count;k++){
      const left=-length/2+step*k
      b(left,1.12,depth*.5-.03,.087,2.24,depth-.06,'#f8f4e8',AZULEJO)
      wall(left,depth*.5,.087,depth,0,2.32)
      b(left,1.115,depth-.004,media*2,2.07,.106,'#f8f4e8',AZULEJO)
      b(left,.040,depth-.004,media*2,.080,.100,'#aeb0a2')
      for(const s of [-1,1]){
        b(left+s*(media+poste/2),1.118,depth,poste,2.060,.076,marco,PINTURA)
        b(left+s*(media+poste/2),.045,depth,poste+.008,.090,.084,'#a5a698')
      }
      wall(left,depth,2*(media+poste)-.08,.094,0,2.2);for(const s of [-1,1])canto(left+s*(media+poste-.047),depth,.047,2.2)
      if(k===count)continue
      const x=left+step*.5
      const open=(k%3!==1),ducha=(k+phase)%3===0||k===count-1
      const prev=near;near=true
      b(x,1.822,depth,vano,.050,.062,marco,PINTURA)
      if(open){
        frame(x,.0,0,()=>{
          if(ducha)shower(step,depth-.06,azul)
          else{
            toilet(0,.068,step,depth)
            for(const q of [-1,1])frame(step/2-.043,depth*.62+q*.10,pi/2,()=>add(gancho,0,1.62,0,1,1,1,plata,CROMO))
          }
        })
      }
      // Las bisagras van a la izquierda, salvo en las duchas gris azulado.
      const m=azul&&open&&ducha?-1:1,a=open?m<0?pi/2+.09:depth<1.6?-1.532:-1.484:0
      const hinge=m>0?left+media+poste+.004:left+step-media-poste-.004
      const mia=secreta&&k===1,lote=batches
      if(mia){frame(x,0,0,()=>{toilet(0,.068,step,depth);inodoros.pop()});batches=[]}
      frame(hinge,depth-.012,a,()=>{
        const wd=vano-.010,c=m*wd/2,u=m*(wd-.075)
        for(const v of [.38,1.52]){pipe(-.002*m,v,.024,.018,.085,plata,.018,0,CROMO);b(.018*m,v,.0195,.030,.062,.004,plata,CROMO)}
        b(c,.968,0,wd,1.606,.034,hoja,LAMAS)
        b(c,1.778,0,wd,.030,.056,marco,PINTURA);b(c,1.752,0,wd,.018,.044,marco,PINTURA)
        b(c,.166,0,wd,.022,.044,marco,PINTURA)
        for(const q of [-1,1])frame(u,q*.017,q<0?pi:0,()=>add(pomoPuerta,0,.985,0,1,1,1,plata,CROMO))
        tub(u,1.075,.018,.040,.006,plata,.040,pi/2,CROMO)
        tub(u,1.075,.0215,.026,.003,open?'#4f9a63':'#cc4433',.026,pi/2,PINTURA)
        wall(c,0,wd,.052,0,1.80)
      })
      if(mia){cabinaSecreta({punto,punto0:(x,z)=>[ox+x*cos(angle)-z*sin(angle),oz+z*cos(angle)+x*sin(angle)],hinge,centro:x,depth,ancho:vano,step,montar,batches,tiposMando,mandos,bloque});batches=lote}
      near=prev
    }
  }
  function drain(x,z,l,a=0) {
    frame(x,z,a,()=>{
      const prev=near;near=true
      b(0,.008,0,.125,.013,l,iron)
      const n=floor(l/.088)
      for(let i=0;i<n;i++) b(0,.017,(i-(n-1)/2)*.088,.111,.011,.031,chrome)
      near=prev
    })
  }
  function bed(w,d,h,n,col){
    b(0,-h/2,0,w,h,d,col,3)
    const dh=(h-.07)/(n+1)
    for(const s of [-1,1]) {
      for(let j=1;j<=n;j++){
        const z=s*(d/2+.36*(j-.5)), l=w-.94
        b(0,-j*dh-.062,z,l,.124,.362,'#ede3ce',3)
        b(0,-j*dh-.02,z+s*.165,l,.034,.035,'#c7af91')
      }
    }
  }
  // El alero, las vigas y la cubierta se retiran como una unidad al cruzar
  // la cámara. Postes, pilares y divisiones conservan su colisión y su dibujo.
  // Cada lote son dos mallas: la chapa con sus vigas, que da sombra, y los paños
  // translúcidos, que dejan pasar el sol hasta el suelo.
  function abrirTejado(x,z,w,d,h){
    const u=ox+x*cos(angle)-z*sin(angle),v=oz+z*cos(angle)+x*sin(angle)
    loteTejado=10+2*tejados.length
    tejados.push({x:X+u*C-v*S,z:Z+u*S+v*C,a:A+angle,w,d,h:h+Y,mallas:[]})
  }
  // Plancha ondulada de verdad: el canto se ve en los aleros. Va de (x0,y0) a
  // (x1,y1); `lomo` dice en qué eje se repite la onda.
  function plancha(x0,x1,y0,y1,z0,z1,c,claro=0,lomo='z'){
    const p=[],ix=[],paso=.177/6,l=lomo==='z'?z1-z0:x1-x0,n=Math.max(6,Math.round(l/paso))
    for(let i=0;i<=n;i++){
      const t=i/n,o=.024*cos(t*l/.177*2*pi)
      if(lomo==='z'){const z=z0+(z1-z0)*t;p.push(x0,y0+o,z,x1,y1+o,z)}
      else{const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+o;p.push(x,y,z1,x,y,z0)}
      if(i){const k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1)}
    }
    const lote=loteTejado;if(claro)loteTejado++
    add(geometria(p,ix),0,0,0,1,1,1,c,CHAPA,0,0,0,[claro,0]);loteTejado=lote
  }
  const viga=(x0,y0,z0,x1,y1,z1,g=.05)=>{
    const l=Math.hypot(x1-x0,y1-y0,z1-z0),h=Math.hypot(x1-x0,z1-z0)
    frame((x0+x1)/2,(z0+z1)/2,Math.atan2(-(x1-x0),z1-z0),()=>add(tube,0,(y0+y1)/2,0,g,l,g,frameColor,PINTURA,0,Math.atan2(h,y1-y0)))
  }
  function gable(w,d){
    const S=salas[id-1],ang=id===1?.108:.059, k=Math.tan(ang), ridge=2.79+k*w/2, techo=x=>ridge-Math.abs(x)*k
    abrirTejado(0,0,w+1.24,d+.61,2.79)
    for(const s of [-1,1]){
      const L=w/2+.62
      const roof=(x,h,z,l,q,t,c,mat=0)=>b(x*s,ridge-x*k+h,z,l/cos(ang),q,t,c,mat,0,0,-s*ang)
      const z0=-d/2-.22,z1=d/2+.22,hoja=(a,q,claro=0,y=.03)=>s>0?plancha(a,q,techo(a)+y,techo(q)+y,z0,z1,claro?'#eceadb':'#b3aea2',claro):plancha(-q,-a,techo(q)+y,techo(a)+y,z0,z1,claro?'#eceadb':'#b3aea2',claro)
      hoja(0,S.xs-S.ws);hoja(S.xs-S.ws-.05,S.xs+S.ws+.05,1,.042);hoja(S.xs+S.ws,L)
      // Correas a lo largo y cuchillos cada dos metros. En la cumbrera van dobles.
      const N=Math.round(L/1.06)
      for(let j=0;j<=N;j++){const x=j?j/N*(L-.12):.105;roof(x,-.048,0,.052,.100,d+.50,frameColor,PINTURA)}
      const n=Math.ceil(d/2.15)
      for(let j=0;j<=n;j++){
        const z=(j/n-.5)*(d+.39)
        roof(L*.5,-.172,z,L,.142,.066,frameColor,PINTURA)
        roof(L*.5,-.105,z,L,.012,.104,frameColor,PINTURA);roof(L*.5,-.245,z,L,.012,.104,frameColor,PINTURA)
        if(j===0||j===n) {
          roof(L*.5,-.032,z+(j===0?-.14:.14),L+.083,.233,.125,cream)
          b(0,2.656,z,w-.3,.124,.139,frameColor,PINTURA)
          b(L*.367*s,(ridge+2.628)*.5-.177,z,Math.hypot(L*.734,ridge-2.98),.096,.092,frameColor,PINTURA,0,0,-s*Math.atan2(ridge-2.98,L*.734))
          b(0,(2.67+ridge)/2,z,.088,ridge-2.67,.099,frameColor,PINTURA)
        }
      }
      // Riostras de tubo que nacen de un nudo sobre el muro de los lavabos.
      for(const q of id===4?[-1,1]:[1]){
        const zn=q>0?S.z0:-.126,za=id===4?.126:S.z0+.10,x=s*S.xs
        for(const u of [-1,1])viga(x,2.70,q*za,x+u*1.95,techo(S.xs+u*s*1.95)-.27,q*(za+2.15))
        b(x,2.655,q*za,2*Math.min(S.p-S.xs,S.xs)-.05,.105,.085,frameColor,PINTURA)
      }
      for(let j=0;j<n;j+=2){const z=(j/n-.5)*(d+.39);viga(s*(w/2-.20),2.63,z,s*(S.p+.24),techo(S.p+.24)-.27,z+2*d/n*.96)}
      b((L-.114)*s,ridge-L*k-.108,0,.129,.143,d+.683,cream)
      b((L-.823)*s,2.716,0,.139,.161,d+.58,frameColor)
      const lote=loteTejado;loteTejado=0
      for(const end of [-1,1]){
        const x=(L-.82)*s,z=end*(d/2-.155)
        b(x,1.372,z,.124,2.75,.124,frameColor);wall(x,z,.106,.106,0,2.78)
        b(x,2.316,z-end*.382,.089,1.134,.118,frameColor,0,-end*.80)
        pipe(x+s*.162,1.381,z-end*.346,.092,2.77,'#dfdfcb')
      }
      loteTejado=lote
    }
    b(0,ridge+.072,0,.300,.052,d+.763,'#f3efe0')
    loteTejado=0
  }
  // Cubierta plana. `claros` son los tramos [desde,hasta] de plancha translúcida.
  function shed(x,z,w,d,y,col=cream,claros=[]){
    abrirTejado(x,z,w,d,y)
    let u=x-w/2+.04
    const z0=z-d/2+.03,z1=z+d/2-.03,yy=y+.035
    for(const [a,q] of claros){plancha(u,a,yy,yy,z0,z1,'#ece7d6',0,'x');plancha(a-.05,q+.05,yy+.012,yy+.012,z0,z1,'#f6f3e2',1,'x');u=q}
    plancha(u,x+w/2-.04,yy,yy,z0,z1,'#ece7d6',0,'x')
    for(const s of [-1,1]){
      b(x+s*(w/2-.09),y-.107,z,.116,.149,d+.11,white)
      b(x,y-.009,z+s*d/2,w+.014,.167,.105,col)
      b(x+s*(w/2-.02),y-.009,z,.060,.150,d,col)
    }
    // Correas pegadas a la chapa y vigas por debajo.
    const N=Math.max(1,Math.round(d/1.06)),n=Math.ceil(d/2.2)
    for(let k=0;k<=N;k++)b(x,y-.030,z+(k/N-.5)*(d-.20),w-.10,.075,.050,frameColor,PINTURA)
    for(let k=0;k<=n;k++){const q=z+(k/n-.5)*(d-.414);b(x,y-.133,q,w-.107,.130,.062,frameColor,PINTURA);for(const s of [-1,1])b(x,y-.133+s*.064,q,w-.107,.012,.100,frameColor,PINTURA)}
    loteTejado=0
  }
  // Portarrollos industrial de la foto 75: tambor blanco con mirilla.
  const tambor=unir([torno([[.148,0],[.148,.082],[.140,.098],[.120,.106],[.040,.109],[0,.110]],26),poner(0,0,0,pi/2)],[cajon(.20,.060,.085,.012,1),poner(0,-.135,.045)])
  const mirilla=unir([cajon(.050,.070,.006,.002,1),poner(-.066,-.074,.105)])
  function dispensador(){
    const lote=near;near=true
    add(tambor,0,1.281,0,1,1,1,'#f4efe0',PINTURA);add(mirilla,0,1.281,0,1,1,1,'#b9b49f',LOZA)
    tub(.058,1.330,.108,.026,.006,'#8f8c7e',.026,pi/2)
    b(0,1.098,.046,.092,.070,.003,'#fffdf4',LISO,0,-.24)
    near=lote
  }
  const extintor=torno([[0,0],[.070,.004],[.083,.018],[.086,.040],[.086,.420],[.078,.462],[.050,.492],[.026,.502],[.024,.520]],20)
  const valvula=unir(torno([[.024,.518],[.024,.560],[.012,.566],[0,.567]],12),[cajon(.030,.022,.150,.006,1),poner(0,.578,.030)],tubo([[.018,.545,.01],[.075,.520,.045],[.092,.380,.070],[.088,.200,.082]],[.010,.010,.013],{tramos:12,lados:8}))
  function moduleFront(w,d,double){
    const W=w/2,D=d/2, p=W-(id===1?3.5:2.41)
    const front=D-2.32,rear=double?.126:-D+1.31
    const mid=(rear+front)/2,len=front-rear
    const edge=id===1?1.94:p*.5-.99
    partition(0,front,edge*2,.183)
    partition(0,mid,.137,len)
    for(const s of [-1,1]){
      const left=edge+1.98
      icon(s*(edge-.382),1.848,front+.111,s<0?0:1)
      partition(s*(p+left)/2,front,p-left,.184)
      partition(s*(p+.333)/2,rear,p+.33,.15)
      partition(s*(p-.014),mid,.178,len)
      // Corredor de lavabos entre dos líneas de cabinas.
      const cabinD=id===1?2.579:Math.min(1.94,p*.284)
      // Entre el tabique de los lavabos y la primera pilastra cabe una persona.
      const zN=rear+1.352,zS=front-.397
      const rincón=id===1&&s<0,zExterior=rincón?zS-2.034:zS
      frame(s*(p-.132),(zExterior+zN)/2,s*pi/2,()=>stalls(zExterior-zN,cabinD,0))
      const innerEnd=zS-(s<0?1.87:0)
      frame(s*.14,(innerEnd+zN)/2,-s*pi/2,()=>stalls(innerEnd-zN,cabinD,s<0?1:0))
      if(rincón){
        // El biombo separa los dos urinarios del pasillo. El extremo libre
        // queda tras la hoja de la entrada, dejando paso por ambos lados.
        partition(-4.063,front-1.42,.147,2.79,brick,1,2.43)
        frame(-4.18,front-1.32,pi/2,()=>dispensador())
        b(-7.431,1.226,front-.109,2.43,2.451,.088,'#f8f4e8',AZULEJO)
        b(-8.628,1.21,front-1.214,.074,2.42,2.23,'#f8f4e8',AZULEJO)
      }
      if(s<0) frame(rincón?-5.127:-.143,rincón?front-.158:zS-.837,rincón?pi:pi/2,()=>{
        b(0,1.235,0,1.91,2.47,.156,'#f8f4e8',AZULEJO)
        const prev=near;near=true
        for(const x of [-.387,.387])urinal(x,.078)
        // Cisterna alta en la cenefa, con el tubo de rebosadero curvo.
        add(piezas.cisterna,0,1.985,.078,1,1,1,'#fbf8ee',LOZA)
        pipe(0,1.845,.135,.030,.070,plata,.030,0,CROMO);tub(0,1.803,.110,.052,.050,plata,.052,pi/2,CROMO)
        add(cuello,-.235,1.985,.078,1,1,1,plata,CROMO)
        near=prev
      })
      vanity(s*p*.5,rear+.164,p-.283,0,id===1?3:p>6?4:3)
      drain(s*p*.5,mid+.356,len-.808)
      // Piletas alineadas bajo los porches laterales. El acceso a ambos
      // extremos queda abierto detrás de la celosía.
      laundrySinks(s*(p+.151),mid,len,-s*pi/2)
      const screenTint=id===3?'#fbf8e6':id===1?'#94382f':'#b96547'
      screen((W-.227)*s,mid,len+.016,2.47,screenTint,pi/2)
      // Aberturas a los dos extremos del porche.
      screen((W-.227)*s,front+.928,1.869,2.417,screenTint,pi/2)
      b(s*(p+.111),.051,mid,.174,.091,len,'#9b8e79')
      for(const z of [rear,front]){
        b(s*(W-.19),1.337,z,.097,2.66,.136,frameColor)
      }
      // Marco, hojas recogidas, dispensador de papel y extintor.
      for(const k of [-1,1]){
        const x=s*(edge+.066)+s*(k>0?1.84:0)
        b(x,1.211,front,.109,2.429,.204,'#a5673b',MADERA)
        b(x,1.17,front-.32,.052,2.189,.476,'#b0713f',MADERA)
        for(let l=0;l<4;l++)b(x,1.17,front-.142-l*.119,.060,2.189,.007,'#6d4124')
        for(const y of [.30,1.98])b(x,y,front-.32,.075,.10,.476,'#9a5c33',MADERA)
        b(x,.150,front-.32,.060,.170,.470,'#c2beb0',PINTURA)
      }
      b(s*(edge+.99),2.369,front,1.915,.154,.206,'#a5673b',MADERA)
      frame(s*(left+.329),front-.179,pi,dispensador)
      if(id===1){
        // Postigos de lamas de madera barnizada y chapa en el zócalo.
        const u=s*(edge+.32)
        for(let j=0;j<4;j++){
          const x=u+s*(j-1.5)*.117
          b(x,1.183,front,.115,2.329,.087,['#a35d33','#b06a3a','#bd7a44','#ad693a'][j],MADERA)
          for(let r=0;r<3;r++)add(stone,x+.022*sin(4*r+j),.68+r*.61+.21*sin(j),front+.044,.026,.056,.005,'#6e3c23')
        }
        b(u,.13,front,.471,.249,.093,'#c2beb0',PINTURA)
        wall(u,front,.471,.097,0,2.33)
        // La hoja está recogida en un lateral. La cámara y el paso usan el mismo ancho libre.
      }
      if(s===1) {
        add(extintor,s*(p-.286),1.165,front+.196,1,1,1,'#d0321f',PINTURA)
        add(valvula,s*(p-.286),1.165,front+.196,1,1,1,'#26282a',PINTURA)
        b(s*(p-.286),1.40,front+.282,.090,.150,.006,'#f6efd8')
      }
      if(id===1) {
        screen(s*(left+1.065),D-.398,2.436,2.292,'#b36352')
        bush(s*(left+.613),D+.125,.79,true)
        for(let t=0;t<3;t++){
          const u=s*(left+.47+.139*t)
          pipe(u,.325,D+.127,.017,.687,'#4e722d')
          add(stone,u,.709+.076*cos(t*3),D+.11,.124,.136,.116,t===2?'#e06251':'#f1bc72')
        }
        b(s*(left-.151),1.179,D-.398,.109,2.362,.149,'#834734')
        b(s*(left+2.286),1.179,D-.398,.109,2.362,.149,'#834734')
      } else {
        screen(s*(p+1.03),D-.622,1.954,2.526,screenTint)
      }
      if(id===3||id===5)for(const shade of [-1,1]) light(s*p/2,2.665,mid+shade*len*.25)
      bush(s*(left+1.573),D+.56,1.003,id!==1||s===1)
      if(id===1){
        bush(s*(left+2.638),D+.494,1.162,true)
        bush(s*(left+3.983),D+.573,1.473,false)
        agave(s*(left+4.352),D+.246,1.82)
      }
      agave((W-1.081)*s,D+.139,1.293)
    }
    if(id!==1)wc(0,2.142,front+.123)
    if(id===1){
      for(const s of [-1,1]){
        partition(s*.459,D-1.337,.106,1.739,brick,1,1.224)
        for(let j=0;j<7;j++)b(s*.459,1.238,D-2.078+j*.247,.123,.032,.243,'#d37855')
      }
      for(let j=0;j<4;j++)b((j-1.5)*.254,1.237,D-.52,.252,.034,.124,'#d2845f')
      partition(0,D-.52,1.02,.108,brick,1,1.223)
      plaque(0,.917,D-.439,.283,.284,[528,7,183,183])
      metal(.889,.539,front+.159,.076,.166,pi/2)
      metal(.889,.49,front+.232,.034,.103)
      b(.889,.601,front+.194,.088,.024,.024,chrome)
      for(const s of [-1,1])b(.867+s*.226,.086,front+.346,.041,.09,.477,'#a7644d',1)
      b(.867,.09,front+.568,.487,.094,.049,'#ac6548',1)
      b(.867,.046,front+.346,.476,.084,.469,concrete,2)
      b(.87,.094,front+.336,.106,.047,.131,iron)
    }else{
      bin(.55,D-1.978)
      b(-.53,1.396,front+.122,.356,.462,.035,cream)
      for(let j=0;j<6;j++)b(-.539,1.537-j*.034,front+.143,.224+.027*sin(j*2.35),.011,.008,iron)
    }
    if(!double){
      for(const s of [-1,1]){
        screen(s*p*.52,-D+.177,p*.774,2.401,id===3?'#f0ecd8':'#b65542')
        bush(s*.8*W,-D-.372,.977)
      }
    }
  }
  function normalBlock(w,d,h,n){
    bed(w,d,h,n,id===1?'#e4d3b3':'#ecdfc8')
    const double=id===4||id===5
    if(id===1||id===4)gable(w,d)
    else {
      for(const s of [-1,1]){
        const {xs,ws}=salas[id-1]
        shed(s*w*.255,0,w*.5+.312,d+.57,2.862,cream,[[s*xs-ws,s*xs+ws]])
        for(const k of [-1,1]) {
          b(s*(w/2-.236),1.387,k*(d/2-.283),.135,2.78,.129,frameColor)
        }
      }
    }
    moduleFront(w,d,double)
    if(double)frame(0,0,pi,()=>moduleFront(w,d,true))
  }
  function whiteTower(){
    // El volumen blanco de levante es distinto de la torre de la autovía.
    // 119 muestra los laterales abiertos y 120 sitúa la pantalla al fondo
    // del pasillo de pilas. Las medidas verticales son aproximadas.
    const dx=591-X,dz=307-Z
    frame(dx*C+dz*S,dz*C-dx*S,0,()=>{
      const H=11.6-Y
      b(0,.162,0,4.217,.244,3.825,'#9b9483');b(0,.328,0,4.184,.086,3.704,enamel)
      for(let k of [-1,1])for(let i=1;i<5;i++)b(0,i*H/5,1.711*k,4.06,.074,.115,'#d9ddd6')
      wall(0,0,4.074,3.535,0,H)
      b(0,1.121,0,3.433,2.526,3.197,'#dedac8')
      for(const s of [-1,1]){
        b(0,H/2,1.55*s,3.974,H,.184,'#949d99')
        b(0,.154,1.609*s,4.079,.579,.312,concrete)
        b(0,H-.046,1.669*s,4.083,.112,.269,white)
        for(let i=0;i<30;i++)b((i-14.5)*.136,H/2,1.682*s,i%2?.052:.047,H,.092,enamel)
        for(let i=0;i<64;i++)b(0,H/64*i,1.685*s,3.986,.055,.094,white)
        for(const k of [-1,1]){
          b(s*1.958,H/2,k*1.583,.146,H,.319,white)
          b(s*1.744,4.33,k*1.361,.137,8.666,.159,concrete)
        }
        // Lamas verticales en torno al cuerpo alto.
        for(let j=0;j<20;j++){
          b(s*(1.887+.033*(j%2)),H-1.552,(j-9.5)*.151,.092,2.948,.159,j%2?white:cream)
        }
        b(s*1.89,H-3.004,0,.149,.116,3.067,concrete)
      }
      for(const level of [2.41,4.46,6.51,8.56,H-.135])b(0,level-.079,0,3.832,.159,3.188,white)
      for(const k of [-1,1])pipe(.491*k,4.317,0,.079,8.622,iron)
      for(let j=0;j<24;j++)b(0,j*.317,0,.963,.035,.038,iron)
      for(const k of [-1,1]) {
        b(k*1.668,8.456,1.813,.26,.034,.151,iron)
        b(k*1.665,8.506,1.931,.188,.095,.113,'#9b9e8d')
      }
    })
  }
  function WC6(w,d,h){
    // Junto a la torre blanca. Dos alas de ladrillo bajo y piletas en la
    // franja abierta intermedia, siguiendo las imágenes 117 y 119–122.
    whiteTower()
    bed(w,d,h,0,'#e1af87')
    b(0,.01,0,15.92,.026,12.79,'#fff6df',3)
    for(const s of [-1,1]){
      const mid=s*5.188
      frame(mid,0,0,()=>{
        b(0,.023,0,5.976,.037,12.38,'#e39a55',3)
        // El pasillo queda a cielo abierto entre los dos aleros, como en la 122.
        const claro=salas[5].ws,ala=(6.41/2-claro),fondo=1.74
        for(const k of [-1,1])shed(k*(claro+ala/2),-.191,ala,12.981,2.77,'#f4eedf')
        shed(0,-.191-12.981/2+fondo/2,claro*2+.10,fondo,2.70,'#f4eedf')
        partition(0,-6.215,6.117,.217)
        for(const k of [-1,1]){
          const x=2.921*k
          // Las puertas gris azulado de un ala dan al pasillo de las piletas.
          if(s===-1 && k===1) {
            for(const r of [-1,1])partition(x,r*5.514-.05,.197,1.539)
            frame(x-1.583,-.05,-pi/2,()=>stalls(9.48,1.558,0,true))
            b(x,2.43,-.05,.198,.247,9.52,brick,1)
          }else{
            partition(x,0,.197,12.635)
            frame(x-.175*k,-.05,k*pi/2,()=>stalls(9.48,1.558,k>0?1:0))
          }
          partition(2.069*k,5.986,1.882,.206)
          b(k*2.091,1.711,6.104,.923,.75,.057,white)
          for(let j=0;j<7;j++)b(k*2.091,1.439+j*.089,6.137,.791,.048,.036,'#c7c7b2')
        }
        icon(1.405*s,1.764,6.107,s>0?1:0)
        vanity(0,-6.011,5.756,0,3)
        drain(0,0,10.631)
        wc(0,2.218,6.067)
        b(0,2.2,6.008,2.442,.389,.128,brick,1)
        bin(-1.388*s,6.461)
      })
      // Columna central de agua y pasillos ventilados en torno a las pilas.
      laundrySinks(s*.111,0,10.083,-s*pi/2,true)
      for(let j=-2;j<=2;j++){
        const z=2.49*j
        b(s*.689,1.463,z,.067,2.907,.072,iron)
        b(0,2.89,z,1.912,.098,.079,iron)
      }
      partition(0,s*5.141,1.499,.138,brick,1,1.32)
      b(0,1.321,s*5.141,1.532,.059,.17,cream)
      bush(s*3.822,7.313,.706)
      for(let j=0;j<3;j++) {
        const xx=s*(2.137+.244*j)
        pipe(xx,.733,7.551,.063,1.412,teak)
        const q=punto(xx,7.551);jardin.push({g:'copa.mata'+j%2,x:q.x,y:sueloJardin(q.x,q.z)+.72+j*.05,z:q.z,w:.92/1.3,h:(1.16+.22*sin(j*2))/1.2,a:j*2.1,c:['#5a7a38','#668a42','#4e6e33'][j]})
      }
      agave(s*7.44,7.18,.85)
    }
    // Bordillo de césped, placa verde y paso de baldosa rosada de la 119.
    b(0,-.071,8.478,5.975,.093,1.971,'#d99b74',3)
    for(const s of [-1,1]){
      b(s*4.86,-.071,8.127,3.36,.096,1.282,'#85a25c')
      b(s*3.179,-.055,8.141,.053,.104,1.291,'#cec09d')
    }
    pipe(-3.442,.244,8.122,.027,.497,'#965035')
    b(-3.445,.479,8.115,.557,.238,.042,'#538043')
    b(-3.718,.479,8.119,.185,.185,.043,'#538043',0,0,0,.785)
    shed(0,0,2.205,11.114,3.027,white)
    for(const s of [-1,1])b(s*.71,2.884,0,.084,.093,10.761,iron)
  }

  const drumPaint=new T.MeshLambertMaterial({color:'#a7c7c5'})
  const rotatingWash=new T.IcosahedronGeometry(.198,0).scale(1,.76,.176).translate(0,-.035,0)
  function machine(group,x,z,run){
    b(x,.551,z,.903,1.088,.874,enamel)
    b(x,.089,z+.423,.839,.091,.058,'#c0c6c1')
    b(x,.931,z+.443,.814,.181,.036,'#dddccc')
    b(x-.192,.943,z+.478,.324,.087,.047,'#a4b4ad')
    for(let i=0;i<2;i++)tub(x+.146+i*.144,.938,z+.486,.074,.035,iron,.074,pi/2)
    tub(x,.523,z+.468,.651,.121,'#97aaa5',.651,pi/2)
    tub(x,.523,z+.546,.535,.05,'#284b59',.535,pi/2)
    tub(x,.523,z+.575,.47,.026,'#356070',.47,pi/2)
    b(x+.315,.518,z+.532,.066,.132,.066,chrome)
    wall(x,z,.918,.931,0,1.11)
    {
      const wash=new T.Mesh(rotatingWash,drumPaint)
      wash.position.set(x,.523,z+.594)
      const prendas=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),4)
      for(let j=0;j<4;j++){
       let m=new T.Matrix4().makeRotationZ(j*1.57).scale(new T.Vector3(.112,.067,.022)).setPosition(.118*sin(j*1.57),.121*cos(j*1.57),.038)
       prendas.setMatrixAt(j,m);prendas.setColorAt(j,new T.Color([0xec7a52,0xc0ebe4,0xffcb69,0x578ba8][j]))
      }
      wash.add(prendas)
      group.add(wash);drums.push(wash)
      wash.userData.resta=0;wash.rotation.z=run?1.45:.03
      maquinas.push({...punto(x,z+1.018),tambor:wash,numero:maquinas.length+1})
    }
  }
  function plaza(group,w,d,h) {
    bed(w,d,h,0,'#e8c999')
    const q=d/2,L=w/2
    // Lavandería blanca con cuatro máquinas, mesas y cierre de varillas.
    shed(4.708,.039,9.047,d+.496,2.95,white)
    partition(4.672,-q+.091,8.885,.166,white,2)
    for(let j=0;j<4;j++)machine(group,2.113+j*1.164,-q+.676,j===1||j===3)
    {const prev=near;near=true;pilaLarga({frame,b,tub,add,tube,wall,pon,piezas,grifos,floron,punto,mando,pilas,bocas,agarres,P1,poner,light,ladrillo:brick,LISO,LADRILLO,AZULEJO,LOZA,PINTURA,CROMO});near=prev}
    b(3.887,1.654,-q+.328,4.728,.077,.448,white)
    for(let j=0;j<5;j++){
      const x=1.937+.243*j
      b(x,1.884,-q+.321,.182,.368,.176,[cream,'#82a3aa','#91b9ba'][j%3])
      b(x,2.086,-q+.326,.103,.071,.104,'#cc7854')
      b(x,1.903,-q+.414,.136,.129,.036,white)
      b(x,1.891,-q+.44,.104,.032,.016,'#478b9a')
    }
    // Dejar el eje de la puerta de la reja libre hasta la fila de máquinas.
    frame(.682,0,0,()=>{
    for(let j=0;j<2;j++){
      const z=1.868*j-.265
      b(4.454,.922,z,3.213,.097,.899,'#fff9e6')
      b(4.454,.858,z,3.099,.089,.836,'#d9d3be')
      for(let a of [-1,1])for(let t of [-1,1])b(4.454+a*1.445,.418,z+t*.345,.073,.846,.073,enamel)
      wall(4.454,z,3.214,.906,0,.95)
      light(4.454,2.619,z,2.691)
    }
    // Cestos perforados, ropa doblada y bolsas de lavado.
    for(const [x,z] of [[5.38,-.29],[3.17,1.564]]) {
      b(x,1.012,z,.687,.064,.423,'#c3844c')
      b(x,1.091,z,.556,.142,.358,'#7899ae')
      for(const s of [-1,1]) {
        for(let j=0;j<7;j++)b(x-.307+j*.101,1.145,z+s*.195,.049,.245,.031,'#dd9b62')
        b(x,1.255,z+s*.196,.689,.048,.045,'#eabe85')
        b(x,1.143,z+s*.196,.679,.035,.038,'#eabe85')
        b(x+s*.327,1.138,z,.044,.231,.427,'#dea56e')
        add(stone,x+s*.126,1.219,z,.339,.195,.386,s>0?'#d65941':'#f1dfc1')
      }
    }
    for(let j=0;j<4;j++)b(3.564+j*.011,1.014+.067*j,-.261,.62,.073,.387,[blue,cream,'#df7549','#cbdebf'][j])
    })
    for(let j=0;j<=4;j++){
      const x=.33+j*2.16
      b(x,1.446,q-.176,.115,2.881,.122,enamel)
      b(x,1.446,-q+.181,.115,2.881,.122,enamel)
      wall(x,q-.176,.115,.122,0,2.881)
      if(j===1||j===4)continue // vano de paso de la reja
      for(let k=1;k<16;k++)b(x+k*2.16/16,1.311,q-.188,.022,2.624,.022,chrome)
      for(let k=1;k<8;k++) b(x+1.079,.315*k,q-.187,2.16,.02,.025,chrome)
      wall(x+1.079,q-.182,2.16,.079,0,2.53)
    }
    b(4.61,2.536,q-.197,8.672,.073,.062,chrome)
    for(const [x,w] of [[1.41,2.16],[6.81,4.32]])b(x,.093,q-.197,w,.073,.062,chrome)
    b(3.57,.013,q-.197,2.075,.022,.132,chrome)
    // Muro calado de piezas alternadas según las fotografías de archivo.
    for(let j=0;j<3;j++)for(let k=0;k<15;k++)b(L-.242,.318+j*.601,-q+.196+.479*k+.114*(j%2),.148,.613,.322,white)
    wall(L-.244,0,.156,d,0,1.861)
    b(L-.243,1.866,0,.183,.131,d,enamel)
    b(L-.217,2.286,0,.117,.127,d,enamel)
    b(4.63,2.635,q-.178,8.713,.29,.097,enamel)
    plaque(4.698,2.63,q-.107,4.782,.284,[4,963,1016,57])
    plaque(7.052,2.129,q-.137,1.842,.691,[529,223,454,168])
    // La cancela blanca y el peto calado de la foto se dibujan en detalles.js.
    // El paso desde la calle se hace entre el extremo libre y la lavandería.
    wall(-9.98,4.267,2.682,.053,0,2.06)
    wall(-4.66,5.491,8.52,.194,0,1.78)
    // Acceso doble a la zona de aseos junto al muro de ladrillo ocre.
    const C=-4.52,span=9.17
    frame(C,0,0,()=>{
      const {xs,ws}=salas[1]
      shed(0,-.281,span+.338,d-.047,2.831,white,[[-xs-ws,-xs+ws],[xs-ws,xs+ws]])
      partition(0,0,.155,d)
      partition(0,-q+.162,span,.208)
      for(const s of [-1,1]){
        partition(s*4.493,-.103,.173,d-.244)
        partition(s*3.69,q-.622,1.557,.147)
        partition(s*.809,q-.622,1.565,.166)
        b(s*2.251,2.417,q-.622,1.346,.243,.169,brick,1)
        for(const lado of [-1,1])b(s*2.251+lado*.632,1.153,q-.622,.069,2.306,.196,frameColor)
        vanity(s*2.217,-q+.399,4.193,0,3)
        frame(s*.189,.216,-s*pi/2,()=>stalls(3.84,1.45,s>0?1:0))
        frame(s*4.305,.216,s*pi/2,()=>stalls(3.84,1.437,0,false,s>0))
        icon(s*1.24,1.755,q-.518,s>0?1:0)
        drain(s*2.27,-.031,5.214)
      }
      wc(0,2.173,q+.036)
      bin(-.772,q-.204)
    })
    for(let i=0;i<4;i++){
      const z=-q+.362+i*2.092
      b(.218,1.43,z,.106,2.814,.094,white)
      wall(.218,z,.106,.094,0,2.834)
    }
  }
  function coastShowers(group,w,d,h) {
    bed(w,d,h,0,'#e1cba5')
    const water=new T.LineBasicMaterial({color:'#b8eeff',transparent:true,opacity:.77,depthWrite:false})
    for(const [x,z,a] of [[1.02,-1.98,0],[1.02,.049,0],[1.02,1.979,0],[-.965,-.997,pi],[-.965,.995,pi]]){
      const droplets=new T.BufferGeometry()
      droplets.setAttribute('position',new T.BufferAttribute(new Float32Array(67*6),3).setUsage(T.DynamicDrawUsage))
      const stream=new T.LineSegments(droplets,water)
      stream.position.set(x,0,z);stream.rotation.y=-a
      stream.visible=false;stream.frustumCulled=false
      group.add(stream);streams.push(stream)
      duchas.push({x:X+x,z:Z+z,a})
      frame(x,z,a,()=>{
        const n=28,r=.857
        const ang=t=>pi*(.288+1.424*t)
        const height=t=>1.654+.677*t+.018*sin(t*24)
        function P(t,r,k){return [r*cos(ang(t)),height(t)*k,r*sin(ang(t))]}
        const positions=[]
        function face(a,b,c,d){positions.push(...a,...b,...c,...a,...c,...d)}
        for(let i=0;i<n;i++) {
          const t=i/n,u=(i+1)/n
          for(const radius of [r-.062,r+.062])face(P(t,radius,0),P(t,radius,1),P(u,radius,1),P(u,radius,0))
          face(P(t,r-.062,1),P(t,r+.062,1),P(u,r+.062,1),P(u,r-.062,1))
          wall(r*cos(ang((u+t)/2)),r*sin(ang((u+t)/2)),.145,.128,ang((u+t)/2)+pi/2,height(t))
        }
        for(const t of [0,1])face(P(t,r-.062,0),P(t,r+.062,0),P(t,r+.062,1),P(t,r-.062,1))
        const shape=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3))
        add(shape,0,0,0,1,1,1,'#fffae8')
        pipe(-.748,1.037,0,.036,1.856,chrome)
        b(-.529,1.929,0,.473,.038,.049,chrome)
        tub(-.313,1.901,0,.148,.058,iron)
        tub(-.313,1.866,0,.129,.026,chrome)
        frame(-.743,0,-pi/2,()=>tap(0,1.204,0,.132))
        b(.072,.012,0,.227,.023,.228,iron)
        tub(-.133,.008,0,1.179,.012,'#988f7a',1.208)
        for(let i=0;i<5;i++)tub(.36+i*.189,.009,sin(i*3.1)*.52,.411-.058*i,.014,'#b6ad98',.486-i*.056)
        for(let j=0;j<5;j++)b(.072,.029,(j-2)*.044,.207,.022,.021,chrome)
      })
    }
    for(let i=0;i<8;i++){
      bush(-2.976+.035*sin(i*3),-4.1+i*.721,.916+.22*cos(i*4))
      bush(-2.899+i*.81,-4.172+.032*cos(i),1.186+.232*sin(i*2))
      if(i<5)bush(3.043,-4.595+i*.791,1.135+.11*cos(i*3))
    }
    wall(-2.99,-1.425,.797,6.37,0,1.22)
    wall(.04,-4.081,6.733,.904,0,1.382)
    wall(3.09,-2.889,.892,4.087,0,1.36)
    for(let i=0;i<16;i++){
      const x=-2.565+.342*i
      add(stone,x,.082,3.257+.106*sin(i*1.488),.484,.149,.56,i%3===0?'#b59868':'#cdac77')
    }
    pipe(-3.584,2.095,-2.92,.109,4.591,chrome)
    add(bowl,-3.584,4.406,-2.92,.418,.261,.436,white)
    tub(-3.584,4.566,-2.92,.474,.083,iron)
    b(-3.584,2.462,-2.821,.207,.441,.093,'#c04030')
    wall(-3.584,-2.92,.143,.143,0,4.61)
  }
  for(const [i,x,z,a,w,d,h,n] of plots){
    id=i;X=x;Y=h;Z=z;A=a;C=cos(a);S=sin(a)
    brick=['','#a8443a','#ddb475','#c7804d','#c46b48','#b87148','#b26c4d'][id]
    frameColor=id===1?'#efdfad':'#ecebd7'
    batches=[];ox=oz=angle=0;near=false;tejados=[];loteTejado=0;mandos={}
    const group=new T.Group()
    group.name=id===7?'Duchas curvas':id===2?'Lavandería y WC 2':'WC '+id
    bloque=group;group.position.set(x,h,z);group.rotation.y=-a
    group.userData.reconstruccion='Distribución interior aproximada a partir de fotografías de los módulos del camping'
    scene.add(group)
    if(i===2)plaza(group,w,d,h)
    else if(i===6)WC6(w,d,h)
    else if(i===7)coastShowers(group,w,d,h)
    else normalBlock(w,d,h,n)
    const details=[]
    batches.forEach((lote,j)=>{
      const m=new T.Mesh(montar(lote),material)
      m.receiveShadow=true;m.castShadow=j===0||j>=10&&j%2===0
      if(j>=10){
        tejados[(j-10)>>1].mallas.push(m)
        m.name=group.name+' · cubierta '+(j-9)
      }else if(j)details.push(m)
      group.add(m)
    })
    for(const tipo in mandos){
      const m=new T.InstancedMesh(tiposMando[tipo],material,mandos[tipo].length)
      mandos[tipo].forEach((q,i)=>m.setMatrixAt(i,q))
      m.name=group.name+' · mandos '+tipo;m.receiveShadow=true;m.userData.tipo=tipo
      details.push(m);group.add(m)
    }
    rooms.push({group,details,tejados})
  }
  listo()
  const gotas=new T.BufferGeometry()
  gotas.setAttribute('position',new T.BufferAttribute(new Float32Array(84*6),3).setUsage(T.DynamicDrawUsage))
  const lluvia=new T.LineSegments(gotas,new T.LineBasicMaterial({color:0xbcecff,transparent:true,opacity:.87,depthWrite:false}))
  lluvia.name='Agua de la cabina';lluvia.frustumCulled=false;lluvia.visible=false
  scene.add(lluvia)
  let remaining=0,active=-1,interior=null
  function mojar(seconds=8,cabina=null){
    remaining=Math.max(0,seconds);active=-1;interior=cabina
    if(interior){
      const o=cabina.ducha
      lluvia.position.set(o.x,o.base,o.z);lluvia.rotation.y=-o.a
    }
    if(!remaining){lluvia.visible=false;for(const m of streams)m.visible=false}
  }
  function update(t,dt,camera,pos) {
    if(camera?.position)for(const {group,details,tejados} of rooms) {
      const d=group.position.distanceToSquared(camera.position)
      group.visible=d<230*230
      for(const m of details)m.visible=d<48*48
      for(const r of tejados){const v=!tapaVista(camera.position,pos,r.x,r.z,r.a,r.w,r.d,r.h);for(const m of r.mallas)m.visible=v}
    }
    for(const m of drums)if(m.userData.resta>0){
      m.userData.resta=Math.max(0,m.userData.resta-dt)
      m.rotation.z+=dt*(m.userData.resta<3.6?12.4:3.75+1.67*cos(t*3))*Math.min(1,m.userData.resta,12-m.userData.resta)
    }
    remaining=Math.max(0,remaining-(dt||0))
    lluvia.visible=remaining>0&&!!interior
    if(lluvia.visible){
      const p=gotas.attributes.position
      for(let j=0;j<84;j++)for(let k=0;k<2;k++){
        const f=Math.min(1,((1.64*t+j*.618)%1)+k*.054),a=j*2.399
        const r=.043+.171*f*(.76+.24*sin(j*6.112))
        p.setXYZ(j*2+k,r*cos(a),1.942-1.886*f*(.32+.68*f),.045+.406*f+r*sin(a))
      }
      p.needsUpdate=true
    }
    if(!interior&&remaining>0&&active<0&&pos){
      let min=Infinity
      for(let i=0;i<duchas.length;i++){
        const d=Math.hypot(pos.x-duchas[i].x,pos.z-duchas[i].z)
        if(d<min){min=d;active=i}
      }
    }
    for(let i=0;i<streams.length;i++){
      const m=streams[i]
      m.visible=!interior&&remaining>0&&active===i
      if(!m.visible)continue
      const p=m.geometry.attributes.position
      for(let j=0;j<67;j++){
        const f=(t*1.741+j*.618+i*.31)%1, a=j*2.2637+i*.8
        for(let k=0;k<2;k++){
          const r=Math.min(1,f+.053*k),w=.032+r*.164*(.79+.31*sin(j*3.78))
          p.setXYZ(j*2+k,-.313+r*.251+cos(a)*w,1.851-r*r*1.817,sin(a)*w)
        }
      }
      p.needsUpdate=true
    }
  }
  // Las piezas sueltas: `colocar` pone una donde diga la matriz, en los ejes del
  // bloque, y sin matriz la devuelve a su sitio.
  const giro=new T.Matrix4(),puesto=new T.Matrix4()
  function colocar(o,M){
    const malla=o.malla??=o.bloque.children.find(q=>q.userData.tipo===o.tipo)
    malla.setMatrixAt(o.i,M||o.m);malla.instanceMatrix.needsUpdate=true
  }
  // Abre el mando frío de un lavabo o una pila: 0 cerrado, 1 abierto.
  function girar(o,k){
    colocar(o.mando,puesto.multiplyMatrices(o.mando.m,o.mando.tipo==='mono'?giro.makeRotationX(-.44*k):giro.makeRotationY(-(o.pila?2.3:1.95)*k)))
  }
  // Los dos pomos de una ducha.
  function abrir(o,azul,rojo){
    colocar(o.azul,puesto.multiplyMatrices(o.azul.m,giro.makeRotationY(-2.1*azul)))
    colocar(o.rojo,puesto.multiplyMatrices(o.rojo.m,giro.makeRotationY(-2.1*rojo)))
  }
  // Vuelca la jabonera: a 2,3 radianes la boquilla mira a la mano.
  const volcar=(bola,ang)=>colocar(bola,puesto.multiplyMatrices(bola.m,giro.makeRotationX(ang)))
  Object.assign(WC2,{colocar,girar})
  return {walls,update,duchas,mojar,lavabos,maquinas,placas,espejos,cabinas,pilas,inodoros,girar,abrir,volcar,colocar,lluvia,streams,material,sueltos:tiposMando}
}
