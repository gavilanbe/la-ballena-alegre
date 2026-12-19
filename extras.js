import * as T from 'three';

// Veraneantes. Una sola malla por persona. Sólo la boca interpola dos huesos.
// Los volúmenes se solapan un poco en las articulaciones, como en el protagonista.
const fabric = new T.MeshStandardMaterial({vertexColors:true,roughness:.89});
const models = new Map();
// Sin UV, las costuras de esfera y cilindro y los centros de las tapas son
// vértices equivalentes. Se sueldan una vez, sin eliminar caras ni aristas.
function plantilla(geo){
  const indices=[],pos=[],nor=[],seen=new Map(),remap=[];
  const {position:p,normal:n}=geo.attributes;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
    const key=[x,y,z,nx,ny,nz].map(x=>Math.round(x*1e7)).join('/');
    if(!seen.has(key)){
      seen.set(key,pos.length/3);pos.push(x,y,z);nor.push(nx,ny,nz);
    }
    remap.push(seen.get(key));
  }
  for(const i of geo.index.array)indices.push(remap[i]);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  geo.deleteAttribute('uv');geo.setIndex(indices);return geo;
}
const sphereForms=new Map(),cylinderForms=new Map(),cube=new T.BoxGeometry();
const segment=plantilla(new T.CylinderGeometry(1,1,1,5,1,true));
// El óvalo de los ojos se ve de frente. El giro conserva su contorno
// con catorce lados sin gastar triángulos en la parte oculta.
const ovalo=plantilla(new T.SphereGeometry(1,14,2,0,Math.PI*2,0,Math.PI*.591)
  .rotateX(Math.PI/2).scale(1.043,1.043,1));
const up=new T.Vector3(0,1,0);
// Área de trabajo compartida. Las mallas solo retienen la porción que ocupan.
let P,N,C,J,W,I;
function reservar(n){
  P=new Float32Array(3*n);N=new Int16Array(3*n);C=new Uint16Array(3*n);
  J=new Uint8Array(4*n);W=new Uint8Array(4*n);I=new Uint16Array(9*n);
  for(let i=0;i<n;i++)W[i*4]=255;
}
reservar(4096);
function ampliar(){
  const p=P,n=N,c=C,j=J,w=W,i=I;
  reservar(2*P.length/3);P.set(p);N.set(n);C.set(c);J.set(j);W.set(w);I.set(i);
}
// Three actualiza también los hijos de los grupos invisibles. Los huesos de
// un campista distante se actualizan de nuevo al entrar en el radio visible.
class Veraneante extends T.Group{
  updateMatrixWorld(force){
    if(this.visible)super.updateMatrixWorld(force);
  }
}
const {PI, sin, cos, abs, atan2, acos, min, max, sqrt, hypot, exp} = Math, TAU=2*PI;
const limit=(v,a=-1,b=1)=>max(a,min(v,b)), mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>(x=limit(x,0,1),x*x*(3-2*x));
const fract=x=>x-Math.floor(x);
const ramp=(a,b,t)=>ease((t-a)/(b-a));
const ink=0x2d2330,cream=0xfff3d9,sun=0xffbd3c,coral=0xff644a,
      navy=0x273b5f, leather=0x884a37, pearl=0xfffdf3;
const palettes=[
  [0x2faeae,cream,navy],[coral,sun,0x236b80],[0xffbe47,0x9a4933,0xffedde],
  [0x53649e,0xffec9c,0xf18543],[0xffe6be,0xe27577,0x277c7e],[0xfb926b,cream,0x663950],
  [0x50bf99,0xfff4d2,0x354d5e],[0xe16868,cream,0x3e668c],[0x2b83b2,sun,0x193458],
  [0x986ebc,0xfad283,0x503955],[0xf57b42,pearl,0x233d61],[0x68b8ce,pearl,0x23575f],
  [0xffc442,0x147a91,0x215474],[0x38afa9,sun,0x3c526f],[0xe9645d,pearl,0x3f6288],
  [0xf8e4ba,0x268b8b,0x735343],[0xf0f0d7,0x3175ad,navy],[0xf38f41,cream,0x197e93],
  [0x298caa,0xace5d7,navy],[0xff6964,pearl,0x304960],[0x8160a7,0xf8bec8,0x384365],
  [0x87a846,cream,0x6f4a44],[0x2c8a9e,0xffecab,0x20466b],[0xffefcf,0x15796f,0x534660]
];
const faces=[
  [0xffbd8b,0xe37b53],[0xb56b47,0x8c4735],[0xeb995e,0xcc583e],
  [0xffcc9b,0xf48c63],[0xf4a36a,0xd3654b],[0x844934,0x603028]
];
const hairColors=[
  [0x381e24,0x5c302b],[0x9e4424,0xc45c28],[0x4a2d28,0x693c32],
  [0xf4b444,0xffd865],[0x613724,0x91512d],[0x303037,0x4b4343],
  [0xd4c5ae,0xffedd2]
];
const hairStyles=['cap','curls','bucket','tail','buns','band','mane','curls',
  'straw','tail','band','mane','bucket','cap','curls','straw','round',
  'swim','swim','swim','buns','cap','tail','round'];
const person=id=>{
  const i=((id%24)+24)%24,child=[0,4,7,9,13,17,22].includes(i),senior=[15,16,21].includes(i),
        wet=hairStyles[i]==='swim',sport=i===10;
  return {i,child,senior,wet,sport,style:hairStyles[i],
    tall:i===23?1.128:child?.768+.021*(i%4):.941+.038*((i*3+1)%5),
    width:child?.97:1+.055*((i+1)%4-1),
    skin:faces[(i+2*Math.floor(i/6))%faces.length],
    hair:hairColors[senior?6:((i*5+Math.floor(i/7))%6)],
    colors:palettes[i]};
};
const HIP=.509,A=.237,B=.223,H=.078;
// La nariz y las mejillas se apoyan sobre un elipsoide de 16 por 10
// sectores. En la banda del labio, la cara anterior tiene dos planos.
const radioX=.26,radioY=.263,radioZ=.247;
const zx=radioZ/radioX*Math.tan(PI/16),zy=radioZ/radioY*Math.tan(3*PI/20);
const caraZ=y=>radioZ*cos(PI/10)+zy*(y+radioY*sin(PI/10));
const alturaLabio=i=>i===15||i===23?-.116:-.108;


