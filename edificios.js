import {montarPizzeria} from './pizzeria.js'
import {crearLavacoches} from './lavacoches.js'
import {salaJonas,muralJonas} from './jonas.js'
import {sala,ciber,salidaPatio,futbolines,billares,pcs,porches,puertaJonas} from './patio.js'
import {equiparMercado} from './mercado.js'
import {aparcamiento} from './motos.js'
import {tapaVista} from './entradas.js'
import {escalonarInstancias,tamano} from './detalle.js'
import * as T from 'three';
import {roads,lots} from './model.js';

// Ballena Alegre. La posición y las dimensiones son una lectura de la ortofoto.
// Los detalles parten de las fotos de 2005 y de los panoramas del propio camping.
// La planta interior que queda fuera de las fotos es una interpretación jugable.
const {PI:pi,cos,sin,abs,min,max}=Math;
const white=0xfff6df, metal=0x9ca6a2,alum=0xc5cfc4, dark=0x243b40, iron=0x424946,
  teal=0x258579,blue=0x1b477d,sky=0x73c6da,mist=0xccdbda,beige=0xe6cf9e,
  red=0xc44131,orange=0xf47d23,lemon=0xffc42c,grass=0x50773b,
  oak=0xb57d45,wood=0x81482b,brick=0xb56f4c,rose=0xb95454,cream=0xf2e5ca;
