import * as T from 'three';

// Veraneantes. Una sola malla por persona. Sólo la boca interpola dos huesos.
// Los volúmenes se solapan un poco en las articulaciones, como en el protagonista.
import {rebote} from './luz-personas.js'
const fabric = new T.MeshStandardMaterial({vertexColors:true,roughness:.89});
fabric.onBeforeCompile=rebote;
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
// Medidas relativas al patrón de verano. Las longitudes alimentan también
// la zancada y la solución de rodillas, no se estira la figura terminada.
const perfiles={
  curioso:  {tronco:1.04,pierna:.97,brazo:1.03,hombro:.009,paso:.96,vuelo:1.03,apoyo:.11,balance:1.06,flex:.05,inclina:-.04},
  ligero:   {tronco:.96,pierna:1.09,brazo:1.06,hombro:.006,paso:1.105,vuelo:1.21,apoyo:.079,balance:1.19,flex:.35,inclina:.096},
  chanclas: {tronco:1.07,pierna:.93,brazo:1.08,hombro:-.018,paso:.86,vuelo:.44,apoyo:.185,balance:.67,flex:0,inclina:.026},
  cuidado:  {tronco:1.025,pierna:1.015,brazo:1,hombro:.012,paso:.91,vuelo:.71,apoyo:.13,balance:.52,flex:.14,inclina:.016},
  paseo:    {tronco:1,pierna:1,brazo:1,hombro:0,paso:1,vuelo:1,apoyo:.106,balance:1,flex:0,inclina:0}
};
const tipos=['ligero','curioso','paseo','cuidado','ligero','curioso','paseo','curioso',
 'chanclas','cuidado','ligero','chanclas','chanclas','ligero','curioso','paseo',
 'curioso','paseo','paseo','paseo','chanclas','chanclas','ligero','cuidado'];