// El reposo se construye sin giros, con el frente hacia +Z.
function rig(width,i) {
  const bones=[],offset=[];
  function joint(parent,x=0,y=0,z=0,name=''){
    const b=new T.Bone();
    b.name=name;b.position.set(x,y,z);b.rotation.order='YXZ';
    b.slot=bones.length;bones.push(b);
    offset.push(b.position.clone().add(parent?offset[parent.slot]:new T.Vector3()));
    if(parent)parent.add(b);
    return b;
  }
  const hip=joint(null,0,HIP,0,'pelvis'), belt=joint(hip,0,0,0,'cintura');
  const body=joint(hip,0,.034,0,'tórax'),neck=joint(body,0,.377,0,'cuello');
  const head=joint(neck,0,.238,0,'cabeza'),hair=joint(head,0,.143,-.203,'pelo');
  const eyes=joint(head,0,-.012,.23,'párpados'),iris=joint(eyes,0,0,0,'mirada');
  const brows=joint(head,0,.051,.23,'cejas'),labio=alturaLabio(i);
  const mouth=joint(head,0,labio,caraZ(labio)+.0017,'boca');
  const jaw=joint(mouth,0,0,0,'labio inferior'),lip=joint(mouth,0,0,0,'labio superior');
  const limbs=[-1,1].map(s=>{
    const leg=joint(hip,.092*s,0,0,'muslo'),knee=joint(leg,0,-A,0,'rodilla');
    const foot=joint(knee,0,-B,0,'tobillo'),arm=joint(body,s*.178*width,.296,0,'hombro');
    const elbow=joint(arm,0,-.19,0,'codo'),hand=joint(elbow,0,-.149,0,'muñeca');
    return {s,leg,knee,foot,arm,elbow,hand,q:0,dx:0,dz:0,da:0,x:0,y:H,z:0,pitch:0,yaw:0,stance:false};
  });
  return {bones,offset,hip,belt,body,neck,head,hair,eyes,iris,brows,mouth,jaw,lip,limbs};
}

