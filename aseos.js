import {luzDeAseos} from './luz-aseos.js'
import {pintarPlacas} from './ceramica.js'
import {espejosDeAseo} from './espejos.js'
import {loza} from './porcelana.js'
import {tapaVista} from './entradas.js'
import {escalonar} from './detalle.js'
import * as T from 'three'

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

const cream='#f7edce', white='#fffdf0', sun='#fff4c6', concrete='#d5c6ae', iron='#495758', chrome='#9ea9a4'
const enamel='#fffef5', deep='#213e42', teak='#8a5234', blue='#6899a7', brown='#634531'
function surface(kind){
  const cv=document.createElement('canvas'), ctx=cv.getContext('2d')
  cv.width=cv.height=512
  const brick=kind===1, terrazzo=kind===3
  const nx=brick?8:terrazzo?5:12, ny=brick?24:nx, w=512/nx, h=512/ny
  ctx.fillStyle=brick?'#888888':terrazzo?'#c2bdad':'#c3c0ba';ctx.fillRect(0,0,512,512)
  for(let j=0;j<ny;j++) for(let i=-1;i<nx;i++) {
    const x=(i+(brick&&j%2?.5:0))*w,y=j*h
    const l=brick?211+38*(sin(i*4.77+j*1.6+cos(j+i*2))+1)*.5:244+(terrazzo?5:3.5)*sin((i+12)*(j+5)*.995)
    ctx.fillStyle='rgb('+l+','+l+','+l+')'
    ctx.fillRect(x+.77,y+.77,w-1.54,h-1.54)
    ctx.fillStyle='#fffa';ctx.fillRect(x+1,y+1,w-2,1.3)
    ctx.fillStyle=brick?'#0004':'#0001';ctx.fillRect(x+1,y+h-2,w-2,1.4)
  }
  if(brick||terrazzo) {
    const data=ctx.getImageData(0,0,512,512)
    let seed=92
    for(let i=0;i<data.data.length;i+=4){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const gr=seed/4294967296
      const n=(gr-.57)*(brick?42:36)-(terrazzo&&gr<.067?64:0)
      data.data[i]+=n;data.data[i+1]+=n;data.data[i+2]+=n
    }
    ctx.putImageData(data,0,0)
  }
  if(terrazzo){
    for(let i=0;i<11800;i++){
      const x=256+255.8*sin(i*3.13),y=256+255.8*sin(i*2.13)
      ctx.fillStyle=i%3?'#5c45372e':'#fffee6b3'
      ctx.fillRect((x+i*.913)%512,(y+i*1.526)%512,1.3+sin(i),1.35+.8*cos(i*6.37))
    }
  }
  const tex=new T.CanvasTexture(cv)
  tex.colorSpace=T.SRGBColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4
  return tex
}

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
  const espejos=espejosDeAseo(),placas=[],piezas=loza(),cabinas=[],pilas=[]
  let bloque
  const walls=[], rooms=[], duchas=[], streams=[], drums=[], lavabos=[], maquinas=[]
  const mats=[null,surface(1),surface(2),surface(3),signs()].map(map=>
    new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map}))
  const cube=new T.BoxGeometry(1,1,1), disk=new T.CylinderGeometry(.5,.5,1,10)
  const stone=new T.IcosahedronGeometry(.5,0), tube=new T.CylinderGeometry(.5,.5,1,5)
  const mouth=new T.TorusGeometry(.416,.084,7,22).rotateX(-pi/2)
  const quad=new T.PlaneGeometry(1,1)
  const sombra=luzDeAseos(mats)
  let X,Z,Y,A,C,S,batches,ox,oz,angle,id,brick,frameColor,near,tejados,loteTejado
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
  function wall(x,z,w,d,a=0,h=2.52) {
    const u=ox+x*cos(angle)-z*sin(angle),v=oz+z*cos(angle)+x*sin(angle)
    sombra(id,u,v,w,d,angle+a,h<1.14?.7:1)
    walls.push([X+u*C-v*S,Z+u*S+v*C,w,d,A+angle+a,Y+h])
  }
  function add(g,x,y,z,w,h,d,c,mat=0,a=0,tilt=0,roll=0,uv=null) {
    const batch=batches[loteTejado||mat+(near?5:0)]??={p:[],c:[],i:[],uv:[],inicios:[]}
    batch.inicios.push(batch.i.length)
    const n=batch.p.length/3, at=g.attributes.position
    if(!palette.has(c))palette.set(c,new T.Color(c))
    const col=palette.get(c)
    const x0=ox+x*cos(angle)-z*sin(angle), z0=oz+z*cos(angle)+x*sin(angle)
    const ca=cos(a+angle),sa=sin(a+angle),ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll)
    for(let i=0;i<at.count;i++) {
      const px=at.getX(i)*w, py=at.getY(i)*h, pz=at.getZ(i)*d
      const xx=px*cr-py*sr, yy=px*sr+py*cr
      const zz=pz*ct+yy*st
      batch.p.push(x0+xx*ca-zz*sa,y+yy*ct-pz*st,z0+zz*ca+xx*sa)
      // Sombra suave en la base de las piezas y remate más claro.
      const ground=y+yy*ct-pz*st
      let light=mat===3?1:(.71+.28*Math.min(1,Math.max(0,ground/.88)))
      if(loteTejado&&c==='#fff7cf')light*=2.02
      if(g===cube&&mat===0&&d<.25&&h<.2)light*=i>=12&&i<16?.71:i<8?.94:1
      if(g.attributes.luz)light*=g.attributes.luz.getX(i)
      batch.c.push(col.r*light,col.g*light,col.b*light)
      if(mat) {
        const u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i)
        if(uv) batch.uv.push((uv[0]+u*uv[2])/1024,1-(uv[1]+(1-v)*uv[3])/1024)
        else {
          const tile=mat===1?2:mat===2?1.8:1.75
          if(g===cube&&mat===2){
            const U=x0+xx*ca-zz*sa,V=z0+zz*ca+xx*sa
            const horizontal=i>=8&&i<16
            const ejeX=horizontal||(i<8?abs(sa)>abs(ca):abs(ca)>abs(sa))
            batch.uv.push((ejeX?U:V)/tile,(horizontal?V:ground)/tile)
          }else batch.uv.push(u*(i<8?d:w)/tile,v*(i>=8&&i<16?d:h)/tile)
        }
      }
    }
    if(g.index) for(const j of g.index.array)batch.i.push(n+j)
    else for(let j=0;j<at.count;j++)batch.i.push(n+j)
  }
  const b=(...args)=>add(cube,...args)
  const tub=(x,y,z,w,h,c,d=w,tilt=0)=>add(disk,x,y,z,w,h,d,c,0,0,tilt)
  const pipe=(x,y,z,w,h,c,d=w,tilt=0)=>add(tube,x,y,z,w,h,d,c,0,0,tilt)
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
  function bush(x,z,r,flowers=false){
    for(let i=0;i<7;i++){
      const a=i*2.35
      add(stone,x+cos(a)*r*.4,r*(.38+.12*i/7),z+sin(a)*r*.42,r*.84,r*(.89+.15*sin(i)),r*.92,
        ['#6c8735','#4a7436','#72963e','#8c9c4a'][i%4])
      if(flowers)for(let k=0;k<3;k++){
        const s=a+.34*k
        add(stone,x+cos(s)*r*.58,r*(.78+.12*sin(s*4)),z+sin(s)*r*.57,.098,.079,.102,
          ['#ef654a','#f7a382','#f5e4ad','#d6464a'][(k+i)%4])
      }
    }
  }
  function agave(x,z,r) {
    for(let i=0;i<17;i++){
      const a=i*2.4,tilt=.155+.067*i
      frame(x,z,a,()=>add(newLeaf,0,.36*r*cos(tilt),.36*r*sin(tilt),.15*r,1.28*r,.066*r,['#658662','#9eaf72','#63856a'][i%3],0,0,tilt))
    }
  }
  const newLeaf=new T.ConeGeometry(.5,1,4)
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
  function light(x,y,z,w=1.6){
    b(x,y,z,w,.101,.165,'#d0c9ac')
    b(x,y-.062,z,w-.088,.088,.112,'#fffada')
    for(const k of [-1,1]) b(x+k*(w*.5-.07),y-.041,z,.046,.128,.145,'#b3b395')
  }
  function metal(x,y,z,d=.034,h=.066,tilt=0) {
    tub(x,y,z,d,h,'#727f7c',d,tilt)
    pipe(x-.006,y+.001,z+(tilt===0?d*.47:0),d*.23,h,'#e8eee8',d*.23,tilt)
  }
  function sink(x,z) {
    add(piezas.lavabo,x,0,z,1,1,1,'#fffef2')
    b(x,.773,z+.077,.647,.153,.143,'#f9f8e9')
    b(x,.851,z+.046,.632,.039,.079,enamel)
    tub(x,.692,z+.32,.071,.011,chrome)
    pipe(x,.7,z+.32,.04,.008,deep)
    b(x,.804,z+.157,.054,.014,.014,iron)
    // Sifón de botella, collarines, codo y salida horizontal.
    pipe(x,.491,z+.32,.05,.22,'#efe7d4')
    tub(x,.431,z+.32,.087,.148,'#dfd9c8')
    for(let y of [.363,.501,.589])tub(x,y,z+.32,.095,.023,'#f6efdb')
    pipe(x,.457,z+.174,.061,.282,'#e6ddc9',.061,pi/2)
    tub(x,.457,z+.031,.108,.056,chrome,.108,pi/2)
    for(const s of [-1,1]){
      const u=x+.096*s
      metal(u,.873,z+.082,.042,.076)
      metal(u,.92,z+.082,.063,.036)
      tub(u,.943,z+.082,.025,.011,s<0?'#ab4131':'#27759a')
      b(u,.917,z+.082,.103,.015,.022,'#c2cac5')
    }
    metal(x,.892,z+.094,.057,.12)
    metal(x,.961,z+.188,.035,.206,pi/2)
    metal(x,.94,z+.28,.035,.058)
    tub(x,.907,z+.28,.041,.016,'#566862')
    b(x+.293,1.007,z+.013,.105,.098,.033,'#e3ddc6')
    tub(x+.293,1.007,z+.033,.072,.022,'#d3c9b4',.072,pi/2)
    for(const s of [-1,1])pipe(x+.293+s*.014,1.007,z+.048,.009,.012,iron,.01,pi/2)
  }
  function vanity(x,z,w,a=0,count=3){
    frame(x,z,a,()=>{
      b(0,1.289,0,w,2.578,.147,cream,2)
      wall(0,0,w,.147)
      b(0,.057,.086,w,.116,.049,'#bbad96')
      if(id===1)for(const y of [.977,2.273])b(0,y,.079,w,.159,.02,brown,2)
      const prev=near;near=true
      const L=Math.min(w-.22,count*.829)
      const H=.978,ancho=L+.126,alto=1.574
      b(0,alto,.105,ancho+.035,H+.037,.057,'#707566')
      b(0,alto,.139,ancho,H,.018,'#849994')
      espejos.registrar(bloque,punto(0,.156),alto,ancho,H)
      for(const s of [-1,1]){
        b(s*(ancho/2+.011),alto,.148,.019,H+.036,.025,'#dedac8')
        b(0,alto+s*(H/2+.012),.144,ancho+.052,.024,.021,'#cfcebc')
        const u=(L/2+.178)*s
        b(u,1.173,.158,.149,.257,.122,'#f2ebcf')
        b(u,1.191,.221,.102,.127,.013,'#86a398')
        b(u,1.304,.219,.146,.039,.049,enamel)
        b(u,1.049,.182,.058,.048,.045,iron)
      }
      for(let j=0;j<count;j++){
        const sx=((j+.5)/count-.5)*L
        sink(sx,.093)
        lavabos.push({...punto(sx,.947),grifo:punto(sx,.373),lado:sx>0?-1:1})
      }
      b(0,1.06,.145,ancho+.074,.036,.159,'#fffcef')
      b(0,1.037,.219,ancho+.049,.017,.024,'#b8b9ab')
      light(0,2.251,.202,Math.min(1.62,L*.73))
      wall(0,.263,L,.674,0,.96)
      near=prev
    })
  }
  function laundrySinks(x,z,w,a=0,island=false){
    frame(x,z,a,()=>{
      const high=island?1.309:2.518
      b(0,high*.5,0,w,high,.149,white,2)
      b(0,.085,.075,w,.168,.026,'#b3b3a5',2)
      for(const y of (island?[.97]:[.97,2.292]))b(0,y,.077,w,.153,.022,id===1?'#593f35':'#d6ded1',2)
      const n=Math.max(2,floor((w-.16)/.916)), L=(w-.18)/n
      b(0,.757,.108,w-.116,.198,.104,'#d7cbb0')
      b(0,.817,.611,w-.106,.087,.044,'#f6f1db')
      wall(0,.383,w,.618,0,.949)
      const prev=near;near=true
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*L
        add(piezas.pila,x,0,0,L,1,1,'#fff8dd')
        b(x+L/2,.848,.35,.049,.043,.55,'#fff7dd')
        pipe(x,.281,.329,.065,.562,'#e2ddcb')
        tub(x,.517,.329,.107,.056,'#dbd3bc')
        tub(x,.078,.329,.076,.084,'#c7c6ae')
        tub(x,.623,.329,.09,.013,chrome)
        pipe(x,.633,.329,.044,.008,iron)
        tap(x,1.147,.081,.292)
        pilas.push({...punto(x,1.011),grifo:punto(x,.373),pila:true})
        if(id!==6&&j%3===0)light(x,2.173,.167,1.354)
      }
      b(-n*L/2,.847,.347,.051,.041,.55,'#fff8e4')
      near=prev
    })
  }
  function toilet(x,z){
    add(bowl,x,.223,z+.416,.416,.326,.527,enamel)
    tub(x,.39,z+.451,.334,.027,'#8ba7a7',.395)
    add(mouth,x,.424,z+.422,.44,.097,.54,white)
    b(x,.677,z+.13,.387,.473,.226,enamel)
    b(x,.917,z+.13,.402,.043,.245,'#e4e6d9')
    pipe(x,.95,z+.136,.073,.032,chrome)
    wall(x,z+.35,.427,.684,0,.922)
  }
  function urinal(x,z){
    add(piezas.urinario,x,0,z,1,1,1,enamel)
    pipe(x,.561,z+.109,.076,.127,white)
    tub(x,.499,z+.109,.098,.025,chrome)
    metal(x,1.257,z+.067,.032,.203)
    metal(x,1.335,z+.047,.099,.098,pi/2)
    pipe(x,.818,z+.074,.052,.014,chrome,.052,pi/2)
    wall(x,z+.159,.34,.391,0,1.03)
  }
  function shower(w,d){
    const puesto=punto(0,.558)
    cabinas.push({...puesto,ancho:w,fondo:d,ducha:punto(0,.211)})
    const code=id===1?'#77a4a1':'#5b9294'
    b(0,.028,d/2,w-.065,.044,d,code,2)
    b(-.092,.052,.35,.148,.014,.144,iron)
    for(let i=0;i<5;i++)b(-.092,.055,.35+(i-2)*.025,.136,.004,.009,chrome)
    // Chapetones esmaltados, alcachofa inclinada y ganchos tras la hoja.
    for(const s of [-1,1]){
      tub(s*.138,1.17,.029,.127,.027,'#838d87',.127,pi/2)
      b(-w*.5+.108,1.595,d*.578+s*.105,.104,.026,.031,chrome)
      pipe(-w*.5+.151,1.63,d*.578+s*.105,.028,.072,iron)
    }
    tub(0,1.961,.239,.131,.026,'#616961',.131,-.62)
    tub(0,1.943,.251,.112,.014,'#a4a899',.112,-.62)
    for(const s of [-1,1]){
      pipe(s*.138,1.17,.064,.084,.085,chrome,.084,pi/2)
      pipe(s*.138,1.17,.122,.046,.045,s>0?'#c16b57':'#4677ad',.046,pi/2)
    }
    pipe(0,2.037,.117,.044,.182,iron,.044,pi/2)
    pipe(0,1.987,.206,.11,.086,chrome,.11,-.62)
    b(w*.5-.168,.49,d-.484,.282,.076,.53,enamel)
    b(w*.5-.086,.27,d-.468,.053,.49,.409,concrete)
    wall(w*.5-.168,d-.484,.249,.519,0,.53)
    for(let i=0;i<3;i++)b(w*.5-.174,.531,d-.48+(i-1)*.122,.278,.011,.014,chrome)
    pipe(-w*.5+.105,1.39,d*.639,.055,.139,iron,.055,pi/2)
  }
  function stalls(length,depth=1.64,phase=0){
    const count=Math.max(2,Math.round(length/1.26)),step=length/count
    const paint=id===6?'#97bbc3':id===4?'#b8c5a5':'#e9d48c'
    b(0,1.249,0,length,2.494,.136,white,2)
    wall(0,0,length,.145)
    b(0,2.281,depth,length+.072,.093,.091,enamel)
    for(let k=0;k<=count;k++){
      const left=-length/2+step*k
      b(left,1.157,depth*.5,.087,2.314,depth,white,2)
      wall(left,depth*.5,.087,depth,0,2.32)
      b(left,1.148,depth,.124,2.285,.121,white)
      if(k===count)continue
      const x=left+step*.5
      const open=(k%3!==1)
      const prev=near;near=true
      if(open){
        frame(x,.076,0,()=>{
          for(const k of [-1,1]) b(k*(step/2-.051),.045,(depth-.134)/2,.023,.079,depth-.134,'#9c9b8c')
          b(0,.053,.011,step-.11,.095,.023,'#a8a796')
          if(depth>2.026&&(k+phase)%3!==0&&k!==count-1) {
            b(step/2-.189,.435,depth-.502,.281,.066,.542,white)
            wall(step/2-.191,depth-.502,.261,.532,0,.52)
            b(step/2-.093,.228,depth-.502,.031,.437,.415,chrome)
            b(-step/2+.116,1.631,depth-.474,.172,.051,.035,iron)
          }
          if((k+phase)%3===0||k===count-1)shower(step,depth-.104)
          else toilet(0,.039)
        })
      }
      const a=open?(depth<1.6?-1.532:-1.484):0
      const hinge=left+.071
      frame(hinge,depth-.035,a,()=>{
        const wd=step-.153
        for(let v of [.363,1.518]){pipe(.008,v,.032,.029,.127,chrome);b(.035,v,.036,.067,.08,.009,iron)}
        b(wd-.014,.977,0,.022,1.652,.057,'#c6c5a9')
        b(wd-.115,.924,.049,.107,.038,.023,chrome)
        b(wd-.06,1.051,.042,.03,.044,.014,open?'#65ae7a':'#d05743')
        b(wd/2,.988,0,wd,1.674,.049,paint)
        for(let j=1;j<7;j++)b(j*wd/7,1.005,.026,.008,1.56,.005,id===6?'#779fa6':'#c8af70')
        for(const x of [.028,wd-.028])b(x,.989,0,.043,1.69,.062,id===6?'#cedecc':'#f9e9bf')
        b(wd/2,.172,0,wd,.039,.068,id===6?'#89a5a9':'#dfce94')
        b(wd/2,1.789,0,wd,.055,.073,cream)
        b(wd-.13,1.05,.049,.077,.148,.041,iron)
        b(wd-.17,1.083,.081,.154,.032,.03,chrome)
        wall(wd*.5,0,wd,.052,0,1.835)
      })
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
  function abrirTejado(x,z,w,d,h){
    const u=ox+x*cos(angle)-z*sin(angle),v=oz+z*cos(angle)+x*sin(angle)
    loteTejado=10+tejados.length
    tejados.push({x:X+u*C-v*S,z:Z+u*S+v*C,a:A+angle,w,d,h:h+Y})
  }
  function gable(w,d){
    abrirTejado(0,0,w+1.24,d+.61,2.79)
    const ang=id===1?.108:.059, ridge=2.79+Math.tan(ang)*w/2
    for(const s of [-1,1]){
      const L=w/2+.62, y=ridge-L/2*Math.tan(ang)
      const roof=(x,h,z,l,q,t,c)=>b(x*s,ridge-x*Math.tan(ang)+h,z,l/cos(ang),q,t,c,0,0,0,-s*ang)
      roof(L*.5,0,0,L,.125,d+.61,'#e6dcc0')
      // Paños traslúcidos, limatesas y vigas bajo el alero.
      const stripe=Math.min(2.07,L*.24)
      for(const level of [-.077,.075])roof(L*.31,level,0,stripe,.045,d+.621,'#fffae5')
      // Nervaduras vistas desde abajo, franjas de luz y correas.
      if(id===1){
        for(const frac of [.14,.224,.37,.45,.81]){
          const ventana=frac>.2&&frac<.4
          roof(L*frac,-.079,0,ventana?.861:.067,ventana?.048:.113,d+.41,ventana?'#fffbd9':'#dcc38b')
        }
        for(let j=0;j<d/.178;j++){
          const z=-d/2+j*.178
          roof(L*.5,-.076,z,L,.034,.052,'#cab995')
        }
        for(const x of [L*.31,L*.766])roof(x,-.1,0,1.68,.041,d+.583,'#fff7cf')
        for(let k=0;k<6;k++){
          const z=(k-2.5)*2.045
          b(s*2.43,ridge-.526,z,.094,.069,2.658,'#e1c986',0,.159,0,s*.029)
        }
      }
      for(let j=0;j<d/.272;j++){
        roof(L*.5,.087,-d/2+j*.272,L,.061,.095,'#efe5cf')
      }
      const n=Math.ceil(d/2.15)
      for(let j=0;j<=n;j++){
        const z=(j/n-.5)*(d+.39)
        roof(L*.5,-.137,z,L,.149,.106,cream)
        if(j===0||j===n) {
          roof(L*.5,-.032,z+(j===0?-.14:.14),L+.083,.233,.125,cream)
          b(0,2.656,z,w-.3,.124,.139,frameColor)
          b(L*.367*s,(ridge+2.628)*.5-.177,z,Math.hypot(L*.734,ridge-2.98),.096,.092,frameColor,0,0,0,-s*Math.atan2(ridge-2.98,L*.734))
          b(0,(2.67+ridge)/2,z,.088,ridge-2.67,.099,frameColor)
        }
      }
      b((L-.114)*s,y-L/2*Math.tan(ang)-.108,0,.129,.143,d+.683,cream)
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
    b(0,ridge+.094,0,.262,.148,d+.763,white)
    loteTejado=0
  }
  function shed(x,z,w,d,y,col=cream){
    abrirTejado(x,z,w,d,y)
    b(x,y,z,w,.135,d,col)
    for(let j=0;j<=Math.ceil(w/.254);j++){
      const u=x+w*(j/Math.ceil(w/.254)-.5)
      b(u,y+.08,z,.095,.059,d+.042,'#f8f0db')
      if(id===6||id===2)b(u,y-.077,z,.063,.029,d+.017,'#d7cdb5')
    }
    for(const s of [-1,1]){
      b(x+s*(w/2-.09),y-.107,z,.116,.149,d+.11,white)
      b(x,y-.009,z+s*d/2,w+.014,.167,.105,col)
    }
    const n=Math.ceil(d/2.2)
    for(let k=0;k<=n;k++)b(x,y-.133,z+(k/n-.5)*(d-.414),w-.107,.143,.098,frameColor)
    loteTejado=0
  }
  function dispensador(){
    tub(0,1.281,0,.343,.142,'#e9dfc3',.343,pi/2)
    tub(0,1.281,.073,.317,.039,'#fcf2d9',.317,pi/2)
    tub(0,1.297,.095,.063,.013,'#beb6a1',.063,pi/2)
    b(0,1.176,.094,.068,.064,.017,'#b2ad9e')
    b(0,1.097,.045,.099,.063,.006,white,0,-.31)
    for(const s of [-1,1])pipe(s*.046,1.38,.096,.018,.009,iron,.018,pi/2)
  }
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
      const zN=rear+1.239,zS=front-.397
      const rincón=id===1&&s<0,zExterior=rincón?zS-2.034:zS
      frame(s*(p-.132),(zExterior+zN)/2,s*pi/2,()=>stalls(zExterior-zN,cabinD,0))
      const innerEnd=zS-(s<0?1.87:0)
      frame(s*.14,(innerEnd+zN)/2,-s*pi/2,()=>stalls(innerEnd-zN,cabinD,s<0?1:0))
      if(rincón){
        // El biombo separa los dos urinarios del pasillo. El extremo libre
        // queda tras la hoja de la entrada, dejando paso por ambos lados.
        partition(-4.063,front-1.42,.147,2.79,brick,1,2.43)
        frame(-4.18,front-1.32,pi/2,()=>dispensador())
        b(-7.431,1.226,front-.109,2.43,2.451,.088,enamel,2)
        for(const y of [.797,2.158])b(-7.431,y,front-.158,2.431,.149,.018,brown,2)
        b(-8.628,1.21,front-1.214,.074,2.42,2.23,cream,2)
      }
      if(s<0) frame(rincón?-5.127:-.143,rincón?front-.158:zS-.837,rincón?pi:pi/2,()=>{
        b(0,1.235,0,1.91,2.47,.156,enamel,2)
        for(const y of [.797,2.158])b(0,y,.083,1.882,.151,.014,brown,2)
        b(0,2.13,.182,.585,.045,.268,'#eee8d8')
        pipe(0,1.707,.101,.046,.289,chrome)
        for(const s of [-1,1])pipe(.387*s,1.463,.14,.036,.261,chrome)
        for(const x of [-.387,.387])urinal(x,.084)
        b(0,1.947,.19,.56,.342,.245,enamel)
        b(0,1.689,.128,1.061,.038,.057,chrome)
      })
      vanity(s*p*.5,rear+.164,p-.283,0,id===1?3:p>6?4:3)
      drain(s*p*.5,mid+.356,len-.808)
      // Piletas alineadas bajo los porches laterales. El acceso a ambos
      // extremos queda abierto detrás de la celosía.
      laundrySinks(s*(p+.151),mid,len,-s*pi/2)
      const screenTint=id===3?'#fbf8e6':id===1?'#af5145':'#b96547'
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
        b(x,1.211,front,.109,2.429,.204,teak)
        b(x,1.17,front-.32,.097,2.189,.476,teak)
        for(let l=0;l<4;l++)b(x,1.2,front-.191-l*.123,.124,2.096,.013,'#ad7546')
      }
      b(s*(edge+.99),2.369,front,1.915,.154,.206,teak)
      frame(s*(left+.329),front-.179,pi,dispensador)
      if(id===1){
        // Postigos de lamas de madera barnizada y chapa en el zócalo.
        const u=s*(edge+.32)
        for(let j=0;j<4;j++){
          const x=u+s*(j-1.5)*.117
          b(x,1.183,front,.115,2.329,.087,['#844728','#955631','#aa6938','#96582d'][j])
          for(let r=0;r<3;r++)add(stone,x+.022*sin(4*r+j),.68+r*.61+.21*sin(j),front+.044,.026,.056,.005,'#6e3c23')
        }
        b(u,.13,front,.471,.249,.093,'#b8aea0')
        wall(u,front,.471,.097,0,2.33)
        // La hoja está recogida en un lateral. La cámara y el paso usan el mismo ancho libre.
      }
      if(s===1) {
        tub(s*(p-.286),1.43,front+.226,.173,.536,'#c43b2c')
        pipe(s*(p-.286),1.742,front+.221,.066,.136,iron)
        b(s*(p-.286),1.467,front+.313,.096,.125,.014,cream)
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
      for(const shade of [-1,1]) light(s*p/2,2.584,mid+shade*len*.25)
      b(s*p*.5,2.56,mid,.071,.084,len,frameColor)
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
        shed(s*w*.255,0,w*.5+.312,d+.57,2.862)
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
        b(0,.023,0,5.976,.037,12.38,'#d7ad82',3)
        shed(0,-.191,6.41,12.981,2.77,'#f4eedf')
        partition(0,-6.215,6.117,.217)
        for(const k of [-1,1]){
          const x=2.921*k
          // Las puertas gris azulado de un ala dan al pasillo de las piletas.
          if(s===-1 && k===1) {
            for(const r of [-1,1])partition(x,r*5.514-.05,.197,1.539)
            frame(x-1.583,-.05,-pi/2,()=>stalls(9.48,1.558,0))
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
        light(0,2.515,1.397)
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
        add(stone,xx,1.281+j*.121,7.551,.73,.975+.27*sin(j),.731,['#597839','#67833d','#7d9845'][j])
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
      shed(0,-.281,span+.338,d-.047,2.831,white)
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
        frame(s*4.305,.216,s*pi/2,()=>stalls(3.84,1.437,0))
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
    brick=['','#b34e3a','#cd9e65','#c7804d','#c46b48','#b87148','#b26c4d'][id]
    frameColor=id===1?'#efdfad':'#ecebd7'
    batches=[];ox=oz=angle=0;near=false;tejados=[];loteTejado=0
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
    for(let j=0;j<batches.length;j++){
      if(!batches[j])continue
      const {p,c,uv,i}=batches[j],g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('color',new T.Float32BufferAttribute(c,3))
      if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(i);g.computeVertexNormals()
      escalonar(g,batches[j].inicios)
      const m=new T.Mesh(g,mats[j>=10?0:j%5])
      m.receiveShadow=true;m.castShadow=j<5||j>=10
      if(j>=10){
        tejados[j-10].mesh=m
        m.name=group.name+' · cubierta '+(j-9)
      }else if(j>=5)details.push(m)
      group.add(m)
    }
    rooms.push({group,details,tejados})
  }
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
      for(const r of tejados)r.mesh.visible=!tapaVista(camera.position,pos,r.x,r.z,r.a,r.w,r.d,r.h)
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
  return {walls,update,duchas,mojar,lavabos,maquinas,placas,espejos,cabinas,pilas,lluvia,streams}
}