const colors=[red,sky,lemon,orange,teal,white,blue,0xa84b77,0x82a34e];
const paint=n=>typeof n==='number'?'#'+n.toString(16).padStart(6,'0'):n;
function canvas(w,h){
  const ca=document.createElement('canvas');ca.width=w;ca.height=h;
  const g=ca.getContext('2d'), tex=new T.CanvasTexture(ca);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return {g,tex};
}
import {escaparate} from './acabados.js'
export function crearEdificios(scene){
  let seed=147;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const walls=[], roofs=[], doors=[];
  const base=new T.Group();base.name='Servicios de la entrada';scene.add(base);
  const solid=new T.MeshLambertMaterial({emissive:0x090806});
  const light=new T.MeshBasicMaterial({toneMapped:false});
  const glass=new T.MeshLambertMaterial({transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
  escaparate(glass,scene)
  const club=new T.MeshBasicMaterial({toneMapped:false});
  const shapes={box:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,12),cup:new T.CylinderGeometry(.5,.38,1,10),
    bulb:new T.SphereGeometry(.5,6,4),leaf:new T.IcosahedronGeometry(.5,0)};
  const map=new Map(), patches=new Map(), ctx=canvas(2048,2048);
  const signs=new T.MeshBasicMaterial({map:ctx.tex,toneMapped:false});
  const workM=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),e=new T.Euler();
  let X=0,Z=0,A=0, owner=base;
  const xx=(x,z)=>X+x*cos(A)-z*sin(A), zz=(x,z)=>Z+x*sin(A)+z*cos(A);
  function frame(x,z,a,fn){
    const u=X,n=Z,b=A;
    const px=xx(x,z), pz=zz(x,z);
    X=px;Z=pz;A+=a;fn();X=u;Z=n;A=b;
  }
  function matrix(x,y,z,w,h,d,a=0,rx=0,rz=0){
    return workM.compose(v.set(xx(x,z),y,zz(x,z)),
      q.setFromEuler(e.set(rx,-(a+A),rz,'YXZ')),sc.set(w,h,d));
  }
  function obj(kind,x,y,z,w,h,d,c,a=0,rx=0,rz=0,mat=solid){
    const pane=owner.pane;
    const k=kind+'_'+mat.id+'_'+(pane?'puertas':owner.id)+'_'+(!pane&&mat===solid&&owner===base?Math.floor(xx(x,z)/23)+128*Math.floor(zz(x,z)/23):0);
    if(!map.has(k))map.set(k,{kind,owner:pane?base:owner,mat,list:[]});
    map.get(k).list.push([matrix(x,y,z,w,h,d,a,rx,rz).clone(),c,tamano(Math.abs(w),Math.abs(h),Math.abs(d)),pane]);
  }
  function box(...args){obj('box',...args)}
  function cyl(x,y,z,r,h,c,rx=0,rz=0,mat=solid){obj('round',x,y,z,2*r,h,2*r,c,0,rx,rz,mat)}
  function beam(x,y,z,w,h,d,c,a=0,mat=light){box(x,y,z,w,h,d,c,a,0,0,mat)}
  function hit(x,z,w,d,h=3.45,a=0){walls.push([xx(x,z),zz(x,z),w,d,A+a,h])}
  function block(x,z,w,d,h,c,a=0){
    box(x,h/2+.065,z,w,h,d,c,a);hit(x,z,w,d,h+.065,a);
  }
  function quad(mat,x,y,z,w,h,a=0,u=0,v0=0,W=1,H=1,rx=0){
    const k=mat.id+'_'+owner.id;
    if(!patches.has(k))patches.set(k,{owner,mat,pos:[],uv:[]});
    const {pos,uv}=patches.get(k);
    const m=matrix(x,y,z,w,h,1,a,rx);
    for(const i of [0,1,3,3,2,0]){
      const r=i&1,t=i>>1;
      v.set(r-.5,t-.5,0).applyMatrix4(m);
      pos.push(v.x,v.y,v.z);uv.push(u+r*W,v0+t*H);
    }
  }
  // Atlas único para rótulos, hojas de horarios y gráficas.
  let U=0,V=0,row=0;
  const entries=new Map();
  function label(x,y,z,w,h,title,bg=blue,fg=white,a=0,draw=null,pixels=0){
    const key=title+'_'+bg+'_'+fg+'_'+Math.round(w/h*10)+'_'+pixels;
    if(!entries.has(key)){
      const bw=pixels||min(344,max(81,title.length*17)), bh=min(356,max(24,Math.round(bw*h/w)));
      if(U+bw+4>2048){U=0;V+=row+4;row=0}
      if(V+bh>2047)return;
      const g=ctx.g;g.save();g.translate(U+1,V+1);
      g.fillStyle=paint(bg);g.fillRect(-1,-1,bw+2,bh+2);g.fillStyle=paint(fg);
      if(draw)draw(g,bw,bh);
      else {
        const lines=title.split('\n'), k=bh/lines.length;
        g.font='900 '+Math.round(min(k*.78,bw/max(1,...lines.map(s=>s.length))*1.47))+'px Arial, sans-serif';
        g.textAlign='center';g.textBaseline='middle';
        lines.forEach((s,j)=>g.fillText(s,bw*.5,k*(j+.53),bw*.95));
      }
      g.restore();
      entries.set(key,[(U+1)/2048,1-(V+1+bh)/2048,bw/2048,bh/2048]);
      U+=bw+4;row=max(row,bh);
    }
    quad(signs,x,y,z,w,h,a,...entries.get(key));
  }
  function texture(fn){
    const {g,tex}=canvas(256,256);fn(g);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    return new T.MeshLambertMaterial({map:tex,emissive:0x0b0907});
  }
  const clay=texture(g=>{
    g.fillStyle='#755342';g.fillRect(0,0,256,256);
    for(let j=0;j<20;j++)for(let i=-1;i<5;i++){
      const left=i*64+(j%2)*32;
      g.fillStyle=pick(['#b77957','#c07e5d','#ac6648','#a66146','#995839','#ba7853']);
      g.fillRect(left,j*12.8,62.9,11.44);g.fillStyle='#ffddb838';g.fillRect(left,j*12.8,62.9,1);
    }
    for(let i=0;i<1250;i++){
      g.fillStyle=i%2?'#ffffff18':'#1f051520';g.fillRect(rnd()*256,rnd()*256,2,1.3);
    }
  });
  const tile=texture(g=>{
    g.fillStyle='#6780a4';g.fillRect(0,0,256,256);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      g.save();g.translate(64+i*128,64+j*128);
      g.strokeStyle='#e3ece1';g.lineWidth=2;g.strokeRect(-64,-64,128,128);
      for(const size of [10,23,50,59]){
        g.beginPath();g.arc(0,0,size,0,pi*2);g.stroke();
      }
      for(let k=0;k<12;k++){
        g.rotate(pi/6);g.beginPath();g.ellipse(36,0,12,6,0,0,pi*2);g.fillStyle='#a5bbd3';g.fill();g.stroke();
        g.fillStyle='#ece5d2';g.fillRect(13,-2,5,4);
      }
      g.restore();
    }
  });
  const pavements=new Map();
  function floor(x,z,w,d,c=cream,s=1.5,y=.079){
    if(!pavements.has(c))pavements.set(c,texture(g=>{
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        g.fillStyle=paint(c);g.fillRect(64*i,64*j,64,64);
        g.fillStyle='rgba(70,42,25,'+rnd()*.043+')';g.fillRect(64*i,64*j,64,64);
        g.strokeStyle='rgba(40,34,24,.21)';g.lineWidth=1.1;g.strokeRect(64*i,64*j,64,64);
      }
    }));
    quad(pavements.get(c),x,y,z,w,d,0,0,0,w/s,d/s,-pi/2);
  }
  function bricks(x,z,w,h=3.25,a=0,baseY=.075){
    quad(clay,x,baseY+h/2,z,w,h,a,0,0,w/1.76,h/1.24);
  }
  function tiles(x,z,w,h=1.91,a=0){quad(tile,x,.076+h/2,z,w,h,a,0,0,w/.76,h/.76)}
  function metalRoof(x,z,w,d,h,color=0xc9bb9e,rib=true,disco=false){
    const roof=new T.Group();base.add(roof);
    roofs.push({roof,x:xx(x,z),z:zz(x,z),w,d,h,a:A});owner=roof;
    box(x,h,z,w+.52,.198,d+.54,color);
    box(x,h-.132,z,w+.44,.081,d+.43,disco?0x251e33:white);
    if(rib) for(let j=-w/2;j<=w/2;j+=.326)box(x+j,h+.107,z,.037,.036,d+.49,color);
    for(const s of [-1,1]){
      box(x,h-.082,z+s*(d/2+.244),w+.6,.295,.084,white);
      box(x+s*(w/2+.244),h-.082,z,.084,.295,d+.49,white);
    }
    for(let j=-d/2+1.09;j<d/2;j+=3.14) {
      box(x,h-.247,z+j,w,.191,.117,disco?0x231e32:white);
      for(let k=-w/2+1.8;k<=w/2-.94;k+=4.2){
        if(disco){
          box(x+k,h-.343,z+j,.418,.191,.212,dark);
          beam(x+k,h-.449,z+j,.329,.038,.13,pick([sky,rose,lemon]),0,club);continue;
        }
        box(x+k,h-.343,z+j,1.452,.064,.186,alum);
        for(const s of [-1,1])beam(x+k,h-.389,z+j+s*.056,1.39,.033,.039,0xffffef);
      }
    }
    owner=base;return roof;
  }
  function mullion(x,z,h=3.19){
    box(x,h*.5+.076,z,.134,h,.142,white);
    box(x,.214,z,.16,.28,.16,alum);
  }
  function windowRow(x,z,w,n,a=0,sill=.075,wall=true){
    frame(x,z,a,()=>{
      if(wall)hit(0,0,w,.114);
      if(sill>.08){
        box(0,.075+(sill-.075)/2,0,w,sill-.075,.18,brick);
        bricks(0,.093,w,sill-.075);box(0,sill,0,w+.028,.056,.234,cream);
      }
      const top=3.21;
      if(w>10&&sill<1){
       for(let j=0;j<n;j++){
         const dx=w*((j+.5)/n-.5)
         if(j%3!==2){
           box(dx,.829,-.26,.981,.058,.425,cream)
           for(let k=-1;k<=1;k++){
            const h=.29+(k+j+3)%3*.147
            box(dx+k*.267,.858+h/2,-.26,.237,h,.201,[orange,teal,lemon,red][(j+k+4)%4])
            box(dx+k*.267,.961,-.152,.209,.067,.016,white)
           }
         }
         box(dx+.18,2.117,.027,.059,.736,.009,white,0,0,-.53,glass)
       }
      }
      box(0,(top+sill)/2,0,w,top-sill,.037,0x72aebc,0,0,0,glass);
      for(let j=0;j<=n;j++)box(w*(j/n-.5),1.647,0,.069,3.148,.088,white);
      for(const y of [sill+.026,2.52,top])box(0,y,0,w,.063,.099,white);
    });
  }
  // Doble corredera. Los perfiles y sus cierres acompañan a los vidrios.
  // El paso físico libre coincide con los dos montantes de los extremos.
  function door(x,z,w,a=0){
    frame(x,z,a,()=>{
      box(0,2.56,0,w+.19,.166,.167,white);
      box(0,2.493,.123,.241,.077,.081,dark);
      box(0,2.477,.165,.028,.021,.011,red);
      box(0,2.933,0,w,.567,.04,sky,0,0,0,glass);
      box(0,.086,0,w,.011,.214,metal);
      for(const lateral of [-1,1])box(0,.093,lateral*.061,w,.004,.013,iron);
      for(const s of [-1,1]){
        mullion(s*(w+.088)/2,0);
        hit(s*(w+.088)/2,0,.134,.142,3.26);
        const pane=[];owner={pane};
        doors.push({pane,x:X,z:Z,a:A,s,w,offset:0});
        const dx=s*w*.251;
        box(dx,1.299,.106,w/2-.065,2.391,.027,0x78b0bd,0,0,0,glass);
        for(const i of [-1,1]){
          box(dx+i*(w*.25-.034),1.299,.106,.056,2.391,.056,white);
          box(dx,i>0?2.459:.15,.106,w*.497,.098,.062,white);
        }
        cyl(dx,1.319,.144,.139,.014,white,pi/2);
        cyl(dx,1.319,.154,.096,.011,teal,pi/2);
        box(dx,1.319,.162,.116,.024,.009,white);
        // Flecha blanca de apertura sobre la pegatina turquesa, por ambos lados.
        for(const y of [-1,1])box(dx+s*.029,1.319+y*.019,.162,.063,.021,.009,white,0,0,-s*y*.679);
        cyl(dx,1.319,.056,.139,.014,white,pi/2);
        cyl(dx,1.319,.046,.096,.011,teal,pi/2);
        box(dx,1.319,.037,.116,.024,.009,white);
        for(const y of [-1,1])box(dx+s*.029,1.319+y*.019,.037,.063,.021,.009,white,0,0,-s*y*.679);
        box(dx,.293,.106,w*.475,.047,.061,alum);
        owner=base;
      }
    });
  }
  function plant(x,z,size=.8){
    obj('cup',x,.076+size*.24,z,.665*size,.48*size,.665*size,cream);
    cyl(x,.076+size*.467,z,size*.349,.069,white);
    cyl(x,.076+size*.497,z,size*.293,.018,wood);
    for(let j=0;j<12;j++){
      const a=j*2.39,b=.35+(j%5)*.212;
      obj('leaf',x-.392*cos(a)*sin(b)*size,.08+(.49+.392*cos(b))*size,z-.392*sin(a)*sin(b)*size,.152*size,(.887+.25*rnd())*size,.207*size,pick([grass,0x91a638,0x2d764c,0x799142]),a,0,b);
    }
    hit(x,z,.49*size,.49*size,.73);
  }
  function ac(x,y,z){
    box(x,y,z,1.05,.713,.491,0xddd8c9);
    cyl(x+.128,y,z+.25,.273,.022,dark,pi/2);
    for(let j=-4;j<=4;j++)box(x+.128,y+j*.052,z+.265,.541,.012,.011,metal);
    for(const s of [-1,1])box(x+s*.398,y-.4,z,.049,.093,.535,alum);
    box(x-.334,y+.162,z+.254,.17,.06,.015,teal);
  }
  function bench(x,z,w=2.4,a=0){
    frame(x,z,a,()=>{
      for(let i=0;i<4;i++)box(0,.513,(i-1.5)*.129,w,.072,.118,white);
      for(let i=0;i<3;i++)box(0,.7+i*.128,-.23,w,.118,.062,white);
      for(const s of [-1,1]){
        box(s*w*.371,.551,-.231,.055,.952,.07,metal);
        for(const k of [-1,1])box(s*w*.371,.273,.085,.064,.66,.054,metal,0,k*.73);
      }
      hit(0,0,w,.52,1);
    });
  }
  function waste(x,z){
    cyl(x,.565,z,.218,.73,0x236142);
    cyl(x,.939,z,.226,.06,dark);
    cyl(x,.973,z,.175,.023,0x142522);
    for(const s of [-1,1])box(x+s*.212,.535,z,.04,.913,.04,grass);
    hit(x,z,.44,.44,1);
  }
  function railing(x,z,length,a=0){
    frame(x,z,a,()=>{
      let m=Math.ceil(length/1.82);
      for(let i=0;i<=m;i++)cyl(length*(i/m-.5),.556,0,.036,.948,metal);
      for(const y of [.365,.68,1.03])cyl(0,y,0,.031,length+.05,metal,0,pi/2);
      hit(0,0,length,.067,1.058);
    });
  }
  function plano(g,w,h){
    g.scale(w/630,h/350);
    g.fillStyle='#153979';g.fillRect(0,0,630,350);
    g.textAlign='center';g.fillStyle='#ffcf21';g.font='900 22px Arial';g.fillText('Camping & Bungalow Park',315,24);
    g.fillStyle='#fff9e8';g.fillRect(4,33,232,312);
    g.fillStyle='#173c73';g.font='bold 12px Arial';
    ['Vostè es troba aquí','Usted se encuentra aquí','You are here','U bevindt zich hier','Sie befinden sich hier','Vous êtes ici','Lei si trova qui'].forEach((line,i)=>g.fillText(line,122,64+15*i));
    g.fillStyle='#44845e';g.fillRect(14,32,31,45);g.fillStyle='white';g.font='bold 21px Arial';g.fillText('△',29,57);
    g.font='bold 8px Arial';g.fillText('★ ★ ★',29,69);
    for(const [i,t] of ['ADAC','ANWB','QUALITY','EMAS','DTV','CAMPING'].entries()){
      const x=45+73*(i%3),y=195+48*Math.floor(i/3);
      g.fillStyle=pick(['#23517e','#388556','#db9d26']);g.fillRect(x-25,y-17,50,33);
      g.fillStyle='#fffbe7';g.font='bold 9px Arial';g.fillText(t,x,y+3);
    }
    g.font='italic bold 21px Georgia';g.fillStyle='#21477d';g.fillText('La Ballena Alegre',116,309);
    g.font='bold 9px Arial';g.fillText('VILADECANS   ·   BARCELONA',116,327);
    // Foto 138. El cartel impreso usa manchas arboladas, no la delimitación
    // de parcelas navegables. Los dibujos diminutos se indican por color.
    g.fillStyle='#063c74';g.fillRect(239,33,388,312)
    g.save();g.beginPath();g.rect(244,33,380,312);g.clip()
    g.translate(244,33);g.scale(380/360,312/308)
    g.fillStyle='#efe6ab';g.fillRect(0,0,360,308)
    function trazo(p,c,w=0){
      g.beginPath();for(const [x,y] of p)g.lineTo(x,y)
      if(w){g.lineJoin='round';g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.stroke()}
      else{g.fillStyle=c;g.fill()}
    }
    trazo([[18,81],[154,31],[235,-8],[267,-5],[147,54],[18,101]],'#b2b299')
    trazo([[29,92],[240,1]],'#e4ddaa',2)
    for(const pol of [[[37,92],[100,69],[124,74],[134,96]],[[142,67],[198,25],[209,41],[152,89]],[[152,92],[212,62],[223,77]],[[191,26],[233,1],[202,32]]])trazo(pol,'#247044')
    trazo([[17,123],[64,104],[74,94],[130,116],[171,112],[226,98],[232,27],[264,7],[338,2],[348,245],[298,260],[48,253],[5,221],[22,178]],'#254425')
    g.fillStyle='#2d7a47';g.fillRect(87,92,55,47);g.fillRect(139,206,62,47);g.fillRect(297,7,43,59)
    g.fillStyle='#f9e89e';g.fillRect(295,66,45,55)
    g.fillStyle='#c08543'
    for(let i=0;i<8;i++){
      for(let j=0;j<3;j++)g.fillRect(178+i*6,117-i*2.9+j*4,4,3)
      for(let j=0;j<2;j++)g.fillRect(212+i*9,217+i*.9+j*4,7,3)
    }
    let seq=617
    const ru=()=>((seq=(Math.imul(seq,1664525)+1013904223)>>>0)/4294967296)
    for(let i=0;i<1000;i++){
      const x=27+ru()*284,y=117+ru()*123
      if((x<56&&y<130)||(y>201&&x>135&&x<195))continue
      g.fillStyle=['#53682c','#3d612c','#324a23','#6d7735'][i%4]
      g.beginPath();g.arc(x,y,1+ru()*3.4,0,pi*2);g.fill()
    }
    const vias=[[[21,141],[148,142],[169,192],[178,226],[202,242],[298,249]],
      [[139,119],[140,141],[164,120],[226,99],[325,104]],
      [[65,102],[76,159],[94,183],[94,254]],[[115,139],[120,170],[126,194],[128,253]],
      [[253,98],[249,131],[239,208],[234,252]],[[304,101],[304,161],[298,245]],
      [[71,156],[79,177],[77,244]],[[164,198],[187,198],[194,185],[299,195]],
      [[49,115],[36,148],[38,194],[31,233]],
      [[226,96],[220,77],[196,53]],[[233,23],[236,99]],[[249,17],[253,100]],
      [[265,12],[272,99]],[[284,7],[289,106]],[[297,7],[302,66],[325,66]],
      [[307,4],[311,61]],[[324,4],[328,50]],[[297,17],[340,12]],[[299,38],[343,34]],
      [[330,115],[331,226],[336,252]],[[57,229],[334,239]],[[12,213],[150,217]]]
    for(let j=0;j<4;j++)vias.push([[21,151+13*j],[114,154+14*j],[155+j*4,154+14*j]])
    for(let j=0;j<6;j++)vias.push([[149+j*5,126+14*j],[241,133+14*j],[330,136+j*15]])
    for(const [i,p] of vias.entries())trazo(p,'#f1e7a9',i<3?4.1:2.4)
    for(const [x,y] of [[151,203],[163,208],[178,207],[142,233],[176,235],[195,231],[165,104],[295,224],[302,225],[252,223]]){
      g.fillStyle='#c47c4c';g.fillRect(x-5,y-3,10,6)
    }
    g.fillStyle='#66bfca';g.beginPath();g.arc(184,242,7.8,0,pi*2);g.fill()
    for(const [i,[x,y]] of [[91,122],[111,121],[144,126],[83,173],[148,150],[191,187],[236,116],[296,107],[271,53],[305,11],[201,80],[150,239],[155,211],[178,174],[26,177],[52,194],[208,244],[335,200],[326,181],[319,165],[304,224],[111,190],[299,140],[315,152],[166,123],[258,178]].entries()){
      g.fillStyle='#edf0df';g.fillRect(x-4,y-4,9,9)
      g.fillStyle=i%4?'#1762a1':'#207e89';g.fillRect(x-3,y-3,7,7)
      g.fillStyle='#fff9d6';g.fillRect(x,y-2,1.3,5);if(i%3)g.fillRect(x-2,y,5,1.3)
    }
    // Silueta del coche bajo la ducha en el extremo inferior de la manzana.
    g.fillStyle='#175484';g.fillRect(82,129,11,10)
    g.fillStyle='#fffbe3';g.fillRect(84,135,7,2.4);g.fillRect(85,133,5,2)
    g.fillRect(85,130,5,1)
    for(const x of [85,87,89])g.fillRect(x,131.4,1,.96)
    g.fillStyle='#175484';g.fillRect(86,134,3,1)
    for(let i=0;i<7;i++){
      const x=23+i*47;g.fillStyle='#3579ab';g.fillRect(x,263,4,5);g.fillRect(x+6,263,4,5)
      trazo([[x-2,274],[x+5,269],[x+12,274],[x+5,274]],'#94a190')
    }
    const mar=g.createLinearGradient(0,282,0,308)
    mar.addColorStop(0,'#e1ebbe');mar.addColorStop(.4,'#46bcbe');mar.addColorStop(1,'#0b8dba')
    g.fillStyle=mar;g.fillRect(0,282,360,26)
    g.font='bold 11px Arial';g.fillStyle='#fff073';g.fillText('M a r     M e d i t e r r á n e o',180,301)
    g.restore()
    for(const [x,y,r] of [[201,109,8],[393,168,4.7]]){
      g.fillStyle='#e94539';g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()
      g.strokeStyle='#fffbda';g.lineWidth=.9;g.stroke()
    }
  }
  function cards(x,z,rows=3,cols=4){
    const w=cols*.218+.134,h=rows*.188+.168;
    box(x,1.31,z,w,h,.115,wood);
    for(let i=0;i<rows;i++){
      const y=1.313+.188*(i-(rows-1)/2);
      for(let j=0;j<cols;j++){
        const a=x+.217*(j-(cols-1)/2);
        box(a,y,z+.077,.205,.152,.04,ivoryColor);
        const hue=pick([sky,0xfeba7c,0x88cede]);
        box(a,y,z+.101,.184,.131,.009,hue);
        box(a,y-.031,z+.109,.184,.054,.009,pick([teal,blue,0x1e8bb2]));
        cyl(a+.037,y+.031,z+.11,.022,.008,lemon,pi/2);
        if((i+j)%3===1){
          box(a-.045,y+.014,z+.117,.028,.091,.006,white);
          box(a-.045,y+.059,z+.12,.041,.013,.006,red);
        }
      }
      box(x,y-.07,z+.118,w,.02,.025,beige);
    }
    label(x,1.31+h*.5,z+.068,w,.121,'POSTALES  ·  POSTCARDS',teal,white);
  }
  const ivoryColor=0xfff8ec;
  function crt(x,z,y=.976,a=0){
    frame(x,z,a,()=>{
      box(0,y+.045,0,.285,.097,.241,0x998e75);
      box(0,y+.254,0,.434,.359,.414,0xe7dcbf);
      box(0,y+.269,.212,.367,.284,.024,iron);
      beam(0,y+.264,.226,.336,.252,.008,0x327495);
      box(.157,y+.105,.214,.031,.009,.014,grass);
      box(0,y+.017,.351,.441,.037,.164,0xcac1ab);
      for(let j=0;j<4;j++)box(0,y+.039,.299+j*.034,.411,.013,.025,white);
      box(.289,y+.022,.313,.056,.04,.095,white);
      for(let j=0;j<6;j++)box(-.153+j*.025,y+.354,-.208,.009,.08,.008,metal);
    });
  }
  function reception(){
    floor(.45,-5.5,25,11,0xf3dbbc);
    floor(.45,1.69,25,3.376,0xdac6a6,1.07,.075);
    block(.5,-11,25,.171,3.25,white);
    block(-12,-5.5,.181,11,3.25,brick);bricks(-12.093,-5.5,11,3.22,pi/2);
    block(13,-5.5,.181,11,3.25,brick);bricks(13.093,-5.5,11,3.22,-pi/2);
    block(6.23,-5.5,.147,11,3.25,cream);
    block(-6.9,-5.5,.143,11,3.25,white);
    block(-.34,-7.47,13,.131,3.24,cream);
    metalRoof(.5,-5.5,25,11,3.431,0xb3a99a);
    // Dejar tres metros de fondo para Animación y la cocina del puesto.
    block(-3.1,-16.1,18,10,3.225,brick);
    bricks(-3.1,-21.112,18,3.16,pi);
    bricks(-12.11,-16.1,10,3.16,pi/2);
    metalRoof(-1.6,-16.1,21,10,3.388,0x928c7e);
    for(const u of [-7,1])box(u,3.774,-15.71,1.347,.618,1.087,alum);
    // Zona de cajero, distintivos y puerta como en 140 y 1992.
    for(const [a,b] of [[-12,-6.9],[-3.4,1.71]]){
      const x=(a+b)/2,w=b-a;
      block(x,0,w,.192,2.52,brick);bricks(x,.099,w,2.52);
      windowRow(x,0,w,3,0,2.577,false);
      box(x,2.55,0,w,.104,.222,white);
    }
    windowRow(-5.15,0,3.5,3);
    windowRow(5.24,0,1.96,2);
    door(2.992,0,2.499);
    for(const x of [-11.2,-9.6])ac(x,2.37,.319);
    block(-4.22,.177,1.157,.421,1.969,0xb2b4ac);
    box(-4.22,1.503,.393,.927,1.004,.074,dark);
    box(-4.22,1.418,.435,.683,.723,.049,iron);
    beam(-4.243,1.529,.468,.423,.291,.012,0x327699);
    label(-4.22,1.889,.442,.903,.178,'CAJERO  24 h',0x127c9f,white);
    for(let j=0;j<3;j++)for(const s of [-1,1])box(-4.243+s*.26,1.428+.072*j,.47,.047,.035,.02,alum);
    box(-4.24,1.212,.559,.441,.063,.17,alum);
    box(-4.23,1.044,.448,.41,.035,.016,0x111f20);
    box(-.841,2.114,.118,5.08,.361,.084,0x2d2828);
    label(-.841,2.11,.165,4.78,.347,'△   CAMPING    RECEPCION',0x302a2b,white,0,null,520);
    label(-.846,2.631,.174,.532,.656,'△\n✶ ✶ ✶',0x346865,white,0,null,96);
    for(const [i,name] of ['ANWB','ACSI','ADAC','CAMPING','Camping','Camping','EMAS','ADAC','ADAC','ANWB','CAMPING','2005','2002','2003','2004'].entries()){
      const x=-2.461+(i%5)*.81,y=1.622-Math.floor(i/5)*.45;
      const bg=[2,7,8,11].includes(i)?lemon:i===6?teal:white;
      box(x,y,.117,.444,.37,.036,bg);
      label(x,y,.141,.405,.306,name+'\n'+(i<12?'★ ★ ★':'TOURING'),bg,bg===teal?white:blue);
    }
    label(-3.188,1.757,.134,.262,.438,'i',blue,white);
    for(const u of [-6.9,-3.4,1.71,6.21,12.99])mullion(u,.06);
    // Plano mural orientado hacia el vial de entrada.
    block(-10.11,1.69,3.36,.16,2.31,brick);
    bricks(-10.11,1.78,3.36,2.31);
    box(-10.11,1.455,1.806,3.14,1.76,.054,cream);
    label(-10.11,1.455,1.837,3.113,1.728,'mural',cream,blue,0,plano,610);
    for(const s of [-1,1]){mullion(-10.11+s*1.718,1.68);mullion(-10.11+s*1.718,.104)}
    box(-10.11,3.19,.926,3.956,.172,2.141,white);
    for(let j=0;j<7;j++)box(-11.98+j*.618,3.057,.969,.051,.157,2.141,alum);
    // Imágenes 68, 137 y 140. Módulo de acero bajo la visera de la esquina.
    for(const x of [-9.059,-7.719])ac(x,2.526,.306);
    // El icono del teléfono está en el grupo de recepción de la foto 138.
    frame(-8.026,.344,0,()=>{
      box(0,1.435,0,.685,1.44,.207,0x245d91)
      box(0,1.381,.138,.465,.898,.17,alum)
      box(.054,1.632,.234,.236,.093,.017,dark)
      box(.054,1.632,.246,.199,.063,.012,0x8dbd83)
      for(const s of [-1,1]){
        box(s*.337,1.511,.174,.022,1.291,.57,sky,0,0,0,glass)
        box(s*.334,1.509,.454,.034,1.305,.03,blue)
        obj('bulb',-.158,1.468+s*.195,.269,.121,.133,.123,0x173554)
      }
      box(-.162,1.471,.301,.076,.33,.083,blue)
      for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(.011+i*.056,1.479-j*.06,.229,.044,.036,.027,dark)
      for(let i=0;i<22;i++)cyl(-.079+.089*cos(i*.154),1.262-.292*sin(.149*i),.249,.012,.053,iron,0,-i*.149)
      box(0,.84,.226,.706,.041,.506,alum)
      label(0,1.996,.122,.616,.177,'TELÉFONO',blue,white)
      hit(0,.185,.739,.612,2.131)
    })
    box(-7.153,1.646,.133,.336,.626,.279,red);
    box(-7.153,1.619,.285,.23,.347,.024,0x9a372a);
    box(1.938,2.84,.447,.058,.788,.709,blue);
    box(1.953,3.225,.44,.139,.053,.829,white);
    label(1.991,2.858,.441,.624,.719,'24 h',blue,white,-pi/2);
    label(1.883,2.858,.441,.624,.719,'24 h',blue,white,pi/2);
    box(-.912,3.083,.113,.296,.14,.212,dark,0,.183);
    beam(-.912,3.061,.234,.241,.084,.013,white);
    cyl(-5.628,1.334,.077,.148,.014,white,pi/2);
    cyl(-5.628,1.334,.086,.084,.012,blue,pi/2);
    // Mobiliario de la esquina de recepción y alineación de las tiendas.
    porche(9.362,1.256,7.23,2.469,0,3.34);
    for(const x of [6.453,10.555,12.741]){
      box(x,3.26,1.373,.117,.195,2.705,white);
    }
    for(const x of [6.769,7.427]){
      box(x,1.635,.226,.433,.892,.259,metal);
      box(x,1.641,.377,.318,.772,.095,dark);
      box(x,1.793,.442,.232,.173,.038,0x658692);
      box(x-.126,1.561,.489,.059,.297,.051,iron);
      for(let j=0;j<4;j++)box(x+.054,1.594-j*.061,.445,.113,.032,.018,alum);
    }
    for(const s of [-1,1])box(s*.568+11.487,2.597,.076,.027,.79,.029,white);

    // Hall, mostrador, mueble de llaves, teléfono, timbre y postales.
    block(1.335,-4.027,7.63,.772,.898,wood);
    box(1.335,.996,-4.027,7.86,.084,.945,beige);
    cyl(1.335,1.019,-3.554,.022,7.862,0xe9d2ac,0,pi/2);
    for(let j=0;j<43;j++)box(-2.39+j*.177,.559,-3.631,.051,.741,.023,oak);
    label(1.299,.621,-3.61,2.346,.294,'LA  BALLENA  ALEGRE',wood,white);
    for(const x of [-1.4,4.142])crt(x,-4.139,1.047,pi);
    for(const [x,z] of [[-.912,-4.231],[2.12,-4.261]]){
      box(x,1.092,z,.351,.087,.309,cream);
      box(x,1.143,z,.269,.017,.26,white);
      box(x+.029,1.159,z,.177,.019,.018,blue,-.141);
    }
    label(1.746,2.657,-7.215,4.421,.324,'RECEPCIÓN   ·   INFORMACIÓ',teal,white);
    label(6.149,1.789,-2.678,2.611,.98,'TARIFAS  ·  2005',white,dark,pi/2,(g,w,h)=>{
      g.fillStyle='#175c6e';g.fillRect(0,0,w,h*.261);g.fillStyle='white';g.font='bold 17px Arial';
      g.fillText('INFORMACIÓN    ·    JULIO  2005',18,24);
      g.fillStyle='#375458';g.font='bold 13px Arial';
      for(const [j,t] of ['RECEPCIÓN','SALIDAS','PISCINA','NORMAS DEL CAMPING'].entries()){
        g.fillText(t,16,49+j*19);g.fillStyle='#307477';g.fillRect(206,41+j*19,w*.348,2);
      }
    },344);
    box(3,1.069,-3.636,.246,.042,.237,wood);
    obj('bulb',3,1.114,-3.636,.194,.139,.194,lemon);
    cyl(3,1.186,-3.636,.017,.041,metal);
    for(let i=0;i<4;i++){
      const dx=.18+i*.033,dz=-4.06+i*.029
      box(dx,1.057+i*.024,dz,.277,.021,.191,0xfff8d9,.08*i)
      for(let j=0;j<3;j++)box(dx-.088+.091*j,1.069+i*.024,dz,.081,.003,.172,[teal,0xf5c677,0x71b5c8][j],.08*i)
    }
    for(let i=0;i<28;i++) {
      let a=i/27
      box(2.184-.257*Math.sin(a*pi)+.031*Math.cos(45*a),1.161-.106*Math.sin(pi*a),-4.067-.2*a,.029,.017,.021,dark)
      box(1.05+a*.336,1.055+.017*Math.sin(pi*a),-4.23+.085*Math.sin(6*a),.019,.009,.009,iron)
    }
    cyl(1.05,1.069,-4.23,.035,.038,teal);box(1.438,1.05,-4.217,.161,.021,.022,blue,-.25)
    for(let j=0;j<9;j++)box(2.235+(j%3)*.039,1.17,-4.033+.027*Math.floor(j/3),.028,.01,.019,white)
    for(let i=0;i<4;i++)box(.124+.274*i,1.077,-3.917,.224,.061,.302,white,.074*i);
    box(2.294,1.093,-4.071,.211,.144,.247,red);box(2.295,1.185,-4.071,.275,.066,.087,dark);
    box(1.734,1.587,-7.289,4.447,1.668,.227,wood);
    for(let i=0;i<5;i++){
      box(1.734,.879+.292*i,-7.133,4.45,.048,.29,oak);
      for(let j=0;j<12;j++){
        const x=-.278+j*.358,y=1.027+i*.292;
        box(x-.17,y,-7.194,.036,.298,.194,oak);
        cyl(x-.063,y+.06,-7.02,.009,.116,alum,pi/2)
        if((i*3+j)%4===0){
          cyl(x-.063,y+.026,-6.955,.036,.013,lemon,pi/2)
          box(x-.063,y-.046,-6.956,.014,.099,.009,lemon)
          box(x-.049,y-.083,-6.956,.025,.024,.01,lemon)
          box(x-.103,y-.024,-6.942,.046,.09,.013,i%2?teal:red,0,0,-.38)
        }
        if(rnd()<.42)box(x,y-.066,-7.097,.244,.114,.092,white,.043);
        if(rnd()<.49)box(x+.064,y-.096,-6.969,.063,.159,.024,pick([red,lemon,blue]));
      }
    }
    cards(-2.666,-7.327,4,6);
    frame(-6.688,-2.523,-pi/2,()=>{cards(0,0,4,6);cards(1.851,0,4,6)});
    bench(-5.972,-5.593,2.2,-pi/2);
    plant(-2.99,-4.157,1.26);plant(5.53,-.926,.98);
    cyl(-5.374,2.011,-7.255,.428,.114,teal,pi/2);
    cyl(-5.374,2.011,-7.187,.379,.049,white,pi/2);
    box(-5.307,2.068,-7.157,.019,.225,.011,iron,0,0,-.83);
    box(-5.374,2.154,-7.153,.016,.32,.01,dark);
    // Local al lado de recepción, con prensa, colchonetas y recuerdos.
    windowRow(7.409,0,2.364,2,0,.42);
    door(9.813,0,2.375);
    windowRow(12.018,0,2.029,2,0,.42);
    label(9.78,2.855,.077,3.462,.404,'PRENSA   ·   REGALOS',teal,white);
    frame(6.446,-3.511,-pi/2,()=>{cards(0,0,5,6);cards(1.718,0,5,6)});
    frame(12.66,-4.299,pi/2,()=>stock(0,0,5.376,3,false));
    stock(9.571,-9.682,5.757,4,false);
    block(8.116,-5.651,2.78,.831,.946,oak);
    box(8.116,1.042,-5.651,2.914,.091,.931,beige);
    crt(8.315,-5.738,1.09,pi);
    for(let j=0;j<4;j++){
      const xx=10.14+.38*j;
      cyl(xx,1.18,-8.712,.171,2.105,colors[j]);
      cyl(xx,1.921,-8.712,.173,.244,white);
    }
    plant(12.604,.611,1.04);waste(6.775,.79);
    for(let k=0;k<4;k++){
      const x=-20.655;
      cyl(x,3.605,-k*3+.682,.054,7.103,metal);
      obj('bulb',x,7.203,-k*3+.682,.163,.163,.163,lemon);
      box(x,6.402,-k*3-.248,.043,1.22,1.83,[red,white,lemon,sky][k],0,.041);
    }
  }
  frame(243,212,pi/2,reception);
  montarPizzeria({frame,box,block,bricks,cyl,beam,canvas,quad,hit,tiles,obj,glass,label})
  function stock(x,z,w,levels=4,both=true){
    frame(x,z,0,()=>{
      const depth=both?.986:.588;
      hit(0,0,w,depth,1.98);
      box(0,.962,both?0:-.238,w,1.761,.099,0xb3ada1);
      const n=Math.floor(w/.241),m=Math.ceil(w/1.968);
      for(let j=0;j<=m;j++)box(w*(j/m-.5),1.004,0,.053,1.857,depth,alum);
      for(let i=0;i<levels;i++){
        const y=.246+i*.419;
        box(0,y,0,w,.063,depth,cream);
        for(const s of both?[-1,1]:[1]){
          box(0,y,s*depth*.5,w,.044,.014,i%2?teal:orange);
          let hue=pick(colors);
          for(let k=0;k<n;k++){
            const p=w*((k+.5)/n-.5),r=s*(depth*.5-.158);
            if(k%3===0)hue=pick(colors);
            if(k%4===0)box(p,y,s*depth*.507,.135,.048,.013,white);
            const h=.173+rnd()*.137;
            const ancho=.167+rnd()*.045
            if((k+2*i)%17===3){pick(colors);continue}
            if((i+k%7)%4===0){
             cyl(p,y+.14,r,.078,.208,hue);cyl(p,y+.272,r,.036,.078,hue);cyl(p,y+.316,r,.039,.025,white)
             cyl(p,y+.136,r,.08,.063,cream);pick(colors);continue
            }
            if(i%3===0&&k%3){obj('cup',p,y+.036+h/2,r,ancho,h,.204,hue);box(p,y+.039+h,r,ancho,.024,.069,white)}
            else box(p,y+.034+h/2,r,ancho,h,.233,hue);
            box(p,y+.061+h*.42,r+.119*s,.142,.054,.007,pick([lemon,white,cream,white]));
          }
        }
      }
    });
  }
  function checkout(x,z,i){
    frame(x,z,0,()=>{
      block(0,0,3.291,.769,.818,white);
      hit(0,0,3.411,.87,1.074);
      box(0,.938,0,3.411,.202,.87,teal);
      box(0,1.051,0,3.428,.041,.877,metal);
      box(-.627,1.076,0,2.081,.022,.768,iron);
      for(let k of [-1,1])box(-.626,1.1,k*.39,2.102,.045,.02,alum)
      for(let j=0;j<15;j++)box(-1.597+.138*j,1.089,0,.005,.006,.764,0x39464d)
      box(-1.012,1.117,0,.041,.049,.56,lemon,.13*i)
      box(.3,1.128,.311,.254,.024,.169,dark);beam(.32,1.145,.315,.026,.004,.119,red)
      box(1.209,1.091,.119,.413,.041,.337,dark);box(1.209,1.114,.119,.378,.012,.296,0xa0acb2)
      for(let k=0;k<3;k++)cyl(1.114+k*.083,1.126,.101+.068*Math.cos(k*2),.027,.007,k===1?lemon:alum)
      box(.584,1.184,0,.505,.237,.41,cream);
      box(.603,1.337,0,.385,.177,.419,cream,0,0,-.209);
      box(.384,1.334,0,.025,.113,.304,dark,0,0,-.209);
      for(let j=0;j<3;j++)box(.496,1.428,-.119+j*.098,.145,.024,.073,iron);
      box(.799,1.517,-.129,.04,.45,.04,metal);
      box(.799,1.703,-.129,.062,.157,.337,dark);
      label(.911,2.672,-.025,.698,.223,'CAJA  '+i,white,red,pi);
      label(.761,1.702,-.129,.321,.114,'0,00 €',dark,0x68ff89,pi/2);
      cyl(.91,1.576,.357,.034,3.012,white);
      box(.91,2.672,.357,.053,.255,.742,white);
      for(const s of [-1,1])label(.91+s*.029,2.672,.357,.711,.218,'CAJA  '+i,white,red,-s*pi/2);
      if(i===2)return;
      obj('bulb',-.474,1.123,.067,.196,.1,.132,cream);
      box(.055,1.256,-.093,.261,.356,.277,lemon);
      box(.056,1.243,-.093,.267,.115,.281,white);
    });
  }
  function trolley(x,z){
    frame(x,z,0,()=>{
      for(let j=0;j<4;j++){
        const p=j*.356;
        for(const s of [-1,1]){
          for(const k of [-1,1])cyl(s*.251,.169,p+k*.346,.081,.052,iron,0,pi/2);
          box(s*.26,.287,p,.033,.032,.827,metal);
          box(s*.269,.62,p+.359,.036,.742,.037,metal,0,.203);
          box(s*.26,.558,p,.031,.023,.839,metal);
          for(let i=0;i<8;i++)box(s*.268,.701,p-.417+.102*i,.016,.285,.014,alum);
          for(let i=0;i<3;i++)box(s*.268,.579+.117*i,p,.016,.017,.84,metal);
        }
        for(let i=0;i<6;i++)box(-.247+i*.098,.686,p-.415,.015,.284,.017,alum);
        box(0,.858,p-.412,.576,.043,.039,metal);
        cyl(0,.97,p+.436,.033,.659,red,0,pi/2);
      }
      hit(0,.527,.61,2.026,.997);
    });
  }
  function postbox(x,z){
    frame(x,z,pi,()=>{
      cyl(0,.22,0,.432,.274,lemon);cyl(0,.377,0,.378,.087,orange);
      cyl(0,.892,0,.332,1.066,lemon);
      for(let i=0;i<2;i++)cyl(0,.549+.049*i,0,.336,.017,red);
      cyl(0,1.421,0,.372,.085,lemon);
      obj('bulb',0,1.471,0,.745,.205,.745,lemon);
      box(0,1.241,.321,.333,.077,.022,iron);box(0,1.288,.324,.373,.035,.092,orange);
      label(0,.948,.344,.393,.159,'CORREOS',lemon,red);
      cyl(0,.787,.335,.078,.013,red,pi/2);
      cyl(0,.787,.346,.052,.014,lemon,pi/2);
      hit(0,0,.738,.738,1.57);
    });
  }
  function times(g,w,h){
    g.scale(w/220,h/260);g.fillStyle='#f3f5de';g.fillRect(0,0,220,260);
    g.font='900 23px Arial';g.fillStyle='#153675';g.fillText('SUPERMARKET',13,32,196);
    g.font='bold 12px Arial';
    ['OBERT','ABIERTO','OUVERT','OPEN','GEÖFFNET','GEOPEND','APERTO','','DIUMENGE','DOMINGO','DIMANCHE','SUNDAY','SONNTAG','ZONDAG','DOMENICA'].forEach((txt,j)=>g.fillText(txt,24,52+j*13.4));
    g.fillStyle='#c13d2a';g.fillText('8,30 - 13,30',122,98);g.fillText('17 - 20',134,114);g.fillText('8,30 - 14',131,206);
  }
  function shop(){
    const w=22.3,d=14.2;
    floor(0,0,w,d,0xf6f1dc,1.25);
    floor(0,8.603,w,3.005,0xdec8a1,1.21,.074);
    floor(0,-8.047,w,1.89,0xe5d1b3,1.21,.075);
    floor(12.375,0,2.45,d,0xdac6a6,1.08,.076);
    metalRoof(0,0,w,d,3.545,0xb7604b);
    block(-11.15,0,.166,d,3.29,cream);
    // Frente de escaparates al paso transversal y lateral acristalado de la rampa.
    windowRow(-4.068,7.1,14.163,9);
    door(4.203,7.1,2.341);
    block(8.296,7.1,5.69,.2,3.356,brick);bricks(8.296,7.205,5.69,3.356);
    windowRow(11.15,-1.45,11.31,7,-pi/2,.654);
    block(11.15,5.66,.196,2.9,3.3,brick);bricks(11.253,5.66,2.9,3.29,-pi/2);
    // El segundo acceso daba al porche en la planta histórica (fig. 60).
    // Adaptación al perímetro de la nave roja de 2005.
    block(-5.389,-7.1,11.522,.18,3.29,brick);bricks(-5.389,-7.2,11.522,3.29,pi);
    tiles(-1.583,-7.205,3.881,1.861,pi);
    door(salidaPatio,-7.1,2.427,pi);
    windowRow(7.021,-7.1,8.258,6,pi,.45);
    label(salidaPatio,2.902,-7.353,2.897,.403,'SUPERMERCADO',lemon,0x382a1b,pi,undefined,418);
    box(4.203,2.925,7.281,3.825,.579,.133,alum);
    label(4.203,2.925,7.356,3.748,.505,'SUPERMERCADO',blue,white,0,undefined,443);
    for(const s of [-1,1]){
      const x=4.203+s*1.976;
      box(x,2.922,7.251,.273,.614,.232,metal);
      beam(x,2.851,7.389,.217,.322,.058,0xfff3cf)
    }
    for(let j=0;j<3;j++){
      const x=-8.88+j*4.44
      const t=['PAN   ·   FLECA','FRUTA   ·   FRUITA','HELADOS   ·   GELATS'][j]
      label(x,2.907,7.232,3.34,.399,t,teal,white)
      for(let k=0;k<12;k++){
        const dx=x+(k-5.5)*.367,c=k%2?white:0x1d7f72
        box(dx,2.725,7.75,.368,.067,1.241,c,0,.373)
        box(dx,2.433,8.314,.368,.164,.042,c)
        cyl(dx,2.353,8.314,.182,.047,c,pi/2)
      }
    }
    label(8.343,1.865,7.236,2.834,.577,'PA DEL DIA   ·   PAN',cream,wood)
    label(8.345,1.463,7.24,2.831,.231,'8.30 – 13.30    /    17 – 20',blue,white)
    label(3.604,1.694,-7.315,.792,.937,'horario',ivoryColor,blue,pi,times,210);
    label(-.536,1.77,-7.239,.427,.498,'OPEN\nABIERTO',white,red,pi);
    for(let i=0;i<9;i++){
      const x=-10.371+i*1.416;
      cyl(x,1.337,7.152,.156,.02,white,pi/2);
      cyl(x,1.337,7.168,.082,.016,blue,pi/2);
    }
    for(const x of [-10.91,3.007,5.393,10.94])mullion(x,7.174);
    for(const x of [-10.963,-4.65,.348,2.909,11.117])mullion(x,-7.141);
    for(const z of [-5.832,-1.86,2.049,6.32])mullion(11.191,z);
    railing(13.176,-.655,9.447,pi/2);
    plant(11.78,-7.463,.565);plant(-.647,-7.697,.72);plant(2.223,7.615,.94);plant(5.98,7.667,.96);
    // Panadería, bebidas, tres cajas turquesa, cestas, carros y lineales.
    for(let j=0;j<3;j++)checkout(7.936,-2.613+j*2.176,3-j);
    trolley(10.467,-5.736);
    for(let i=0;i<2;i++){
      const x=6.441+i*.554;
      box(x,.347,-4.795,.449,.489,.384,0x19604b);
      for(let j=0;j<7;j++)box(x,.305+.055*j,-4.795,.476,.017,.406,0x308662);
      box(x,.691,-4.795,.405,.016,.35,dark);hit(x,-4.795,.486,.417,.71);
    }
    equiparMercado({box,cyl,obj,block,frame,hit,quad,beam,canvas,glass});
    // Carros, cajas y sección auxiliar al fondo de la foto 148.
    frame(-1.551,0,0,()=>{
      block(2.023,6.105,4.413,.716,.726,white);
      box(2.023,.637,5.702,4.476,.515,.112,0xdc6235);
      box(2.023,1.102,6.098,4.471,.465,.721,0x8bc4ce,0,0,0,glass);
      box(2.023,1.338,6.106,4.541,.039,.81,alum);
      for(let i=0;i<12;i++){
        const u=.092+.341*i,c=pick(colors);
        box(u,1.02,6.078,.244,.261,.243,c);
        box(u,1.024,5.937,.137,.075,.016,white);
        if(i%4===0)box(u,1.093,5.709,.042,.504,.046,white);
      }
      for(let j=0;j<5;j++){
        const u=.399+.841*j,c=pick(colors);
        box(u,1.988,6.947,.471,.604,.051,c);
        for(const s of [-1,1])box(u+s*.281,2.169,6.941,.191,.25,.061,c,0,0,s*.532);
        obj('bulb',u,2.283,6.946,.154,.096,.073,cream);
      }
    });
    // Lectura compatible con 1994–96. Se conserva la tienda equipada de 2005.
    for(const z of [-4.399,2.046]){
      cyl(0,2.87,z,.136,21.817,0xe3e1d4,0,pi/2);
      for(let j=-4;j<=4;j++){
        cyl(j*2.302,2.87,z,.143,.032,metal,0,pi/2);
        box(j*2.302,3.119,z,.033,.347,.041,metal);
      }
    }
    for(const x of [-7.278,-.12,6.718])for(const z of [-3.519,2.331]){
      mullion(x,z,3.248);
      hit(x,z,.138,.152,3.239);
    }
    for(const z of [-2.313,-.529,1.135]){
      box(-10.905,2.453,z,.078,.713,1.544,0xb7d2ca);
      box(-10.866,2.797,z,.08,.066,1.615,white);
      box(-10.866,2.089,z,.08,.059,1.615,white);
    }

  }
  frame(216,207.3,.04,shop);
  postbox(222.9,199);
  // Pequeño armario de servicio y barandilla a la derecha del control.
  block(229.342,215.57,1.041,.46,.962,0x1d5838);
  box(229.342,1.08,215.57,1.171,.091,.54,0x226749);
  box(229.342,.578,215.824,.743,.788,.067,alum);
  label(229.342,.681,215.863,.201,.275,'⚡',alum,red);
  waste(229.749,213.819);
  function pixelArt(which){
    return (g,w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h);
      grad.addColorStop(0,'#1c205e');grad.addColorStop(1,which?'#054875':'#d05766');
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      g.fillStyle='#ffdc96';
      for(let j=0;j<57;j++)g.fillRect(w*rnd(),h*rnd(),2,2);
      if(!which){
        g.fillStyle='#ffb644';g.beginPath();g.arc(w*.45,h*.443,23,0,pi*2);g.fill();
        g.fillStyle='#3c4553';g.fillRect(0,h*.53,w,h);
        for(let i=0;i<15;i++)g.fillRect(i*w/15,h*.47-rnd()*19,w/16,h*.32);
        g.fillStyle='#858798';g.beginPath();g.moveTo(w*.37,h*.51);g.lineTo(w*.56,h*.51);g.lineTo(w,h);g.lineTo(0,h);g.fill();
        g.fillStyle='#fff9b7';for(let j=0;j<4;j++)g.fillRect(w*.48,h*(.559+j*.113),3,6);
        g.fillStyle='#fe594a';g.fillRect(w*.31,h*.768,w*.29,h*.123);g.fillRect(w*.357,h*.699,w*.193,h*.084);
        g.fillStyle='#222437';g.fillRect(w*.357,h*.741,w*.179,h*.035);
        for(const x of [.333,.546])g.fillRect(w*x,h*.855,w*.039,h*.073);
      }else{
        for(let i=0;i<3;i++)for(let j=0;j<6;j++){
          g.fillStyle=['#90efe0','#ffc237','#ff8186'][i];
          const x=w*(.101+j*.142),y=h*(.197+i*.14);
          g.fillRect(x,y,11,7);g.fillRect(x+4,y-4,4,4);g.fillRect(x-2,y+5,3,5);g.fillRect(x+10,y+5,3,5);
        }
        g.fillStyle='#f0f3db';g.fillRect(w*.479,h*.852,24,7);g.fillRect(w*.54,h*.804,4,10);g.fillRect(w*.54,h*.701,2,6);
      }
      g.fillStyle='#d5fff1';g.font='bold 11px monospace';g.fillText('1UP  01500',6,13);
    };
  }
  function arcade(x,z,which,a=0){
    frame(x,z,a,()=>{
      const c=which?0x292744:cream;
      for(let i=-1;i<=1;i++)beam(i*.256,1.973,.541,.204,.016,.026,which?0x77ddff:lemon)
      for(let k of [-1,1])beam(k*.377,1.38,.486,.009,.492,.009,which?0x99dbff:0xff9a5d)
      block(0,0,.877,.781,1.937,c);
      box(0,.613,.407,.759,.785,.066,dark);
      box(0,.721,.448,.081,.224,.029,iron);
      beam(0,.791,.467,.04,.05,.011,red);
      box(0,1.004,.502,.872,.115,.315,c);
      box(0,1.364,.426,.819,.629,.114,0x151d27);
      label(0,1.38,.49,.704,.492,which?'astro':'coast',dark,white,0,pixelArt(which),182);
      box(0,1.822,.452,.897,.309,.203,c);
      label(0,1.823,.557,.817,.218,which?'ÓRBITA':'COSTA  GT',which?blue:red,lemon);
      box(0,1.077,.546,.718,.043,.194,iron);
      cyl(-.226,1.154,.57,.014,.132,metal);
      obj('bulb',-.226,1.227,.572,.085,.085,.085,red);
      for(let j=0;j<3;j++)cyl(.072+j*.095,1.112,.556,.034,.023,[red,lemon,sky][j]);
      if(!which){
        block(0,1.011,.722,.635,.245,dark);
        box(0,.487,1.174,.551,.137,.534,blue);
        box(0,.761,1.394,.522,.539,.111,blue,0,.153);
        hit(0,1.13,.731,.671,.983);
      }
    });
  }
  function futbolin(x,z,a){
    frame(x,z,a,()=>{
      const body=0x932838;
      block(0,0,1.083,.643,.663,body);
      box(0,.817,0,1.688,.251,.948,body);
      box(0,.963,0,1.546,.051,.852,0x407850);
      for(const s of [-1,1]){
        box(s*.81,.981,0,.089,.224,.949,body);
        box(0,.981,s*.459,1.688,.224,.052,body);
        box(s*.614,.999,0,.016,.024,.493,white);
        box(s*.8,1.027,0,.144,.123,.285,dark);
      }
      box(0,.994,0,.026,.014,.848,white);
      for(const [i,n] of [1,2,3,4,4,3,2,1].entries()){
        const u=(i-3.5)*.178,s=[0,1,3,5].includes(i)?1:-1;
        cyl(u,1.091,s*.073,.013,1.292,alum,pi/2);
        cyl(u,1.091,s*.68,.028,.169,iron,pi/2);
        for(let l of [-1,1])cyl(u,1.091,l*.487,.022,.029,white,pi/2)
        for(let j=0;j<5;j++)cyl(u,1.091,s*(.617+.029*j),.031,.01,j===4?(s<0?red:blue):dark,pi/2)
        for(let j=0;j<n;j++){
          const v=(j-(n-1)/2)*.188+s*.028;
          box(u,1.091,v,.059,.13,.057,s>0?red:blue);
          box(u,1.031,v,.052,.044,.061,white);
          obj('bulb',u,1.174,v,.042,.043,.041,beige);
        }
      }
      obj('bulb',.085,1.014,.113,.048,.048,.048,white);
      label(0,.857,.494,.591,.085,'FUTBOLÍN',body,white);
      hit(0,0,1.679,1.183,1.143);
    });
  }
  function poolTable(x,z){
    frame(x,z,0,()=>{
      block(0,0,2.088,.931,.647,wood);
      box(0,.79,0,2.696,.206,1.472,0x482623);
      box(0,.894,0,2.542,.061,1.31,0x227157);
      for(const s of [-1,1]){
        box(0,.947,s*.689,2.72,.103,.112,0x412b2a);
        box(s*1.312,.947,0,.111,.103,1.38,0x412b2a);
        for(let j=-1;j<2;j++)cyl(1.261*j,.996,s*.639,.067,.017,0x1e2221);
      }
      for(let i=0;i<7;i++)obj('bulb',-.623+1.246*rnd(),.962,.71*rnd()-.347,.069,.069,.069,colors[i]);
      obj('bulb',-.899,.962,-.074,.069,.069,.069,white);
      box(0,1.019,.66,1.453,.036,.034,beige);
      hit(0,0,2.695,1.471,1.02);
    });
  }
  function juegos(){
    floor(0,0,14.971,14.2,0xa96850,1.52);
    floor(0,8.48,14.972,2.756,0xdac6a6,1.148,.077);
    metalRoof(0,0,14.961,14.2,3.546,0xab9e8e);
    block(0,-7.062,14.958,.157,3.286,dark);
    bricks(0,-7.147,14.958,3.281,pi);
    tiles(0,-6.979,14.935,2.232);
    block(-7.48,0,.127,14.2,3.278,brick);
    bricks(-7.551,0,14.2,3.26,pi/2);
    block(7.43,0,.153,14.2,3.278,cream);
    // Ventanas corridas altas, azulejos y paño azul oscuro tras las máquinas.
    box(-1.019,2.833,-6.947,11.917,.663,.095,0xb8c9c4);
    for(let i=0;i<8;i++)box(-6.962+i*1.695,2.819,-6.879,.057,.75,.062,white);
    for(const y of [2.468,3.184])box(-1.019,y,-6.866,11.917,.066,.084,white);
    box(4.411,1.249,-6.928,5.691,2.296,.116,0x243451);
    box(4.411,1.931,-6.837,5.686,.066,.113,white);
    tiles(-7.407,0,14.18,2.195,-pi/2);
    tiles(7.337,0,14.155,2.01,pi/2);
    windowRow(-3.92,7.1,7.138,5);
    door(.921,7.1,2.458);
    windowRow(4.836,7.1,5.251,4);
    label(.912,2.921,7.159,3.092,.418,'JUEGOS   ·   BILLARES',blue,white);
    for(const z of [-2.856,2.857]){
      mullion(.333,z);hit(.333,z,.144,.144);
      for(const x of [-3.321,3.525]){
        cyl(x,2.92,z,.016,.709,metal);
        obj('cup',x,2.559,z,.522,.234,.522,cream,0,pi);
        beam(x,2.438,z,.363,.04,.352,ivoryColor);
      }
    }
    for(let j=0;j<6;j++)arcade(-5.344+j*1.015,-6.301,j>2?1:0);
    for(let j=0;j<4;j++)arcade(-6.839,-2.253+1.106*j,1,-pi/2);
    for(let j=0;j<3;j++)arcade(6.612,-4.053+1.055*j,j===1?0:1,pi/2);
    for(const z of futbolines)futbolin(4.237,z,.026);
    // Pinball junto al futbolín.
    frame(3.793,-5.431,0,()=>{
      for(const s of [-1,1])for(const k of [-1,1])box(s*.306,.48,k*.552,.086,.895,.087,metal);
      box(0,.964,0,.764,.322,1.483,lemon,0,.12);
      box(0,1.126,0,.668,.058,1.364,teal,0,.12);
      box(0,1.521,-.721,.771,.739,.168,cream);
      label(0,1.531,-.63,.697,.572,'MAR\nAZUL',blue,lemon);
      for(const [x,z] of [[-.147,-.131],[.171,-.28],[-.176,.252]])cyl(x,1.178-z*.118,z,.087,.048,red);
      hit(0,0,.769,1.495,1.659);
    });
    for(const z of billares){
      poolTable(-3.099,z)
      for(let k=-1;k<=1;k++)obj('cup',-3.099+k*.468,2.203,z,.435,.229,.435,teal,0,pi)
      box(-3.099,2.348,z,1.266,.057,.063,teal)
      for(const s of [-1,1])cyl(-3.099+s*.476,2.833,z,.012,.931,metal)
    }
    for(let i=0;i<8;i++)cyl(-7.176,1.014,2.276+i*.11,.019,1.85,oak,0,-.116)
    for(const y of [.264,1.507])box(-7.148,y,2.657,.279,.091,1.113,wood)
    hit(-7.124,2.657,.27,1.108,1.941)
    bench(-6.847,3.773,2.881,-pi/2);
    plant(-6.813,6.449,.948);plant(6.631,6.349,.933);
    label(-1.215,2.38,-6.786,3.247,.404,'SALA  RECREATIVA',dark,white);
    label(6.837,1.317,7.167,.621,.888,'FÚTBOL\n★\nVERANO\n2005',red,lemon);
  }
  frame(...sala,juegos);

  // Local pequeño al otro lado de la galería. El folleto de 2004 enumera
  // Internet, pero ni las tarifas ni los puestos se han podido documentar.
  frame(...ciber,()=>{
    const w=12.9,d=7.86
    floor(0,0,w,d,0xcb996c,1.34)
    metalRoof(0,0,w,d,3.519,0xb3a99a)
    block(0,-3.93,w,.17,3.32,brick);bricks(0,-4.019,w,3.29,pi)
    for(const s of [-1,1]){
      block(s*6.45,0,.153,d,3.314,brick)
      bricks(s*6.535,0,d,3.29,-s*pi/2)
      tiles(s*6.366,0,d,1.199,s*pi/2)
      windowRow(s*3.86,3.93,5.18,4,0,.61)
    }
    door(0,3.93,2.44)
    box(0,2.893,4.034,4.24,.524,.116,blue)
    label(0,2.889,4.102,4.132,.43,'LOCUTORIO   ·   INTERNET',blue,white,0,null,343)
    for(const x of [-4.91,4.87])label(x,1.47,4.017,.613,.6,'@',blue,white)
    // Ventanas altas, regleta de enchufes y tablones por puesto.
    box(0,1.453,-3.794,12.746,2.75,.132,0xeee2be)
    for(let i=0;i<8;i++){
      const x=-5.473+i*1.564
      box(x,2.882,-3.741,1.518,.582,.089,0x9eaead)
      box(x+.785,2.826,-3.681,.071,.791,.048,white)
    }
    box(0,2.551,-3.668,12.802,.077,.139,white)
    box(0,1.025,-3.665,12.11,.12,.08,metal)
    box(-.15,.815,-3.109,11.488,.084,1.066,0xc49163)
    hit(-.15,-3.109,11.55,1.07,1.421)
    pcs.forEach((x,i)=>{
      const s=i%2===0?1:-1
      box(x-.8,.427,-3.107,.046,.733,.968,wood)
      box(x-.8,1.116,-3.236,.03,.587,.815,0x85b1b1)
      box(x-.8,1.412,-3.237,.054,.063,.831,alum)
      crt(x-.15,-3.241,.862)
      label(x-.15,1.127,-3.006,.32,.222,'PC '+(i+1),blue,white,0,(g,w,h)=>{
        g.fillStyle=['#1573a0','#1b7769','#21407d'][i%3];g.fillRect(0,0,w,h)
        g.fillStyle='#bad6d3';g.fillRect(0,h-4,w,4)
        g.fillStyle='#f9cd58';for(let j=0;j<3;j++)g.fillRect(4,4+j*10,6,6)
        g.fillStyle='#fff9de';g.textAlign='center';g.font='bold 17px monospace';g.fillText('0'+(i+1),w*.58,h*.63)
      },86)
      box(x+.409,1.093,-3.293,.219,.456,.483,0xe2d6be)
      for(let j=0;j<2;j++)box(x+.409,1.242-j*.057,-3.045,.159,.02,.018,iron)
      box(x+.412,1.094,-3.041,.033,.033,.012,teal)
      box(x+.411,.935,-3.041,.127,.057,.014,alum)
      for(let j=0;j<3;j++)box(x-.147,.908,-2.974+.033*j,.393,.013,.024,0xefede3)
      // Sillas azules con patas y respaldo curvo, sin ocupar el pasillo.
      frame(x-.06,-2.138+.102*s,.084*s,()=>{
        box(0,.531,0,.489,.071,.477,blue)
        box(0,.789,.235,.482,.389,.072,0x2a7083,0,.103)
        for(const lado of [-1,1]){
          cyl(lado*.19,.314,.184,.023,.47,metal,0,lado*.096)
          cyl(lado*.19,.314,-.184,.023,.47,metal,0,lado*.096)
          cyl(lado*.19,.679,.231,.019,.356,metal)
        }
        hit(0,0,.486,.487,1.032)
      })
    })
    box(5.54,.456,-3.123,.059,.762,.956,wood)
    label(-1.088,2.077,-3.633,3.168,.352,'@    PUNT INTERNET',teal,white)
    // Mostrador y expositor de tarjetas de conexión.
    block(-4.489,1.197,2.873,.622,.914,wood)
    box(-4.485,1.026,1.207,2.966,.083,.792,beige)
    crt(-4.941,1.25,1.07,pi)
    for(let j=0;j<6;j++)box(-4.248+j*.175,1.194,1.243,.152,.219,.023,[teal,lemon,blue][j%3],0,-.17)
    label(-4.463,.672,1.516,1.592,.29,'TARJETAS',teal,white)
    bench(5.941,1.325,2.8,pi/2);plant(5.671,3.213,.886)
    plant(2.675,3.328,.758);ac(-4.217,2.134,-3.367)
  });

  // Almacén, botiquín de ladrillo bajo y cobertizo lineal.
  block(141,186,4.6,27,3,0xa99272,.09);
  frame(141,186,.09,()=>{
    metalRoof(0,0,4.6,27,3.118,0xad9f88,false);
    // Paño de ocultación orientativo en el extremo de servicio. No se conoce el
    // recorrido de la malla visible en 153. No se ha prolongado al resto del pinar.
    box(-2.499,.904,3.713,.033,1.605,17.119,0x235546);
    for(let j=-4;j<=4;j++)cyl(-2.543,.978,3.712+2.139*j,.032,1.812,0x7d8d85);
    for(let j=-7;j<=7;j++)box(-2.523,.902+j*.106,3.711,.012,.014,17.109,0x316350);
    for(let i=0;i<94;i++){
      const x=-2.77-(i%10)*.131,z=3.652+Math.sin(i*1.471)*8.176;
      obj('leaf',x,.214,z,.191,.396+Math.sin(i)*.152,.152,[0xbda552,0x7c913f,0x8c973c][i%3],i*1.075,0,.262*Math.sin(i));
    }
    for(let j=0;j<8;j++){
      box(2.346,1.215,-11.48+j*3.23,.09,2.231,2.806,0xeae3cb);
      box(2.402,1.099,-10.341+j*3.23,.04,.077,.102,iron);
    }
  });
  // La lámina 60 de la memoria de arquitectura documenta el patio y la pérgola.
  // La forma del lugar se conserva como hipótesis en las zonas tapadas por copas.
  function porche(x,z,w,d,a=0,h=3.102,open=false,apoyos=true){
    frame(x,z,a,()=>{
      const k=Math.ceil(w/4.55) | 1; // Mantener libre el eje de acceso.
      floor(0,0,w,d,0xdac6a6,1.301,.075);
      for(let j=0;apoyos&&j<=k;j++){
        const u=(j/k-.5)*(w-.206);
        mullion(u,d/2-.155,h-.099);
        hit(u,d/2-.155,.144,.144,h-.076);
        if(open){
          mullion(u,-d/2+.155,h-.099);
          hit(u,-d/2+.155,.144,.144,h-.076);
        }
      }
      for(const s of [-1,1])box(0,h-.107,s*(d/2-.155),w+.042,.169,.145,white);
      const shell=new T.Group();
      base.add(shell);roofs.push({roof:shell,x:X,z:Z,h,w,d,a:A});owner=shell;
      const n=Math.ceil(w/.651);
      for(let j=0;j<=n;j++)box((j/n-.5)*w,h-.105,0,.076,.149,d+.11,white,0,.024);
      box(0,h+.016,0,w+.047,.073,d+.261,0xb0a992,0,.024);
      for(let i=0;i<Math.floor(w/.205);i++)box(-w/2+i*.205,h+.065,0,.038,.033,d+.261,0x948e79,0,.024);
      box(0,h+.013,d/2+.124,w+.102,.189,.053,white);
      owner=base;
    });
  }
  function cruz(x,y,z,a=0){
    frame(x,z,a,()=>{
      box(0,y,0,.584,.672,.077,white);
      for(const s of [-1,1]){
        box(0,y,.041*s,.37,.113,.017,0x057f57);
        box(0,y,.041*s,.113,.376,.017,0x057f57);
      }
    });
  }
  // Los billares están dentro de la sala de la foto 147.
  // Ala comercial que aparece en el vuelo de 2005, bajo la cubierta rojiza.
  frame(197.393,206.557,.04,()=>{
    floor(0,0,14.953,14.2,0xe5d2b7);
    floor(0,8.489,14.959,2.777,0xdac6a6,1.301,.074);
    metalRoof(0,0,14.961,14.2,3.546,0xb7604b);
    block(0,-7.062,14.958,.157,3.286,cream);bricks(0,-7.147,14.958,3.281,pi);
    block(-7.48,0,.127,14.2,3.278,cream);
    block(-3.997,7.1,6.945,.162,3.286,brick);bricks(-3.997,7.188,6.945,3.267);
    for(let j=0;j<4;j++)mullion(-7.462+j*2.311,7.181,3.238);
    windowRow(1.671,7.1,4.409,3,0,.683);door(5.169,7.1,2.436);
    windowRow(6.96,7.1,1.024,1,0,.683);
    label(5.161,2.846,7.192,2.826,.327,'OFICINA  TÉCNICA',teal,white);
    // Zona de personal con un pasillo y armarios, sin inventar puestos de trabajo concretos.
    block(-.902,-1.614,.155,10.971,3.253,cream);
    block(-4.178,3.866,6.701,.141,3.301,cream);
    block(4.206,-.844,4.242,.856,.926,wood);
    box(4.206,1.018,-.844,4.454,.089,.978,beige);
    for(const x of [3.031,5.441])crt(x,-.944,1.069,pi);
    frame(-.73,.261,-pi/2,()=>{cards(0,0,4,6);cards(1.723,0,4,6)});
    for(let j=0;j<6;j++){
      const x=.172+j*1.118;
      block(x,-6.544,1.091,.672,1.941,0xdad7cc);
      for(let i=0;i<2;i++){
        box(x-.254+i*.513,1.063,-6.173,.484,1.818,.086,0xcacbc1);
        box(x-.101+i*.513,1.071,-6.123,.042,.118,.038,iron);
      }
    }
    bench(6.855,1.431,2.56,pi/2);
    plant(-.03,5.814,1.087);
  });
  // Consultorio bajo. Puesto médico según la fotografía histórica de la propia web.
  frame(215.624,177.655,0,()=>{
    metalRoof(0,0,11.956,7.481,3.342,0x98664d);
    floor(0,0,11.967,7.5,0xe4e8d2);
    block(0,-3.702,11.938,.155,3.139,brick);bricks(0,-3.79,11.938,3.14,pi);
    for(let i=-2;i<=2;i++)box(i*2.881,1.625,-3.833,.104,3.143,.127,0x8c8275);
    for(const s of [-1,1]){
      block(5.939*s,0,.165,7.484,3.146,cream);
      bricks(6.032*s,0,7.484,3.14,-s*pi/2);
    }
    block(-2.39,3.738,7.196,.162,3.149,brick);bricks(-2.39,3.831,7.196,3.139);
    for(let i=0;i<5;i++){
      const x=-5.195+i*1.352;
      box(x,2.771,3.841,1.336,.358,.053,0x526569);
      box(x+.671,2.772,3.893,.045,.367,.062,white);
    }
    block(4.728,3.738,2.491,.155,3.149,cream);
    door(2.336,3.742,2.154);
    cruz(.66,2.161,3.892);
    label(.667,1.706,3.893,1.031,.22,'BOTIQUÍN',white,blue);
    plant(4.897,4.45,1.213);plant(.13,4.382,.768);
    // Mobiliario funcional aproximado.
    block(-3.241,-2.974,4.367,.911,1.831,0xd3dad4);
    for(let i=0;i<4;i++){
      box(-4.864+1.071*i,1.208,-2.475,1,.985,.06,0xa8bec4);
      box(-4.846+1.071*i,.697,-2.427,.991,.055,.061,white);
    }
    block(-2.968,.378,3.86,.896,.88,0xb4bbb2);
    box(-2.968,.977,.378,4.056,.087,1.105,white);
    box(-3.336,1.187,.378,.639,.392,.216,ivoryColor);
    box(-3.336,1.209,.492,.243,.072,.022,teal);box(-3.336,1.209,.492,.072,.235,.022,teal);
    bench(5.241,-.686,2.749,pi/2);
  });
  // Bloque de personal. Su posición en la banda del almacén es orientativa.
  frame(168.915,206.239,.034,()=>{
    const w=19.03;
    block(0,0,w,12.284,3.154,white);
    box(0,4.377,0,15.818,2.587,11.54,brick);
    bricks(0,5.787,15.814,2.548,0,3.128);
    bricks(0,-5.786,15.816,2.55,pi,3.129);
    for(const s of [-1,1])bricks(s*7.924,0,11.521,2.55,-s*pi/2,3.127);
    box(0,5.722,0,16.222,.177,11.93,0xae9881);
    box(0,3.113,0,19.666,.175,12.814,0x978978);
    for(const s of [-1,1])for(let i=-3;i<=3;i++){
      const x=i*2.183;
      box(x,4.63,s*5.806,1.139,.998,.112,dark);
      box(x,4.045,s*5.849,1.223,.116,.271,white);
      box(x,4.63,s*5.878,.052,1.019,.051,cream);
      box(x,4.885,s*5.879,1.147,.058,.042,cream);
      box(x,1.629,s*6.168,1.853,2.635,.086,0xc4cec7);
      box(x,2.258,s*6.214,1.808,.676,.048,0x6a8183);
      box(x+.946,1.599,s*6.266,.167,3.006,.147,white);
      box(x,1.167,s*6.231,.053,1.686,.023,white);
    }
    // Aberturas de carga altas sobre el lateral.
    for(let j=0;j<5;j++)box(-9.562,2.391,-4.21+j*2.141,.053,.492,1.644,0x476267);
    box(-9.592,.577,0,.156,.286,12.249,0xb4b6a9);
    for(let j=0;j<10;j++)box(-10.316,.15+j*.071,4.412-.301*j,1.291,.149+j*.145,.315,0xd9d3c7);
    hit(-10.31,2.905,1.316,3.177,1.594);
    box(-10.316,2.122,1.453,1.312,1.367,.063,0x72594d);
    for(const s of [-1,1])for(let j=-5;j<=5;j++){
      const r=1.301-abs(j)*.231;
      box(-10.31+j*.115,2.122+s*j*.115,1.5,.034,r*1.343,.032,white,0,0,s*pi*.25);
    }
  });
  // Paños de ladrillo, portones y cubierta ligera del área de servicio occidental.
  frame(141.041,209.221,-pi/2+.068,()=>{
    block(0,-1.971,17.716,3.745,2.663,0xd7d1bd);
    box(0,2.859,-1.941,17.997,.193,4.053,cream);
    for(let i=-3;i<=3;i++){
      const x=i*2.381;
      box(x,1.354,-.046,2.354,2.51,.086,i%2?0xa82d2a:0xc34238);
      for(let j=-6;j<=6;j++)box(x+j*.169,1.346,.005,.024,2.438,.021,i%2?0xb33c2c:0xdb5448);
      box(x,2.627,.101,2.385,.134,.158,white);box(x+1.19,1.367,.069,.113,2.613,.131,white);
      box(x+.879,1.114,.022,.121,.038,.039,iron);
    }
  });

  function nightMark(g,w,h){
    const grad=g.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#1c2551');grad.addColorStop(1,'#482752');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let i=0;i<42;i++){
      g.fillStyle=i%2?'#ffcd72':'#89dadc';g.fillRect(rnd()*w,rnd()*h,2.1,2.1);
    }
    g.textAlign='center';g.fillStyle='#ffda65';g.font='italic 900 '+Math.round(h*.604)+'px Georgia';
    g.fillText('JONÁS',w*.52,h*.646);
    g.fillStyle='#b2ecea';g.font='bold '+Math.round(h*.134)+'px Arial';g.fillText('D   I   S   C   O   T   E   C   A',w*.52,h*.882);
    g.strokeStyle='#e98770';g.lineWidth=2;
    for(let j=0;j<2;j++){
      g.beginPath();
      for(let x=0;x<w*.282;x+=3)g.lineTo(j?w-x:x,h*(.615+.067*sin(x*.073)));
      g.stroke();
    }
  }
  // El eje de la fachada se orienta hacia el paso de la zona comercial.
  frame(...puertaJonas,()=>{
    floor(0,-5.321,14.4,10.647,0x493844,1.862,.073);
    floor(0,1.135,14.408,2.264,0xdac6a6,1.143,.075);
    const techo=metalRoof(0,-5.318,14.4,10.642,3.682,0x736658,false,true);
    // Volumen de cubierta facetada visible en el vuelo al noroeste de la zona comercial.
    // Es una hipótesis de correspondencia con el número 7 del croquis, no un levantamiento.
    // La cumbrera se ve retrasada hacia la autovía. El vuelo deja ver
    // el faldón verde y varios nervios que convergen al fondo.
    const corners=[[-8.32,-13.96],[-3.31,-17.69],[4.46,-17.8],[8.11,-14.16],[8.09,-6.84],[12.68,-1.33],[8.12,1.96],[-8.27,3.54]];
    const triangles=[],tones=[],tone=new T.Color();
    const apex=[.21,-10.32];
    for(let j=0;j<corners.length;j++){
      const [x,z]=corners[j],[u,v]=corners[(j+1)%corners.length];
      tone.set(j===6?0x81a187:j%2?0x83796f:0x95877d);
      triangles.push(xx(x,z),3.833,zz(x,z),xx(...apex),5.329,zz(...apex),xx(u,v),3.833,zz(u,v));
      for(let k=0;k<3;k++)tones.push(tone.r,tone.g,tone.b);
      const r=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x);
      owner=techo;
      box((u+x)/2,3.756,(v+z)/2,r,.198,.087,cream,a);
      const l=Math.hypot(x-apex[0],z-apex[1]);
      box((x+apex[0])/2,4.599,(z+apex[1])/2,Math.hypot(l,1.46),.054,.097,0xcfc2ae,Math.atan2(z-apex[1],x-apex[0]),0,-Math.atan2(1.462,l));
      owner=base;
    }
    const facets=new T.BufferGeometry();
    facets.setAttribute('position',new T.Float32BufferAttribute(triangles,3));
    facets.setAttribute('color',new T.Float32BufferAttribute(tones,3));facets.computeVertexNormals();
    const steel=new T.Mesh(facets,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    steel.castShadow=true;steel.receiveShadow=true;techo.add(steel);
    // Voladizos de la cubierta. Pilares fuera del eje de paso hacia el patio.
    for(const [u,v] of [[-7.837,2.97],[7.83,1.512],[11.971,-1.331],[-3.13,-17.167],[4.171,-17.273],[-7.88,-13.75],[7.803,-13.85]]){
      mullion(u,v,3.713);hit(u,v,.173,.173,3.78)
    }
    floor(0,2.52,14.82,5.034,0xe2cbae,1.386,.072);
    floor(0,-14.012,13.687,6.675,0xdac6a6,1.301,.072)
    for(const s of [-1,1]){
      box(s*2.452,3.603,1.298,.043,.472,.043,iron)
      box(s*2.452,3.603,.49,.043,.472,.043,iron)
    }
    for(let i=-9;i<=9;i++)box(.127*i,3.135,-10.812,.088,.899,.079,0x768e89);
    box(0,2.23,-10.771,2.089,2.821,.194,0x9ead9d);
    box(0,1.521,-10.921,1.874,2.701,.13,0x91aaab);
    box(0,1.55,-11.001,.062,2.689,.039,metal);
    box(-.071,1.389,-11.041,.053,.231,.047,iron);
    for(let i=-2;i<=2;i++)box(i*3.481,1.766,-10.757,.109,3.413,.098,cream);
    bricks(0,-10.733,14.4,3.46,pi);


    block(0,-10.645,14.4,.16,3.457,0x2d233b);
    for(const s of [-1,1]){
      block(s*7.2,-5.321,.152,10.642,3.487,0x37283d);
      bricks(s*7.282,-5.321,10.636,3.431,-s*pi/2);
      block(s*4.249,0,5.91,.191,3.481,brick);
      bricks(s*4.249,.106,5.907,3.454);
      box(s*4.249,1.694,-.109,5.901,3.2,.051,0x492d44);
      box(s*1.387,1.435,.197,.191,2.819,.329,0x263953);
      plant(s*1.981,.651,1.071);
      box(s*4.065,1.731,.162,1.618,1.963,.06,0x1c2442);
      label(s*4.065,1.731,.201,1.478,1.808,s>0?'NIT\nDE FESTA\n★':'DISCO\n♫\nJONÁS',s>0?0x522d50:blue,lemon);
      for(let j=0;j<15;j++){
        beam(s*(1.569+j*.241),2.697,.273,.058,.065,.044,j%2?lemon:0x65ddf2,0,club);
      }
    }
    door(0,0,2.531);
    box(0,3.07,1.574,6.11,.864,.24,blue);
    label(0,3.07,1.701,5.91,.837,'Jonás',blue,white,0,nightMark,534);
    box(0,2.658,.846,5.932,.088,1.713,0x203956);
    beam(0,2.664,1.701,5.932,.046,.023,0xffab68,0,club);
    frame(0,-5.32,0,()=>salaJonas({frame,box,beam,hit,block,cyl,obj,label,club,nightMark}))
  })
  // Paso hacia el fondo entre las dos hileras de locales. El mural es
  // evocativo. La foto exterior no permite identificar la pared exacta.
  floor(182.232,180.856,22.654,3.519,0xdac6a6,1.301,.071)
  floor(171.668,181.473,4.004,4.571,0xdac6a6,1.301,.07)
  for(const z of [179.153,182.55])box(181.154,.076,z,20.18,.022,.106,cream)
  frame(185.58,182.572,pi,()=>{
    box(0,1.549,0,5.238,2.776,.08,blue)
    label(0,1.549,.046,5.188,2.696,'Mural de la disco',blue,white,0,muralJonas,496)
    for(let i=-16;i<=16;i++)box(i*.157,1.549,.058,.019,2.698,.022,0x315773)
    box(0,2.98,0,5.319,.093,.239,white)
  })
  for(const [x,z] of [[193.102,180.801],[180.19,180.852]]){
    box(x,2.659,z,.111,.488,2.693,0x253867)
    label(x+.062,2.659,z,2.606,.418,'↑  DISCO JONÁS',0x253867,0xffdb86,-pi/2)
    label(x-.062,2.659,z,2.606,.418,'↑  SUPERMERCADO',blue,white,pi/2)
    for(const s of [-1,1])cyl(x,3.022,z+s*1.076,.016,.329,metal)
    if(x<184){
      box(x,3.205,z,.13,.149,3.679,cream)
      for(const s of [-1,1]){
        mullion(x,z+s*1.739,3.157);hit(x,z+s*1.739,.15,.15)
      }
    }
  }

  // Patio arbolado delante de los escaparates. Imágenes 139 y 191.
  function ping(x,z,a){
    frame(x,z,a,()=>{
      box(0,.866,0,2.74,.073,1.526,0xd4e0ce);
      for(const s of [-1,1]){
        box(0,.92,s*.731,2.712,.024,.052,white);
        box(s*1.329,.92,0,.051,.021,1.52,white);
        for(const k of [-1,1])box(s*.843,.459,k*.549,.065,1.017,.056,metal,0,0,k*.759);
      }
      box(0,.914,0,2.742,.015,.022,white);
      box(0,1.003,0,.015,.152,1.656,teal);box(0,1.083,0,.037,.026,1.642,white);
      hit(0,0,2.745,1.53,1.071);
    });
  }
  floor(219.426,191.142,17.796,15.224,0xd9cdae,1.627,.073);
  // Las cuatro crujías miran a una única abertura. No se repiten pilares
  // en las esquinas ni se dibuja un techo invisible encima de las copas.
  floor(204.13,190.51,21.46,18.558,0xdbc692,1.58,.074)
  floor(194.74,179.891,18.797,2.38,0xdbc692,1.58,.074)
  floor(217.841,198.896,6.12,2.743,0xdbc692,1.58,.075)
  for(const [x,z,a,w,d] of porches)porche(x,z,w,d,a,3.346,false,false)
  for(const [x,z] of [[182.858,182.318],[190.05,182.318],[196.491,179.1],[193.763,182.318],[201.87,181.241],[207.275,181.251],[214.625,185.29],[214.625,192.462],[214.625,195.257],[220.61,197.408],[193.816,195.236],[193.815,199.006],[199.254,199.242],[204.523,199.453],[209.859,199.467]]){
    mullion(x,z,3.184);hit(x,z,.144,.146)
  }
  // Puerta de servicio y pequeños respiraderos en el muro del almacén.
  frame(197.393,206.557,.04,()=>{
    box(-1.215,1.28,-7.201,1.568,2.426,.061,white)
    for(const s of [-1,1]){
      const x=-1.215+s*.369
      box(x,1.28,-7.239,.718,2.359,.044,0x597877)
      for(let j=0;j<14;j++)box(x,1.382+j*.066,-7.274,.602,.062,.047,0x80a29a,0,.224)
      box(x-s*.281,1.126,-7.31,.044,.135,.053,metal)
    }
    label(-1.211,2.694,-7.203,1.337,.198,'ALMACÉN',teal,white,pi)
    for(let j=0;j<3;j++){
      const x=1.42+j*1.795
      box(x,2.388,-7.201,1.46,.661,.07,cream)
      box(x,2.388,-7.245,1.337,.544,.041,0x476465)
      for(const s of [-1,0,1])box(x+.402*s,2.388,-7.273,.041,.568,.037,white)
      box(x,2.134,-7.316,1.479,.064,.186,white)
    }
  })
  for(const [x,z] of [[196.17,189.31],[196.17,195.77],[209.28,183.423],[213.11,190.24],[217.8,198.589],[192.01,180.093]]){
    box(x,3.179,z,1.384,.081,.217,alum)
    for(const s of [-1,1])beam(x,3.128,z+s*.056,1.301,.029,.04,0xfffaeb)
  }
  for(const x of [198.76,209.86]){
    for(const z of [185.276,190.23,195.245]){
      mullion(x,z,3.183);hit(x,z,.176,.176)
    }
  }
  for(const z of [185.276,195.245]){mullion(204.31,z,3.183);hit(204.31,z,.176,.176)}
  // Jardín permeable y bordillo de piedra, malla baja como en la foto 139.
  floor(204.31,190.27,10.687,9.52,0xb3976a,5.2,.079)
  for(const s of [-1,1]){
    for(const x of [201.074,207.544])arriate(x,190.27+4.281*s,3.813,.713)
    for(const z of [187.506,193.017])arriate(204.31+4.914*s,z,2.796,.704,pi/2)
  }
  for(let i=0;i<115;i++){
    const x=199.862+rnd()*8.823,z=186.447+rnd()*7.632
    box(x,.087,z,.04+.156*rnd(),.011,.023,[0x845431,0x9b682d,0xc4985f][i%3],i)
    if(i%11===0)obj('bulb',x,.13,z,.096,.084,.162,wood,i)
  }
  for(const [x,z,a] of [[201.125,184.278,pi],[207.584,196.256,0],[198.447,193.06,pi/2],[210.523,187.614,-pi/2]]){
    bench(x,z,2.254,a)
  }
  // Señales en las dos fachadas que dan al patio.
  label(210.045,2.578,197.327,2.54,.389,'←   RECREATIVOS',blue,white,-pi/2)
  label(209.928,2.578,197.327,2.54,.389,'SUPERMERCADO   →',blue,white,pi/2)
  box(209.987,2.58,197.327,.098,.456,2.631,blue)
  for(const s of [-1,1])cyl(209.991,2.996,197.327+s*1.04,.018,.438,metal)
  // Corredor de servicio en la cara opuesta de la sala.
  porche(177.976,190.202,15.1,2.445,pi/2,3.185)
  for(const z of [185.469,192.65]){
    block(178.884,z,.471,4.832,.391,brick)
    box(178.884,.486,z,.501,.093,4.91,0x959387)
    box(179.042,1.786,z,.077,.542,4.213,0x465954)
    for(const shift of [-1.04,0,1.04])box(178.97,1.783,z+shift,.085,.624,.054,cream)
  }

  for(const [x,z,a] of [[218.774,194.851,.011],[219.132,190.772,-.036],[219.799,186.45,.055],[215.571,196.581,pi/2]])ping(x,z,a);
  for(const [x,z] of [[181.823,216.794],[194.414,218.582],[216.066,218.193],[217.141,192.853],[216.362,186.276],[223.467,193.799]]){
    cyl(x,1.77,z,.051,3.385,alum);
    obj('bulb',x,3.482,z,.552,.552,.552,0xfff8cf,0,0,0,light);
    cyl(x,.246,z,.127,.348,metal);hit(x,z,.177,.177);
  }
  function guard(x,z,w,a=0,h=.304){
    frame(x,z,a,()=>{
      const count=Math.ceil(w/1.14);
      for(let j=0;j<=count;j++)cyl(w*(j/count-.5),h*.5+.053,0,.022,h+.023,0x275f42);
      cyl(0,h+.062,0,.026,w+.1,0x20613e,0,pi/2);
      if(h>.506){
        for(const k of [.31,.64])cyl(0,h*k+.062,0,.023,w+.074,0x28583b,0,pi/2);
      }
      hit(0,0,w,.033,h+.088);
    });
  }
  function arriate(x,z,w,d,a=0){
    frame(x,z,a,()=>{
      box(0,.104,0,w,.115,d,0x95836a);
      for(const s of [-1,1]){
        box(0,.146,s*d*.5,w+.128,.132,.113,alum);
        box(s*w*.5,.146,0,.111,.134,d,alum);
        guard(0,s*(d*.5-.161),w-.253);
        guard(s*(w*.5-.129),0,d-.296,pi/2);
      }
      for(let j=0;j<w*d*2;j++){
        const u=(rnd()-.5)*(w-.28),v=(rnd()-.5)*(d-.21);
        obj('leaf',u,.194,v,.307,.106,.284,pick([grass,0x788647,0x52733d]),0,0,.056);
      }
      hit(0,0,w,d,.354);
    });
  }
  arriate(224.561,190.37,7.861,1.955,-pi/2);
  cyl(224.71,2.033,193.124,.068,3.881,metal);
  cyl(224.71,.334,193.124,.219,.539,alum);
  cruz(224.624,2.928,192.78,-pi/2);
  label(224.655,2.322,192.805,.991,.244,'FARMACIA',white,teal,-pi/2);
  bench(214.512,185.822,2.391,-pi/2);
  bench(215.908,184.333,2.391,0);
  // Mesas, visera y pérgola del entorno de la clínica.
  for(const [x,z] of [[215.319,189.731],[216.826,188.326],[222.74,186.282]]){
    for(let j=0;j<6;j++){
      const a=pi*j/3;
      obj('leaf',x+.317*cos(a),.466,z+.317*sin(a),.812,.71,.632,pick([0x4e7043,0x668247,0x698c48]),a);
    }
  }
  // Calle de servicio. Lavacoches a cielo abierto y señal circular de 10 en el eje occidental.
  for(const [x,z] of [[178.15,221.338],[166.68,222.41]]){
    cyl(x,1.055,z,.034,1.982,iron);
    cyl(x,1.939,z,.279,.075,red,0,pi/2);
    cyl(x+.047,1.939,z,.218,.019,white,0,pi/2);
    label(x+.061,1.942,z,.313,.233,'10',white,dark,-pi/2);
    hit(x,z,.112,.112,2.163);
  }
  crearLavacoches({frame,block,box,cyl,hit,canvas,quad})
  function dumpster(x,z){
    frame(x,z,-pi/2,()=>{
      block(0,0,1.339,.83,1.118,0x35604c);
      box(0,1.258,0,1.484,.181,.932,0x234435,0,.085);
      box(0,1.098,.458,.391,.106,.088,iron);
      for(let k=-2;k<=2;k++)box(k*.244,.746,.418,.041,.753,.043,0x41604c);
      for(const s of [-1,1])cyl(s*.477,.181,.377,.113,.069,dark,pi/2);
    });
  }
  dumpster(174.074,219.264);dumpster(154.732,219.022);
  // 68 y 137. Paneles redondos delante de las barreras móviles ya existentes.
  for(const x of [231.7,235.1,238.4]){
    box(x,1.066,193.26,.288,.157,.041,dark);
    box(x,1.064,193.289,.147,.044,.017,lemon);
    box(x,1.286,193,.474,.048,.539,orange);
    cyl(x,.733,193.786,.284,1.293,0x168359);
    cyl(x,1.385,193.786,.289,.055,0x268e56);
    cyl(x,1.049,194.055,.186,.033,white,pi/2);
    cyl(x,1.049,194.08,.165,.027,x===231.7?red:blue,pi/2);
    if(x===231.7)box(x,1.049,194.103,.229,.056,.021,white);
    else{
      box(x,1.049,194.103,.152,.036,.014,white,0,0,-.8);
      box(x+.049,.986,194.109,.085,.025,.015,white);
      box(x+.079,1.017,194.109,.024,.082,.016,white);
    }
    hit(x,193.785,.537,.537,1.384);
  }
  for(const [x,z] of [[230.528,195.106],[239.928,195.641]]){
    box(x,.143,z,.48,.104,.48,iron);
    obj('cup',x,.481,z,.09,.649,.343,orange);
    obj('cup',x,.508,z,.192,.127,.239,white);
    hit(x,z,.232,.232,.794);
  }
  box(231.528,.773,215.228,.148,1.412,.183,0xd9a82a);
  box(231.514,.85,215.321,.037,1.041,.014,cream);
  hit(231.528,215.228,.166,.191,1.485);
  arriate(225.374,216.746,4.691,1.173,.096);
  plant(227.132,214.683,.73);
  // Vallas de tres tubos junto al camino y soportes para aparcar motos.
  guard(237.116,206.281,9.556,pi/2,.699);
  guard(240.217,200.659,2.525,pi/2,.629);
  guard(239.711,211.868,1.658,pi/2,.559);
  aparcamiento({shapes,obj,frame,box,cyl,hit})
  // Farola con papelera roja, flores y traviesas junto a prensa.
  cyl(228.558,3.791,216.98,.066,7.409,0x385454);
  obj('cup',228.558,7.611,216.98,.774,.253,.774,0x445556,0,pi);
  obj('bulb',228.558,7.472,216.98,.655,.27,.665,white);
  box(228.556,.898,217.217,.416,.581,.394,red);
  box(228.556,1.209,217.208,.489,.098,.432,dark);
  hit(228.558,217.112,.41,.42,7.668);
  for(const [x,z,w,d] of [[239.755,218.288,2.114,4.172],[243.437,226.399,4.404,1.172]]){
    for(let j=0;j<3;j++)box(x,.161+.182*j,z,w,.16,d,0x684433);
    box(x,.602,z,w-.19,.041,d-.194,wood);
    for(let i=0;i<22;i++){
      const a=(rnd()-.5)*(w-.233),b=(rnd()-.5)*(d-.195),y=.73+rnd()*.467;
      const tono=pick([grass,0x758139,0x8f9b37]),giro=rnd(),flor=pick([white,0xf5a4ae,red]);
      const X=x+a*.923,Z=z+b*.837,H=.693+(y-.73)*.612;
      obj('leaf',X,H,Z,.617,.602,.613,0x425d36,giro);
      // Hojas lanceoladas y dos corimbos al final del tallo.
      for(let j=0;j<7;j++){
        const theta=6.28*giro+j*2.39,dist=.131+.049*cos(j);
        obj('leaf',X+dist*cos(theta),H+.132+.074*sin(theta*4.),Z+dist*sin(theta),
          .482,.069,.156,j%2?tono:0x688039,theta,0,.49+.357*sin(j+i));
      }
      const Y=H+.39+.044*cos(i*2.4);
      obj('round',X,H+.17,Z,.017,.441,.017,0x518041);
      for(let c=0;c<5;c++){
        const ang=1.257*c+giro*3;
        obj('bulb',X+.059*cos(ang),Y+.014*sin(ang),Z+.059*sin(ang),.102,.067,.095,flor,ang,0,.33);
      }
      obj('bulb',X,Y+.03,Z,.067,.076,.056,0xffbe40);
      obj('bulb',X-.087,Y-.078,Z+.027,.09,.133,.084,flor);

    }
    hit(x,z,w,d,1.369);
  }

  // Se conservan las mallas repetidas como instancias. Los rótulos van en un único atlas.
  // Oclusión de contacto horneada una vez a partir de las huellas de los muebles.
  const ao=canvas(1536,768), acx=ao.g;
  acx.fillStyle='white';acx.fillRect(0,0,1536,768);
  acx.scale(1536/132,768/72);acx.translate(-136,-158);
  for(const [x,z,w,d,a,h] of walls){
    if(x<136)continue;
    acx.save();acx.translate(x,z);acx.rotate(a);
    for(let i=0;i<11;i++){
      const r=.025+i*i*.0059;
      acx.fillStyle='rgba(0,0,0,'+(h>2?.081:.097)*(1-i/12)+')';
      acx.fillRect(-w/2-r,-d/2-r,w+2*r,d+2*r);
    }
    acx.restore();
  }
  ao.tex.flipY=false;ao.tex.colorSpace=T.NoColorSpace;
  function bake(shader){
    shader.uniforms.calEntrada=scene.userData.granoJulio;
    shader.uniforms.contactMap={value:ao.tex};
    shader.vertexShader='varying vec3 buildPos;varying vec3 buildDir;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 bP=vec4(transformed,1.0);vec3 bN=normal;
      #ifdef USE_INSTANCING
        bP=instanceMatrix*bP;bN=normalize(mat3(instanceMatrix)*normal);
      #endif
      buildPos=(modelMatrix*bP).xyz;buildDir=normalize(mat3(modelMatrix)*bN);
    `);
    shader.fragmentShader='varying vec3 buildPos;varying vec3 buildDir;uniform sampler2D contactMap,calEntrada;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 bUV=(buildPos.xz-vec2(136.,158.))/vec2(132.,72.);
      float foot=texture2D(contactMap,bUV).r;
      float falloff=smoothstep(.06,.68,buildPos.y);
      float side=1.034+.18*buildDir.y+.109*buildDir.x+.079*buildDir.z;
      vec2 uv=buildPos.xz+buildPos.y*vec2(.698,.331);
      vec4 caliza=texture2D(calEntrada,uv*.39);
      side*=.966+.071*caliza.r;
      float alba=smoothstep(.56,.81,diffuseColor.g);
      float bajo=1.-smoothstep(.09,.62,buildPos.y);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.733,.689,.63),bajo*alba*caliza.b);
      float alero=smoothstep(2.42,3.187,buildPos.y)*(1.-smoothstep(3.21,3.39,buildPos.y));
      side*=1.-.166*alero*(1.-abs(buildDir.y));
      float detail=.97+.06*fract(51.25*fract(dot(floor((buildPos.xz+buildPos.y*vec2(.45,.61))*51.),vec2(.06711,.005837))));
      float lightPool=sin(buildPos.x*1.52)*cos(buildPos.z*1.91);
      float bounce=1.06+.05*lightPool;
      diffuseColor.rgb*=side*detail*bounce*mix(foot,1.,falloff);
    `);
  }
  for(const material of [solid,tile,clay,...pavements.values()])material.onBeforeCompile=bake;
  const color=new T.Color();
  for(const {kind,owner,mat,list} of map.values()){
    const mesh=new T.InstancedMesh(shapes[kind],mat,list.length);
    escalonarInstancias(mesh,list);
    for(let i=0;i<list.length;i++){
      const [m,c,,pane]=list[i];mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c));
      if(pane)pane.push({buffer:mesh.instanceMatrix,k:16*i+12,x:m.elements[12],z:m.elements[14]});
    }
    // El mapa de sombras estático se reutiliza durante varios fotogramas.
    // Las hojas móviles no deben quedar congeladas en su pase de instancias.
    const corredera=!!list[0][3];
    if(corredera)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.castShadow=mat===solid&&!corredera;mesh.receiveShadow=mat===solid;owner.add(mesh);
  }
  for(const {owner,mat,pos,uv} of patches.values()){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=mat!==signs;owner.add(mesh);
  }
  function update(t,dt,camera,p){
    if(camera?.position){
      // La niebla ya es opaca a esta distancia.
      base.visible=Math.hypot(max(0,abs(camera.position.x-201)-64),max(0,abs(camera.position.z-199)-27))<194;
      if(!base.visible)return;
    }
    if(p){
      for(const {x,z,w,d,a,roof,h} of roofs){
        roof.visible=!tapaVista(camera?.position,p,x,z,a,w,d,h);
      }
      for(const door of doors){
        const {x,z,w,a,s,pane}=door;
        const dx=p.x-x,dz=p.z-z;
        const lateral=abs(dx*cos(a)+dz*sin(a)),dist=abs(dz*cos(a)-dx*sin(a));
        const margen=door.offset>.18?.33:0;
        const to=(p.y||0)<2.57&&lateral<w*.5+.49+margen&&dist<3.02+margen?1:0;
        if(to===door.offset)continue;
        door.offset+=(to-door.offset)*(1-Math.exp(-dt*(to?11:5.8)));
        // La hoja ha de estar recogida al alcanzar el umbral incluso corriendo
        // o al situar al personaje allí de golpe desde el plano.
        if(to)door.offset=max(door.offset,min(1,(1.59-dist)*.971));
        if(abs(to-door.offset)<.00015)door.offset=to;
        const amount=door.offset*s*(w*.5+.042);
        // Un lote por material para todas las puertas correderas.
        const tx=cos(a)*amount,tz=sin(a)*amount;
        for(const leaf of pane){
          const {buffer,k}=leaf;
          buffer.array[k]=leaf.x+tx;
          buffer.array[k+2]=leaf.z+tz;
          buffer.needsUpdate=true;
        }
      }
    }
    club.color.setRGB(.86+.134*sin(t*3.24),.83+.158*sin(t*3.24+2),.87+.125*sin(t*3.24+4));
  }
  // El comedor, el autoservicio y el bar se construyen en el modelo del
  // recinto. Sus tableros ya tienen colisión. Complementar sólo los asientos,
  // montantes y muebles bajos de la pared para que no invadan los pasillos.
  frame(269,388.4,-.04,()=>{
    for(const x of [-11.2,-7.76,-4.32,2.75,6.17,9.57]){
      for(const z of [-2.4,1.16,4.21])for(const s of [-1,1])for(const k of [-1,1])
        hit(x+k*.42,z+s*.855,.455,.453,1.006);
    }
    for(let i=0;i<4;i++)hit(-10.2+i*4.44,-5.428,3.644,1.008,3.162);
    for(const x of [-12.66,0,12.66])hit(x,8.48,.115,.115,3.41);
  });
  frame(280.4,375.6,-.041,()=>{
    for(const z of [-5.24,-3.3,3.88,5.73])hit(-4.232,z,1.171,1.613,2.657);
    for(const z of [-6.9,-4.7,-2.5,2.5,4.7,6.97])hit(4.96,z,.182,.182,3.751);
  });
  frame(578,330,-.08,()=>{
    for(const x of [-8.85,-5.74,-2.74,2.74,5.74,8.85])hit(x,4.97,.168,.168,3.48);
    for(const x of [-8.46,8.46])hit(x,4.463,.743,.099,3.057);
    for(let i=0;i<9;i++)hit(-2.56+i*1.16+(i===5?.134:0),-.78+(i===2?.18:i===7?.13:0),.402,.402,.831);
    for(const x of [-7.36,-4.21,.07,3.46,6.87])for(const s of [-1,1]){
      hit(x+.84*s,2.74,.407,.407,.61);
      hit(x,2.74+.755*s,.407,.407,.61);
    }
  });
  return {walls,update};
}