const person=id=>{
  const i=((id%24)+24)%24,child=[0,4,7,9,13,17,22].includes(i),senior=[15,16,21].includes(i),
        wet=hairStyles[i]==='swim',sport=i===10;
  const tipo=tipos[i];
  return {i,child,senior,wet,sport,style:hairStyles[i],tipo,perfil:perfiles[tipo],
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
function rig({width,i,perfil}) {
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
  const body=joint(hip,0,.034,0,'tórax'),neck=joint(body,0,.377*perfil.tronco,0,'cuello');
  const head=joint(neck,0,.238,0,'cabeza'),hair=joint(head,0,.143,-.203,'pelo');
  const eyes=joint(head,0,-.012,.23,'párpados'),iris=joint(eyes,0,0,0,'mirada');
  const brows=joint(head,0,.051,.23,'cejas'),labio=alturaLabio(i);
  const mouth=joint(head,0,labio,caraZ(labio)+.0017,'boca');
  const jaw=joint(mouth,0,0,0,'labio inferior'),lip=joint(mouth,0,0,0,'labio superior');
  const pestaña=joint(iris,0,0,0,'pestañas'),brillo=joint(iris,0,0,0,'destello');
  const limbs=[-1,1].map(s=>{
    const leg=joint(hip,.092*s,0,0,'muslo'),knee=joint(leg,0,-A*perfil.pierna,0,'rodilla');
    const foot=joint(knee,0,-B*perfil.pierna,0,'tobillo'),arm=joint(body,s*.178*width,.296*perfil.tronco+perfil.hombro,(perfil.flex-.07)*.049,'hombro');
    const elbow=joint(arm,0,-.19*perfil.brazo,0,'codo'),hand=joint(elbow,0,-.149*perfil.brazo,0,'muñeca');
    const dedos=joint(hand,0,-.046,0,'dedos');
    return {s,leg,knee,foot,arm,elbow,hand,dedos,perfil,q:0,dx:0,dz:0,da:0,x:0,y:H,z:0,pitch:0,yaw:0,stance:false};
  });
  return {bones,offset,hip,belt,body,neck,head,hair,eyes,iris,brows,mouth,jaw,lip,limbs,pestaña,brillo};
}

function materializar(g,style) {
  const {bones,offset}=g;
  const {i}=style;
  let geo=models.get(i);
  if(!geo){
    let vertices=0,count=0;
    const c=new T.Color(),m=new T.Matrix4(),v=new T.Vector3(),n=new T.Vector3();
    const q=new T.Quaternion(),e=new T.Euler(),sn=new T.Matrix3(),size=new T.Vector3();
    let bone=0,largo=1;
    const escala={tórax:style.perfil.tronco,muslo:style.perfil.pierna,rodilla:style.perfil.pierna,
      hombro:style.perfil.brazo,codo:style.perfil.brazo};
    function bind(b){bone=b.slot;largo=escala[b.name]||1}
    function add(shape,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
      const start=vertices,ix=shape.index,{position:p,normal:a}=shape.attributes;
      const len=ix?ix.count:p.count;
      if(rx!==null)q.setFromEuler(e.set(rx,ry,rz,'YXZ'));
      m.compose(v.set(x,y*largo,z).add(offset[bone]),q,size.set(w,h*largo,d));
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
    // El rubor comparte la iluminación de la cara, incluso de perfil.
    function pielCara(piel,rubor){
      const inicio=vertices,tono=new T.Color(rubor);
      ball(piel,0,0,0,radioX,radioY,radioZ,0,0,0,16);
      for(let j=inicio;j<vertices;j++){
        const k=3*j;
        if(P[k+2]<=offset[bone].z)continue;
        const x=abs(P[k]-offset[bone].x),y=P[k+1]-offset[bone].y;
        const f=.79*exp(-(((x-.147)/.086)**2+((y+.074)/.068)**2))+
          .14*exp(-(((x-.102)/.063)**2+((y-.026)/.048)**2));
        C[k]=mix(C[k],tono.r*65535,f);
        C[k+1]=mix(C[k+1],tono.g*65535,f);
        C[k+2]=mix(C[k+2],tono.b*65535,f);
      }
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
      // La cavidad se pliega hasta una sola línea al cerrar. Las dos
      // comisuras permanecen fijas en la piel incluso al redondear la boca.
      const puntos=[],caras=[],tonos=[],pesos=[];
      const pasos=18,filas=8;
      const labio=new T.Color(tono),rosa=labio.clone().lerp(new T.Color(0xe16e56),.27);
      const fondo=labio.clone().multiplyScalar(.48);
      for(let j=0;j<=pasos;j++){
        const a=PI*(j/pasos-.5),u=sin(a),f=cos(a),x=ancho*u;
        const centro=curva*u*u+.0014*u*sin(2.51*i);
        const lengua=fondo.clone().lerp(rosa,.82*max(0,1-2*u*u));
        const colores=[rosa,labio,lengua,fondo,fondo,labio,labio,rosa];
        for(let l=0;l<filas;l++){
          const y=centro+[-.0068,-.0033,-.0017,-.001,0,.002,.0034,.0052][l]*f;
          puntos.push(x,y,zy*y-zx*abs(x)+(.0003+.0008*sin(PI*l/7))*f);
          tonos.push(colores[l]);
          pesos.push(f*[1,1,.843,.687,.31,-.54,-1,-1][l]);
          if(j&&l){
            const k=j*filas+l;
            caras.push(k-filas-1,k-1,k,k-filas-1,k,k-filas);
          }
        }
      }
      const forma=new T.BufferGeometry();
      forma.setAttribute('position',new T.Float32BufferAttribute(puntos,3));
      forma.setIndex(caras);forma.computeVertexNormals();
      const base=vertices;
      bind(g.mouth);add(forma,tono,0,0,0);
      for(let j=0;j<pesos.length;j++){
        const k=(base+j)*4,peso=Math.round(255*abs(pesos[j]));
        J[k+1]=pesos[j]<0?g.lip.slot:g.jaw.slot;W[k]=255-peso;W[k+1]=peso;
        const o=(base+j)*3,t=tonos[j];
        C[o]=t.r*65535;C[o+1]=t.g*65535;C[o+2]=t.b*65535;
      }
    }
    // Contorno, iris y párpado comparten una sola superficie curva. De
    // perfil no asoma la base de las pupilas al desviar la mirada.
    function ojo(s,ceja,senior,pestanas=false){
      const puntos=[],caras=[],tonos=[],n=16;
      const miel=new T.Color(i===1?0xab5e30:0x99512a),cafe=new T.Color(0x301d23);
      const tinta=new T.Color(0x231921);
      const radio=style.child?.0249:.0239,alto=senior?.029:style.child?.0351:.0341;
      const tira=(filas,dibuja,b)=>{
        const nuevo=vertices;
        for(let j=0;j<=n;j++){
          const a=PI*(j/n-.5),u=sin(a),f=cos(a);
          dibuja(u,f);
          if(j)for(let l=0;l<filas-1;l++){
            const k=j*filas+l;
            caras.push(k-filas,k,k+1,k-filas,k+1,k-filas+1);
          }
        }
        const forma=new T.BufferGeometry();
        forma.setAttribute('position',new T.Float32BufferAttribute(puntos,3));
        forma.setIndex(caras);forma.computeVertexNormals();
        bind(b);add(forma,ceja,0,0,0);
        for(let k=0;k<tonos.length;k++){
          const c=tonos[k],o=(nuevo+k)*3;
          C[o]=c.r*65535;C[o+1]=c.g*65535;C[o+2]=c.b*65535;
        }
        tonos.length=puntos.length=caras.length=0;
      };
      if(pestanas){
        // Una cinta de una sola cara, sin la cara posterior del tubo que
        // asomaba por la sien opuesta cuando Noa giraba hacia la entrada.
        tira(2,(u,f)=>{
          const x=u*(radio+.003),y=.002*s*u+f*alto;
          const z=.0029-.37*s*x-.0031*u*u;
          puntos.push(.094*s+x,y-.0038*f,z,.094*s+x,y+.0029*f,z-.0005);
        },g.pestaña);
        return;
      }
      tira(8,(u,f)=>{
        const x=u*radio,lum=1-u*u;
        const tintes=[cafe,cafe.clone().lerp(miel,.51*lum),cafe.clone().lerp(miel,.92*lum),
          cafe.clone().lerp(miel,.28*lum),tinta,tinta,tinta,cafe];
        for(let l=0;l<8;l++){
          const v=[-1,-.84,-.63,-.44,-.32,.11,.86,1][l];
          puntos.push(.094*s+x,.002*s*u+f*alto*v,.0018+.0045*lum*(1-v*v)-s*x*.37-.0026*u*u);
          tonos.push(tintes[l]);
        }
      },g.iris);
      tira(2,(u,f)=>{
        const x=u*.0356,y=.006*(.44-u*u)-.0018*s*u;
        for(const lado of [-1,1]){
          puntos.push(s*.095+x,y+lado*.0071*f*(1-.22*s*u),-.003-x*s*.415-.003*u*u);
        }
      },g.brows);
    }
    const kit={ball,cyl,box,profile,cord,bind,patch,labios,ojo,pielCara};
    face(g,style,kit);outfit(g,style,kit);
    const hasta=count;
    // Un último tramo del mismo índice contiene sólo el primer plano.
    // Los dedos se recogen en la palma antes de omitirlo.
    const [piel]=style.skin;
    for(const {dedos,s} of g.limbs){
      bind(dedos);
      for(let j=0;j<4;j++){
        const z=.037-.024*j,x=.007*s;
        ball(piel,x,-.031+.004*abs(j-1),z,.024,.037-.003*abs(j-1),.015,.082*(j-1),0,-s*.208,8);
      }
    }
    for(const s of [-1,1])ojo(s,ink,style.senior,true);
    bind(g.brillo);
    for(const s of [-1,1]){
      ball(cream,.094*s+.006,-.009,.0067-s*.0023,.0029,.003,.0019);
    }
    geo=new T.BufferGeometry();
    geo.setIndex(new T.BufferAttribute(I.slice(0,count),1));
    geo.setAttribute('position',new T.BufferAttribute(P.slice(0,vertices*3),3));
    geo.setAttribute('normal',new T.BufferAttribute(N.slice(0,vertices*3),3,true));
    geo.setAttribute('color',new T.BufferAttribute(C.slice(0,vertices*3),3,true));
    geo.setAttribute('skinIndex',new T.BufferAttribute(J.slice(0,vertices*4),4));
    geo.setAttribute('skinWeight',new T.BufferAttribute(W.slice(0,vertices*4),4,true));
    const lejos=new T.BufferGeometry();
    for(const [k,a] of Object.entries(geo.attributes))lejos.setAttribute(k,a);
    lejos.setIndex(geo.index);lejos.setDrawRange(0,hasta);
    geo.lejos=lejos;
    models.set(i,geo);
  }
  const mesh=new T.SkinnedMesh(geo,fabric);
  mesh.add(g.hip);mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.71,0),1.48);
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.scale.setScalar(style.tall);
  return mesh;
}
function face(g,look,{bind,ball,cyl,box,profile,cord,labios,ojo,pielCara}){
  const {i,child,senior,style,skin:[skin,blush],hair:[locks,glint],colors:[top,trim,short]}=look;
  const glasses=[3,8,15,16,21].includes(i), long=style==='mane'||style==='tail'||style==='buns';
  bind(g.head);
  pielCara(skin,blush);
  ball(locks,0,.043,-.055,.279,.267,.232,0,0,0,i===9||i===1?18:12);
  ball(locks,0,-.045,-.111,.259,.188,.176,0,0,0,10);
  for(const s of [-1,1]){
    ball(skin,s*.251,-.049,.017,.041,.058,.044);
    ball(blush,s*.266,-.051,.051,.017,.03,.01);
    if(long)ball(sun,s*.259,-.098,.041,.014,.019,.016);
    if(child)for(let k=0;k<3;k++){
      const x=.119+.019*k,y=-.061-k%2*.009;
      const z=radioZ*sqrt(1-(x/radioX)**2-(y/radioY)**2);
      ball(skin===0x844934?0x652d25:0xa0533f,s*x,y,z-.003,.0042);
    }
    ball(locks,s*.219,.046,.128,.045,.099,.056,.1,.19*s,s*.166);
    if(long)ball(locks,s*.232,-.026,-.074,.064,.175,.137,.14,.24*s,s*.142);
  }
  ball(blush,0,-.052,.243,.021,.015,.017,0,0,0,12);
  ball(skin,-.004,-.048,.257,.01,.0045,.0028);
  for(const s of [-1,1]){
    ojo(s,senior?0x887568:locks,senior);
    bind(g.iris);
    ball(pearl,.094*s-.0056,.012,.0069+s*.0021,.0062,.0064,.0019,0,s*.381,0,9);
    if(long)ball(ink,s*.116,.017,-.0061,.0078,.0027,.0021,0,s*.56,s*.53);
  }
  labios(skin===0x844934?0x411d24:skin===0xb56b47?0x5e2728:0x732f2c,
    child?.048:senior?.045:.05,i===1?.011:child?.009:.0074);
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
      for(let k=0;k<5;k++){
        const x=-.156+.075*k,y=.144+.028*sin(k*1.711),z=.182+.03*sin(k);
        ball(k%2===0?glint:locks,x,y,z,.06,.062,.048,0,0,0,i===1?12:7);
        if(i===1)ball(0x66585a,x-.016,y+.025,z+.041,.020,.006,.003,-.42,-.31,.27,9);
      }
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
    if(i===9){
      bind(g.head);
      ball(glint,-.084,.146,.227,.072,.014,.007,-.08,-.32,.248,12);
      for(let j=0;j<2;j++)ball(j?trim:top,-.191,.094+.028*j,.179,.039,.008,.009,0,-.68,.56-j*.23,10);
      bind(g.hair);
    }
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
  if(i===23||i===25||i===26){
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
    ball(skin,0,-.038,0,.047,.058,.053,0,0,0,9);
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
  let x=targetX,z=targetZ,yaw=f.perfil.apoyo*f.s;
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
  const pitch=(toe+heel)*walk*min(1.09,f.perfil.vuelo);
  const pivot=pitch>=0?.149:-.081;
  const rocker=H*sin(pitch)+pivot*(1-cos(pitch));
  f.x=x+sin(yaw)*rocker;
  f.z=z+cos(yaw)*rocker;
  f.y=H*cos(pitch)+pivot*sin(pitch)+lift*lift*(.083*f.perfil.vuelo*walk+.057*dance);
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
  const d=limit(hypot(dx,dy,dz)/f.perfil.pierna,abs(A-B)+.001,A+B-.0001);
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

// Los labios y los gestos siguen las notas de la intervención actual.
export function crearExtra(i=0,cocina=false){
  const look=person(i);
  if(cocina==='caja')Object.assign(look,{i:25,style:'tail',hair:hairColors[2],skin:faces[2],perfil:perfiles.paseo,tipo:'paseo',tall:1.215,colors:[0xffefd5,0x108977,0x23505b]});
  else if(cocina==='barra')Object.assign(look,{i:25,style:'tail',hair:hairColors[3],skin:faces[1],perfil:perfiles.paseo,tipo:'paseo',tall:1.336,colors:[0xffefd7,0x297490,0x203c64]});
  else if(cocina==='pizzeria')Object.assign(look,{i:26,style:'band',hair:hairColors[1],skin:faces[1],perfil:perfiles.paseo,tipo:'paseo',tall:1.248,colors:[0xffefd7,0xb9432b,0x27534e]});
  else if(cocina)Object.assign(look,{i:24,perfil:perfiles.paseo,tipo:'paseo',tall:1.19,colors:[0xfff8ec,0x187577,0x234454]});
  const {child,tall,senior,perfil,tipo}=look;
  const g=rig(look);
  const {hip,belt,body,neck,head,hair,eyes,iris,brows,mouth,jaw,lip,limbs}=g;
  const root=new Veraneante();
  root.name='Veraneante '+(i+1);
  const mesh=materializar(g,look),completa=mesh.geometry;
  root.add(mesh);
  const seed=i*2.39996+.35,side=i%3===0?1:-1;
  const reposo=alturaLabio(look.i),fondo=caraZ(reposo)+.0017;
  const diccion=.948+.052*sin(7.37*seed);
  const stride=(.813+.019*(i%4))*perfil.paso;
  let phase=fract(i*.618),px=0,pz=0,py=0,motion=0,water=0,flight=0,dance=0;
  let nod=0,waving=0,speaking=0,seeking=0,stretching=0,yaw=0,pitch=0,lean=0,bank=0;
  let detalle=0;
  let lastAction='',clock=0,initialized=false,wet=false;
  function update(t,dt,state={}){
    const {speed=0,grounded=true,action='idle',lookYaw=0,lookPitch=0,turn=0,accel=0}=state;
    const swim=!!state.swim||action==='swim';
    dt=limit(dt,0,.2);
    const step=initialized?1-exp(-dt*12):1;
    const cerca=state.detalle??1;
    detalle=mix(detalle,cerca,initialized?1-exp(-dt*10):1);
    if(detalle<.012&&cerca===0)detalle=0;
    mesh.geometry=detalle>0?completa:completa.lejos;
    g.pestaña.position.z=-.023*(1-detalle);
    g.brillo.position.z=-.009*(1-detalle);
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
    const voz=state.voz;
    speaking=mix(speaking,voz?.habla?1:0,gesture);
    seeking=mix(seeking,envelope('look',3,.547,.603),gesture);
    stretching=mix(stretching,envelope('stretch',4,.883,.914),gesture);
    const bus=state.bus||0,vasos=state.vasos||0;
    const orientar=mix(lookYaw,state.hacia||0,bus)*(1-vasos);
    yaw=mix(yaw,limit(orientar,-1.48,1.48),step);
    pitch=mix(pitch,mix(limit(lookPitch,-.534,.488),.484,vasos)-.092*bus,step);
    const breath=sin(t*(1.97+.052*(i%7))+seed);
    const bob=sin(t*1.121+seed),drift=sin(t*1.42+seed*.797);
    nod=mix(nod,voz?voz.asentir*6.8:0,step);
    const scan=sin(time*2.533-.7)*seeking,stretch=sin(time*1.965+.084)*stretching;
    const swimPhase=t*(2.897+.163*(i%4))+seed;
    const paddle=.5-.5*cos(swimPhase);
    const weight=motion+dance*.83;
    const idle=max(0,1-weight);
    const bend=perfil.inclina*(.26+.74*motion)+.058*motion+.061*lean+.018*breath+.098*(senior?1:0)+.03*speaking-.091*stretching;
    const swimBend=1.054+.115*sin(swimPhase-.756)+v*.066;
    const torsoPitch=mix(bend,swimBend,water);
    const torsoYaw=mix((.254+.156*bus)*yaw-.164*perfil.balance*motion*swing+.041*idle*drift+.104*side*waving+
      .106*scan+.07*nod,.164*yaw+.063*sin(swimPhase),water);
    const torsoRoll=mix(-.087*bank+.046*perfil.balance*weight*sway+.045*waving*side+.147*stretch+
      .021*idle*bob,.058*cos(swimPhase),water);
    const headPitch=limit(pitch+.213*(voz?.mano||0)+.037*drift+.053*nod-.107*seeking-.168*stretching+
      .012*motion*cos(2*cycle),-.57,.529);
    const headYaw=limit(yaw-torsoYaw+.499*scan+(.058-.037*speaking)*sin(t*.718+seed)+.018*speaking*drift,-1.113,1.113);
    const headRoll=.061*(voz?.escucha||0)*side+(.057-.026*speaking)*idle*drift-.033*speaking*side+.092*side*waving-.069*bank;
    const hipX=mix(-.031*sway*weight+.015*bob*idle-.017*stretch,0,water);
    const hipZ=mix(.016*motion-.005*lean,-.207,water);
    let hipY=.521+(perfil.pierna-1)*(A+B)+.0035*breath-.007*idle*abs(drift)-.013*perfil.vuelo*motion*cos(cycle*2)
      -.013*motion+.009*stretching-.016*abs(lean)+.006*speaking*nod;
    state.pisada=0
    for(const f of limbs){
      const plantado=f.stance
      paso(f,phase,stride,motion,dance,dx,dz,dyaw,
        continuous&&(active>.105||shuffle>.207||moved>.0013||abs(dyaw)>.006)&&!swim&&grounded,continuous?exp(-dt*9.5):0);
      if(plantado===false&&f.stance&&continuous&&active>.21&&!swim&&grounded)state.pisada=f.s
      const x=f.x-hipX-f.leg.position.x,z=f.z-hipZ;
      // Ajustar la pelvis antes de resolver las piernas evita estirar el muslo.
      const h=sqrt(max(.092,((A+B)*perfil.pierna-.001)**2-x*x-z*z));
      hipY=min(hipY,f.y+h);
    }
    // El origen del nadador se encuentra medio metro bajo la superficie.
    // Se controla la altura de la cara, incluso para los personajes bajos.
    const swimHead=.071+.068*sin(swimPhase+.483)+.193*headPitch;
    const swimY=(.5+(child?.261:.284)+.021*cos(swimPhase))/tall-.034-.377*cos(swimBend)-.238*cos(swimHead);
    hip.position.set(hipX,mix(hipY,swimY,water),hipZ);
    belt.rotation.set(water*1.197,.092*swing*motion,-.033*weight*sway);
    body.rotation.set(torsoPitch,torsoYaw,torsoRoll);
    body.scale.y=1+.009*breath+.034*stretching+.019*(voz?.respirar||0);
    neck.rotation.set(mix(headPitch*.57-torsoPitch*.473,swimHead-torsoPitch,water),
      headYaw*(water?.084:.459),-.438*torsoRoll);
    head.rotation.set(mix(headPitch*.43-torsoPitch*.527,0,water),
      headYaw*(water?.79:.541),headRoll-.438*torsoRoll);
    hair.rotation.set(.074*breath+.126*motion*sin(cycle*2-.38)+.104*lean,.1*bank,.067*bob+.146*motion*sway);
    // Destellos cortos y parpadeos desfasados entre veraneantes.
    const blinkT=(t+seed*.726)%(3.316+.21*(i%7));
    const blink=(delay,duration)=>sin(PI*limit((blinkT-delay)/duration,0,1))**2;
    const pausa=voz?.pausa||0;
    const respiro=pausa*.74;
    const natural=max(blink(0,.17),i%4===2?blink(.284,.119):0);
    const shut=max(mix(natural,respiro,speaking),.564*stretching);
    eyes.scale.y=max(.089,1-.951*shut-.062*waving-.026*speaking);
    // Pequeñas fijaciones entre miradas. Al conversar se sostiene la
    // mirada y sólo se desvía un instante en el descanso de la frase.
    const vista=fract(t*.461+seed*.207);
    const detour=ramp(.192,.251,vista)-ramp(.391,.457,vista);
    const glance=.0034*detalle*limit(orientar-yaw)+side*(.00211*detour*(1-speaking)+.00255*pausa);
    iris.position.set(limit(.009*(lookYaw-yaw)+.00179*headYaw+glance,-.0048,.0048),
      limit(-.005*headPitch+.0008*breath-.0017*pausa-.002*vasos,-.004,.0032),0);
    brows.position.y=.051+.0062*waving+.0038*speaking+.004*nod-.0047*seeking;
    brows.rotation.z=.041*seeking*side+.026*speaking*drift;
    brows.position.y+=detalle*(.006*bus+.004*vasos);
    brows.rotation.z+=detalle*(.034*bus-.029*vasos);
    if(voz){
      brows.position.y+=.0081*voz.reaccion+.0042*voz.escucha-.005*voz.mano;
      brows.rotation.z+=side*.098*(voz.escucha-voz.pensar);
      eyes.scale.y*=1+.105*voz.reaccion-.112*voz.mano;
      iris.position.y-=.0038*voz.mano;
    }
    const abertura=voz?voz.abrir*diccion:0,redondeo=voz?voz.redondear:0;
    const atento=detalle*(voz?.escucha||0);
    const ancho=1+.081*waving+.077*atento-.319*redondeo-.058*abertura;
    const subir=.00138*waving+.0021*atento;
    const descender=-.0232*abertura,alzar=(.0047+.0038*redondeo)*abertura;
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
      let ax=-s*swing*motion*perfil.balance*(.361+v*.132)+.105+perfil.flex*.39+.029*drift+.093*lean;
      let az=.21+.022*breath+.068*weight+.066*abs(bank);
      let ay=-.035*s;
      let ex=-.214-perfil.flex*(.46+.96*motion)-.129*motion-.057*swing*motion*s,ez=.028;
      let wx=.045+.084*perfil.flex,wy=s*perfil.hombro*8,wz=.046*drift;
      if(tipo==='curioso'&&s===side){
        const piensa=.47*idle*(1-speaking);
        ex-=1.09*piensa;az+=.42*piensa;wy-=s*.66*piensa;
      }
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
      if(cocina==='caja'||cocina==='pizzeria'||cocina==='barra'){
        // La mano derecha acompaña la mercancía sobre el mostrador.
        const k=s===-1?state.pasar||0:bus
        ax=-.41-.94*k;ex=-.45-.055*k;az=.16+.093*k;ay=s*.115*k
      }
      // Brazada de pecho. Las manos se juntan delante, abren y vuelven al pecho.
      const recovery=.5-.5*cos(swimPhase-.728);
      ax=mix(ax,-2.734+1.261*paddle,water);
      ay=mix(ay,s*(.126+1.578*recovery),water);
      az=mix(az,-.091+.331*paddle,water);
      ex=mix(ex,-.123-1.383*recovery,water);
      ez=mix(ez,-.604*recovery,water);
      const juega=state.pala;
      if(juega){
        // La pala en la derecha; la otra mano equilibra.
        const {carga:k,gesto:q,rev}=juega,d=rev?-1:1;
        if(s<0){ax=-.82-.08*k-.42*q;ay=d*(-.62*k+.72*q)-(rev?.5*(1-q):0);az=(rev?.02:.34)+(rev?.05:.5)*k;ex=-1.02+.25*k+.3*q;ez=0;wx=0;wz=0}
        else{ax=-.62;az=.42+.2*k;ex=-1.05}
      }
      arm.rotation.set(ax,ay,s*az,'YZX');
      elbow.rotation.set(ex,0,s*ez,'ZXY');
      hand.rotation.set(wx-.404*water,wy,s*wz);
      f.dedos.scale.setScalar(.02+.98*detalle);
      f.dedos.rotation.z=-s*(.24+.19*motion+.08*drift+.28*perfil.flex-.32*tell-.21*wave);
      f.dedos.rotation.x=.066*s*beat;
    }
    if(state.silla){
      // La altura del asiento se mide desde el origen del personaje.
      // El muslo va sobre la banqueta y ambas rodillas quedan bajo el tablero.
      hip.position.set(0,state.silla/tall+.067,.006);
      body.rotation.x+=.105+.022*breath;
      for(const {leg,knee,foot,arm,elbow,s} of limbs){
        const vaiven=child?.173*sin(3.21*t+seed+s*1.1):.019*drift;
        leg.rotation.set(-1.543,s*.08,s*.046);
        knee.rotation.set(1.524+vaiven,0,0);
        foot.rotation.set(.122-vaiven*.61,0,0);
        const mano=s===1?state.charla||0:0;
        arm.rotation.set(-.64-.256*mano,-s*.128,s*.156);
        elbow.rotation.set(-.913-.711*mano,0,0);
      }
    }
    initialized=true;
  }
  update(0,0);
  initialized=false;
  return {root,update,tipo,manos:limbs.map(l=>l.hand),altura:tall*(1.158+(perfil.pierna-1)*(A+B)+.377*(perfil.tronco-1))};
}