function materializar(g,style) {
  const {bones,offset}=g;
  const {i}=style;
  let geo=models.get(i);
  if(!geo){
    let vertices=0,count=0;
    const c=new T.Color(),m=new T.Matrix4(),v=new T.Vector3(),n=new T.Vector3();
    const q=new T.Quaternion(),e=new T.Euler(),sn=new T.Matrix3(),size=new T.Vector3();
    let bone=0;
    function bind(b){bone=b.slot}
    function add(shape,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
      const start=vertices,ix=shape.index,{position:p,normal:a}=shape.attributes;
      const len=ix?ix.count:p.count;
      if(rx!==null)q.setFromEuler(e.set(rx,ry,rz,'YXZ'));
      m.compose(v.set(x,y,z).add(offset[bone]),q,size.set(w,h,d));
      sn.getNormalMatrix(m);c.setHex(color);
      while((vertices+p.count)*3>P.length||count+len>I.length)ampliar();
      const red=Math.round(c.r*65535),green=Math.round(c.g*65535),blue=Math.round(c.b*65535);
      for(let j=0;j<p.count;j++){
        const k=vertices*3;
        v.fromBufferAttribute(p,j).applyMatrix4(m);n.fromBufferAttribute(a,j).applyNormalMatrix(sn);
        P[k]=v.x;P[k+1]=v.y;P[k+2]=v.z;
        N[k]=Math.round(n.x*32767);N[k+1]=Math.round(n.y*32767);N[k+2]=Math.round(n.z*32767);
        C[k]=red;C[k+1]=green;C[k+2]=blue;const vi=vertices*4;
        J[vi]=bone;J[vi+1]=0;W[vi]=255;W[vi+1]=0;
        vertices++;
      }
      if(ix)for(let j=0;j<len;j++)I[count++]=start+ix.array[j];
      else for(let j=0;j<len;j++)I[count++]=start+j;
    }
    function ball(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,k=7){
      if(!sphereForms.has(k))sphereForms.set(k,plantilla(new T.SphereGeometry(1,k,max(4,Math.floor(k*.63)))));
      add(sphereForms.get(k),c,x,y,z,w,h,d,rx,ry,rz);
    }
    function cyl(c,x,y,z,r0,r1,h,d=1,rx=0,ry=0,rz=0,k=8){
      const key=r0===r1?k:k+':'+r0/r1;
      if(!cylinderForms.has(key))cylinderForms.set(key,plantilla(new T.CylinderGeometry(r0/r1,1,1,k)));
      add(cylinderForms.get(key),c,x,y,z,r1,h,d*r1,rx,ry,rz);
    }
    function box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      add(cube,c,x,y,z,w,h,d,rx,ry,rz);
    }
    function profile(c,x,y,z,rings,d=1,k=10,rx=0){
      add(new T.LatheGeometry(rings.map(([r,y])=>new T.Vector2(r,y)),k),c,x,y,z,1,1,d,rx);
    }
    function cord(c,r,pts){
      for(let j=1;j<pts.length;j++){
        const [x,y,z]=pts[j-1],[u,v,w]=pts[j],h=hypot(u-x,v-y,w-z);
        q.setFromUnitVectors(up,size.set(u-x,v-y,w-z).normalize());
        add(segment,c,(x+u)/2,(y+v)/2,(z+w)/2,r,h,r,null);
      }
    }
    // Parches de tela. Los puntos se proyectan sobre los doce lados del tronco.
    function patch(c,triangles){
      const shape=new T.BufferGeometry();
      shape.setAttribute('position',new T.Float32BufferAttribute(triangles.flat(2),3));
      shape.computeVertexNormals();
      add(shape,c,0,0,0);
    }
    function labios(tono,ancho,curva){
      // Una cinta cerrada en ambos extremos. La fila central comparte
      // los vértices de las dos mitades y no dibuja otra línea encima.
      const puntos=[],caras=[],pesos=[],control=[];
      const pasos=16;
      for(let j=0;j<=pasos;j++){
        const a=PI*(j/pasos-.5),u=sin(a),radio=cos(a),x=ancho*u;
        const centro=curva*u*u+.00063*u*sin(2.51*i);
        const inicio=pesos.length,punta=j===0||j===pasos;
        for(let fila=punta?0:-1;fila<=(punta?0:1);fila++){
          const y=centro+fila*.00492*radio;
          puntos.push(x,y,zy*y-zx*abs(x)+.00085*radio*(1-abs(fila)));
          control.push(fila===1?g.lip.slot:g.jaw.slot);
          pesos.push(Math.round(255*radio*(fila===0?.34:1)));
        }
        if(!j)continue;
        if(j===1)caras.push(0,1,2,0,2,3);
        else if(punta)caras.push(inicio-3,inicio,inicio-2,inicio-2,inicio,inicio-1);
        else for(let k=inicio;k<inicio+2;k++)caras.push(k-3,k,k+1,k-3,k+1,k-2);
      }
      const forma=new T.BufferGeometry();
      forma.setAttribute('position',new T.Float32BufferAttribute(puntos,3));
      forma.setIndex(caras);forma.computeVertexNormals();
      const base=vertices;
      bind(g.mouth);add(forma,tono,0,0,0);
      for(let j=0;j<pesos.length;j++){
        const k=(base+j)*4;
        J[k+1]=control[j];W[k]=255-pesos[j];W[k+1]=pesos[j];
      }
    }
    function oval(c,x,y,z,w,h,d,ry,rz=0){add(ovalo,c,x,y,z,w,h,d,0,ry,rz)}
    const kit={ball,cyl,box,profile,cord,bind,patch,labios,oval};
    face(g,style,kit);outfit(g,style,kit);
    geo=new T.BufferGeometry();
    geo.setIndex(new T.BufferAttribute(I.slice(0,count),1));
    geo.setAttribute('position',new T.BufferAttribute(P.slice(0,vertices*3),3));
    geo.setAttribute('normal',new T.BufferAttribute(N.slice(0,vertices*3),3,true));
    geo.setAttribute('color',new T.BufferAttribute(C.slice(0,vertices*3),3,true));
    geo.setAttribute('skinIndex',new T.BufferAttribute(J.slice(0,vertices*4),4));
    geo.setAttribute('skinWeight',new T.BufferAttribute(W.slice(0,vertices*4),4,true));
    models.set(i,geo);
  }
  const mesh=new T.SkinnedMesh(geo,fabric);
  mesh.add(g.hip);mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.71,0),1.48);
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.scale.setScalar(style.tall);
  return mesh;
}
function face(g,look,{bind,ball,cyl,box,profile,cord,labios,oval}){
  const {i,child,senior,style,skin:[skin,blush],hair:[locks,glint],colors:[top,trim,short]}=look;
  const glasses=[3,8,15,16,21].includes(i), long=style==='mane'||style==='tail'||style==='buns';
  bind(g.head);
  ball(skin,0,0,0,radioX,radioY,radioZ,0,0,0,16);
  ball(locks,0,.043,-.055,.279,.267,.232,0,0,0,12);
  ball(locks,0,-.045,-.111,.259,.188,.176,0,0,0,10);
  for(const s of [-1,1]){
    ball(skin,s*.251,-.049,.017,.041,.058,.044);
    ball(blush,s*.266,-.051,.051,.017,.03,.01);
    if(long)ball(sun,s*.259,-.098,.041,.014,.019,.016);
    ball(blush,s*.153,-.076,.188,.04,.016,.009,.268,s*.633);
    if(child)for(let k=0;k<3;k++)ball(0xa0533f,s*(.122+.019*k),-.061-k%2*.008,.217-k*.012,.0045);
    ball(locks,s*.219,.046,.128,.045,.099,.056,.1,.19*s,s*.166);
    if(long)ball(locks,s*.232,-.026,-.074,.064,.175,.137,.14,.24*s,s*.142);
  }
  ball(blush,0,-.052,.243,.021,.015,.017);
  // Párpados, pupilas y cejas independientes de la cara.
  bind(g.eyes);
  for(const s of [-1,1]){
    oval(0x563129,.094*s,0,-.0017,.0236,.0346,.008,s*.377);
    oval(0xffdfbc,.094*s,-.001,.0008,.0217,.0317,.0078,s*.377);
    if(long)box(ink,.117*s,.018,-.003,.018,.006,.007,0,s*.416,s*.369);
  }
  bind(g.iris);
  for(const s of [-1,1]){
    oval(ink,.094*s,.0008,.0068,.0189,.0299,.0067,s*.377);
    ball(pearl,.094*s-.0046,.011,.0132+s*.00165,.0056,.0058,.0031);
  }
  bind(g.brows);
  for(const s of [-1,1]){
    oval(senior?0x887568:locks,s*.095,0,-.006,.0364,.0072,.0079,s*.38,s*.088);
  }
  labios(skin===0x844934?0x411d24:skin===0xb56b47?0x5e2728:0x732f2c,
    child?.0469:senior?.045:.0488,child?.0058:.0048);
  bind(g.head);
  if(glasses){
    for(const s of [-1,1]){
      const ring=[];
      for(let j=0;j<=10;j++){
        const a=TAU*j/10,x=.065*cos(a);
        ring.push([s*(.093+x),-.008+.057*sin(a),.253-.369*x]);
      }
      cord(i===8?0x704739:navy,.0065,ring);
      cord(navy,.006,[[.155*s,-.002,.231],[.25*s,.005,.14],[.264*s,.002,.021]]);
    }
    box(navy,0,.001,.253,.061,.012,.012);
  }
  if(i===15||i===23){
    for(const s of [-1,1])ball(locks,s*.031,-.076,.233,.044,.0155,.0157,0,s*.19,-s*.137,10);
  }
  // Flequillo, mechones de las sienes y pelo recogido.
  if(!['swim','bucket','straw','cap','band'].includes(style)){
    ball(locks,0,.174,.091,.225,.109,.13,0,0,0,12);
    ball(locks,-.077,.148,.176,.161,.071,.061,-.341,-.35,.262,10);
    ball(glint,-.115,.162,.178,.095,.044,.049,-.341,-.43,.272,9);
    ball(locks,.143,.134,.159,.095,.067,.065,-.25,.284,-.498);
  }
  if(style==='cap'){
    ball(trim,0,.171,-.019,.282,.164,.277,0,0,0,12);
    cyl(top,0,.146,-.015,.289,.294,.051,.99,0,0,0,14);
    ball(top,0,.139,.237,.239,.026,.172,.074,0,0,12);
    ball(short,0,.332,-.022,.028,.015,.028);
    ball(cream,0,.227,.249,.044,.043,.011,-.248);
    box(top,0,.225,.261,.043,.014,.009,-.224,0,.56);
    box(cream,0,.151,-.303,.127,.019,.01);
  }else if(style==='bucket'||style==='straw'){
    const straw=style==='straw',edge=straw?.395:.34,crown=straw?0xffd686:trim;
    profile(crown,0,.182,-.018,[[0,-.032],[.261,-.032],[edge,-.067],[edge+.007,-.048],
      [.286,.004],[.241,.133],[.199,.15],[0,.15]],.99,16,-.058);
    profile(straw?0xe39943:top,0,.182,-.018,[[edge+.008,-.064],[edge+.009,-.052]],.995,16,-.058);
    profile(top,0,.182,-.018,[[.291,-.002],[.275,.047]],1,16,-.058);
    for(let k=0;k<5;k++)ball(cream,.243+.015*cos(TAU*k/5),.214+.028*sin(TAU*k/5),.147-.026*cos(TAU*k/5),.021);
    ball(sun,.257,.214,.153,.017);
  }else if(style==='swim'){
    if(i===19)ball(locks,0,.161,-.011,.267,.177,.239);
    else{
      ball(top,0,.119,-.034,.29,.208,.272,0,0,0,12);
      cyl(trim,0,.103,-.034,.296,.294,.041,.976,.104,0,0,14);
      for(const s of [-1,1])ball(trim,s*.24,.069,-.101,.049,.104,.123,.119,0,.079*s);
    }
    cyl(short,0,.156,-.034,.293,.298,.029,.98,.024,0,0,14);
    box(trim,0,.154,.261,.116,.026,.024);
    for(const s of [-1,1]){
      ball(trim,s*.091,.156,.232,.093,.062,.032,-.096,s*.353);
      ball(navy,s*.091,.156,.248,.076,.049,.031,-.096,s*.353);
      ball(0x54bed3,s*.091,.156,.257,.065,.037,.027,-.096,s*.353);
      box(pearl,s*.094-.02,.169,.286,.026,.009,.01,0,s*.353,.418);
    }
  }else if(style==='curls'||style==='round'){
    for(let j=0;j<12;j++){
      const a=j*TAU/12;
      ball(locks,.195*cos(a),.158+.031*sin(a*3+1),-.033+.176*sin(a),.112,.108,.103);
    }
    ball(locks,0,.21,-.055,.218,.14,.197);
    if(style==='curls'){
      for(let k=0;k<5;k++)ball(k%2===0?glint:locks,-.156+.075*k,.144+.028*sin(k*1.711),.182+.03*sin(k),.06,.062,.048);
    }
  }else if(style==='band'){
    ball(locks,0,.167,.064,.235,.118,.165,0,0,0,12);
    cyl(trim,0,.119,-.031,.277,.284,.064,.957,.068,0,0,14);
    cyl(top,0,.118,-.031,.286,.287,.018,.966,.068,0,0,14);
    for(let j=-2;j<=2;j++)ball(locks,.063*j,.264,-.01,.082,.117,.164,.2,0,-j*.263);
  }else if(style==='buns'){
    bind(g.hair);
    for(const s of [-1,1]){
      ball(trim,.225*s,.03,.067,.07,.092,.097);
      ball(locks,s*.266,.089,.056,.105,.116,.112);
      ball(glint,s*.299,.128,.11,.053,.051,.031);
    }
  }else if(style==='tail'){
    bind(g.hair);
    ball(trim,0,0,-.067,.099,.089,.064);
    ball(locks,0,-.093,-.159,.107,.174,.113,.433);
    ball(locks,0,-.245,-.192,.076,.142,.077,-.076);
    ball(glint,.065,-.086,-.213,.035,.115,.04,.273);
  }else if(style==='mane'){
    bind(g.hair);
    for(let k=-2;k<=2;k++){
      ball(k===1?glint:locks,k*.099,-.187+.02*abs(k),-.019+.11*(k*k/4),.088,.239,.103,.119,0,k*.105);
    }
  }
}

