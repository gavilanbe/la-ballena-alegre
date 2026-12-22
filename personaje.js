import {porcion} from './pizzeria.js'
import {crearNatacion} from './actividades.js'
import {gesto,moneda,casete,manoCinta,pulgarCinta} from './manos.js'
import {tiempos,camaraLista,pulso,hundir,campana,trago} from './contactos.js'
import {mano as manoLavado} from './lavado.js'
import {mano as manoRemojo,pie as pieRemojo,vuelo} from './remojo.js'
import {mano as manoBarco,pie as pieBarco,cadena as cadenaBarco} from './barquito.js'
import {ducha as piezasDucha} from './griferia.js'
import {crearArticulaciones,acabados,patron,pliegues,crearCarga} from './confeccion.js';
import {caraAnahi,sien,melena,movimientoPelo,piel as skin} from './anahi.js';
import {crearTransiciones} from './transiciones.js';
import {crearZancada,trayectoria} from './zancada.js';
import {crearBici} from './bici.js';
import {crearExpresion} from './expresion.js';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Anahí. Cada volumen conserva sus colores locales al moverse con el esqueleto.
const mat = new T.MeshStandardMaterial({vertexColors:true, roughness:.88});
import {rebote} from './luz-personas.js'
import {enFuente,medidas} from './fuente.js'
mat.onBeforeCompile=rebote;
const pi=Math.PI, {sin,cos,min,max}=Math;
const ivory=0xfff1ce, gold=0xffbf3d, red=0xff553e, teal=0x16b8b2, sea=0x006777,
      tan=0xe98964, hair=0x291b24, ink=0x271e27, leather=0x763a2d;
const models = new Map();
const joint=(parent,x=0,y=0,z=0)=>{
  const part=new T.Group();part.position.set(x,y,z);parent.add(part);return part;
};
function build(parent,draw,key=null,simple=false) {
  let geom=key&&models.get(key);
  if(!geom) {
    const pos=[],nrm=[],rgb=[],tri=[],c=new T.Color(),v=new T.Vector3(),n=new T.Vector3();
    function add(g,h,x,y,z,w=1,l=1,d=1,rx=0,ry=0,rz=0){
      g.scale(w,l,d);
      if(rx)g.rotateX(rx); if(ry)g.rotateY(ry); if(rz)g.rotateZ(rz);
      g.translate(x,y,z);
      c.set(h);
      const ix=g.index, {position:p,normal:a,color:tint}=g.attributes,offset=pos.length/3;
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i); n.fromBufferAttribute(a,i);
        if(tint)c.fromBufferAttribute(tint,i);
        pos.push(v.x,v.y,v.z); nrm.push(n.x,n.y,n.z); rgb.push(c.r,c.g,c.b);
      }
      for(let i=0;i<(ix?.count??p.count);i++)tri.push(offset+(ix?ix.getX(i):i));
      g.dispose();
    }
    function ball(h,x,y,z,a,b=a,d=a,rx=0,ry=0,rz=0,k=simple?7:10){
      add(new T.SphereGeometry(1,k,Math.max(4,Math.floor(k*.63))),h,x,y,z,a,b,d,rx,ry,rz);
    }
    function box(h,x,y,z,a,b,d,r=0,rx=0,ry=0,rz=0){
      add(r?new RoundedBoxGeometry(a,b,d,1,r):new T.BoxGeometry(a,b,d),h,x,y,z,1,1,1,rx,ry,rz);
    }
    function cyl(h,x,y,z,a,b,l,d=1,rx=0,ry=0,rz=0,k=simple?7:12){
      add(new T.CylinderGeometry(a,b,l,k),h,x,y,z,1,1,d,rx,ry,rz);
    }
    function profile(h,x,y,z,list,d=1,k=simple?10:20,rx=0,ry=0,rz=0){
      add(new T.LatheGeometry(list.map(([r,s])=>new T.Vector2(r,s)),k),h,x,y,z,1,1,d,rx,ry,rz);
    }
    function wire(h,r,points,k=5){
      const ps=points.map(t=>new T.Vector3(...t));
      if(ps.length===2){
        const dir=ps[1].clone().sub(ps[0]), p=ps[0].clone().lerp(ps[1],.5);
        const g=new T.CylinderGeometry(r,r,dir.length(),k);
        g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
        add(g,h,p.x,p.y,p.z);return;
      }
      add(new T.TubeGeometry(new T.CatmullRomCurve3(ps),ps.length*2,r,k),h,0,0,0);
    }
    draw({ball,box,cyl,profile,wire,add});
    geom=new T.BufferGeometry();geom.setIndex(tri);
    for(const [name,list] of [['position',pos],['normal',nrm],['color',rgb]])
      geom.setAttribute(name,new T.Float32BufferAttribute(list,3));
    if(key)models.set(key,geom);
  }
  if(!parent)return geom;
  const mesh=new T.Mesh(geom,mat);mesh.castShadow=true; mesh.receiveShadow=true;
  parent.add(mesh);return mesh;
}