function outfit(g,look,{bind,ball,cyl,box,profile,cord,patch}){
  const {i,width:w,wet,child,sport,skin:[skin],colors:[shirt,trim,short]}=look;
  const bag=[1,3,5,13,16,22].includes(i),pack=[0,4,9,15,21].includes(i);
  const stripes=i%4===0||i===7, tank=wet||sport||[7,8,11,12].includes(i);
  const shoe=child||bag||sport||i===14;
  bind(g.belt);
  ball(short,0,0,0,.187*w,.108,.131*w,0,0,0,10);
  cyl(short,0,.009,0,.177*w,.184*w,.034,.741,0,0,0,10);
  bind(g.body);
  profile(shirt,0,0,0,[[0,-.018],[.178*w,-.018],[.19*w,-.003],[.169*w,.254],
    [.163*w,.304],[.099,.356],[.067,.367],[0,.366]],.771,12);
  cyl(trim,0,.354,0,.092,.11,.031,.862,0,0,0,12);
  cyl(skin,0,.383,0,.073,.071,.077);
  function bordado(c,points,back=1,raise=.005){
    const triangles=[];
    function point(x,y){
      const r=w*(.19-(y+.003)*.021/.257),u=abs(x)/r;
      const z=1-.26795*u-.73205*max(0,u-.5)-2.732*max(0,u-.8660254);
      return [x,y,back*(.771*z*r+raise)];
    }
    let cx=0,cy=0;
    for(const [x,y] of points){cx+=x;cy+=y}
    cx/=points.length;cy/=points.length;
    const center=point(cx,cy);
    for(let k=0;k<points.length;k++){
      const [x,y]=points[k],[a,b]=points[(k+1)%points.length];
      const positive=((x-cx)*(b-cy)-(y-cy)*(a-cx))*back>0;
      const n=Math.ceil(hypot(a-x,b-y)/.031);
      for(let j=0;j<n;j++){
        const w=point(mix(x,a,j/n),mix(y,b,j/n)),z=point(mix(x,a,(j+1)/n),mix(y,b,(j+1)/n));
        triangles.push(positive?[center,w,z]:[center,z,w]);
      }
    }
    patch(c,triangles);
  }
  if(i===23){
    // Peto de camarero, con bolsillo, pañuelo de cuello y chapa.
    const apron=0x18766c;
    for(const s of [-1,1]){
      bordado(apron,[[0,.264],[.087*s,.264],[.09*s,.067],[0,.067]],1,.008);
      cord(apron,.013,[[s*.081,.243,.124*w],[s*.085,.311,.117*w],[s*.103,.353,.017],[s*.099,.353,-.068],[s*.085,.211,-.125*w],[s*.121,.074,-.112*w]]);
      box(0xe9593c,s*.038,.343,.088,.089,.033,.031,0,s*.188,s*.457);
      ball(sun,s*.078,.241,.138,.011);
    }
    bordado(0xf4dfa3,[[-.055,.186],[.049,.186],[.049,.142],[-.055,.142]],1,.011);
    for(let k=-1;k<=1;k++)box(apron,k*.017,.165,.149*w,.011,.016,.006);
    cyl(apron,0,.043,0,.187*w,.194*w,.086,.81,0,0,0,12);
    box(apron,0,-.041,.153*w,.302,.173,.027,.175);
    box(0x08514b,.026,-.036,.18*w,.17,.082,.014,.15);
    box(cream,.026,-.001,.177*w,.17,.013,.012,.15);
    box(0xd96844,.071,.016,.176*w,.012,.06,.014,.15,0,-.158);
    box(cream,-.014,.016,.175*w,.022,.051,.011,.15);
  }else if(stripes){
    for(let k=0;k<4;k++){
      const r=(.192-.005*k)*w;
      cyl(trim,0,.044+.063*k,0,r-.001,r+.002,.029,.784,0,0,0,12);
    }
  }else if(sport){
    for(const s of [-1,1]){
      bordado(trim,[[s*.113,.081],[s*.101,.26],[s*.124,.26],[s*.144,.081]]);
      bordado(trim,[[-.043,.219],[.043,.219],[.043,.194],[-.043,.194]],s);
      bordado(trim,[[.012*s,.201],[.043*s,.201],[-.001*s,.084],[-.033*s,.084]],s);
    }
  }else if(i%3===0&&!wet){
    for(const s of [-1,1])box(trim,s*.052,.312,.109*w,.097,.052,.025,0,.31*s,s*.606);
    for(let k=0;k<3;k++)ball(trim,0,.257-.042*k,(.133+.003*k)*w,.01,.01,.007);
    bordado(short,[[-.119,.213],[-.056,.213],[-.056,.148],[-.086,.133],[-.119,.148]]);
    bordado(trim,[[-.119,.216],[-.056,.216],[-.056,.202],[-.119,.202]],1,.008);
  }else{
    // Bordado de un sol y dos olas.
    bordado(trim,Array.from({length:16},(_,k)=>[.059*cos(TAU*k/16),.193+.059*sin(TAU*k/16)]));
    for(let s of [-1,1])cord(short,.007,[[-.075,.129+s*.014,.131*w],[-.045,.141+s*.014,.14*w],
      [0,.126+s*.014,.149*w],[.046,.141+s*.014,.14*w],[.074,.132+s*.014,.131*w]]);
    if(!bag)bordado(trim,[[-.063,.226],[.063,.226],[.063,.185],[-.063,.185]],-1);
  }
  if(bag){
    box(short,0,.191,-.149*w,.264,.259,.153);
    ball(short,0,.314,-.149*w,.131,.052,.066);
    box(trim,0,.238,-.224*w,.251,.096,.029);
    box(shirt,0,.101,-.226*w,.203,.089,.043);
    box(cream,0,.222,-.241*w,.043,.051,.021);
    for(const s of [-1,1]){
      cord(leather,.017,[[s*.113,.073,.113*w],[s*.102,.215,.126*w],[s*.11,.308,.112*w],[s*.118,.346,.048],
        [s*.123,.351,-.071],[s*.105,.288,-.169]]);
      box(sun,s*.098,.192,.137*w,.04,.04,.018,0,s*.377);
    }
  }
  if(pack){
    cyl(leather,0,.068,0,.19*w,.193*w,.04,.788,0,0,0,12);
    ball(short,.032,.063,.149*w,.128,.063,.048);
    box(trim,.032,.077,.194*w,.141,.009,.01);
    ball(sun,-.026,.061,.196*w,.009,.019,.006);
  }
  for(const {s,leg,knee,foot,arm,elbow,hand} of g.limbs){
    bind(leg);
    cyl(skin,0,-.155,0,.068,.056,.169);
    ball(skin,0,-A,0,.057);
    cyl(short,0,-.077,0,.086,.092,.155);
    cyl(trim,0,-.146,0,.093,.093,.025);
    if(sport||wet)box(trim,s*.089,-.077,0,.011,.147,.024);
    bind(knee);
    cyl(skin,0,-.111,0,.056,.042,.224);
    if(shoe&&!wet){
      cyl(cream,0,-.159,0,.056,.052,.111);
      cyl(trim,0,-.121,0,.056,.056,.021);
    }
    bind(foot);
    if(wet){
      ball(skin,0,-.037,.04,.064,.041,.108);
    }else if(shoe){
      cyl(leather,0,-.067,.034,.079,.075,.022,1.477,0,0,0,12);
      cyl(cream,0,-.047,.034,.078,.08,.026,1.484,0,0,0,12);
      ball(shirt,0,-.012,.03,.076,.056,.128,0,0,0,10);
      ball(cream,0,-.018,.113,.065,.037,.051,0,0,0,10);
      for(let j=0;j<2;j++)box(cream,0,.043-.009*j,.047+.021*j,.078,.009,.012,.421);
      box(trim,0,.004,-.084,.07,.023,.014);
    }else{
      cyl(short,0,-.064,.035,.075,.073,.028,1.511,0,0,0,12);
      ball(skin,0,-.017,.031,.067,.042,.109,0,0,0,9);
      box(trim,0,.019,.067,.104,.019,.042,.161);
      for(let side of [-1,1]){
        box(trim,.054*side,-.014,.068,.018,.064,.043,.126,0,side*.4);
        box(trim,.052*side,-.018,-.033,.017,.065,.037,-.151,0,side*.35);
      }
      box(trim,0,.008,-.049,.106,.019,.024,-.116);
    }
    bind(arm);
    cyl(skin,0,-.096,0,.055,.048,.193);
    ball(skin,0,-.19,0,.049);
    if(tank){
      ball(skin,0,-.005,0,.061,.061,.062);
      if(child||i===7){
        cyl(0xff7926,0,-.104,0,.086,.086,.093);
        cyl(sun,0,-.101,0,.088,.088,.034);
      }
    }else{
      ball(shirt,0,-.009,0,.072,.076,.073);
      cyl(shirt,0,-.052,0,.071,.081,.117);
      cyl(trim,0,-.096,0,.082,.082,.025);
    }
    bind(elbow);
    cyl(skin,0,-.071,0,.049,.039,.155);
    if(s<0&&!wet){
      cyl(short,0,-.107,0,.046,.046,.039);
      ball(sun,-.04,-.107,0,.011,.028,.028);
    }
    bind(hand);
    ball(skin,0,-.041,0,.052,.064,.052);
    ball(skin,-s*.033,-.027,.034,.027,.04,.026);
  }
}

// El pie avanza durante el balanceo. Desde el talón hasta la punta el punto
// de contacto permanece en su sitio aunque el veraneante gire en la curva.
const STANCE=.548;
function paso(f,phase,stride,walk,dance,dx,dz,dyaw,keep,release){
  const u=fract(phase+(f.s>0?.5:0));
  const stance=u<STANCE, k=limit((u-STANCE)/(1-STANCE),0,1);
  const lift=sin(k*PI), shift=1-ease(k);
  const targetZ=stride*(STANCE*.5-u+ease(k))*walk;
  const targetX=f.s*(.114+.021*lift*(walk+dance));
  let x=targetX,z=targetZ,yaw=.106*f.s;
  const previousX=f.ax,previousZ=f.az;
  if(keep){
    if(!f.stance&&stance)f.dx=f.dz=f.da=0;
    if(f.stance){
      // De las coordenadas del cuerpo en el fotograma anterior al actual.
      const a=cos(dyaw),b=sin(dyaw);
      const oldX=f.ax*a-f.az*b-dx,oldZ=f.ax*b+f.az*a-dz;
      f.dx=limit(oldX-targetX,-.083,.083);
      const tolerance=.185-.07*walk;
      f.dz=limit(oldZ-targetZ,-tolerance,tolerance);
      f.da=limit(f.ay-dyaw-yaw,-.321,.321);
    }
    const w=stance?1:shift;
    x+=w*f.dx;z+=w*f.dz;yaw+=w*f.da;
  }else{
    // Al detenerse, descargar el pie que estaba soportando el peso en varios fotogramas.
    if(!f.stance&&stance)f.dx=f.dz=f.da=0;
    f.dx*=release;f.dz*=release;f.da*=release;
    const w=stance?1:shift;
    x+=w*f.dx;z+=w*f.dz;yaw+=w*f.da;
  }
  f.ax=x;f.az=z;f.ay=yaw;f.stance=stance;
  const toe=.359*ramp(.453,.629,u)*(1-ramp(.66,.881,u));
  const heel=-.164*(1-ramp(0,.134,u)+ramp(.827,.971,u));
  const pitch=(toe+heel)*walk;
  const pivot=pitch>=0?.149:-.081;
  const rocker=H*sin(pitch)+pivot*(1-cos(pitch));
  f.x=x+sin(yaw)*rocker;
  f.z=z+cos(yaw)*rocker;
  f.y=H*cos(pitch)+pivot*sin(pitch)+lift*lift*(.083*walk+.057*dance);
  if(!keep&&release>0&&previousX!==undefined){
    const unload=hypot(previousX-x,previousZ-z);
    f.y+=min(.024,unload*1.374);
  }
  f.yaw=yaw;f.pitch=pitch;f.q=u;
}