function paja({ball,box,profile}){
  // Ala de paja curvada, ribete, cinta y pequeño ramillete.
  const hat=(color,rings)=>profile(color,0,.194,-.025,rings,.976,32,-.095);
  hat(0xedac50,[[0,-.034],[.295,-.03],[.408,-.047],[.431,-.037],[.433,-.026],[.42,-.017],[.28,.001],[0,.001]]);
  hat(0xffd982,[[.418,-.018],[.357,-.005],[.291,.008],[.264,.152],[.245,.181],[.212,.196],[.117,.202],[0,.198]]);
  hat(0xe4a24d,[[.404,-.016],[.4,-.014],[.398,-.014]]);
  hat(0xf4be69,[[.368,-.006],[.365,-.004],[.362,-.004]]);
  hat(0xf4be69,[[.337,.001],[.334,.002],[.331,.002]]);
  hat(red,[[.298,.005],[.296,.014],[.283,.078],[.277,.081]]);
  hat(0xc0342a,[[.299,.004],[.296,.017]]);
  hat(0xff9271,[[.287,.06],[.286,.066]]);
  // Nudo con dos colas asimétricas.
  ball(0xe34433,-.102,.231,-.289,.085,.037,.037,0,.27,-.23);
  ball(red,.036,.235,-.309,.076,.037,.032,0,-.1,.2);
  box(0xe84831,-.091,.202,-.313,.047,.08,.014,.006,.42,.13,-.65);
  box(red,.006,.195,-.336,.044,.075,.013,.006,.42,0,.37);
  box(0xff7252,-.038,.224,-.317,.049,.057,.032,.012,0,.04,-.2);
}
function margarita({ball}){
  ball(sea,.281,.245,.068,.025,.073,.018,0,.15,-.43);
  ball(teal,.286,.249,.121,.023,.052,.019,0,.15,-.92);
  for(let i=0;i<6;i++)ball(ivory,.278+.014*cos(i*pi/3),.245+.033*sin(i*pi/3),.106-.03*cos(i*pi/3),.021,.021,.022);
  ball(gold,.302,.25,.115,.023);
}
function equipaje({ball,cyl,box,wire,profile}){
  // Mochila de lona con bolsillo, cantimplora y toalla.
  box(0xb83a26,0,.212,-.172,.343,.35,.174,.057);
  box(red,0,.224,-.215,.326,.334,.14,.054);
  box(0xb53223,0,.162,-.287,.294,.168,.044,.031);
  box(0xf8743c,0,.169,-.296,.28,.159,.05,.024);
  box(leather,0,.209,-.321,.237,.009,.007,.002);
  box(gold,.085,.194,-.325,.012,.03,.008,.003,0,0,.21);
  box(0x912921,0,.296,-.274,.307,.096,.065,.028);
  box(0xff814f,0,.308,-.28,.307,.101,.065,.028);
  for(const s of [-1,1]){
    const x=s*.112;

    box(0x573230,x,.292,-.313,.032,.113,.014,.005);
    box(gold,x,.27,-.322,.041,.034,.011,.004);
    box(leather,x,.27,-.328,.022,.015,.008,.002);
  }
  // Bordado y tirador del bolsillo trasero.
  for(let s of [-1,1]){
    wire(0xff9861,.0026,[[s*.108,.11,-.321],[s*.117,.124,-.321],[s*.117,.179,-.321]]);
    for(let i=0;i<3;i++)box(0xffbc69,s*(.064+.017*i),.161,-.322,.008,.003,.003);
  }
  wire(0xffcf56,.004,[[.085,.192,-.326],[.101,.175,-.329],[.092,.157,-.329],[.083,.174,-.328],[.085,.187,-.328]]);
  // Insignia redonda con un pequeño sol en el horizonte.
  cyl(ivory,0,.152,-.322,.042,.042,.008,1,pi/2,0,0,18);
  cyl(sea,0,.152,-.327,.034,.034,.005,1,pi/2);
  ball(gold,0,.158,-.331,.018,.018,.004);
  for(let i=0;i<2;i++)box(ivory,0,.147-i*.012,-.334,.056-i*.012,.006,.005);
  // Bolsillo lateral de lona, con dobladillo bajo la tapa.
  cyl(0xd94227,.196,.16,-.219,.052,.05,.094,1,0,0,0,18);
  cyl(0xfd8354,.196,.203,-.219,.053,.053,.014,1,0,0,0,18);
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)box(0xffaf69,s*(.025+i*.02),.244,-.307,.012,.003,.004);
    box(leather,s*.111,.079,-.26,.027,.063,.024,.004);
  }
}
function rollo({cyl,wire,box}){
  cyl(teal,0,.043,-.232,.057,.057,.414,1,0,0,pi/2,24);
  for(const s of [-1,1]){
    for(const [x,r,c,d] of [[.171,.058,0x93f1dc,.006],[.188,.058,0x93f1dc,.016],
      [.112,.062,leather,.029],[.207,.054,sea,.005]]){
      cyl(c,x*s,.043,-.232,r,r,d,1,0,0,pi/2,22);
    }
    const puntos=[];
    for(let i=0;i<=26;i++){
      const a=i*.45,r=.049-i*.00159;
      puntos.push([s*.21,.043+cos(a)*r,-.232+sin(a)*r]);
    }
    wire(0x5bddcc,.0078,puntos,6);
    box(0xe99938,s*.112,.04,-.294,.033,.019,.008,.003);
    box(0x93492c,s*.112,.041,-.299,.022,.008,.003,.001);
  }
}
function cuerpo({ball,cyl,box,wire,profile},blusa=false){
  // Los bordes de cada franja comparten el radio de la prenda.
  // Evita que dos cilindros concéntricos se corten al girar el tronco.
  const aros=[[0,.021,sea],[.178,.026,ivory],[.194,.047,ivory],[.194,.056,ivory],[.193,.072,red],[.19,.105,ivory],
    [.186,.145,red],[.183,.178,ivory],[.18,.218,red],[.176,.251,ivory],[.174,.29,red],[.174,.323,ivory],
    [.171,.338,ivory],[.124,.384,red],[.099,.398,red],[.081,.406,skin],[.073,.407,skin],[.073,.467,skin],[0,.467,skin]];
  for(let i=0;i<aros.length-1;i++){
    const [r,y,h]=aros[i],[r2,y2]=aros[i+1];
    profile(blusa&&i>0&&i<15?(i===2||i===13?0xf9dfc3:0xfffaeb):h,0,0,0,[[r,y],[r2,y2]],i<14?.758:i<16?.823:.98,24);
  }
  cyl(blusa?0xf9dfc3:red,0,.393,0,.088,.116,.024,.859,0,0,0,24);
  if(blusa){
    // Escote redondo y dos pespuntes de algodón.
    for(const s of [-1,1]){
      ball(0xfff9f1,s*.048,.368,.083,.045,.023,.039,.41,s*.31,s*.36,16)
      wire(0xe9c9b0,.002,[[.012*s,.354,.112],[.027*s,.339,.129],[.029*s,.326,.131]],5)
    }
    for(let i=0;i<3;i++)ball(0xecac76,0,.35-i*.042,.128+i*.004,.0076,.0076,.004)
  }
  // Ballena de hilo azul marino en el pecho.
  ball(blue,.047,.273,.129,.034,.017,.007,.08,.23,.106,12);
  ball(foam,.047,.269,.13,.024,.01,.007,.06,.22,.02,12);
  ball(blue,.043,.276,.132,.029,.012,.007,.08,.229,.08,12);
  ball(blue,.075,.282,.119,.016,.006,.007,0,.32,.82);
  ball(blue,.088,.291,.113,.012,.005,.006,0,.45,.37);
  ball(blue,.074,.294,.119,.005,.009,.006,0,.22,.58);
  ball(foam,.031,.275,.14,.0037);
  ball(teal,0,-.013,0,.18,.104,.128,0,0,0,18);
  cyl(sea,0,.015,0,.181,.18,.027,.725,0,0,0,20);
}
function correas({box,wire}){
  for(const s of [-1,1]){
    const x=s*.112;
    wire(0x613128,.0215,[[x,.103,-.126],[s*.177,.114,-.044],[s*.175,.118,.049],[s*.137,.152,.104],[s*.116,.276,.112],[s*.124,.351,.089],[s*.131,.381,.021],[s*.134,.372,-.082],[x,.29,-.207]],8);
    wire(0x924931,.009,[[s*.142,.151,.117],[s*.131,.211,.125],[s*.12,.288,.126],[s*.126,.338,.114],[s*.134,.373,.068]],6);
    box(0x502822,s*.122,.248,.128,.048,.045,.016,.004,-.05,.52*s,.135*s);
    box(0xffc25b,s*.125,.249,.136,.045,.031,.013,.004,-.05,.52*s,.135*s);
    box(0x8e452a,s*.128,.249,.142,.028,.014,.009,.003,-.05,.52*s,.135*s);
    box(0xdd7e44,s*.135,.17,.121,.043,.013,.02,.004,0,.56*s,.188*s);
  }
}
function pierna({add,box},s){
  patron(add,[
    [.001,.026,teal],[.064,.022,teal],[.083,.011,teal],[.088,-.003,teal],
    [.089,-.026,teal],[.089,-.036,teal],[.09,-.046,teal],[.091,-.056,teal],
    [.091,-.067,teal],[.09,-.077,teal],[.089,-.087,teal],[.089,-.097,teal],
    [.089,-.104,sea],[.093,-.108,sea],[.093,-.13,sea],[.09,-.136,0x07545d],[.049,-.134]
  ])
  box(0x5ed7bd,s*.09,-.069,0,.009,.078,.016,.003);
}
function media({ball,cyl,box},s){
  cyl(ivory,0,-.137,0,.055,.051,.097,1,0,0,0,24);
  cyl(red,0,-.103,0,.056,.056,.017,1,0,0,0,24);
  ball(ivory,0,-.182,0,.052);
}
function bota({box,ball,wire,add},s){
  // La suela respeta la altura de apoyo que usa el calzado en la marcha.
  function capa(c,y,z,w,h,d,r){
    add(new RoundedBoxGeometry(w,h,d,2,r),c,0,y,z)
  }
  capa(leather,-.293,.035,.15,.035,.25,.015)
  capa(ivory,-.273,.035,.153,.045,.251,.019)
  capa(red,-.218,.015,.146,.1,.2,.043)
  capa(0xf34434,-.204,-.007,.139,.09,.132,.029)
  capa(ivory,-.232,.119,.144,.059,.081,.027)
  capa(gold,-.217,-.082,.107,.024,.013,.006)
  box(0xcf392c,0,-.183,-.074,.034,.044,.017,.005,-.067)
  box(0xffcd6e,0,-.17,-.084,.019,.007,.004,.002)
  ball(ivory,.073*s,-.21,.004,.004,.026,.027,0,0,0,16)
  ball(teal,.077*s,-.21,.004,.003,.018,.019,0,0,0,16)
  for(let i=0;i<2;i++){
    const y=-.157-.014*i,z=.057+.02*i
    for(const signo of [-1,1])ball(0xcc3925,signo*.04,y-.009,z,.012,.008,.01)
    wire(ivory,.0078,[[-.041,y-.008,z],[0,y,z+.003],[.041,y-.008,z]],7)
  }
}
// Mono deportivo de baño. Las franjas siguen la misma superficie del tejido,
// sin superponer capas en los costados ni separar el pantalón del cuerpo.
const pool=0xe93485, blue=0x13516c, mint=0x8ff4d9, foam=0xfff4db, poppy=0xff6247;
function traje({ball,cyl,box,wire,add}){
  // Altura, radios lateral y frontal, amplitud del dibujo, color hasta la siguiente fila.
  const rings=[
    [-.105,.001,.001,0,blue],[-.086,.096,.083,0,blue],[-.056,.154,.118,0,blue],
    [-.007,.184,.136,0,blue],[.025,.185,.141,.009,blue],[.07,.179,.139,.032,mint],
    [.079,.178,.139,.032,foam],[.094,.177,.138,.032,poppy],[.119,.174,.137,.032,pool],
    [.167,.171,.136,.006,pool],[.241,.171,.136,0,pool],[.309,.178,.139,0,pool],
    [.339,.166,.133,0,pool],[.367,.14,.118,0,pool],[.388,.103,.091,0,foam],
    [.395,.096,.086,0,poppy],[.403,.077,.068,0,poppy],[.403,0,0,0,poppy]
  ];
  const count=40,vertices=[],rgb=[],tint=new T.Color();
  const point=(j,k)=>{
    const [y,rx,rz,w]=rings[j],a=k*2*pi/count;
    const theta=a+sin(2*a)*.09*sin((y-.06)*9);
    return [sin(theta)*rx,y+w*(sin(theta)+.377*sin(theta*3+.6)),cos(theta)*rz];
  };
  for(let j=0;j<rings.length-1;j++){
    for(let k=0;k<count;k++){
      const side=Math.abs((k+.5)%20-10);
      let color=rings[j][4];
      if(j>=7&&j<14&&side<3)color=side<2?sea:foam;
      if(j>=2&&j<7&&side<2)color=sea;
      const a=point(j,k),b=point(j,k+1),c=point(j+1,k+1),d=point(j+1,k);
      vertices.push(...a,...b,...c,...a,...c,...d);
      tint.setHex(color);
      for(let m=0;m<6;m++)rgb.push(tint.r,tint.g,tint.b);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  add(geo,foam,0,0,0);
  cyl(skin,0,.423,0,.073,.07,.092);
  // Sol bordado sobre dos olas, a juego con la insignia de la mochila.
  cyl(foam,.065,.253,.129,.042,.042,.012,1,pi/2,0,-.34,18);
  cyl(blue,.067,.253,.135,.035,.035,.01,1,pi/2,0,-.34,18);
  ball(gold,.07,.258,.141,.02,.02,.006,0,.319);
  for(let k=0;k<2;k++)box(foam,.071,.247-k*.012,.144,.059-k*.013,.006,.007,.002,0,.319);
  // Pequeña ballena de espalda y su chorro.
  ball(foam,.013,.224,-.137,.077,.042,.015);
  ball(blue,.013,.231,-.139,.075,.037,.016);
  ball(blue,-.054,.235,-.134,.034,.018,.013,0,0,-.352);
  for(const s of [-1,1])ball(blue,-.075+s*.018,.256,-.127,.027,.014,.011,0,.127,s*.474);
  ball(mint,.001,.214,-.155,.018,.009,.006,0,0,.467);
  ball(foam,.054,.236,-.155,.009);
  ball(ink,.052,.236,-.16,.005);
  for(const s of [-1,1]){
    wire(foam,.004,[[.026,.272,-.14],[.026+s*.011,.284,-.139],[.026+s*.023,.281,-.137]]);
    ball(foam,.026+s*.033,.29,-.135,.006);
  }
  ball(foam,.025,.298,-.139,.006);
}

function mangaAgua({ball,cyl},s){
  ball(pool,0,-.011,0,.073,.071,.073);
  cyl(pool,0,-.038,0,.072,.077,.073);
  cyl(foam,0,-.064,0,.077,.079,.014);
  cyl(poppy,0,-.078,0,.078,.079,.015);
}
function musloAgua({ball,cyl,box},s){
  cyl(blue,0,-.052,0,.088,.085,.134,1.055,0,0,0,14);
  cyl(sea,0,-.111,0,.086,.086,.019,1.057,0,0,0,14);
  cyl(mint,0,-.12,0,.086,.085,.01,1.057,0,0,0,14);
  box(pool,s*.085,-.062,0,.008,.093,.027,.004);
}
function pantorrilla({ball,cyl},s){
  if(s<0){
    cyl(sea,0,-.148,0,.049,.049,.014);
    cyl(poppy,0,-.163,0,.048,.048,.012);
    for(let i=0;i<5;i++){
      const a=i*.57;
      ball(i%2?foam:gold,-.048*sin(a),-.153,.048*cos(a),.008);
    }
  }
}
const pieAlto=.082;
function descalza({ball},s){
  ball(skin,0,-.029,-.006,.052,.053,.057,0,0,0,12);
  ball(skin,0,-.047,.041,.06,.035,.088,.014,0,0,14);
  ball(skin,-.004*s,-.034,.044,.055,.034,.079,.24);
  for(let i=0;i<4;i++){
    const r=.021-.0018*i;
    ball(skin,(i-1.5)*.026*s,-.055,.112-.004*i,r,r*.984,.027-.001*i);
  }
}

function gafas({ball,box,cyl,wire,profile}){
  // Cinta elástica y dos juntas de silicona con cristales azulados.
  profile(blue,0,.137,-.033,[[.279,-.013],[.298,-.017],[.301,-.015],[.301,.015],[.298,.018],[.282,.014]],.928,36,-.087);
  profile(gold,0,.137,-.033,[[.303,-.007],[.303,.007]],.928,36,-.087);
  for(const s of [-1,1]){
    const a=.334*s;
    ball(blue,.105*s,.158,.24,.109,.081,.046,-.22,a,0,14);
    ball(poppy,.106*s,.158,.252,.106,.077,.046,-.22,a,0,14);
    ball(foam,.108*s,.157,.266,.087,.063,.041,-.22,a,0,14);
    ball(0x0b465f,.109*s,.155,.275,.081,.058,.038,-.22,a,0,14);
    ball(0x0485a5,.109*s,.153,.283,.071,.048,.034,-.22,a,0,14);
    ball(0x49d5df,.11*s,.14,.294,.063,.025,.022,-.19,a,0,12);
    ball(0xb1ffff,.11*s-.018,.17,.313,.033,.009,.005,-.218,a,.396);
    ball(foam,.11*s+.026,.169,.313-.009*s,.009,.009,.006);
    box(gold,.212*s,.151,.181,.044,.068,.041,.01,-.032,.747*s);
    box(blue,.222*s,.152,.193,.026,.037,.037,.005,-.032,.747*s);
  }
  wire(poppy,.013,[[-.033,.159,.265],[0,.168,.261],[.033,.159,.265]],8);
}
// Recogido para el baño, con la misma margarita que en el sombrero.
function recogido({ball}){
  const cocoa=0x291822,shimmer=0x513039;
  ball(poppy,0,.207,-.238,.139,.083,.086)
  ball(cocoa,0,.256,-.286,.157,.13,.142,0,0,0,18)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    ball(i%3?hair:shimmer,.084*sin(a),.265+.074*cos(a),-.3,.073,.069,.118,.3*cos(a),-.32*sin(a),a)
  }
  for(let i=0;i<6;i++)ball(foam,.258+.033*cos(i*pi/3),.279+.033*sin(i*pi/3),-.076,.02,.021,.027);
  ball(gold,.258,.279,-.061,.022);
}

function brazo({add},s,blusa=false){
  const c=blusa?0xfffaeb:ivory,borde=blusa?0xf9dfc3:red
  patron(add,[
    [.002,.057,c],[.037,.051,c],[.059,.037,c],[.072,.018,c],
    [.077,.003,c],[.079,-.01,c],[.079,-.024,c],[blusa?.082:.078,-.034,c],
    [blusa?.085:.078,-.044,c],[blusa?.085:.079,-.054,c],[blusa?.086:.079,-.064,c],
    [blusa?.085:.08,-.075,blusa?c:borde],[blusa?.082:.081,-.085,blusa?c:borde],
    [blusa?.074:.082,-.099,borde],[blusa?.071:.082,-.103,blusa?borde:c],
    [blusa?.07:.081,-.115,blusa?borde:c],[blusa?.067:.077,-.119,blusa?0xe1bca2:0xe9c69e],
    [.048,-.116]
  ],blusa?.0046:.0004)
}
function antebrazo({ball,cyl,box},s){
  if(s<0){
    cyl(sea,0,-.124,0,.045,.045,.031);
    ball(gold,-.039,-.124,.002,.013,.03,.03);
  } else {
    cyl(red,0,-.126,0,.045,.045,.016);
    cyl(gold,0,-.111,0,.047,.047,.011);
  }
}
function mano({ball},s){
  ball(skin,0,-.029,0,.049,.054,.052);
  ball(skin,-s*.033,-.017,.037,.024,.036,.023,-.34);
  for(let i=0;i<3;i++) ball(skin,.002,-.067+Math.abs(i-1)*.006,(i-1)*.026,.033,.023,.02);
}
function sombrilla({add,ball,cyl,wire}){
  const tone=[red,ivory,gold,ivory,teal,ivory,red,ivory,gold,ivory,teal,ivory];
  // Cada gajo baja ligeramente entre varillas.
  const punto=(a,u,v,q=0)=>{
    const angle=(a+u)*pi/6, r=v*(.912+.036*sin(pi*u));
    return [sin(angle)*r,q-.38*v*v-.039*v**7*sin(pi*u),cos(angle)*r];
  };
  for(let a=0;a<12;a++){
    let p=[], rim=[];
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      const v=[0,.21,.42,.62,.78,.93,1],p0=punto(a,j/4,v[i]),p1=punto(a,(j+1)/4,v[i]),p2=punto(a,(j+1)/4,v[i+1]),p3=punto(a,j/4,v[i+1]);
      (i===5?rim:p).push(...p0,...p3,...p2,...p0,...p2,...p1);
    }
    for(const [vertices,h] of [[p,tone[a]],[rim,tone[a]===ivory?0xffd787:ivory]]){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      g.computeVertexNormals();
      add(g,h,0,0,0);
    }
    wire(ivory,.007,[0,.25,.5,.75,1].map(v=>punto(a,0,v,-.009)));
    wire(0xae8b5c,.006,[[0,-.342,0],punto(a,0,.62,-.017)]);
    ball(gold,...punto(a,0,1),.019);
  }
  cyl(red,0,-.343,0,.042,.034,.064);
  cyl(ivory,0,-.01,0,.044,.061,.071);
  ball(red,0,.035,0,.04);
}
// Accesorios de Anahí, coordenadas locales de agarre.
function camara({box,cyl,ball,wire}){
  // Compacta de 2005, óptica telescópica y pantalla con una pequeña postal.
  const aluminio=0xdde1d6,plata=0xa9b8bf,gris=0x455665,cristal=0x124965;
  box(aluminio,0,0,0,.219,.126,.071,.016);
  box(plata,0,-.004,0,.216,.104,.074,.011);
  box(0xe4ebe3,0,.049,0,.213,.023,.074,.009);
  box(teal,-.077,-.009,.037,.039,.096,.018,.009);
  box(ink,0,-.004,-.039,.139,.087,.009,.004);
  box(0x5caecd,0,-.004,-.044,.127,.074,.004);
  box(0x2488a7,0,-.026,-.046,.128,.029,.002);
  ball(0xffdc50,-.031,.014,-.047,.012,.012,.002);
  box(ivory,.021,-.006,-.047,.013,.043,.003);
  box(red,.021,.014,-.049,.029,.006,.003);
  box(gold,.021,.02,-.048,.023,.007,.003);
  const anillo=(color,x,z,a,b,h)=>cyl(color,x,-.007,z,a,b,h,1,pi/2,0,0,24);
  anillo(gris,.018,.045,.053,.054,.021);
  anillo(aluminio,.018,.058,.049,.05,.009);
  anillo(ink,.018,.068,.045,.046,.014);
  anillo(plata,.018,.076,.042,.043,.008);
  anillo(0x192939,.018,.081,.037,.038,.007);
  anillo(cristal,.018,.086,.029,.031,.006);
  ball(0x74cde5,.01,.004,.09,.013,.009,.002,0,0,.47);
  ball(0xd9fcfd,.028,-.021,.09,.005,.005,.002);
  box(gris,-.045,.037,.039,.056,.029,.009,.003);
  box(ivory,-.045,.037,.045,.049,.021,.005,.002);
  for(let i=-1;i<2;i++)box(0xffdb9f,-.045+.011*i,.037,.048,.002,.016,.001);
  box(ink,.072,.036,.038,.028,.022,.005,.003);
  ball(0x82bbcb,.071,.038,.041,.009,.008,.003);
  ball(red,.074,.005,.038,.005,.005,.003);
  cyl(gris,-.079,.062,0,.019,.019,.009);
  cyl(red,-.079,.07,0,.016,.016,.008);
  wire(sea,.0035,[[.097,-.04,.018],[.126,-.099,.037],[.113,-.153,.024],[.092,-.141,.001],[.09,-.061,-.013]]);
}
function granizado({ball,wire,cyl}){
 cyl(0xffdf58,0,-.004,0,.065,.044,.148,1,0,0,0,16)
 cyl(0x108987,0,-.021,0,.059,.054,.047,1,0,0,0,16)
 cyl(ivory,0,.069,0,.069,.069,.012,1,0,0,0,16)
 ball(0xfff493,0,.071,0,.063,.029,.063)
 ball(0xffed75,.001,-.017,.058,.022,.012,.002,0,0,.42)
 for(let j=0;j<12;j++)ball(0xfff8b4,.047*sin(j*2.39),.082+.007*cos(j*2.46),.047*cos(j*2.39),.009,.008,.009)
 wire(red,.006,[[.024,.071,.009],[.027,.119,.009],[.03,.132,-.003],[.044,.144,-.088]],8)
}
export function consumiciones(parent){
 return [[granizado,'limon'],[bebida,'zumo'],[helado,'polo']].map(([modelo,nombre])=>{
  const pieza=build(parent,modelo,nombre)
  pieza.visible=false;pieza.name='Bar · '+nombre
  return pieza
 })
}
function bebida({box,ball,wire,cyl}){
  // Zumo de naranja, con una pajita plegada hasta el punto de contacto.
  box(0xff9129,0,0,0,.096,.139,.077,.007);
  box(teal,0,-.05,0,.097,.033,.078,.004);
  box(ivory,0,-.034,0,.097,.007,.078,.001);
  box(ivory,0,.061,0,.097,.018,.078,.004);
  box(0xffc554,0,.071,-.008,.088,.009,.012,.003);
  ball(ivory,0,.003,.038,.032,.032,.003);
  ball(0xffc438,0,.003,.04,.027,.027,.003);
  for(let j=0;j<3;j++)box(ivory,0,.003,.043,.002,.047,.001,0,0,0,j*pi/3);
  ball(0x36894e,.013,.035,.041,.015,.007,.003,0,0,.46);
  cyl(gold,.027,.07,.009,.011,.011,.006);
  wire(ivory,.006,[[.027,.069,.009],[.027,.119,.009],[.03,.132,-.003],[.044,.144,-.088]],8);
  for(let j=0;j<2;j++)cyl(red,.027,.087+j*.018,.009,.0063,.0063,.007,1,0,0,0,8);
}
function helado({box,ball}){
  box(0xe7ae6a,0,.001,0,.025,.121,.011,.005);
  box(0xf48d19,0,.111,0,.083,.125,.055,.025);
  box(0xffb93c,0,.083,0,.084,.066,.056,.016);
  box(0xfe7232,0,.14,0,.084,.069,.056,.022);
  for(const s of [-1,1]){
    box(0xff9632,s*.018,.131,.026,.015,.056,.009,.005);
    box(0xffcf57,s*.018,.082,.026,.015,.046,.009,.005);
  }
  ball(0xffe6a1,-.027,.156,.024,.004,.008,.003,0,0,-.51);
  ball(0xffe6a1,-.028,.138,.027,.003);
}
function paella({cyl,ball,profile}){
  profile(ivory,0,0,0,[[0,-.024],[.092,-.024],[.129,.003],[.143,.009],[.143,.016],[.132,.016],[.104,.004],[0,.004]],1,28);
  profile(sea,0,0,0,[[.127,.001],[.1435,.008],[.1435,.012]],1,28);
  cyl(0xe8a224,0,.012,0,.111,.106,.017,1,0,0,0,20);
  for(let i=0;i<36;i++){
    const a=2.4*i,r=.0172*i**.5;
    ball(i%3?0xffce3f:0xf9b12c,r*cos(a),.02,r*sin(a),.013,.008,.006,0,a,0,6);
  }
  for(let i=0;i<13;i++){
    const a=2.4*i,r=.025*i**.5;
    ball([red,0x55954c,0x9e5730,0xffdd85][i%4],r*cos(a),.028,r*sin(a),.015,.009,.009,0,a,0,8);
  }
}
function cuchara({ball,box,cyl}){
  const plata=0xb3c2c2;
  cyl(plata,.056,0,0,.006,.008,.163,1,0,0,-pi/2);
  box(sea,.028,0,0,.117,.016,.019,.008);
  ball(gold,.071,0,.01,.005,.005,.003);
  ball(plata,.154,.002,0,.034,.008,.021);
  ball(0x7d939a,.154,.009,0,.029,.003,.018);
}
function bocado({ball}){
  ball(0xffb926,0,0,0,.027,.013,.018);
  ball(0xffcf61,.009,.009,.004,.018,.009,.01);
  ball(red,-.01,.012,.008,.01,.006,.007);
  ball(0x589345,-.006,.009,-.009,.009,.007,.006);
}
// Posición de la muñeca en el sistema de cada objeto. El pulgar se
// opone a los demás dedos; las posturas comparten la malla de la mano.
const apoyos={
  foto:[.141,-.032,-.052], vaso:[.069,-.028,-.058], palo:[.033,-.027,-.03],
  plato:[.131,-.046,-.034], cuchara:[.021,-.034,-.04]
};
function agarre({ball},tipo,s){
  const a=apoyos[tipo];
  const dedo=(x,y,z,rx,ry,rz,giro=0,alfa=0)=>ball(skin,(x-a[0])*s,y-a[1],z-a[2],rx,ry,rz,alfa,0,giro*s);
  if(tipo==='foto'){
    dedo(.126,-.006,-.008,.035,.046,.043);
    dedo(.102,.007,-.044,.031,.019,.016,-.68);
    for(let i=0;i<3;i++){
      if(s<0&&i===2){
        dedo(.117,.038,.011,.026,.037,.02,.57);
        dedo(.088,.073,0,.031,.013,.018,-.22);
      }else{
        dedo(.122,-.031+i*.025,.026,.021,.016,.026);
        dedo(.101,-.032+i*.025,.04,.031,.014,.014,-.16);
      }
    }
  }else if(tipo==='vaso'){
    dedo(.059,0,-.012,.036,.047,.049);
    dedo(.033,.02,-.042,.035,.021,.017,-.61);
    for(let i=0;i<3;i++){
      dedo(.057,-.023+i*.023,.025,.019,.015,.022);
      dedo(.04,-.024+i*.023,.039,.027,.013,.014,-.12);
    }
  }else if(tipo==='plato'){
    dedo(.117,-.033,-.006,.046,.033,.047);
    dedo(.149,-.009,.001,.02,.033,.021,-.153);
    dedo(.131,.021,.002,.031,.014,.018,-.362);
    for(let i=0;i<3;i++)dedo(.081,-.034,(i-1)*.025,.036,.016,.018,.007);
  }else{
    dedo(.023,-.004,-.013,.04,.048,.032);
    for(let i=0;i<3;i++)dedo(.002,-.027+i*.023,.012,.035,.016,.022,-.16);
    dedo(-.012,.022,.001,.022,.019,.024,-.31);
  }
}
const lerp=(a,b,f)=>a+(b-a)*f;
const clamp=t=>max(0,min(1,t));
const suave=t=>t*t*(3-2*t);
export function crearPersonaje() {
  const root=new T.Group();
  root.name="Anahí";
  const balanceo=joint(root),bicicleta=crearBici();
  balanceo.add(bicicleta);bicicleta.visible=false;
  const hip=joint(balanceo,0,.528,0), upper=joint(hip), head=joint(upper,0,.706,0);
  // Las dos equipaciones están completas antes de cambiar. Se mantienen los
  // mismos nodos, huesos y capas de sombra al intercambiar las geometrías.
  const wardrobe=[],tejido=acabados(mat,rebote);
  let blusaPuesta=false;
  function pieza(joint,normal,agua,key,s=1,y=0){
    const mesh=build(joint,tools=>normal===cuerpo?cuerpo(tools):normal(tools,s),key);
    mesh.position.y=y;
    const verano=build(null,tools=>agua(tools,s),'playa'+key);
    const blusa=normal===brazo||normal===cuerpo?build(null,tools=>normal===brazo?brazo(tools,s,true):cuerpo(tools,true),'algodon'+key):null;
    const material=normal===bota?tejido.goma:tejido.algodón;
    mesh.material=material;
    wardrobe.push({mesh,paseo:mesh.geometry,verano,y,blusa,material});
  }
  pieza(upper,cuerpo,traje,'jersey');
  const rostro=build(head,caraAnahi,'cara');
  // Subir las mejillas en la propia piel. El color y la luz se funden
  // con la cara también en escorzo, sin superponer otro óvalo.
  const mejillas={value:0};
  rostro.material=mat.clone();
  rostro.material.onBeforeCompile=s=>{
    rebote(s);
    s.uniforms.sonrojo=mejillas;
    s.vertexShader='uniform float sonrojo;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 u=(vec2(abs(position.x),position.y)-vec2(.145,-.073))/vec2(.079,.042);
      float gesto=(1.-smoothstep(.0,1.,dot(u,u)))*smoothstep(.125,.176,position.z)*sonrojo;
      transformed.y+=.007*gesto;
      transformed.z+=.0025*gesto;
      vColor.rgb=mix(vColor.rgb,vec3(.96,.105,.068),.29*gesto);
    `);
  };
  const pelo=build(head,melena,'melena');
  pelo.name='Melena de Anahí';
  let pajaPuesta=false;
  const hat=joint(head,0,.18,-.012),pack=joint(upper,0,.32,-.14);
  const copa=build(hat,paja,'gorra');
  copa.material=tejido.paja;copa.position.set(0,-.18,.012);
  const lona=build(pack,equipaje,'mochila');
  lona.material=tejido.lona;lona.position.set(0,-.32,.14);
  pack.name='Mochila';
  const toalla=joint(pack,0,-.277,-.092);
  toalla.name='Toalla';
  const turquesa=build(toalla,rollo,'toalla');
  turquesa.material=tejido.algodón;turquesa.position.set(0,-.043,.232);
  const tirantes=build(upper,correas,'tirantes');
  tirantes.name='Tirantes';tirantes.material=tejido.lona;
  const cantimplora=joint(pack,.196,-.146,-.079);
  cantimplora.name='Cantimplora';
  build(cantimplora,({cyl,wire})=>{
    cyl(0x89e2df,0,.024,0,.044,.037,.115,1,0,0,0,20);
    cyl(0x218b95,0,.065,0,.046,.046,.006,1,0,0,0,20);
    cyl(ivory,0,.092,0,.026,.045,.027,1,0,0,0,20);
    cyl(sea,0,.114,0,.03,.03,.023,1,0,0,0,16);
    wire(0xf9aa33,.005,[[.022,.114,0],[.045,.112,0],[.051,.095,0],[.041,.079,0]]);
  },'cantimplora');
  const carga=crearCarga(pack,cantimplora,toalla,tirantes);
  // Puntos de atado del carrete. Van sujetos al equipaje o al tirante
  // de la equipación de baño, incluso al inclinarse sobre el manillar.
  joint(pack,.112,-.046,-.183).name='Hebilla de la cometa';
  joint(upper,.127,.326,-.089).name='Tirante de la cometa';
  const goggles=build(head,gafas,'gafas'),rodete=build(head,recogido,'recogido');
  const flor=joint(hat,.278,.065,.114);
  build(flor,margarita,'margarita').position.set(-.278,-.245,-.102);
  const gota=build(goggles,({ball})=>{
    ball(0x74e1f7,0,0,0,.009,.014,.006);ball(0xeaffff,-.003,.005,.004,.004);
  },'gota de las gafas');
  gota.visible=false;
  const brillo=mat.clone(),hilos=rostro.material,cristales=mat.clone();
  for(const m of [brillo,cristales])m.onBeforeCompile=rebote;
  goggles.material=rodete.material=cristales;
  pelo.material=mat.clone();pelo.material.side=T.DoubleSide;pelo.material.roughness=.74;pelo.material.onBeforeCompile=rebote;
  let empapada=0,seca=10,antesAgua=false,limpia=false;
  function secar(t,dt,state){
    empapada=clamp(state.humedad??(state.swim?1:empapada-dt/18));
    if(antesAgua&&!state.swim)seca=0;
    antesAgua=!!state.swim;
    if(!state.swim&&state.grounded!==false&&!state.activa)seca+=dt;
    hilos.color.setRGB(1-.081*empapada,1-.092*empapada,1-.067*empapada);
    cristales.color.setRGB(1-.163*empapada,1-.146*empapada,1-.104*empapada);
    brillo.roughness=.88-.47*empapada;cristales.roughness=.56-.3*empapada;

    const fase=(t*.63)%1;
    if(state.swim||state.activa?.type==='shower')limpia=false
    if(state.nado.limpiar>.5&&state.nado.pasada>.43)limpia=true
    gota.visible=trajePuesto&&empapada>.19&&!state.swim&&fase<.83&&!limpia;
    if(gota.visible){
      gota.position.set(-.101+.011*sin(4*fase),.197-.179*fase*fase,.319-.016*fase*fase);
      gota.scale.setScalar(empapada*min(1,fase*11,(.83-fase)*9));
    }
  }
  goggles.visible=rodete.visible=false;
  let trajePuesto=false;
  function sombrero(activo){
    pajaPuesta=!!activo;
    hat.visible=pajaPuesta&&!trajePuesto;
  }
  sombrero(false);
  function camiseta(blanca){
    blusaPuesta=!!blanca;
    if(!trajePuesto)for(const {mesh,paseo,blusa} of wardrobe)if(blusa)mesh.geometry=blusaPuesta?blusa:paseo;
  }
  function vestir(nadar){
    if(nadar===trajePuesto)return;
    for(const {mesh,paseo,verano,y,blusa,material} of wardrobe){
      mesh.geometry=nadar?verano:blusaPuesta&&blusa?blusa:paseo;mesh.material=nadar?brillo:material;
      mesh.position.y=nadar?0:y;
    }
    hat.visible=pajaPuesta&&!nadar;pelo.visible=!nadar;goggles.visible=rodete.visible=nadar;trajePuesto=nadar;
  }
  head.name='cabeza';
  const face=crearExpresion(head,true);
  const limbs=[-1,1].map(s=>{
    const thigh=joint(hip,s*.092,0,0),knee=joint(thigh,0,-.218,0),ankle=joint(knee,0,-.188,0),
          arm=joint(upper,s*.179,.336,0),fore=joint(arm,0,-.192,0),wrist=joint(fore,0,-.145,0),
          locks=joint(head,.239*s,.013,.121);
    pieza(thigh,pierna,musloAgua,'pierna'+s,s);
    pieza(knee,media,pantorrilla,'media'+s,s);
    pieza(arm,brazo,mangaAgua,'brazo'+s,s);
    pieza(ankle,bota,descalza,'calzado'+s,s,.188);
    build(fore,tools=>antebrazo(tools,s),'antebrazo'+s);
    build(wrist,tools=>mano(tools,s),'mano'+s);
    build(locks,tools=>sien(tools,s),'mechon'+s);
    return {s,thigh,knee,ankle,arm,fore,wrist,locks,paso:{},pin:null,anchor:{x:0,z:0,a:0},lastFoot:{x:0,z:0,lift:0},sole:new T.Vector3()};
  });
  const plegar=pliegues(wardrobe,limbs);
  const pielArticulada=crearArticulaciones(hip,upper,limbs,mat,skin);
  const airePelo=movimientoPelo(pelo,head,pack,cantimplora,limbs);
  // La mano se abre gradualmente al saludar. Se conserva la topología
  // de los dedos al separar la palma y volver al puño de marcha.
  const manoAbierta=build(null,({ball})=>{
    ball(skin,0,-.028,0,.029,.055,.05);
    ball(skin,.003,-.04,.045,.02,.038,.019,-.814);
    for(let i=0;i<3;i++){
      const distancia=(i-1)*.031;
      ball(skin,0,-.078+.006*Math.abs(i-1),distancia,.017,.038-.006*Math.abs(i-1),.015,-.18*(i-1));
    }
  },'saludo');
  const dedos=limbs[0].wrist.children[0],cerrada=dedos.geometry,abierta=cerrada.clone();
  const atributosMano=[['position',abierta.attributes.position],['normal',abierta.attributes.normal]];
  let anteriorMano=-1;
  function abrirMano(f){
    if(f<.004){if(dedos.geometry===abierta)dedos.geometry=cerrada;return}
    if(dedos.geometry!==cerrada&&dedos.geometry!==abierta)return;
    dedos.geometry=abierta;
    if(Math.abs(anteriorMano-f)<.003)return;
    anteriorMano=f;
    for(const [k,atrib] of atributosMano){
      const a=cerrada.attributes[k].array,b=manoAbierta.attributes[k].array,z=atrib.array;
      for(let j=0;j<a.length;j++)z[j]=a[j]+(b[j]-a[j])*f;
      atrib.needsUpdate=true;
    }
  }
  const hand=limbs[0].fore;
  const camera=build(upper,camara,'foto');
  const chispa=build(camera,({ball,box})=>{
    ball(0xffffef,0,0,0,.033,.019,.011);
    for(let i=0;i<2;i++)box(0xffffff,0,0,.006,.094,.006,.004,0,0,0,pi*i/2+.24);
  },'destelloFoto');
  chispa.position.set(-.045,.037,.053);
  const drinks={drink:build(upper,bebida,'zumo'),ice:build(upper,helado,'polo')};
  const limon=build(upper,granizado,'limon')
  limon.visible=false;limon.name='Granizado de limón'
  const porciones=[0,1,2].map(i=>build(upper,g=>porcion(i,g),'pizza'+i))
  for(const [i,pieza] of porciones.entries()){pieza.visible=false;pieza.name='Porción de pizza '+i}
  const platoArroz=build(upper,paella,'paella'),tortilla=build(upper,({profile,cyl,box,ball})=>{
    profile(ivory,0,0,0,[[0,-.024],[.092,-.024],[.129,.003],[.143,.009],[.143,.016],[.132,.016],[.104,.004],[0,.004]],1,28)
    box(0xe59a33,0,.035,0,.142,.063,.133,.013,0,.17)
    for(let i=0;i<5;i++)ball(i%2?0xa4b942:0xcf4029,.092*cos(i),.024,.091*sin(i),.023)
   },'tortilla')
  platoArroz.visible=tortilla.visible=false
  const pago=build(limbs[1].wrist,moneda,'moneda')
  pago.name='Moneda del self-service';pago.position.set(-.01,-.003,.094);pago.visible=false
  camera.name='Cámara de Anahí'
  for(const [id,m] of Object.entries(drinks))m.name='Bebida · '+id
  let plate=platoArroz
  const spoon=build(upper,cuchara,'cuchara');
  spoon.name='Cuchara de Anahí'
  const arroz=build(spoon,bocado,'bocado');
  arroz.position.set(.154,.019,0);
  let bottle=drinks.drink,relojObjeto=0;
  for(const item of Object.values(drinks))item.visible=false;
  for(const limb of limbs){
    const palma=limb.wrist.children[0];
    limb.palma=palma;
    limb.punos={libre:palma.geometry};
    for(const tipo of (limb.s<0?['foto','vaso','palo','cuchara','plato']:['foto','plato'])){
      limb.punos[tipo]=build(null,tools=>agarre(tools,tipo,limb.s),'agarre'+tipo+limb.s);
    }
    for(const tipo of ['borde','indice','pinza','barra','agua','poste','cuenco','aro']){
      limb.punos[tipo]=build(null,tools=>gesto(tools,tipo,limb.s),'gesto'+tipo+limb.s)
    }
    limb.fuerza=0;
  }
  const conReloj=limbs[0],pulsera=limbs[1]
  const lector=build(conReloj.wrist,casete,'lectorAnahi')
  lector.name='Grabadora de Anahí';lector.position.set(.008,.045,.054);lector.visible=false
  const tecla=build(lector,({box,ball})=>{
    box(0xe93931,0,0,0,.026,.015,.029,.004)
    ball(0xffcd83,0,.0073,0,.006,.001,.006)
  },'teclaAnahi')
  tecla.name='Tecla de la grabadora'
  const pulgar=build(conReloj.wrist,pulgarCinta,'pulgarCinta')
  pulgar.visible=false
  conReloj.punos.cinta=build(null,manoCinta,'manoCinta')
  let escuchar=0
  function moverGrabadora(dt,state){
    const amiga=state.amiga
    const ocupada=state.activa&&state.activa.type!=='bell'&&!amiga?.cinta||state.cameraTime>=0||state.swim||state.greeting>=0
    escuchar=amiga?.cinta||(ocupada?0:clamp(escuchar+(state.grabadora?dt/.314:-dt/.254)))
    lector.visible=pulgar.visible=escuchar>.04
    if(!lector.visible)return
    const f=ease(escuchar),presion=amiga?.boton||state.botonCinta||0
    tocar(conReloj,f,amiga?.cinta?-.148:-.229,state.bike?.969:amiga?.cinta?.943:.894,amiga?.cinta?.301:.263,-.246,.244)
    const k=ease((escuchar-.05)/.49)
    lector.scale.setScalar(k);pulgar.scale.setScalar(k)
    if(escuchar>.15)conReloj.palma.geometry=conReloj.punos.cinta
    tecla.position.set(.03,.04-.009*presion,-.055)
    pulgar.position.set(.006,.029-.015*presion,.009)
    pulgar.rotation.x=-.235*(1-presion)
  }
  // Todos los cálculos se hacen en el espacio del torso, antes de
  // actualizar las matrices de la escena. No se asignan vectores por fotograma.
  const puntoLabio=new T.Vector3(),extremo=new T.Vector3(),puntoMano=new T.Vector3();
  const ejeX=new T.Vector3(),ejeY=new T.Vector3(),ejeZ=new T.Vector3();
  const ejeBrazo=new T.Vector3(),codoFuera=new T.Vector3(),articulacion=new T.Vector3();
  const giroBrazo=new T.Quaternion(),giroAntebrazo=new T.Quaternion(),localMano=new T.Quaternion();
  const matrizBrazo=new T.Matrix4();
  function orientarTramo(q,desde,hasta){
    ejeY.subVectors(desde,hasta).normalize();
    ejeX.set(1,0,0);
    ejeZ.crossVectors(ejeX,ejeY).normalize();
    ejeX.crossVectors(ejeY,ejeZ);
    q.setFromRotationMatrix(matrizBrazo.makeBasis(ejeX,ejeY,ejeZ));
  }
  function sostener(limb){
    const {arm,fore,wrist,fuerza,palma,punos,objeto,tipoMano,s}=limb;
    palma.geometry=punos[fuerza>.54?tipoMano:'libre'];
    if(fuerza<.001)return;
    const a=apoyos[tipoMano];
    let x=s*a[0];
    // El borde del plato se desplaza al desplegar el objeto. Mantener el
    // apoyo en la palma durante toda la transición de entrada y salida.
    if(tipoMano==='foto')x*=.361+.639*objeto.scale.x;
    else if(tipoMano==='plato')x*=objeto.scale.x;
    else if(tipoMano==='vaso')x*=.54+.46*objeto.scale.x;
    puntoMano.set(x,a[1],a[2]).applyQuaternion(objeto.quaternion).add(objeto.position);
    // Si la cabeza está muy girada, pivotar la cuchara o la bebida
    // alrededor de la punta, conservando el contacto sin alargar los brazos.
    const limite=.33696;
    if(s<0&&tipoMano!=='foto'&&tipoMano!=='plato'&&puntoMano.distanceToSquared(arm.position)>limite*limite){
      ejeX.addVectors(objeto.position,extremo);
      ejeY.subVectors(puntoMano,ejeX);
      ejeZ.subVectors(arm.position,ejeX);
      const radio=ejeY.length(),distancia=ejeZ.length();
      const objetivo=signed((radio*radio+distancia*distancia-limite*limite)/(2*radio*distancia));
      const giro=Math.acos(signed(ejeY.dot(ejeZ)/(radio*distancia)))-Math.acos(objetivo);
      ejeBrazo.crossVectors(ejeY,ejeZ).normalize();
      localMano.setFromAxisAngle(ejeBrazo,max(0,giro));
      objeto.quaternion.premultiply(localMano);
      objeto.position.sub(ejeX).applyQuaternion(localMano).add(ejeX);
      puntoMano.copy(ejeY).applyQuaternion(localMano).add(ejeX);
      const exceso=puntoMano.distanceTo(arm.position)-limite;
      if(exceso>0){
        ejeBrazo.subVectors(arm.position,puntoMano).setLength(exceso);
        puntoMano.add(ejeBrazo);objeto.position.add(ejeBrazo);
      }
    }
    // Intersección de las esferas centradas en el hombro y la muñeca.
    // La perpendicular conserva el codo hacia fuera al levantar la mano.
    ejeBrazo.subVectors(puntoMano,arm.position);
    const d=max(.049,min(limite,ejeBrazo.length()));
    ejeBrazo.normalize();
    const u=(.192**2-.145**2+d*d)/(2*d),v=Math.sqrt(max(0,.192**2-u*u));
    codoFuera.set(s*.594,-.96,-.16);
    codoFuera.addScaledVector(ejeBrazo,-ejeBrazo.dot(codoFuera)).normalize();
    articulacion.copy(arm.position).addScaledVector(ejeBrazo,u).addScaledVector(codoFuera,v);
    orientarTramo(giroBrazo,arm.position,articulacion);
    orientarTramo(giroAntebrazo,articulacion,puntoMano);
    arm.quaternion.slerp(giroBrazo,fuerza);
    localMano.copy(giroBrazo).invert().multiply(giroAntebrazo);
    fore.quaternion.slerp(localMano,fuerza);
    localMano.copy(giroAntebrazo).invert().multiply(objeto.quaternion);
    wrist.quaternion.slerp(localMano,fuerza);
  }
  function coger(limb,objeto,tipo,fuerza){
    limb.fuerza=fuerza;
    limb.tipoMano=tipo;
    limb.objeto=objeto;
  }
  function llevarObjeto(t,clock,action,cameraTime,picture,meal,sip,servicio){
    const der=limbs[0],izq=limbs[1];
    der.fuerza=izq.fuerza=0;
    camera.visible=plate.visible=spoon.visible=bottle.visible=false;
    const peso=max(picture,meal,sip);
    if(peso<.02)return;
    const foto=picture===peso,comida=!foto&&meal===peso;
    if(foto&&(action==='photo'||cameraTime>=0))relojObjeto=cameraTime>=0?cameraTime:clock;
    else if(comida?action==='meal':!!drinks[action])relojObjeto=clock;
    const r=comida&&servicio?.saliendo?servicio.tComida:relojObjeto,duracion=foto?.86:2.24;
    const fuerza=ease((peso-.027)/.57)*ease((duracion-r)/.128);
    const escala=ease((peso-.604)/.306)*ease((duracion-(foto?.045:.131)-r)/.07);
    const visible=escala>.022;
    if(foto){
      const subir=camaraLista(r);
      camera.visible=visible;
      camera.scale.setScalar(escala);
      camera.position.set(0,.229+.337*subir,.243+.051*subir+.012*sin(pi*subir));
      const clic=pulso(r,tiempos.disparo-.009,tiempos.disparo,.459,.535);
      camera.rotation.set(.144*(1-subir)-.013*clic,.012*sin(t*4),-.021*sin(r*9)+.033*clic);
      chispa.visible=clic>.006;
      chispa.scale.setScalar(clic);
      coger(der,camera,'foto',fuerza);coger(izq,camera,'foto',fuerza);
      return;
    }
    puntoLabio.set(0,-.106,.238).applyQuaternion(head.quaternion).add(head.position);
    if(comida&&servicio){
      // La cuchara recorre el mantel, el centro del plato y la boca.
      const k=ease((r-.071)/.194)*ease((2.12-r)/.256)
      const recoger=pulso(r,.264,.591,1.61,1.988)
      const subir=pulso(r,.63,1.078,1.236,1.64)
      const q=servicio.soporte
      const x=lerp(-.092,.029,recoger),y=lerp(.066,.123,recoger)+.051*sin(pi*recoger),z=lerp(-.168,-.075,recoger)
      const dx=q.x-root.position.x,dz=q.z-root.position.z,a=root.rotation.y
      invHip.copy(hip.quaternion).invert();invUpper.copy(upper.quaternion).invert()
      ayuda.set(dx*cos(a)-dz*sin(a)+x,q.y-root.position.y+y,dx*sin(a)+dz*cos(a)+z)
       .sub(hip.position).applyQuaternion(invHip).sub(upper.position).applyQuaternion(invUpper)
      spoon.visible=r>.065&&r<2.1
      spoon.scale.setScalar(1)
      spoon.rotation.set(.019,.48*recoger-.22*subir,.19*subir-.12*recoger*(1-subir))
      extremo.set(.154,.014,0).applyQuaternion(spoon.quaternion)
      spoon.position.copy(ayuda).lerp(puntoLabio,subir).sub(extremo)
      spoon.position.y+=.042*sin(pi*subir)
      const porcion=pulso(r,.486,.62,1.127,1.27)
      arroz.visible=porcion>.02;arroz.scale.setScalar(porcion)
      coger(der,spoon,'cuchara',k)
      return
    }
    if(comida){
      // La mano de la pulsera lleva el plato y la del reloj recoge el arroz.
      const servir=ease((r-.12)/.238)*ease((2.182-r)/.374);
      const entrar=ease((r-.238)/.206),recoger=ease((r-.363)/.29);
      const levantar=ease((r-.612)/.499)*ease((1.897-r)/.529);
      plate.visible=spoon.visible=visible;
      plate.scale.setScalar(escala);spoon.scale.setScalar(escala);
      plate.position.set(.026+.009*levantar+.131*(1-escala),.193+.066*servir+.013*levantar,.288+.004*sin(5*t));
      plate.rotation.set(.046-.022*levantar,.036*sin(2*t),-.036+.026*recoger);
      coger(izq,plate,'plato',fuerza);
      spoon.rotation.set(.021,.016+.244*levantar,.267*levantar-.29*entrar*(1-recoger));
      extremo.set(.154,.014,0).applyQuaternion(spoon.quaternion);
      spoon.position.set(
        lerp(-.066+.038*recoger,puntoLabio.x-.012,levantar),
        lerp(plate.position.y+.105-.068*entrar+.036*recoger,puntoLabio.y-.003,levantar)+.033*sin(pi*levantar),
        lerp(.271,puntoLabio.z+.021,levantar)+.017*sin(pi*levantar)
      ).sub(extremo);
      const queda=ease((r-.426)/.181)*ease((1.304-r)/.167);
      arroz.visible=queda>.016;arroz.scale.setScalar(queda);
      coger(der,spoon,'cuchara',fuerza);
      return;
    }
    const pizza=porciones.includes(bottle),polo=bottle===drinks.ice||pizza;
    const beber=ease((r-.243)/.548)*ease((1.963-r)/.493);
    const probar=ease((r-.251)/.431)*ease((1.141-r)/.331)+ease((r-1.153)/.329)*ease((2.033-r)/.412);
    // Bajar el recipiente aún sujeto antes de soltar los dedos y el codo.
    if(drinks[action])agarreVaso=peso;
    const soltar=drinks[action]?0:retirada;
    const mano=soltar>0?agarreVaso*(1-ease((soltar-.5)/.5)):peso;
    const k=(polo?probar:beber)*(1-ease(soltar/.72)),pausa=sin(t*3.746);
    const tam=ease((mano-.604)/.306)*ease((duracion-.131-r)/.07);
    bottle.visible=tam>.022;
    bottle.scale.setScalar(tam);
    if(pizza){
      bottle.rotation.set(-.37-.74*k,-.045,-.104-.185*k);
      extremo.set(0,.172,0);
    }else if(polo){
      bottle.rotation.set(-.122-.16*k,-.121+.03*pausa,-.152-.323*k);
      extremo.set(0,.173,-.012);
    }else{
      bottle.rotation.set(-.029-.073*k,.042-.065*k,-.092+.048*k);
      extremo.set(.044,.144,-.088);
    }
    extremo.applyQuaternion(bottle.quaternion);
    bottle.position.set(
      lerp(-.19,puntoLabio.x-extremo.x,k),
      lerp(.244+.012*pausa-.096*ease(soltar),puntoLabio.y-extremo.y,k),
      lerp(.232,puntoLabio.z-extremo.z+(polo?.007:0),k)+.043*sin(k*pi)
    );
    coger(der,bottle,polo?'palo':'vaso',ease((mano-.027)/.57)*ease((duracion-r)/.128));
  }

  const pole=joint(upper);
  build(pole,({cyl,ball})=>{
    cyl(ivory,0,.59,0,.015,.018,1.31);
    cyl(sea,0,-.021,0,.026,.026,.198);
    ball(gold,0,-.12,0,.027);
  },'palo');
  const canopy=build(pole,sombrilla,'sombrilla');
  const double=mat.clone(); double.side=T.DoubleSide;canopy.material=double;
  canopy.position.y=1.245;
  // La fase representa una zancada completa. Un apoyo queda fijo en el mundo
  // hasta el despegue, también si el centro de la pelvis cambia de rumbo.
  const ease=x=>suave(clamp(x)), signed=x=>max(-1,min(1,x)),tau=2*pi;
  const delta=a=>Math.atan2(sin(a),cos(a));
  const marcha=crearZancada(),pasos=crearTransiciones(limbs);
  const pieMundo=new T.Quaternion(),planoPie=new T.Euler();
  const weights=Object.create(null);
  let phase=.21,gait=0,run=0,landTime=2,impact=0,swimPhase=0,actionClock=0,lastAction='';
  let look=0,lean=0,brake=0,speedBias=0,flutter=0,upWind=0,lag=0,angular=0;
  let nextLook=1.63,glance=0,restTime=0;
  let cabeceo=0,inclinacion=0,asentir=0,marcar=0,giroNudo=0;
  let foreShift=0,feetBlend=0,arranque=0,montaje=0,reajuste=0;
  let torsion=0,contrapeso=0,flex=0,brusca=0;
  const iniBrazo=new T.Quaternion(),iniCodo=new T.Quaternion(),iniMano=new T.Quaternion();
  const ejeMano=new T.Vector3(0,0,1);
  function tocar(f,peso,x,y,z,rx,ry=0,fuera=.63,alza=-.72,frente=-.44,rz=0){
    if(peso<.001)return;
    const {arm,fore,wrist,s}=f;
    iniBrazo.copy(arm.quaternion);iniCodo.copy(fore.quaternion);iniMano.copy(wrist.quaternion);
    invHip.copy(hip.quaternion).invert();invUpper.copy(upper.quaternion).invert();
    giroPuño.setFromAxisAngle(horizontal,rx);
    if(rz)giroPuño.multiply(localMano.setFromAxisAngle(ejeMano,rz));
    localMano.setFromAxisAngle(vertical,ry);giroPuño.premultiply(localMano);
    puntoPuño.set(x,y,z).sub(hip.position).applyQuaternion(invHip).sub(upper.position).applyQuaternion(invUpper);
    giroPuño.premultiply(invHip).premultiply(invUpper);
    encajar(arm,fore,wrist,puntoPuño,giroPuño,.192,.145,s*fuera,alza,frente);
    arm.quaternion.slerp(iniBrazo,1-peso);fore.quaternion.slerp(iniCodo,1-peso);wrist.quaternion.slerp(iniMano,1-peso);
  }
  // Pulsar con el índice, juntar las manos bajo el caño, llevarlas a la boca,
  // sacudirlas y secarse con el antebrazo. Todo en coordenadas de la raíz.
  function manosAlAgua(limb,q,peso){
    const {s}=limb,diestra=s<0,junto=q.cuenco,k=peso*(diestra?q.der:q.izq);
    let x=cañoAqui.x+s*lerp(.006,.043,junto),y=cañoAqui.y-.094,z=cañoAqui.z-.074,rx=-.14;
    if(diestra&&junto<1){
      const rodeo=sin(pi*junto);
      x=lerp(botonAqui.x-.025,x,junto)-.075*rodeo;
      y=lerp(botonAqui.y+.004,y,junto);
      z=lerp(botonAqui.z-.118-.085*(1-q.dedo)+.008*q.hundir,z,junto)-.045*rodeo;
      rx=lerp(.02,rx,junto);
    }
    x=lerp(x,labios.x+s*.0385,q.alto);
    // El borde del cuenco se apoya en el labio y se vuelca con cada sorbo.
    y=lerp(y,labios.y-.083+.012*q.echa,q.alto);
    z=lerp(z,labios.z+.036-.006*q.echa,q.atras);
    rx=lerp(rx,-.80-.30*q.echa-.05*q.sorbo,q.alto);
    const golpe=q.latigo*q.sacude;
    x=lerp(x,s*(.142+.012*golpe),q.sale);
    y=lerp(y,.63+.026*golpe,q.sale);
    z=lerp(z,.318,q.sale);
    rx=lerp(rx,.33+.68*golpe,q.sale);
    tocar(limb,k,x,y,z,rx,-s*lerp(.05*junto+.13*q.alto,.16,q.sale));
    const tipo=diestra&&junto<.42?(q.dedo>.3?'indice':''):q.sale>.5?(q.sacude>.08?'agua':''):'cuenco';
    if(k>.36&&tipo)limb.palma.geometry=limb.punos[tipo];
    if(diestra&&q.seca){
      ayuda.set(.06-.15*q.pasada,-.112,.272).applyQuaternion(head.quaternion).add(head.position)
        .applyQuaternion(upper.quaternion).add(upper.position).applyQuaternion(hip.quaternion).add(hip.position);
      tocar(limb,peso*q.seca,ayuda.x,ayuda.y,ayuda.z,-.2,1.28,.93,-.12,.2);
    }
    if(q.oye){
      // Las palmas descansan sobre los muslos, justo encima de la rodilla.
      ayuda.set(s*.012,-.150,.052).applyQuaternion(limb.thigh.quaternion).add(limb.thigh.position)
        .applyQuaternion(hip.quaternion).add(hip.position);
      tocar(limb,peso*q.oye,ayuda.x,ayuda.y,ayuda.z,.52,-s*.12,.92,-.2,-.3);
    }
  }
  // Lavarse las manos: el recorrido de cada una está en lavado.js.
  function manosAlGrifo(limb,q,peso){
    const k=peso*(limb.s<0?q.der:q.izq),o=manoLavado(q,limb.s,aseo);
    tocar(limb,k,o.x,o.y,o.z,o.rx,o.ry,o.fuera,o.alza,o.frente,o.rz);
    if(k>.42)limb.palma.geometry=limb.punos[o.forma];
  }
  function manosEnLaDucha(limb,q,peso){
    const k=peso*(limb.s<0?q.der:q.izq),o=manoRemojo(q,limb.s,baño);
    tocar(limb,k,o.x,o.y,o.z,o.rx,o.ry,o.fuera,o.alza,o.frente,o.rz);
    if(k>.42)limb.palma.geometry=limb.punos[o.forma];
  }
  function manosAlBarco(limb,q,peso){
    const k=peso*(limb.s<0?q.der:q.izq),o=manoBarco(q,limb.s,cisterna);
    tocar(limb,k,o.x,o.y,o.z,o.rx,o.ry,o.fuera,o.alza,o.frente,o.rz);
    if(k>.42)limb.palma.geometry=limb.punos[o.forma];
  }
  function mirarMundo(x,z){
    const dx=x-root.position.x,dz=z-root.position.z,a=root.rotation.y;
    return atanLateral(dx*cos(a)-dz*sin(a),dx*sin(a)+dz*cos(a));
  }
  const atanLateral=(x,z)=>signed(Math.atan2(x,z));

  // El cambio entre caminar y pedalear se mezcla sobre el esqueleto
  // real. Se toma una única muestra, incluso si se vuelve a pulsar R.
  const uniones=[balanceo,hip,upper,head,pack,hat,...limbs.flatMap(
    l=>[l.thigh,l.knee,l.ankle,l.arm,l.fore,l.wrist,l.locks]
  )].map(n=>({n,p:n.position.clone(),q:n.quaternion.clone()}));
  const natacion=crearNatacion()
  let enSillin=false,transito=0,primera=0,anterior=0;
  let pinturaBici;
  bicicleta.traverse(n=>{
    if(!n.isMesh)return;
    if(!pinturaBici){
      pinturaBici=n.material.clone();
      pinturaBici.alphaHash=true;
    }
    n.material=pinturaBici;
  });
  const pieFirme=new T.Vector3(),orientarPlanta=new T.Quaternion()
  // Beber de la fuente. Se conserva el último trago: si se interrumpe, los
  // brazos sueltan la postura poco a poco desde donde estaban.
  let traga=null
  const cañoAqui=new T.Vector3(),botonAqui=new T.Vector3(),labios=new T.Vector3()
  // Lo mismo con el lavabo: caño, mando, jabón, aro de la pompa y sien.
  const aseo={cano:new T.Vector3(),mando:new T.Vector3(),jabon:new T.Vector3(),aro:new T.Vector3(),sien:new T.Vector3(),borde:.8}
  let friega=null
  // Los pomos, la pastilla y el chorro vistos desde los pies, y cualquier punto
  // de la cabeza en esos mismos ejes.
  const baño={azul:new T.Vector3(),rojo:new T.Vector3(),jabon:new T.Vector3(),chorro:new T.Vector3(),punto:new T.Vector3(),
    cabeza:(x,y,z)=>baño.punto.set(x,y,z).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(upper.quaternion).add(upper.position)
      .applyQuaternion(hip.quaternion).add(hip.position)}
  let remoja=null
  // La tira de papel, el pulsador, la taza, el pecho y la boca, igual.
  const cisterna={tira:new T.Vector3(),mango:new T.Vector3(),agua:new T.Vector3(),pecho:new T.Vector3(),boca:new T.Vector3(),rodilla:.30,cabeza:baño.cabeza}
  let zarpa=null
  function guardarPostura(monta,state){
    transito=state.enlace<.11&&!state.swim&&state.grounded?(monta?.32:.741):0;
    primera=transito;
    anterior=bicicleta.visible?pinturaBici.opacity:0;
    if(transito&&!monta)pieFirme.copy(limbs[+(state.pieBici>0)].sole)
    if(transito)for(const {n,p,q} of uniones){p.copy(n.position);q.copy(n.quaternion)}
    enSillin=monta;
    bicicleta.visible=!monta;
  }
  function mezclarPostura(dt,state,talon){
    if(transito){
      // Si arranca o salta antes de terminar el gesto, responde ya.
      const rapidez=1+min(.88,state.speed*.32)+(state.grounded?0:3);
      transito=max(0,transito-dt*rapidez);
      if(!state.grounded||state.swim||state.portrait||state.activa||state.cameraTime>=0)transito=0;
    }
    if(!transito){
      bicicleta.visible=enSillin;pinturaBici.opacity=1;
      bicicleta.position.x=0;bicicleta.rotation.z=0;
      return;
    }
    const u=1-transito/primera,lado=state.pieBici||1
    const mezcla=enSillin?ease(u):ease((u-.126)/.874),k=sin(pi*mezcla)
    const mirar=enSillin?0:pulso(u,0,.225,.327,.79)
    const cruzar=enSillin?0:pulso(u,.224,.461,.519,.821)
    for(const {n,p,q} of uniones){
      n.position.lerp(p,1-mezcla);
      n.quaternion.slerp(q,1-mezcla);
    }
    // Al pasar la pierna por el cuadro abierto, la otra recibe el peso.
    hip.position.y-=.013*k;
    hip.position.x+=lado*(.025*k+.058*cruzar);
    hip.position.y+=.033*cruzar
    head.rotation.y+=lado*.93*mirar
    head.rotation.z-=lado*.108*mirar
    upper.rotation.y+=lado*.259*mirar
    upper.rotation.x+=.063*k;
    upper.rotation.z-=.066*k*lado;
    pack.rotation.x-=.081*k;
    const mostrar=enSillin?ease(u/.69):1-ease((u-.521)/.416);
    pinturaBici.opacity=lerp(anterior,+enSillin,enSillin?mostrar:1-mostrar);
    bicicleta.visible=pinturaBici.opacity>.002;
    bicicleta.position.x=-lado*.15*(1-mostrar);
    bicicleta.rotation.z=lado*.121*(1-mostrar);
    for(const l of limbs){
      if(l.s!==lado){
        l.thigh.rotation.x-=.24*k+.69*cruzar
        l.thigh.rotation.z+=lado*.363*cruzar
        l.knee.rotation.x+=.37*k+.64*cruzar
        l.ankle.rotation.x-=.13*k
      }
      if(!enSillin){
        if(l.s===lado&&state.speed<.08&&u<.782){
          // Mantener la suela sobre la misma baldosa mientras pasa la otra pierna.
          const f=1-ease((u-.465)/.317)
          iniBrazo.copy(l.thigh.quaternion);iniCodo.copy(l.knee.quaternion);iniMano.copy(l.ankle.quaternion)
          puntoPie.copy(pieFirme).sub(root.position).applyAxisAngle(vertical,-root.rotation.y)
          orientarPlanta.setFromAxisAngle(horizontal,-Math.atan(state.pendiente||0))
          orientarPlanta.multiply(localMano.setFromAxisAngle(ejeZ.set(0,0,1),Math.atan(state.peralte||0)))
          puntoPie.add(ayuda.set(0,talon,-.038).applyQuaternion(orientarPlanta))
          invUpper.copy(balanceo.quaternion).invert();invHip.copy(hip.quaternion).invert()
          puntoPie.sub(balanceo.position).applyQuaternion(invUpper).sub(hip.position).applyQuaternion(invHip)
          orientarPlanta.premultiply(invUpper).premultiply(invHip)
          encajar(l.thigh,l.knee,l.ankle,puntoPie,orientarPlanta,.218,.188,.19*l.s,0,1)
          l.thigh.quaternion.slerp(iniBrazo,1-f);l.knee.quaternion.slerp(iniCodo,1-f);l.ankle.quaternion.slerp(iniMano,1-f)
        }
        // El brazo de apoyo permanece unido al puño móvil del manillar.
        const apoyo=l.s===lado?1-ease((u-.507)/.264):1-ease((u-.125)/.199)
        const b=bicicleta.userData
        b.contacto(l.s,puntoPie,puntoPuño)
        puntoPuño.add(ayuda.set(0,.026,-.036).applyAxisAngle(vertical,b.giro))
          .applyQuaternion(bicicleta.quaternion).add(bicicleta.position)
        tocar(l,apoyo,puntoPuño.x,puntoPuño.y,puntoPuño.z,0,b.giro)
        if(apoyo>.52)l.palma.geometry=l.punos.bici
      }
      l.sole.set(0,-talon,.03).applyQuaternion(l.ankle.quaternion).add(l.ankle.position)
       .applyQuaternion(l.knee.quaternion).add(l.knee.position).applyQuaternion(l.thigh.quaternion)
       .add(l.thigh.position).applyQuaternion(hip.quaternion).add(hip.position)
       .applyQuaternion(balanceo.quaternion).add(balanceo.position)
       .applyQuaternion(root.quaternion).add(root.position);
    }
  }

  let borde=0,llegada='',salidaSilla=null,relojMano=0,retirada=1,agarreVaso=0;
  let lastX=0,lastZ=0,lastStep=.22,lastPhase=0;
  function reset(externo=true){
    if(externo){natacion.reset();escuchar=0;lector.visible=pulgar.visible=pago.visible=camera.visible=spoon.visible=bottle.visible=plate.visible=false;transito=0;enSillin=false;bicicleta.visible=false;
      for(const l of limbs)l.palma.geometry=l.punos.libre;
    }
    for(const k in weights)weights[k]=0;
    for(const l of limbs){l.pin=null;l.level=0}
    pasos.reset();borde=0;llegada='';salidaSilla=null;relojMano=agarreVaso=0;retirada=1;
    reajuste=arranque=torsion=contrapeso=flex=brusca=0;seca=10;
    phase=.21;landTime=2;lastAction='';impact=gait=run=lean=look=brake=speedBias=angular=lag=0;
    foreShift=feetBlend=upWind=flutter=glance=restTime=0;
    cabeceo=inclinacion=asentir=marcar=giroNudo=0;
    nextLook=-1;marcha.reset();face.reset();airePelo.reset();carga.reset();
  }
  // La bicicleta y la ciclista se inclinan juntas desde el contacto con
  // el suelo. Resolver brazos y piernas en el espacio del torso y la pelvis.
  const puntoPie=new T.Vector3(),puntoPuño=new T.Vector3(),ayuda=new T.Vector3();
  const giroPie=new T.Quaternion(),giroPuño=new T.Quaternion(),invHip=new T.Quaternion(),invUpper=new T.Quaternion();
  const horizontal=new T.Vector3(1,0,0),vertical=new T.Vector3(0,1,0);
  for(const limb of limbs){
    const s=limb.s;
    limb.punos.bici=build(null,({ball})=>{
      ball(skin,0,-.003,.027,.05,.037,.046);
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.021;
        ball(skin,x,-.025,.058,.015,.029,.017,-.26);
        ball(skin,x,-.049,.045,.014,.013,.024);
      }
      if(s<0)ball(skin,-s*.035,-.028,.013,.021,.027,.02,.08);
    },'manillar'+s);
  }
  const timbre=build(pulsera.wrist,({ball})=>{
    ball(skin,-.018,-.003,.009,.034,.02,.019,0,.477)
    ball(skin,-.048,-.006,.025,.023,.016,.018,0,.37)
  },'pulgarTimbre')
  timbre.name='Pulgar del timbre';timbre.visible=false
  timbre.position.set(-.031,-.018,.021)
  function encajar(inicio,medio,fin,meta,orientacion,l1,l2,x,y,z){
    ejeBrazo.subVectors(meta,inicio.position);
    const d=max(Math.abs(l1-l2)+.0001,min(l1+l2-.0001,ejeBrazo.length()));
    ejeBrazo.normalize();
    const u=(l1*l1-l2*l2+d*d)/(2*d),v=Math.sqrt(max(0,l1*l1-u*u));
    codoFuera.set(x,y,z);
    codoFuera.addScaledVector(ejeBrazo,-ejeBrazo.dot(codoFuera)).normalize();
    articulacion.copy(inicio.position).addScaledVector(ejeBrazo,u).addScaledVector(codoFuera,v);
    orientarTramo(giroBrazo,inicio.position,articulacion);
    orientarTramo(giroAntebrazo,articulacion,meta);
    inicio.quaternion.copy(giroBrazo);
    medio.quaternion.copy(giroBrazo).invert().multiply(giroAntebrazo);
    fin.quaternion.copy(giroAntebrazo).invert().multiply(orientacion);
  }
  function montarBici(t,dt,state,talon){
    const datos=bicicleta.userData,entrada=!bicicleta.visible;
    if(entrada){
      pago.visible=false;reset(false);abrirMano(0);montaje=0;
      pole.visible=plate.visible=spoon.visible=bottle.visible=camera.visible=false;
      bicicleta.visible=true;
    }
    const rumbo=root.rotation.y;
    const atras=((state.vx||0)*sin(rumbo)+(state.vz||0)*cos(rumbo))<-.012;
    datos.montar(dt,state,entrada,atras);
    const presion=state.pulsacion||0
    timbre.position.set(-.031-.009*presion,-.018-.007*presion,.021)
    timbre.rotation.y=-.693*(1-presion)+.087*presion
    montaje+=dt;
    const subir=1-ease(montaje/.336);
    const {avance,pedal,giro,fuerza,apoyo}=datos;
    const bank=datos.inclinacion;
    state.empuje=datos.empuje;state.fasePedal=pedal;
    const lado=state.pieBici||1
    const cuesta=max(0,datos.cuesta)*datos.empuje;
    const descenso=max(0,-datos.cuesta)*clamp(avance/4)
    const carga=sin(pedal-.43)*cuesta
    const frenar=clamp(-(state.accel||0)/18)*clamp(avance/2);
    const descanso=1-datos.empuje;
    const pulso=sin(pedal)*datos.empuje,aire=clamp(avance/9),rodar=1-apoyo,bache=sin(t*12.7)*aire;
    const parar=ease(apoyo),inercia=sin(t*2.7),girar=giro*2.35;
    // Las dos ruedas y la ciclista siguen el plano del vial.
    balanceo.rotation.set(-Math.atan(state.pendiente||0),0,bank,'XYZ');
    balanceo.position.y=.021*(1-cos(bank));
    hip.position.set(lado*.058*parar+.007*pulso*rodar,.598-.102*parar+.0035*cos(2*pedal)*rodar,-.103+.133*parar);
    hip.rotation.set(0,-.056*rodar*pulso,0);
    upper.rotation.set(.258+.087*aire+.024*fuerza-.193*parar+.012*inercia,
      .041*rodar*pulso+giro*.556,-.119*bank+.021*rodar*pulso,'YXZ');
    upper.position.y=.003*inercia+.002*bache-.027*subir;
    upper.rotation.x+=.103*subir+.084*cuesta-.066*frenar-.056*descanso*aire;
    upper.rotation.z+=.049*cuesta*pulso-.12*subir;
    upper.position.y+=cuesta*(.013*cos(2*pedal)-.007)-.014*frenar;
    hip.position.x+=.027*carga;
    hip.position.y+=cuesta*(.019-.01*cos(2*pedal-.31))
    hip.position.z+=.033*cuesta-.014*descenso
    hip.rotation.z=-.048*carga
    upper.rotation.y-=.068*carga
    upper.rotation.x+=.112*cuesta-.067*descenso
    upper.position.y-=.013*descenso
    upper.rotation.z+=.051*carga
    state.esfuerzo=cuesta;state.descenso=descenso;state.alternancia=carga
    flor.rotation.z=.057*bache+.085*fuerza;
    const k=entrada?1:1-Math.exp(-9*dt);
    look+=(signed((state.gaze||0)+.69*girar+.32*descenso*(state.giroBici||0))-look)*k;
    cabeceo+=(signed((state.gazePitch||0)-.107*descenso+.057*cuesta)-cabeceo)*k;
    head.rotation.set(-upper.rotation.x+.028+.012*inercia+.012*rodar*sin(2*pedal)+cabeceo,
      look,-.31*bank+.015*inercia);
    hat.rotation.set(-.073*aire+.011*bache,.06*girar,.023*sin(t*4.01)+.023*bache);
    hat.position.y=.18+.0025*bache;
    pack.visible=!trajePuesto;
    pack.rotation.set(-.046+.028*fuerza+.014*bache+.074*frenar,(.035+.026*cuesta)*pulso*rodar,.13*bank);
    pack.position.y=.32+.006*cos(2*pedal)*rodar+.002*bache;
    face.update(dt,{t,reloj:t,bote:0,saludo:0,salto:0,ducha:0,tiro:0,muelle:0,tobogan:0,
      choque:0,subida:0,bajada:0,correr:.44*aire+.43*cuesta,baile:0,vuelo:0,nado:0,paso:0,accion:'idle',
      trepa:0,equilibrio:0,quieta:parar,foto:0,bebe:0,come:0,gira:girar,orienta:look,
      cabeceo,pose:'',dialogo:-1,mirando:false,fotoTiempo:0});
    invHip.copy(hip.quaternion).invert();invUpper.copy(upper.quaternion).invert();
    for(const limb of limbs){
      const {s,thigh,knee,ankle,arm,fore,wrist,locks}=limb;
      locks.rotation.set(.035+.4*aire+.051*bache,-giro*.67,s*(.064+.052*aire+.061*inercia));
      const pitch=datos.contacto(s,puntoPie,puntoPuño);
      const pieAlSuelo=s===lado?parar:0;
      const ang=pitch*(1-pieAlSuelo);
      giroPie.setFromAxisAngle(horizontal,ang);
      ayuda.set(0,talon+.0155,-.047).applyQuaternion(giroPie);
      puntoPie.add(ayuda);
      if(pieAlSuelo>0){
        const x=lado*.252,y=(talon+(state.peralte||0)*x-sin(bank)*x-balanceo.position.y)/cos(bank);
        puntoPie.x=lerp(puntoPie.x,x,pieAlSuelo)+.059*lado*sin(pi*pieAlSuelo);
        puntoPie.y=lerp(puntoPie.y,y,pieAlSuelo)+.023*sin(pi*pieAlSuelo);
        puntoPie.z=lerp(puntoPie.z,.041,pieAlSuelo);
        localMano.setFromAxisAngle(ejeZ.set(0,0,1),-bank*pieAlSuelo);
        giroPie.premultiply(localMano);
      }
      puntoPie.sub(hip.position).applyQuaternion(invHip);
      giroPie.premultiply(invHip);
      encajar(thigh,knee,ankle,puntoPie,giroPie,.218,.188,.19*s,0,1);
      giroPuño.setFromAxisAngle(vertical,giro);
      puntoPuño.add(ayuda.set(0,.026,-.036).applyQuaternion(giroPuño));
      puntoPuño.sub(hip.position).applyQuaternion(invHip).sub(upper.position).applyQuaternion(invUpper);
      giroPuño.premultiply(invHip).premultiply(invUpper);
      encajar(arm,fore,wrist,puntoPuño,giroPuño,.192,.145,.83*s,-.91,-.21);
      limb.palma.geometry=limb.punos.bici;
      limb.sole.set(0,-talon,.047).applyQuaternion(ankle.quaternion).add(ankle.position)
        .applyQuaternion(knee.quaternion).add(knee.position).applyQuaternion(thigh.quaternion)
        .add(thigh.position).applyQuaternion(hip.quaternion).add(hip.position)
        .applyQuaternion(balanceo.quaternion).add(balanceo.position)
        .applyQuaternion(root.quaternion).add(root.position);
    }
  }

  function vestuario(t,dt,state){
    plegar();
    pielArticulada();
    carga.update(dt,state);
    airePelo.update(t,dt,state);
  }
  function update(t,dt,state){
    let {speed=0,vy=0,grounded=true,swim=false,action='idle',actionTime,
      walked=dt*speed,turn=0,accel=0,land=0,skid=0,gaze=0,floor}=state;
    dt=min(.09,max(0,dt||0));
    state.nado=natacion.avanzar(dt,state)
    vestir(!!state.banador);secar(t,dt,state);
    const talon=trajePuesto?pieAlto:.1225;
    const manoSeca=state.nado.limpiar
    const hombroPoste=.023*(state.activa?.muestra?.agarre||0)
    conReloj.arm.position.set(-.179,.336+.036*manoSeca,.032*manoSeca+hombroPoste)
    pulsera.arm.position.set(.179,.336,hombroPoste)
    const cambia=!!state.bike!==enSillin;
    if(cambia)guardarPostura(!!state.bike,state);
    timbre.visible=!!state.bike;
    if(state.bike){
      montarBici(t,dt,state,talon);
      moverGrabadora(dt,state)
      mezclarPostura(dt,state,talon);
      vestuario(t,dt,state);return null;
    }
    balanceo.rotation.set(0,0,0);balanceo.position.set(0,0,0);
    if(cambia){
      for(const limb of limbs)limb.palma.geometry=limb.punos.libre;
      reset(false);
    }
    const damp=(x,y,k=14)=>lerp(x,y,1-Math.exp(-dt*k));
    const weight=(name,on=action===name,k=15)=>weights[name]=damp(weights[name]||0,+on,k);
    if(action==='balance'&&lastAction===action&&!walked&&dt>0){
      walked=min(.19,Math.hypot(root.position.x-lastX,root.position.z-lastZ));
      speed=min(2.4,walked/dt);
    }
    lastX=root.position.x;lastZ=root.position.z;
    if(lastAction!==action){lastAction=action;actionClock=0}
    actionClock=actionTime??(actionClock+dt);
    const accion=state.activa,esBell=accion?.type==='bell';
    const baile=!!state.miraAMar,final=baile?ease((actionClock-6.49)/.383):0;
    const clock=baile?min(6.88,actionClock):actionClock,onSlide=action==='slide';
    const impulso=ease((speed-1.6)/3.3);
    const previo=state.impulso?1-.37*impulso:0;
    const cerca=vy<0&&!grounded?1-ease((state.alturaLibre??Infinity)/(.134-.041*vy)):0;
    const recogerBici=accion?.type==='alManillar';
    const agarrar=recogerBici?ease(clock/.289):0,pasarBici=recogerBici?ease((clock-.24)/.545):0;
    const pulsar=esBell?pulso(clock,.23,.468,.963,1.268):0;
    const alcance=esBell?pulso(clock,.012,.346,.82,1.35):0
    const mar=state.nado,frio=mar.frio,limpiar=mar.limpiar
    const secarse=!limpiar&&!mar.recuperar&&!swim&&grounded&&!accion&&action==='idle'?ease(seca/.23)*ease((1.67-seca)/.46):0;
    if(esBell)action='idle';
    const pose=state.portrait||'',fotoTiempo=state.portraitTime??clock;
    const servicio=accion?.type==='self'?accion:null
    const bandeja=servicio?.soporte,agarre=servicio?.agarre||0
    const voz=state.voz,dialogo=state.dialogueTime??-1,conversa=!!voz||dialogo>=0;
    const expresion=pose||voz?.gesto,matiz=pose?1:voz?.intensidad||0;
    const escucha=voz?.escucha||0,piensa=voz?.pensar||0;
    // Al interrumpir el saludo se conserva la fase del codo y la muñeca.
    if(action==='wave'||state.greeting>=0||conversa||pose)
      relojMano=state.greeting>=0?state.greeting:conversa?clock:pose?fotoTiempo:clock;
    else relojMano+=dt*.47;
    const greetClock=relojMano;
    const levanta=(action==='wave'||state.greeting>=0)&&(!pose||pose==='saludo');
    const waving=levanta?(conversa?1-ease((clock-.57)/.49):pose?1-ease((fotoTiempo-2.37)/.61):1):0;
    if(land||state.bordillo){
      llegada=land?state.llegada:'borde';landTime=0;
      impact=land||min(.44,state.bordillo*1.35);
      if(llegada==='planeo')impact=.32;
      else if(llegada==='carrera')impact*=.79;
    }else landTime+=dt;
    if(!grounded||state.impulso)impact*=Math.exp(-dt*29);
    const planeado=llegada==='planeo',recibeCorriendo=llegada==='carrera';
    const touch=landTime*(planeado?8.7:llegada==='borde'?21:recibeCorriendo?16.1:13.4),
          shock=impact*touch*Math.exp(1-touch),spring=impact*sin(landTime*24)*Math.exp(-landTime*8);
    if(state.desdeAsiento)salidaSilla={...state.desdeAsiento,t:0,peso:weights.seat||0};
    if(salidaSilla){
      const o=salidaSilla;
      o.t+=dt;
      const queda=1-ease(o.t/.273);
      if(!queda||accion||swim||!grounded||state.portrait)salidaSilla=null;
      else{
        const dx=(o.x-root.position.x)*queda,dz=(o.z-root.position.z)*queda;
        // Se expresa en coordenadas de la raíz tras resolver el giro.
        o.dx=dx;o.dz=dz;o.dy=(o.y-root.position.y)*(1-ease(o.t/.221));
        weights.seat=o.peso*(1-ease((o.t-.017)/.219));
      }
    }
    const alzarse=salidaSilla?sin(pi*salidaSilla.t/.273):0;
    if(drinks[action])retirada=0;
    else retirada=action==='idle'&&grounded&&!swim&&!pose&&!(state.cameraTime>=0)?min(1,retirada+dt/.243):1;
    if(drinks[action]){bottle.visible=false;bottle=accion?.type==='pizza'?porciones[accion.sabor]:accion?.type==='merienda'&&accion.sabor===0?limon:drinks[action]}
    const climbing=action==='climb',rock=action==='rock',balance=weight('balance'),
          climb=weight('climb',climbing,31),
          rest=salidaSilla?weights.seat:Number.isFinite(state.seatMix)?(weights.seat=clamp(state.seatMix)):onSlide?(weights.seat=1):weight('seat',action==='sit'||rock,19),
          slope=weight('slide',onSlide,18),hello=weight('wave',waving,waving?12:10.4),picture=weight('photo',action==='photo'||state.cameraTime>=0),sip=weight('sip',!!drinks[action],retirada>0&&retirada<1?8:15),
          meal=weight('meal'),yay=weight('play'),glide=weight('glide',action==='glide',12),
          water=weight('swim',swim,12),flight=weight('flight',!grounded&&!swim&&!climbing&&!rock&&action!=='balance',19),
          kick=weight('kick'),wash=weight('wash'),pick=weight('pick'),shower=weight('shower'),
          ride=state.swing||0;
    if(accion?.trago)traga=accion.trago;
    const bebe=weight('fuente',!!accion?.trago,accion?.trago?34:10),sed=traga&&bebe>.0005?traga:null;
    if(accion?.lavado)friega=accion.lavado;
    const lava=weight('lavado',!!accion?.lavado,accion?.lavado?34:9),lav=friega&&lava>.0005?friega:null;
    if(accion?.remojo)remoja=accion.remojo;
    const moja=weight('remojo',!!accion?.remojo,accion?.remojo?34:9),ban=remoja&&moja>.0005?remoja:null;
    if(accion?.barco)zarpa=accion.barco;
    const bota=weight('barco',!!accion?.barco,accion?.barco?34:9),bar=zarpa&&bota>.0005?zarpa:null;
    // Si se marcha con el grifo abierto, la derecha lo cierra de camino.
    if(lav&&!accion?.lavado&&lav.giro>.2)lav.cierra=min(1,lav.cierra+dt*10);
    // El peldaño de apoyo baja respecto a la pelvis a la misma velocidad
    // con que ésta asciende. En la otra media fase avanza el pie libre.
    if(climbing){lastStep=state.climbStep||.22;lastPhase=state.climbPhase??clock*.784}
    const peldaño=lastStep,bola=peldaño>.26,escaleraAgua=peldaño>.251&&peldaño<=.26;
    const barra=bola||escaleraAgua||peldaño<.212;
    const fondo=bola||escaleraAgua?0:barra?.0165:.064,escalon=lastPhase;
    const aparato=accion?.ride?accion.muestra:null,poste=aparato?.agarre||0;
    const vaiven=sin(tau*escalon),juego=rock?rest:0,ang=aparato?.angulo??.26*ride;
    const palmaAzul=aparato?.palma||0,empujar=aparato?.empujar||0
    const ventana=aparato?.ventana||0,casita=aparato?.agacharse||0
    const llegadaBola=aparato?.amortigua||0,ritmoCadena=aparato?.bombeo||0
    const pendiente=aparato?.inclina||0,empuje=aparato?.empuje||0,volar=accion?.alzar||0;
    if(pendiente){
      // Girar sobre el punto de contacto del asiento, no sobre los pies.
      balanceo.rotation.x=pendiente;
      balanceo.position.y=-.123*sin(pendiente);
      balanceo.position.z=-.123*(1-cos(pendiente));
    }
    const onGround=(grounded&&action==='idle'||action==='balance')&&!swim,advancing=onGround&&walked>.0003;
    // A pequeños desplazamientos del mando, pasos cortos completos.
    // Reducir sólo el peso de la pose dejaba ambos pies deslizándose.
    const pasoCorto=ease((speed-.19)/1.21);
    gait=damp(gait,advancing?ease(speed/.47):0,advancing?22:14);
    run=damp(run,ease((speed-2.08)/2.81),12);
    const trans=pasos.actualizar(dt,state,root,onGround);
    root.rotation.y=trans.rumbo;
    if(salidaSilla){
      const {dx,dz,dy}=salidaSilla,c=cos(trans.rumbo),d=sin(trans.rumbo);
      balanceo.position.set(dx*c-dz*d,dy,dx*d+dz*c);
    }
    arranque=advancing?min(1,arranque+dt/.123):0;
    const motion=gait*(1-.83*trans.recoger)*(advancing?.44+.56*ease(arranque):1)*(1-water)*(1-rest),active=motion*(1-flight),float=sin(t*3.35),breath=sin(t*2.52);
    speedBias=damp(speedBias,signed(accel/17),10);
    brake=damp(brake,max(.67*skid,trans.freno),22);
    lean=damp(lean,signed(turn/6)*clamp(speed/4.5),9);
    const paso=marcha.avanzar(dt,speed,state.firmePie,state.pendiente||0,trajePuesto,run);
    const stance=paso.duracion,oldPhase=phase;
    if(advancing)phase=(phase+Math.min(walked/paso.distanciaMedia,.31))%1;
    else if(!onGround||gait<.025)phase=.21;
    if(trans.enlace&&advancing)phase=(phase+1+delta(tau*(trans.fase-phase))*trans.enlace/tau)%1;
    const swing=phase*tau;
    const balancePaso=swing+.526*run;
    const cycle=cos(balancePaso-.091);
    // El lado que recibe el peso avanza con su pierna. La cabeza queda
    // entre ambos apoyos mientras pelvis y hombros se contrarrestan.
    const carga=sin(swing+.4*run+.025),apoyo=cos(2*swing-.49-.39*run);
    const hPaso=.494-.025*paso.paso-.006*paso.blando-.009*paso.baja-.005*paso.sube;
    const hipY=lerp(hPaso-(.012+.014*paso.paso)*apoyo,
       .478-.047*apoyo-.005*paso.blando-.008*paso.baja,run);
    const piernasAire=grounded?0:flight*(1-cerca);
    const saltoPierna=piernasAire*(1-glide),alas=piernasAire*glide;
    const jump=flight*(1-glide),up=clamp((vy+4)/9),rise=jump*up,dive=jump*(1-up);
    const joy=lerp(sin(clock*pi/.307),-.563,final),beat=lerp(cos(clock*pi/.307),.39,final),
      bounce=yay*(.5-.5*cos(clock*tau/.307))*(1-final);
    const collect=pick*ease(clock/.38)*ease((1.24-clock)/.48);
    const windup=kick*ease(clock/.215)*(1-ease((clock-.215)/.114)),
      shoot=kick*ease((clock-.21)/.15)*(1-ease((clock-.367)/.38));
    const strokeMotion=water*mar.ritmo
    swimPhase=mar.fase
    const swimRoll=.268*sin(swimPhase)*strokeMotion-.236*mar.giro-.18*mar.vuelta
    const idle=clamp(1-motion-flight-rest-water-yay-kick-collect-climb);
    restTime=idle>.84&&action==='idle'?restTime+dt:0;
    if(nextLook<0)nextLook=t+1.6;
    if(t>nextLook){glance=sin(t*6.2)*.299;nextLook=t+2.32+cos(t*3.1)*.86}
    const quieta=ease((restTime-1.42)/.73),mirando=state.focus||conversa||!!pose;
    const extraGaze=mirando?0:glance*quieta;
    const retocar=state.reposo&&restTime>3.18&&!pose&&!conversa&&!state.focus&&action==='idle'&&
       !(state.greeting>=0||state.cameraTime>=0)&&!swim&&grounded&&(!trajePuesto?state.tarde<.63:root.position.z>401);
    const pausa=(restTime-3.18)%13.2;
    reajuste=damp(reajuste,retocar?ease(pausa/.61)*ease((1.93-pausa)/.61):0,18);
    const mirarObjeto=!servicio&&accion&&Number.isFinite(accion.x)&&Number.isFinite(accion.z)&&clock<.69&&!conversa&&!pose?
      .47*mirarMundo(accion.x,accion.z)*ease((.69-clock)/.34):0;
    const aMar=baile?mirarMundo(state.miraAMar.x,state.miraAMar.z)*(.749*ease((1.12-clock)/.451)+.27*final):0;
    const mirarPlato=meal*(.31*pulso(clock,0,.224,.646,1.018)+.19*pulso(clock,1.418,1.844,1.94,2.218))
    const mirarVaso=sip*(.32*pulso(relojObjeto,0,.161,.394,.791)+.22*pulso(relojObjeto,1.44,1.76,1.936,2.184))
    const atencion=servicio?.pago||0
    const cabezaX=signed(.466*atencion-.17*mirarVaso+(trans.ojos&&!mirando?.47*trans.ojos+.17*gaze:gaze)+extraGaze+mirarObjeto+aMar+.137*signed(turn/4));
    const cabezaY=signed(mirarPlato+mirarVaso+.184*agarre+.112*atencion-.064*sip*trago(relojObjeto)+(state.gazePitch||0)+.064*piensa-.118*pulsar+.175*agarrar);
    torsion=damp(torsion,.208*look*(1-picture),6.73);
    contrapeso=damp(contrapeso,torsion*.47,4.87);
    flex=damp(flex,previo,38);
    brusca=damp(brusca,brake-.36*speedBias,8.27);
    look=damp(look,cabezaX,mirando?10.4:trans.ojos||trans.giro?16.5:9.6);
    cabeceo=damp(cabeceo,cabezaY,voz?.mano?12:9.33);
    // La respiración y el peso cambian al escuchar. La cabeza no repite
    // el mismo asentimiento cada vez que se pulsa una respuesta.
    asentir=damp(asentir,voz?.asentir||0,15);
    const lado=expresion==='curiosa'?-.128:expresion==='nostalgia'?.121:expresion==='orgullo'?-.063:0;
    inclinacion=damp(inclinacion,pose==='guino'?-.177:pose==='risa'?.064:pose==='sonrisa'?.071:lado*matiz+.036*escucha,11.3);
    const gestoY=expresion==='orgullo'?-.127:expresion==='nostalgia'?.083:expresion==='atenta'?.059:expresion==='asombro'?-.075:0;
    marcar=damp(marcar,pose==='risa'?-.066+.022*cos(t*13.9):pose==='guino'?.036:gestoY*matiz,12.7);
    const giroOjo=signed(cabezaX+.69*(cabezaX-look));
    mejillas.value=face.update(dt,{t,reloj:greetClock,bote:bounce,saludo:hello,salto:jump,ducha:shower,tiro:shoot,
      muelle:juego,tobogan:slope,choque:shock,subida:rise,bajada:dive,correr:run*active,baile:yay,vuelo:glide,
      nado:strokeMotion,frio,respirar:mar.aire,paso:brake,accion:action,trepa:climb,equilibrio:balance,quieta,foto:picture,bebe:sip,
      come:meal,gira:turn,orienta:giroOjo,cabeceo:cabezaY,pose,dialogo,mirando,fotoTiempo,
      trago:sed,sed:bebe,lavado:lav,lava,bano:ban,moja,barco:bar,bota,voz,ceja:state.amiga?.ceja,comparte:state.amiga?.sonrisa,reconoce:state.reconoce,adelanto:cabezaY-cabeceo});
    foreShift=damp(foreShift,speedBias*.023-.063*brake,12);
    hip.position.y=lerp(.511+.003*breath,hipY,active)-.086*shock-.045*brake-.144*collect+.124*bounce-.042*windup+.017*shoot;
    hip.position.y-=.1225-talon+(trajePuesto?.009*active:0);
    hip.position.y+=-.059*flex-.031*active*(1-arranque)+(.046+(trajePuesto?.041:0))*alcance;
    // Preparar el descenso antes de cruzar el borde de una acera.
    let bajar=0;
    if(floor&&advancing&&!accion&&speed>.32&&!state.impulso){
      const radio=.199+.022*speed,a=trans.rumbo;
      const salto=root.position.y-floor(root.position.x+sin(a)*radio,root.position.z+cos(a)*radio);
      if(salto>.066&&salto<.37)bajar=min(.048,.48*salto);
    }
    borde=state.bordillo?0:damp(borde,bajar,24);
    hip.position.y-=trans.flexion+.024*alzarse+borde;
    const waterLevel=root.position.z>457?-.051+.039*sin(root.position.x*.81+t*1.993):.187;
    const depth=max(.515,min(1.05,waterLevel-root.position.y));
    hip.position.y=lerp(hip.position.y,depth-.283+.019*float+.179*strokeMotion+.012*sin(2*swimPhase)+.03*mar.aire+.142*mar.flecha-.085*mar.ovillo-.059*mar.vuelta,water);
    hip.position.y=lerp(hip.position.y,.113,rest);
    hip.position.y-=.036*mar.recuperar
    hip.rotation.z=-.074*mar.recuperar
    hip.position.x=trans.carga-(.021+.011*paso.paso-.014*run)*active*carga-.021*lean+.032*hello+.016*idle*sin(t*1.41)+.059*yay*joy-.046*kick+.022*collect;
    hip.position.z=-.123*rest+foreShift-.065*collect;
    hip.rotation.y=(.072+.052*paso.paso+.021*run)*cycle*active+.25*yay*joy+.086*windup-.13*shoot;
    upper.rotation.set(.022+active*(.034+.153*run+.018*paso.blando+.049*paso.sube-.016*paso.baja)+.013*breath-.107*rest-.169*slope+.204*shock+.12*speedBias
       -.118*brake+.08*jump-.13*glide-.084*sip+.8*collect-.21*shoot+.105*wash+.13*ride+.017*active*cos(2*swing-.25)
       +water*(.28+.61*strokeMotion),
       -(.121+.096*paso.paso+.059*run)*active*cos(balancePaso-.255)+.051*lean-.081*hello-.22*yay*joy-.33*windup+.38*shoot+.09*wash*sin(clock*8),
       -.029*idle*sin(t*1.41)-.032*active*sin(swing+.186+.28*run)-.209*lean-.11*hello-.041*glide+.16*yay*beat+swimRoll+.16*shoot,'YXZ');
    if(accion?.hamaca||salidaSilla?.hamaca)upper.rotation.x-=.414*rest
    upper.position.y=.014*(state.soplo||0)+.008*(voz?.respirar||0)+.006*breath+.004*active*sin(2*swing-.88)-.013*shock;
    if(climb>.0001){
      hip.position.y=lerp(hip.position.y,talon+.353-.5*peldaño+.023*vaiven**2,climb);
      hip.position.x=lerp(hip.position.x,-.013*vaiven,climb);
      hip.position.z=lerp(hip.position.z,-.022,climb);
      hip.rotation.y*=1-climb;
      upper.rotation.x=lerp(upper.rotation.x,barra?-.105:.115,climb);
      upper.rotation.y=lerp(upper.rotation.y,.051*vaiven,climb);
    }
    upper.position.y+=.038*frio+.024*mar.aire
    upper.rotation.x+=.143*frio+.834*mar.flecha+.322*mar.ovillo+.141*mar.recuperar+.137*limpiar
    upper.rotation.y+=.194*mar.giro+.16*mar.vuelta
    upper.rotation.z+=.073*mar.recuperar+.043*frio*sin(34*clock)
    if(aparato){
      hip.position.y-=casita*(.109+.05*ventana)
      upper.rotation.x+=casita*(.38+.104*ventana)
      upper.rotation.y+=.107*ventana
      if(state.seatedSwing)upper.rotation.x+=.062*ride-.185*ritmoCadena-.147*empuje;
      upper.rotation.x+=.584*palmaAzul-.204*empujar
      upper.position.y-=.056*palmaAzul
      hip.position.z+=.063*empujar;hip.position.y+=.019*empujar
      if(onSlide)upper.rotation.x-=.607*pendiente;
      if(rock)upper.rotation.x+=.27*ang+.07*empuje;
      if(poste){
        hip.position.y=lerp(hip.position.y,.449-.074*sin(pi*aparato.bajada),poste);
        upper.rotation.x=lerp(upper.rotation.x,-.104+.019*sin(pi*aparato.bajada),poste);
        hip.rotation.y+=.093*poste*sin(1.59*pi*aparato.bajada)
      }
    }
    if(llegadaBola){
      hip.position.y=lerp(hip.position.y,talon+.232,llegadaBola)
      upper.rotation.x+=.353*llegadaBola
    }
    const libre=(1-max(picture,meal,sip,bebe,lava,moja,climb,rest,water,yay,wash,glide));
    hip.rotation.y+=(contrapeso+trans.cadera)*libre;
    upper.rotation.y+=(torsion+trans.torso)*libre;
    upper.rotation.x+=.326*alzarse+.067*flex*impulso+(recibeCorriendo?.103:planeado?-.113:0)*shock;
    upper.rotation.z-=.081*trans.giro;
    upper.rotation.x+=.048*escucha-.063*(voz?.respirar||0);
    hip.position.z+=.027*alcance;
    upper.position.y+=.024*alcance;
    upper.rotation.x+=(state.pendiente||0)*active*.72+.144*flex+.123*alcance+.189*agarrar;
    upper.rotation.z+=.412*alcance+.116*balance*sin(4*t)+.042*secarse*sin(t*16.4)-.117*reajuste;
    hip.position.x-=.081*pasarBici*(1-pasarBici);
    upper.rotation.x-=.12*pasarBici;
    if(recogerBici)hip.position.y+=.014*sin(pi*pasarBici);
    upper.rotation.x+=.263*juego;
    if(servicio){
      const f=servicio.inclinar||0
      hip.position.z+=.082*f
      upper.rotation.x+=.38*f+.054*agarre-.063*(servicio.cargar||0)
      upper.rotation.y-=.133*atencion
    }
    if(sed){
      // Adelantar la cadera y doblar la cintura. La frente se queda a tres
      // dedos de la corona de hierro mientras las manos llegan al caño.
      const q=sed,baja=q.inclina*bebe
      hip.position.z+=.085*baja-.014*q.echa*bebe
      hip.position.y-=.066*baja+.014*q.sacude*bebe
      hip.position.x+=.018*q.seca*bebe
      upper.rotation.x+=.335*baja+bebe*(.12*q.sacude+.036*q.sacude*q.latigo-.105*q.echa-.05*q.alivio)
      upper.rotation.y+=bebe*(.17*q.dedo*(1-q.cuenco)+.09*q.seca)
      upper.position.y+=bebe*(.011*q.alivio-.004*q.sorbo)
      // Escuchar: el culo atrás, las manos en las rodillas y la oreja al caño.
      hip.position.z-=.062*q.oye*bebe
      hip.position.y-=bebe*(.062*q.oye+.009*q.compas)
      upper.rotation.x+=bebe*(.62*q.oye+.05*q.compas)
      const hombro=.036*bebe*max(baja,.5*q.alto)
      conReloj.arm.position.z+=hombro;pulsera.arm.position.z+=hombro
    }
    if(lav){
      // Sobre el lavabo se dobla la cintura sin meter la barriga en la loza. Para
      // llegar al mando o al jabón va el hombro por delante y se pone de puntillas.
      const q=lav,j=q.jab,vaiven=sin(q.fase)*q.frota,golpe=q.latigo*q.sacude
      hip.position.z+=lava*(.026*q.inclina+.016*q.alcanza-.012*q.ladea+.018*q.mira)
      hip.position.x+=lava*(j*.100*q.ladea+.011*vaiven-.016*q.peina)
      hip.position.y+=lava*(.030*q.alcanza+.012*q.ladea-.006*Math.abs(vaiven)-.012*q.sacude+.010*q.toma)
      hip.rotation.y+=lava*(-.13*j*q.ladea+.045*vaiven)
      upper.rotation.x+=lava*((q.pila?.31:.345)*q.inclina+(q.pila?-.13:.055)*q.alcanza+.05*q.ladea-.115*q.toma+.085*q.sopla+.10*q.sacude+.034*golpe+.045*q.seca*(1-q.mira))
      upper.rotation.y+=lava*(.27*q.alcanza-.24*j*q.ladea+.065*vaiven)
      upper.rotation.z+=lava*(-.17*j*q.ladea+.035*q.mira)
      upper.position.y+=lava*(.012*q.alcanza+.010*q.toma)
    }
    if(ban){
      // En la ducha: se aparta del chorro, da un brinco con el agua fría, se
      // balancea al enjabonarse y al cantar, y se sacude de la cadera a la nariz.
      const q=ban,vaiven=sin(q.fase*.5)*q.frota,son=sin(q.compas*pi*.5)*q.canta*(1-q.apuro),bota=Math.abs(sin(q.compas*pi*.5))*q.canta*(1-q.final)
      const S=q.sacude,w=q.latigo,llega=q.der*(pulso(q.t,.04,.36,q.h.agua,q.h.prueba-.16)+pulso(q.t,q.h.calienta-.24,q.h.calienta,q.h.otra-.22,q.h.otra)+pulso(q.t,q.h.deja-.26,q.h.deja,q.h.corta-.06,q.h.corta+.10))
      hip.position.x+=moja*(.036*q.aparta+.030*vaiven+.042*son+.004*q.temblor*q.tirita)
      hip.position.y+=moja*(.058*q.brinco+.012*q.tirita+.020*q.ajusta+.012*q.alza-.012*Math.abs(vaiven)-.018*bota+.022*q.sosten-.030*S+.016*llega)
      hip.position.z+=moja*(.020*llega-.030*q.susto-.045*S+.022*q.sosten)
      hip.rotation.y+=moja*(.11*vaiven+.13*son+.17*S*sin(w))
      upper.rotation.x+=moja*(.13*llega-.17*q.susto-.10*q.gozo+.05*q.juntas+.10*q.ajusta+.06*q.frota-.11*q.aclara+.03*bota-.19*q.sosten+.26*S+.06*q.apuro-.05*q.posa)
      upper.rotation.y+=moja*(.13*llega*(q.t<3?1:0)+.52*q.coge+.09*vaiven+.10*son+.33*S*sin(w-.6))
      upper.rotation.z+=moja*(-.15*q.aparta+.035*q.temblor*q.tirita-.10*vaiven-.07*son+.05*q.posa)
      upper.position.y+=moja*(.020*q.susto+.012*q.tirita+.010*q.gozo+.014*q.ajusta)
      // Con los brazos tan cortos, para llegar al pelo suben los hombros.
      const alto=moja*(.040*max(q.ajusta,q.alza,q.frota,q.aclara)+.030*max(q.gozo,q.susto))
      conReloj.arm.position.y+=alto+moja*.014*llega;pulsera.arm.position.y+=alto
      conReloj.arm.position.z+=moja*.030*llega
    }
    if(bar){
      // Se estira al rollo, se encoge en cada pliegue, se agacha sin meter la cabeza
      // en la taza, se cuelga de la cadena y acaba más tiesa que un palo.
      const q=bar,risa=q.rie*Math.abs(sin(q.t*17)),peso=q.sube*(1-q.cuelga);
      hip.position.x+=bota*(-.092*q.alcanza*(1-.25*q.tiron)+.012*q.ondeaX*q.asoma-.030*q.sube);
      hip.position.y+=bota*(-.092*q.echa+.046*peso-.020*q.cuelga-.072*q.asoma-.010*q.golpe+.014*q.firme+.016*q.ta+.030*q.susto-.006*risa);
      hip.position.z+=bota*(-.058*q.echa+.060*peso+.034*q.cuelga-.095*q.asoma+.018*q.alcanza-.030*q.susto);
      upper.rotation.x+=bota*(.10*q.alcanza+.075*q.dobla+.060*q.golpe-.065*q.ta+.42*q.echa+.12*peso-.13*q.cuelga+.37*q.asoma-.24*q.susto-.075*q.firme+.05*q.rie);
      upper.rotation.y+=bota*(.30*q.alcanza-.16*q.tiron*(1-q.roto)+.34*q.sube*(1-.75*q.dos)-.10*q.ta);
      upper.rotation.z+=bota*(.21*q.alcanza+.045*q.ondeaX*q.asoma-.05*q.ta+.05*q.cuelga);
      upper.position.y+=bota*(.014*q.firme+.010*q.ta+.012*q.susto+.012*q.sube-.007*risa);
      const alto=bota*(.030*q.saluda+.018*q.ta+.026*q.sube);conReloj.arm.position.y+=alto;pulsera.arm.position.y+=bota*.026*q.sube*q.dos;
      conReloj.arm.position.z+=bota*(.030*q.sube+.022*q.alcanza);pulsera.arm.position.z+=bota*.030*q.sube*q.dos;
    }
    head.rotation.set(-.024-.72*upper.rotation.x+.021*float+.012*active*sin(2*swing-.47)-.056*sip+.042*meal+.126*dive
      -.16*climb+.153*balance-.094*rise+.16*collect+.106*shock-.104*shower+.03*hello*sin(greetClock*7.2)+.051*water*cos(swimPhase*2)+cabeceo+asentir+marcar,
      (.051+.039*paso.paso+.033*run)*active*cos(balancePaso-.41)+look+(mirando?.013:.129)*hello-.24*shoot+.635*mar.aire+.239*mar.giro+.441*mar.vuelta+.141*yay*joy,
      -.025*sin(t*1.51)+.123*hello+inclinacion+.017*active*carga+.103*yay*beat+.106*lean-.4*swimRoll-.095*sip);
    head.rotation.x+=.224*casita*(1-ventana)-.129*ventana+.151*poste+.151*llegadaBola
    head.rotation.y+=ventana*.172*sin(3*clock)+.168*casita*(1-ventana)
    head.rotation.z+=.119*ventana
    head.rotation.x+=.042*(state.soplo||0)+.119*frio-.193*mar.aire+.193*mar.flecha+.79*limpiar-.127*mar.recuperar
    head.rotation.z-=.215*mar.aire+.146*limpiar
    head.rotation.y-=.198*limpiar
    head.rotation.x+=.279*reajuste-.087*secarse+.133*agarrar;
    head.rotation.z-=.222*reajuste+.297*pulsar;
    if(sed){
      // Mirar el agua que se junta, echar la cabeza atrás con cada sorbo
      // y soltar el aire al terminar.
      const q=sed
      head.rotation.x-=bebe*q.inclina*(1-q.oye)*(trajePuesto?.34:.12)
      head.rotation.x+=bebe*(.27*q.vista-.31*q.echa+.034*q.sorbo+.09*q.sacude-.05*q.alivio)
      head.rotation.z+=bebe*(.075*q.dedo*(1-q.cuenco)+.05*q.alivio-.09*q.seca)
      head.rotation.y+=bebe*(.13*q.seca*(1-2*q.pasada)-.86*q.oye*(q.fuente.mira||1))
      head.rotation.z-=bebe*(.27*q.oye+.07*q.compas)*(q.fuente.mira||1)
    }
    if(lav){
      const q=lav,j=q.jab
      head.rotation.x+=lava*(.25*q.vista*(q.pila?1-.8*q.alcanza:1)-.05*q.ojeada-.17*q.toma+.05*q.sopla-.20*q.sigue-.035*q.mira+.08*q.sacude)
      head.rotation.y+=lava*(.46*j*q.ladea-.09*q.alcanza+.16*q.sigue*j+.05*q.mira)
      head.rotation.z+=lava*(-.07*j*q.ladea+.045*sin(q.fase*.5)*q.frota-.10*q.sigue*j+.115*q.mira)
    }
    if(ban){
      const q=ban,vaiven=sin(q.fase*.5)*q.frota,son=sin(q.compas*pi*.5+.5)*q.canta*(1-q.apuro),S=q.sacude,w=q.latigo
      const mandos=pulso(q.t,q.h.deja-.2,q.h.deja,q.h.corta-.1,q.h.corta+.1),prueba=q.prueba*(1-q.susto)
      // La cabeza va por delante del giro y se queda atrás al sacudirse.
      head.rotation.y+=moja*(-.052*max(-7,min(7,q.rueda))-.42*q.aparta*(1-.5*q.tirita)-.62*q.susto+.42*q.coge+.10*vaiven+.12*son+.52*S*sin(w-1.2))
      head.rotation.x+=moja*(.10*prueba+.15*q.susto+.06*q.tirita-.36*q.gozo-.10*q.alivio+.10*q.coge+.16*q.juntas+.27*q.ajusta+.21*q.alza+.13*q.frota-.31*q.aclara+.05*q.canta*(1-q.final)-.24*q.sosten-.09*q.rebote+.10*mandos+.10*S-.06*q.posa)
      head.rotation.z+=moja*(.05*q.aparta+.030*q.temblor*q.tirita-.21*vaiven-.10*son+.20*S*sin(w-1.6)+.10*q.posa+.05*q.gozo*sin(q.t*2.4))
      // Los ojos siguen la pastilla mientras vuela.
      if(q.apuro){vuelo(q,ayuda);head.rotation.y+=moja*q.apuro*.55*ayuda.x/.17;head.rotation.x+=moja*q.apuro*(.40-1.1*(ayuda.y-.95))}
    }
    if(bar){
      // Mira lo que hacen las manos y luego sigue al barco en redondo.
      const q=bar,cabeceo2=pulso(q.t,q.h.saluda+.16,q.h.saluda+.30,q.h.saluda+.36,q.h.saluda+.60);
      head.rotation.x+=bota*(.14*q.alcanza+.30*q.dobla+.04*q.golpe-.02*q.ta-.10*q.echa-.27*q.sube*(1-q.cuelga)-.10*q.cuelga+(-.06+.080*q.ondeaZ)*q.asoma-.30*q.susto-.055*q.firme+.13*cabeceo2-.08*q.rie);
      head.rotation.y+=bota*(-.56*q.alcanza-.22*q.sube-.13*q.ondeaX*q.asoma+.16*q.ta);
      head.rotation.z+=bota*(.08*q.alcanza+.07*sin(q.t*13)*q.dobla-.13*q.ta-.075*q.ondeaX*q.asoma+.11*q.rie);
    }
    // Las gafas de la frente a los ojos: giran sobre las sienes y la goma las clava.
    {
      const k=moja*(ban?ban.gafas:0),r=moja*(ban?ban.rebote:0)
      goggles.rotation.x=.395*k+.05*r;goggles.position.set(0,-.004*k,-.034*k+.010*r)
      goggles.scale.set(1+.014*k,1,1)
    }
    // Muelles amortiguados. La inercia se integra en pasos cortos para el modo ligero.
    const recoil=active*(.53+.47*run)*sin(2*swing-.75),target=.13*speedBias-.08*recoil+.23*spring-.017*vy;
    const n=max(1,Math.ceil(dt*100)),h=dt/n;
    for(let i=0;i<n;i++){
      angular+=((target-lag)*356-angular*22)*h;
      lag+=angular*h;
      upWind+=((.076*recoil-.32*spring+.04*vy-flutter)*530-upWind*26)*h;
      flutter+=upWind*h;
    }
    giroNudo=damp(giroNudo,signed((turn+gaze*.6)*.16),9);
    hat.rotation.set(lag*.48-.056*glide,.039*lean-.044*giroNudo,.038*lean+.015*sin(t*3.1)+.14*flutter);
    hat.position.y=.18+max(-.004,min(.018,-.033*flutter));
    pack.rotation.set(-.069-.055*run*active+.37*lag-.09*glide,.049*active*sin(swing),.069*lean-.041*active*cycle);
    pack.position.y=.32+.051*flutter-.008*recoil+.007*brusca;
    pack.rotation.x+=.076*brusca;
    flor.rotation.set(.201*lag+.061*brusca,0,.228*flutter-.215*brusca+.024*sin(t*4.9));
    hat.rotation.x-=.072*reajuste;
    {
      // Al agacharse a beber resbala hacia atrás sin despegarse del pelo, y ante
      // el lavabo se lo echa a la nuca para no dar con el ala en el espejo.
      const g=(sed?.82*sed.nuca*bebe:0)+(lav?.66*lava*(1-.72*lav.mira):0)+(bar?bota*(.52*bar.echa+.60*bar.asoma+.30*bar.sube+.20*bar.saluda+.14*bar.dobla):0);
      hat.rotation.x-=g;hat.position.y+=.16*(cos(g)-1)-.012*sin(g);hat.position.z=-.012*cos(g)-.16*sin(g);
    }
    pack.visible=!trajePuesto&&water<.77;
    {
      plate.visible=false;plate=accion?.lista?.[1]===3?tortilla:platoArroz
    }
    llevarObjeto(t,clock,action,state.cameraTime,picture,meal,sip,servicio);
    pago.visible=state.cobrar>.49||atencion>.61&&servicio.edad<tiempos.pago&&!servicio.saliendo
    let contact=null;
    const a=root.rotation.y,c=cos(a),d=sin(a),cx=cos(hip.rotation.y),sx=sin(hip.rotation.y);
    const flat=1-clamp(flight+water+rest),pos=root.position;
    feetBlend=damp(feetBlend,onGround&&speed>.18?1:0,18);
    if(sed){
      // El caño y el pulsador, vistos desde los pies de Anahí.
      for(const [o,v] of [[medidas.boca,cañoAqui],[medidas.boton,botonAqui]]){
        enFuente(sed.fuente,0,o.y,o.z,v);
        const dx=v.x-pos.x,dz=v.z-pos.z;
        v.set(dx*c-dz*d,v.y-pos.y,dx*d+dz*c);
      }
      labios.set(0,-.106,.238).applyQuaternion(head.quaternion).add(head.position)
        .applyQuaternion(upper.quaternion).add(upper.position)
        .applyQuaternion(hip.quaternion).add(hip.position);
    }
    if(lav){
      // Las piezas del lavabo, vistas desde los pies de Anahí.
      const {o}=lav,u=cos(o.a),w=sin(o.a);
      for(const [m,v] of [[o.boca,aseo.cano],[o.agarre,aseo.mando],[o.jabonEn,aseo.jabon]]){
        const x=m.x||0,dx=o.pared.x+x*u-m.z*w-pos.x,dz=o.pared.z+x*w+m.z*u-pos.z;
        v.set(dx*c-dz*d,o.base+m.y-pos.y,dx*d+dz*c);
      }
      aseo.borde=o.base+(o.pila?.775:.803)-pos.y;
      for(const [x,y,z,v] of [[0,-.118,.350,aseo.aro],[-.232,.020,.075,aseo.sien]])
        v.set(x,y,z).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(upper.quaternion).add(upper.position)
          .applyQuaternion(hip.quaternion).add(hip.position);
    }
    if(ban){
      const {o}=ban,u=cos(o.a),w=sin(o.a),D=piezasDucha;
      for(const [x,y,z,v] of [[D.pomos[1],D.altura+.002,.052,baño.azul],[D.pomos[0],D.altura+.002,.052,baño.rojo],[D.jabon.x,D.jabon.y,D.jabon.z,baño.jabon],[0,.985,.398,baño.chorro]]){
        const dx=o.pared.x+x*u-z*w-pos.x,dz=o.pared.z+x*w+z*u-pos.z;
        v.set(dx*c-dz*d,o.base+y-pos.y,dx*d+dz*c);
      }
    }
    if(bar){
      const {o}=bar,u=cos(o.a),w=sin(o.a),R=o.rolloEn,K=cadenaBarco(bar);
      for(const [x,y,z,v] of [[R.x-.0526,R.y-.100,R.z,cisterna.tira],[K.x,K.y-.045,K.z,cisterna.mango],[0,.262,.348,cisterna.agua]]){
        const dx=o.pared.x+x*u-z*w-pos.x,dz=o.pared.z+x*w+z*u-pos.z;
        v.set(dx*c-dz*d,o.base+y-pos.y,dx*d+dz*c);
      }
      cisterna.pecho.set(0,conReloj.arm.position.y-.012,.262).applyQuaternion(upper.quaternion).add(upper.position).applyQuaternion(hip.quaternion).add(hip.position);
      cisterna.boca.set(0,-.106,.238).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(upper.quaternion).add(upper.position).applyQuaternion(hip.quaternion).add(hip.position);
    }
    for(const limb of limbs){
      let {s,thigh,knee,ankle,arm,fore,wrist,locks}=limb;
      locks.rotation.set(-.09-.47*lag-.135*brusca+.046*active*sin(swing+s),-.15*lean-.139*giroNudo,s*(.064+.052*active+.061*float+.092*flight));
      const u=(phase+(s>0?.5:0))%1,prev=(oldPhase+(s>0?.5:0))%1,
        planted=u<=stance,heelStrike=advancing&&u<prev,ratio=clamp(u/stance),v=clamp((u-stance)/(1-stance));
      const amplitud=.36+.64*pasoCorto;
      trayectoria(paso,u,run,limb.paso);
      let pitch=limb.paso.giro,lift=limb.paso.h*amplitud;
      const footX=s*(.098-(.015+.009*run)*motion),footZ=lerp(.024*s,limb.paso.z,motion);
      let xx=footX,zz=footZ;
      if(!planted||!advancing||heelStrike)limb.pin=null;
      if(planted&&advancing){
        if(!limb.pin){
          const pin=limb.anchor;
          pin.x=pos.x+c*xx+d*zz;pin.z=pos.z+c*zz-d*xx;pin.a=a;
          limb.pin=pin;
        }
        let dx=limb.pin.x-pos.x,dz=limb.pin.z-pos.z;
        const stick=feetBlend*ease((1-ratio)/.21);
        xx+=max(-.086,min(.086,dx*c-dz*d-xx))*stick;
        zz+=max(-.064,min(.064,dz*c+dx*d-zz))*stick;
      }
      const pie=pasos.pie(limb,xx,zz,lift*motion,pitch*motion*amplitud,pos,c,d);
      xx=pie.x;zz=pie.z+s*.035*alcance;pitch=pie.pitch+.324*alcance;
      let giroPie=0,alzaPie=0;
      if(ban){
        const v=pieRemojo(ban,s);giroPie=v.giro*moja;alzaPie=v.alza*moja;
        const f=cos(giroPie),g=sin(giroPie),x0=xx,z0=zz;
        xx=x0*f+z0*g;zz=z0*f-x0*g;pitch+=5.2*alzaPie;
      }
      if(bar){const v=pieBarco(bar,s);xx+=v.x*bota;zz+=v.z*bota;pitch+=v.giro*bota;alzaPie+=v.alza*bota;}
      if(trans.peso>.5)limb.pin=null;
      // Rodar alrededor del punto de contacto después de colocar el pie.
      const cs=cos(pitch),sn=sin(pitch);
      const extremo=sn>0?(trajePuesto?.111:.156):(trajePuesto?-.006:-.086);
      const rueda=talon*sn+extremo*(1-cs);
      zz+=rueda*active;
      const targetX=pos.x+c*xx+d*zz,targetZ=pos.z+c*zz-d*xx;
      let level=floor&&grounded&&!swim&&!climbing?floor(targetX,targetZ)-pos.y:0;
      if(Math.abs(level)>.224)level=0;
      if(ban)level*=1-moja;
      if(floor&&advancing&&!planted&&v>.25){
        const edge=floor(targetX+d*.103,targetZ+c*.103)-pos.y;
        if(edge>.024&&edge<.224)level=max(level,edge*ease((v-.25)/.38));
      }
      limb.level=planted&&(level>.023||Math.abs(level)<.021)?level:damp(limb.level||0,level,33);
      if(pie.contacto||heelStrike&&motion>.48&&speed>.32&&trans.modo!=='toque'&&trans.modo!=='giro'&&trans.modo!=='freno')contact={x:targetX-d*rueda*active,y:pos.y+limb.level,z:targetZ-c*rueda*active,side:s,angle:a};
      // Dos segmentos de 21,8 y 18,8 cm. El centro del tobillo sube al
      // girar la suela sobre el talón o la puntera.
      // El rodamiento se mide desde la suela apoyada en la pendiente.
      const cuesta=grounded&&!swim&&!climbing&&!accion?(state.pendiente||0):0;
      pitch-=Math.atan(cuesta);
      // Descalza el contacto rueda por la curva del talón, la almohadilla
      // del antepié y los dedos. Con zapatillas basta el perfil de la suela.
      const pad=trajePuesto?max(
        .029*cs-.006*sn+Math.sqrt((.053*cs)**2+(.057*sn)**2),
        .047*cs+.041*sn+Math.sqrt((.035*cs)**2+(.088*sn)**2),
        .055*cs+.112*sn+Math.sqrt((.021*cs)**2+(.027*sn)**2)
      ):talon*cs+max(.156*sn,-.086*sn);
      // Al dejar un asiento baja una pierna antes de que la otra empiece
      // el primer paso. La altura de la silla ya va en el nodo de balanceo.
      const apoyar=salidaSilla?ease((salidaSilla.t-(s<0?.038:.098))/.101):0;
      const sentado=rest*(1-apoyar);
      let yy=pad+limb.level+pie.lift+alzaPie;
      if(salidaSilla){
        yy-=apoyar*salidaSilla.dy;
        if(s<0){
          const peso=apoyar*ease((.258-salidaSilla.t)/.079);
          xx=lerp(xx,-.106,peso);zz=lerp(zz,.032,peso);
          yy-=pie.lift*peso;pitch*=1-peso;
        }
      }
      if(recogerBici&&s<0){yy+=.264*sin(pi*pasarBici);zz-=.178*sin(pi*pasarBici);xx-=.096*sin(pi*pasarBici)}
      let manoY=0,manoZ=0;
      if(climb>.0001){
        const q=(escalon+(s>0?.5:0))%1,f=clamp(2*q-1);
        const apoyo=.5-2*q+2*ease(f),aire=sin(pi*f);
        const q2=(q+.5)%1,f2=clamp(2*q2-1),agarrar=3.0+.5-2*q2+2*ease(f2);
        xx=lerp(xx,s*.108,climb);
        zz=lerp(zz,(escaleraAgua?.188:.239)+fondo*apoyo-(trajePuesto?.067:.085)-.094*aire,climb);
        yy=lerp(yy,talon+(bola?.022:barra?-.004:.008)+peldaño*apoyo+.018*aire,climb);
        pitch=lerp(pitch,.162*aire,climb);
        manoY=agarrar*peldaño-.013+.036*sin(pi*f2);
        manoZ=.23+fondo*agarrar-(barra?0:.069)-.084*sin(pi*f2);
      }
      let X=xx-hip.position.x,Z=zz-hip.position.z;
      let forward=cx*Z+sx*X,side=cx*X-sx*Z-s*.092;
      const down=max(.03,hip.position.y-yy);
      // Al girar, el apoyo también se aleja hacia el costado. Conservar
      // flexión en ambas direcciones sin cambiar la cota de la suela.
      if(trans.peso&&down<.402){
        const radio=Math.sqrt(.402**2-down*down),alcance=Math.hypot(side,forward);
        const borde=min(.031,radio*.16);
        if(alcance>radio-borde){
          const suave=radio-borde+borde*Math.tanh((alcance-radio+borde)/borde);
          const recorte=lerp(1,suave/alcance,trans.peso);
          side*=recorte;forward*=recorte;
        }
      }
      const height=Math.hypot(down,side);
      // Al final del balanceo, reservar flexión en la rodilla. La planta
      // mantiene su altura y el paso se recoge antes de bloquear la pierna.
      if(onGround&&active>.01&&height<.4&&trans.peso<1){
        const limite=Math.sqrt(.402**2-height**2),margen=min(.033,limite*.16);
        const exceso=Math.abs(forward)-limite+margen;
        if(exceso>0)forward-=Math.sign(forward)*active*(1-trans.peso)*(exceso-margen*Math.tanh(exceso/margen));
      }
      const dist=Math.hypot(height,forward);
      const bend=Math.acos(max(-1,min(1,(dist*dist-.218**2-.188**2)/(.436*.188))));
      let thighX=-Math.atan2(forward,height)-Math.atan2(.188*sin(bend),.218+.188*cos(bend));
      let thighZ=Math.atan2(side,down),k=bend,anklePitch=pitch-thighX-k,ankleRoll=-thighZ+(grounded&&!swim&&!accion?Math.atan(state.peralte||0):0);
      // Posturas de vuelo, patada, baile y asiento superpuestas al paso.
      thighX=lerp(thighX,s<0?-.47-(.52+.29*impulso)*up:(.36+.28*impulso)*up-.29,saltoPierna);
      k=lerp(k,s<0?.59+.36*up:(.68+.283*impulso)*up+.43,saltoPierna);
      thighX=lerp(thighX,.236+.19*s+.124*sin(t*5+s),alas);
      k=lerp(k,.49-.22*s+.106*sin(t*5+s),alas);
      thighZ=lerp(thighZ,s*(.12+.05*float),piernasAire);
      anklePitch=lerp(anklePitch,.19*s+.115*up,piernasAire);ankleRoll*=flat;
      thighX=lerp(thighX,.51+.57*strokeMotion+.32*s*sin(swimPhase*2),water);
      k=lerp(k,.49-.26*strokeMotion+.19*s*sin(swimPhase*2-1.1),water);
      thighZ=lerp(thighZ,s*.143,water);anklePitch=lerp(anklePitch,.26,water);
      thighX=lerp(thighX,-1.49-.196*slope+.19*ride,sentado);
      thighZ=lerp(thighZ,s*.149,sentado);
      k=lerp(k,lerp(1.46+.15*s*sin(t*3)-.77*max(ride,0),.119+.093*s*sin(t*6),slope),sentado);
      anklePitch=lerp(anklePitch,-.05-.36*slope-.24*max(ride,0),sentado);
      if(accion?.ride?.id==='azul'&&sentado){
        // El tobogán tiene suelo hasta la boca de salida. Estirar los pies
        // mientras baja la cadera, antes de que arranque el deslizamiento.
        const extender=ease(sentado/.79)*(1-slope)
        thighX=lerp(thighX,-1.911,extender)
        k=lerp(k,.552,extender)
        anklePitch=lerp(anklePitch,-.079,extender)
      }
      if(water>.001){
        const doblar=max(mar.ovillo,mar.vuelta)
        thighX=lerp(thighX,-1.23+s*.21,doblar)
        k=lerp(k,1.81+s*.184,doblar)
        thighX=lerp(thighX,1.317+.055*s*sin(3*swimPhase),mar.flecha)
        k=lerp(k,.135,mar.flecha);anklePitch=lerp(anklePitch,-.83,mar.flecha)
      }
      if(poste){
        const apretar=poste*(1-ease((aparato.bajada-.886)/.114))
        thighX=lerp(thighX,-1.195+s*.127,apretar);k=lerp(k,1.436+s*.165,apretar);
        thighZ=lerp(thighZ,s*.127,apretar);
        anklePitch=lerp(anklePitch,-.264,apretar);ankleRoll=lerp(ankleRoll,-thighZ,apretar)
      }
      if(accion?.hamaca||salidaSilla?.hamaca){
        thighX=lerp(thighX,-1.709,sentado);k=lerp(k,.25+.016*breath,sentado);anklePitch=lerp(anklePitch,-.382,sentado)
      }
      if(state.seatedSwing){
        const extension=signed(ritmoCadena+.36*ride)
        thighX-=rest*(.297*extension+.152*empuje)
        k=lerp(k,clamp(.634-.47*extension-.124*empuje)*1.842+.102,rest)
        anklePitch-=rest*(.178*empuje+.245*extension)
      }
      if(rock){
        // Reposapiés y empuñadura giran alrededor del asiento.
        const frente=.25*cos(ang)-.206*sin(ang)-.052;
        const bajo=.113+.25*sin(ang)+.206*cos(ang)-.033-talon;
        const alto=Math.hypot(bajo,.078);
        const rodilla=Math.acos(signed((frente**2+alto**2-.218**2-.188**2)/(.436*.188)));
        const pierna=-Math.atan2(frente,alto)-Math.atan2(.188*sin(rodilla),.218+.188*cos(rodilla));
        thighX=lerp(thighX,pierna,juego);k=lerp(k,rodilla,juego);
        thighZ=lerp(thighZ,s*Math.atan2(.078,bajo),juego);
        anklePitch=lerp(anklePitch,ang-pierna-rodilla,juego);ankleRoll=lerp(ankleRoll,-thighZ,juego);
        manoY=.203*cos(ang)-.277*sin(ang);
        manoZ=.277*cos(ang)+.203*sin(ang)-.123;
      }
      thighX-=bounce*(.486+.27*s*joy);k+=bounce*(.793+.31*s*joy);
      if(s>0){thighX+=windup*.49-shoot*1.29;k+=windup*.97+.51*shoot*(1-ease((clock-.21)/.15));anklePitch+=.21*shoot}
      thigh.rotation.set(thighX,0,thighZ,'ZXY');
      // El pedaleo resuelve la rodilla en tres ejes. Restituir la bisagra
      // completa en todas las posturas a pie, incluso al soltar R en parado.
      knee.rotation.set(k,0,0,'XYZ');
      ankle.rotation.set(anklePitch,s*.09-hip.rotation.y+(limb.pin?signed(delta(limb.pin.a-a))*.42:0)+giroPie,ankleRoll,'ZXY');
      // Compensar la rotación completa de muslo y rodilla. La suela no
      // debe girar sobre el suelo al desplazar la cadera lateralmente.
      if(max(active,trans.peso)>.001&&libre>.001){
        const pieYaw=s*.065+pie.giro+(limb.pin?signed(delta(limb.pin.a-a))*.42:0);
        const transversal=Math.atan(state.peralte||0);
        planoPie.set(pitch,pieYaw,transversal,'YXZ');
        pieMundo.setFromEuler(planoPie);
        invHip.copy(hip.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).invert();
        ankle.quaternion.slerp(pieMundo.premultiply(invHip),max(active,trans.peso)*libre);
      }
      // Brazos contralaterales, impulso desde el hombro y retraso del codo y la muñeca.
      const brazoFase=tau*u+.77*run;
      const reach=cos(brazoFase-.235),trail=sin(brazoFase-.48);
      // Un brazo más suelto, el de la pulsera algo recogido. El codo
      // adelanta la curva al correr y la muñeca termina el gesto.
      const ladoLibre=s<0?.96:1.04;
      let ax=.059+amplitud*active*(reach*ladoLibre*(.405+.282*run+.046*paso.sube)+.093+.222*run)+.021*breath+.02*s*float,
          az=s*(.158+.018*float+.054*active+.022*run)+.069*lean,
          ex=-.159-active*(.164+.747*run-.117*trail+.034*s+.061*paso.sube),ez=-s*.061,
          wristX=.048+.109*active*sin(brazoFase-.738),wristZ=s*(.061+.063*active*reach);
      ax+=jump*(-.56-up*.61+s*(.24+.19*impulso))+.18*shock+.344*flex+.175*brake;
      az+=s*(.183*Math.abs(trans.giro)+.32*alzarse+(planeado?.44:0)*shock);
      ax-=.167*trans.giro*s;
      az+=s*(jump*(.671+(1-up)*.57)+.26*shock+.23*brake);
      ax-=rest*(.67-.11*ride);az-=s*.208*rest;ex-=.31*rest;
      const grip=state.seatedSwing?rest:0;
      ax=lerp(ax,-1.23,grip);az=lerp(az,s*.39,grip);ex=lerp(ex,-1.21,grip);
      ax+=s*(windup*.66-shoot*.73);az+=s*(windup*.62+shoot*.74);
      ax=lerp(ax,-.83+.172*s*sin(clock*9),wash);az=lerp(az,-s*.309,wash);
      ex=lerp(ex,-.88+.23*s*sin(clock*9+.45),wash);ez=lerp(ez,-s*.305,wash);
      ax=lerp(ax,-1.98+.37*s*sin(clock*6),shower);az=lerp(az,s*.82,shower);
      ex=lerp(ex,-1.02,shower);ez=lerp(ez,-s*.4,shower);
      if(s===-1){
        ax=lerp(ax,-.68,collect);az=lerp(az,.17,collect);ex=lerp(ex,-.057,collect);
        const tempo=greetClock,oscila=tempo*10.34+.42*sin(tempo*4.85),salute=sin(oscila+.1);
        ax=lerp(ax,-.427+.074*sin(greetClock*5),hello);
        az=lerp(az,-1.602+.131*salute,hello);
        ex=lerp(ex,-.329,hello);ez=lerp(ez,-.774+.284*sin(oscila-.69),hello);
        wristZ=lerp(wristZ,-.18+.313*sin(oscila-1.144),hello);
        ax=lerp(ax,0,glide);az=lerp(az,-1.837,glide);
        ex=lerp(ex,-.142,glide);ez=lerp(ez,-.047,glide);
      }else{
        ax+=sip*(.123+.076*sin(clock*2.83));
        az+=sip*.092;ex-=sip*.226;
        ax=lerp(ax,.42,glide);az=lerp(az,1.17+.099*float,glide);
        ex=lerp(ex,-.45,glide);
      }
      az=lerp(az,s*(.124+.068*sin(t*5+s)),slope);
      ax=lerp(ax,-1.05+.125*sin(t*4+s),slope);ex=lerp(ex,-.47,slope);
      az=lerp(az,s*1.41-.245*sin(4*t+.26),balance);
      ax=lerp(ax,-.533+.19*s*sin(t*3),balance);ex=lerp(ex,-.266,balance);
      wristZ=lerp(wristZ,s*(.14+.089*cos(t*5+s)),balance);
      az=lerp(az,s*(1.49+.54*s*beat+.39*joy),yay);
      ez=lerp(ez,s*(.42+.44*sin(clock*10-.6)),yay);
      ax=lerp(ax,-.47+.461*joy*s,yay); ex=lerp(ex,-.58-.15*beat,yay);
      wristZ+=.27*yay*sin(clock*10-1.2);
      // En el agua, la mano sale por el costado, entra por delante
      // y vuelve hacia la cadera. En reposo se mantiene a flote remando.
      const pull=cos(swimPhase)*s,recover=max(0,-sin(swimPhase)*s);
      ax=lerp(ax,lerp(-.947-.27*cos(t*3),-1.693-1.226*pull,strokeMotion),water);
      az=lerp(az,s*lerp(1.11+.42*sin(t*3),.621+1.019*recover,strokeMotion),water);
      ex=lerp(ex,-.42-.68*recover,water);ez=lerp(ez,-s*.31,water);
      wristX=lerp(wristX,-.3+.38*pull,water);
      if(water>.001){
        const linea=mar.flecha
        ax=lerp(ax,-3.067,linea);az=lerp(az,-.273*s,linea)
        ex=lerp(ex,-.133,linea);ez=lerp(ez,-.137*s,linea)
        ax=lerp(ax,-1.492+s*.425,mar.vuelta)
        az=lerp(az,.969*s,mar.vuelta)
      }
      az+=s*(.481*mar.recuperar+.134*frio)
      ex-=.25*frio
      let ay=0;
      if(volar){
        ax=lerp(ax,-2.62+.095*s,volar);az=lerp(az,s*.628,volar)
        ex=lerp(ex,-.263,volar);ez=lerp(ez,-s*.302,volar)
      }
      if(rock||climb>.0001||grip||poste){
        const objetivo=poste||grip||(rock?juego:climb),px=upper.rotation.x;
        if(grip){manoY=.529+.034*s;manoZ=-.123}
        if(poste){manoY=.718+.076*s+.035*sin(pi*aparato.bajada);manoZ=.302}

        // En la piscina el agarre recorre dos pasamanos de acero
        // a 61 cm de separación. En el parque se coge el propio travesaño.
        const lateral=!rock&&!grip&&!poste&&escaleraAgua;
        if(lateral){
          const curva=ease((pos.y+.14)/.28);
          manoZ=.19+.057*curva;
          manoY=min(.862-pos.y,manoY);
        }
        const Y=manoY-hip.position.y-upper.position.y,Z=manoZ-hip.position.z;
        const dy=Y*cos(px)+Z*sin(px)-.336,frente=Z*cos(px)-Y*sin(px);
        const lateralX=poste?-.132:grip?.094:lateral?.126:0;
        const dz=lateralX?Math.hypot(lateralX,frente):frente;
        if(lateralX)ay=objetivo*Math.atan2(lateralX*s,frente);
        const codo=Math.acos(signed((dy*dy+dz*dz-.192**2-.19**2)/(.384*.19)));
        ax=lerp(ax,-Math.atan2(dz,-dy)+Math.atan2(.19*sin(codo),.192+.19*cos(codo)),objetivo);
        ex=lerp(ex,-codo,objetivo);az=lerp(az,grip||poste?0:s*.041,objetivo);ez=lerp(ez,grip||poste?0:-s*.091,objetivo);
        wristZ*=1-objetivo;wristX=lerp(wristX,.12,objetivo);
      }
      if(state.activa?.deporte){
        const {gesto=0,carga=0,type}=state.activa,tenis=type==='tenis'
        if(s<0){
          ax=(tenis?-.48:-.32)+carga*.89-gesto*1.41
          az=tenis?-.92+.69*gesto:-.23;ay=tenis?-.38+gesto*.81:0
          ex=tenis?-.62:-.24+.15*carga-.32*gesto;ez=.06;wristX=0;wristZ=tenis?-.29:0
        }else{az=.28+.38*gesto;ax=-.46*carga+.29*gesto;ex=-.39}
      }
      arm.rotation.set(ax,ay,az,'YXZ');
      fore.rotation.set(ex,0,ez);
      wrist.rotation.set(wristX,s<0?hello*1.455:0,wristZ);
      sostener(limb);
      if(secarse>.001){
        arm.rotation.z+=s*.735*secarse;arm.rotation.x-=secarse*(.39+.113*sin(t*29+s));
        fore.rotation.x-=secarse*(.32+.219*sin(t*31+s));wrist.rotation.x+=.516*secarse*sin(t*33+s);
      }
      if(water>.45&&!climbing){
        limb.palma.geometry=limb.punos.agua
        wrist.rotation.x-=1.324
        if(mar.flecha)tocar(limb,mar.flecha,.238*s,depth-.094,.607,.065,-s*.29)
        if(mar.brazo===s){
          // Punto real de entrada de los dedos en coordenadas del mundo.
          ayuda.set(0,.005,.089).applyQuaternion(wrist.quaternion).add(wrist.position)
            .applyQuaternion(fore.quaternion).add(fore.position)
            .applyQuaternion(arm.quaternion).add(arm.position)
            .applyQuaternion(upper.quaternion).add(upper.position)
            .applyQuaternion(hip.quaternion).add(hip.position)
            .applyQuaternion(root.quaternion).add(root.position)
          mar.x=ayuda.x;mar.z=ayuda.z
        }
      }
      if(limpiar&&s<0){
        // Recorrer la lente de dentro hacia fuera con las yemas.
        ayuda.set(-.034-.155*mar.pasada,.148+.034*sin(pi*mar.pasada),.314-.06*mar.pasada)
         .applyQuaternion(head.quaternion).add(head.position)
         .applyQuaternion(upper.quaternion).add(upper.position)
         .applyQuaternion(hip.quaternion).add(hip.position)
        tocar(limb,limpiar,ayuda.x,ayuda.y-.079,ayuda.z-.049,-.958)
        if(limpiar>.38)limb.palma.geometry=limb.punos.agua
      }
      if(state.cesta&&s<0){
        tocar(limb,1,-.369,.738+.017*sin(t*5),.126,-.17)
        limb.palma.geometry=limb.punos.barra
      }
      if(state.recoger&&s>0){
        tocar(limb,state.recoger,.253,.973,.295,-.19)
        limb.palma.geometry=limb.punos.pinza
      }
      if(state.cobrar&&s>0){
        tocar(limb,state.cobrar,.26,1.109,.296,-.3)
        limb.palma.geometry=limb.punos.pinza
      }
      if(bandeja&&agarre>.001){
        // El apoyo sale de los bordes de la bandeja en el mundo.
        const dx=bandeja.x-pos.x,dz=bandeja.z-pos.z,g=bandeja.a-a
        const x=dx*c-dz*d+s*.206*cos(g)-.275*sin(g)
        const z=dx*d+dz*c-s*.206*sin(g)-.275*cos(g)
        tocar(limb,agarre,x,bandeja.y-pos.y+.033,z,0,g)
        if(agarre>.42)limb.palma.geometry=limb.punos.borde
        if(s>0&&atencion>.001){
          const arco=sin(pi*atencion)
          tocar(limb,atencion,.381,.897+.062*arco,.237-.049*arco,0)
          if(atencion>.32)limb.palma.geometry=limb.punos.pinza
        }
      }
      if((grip||poste||rock||climb>.51)&&!bandeja)limb.palma.geometry=limb.punos.barra
      if(escaleraAgua&&climb>.001&&accion?.type==='ladder'){
        // La parte alta del arco vuelve hacia las baldosas. Desplazar el
        // apoyo por la curva según la altura a la que ha llegado cada mano.
        const h=min(.891,max(-.14,pos.y+manoY))
        const carril=-.172+.207*ease((h-.554)/.37)
        tocar(limb,climb,s*.305,h-pos.y,carril-accion.borde-.029,.065)
      }
      if(grip){
        tocar(limb,grip,s*.273,.484+.033*s,-.151,.04)
      }
      if(palmaAzul){
        tocar(limb,palmaAzul,s*.236,.067+.056*empujar,-.037-.098*empujar,.294)
        if(palmaAzul>.42)limb.palma.geometry=limb.punos.agua
      }
      if(ventana&&s>0){
        tocar(limb,ventana,.214,.536,.258,.234)
        if(ventana>.46)limb.palma.geometry=limb.punos.agua
      }
      if(aparato?.palo){
        const cerrar=s>0?aparato.derecha:aparato.izquierda
        const avance=sin(pi*aparato.bajada)
        tocar(limb,cerrar,s*.068,.757+.067*s-.031*avance,.261,0)
        if(cerrar>.47)limb.palma.geometry=limb.punos.poste
      }
      if(action==='nudillos'&&s<0){
        const k=ease(clock/.297)*ease((1.23-clock)/.36)
        const golpe=Math.exp(-((clock-.468)**2)/.0025)+Math.exp(-((clock-.731)**2)/.0025)
        tocar(limb,k,-.175,.94,.226+.139*golpe,0)
        if(k>.3)limb.palma.geometry=limb.punos.poste
      }
      if(pulsar&&s>0){
        const dx=campana.x-pos.x,dz=campana.z-pos.z
        const retirar=ease((clock-.741)/.232)
        const paso=sin(pi*retirar)
        tocar(limb,pulsar,dx*c-dz*d+.025+.11*retirar,campana.y-pos.y+.015-hundir(clock)+.056*paso-.115*retirar,dx*d+dz*c-.107-.243*retirar,0)
        if(pulsar>.34)limb.palma.geometry=limb.punos.indice
      }
      if(lav)manosAlGrifo(limb,lav,lava);
      if(ban)manosEnLaDucha(limb,ban,moja);
      if(bar)manosAlBarco(limb,bar,bota);
      if(sed)manosAlAgua(limb,sed,bebe);
      if(accion?.coche){
        const peso=accion.agarre||0,h=.742+.067*sin(5.42*accion.t+.43)
        tocar(limb,peso,s*.047-.037,h,.271+s*.027,-1.23,-s*.145)
        if(peso>.4)limb.palma.geometry=limb.punos.barra
      }
      if(s>0&&reajuste>.001){
        const a=trajePuesto?.216:pajaPuesta?.313:.244,h=trajePuesto?.142:pajaPuesta?.119:.039;
        ayuda.set(a,h,trajePuesto?.154:pajaPuesta?.228:.136).applyQuaternion(head.quaternion).add(head.position)
         .applyQuaternion(upper.quaternion).add(upper.position).applyQuaternion(hip.quaternion).add(hip.position);
        tocar(limb,reajuste,ayuda.x+.016,ayuda.y-.061,ayuda.z+.022,-2.945);
      }
      if(recogerBici){
        const k=s<0?agarrar:ease((clock-.32)/.435);
        const x=(241.87-pos.x)*c-(253.18-pos.z)*d;
        tocar(limb,k,x+(s<0?(clock<.35?.232:lerp(.232,-.235,ease((clock-.35)/.395))):.235),.807,.238,-1.456);
      }
      if(s<0&&action==='pick'){
        const anticipo=ease(clock/.279)*ease((1.11-clock)/.377);
        tocar(limb,anticipo,-.088,.274+.078*sin(clock*5),.385,-.493);
      }
      // Centro efectivo de la suela para las sombras y la comprobación de alturas.
      limb.sole.set(0,-talon,.03).applyQuaternion(ankle.quaternion).add(ankle.position)
        .applyQuaternion(knee.quaternion).add(knee.position).applyQuaternion(thigh.quaternion)
        .add(thigh.position).applyQuaternion(hip.quaternion).add(hip.position)
        .applyQuaternion(balanceo.quaternion).add(balanceo.position)
        .applyQuaternion(root.quaternion).add(root.position);
    }
    moverGrabadora(dt,state)
    const amiga=state.amiga
    if(amiga){
      const {pecho,palma,acento,baja,ver}=amiga
      head.rotation.x+=.082*pecho-.064*palma+.531*ver
      head.rotation.z+=.128*palma-.095*pecho
      head.rotation.y-=.252*ver
      upper.rotation.x+=.079*pecho+.088*ver
      upper.rotation.y+=.148*palma
      upper.rotation.z+=.049*palma-.045*pecho
      tocar(conReloj,pecho,-.074,.832,.178,-1.621,1.016)
      tocar(conReloj,palma,-.344-.059*acento,(baja?.851:1.027)+.027*acento,.197,-2.856+.267*acento,1.36)
    }
    const toma=state.activa?.retrato
    const posar=toma?pulso(toma.t,1.44,2.25,3.054,3.719):0
    if(toma){
      const alegre=toma.inclinar
      const giro=sin((toma.t-2.37)*11.3)
      head.rotation.z+=.082*posar-.097*alegre
      upper.rotation.z+=.048*posar+.069*alegre
      tocar(conReloj,posar,-.341-.027*giro,1.029+.021*giro,.183,-2.747+.204*giro,1.36)
    }
    abrirMano(Math.max(hello,amiga?.abierta||0,posar));
    pole.visible=glide>.425;
    if(pole.visible){
      pole.position.set(0,-.176,0).applyQuaternion(hand.quaternion).add(hand.position)
        .applyQuaternion(hand.parent.quaternion).add(hand.parent.position);
      pole.rotation.set(.102+.047*sin(t*3),0,-.117+.028*sin(t*2.5)+lean*.18);
      const open=suave(clamp(glide*1.11));
      canopy.scale.set(open,1.45-.45*open+.021*sin(t*5),open);
      pole.scale.setScalar(suave(clamp((glide-.42)*2)));
    }
  
    if(transito)mezclarPostura(dt,state,talon);
    vestuario(t,dt,state);
    return contact;
  }
  update(0,0,{});
  return {root,update,limbs,head,reset,ladoGiro:pasos.ladoGiro,sombrero,camiseta,get swimPhase(){return swimPhase}};
}