// Solución analítica en el plano cadera, rodilla y tobillo.
const xAxis=new T.Vector3(1,0,0),rollFoot=new T.Quaternion();
function piernas(f,hip,water,t,phase,flight){
  const {leg,knee,foot,s}=f;
  const dx=f.x-hip.position.x-leg.position.x,dy=hip.position.y-f.y,dz=f.z-hip.position.z;
  const d=limit(hypot(dx,dy,dz),abs(A-B)+.001,A+B-.0001);
  const upper=-atan2(dz,hypot(dx,dy))-acos(limit((A*A+d*d-B*B)/(2*A*d)));
  const lower=acos(limit((d*d-A*A-B*B)/(2*A*B)));
  const side=atan2(dx,dy);
  const stroke=sin(t*6.811+phase)*s;
  leg.rotation.set(mix(upper+flight*(s*.301-.165),1.19+stroke*.204,water),
    water*s*.142,mix(side,s*.102,water),'ZXY');
  knee.rotation.x=mix(lower+.319*flight,.373+.287*stroke,water);
  // El tobillo compensa la flexión de muslo y rodilla.
  if(water)foot.rotation.set(.816-.174*stroke,s*.062,0,'XZY');
  else{
    foot.rotation.set(-upper-lower+.13*flight,f.yaw,-side,'XZY');
    foot.quaternion.multiply(rollFoot.setFromAxisAngle(xAxis,f.pitch));
  }
}

// Segundos, abertura y redondeo. La articulación sigue el reloj del
// diálogo, con dos pausas labiales y una respiración entre las frases.
function asentimiento(t){
  if(t<.25||t>2.91)return 0;
  return .73*(ramp(.38,.713,t)-ramp(.713,1.08,t))
    -.41*(ramp(1.05,1.39,t)-ramp(1.42,1.76,t))
    +.61*(ramp(1.77,2.13,t)-ramp(2.13,2.43,t))
    +.32*(ramp(2.429,2.591,t)-ramp(2.591,2.887,t));
}
const habla=[
  [.420,0,0],[.480,.55,.13],[.537,.18,.08],[.600,.81,.21],[.698,.10,.46],
  [.800,.66,.79],[.865,.16,.51],[.930,.83,.21],[1.046,0,.06],[1.088,0,.03],
  [1.19,.74,.27],[1.33,0,0],[1.54,0,0],[1.64,.53,.27],[1.70,.22,.38],
  [1.76,.81,.19],[1.852,.14,.67],[1.95,.56,.94],[2.013,.09,.55],[2.08,.88,.18],
  [2.209,.09,.04],[2.30,.68,.07],[2.396,0,.16],[2.435,0,.18],[2.55,.72,.72],[2.71,0,0]
];
export function crearExtra(i=0,cocina=false){
  const look=person(i);
  if(cocina)Object.assign(look,{i:24,tall:1.19,colors:[0xfff8ec,0x187577,0x234454]});
  const {child,tall,senior}=look;
  const g=rig(look.width,look.i);
  const {hip,belt,body,neck,head,hair,eyes,iris,brows,mouth,jaw,lip,limbs}=g;
  const root=new Veraneante();
  root.name='Veraneante '+(i+1);
  root.add(materializar(g,look));
  const seed=i*2.39996+.35,side=i%3===0?1:-1;
  const reposo=alturaLabio(look.i),fondo=caraZ(reposo)+.0017;
  const diccion=.948+.052*sin(7.37*seed);
  const stride=.813+.019*(i%4);
  let phase=fract(i*.618),px=0,pz=0,py=0,motion=0,water=0,flight=0,dance=0;
  let waving=0,speaking=0,seeking=0,stretching=0,yaw=0,pitch=0,lean=0,bank=0;
  let lastAction='',clock=0,initialized=false,wet=false;
  function update(t,dt,state={}){
    const {speed=0,grounded=true,action='idle',lookYaw=0,lookPitch=0,turn=0,accel=0}=state;
    const swim=!!state.swim||action==='swim';
    dt=limit(dt,0,.2);
    const step=initialized?1-exp(-dt*12):1;
    const cx=root.position.x,cz=root.position.z,cy=root.rotation.y;
    const ddx=cx-px,ddz=cz-pz,dy=cy-py;
    const dx=(ddx*cos(cy)-ddz*sin(cy))/tall;
    let dz=(ddz*cos(cy)+ddx*sin(cy))/tall;
    const moved=max(0,state.walked??speed*dt)/tall;
    if(abs(dx)+abs(dz)<1e-6&&moved>0)dz=moved;
    const dyaw=atan2(sin(dy),cos(dy));
    const continuous=initialized&&abs(dx)+abs(dz)<.38&&abs(dyaw)<.5&&dt>0;
    px=cx;pz=cz;py=cy;
    const v=limit(speed/1.49,0,1.36);
    const active=swim||!grounded?0:ramp(.016,.44,speed);
    motion=mix(motion,active,step);
    const shuffle=swim?0:(1-active)*ramp(.441,2.411,abs(turn));
    dance=mix(dance,shuffle,step);
    if(!swim&&grounded){
      const stepLength=stride*max(.226,motion);
      phase=fract(phase+min(.25,moved/stepLength+.617*dt*abs(turn)*shuffle));
    }
    const cycle=phase*TAU,sway=sin(cycle),swing=cos(cycle);
    water=!initialized||swim!==wet?+swim:mix(water,+swim,step);
    wet=swim;
    flight=mix(flight,grounded||swim?0:1,step);
    bank=mix(bank,limit(turn*.29),step);
    lean=mix(lean,limit(accel*.202),step);
    if(lastAction!==action)clock=0;else clock+=dt;
    lastAction=action;
    const time=state.actionTime??clock;
    const envelope=(key,d,a,b)=>action===key&&!swim?ramp(0,a,time)*(1-ramp(d-b,d,time)):0;
    const gesture=initialized?1-exp(-dt*22):1;
    waving=mix(waving,envelope('wave',2,.36,.442),gesture);
    speaking=mix(speaking,envelope('talk',3,.326,.383),gesture);
    seeking=mix(seeking,envelope('look',3,.547,.603),gesture);
    stretching=mix(stretching,envelope('stretch',4,.883,.914),gesture);
    yaw=mix(yaw,limit(lookYaw,-1.34,1.34),step);
    pitch=mix(pitch,limit(lookPitch,-.534,.488),step);
    const breath=sin(t*(1.97+.052*(i%7))+seed);
    const bob=sin(t*1.121+seed),drift=sin(t*1.42+seed*.797);
    const nod=speaking>.001?asentimiento(time)*speaking:0;
    const scan=sin(time*2.533-.7)*seeking,stretch=sin(time*1.965+.084)*stretching;
    const swimPhase=t*(2.897+.163*(i%4))+seed;
    const paddle=.5-.5*cos(swimPhase);
    const weight=motion+dance*.83;
    const idle=max(0,1-weight);
    const bend=.058*motion+.061*lean+.018*breath+.098*(senior?1:0)+.03*speaking-.091*stretching;
    const swimBend=1.054+.115*sin(swimPhase-.756)+v*.066;
    const torsoPitch=mix(bend,swimBend,water);
    const torsoYaw=mix(.254*yaw-.164*motion*swing+.041*idle*drift+.104*side*waving+
      .106*scan+.07*nod,.164*yaw+.063*sin(swimPhase),water);
    const torsoRoll=mix(-.087*bank+.046*weight*sway+.045*waving*side+.147*stretch+
      .021*idle*bob,.058*cos(swimPhase),water);
    const headPitch=limit(pitch+.037*drift+.053*nod-.107*seeking-.168*stretching+
      .012*motion*cos(2*cycle),-.57,.529);
    const headYaw=limit(yaw-torsoYaw+.499*scan+(.058-.037*speaking)*sin(t*.718+seed)+.018*speaking*drift,-1.113,1.113);
    const headRoll=(.057-.026*speaking)*idle*drift-.033*speaking*side+.092*side*waving-.069*bank;
    const hipX=mix(-.031*sway*weight+.015*bob*idle-.017*stretch,0,water);
    const hipZ=mix(.016*motion-.005*lean,-.207,water);
    let hipY=.521+.0035*breath-.007*idle*abs(drift)-.026*motion*cos(cycle*2)*.5
      -.013*motion+.009*stretching-.016*abs(lean)+.006*speaking*nod;
    for(const f of limbs){
      paso(f,phase,stride,motion,dance,dx,dz,dyaw,
        continuous&&(active>.105||shuffle>.207||moved>.0013||abs(dyaw)>.006)&&!swim&&grounded,continuous?exp(-dt*9.5):0);
      const x=f.x-hipX-f.leg.position.x,z=f.z-hipZ;
      // Ajustar la pelvis antes de resolver las piernas evita estirar el muslo.
      const h=sqrt(max(.126,(A+B-.001)**2-x*x-z*z));
      hipY=min(hipY,f.y+h);
    }
    // El origen del nadador se encuentra medio metro bajo la superficie.
    // Se controla la altura de la cara, incluso para los personajes bajos.
    const swimHead=.071+.068*sin(swimPhase+.483)+.193*headPitch;
    const swimY=(.5+(child?.261:.284)+.021*cos(swimPhase))/tall-.034-.377*cos(swimBend)-.238*cos(swimHead);
    hip.position.set(hipX,mix(hipY,swimY,water),hipZ);
    belt.rotation.set(water*1.197,.092*swing*motion,-.033*weight*sway);
    body.rotation.set(torsoPitch,torsoYaw,torsoRoll);
    body.scale.y=1+.009*breath+.034*stretching;
    neck.rotation.set(mix(headPitch*.57-torsoPitch*.473,swimHead-torsoPitch,water),
      headYaw*(water?.084:.459),-.438*torsoRoll);
    head.rotation.set(mix(headPitch*.43-torsoPitch*.527,0,water),
      headYaw*(water?.79:.541),headRoll-.438*torsoRoll);
    hair.rotation.set(.074*breath+.126*motion*sin(cycle*2-.38)+.104*lean,.1*bank,.067*bob+.146*motion*sway);
    // Destellos cortos y parpadeos desfasados entre veraneantes.
    const blinkT=(t+seed*.726)%(3.316+.21*(i%7));
    const blink=(delay,duration)=>sin(PI*limit((blinkT-delay)/duration,0,1))**2;
    const pausa=action==='talk'?ramp(1.22,1.348,time)*(1-ramp(1.488,1.62,time)):0;
    const parpado=action==='talk'?time-.024*sin(seed):0;
    const respiro=ramp(1.301,1.371,parpado)*(1-ramp(1.395,1.493,parpado));
    const natural=max(blink(0,.17),i%4===2?blink(.284,.119):0);
    const shut=max(mix(natural,respiro,speaking),.564*stretching);
    eyes.scale.y=max(.089,1-.951*shut-.062*waving-.026*speaking);
    // Pequeñas fijaciones entre miradas. Al conversar se sostiene la
    // mirada y sólo se desvía un instante en el descanso de la frase.
    const vista=fract(t*.461+seed*.207);
    const detour=ramp(.192,.251,vista)-ramp(.391,.457,vista);
    const glance=side*(.00211*detour*(1-speaking)+.00255*pausa);
    iris.position.set(limit(.009*(lookYaw-yaw)+.00179*headYaw+glance,-.0048,.0048),
      limit(-.005*headPitch+.0008*breath-.0017*pausa,-.0032,.0032),0);
    brows.position.y=.051+.0062*waving+.0038*speaking+.004*nod-.0047*seeking;
    brows.rotation.z=.041*seeking*side+.026*speaking*drift;
    let abertura=0,redondeo=0;
    if(action==='talk'&&!swim&&time>.42&&time<2.71&&!(time>=1.33&&time<=1.54)){
      let j=1;
      while(time>habla[j][0])j++;
      const a=habla[j-1],b=habla[j],k=ramp(a[0],b[0],time);
      abertura=mix(a[1],b[1],k)*diccion;
      redondeo=mix(a[2],b[2],k);
    }
    const ancho=1+.081*waving-.319*redondeo-.058*abertura;
    const subir=.00138*waving;
    const descender=-.0189*abertura,alzar=(.0047+.0038*redondeo)*abertura;
    // Estrechar el eje de profundidad junto con la anchura conserva el
    // contacto de las comisuras. Los labios se deslizan por la mejilla.
    mouth.scale.set(ancho,1,ancho);
    mouth.position.y=reposo+subir;
    mouth.position.z=fondo+subir*zy+.0013*(1-ancho);
    jaw.position.set(0,descender,descender*zy/ancho);
    lip.position.set(0,alzar,alzar*zy/ancho);
    for(const f of limbs){
      piernas(f,hip,water,t,seed,flight);
      const {s,arm,elbow,hand}=f;
      const wave=s===side?waving:0,look=s===side?seeking:0;
      const beat=sin(time*5.2+seed+2.611*s);
      const tell=speaking*(.454+.204*beat+.053*s*side+.108*nod-.133*pausa);
      const waveBeat=sin(time*10.164+seed*.25),waveReturn=sin(time*10.164-.619+seed*.25);
      let ax=-s*swing*motion*(.361+v*.132)+.105+.029*drift+.093*lean;
      let az=.21+.022*breath+.068*weight+.066*abs(bank);
      let ay=-.035*s;
      let ex=-.214-.129*motion-.057*swing*motion*s,ez=.028;
      let wx=.045,wy=0,wz=0;
      ax=mix(ax,-.683+.173*beat,tell);
      az=mix(az,.586+.199*beat,tell);
      ay=mix(ay,-.179*s,tell);
      ex=mix(ex,-.97+.296*beat,tell);ez=mix(ez,.224,tell);
      wx+=tell*.251*beat;wy+=tell*s*.583;
      ax=mix(ax,-.325,wave);az=mix(az,1.703+.081*waveBeat,wave);
      ay=mix(ay,-.134*s,wave);
      ex=mix(ex,-.188,wave);ez=mix(ez,1.038+.28*waveBeat,wave);
      wz+=wave*(.091+.303*waveReturn);wy+=wave*s*.624;
      ax=mix(ax,-1.292,look);az=mix(az,.866,look);
      ex=mix(ex,-1.394,look);ez=mix(ez,-.165,look);
      wx-=.383*look;wy+=s*.453*look;
      ax=mix(ax,-.14,stretching);az=mix(az,2.325+.093*stretch*s,stretching);
      ex=mix(ex,-.118,stretching);ez=mix(ez,.437,stretching);
      wx+=.176*stretching;wz+=.148*stretching;
      // Brazada de pecho. Las manos se juntan delante, abren y vuelven al pecho.
      const recovery=.5-.5*cos(swimPhase-.728);
      ax=mix(ax,-2.734+1.261*paddle,water);
      ay=mix(ay,s*(.126+1.578*recovery),water);
      az=mix(az,-.091+.331*paddle,water);
      ex=mix(ex,-.123-1.383*recovery,water);
      ez=mix(ez,-.604*recovery,water);
      arm.rotation.set(ax,ay,s*az,'YZX');
      elbow.rotation.set(ex,0,s*ez,'ZXY');
      hand.rotation.set(wx-.404*water,wy,s*wz);
    }
    initialized=true;
  }
  update(0,0);
  initialized=false;
  return {root,update};
}
