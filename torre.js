import {deposito} from './acabados.js'
import {brisa} from './brisa.js'
import {escalonar,visibilidad} from './detalle.js'
import * as T from 'three'

// Depósito de Mitjans. Escala estimada de la planta, proporciones de alzados
// y rotulación según las fotos 67, 142, 143 y 146 de oeleboele (2005).
// Coordenadas locales: -z hacia la autovía, +z hacia el camping.
export function crearTorre(scene) {
  const group = new T.Group()
  group.name = 'Torre · La Ballena Alegre'
  group.position.set(188.5, 0, 158.3)
  group.rotation.y = .08
  scene.add(group)

  const pi = Math.PI, sin = Math.sin, cos = Math.cos
  let seed = 1960
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const v = (x,y,z) => new T.Vector3(x,y,z)
  // Una sola malla opaca, incluidas las letras en relieve, la celosía y el jardín.
  const inicios=[], positions=[], colors=[], indices=[], palette = new Map()
  function vertex(x,y,z,c) {
    if (!palette.has(c)) palette.set(c,new T.Color(c))
    const col = palette.get(c)
    positions.push(x,y,z)
    colors.push(col.r,col.g,col.b)
  }
  function put(g,c) {
    inicios.push(indices.length)
    const n=positions.length/3, a=g.attributes.position
    for (let k=0;k<a.count;k++) vertex(a.getX(k),a.getY(k),a.getZ(k),c)
    if (g.index) for (let k of g.index.array) indices.push(n+k)
    else for (let k=0;k<a.count;k++) indices.push(n+k)
  }
  function face(c,a,b,d,e) {
    inicios.push(indices.length)
    const i=positions.length/3
    for (const p of [a,b,d]) vertex(p.x,p.y,p.z,c)
    indices.push(i,i+1,i+2)
    if(e){vertex(e.x,e.y,e.z,c);indices.push(i,i+2,i+3)}
  }
  const box = (x,y,z,w,h,d,c,rot=0) => put(new T.BoxGeometry(w,h,d).rotateX(rot).translate(x,y,z),c)
  const sphere = (x,y,z,w,h,d,c) => put(new T.IcosahedronGeometry(1,0).scale(w,h,d).translate(x,y,z),c)
  const up = v(0,1,0)
  function bar(a,b,r,c,top=r,sides=6){
    const axis=b.clone().sub(a), m=a.clone().lerp(b,.5)
    put(new T.CylinderGeometry(top,r,axis.length(),sides)
      .applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize())).translate(m.x,m.y,m.z),c)
  }

  const white='#fff9e6', stone='#eadfc7', bone='#f6eedb', iron='#5b635f', shade='#696f6a'
  const H=20.8, indicesCelosia=[]
  for (const s of [1,-1]) {
    // Módulos perforados. El alma gris queda en sombra, retranqueada.
    box(0,H/2,1.792*s,4.30,H,.29,'#7c8984')
    box(0,.15,1.845*s,4.47,.31,.392,stone)
    box(0,H-.046,1.86*s,4.45,.094,.36,white)
    const kCelosia=indices.length, marca=inicios.length
    for (let j=0;j<=32;j++) {
      const x=(j-16)*.136
      box(x,H/2,1.988*s,j%2?.033:.051,H-.05,.094,j%2?bone:white)
    }
    for (let i=1;i<104;i++) {
      box(0,i*.2,1.9935*s,4.4,i%4?.041:.047,.094,i%4?bone:white)
    }
    for(let i=kCelosia;i<indices.length;i++)indicesCelosia.push(indices[i])
    indices.length=kCelosia;inicios.length=marca
    for (const t of [-1,1]) {
      box(t*2.166,H*.5,1.827*s,.097,H,.411,bone)
      box(t*1.842,5.75,s*1.482,.24,11.5,.205,'#a49d86')
    }
    // Tres vanos laterales abiertos con los cantos de forjado vistos.
    for(const y of [2.77,5.52,8.27,11.02]) {
      box(0,y-.11,0,3.98,.22,3.43,'#aba78f')
      box(s*2.002,y-.155,0,.255,.31,3.37,bone)
      box(s*1.806,y-.352,0,.175,.094,3.43,shade)
    }
    for(const y of [0,11.02,13.42,15.82,18.22]) {
      const end = y===0?2.77:y+2.4
      // Placas onduladas, solapadas en cursos independientes.
      function edge(j,alt) {return v(s*(2.004+.052*cos(j*pi/2)),alt,(j/32-.5)*3.3)}
      for(let j=0;j<32;j++) {
        face(j%4===0?white:bone,edge(j,y),edge(j+1,y),edge(j+1,end-.025),edge(j,end-.025))
      }
      box(s*1.993,end-.025,0,.123,.051,3.35,stone)
    }
    bar(v(s*.74,0,1.22),v(s*.74,11.2,1.22),.079,'#806f57')
  }
  for(const x of [-.32,.32]) bar(v(x,.09,-.9),v(x,11.2,-.9),.041,iron)
  for(let i=0;i<34;i++) box(0,i*.32,-.9,.65,.031,.042,'#9b9380')
  box(0,20.56,0,4,.19,3.4,'#aaa591')
  box(.18,20.78,.53,1.13,.205,.9,'#817f70')
  box(.18,20.897,.53,1.18,.047,.96,'#cdc2a6')

  // Los perfiles se dibujan en el plano exterior de la fachada, con Y descendente.
  function path(d,hole=false) {
    const p = hole?new T.Path():new T.Shape()
    const seq = d.match(/[MLCQ]|-?[0-9.]+/g)
    let i=0
    const n=()=>+seq[i++]
    while(i<seq.length) {
      switch(seq[i++]) {
        case 'M':p.moveTo(n(),n());break
        case 'C':p.bezierCurveTo(n(),n(),n(),n(),n(),n());break
        case 'Q':p.quadraticCurveTo(n(),n(),n(),n());break
        default:i--;if(seq[i]==='L')i++;p.lineTo(n(),n())
      }
    }
    p.closePath()
    return p
  }
  function applique(d,x,y,w,h,z,depth,c,side=-1) {
    const [rim,...holes]=d.split('|'), sh=path(rim)
    sh.holes = holes.map(q=>path(q,true))
    const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:6})
    g.scale(w,-h,1).translate(x,y,z)
    if (side<0) g.rotateY(pi)
    put(g,c)
  }
  // Letras estrechas de chapa pintada. Contornos en una cuadrícula de 10 × 20.
  const glyph = {
    C:'M10 6 6.7 6 6.7 3 3.3 3 3.3 17 6.7 17 6.7 13 10 13 10 17 Q10 20 7 20 3 20 Q0 20 0 17 0 3 Q0 0 3 0 7 0 Q10 0 10 3',
    A:'M0 20 3 0 7 0 10 20 6.6 20 6.15 16 3.85 16 3.4 20|M4.15 13 5 5.2 5.85 13',
    M:'M0 20 0 0 2.45 0 5 12.6 7.55 0 10 0 10 20 7.66 20 7.66 12.6 6.1 20 3.9 20 2.34 12.6 2.34 20',
    P:'M0 20 0 0 7 0 Q10 0 10 3 10 10 Q10 13 7 13 3.3 13 3.3 20|M3.3 3 6.7 3 6.7 10 3.3 10',
    I:'M0 0 10 0 10 20 0 20',
    N:'M0 20 0 0 3 0 6.85 10.1 6.85 0 10 0 10 20 7 20 3.15 10 3.15 20',
    G:'M10 6 6.7 6 6.7 3 3.3 3 3.3 17 6.7 17 6.7 12.3 4.7 12.3 4.7 9.3 10 9.3 10 17 Q10 20 7 20 3 20 Q0 20 0 17 0 3 Q0 0 3 0 7 0 Q10 0 10 3',
    L:'M0 0 3.35 0 3.35 16.8 10 16.8 10 20 0 20',
    B:'M0 0 6.85 0 Q10 0 10 3 10 7.45 Q10 9.3 8.53 9.8 Q10 10.47 10 12.3 10 17 Q10 20 7 20 0 20|M3.3 3 6.6 3 6.6 8 3.3 8|M3.3 11.1 6.6 11.1 6.6 17 3.3 17',
    E:'M0 0 10 0 10 3.16 3.35 3.16 3.35 8.15 8.45 8.15 8.45 11.3 3.35 11.3 3.35 16.84 10 16.84 10 20 0 20',
    R:'M0 0 6.85 0 Q10 0 10 3 10 8 Q10 10 8.22 10.7 Q10 11.45 10 13.22 10 20 6.6 20 6.6 12.3 3.3 12.3 3.3 20 0 20|M3.3 3 6.6 3 6.6 9 3.3 9'
  }
  function caption(t,x,y,width,h,z,space) {
    const factors=[...t].map(g=>g==='M'?1.285:g==='I'?.381:g==='A'?1.07:g==='L'?.928:1)
    const w=(width-space*(t.length-1))/factors.reduce((a,b)=>a+b)
    for(let i=0;i<t.length;i++) {
      const g=glyph[t[i]], scale=factors[i]*w
      applique(g,x+.028,y-.051,scale*.1,h*.05,z,.055,'#762d34')
      applique(g,x,y,scale*.1,h*.05,z+.049,.069,'#cf2433')
      x+=scale+space
    }
  }
  caption('LA',-2.045,15.67,1.087,.935,2.053,.095)
  caption('BALLENA',-2.045,14.515,4.09,.935,2.053,.096)
  caption('ALEGRE',-2.045,13.36,3.492,.935,2.053,.096)
  box(0,22.047,-1.98,6.12,2.21,.17,'#918f80')
  box(0,22.047,-2.083,6.04,2.12,.059,white)
  caption('CAMPING',-2.809,22.889,5.618,1.684,2.114,.126)
  for(const s of [-1,1]) {
    box(0,22.047+s*1.07,-1.94,6.155,.044,.265,stone)
    box(s*3.035,22.047,-1.94,.054,2.2,.27,bone)
    bar(v(s*2.13,H,1.86),v(s*2.13,22.8,-1.9),.04,iron)
    bar(v(s*1.95,20.37,-1.88),v(s*1.95,23.12,-1.88),.063,iron)
    bar(v(s*2.13,H,1.86),v(s*2.13,21,-1.88),.057,iron)
    box(0,22.05+s*.77,-1.86,5.97,.071,.074,iron)
  }
  for(let i=-3;i<=3;i++) box(i*.905,22.05,-1.865,.065,2.15,.095,stone)
  // Proyector sobre el voladizo corto de la marquesina.
  box(0,20.77,-2.415,.135,.11,.874,iron)
  box(0,20.906,-2.827,.439,.241,.205,'#41494a',-.45)
  box(0,20.953,-2.733,.35,.165,.025,'#fff0c1',-.45)
  // Silueta, chapas superpuestas, sonrisa y nervios de los dos escudos.
  // El relieve posterior refleja la luz y no lleva el nombre del camping debajo.
  const body='M1 71 Q13 52 49 53 C116 51 142 108 105 193 Q89 229 83 268 Q70 242 77 218 Q61 222 42 220 Q62 191 98 196 Q93 156 59 138 Q11 133 3 103 Q7 88 1 71'
  const fin='M110 100 Q131 123 161 112 Q147 133 117 124'
  const jets=['M46 42 Q41 14 46 0 Q53 -1 52 6 Q48 17 48 42',
    'M38 43 Q31 27 19 18 Q18 11 24 11 Q34 17 38 43',
    'M54 43 Q60 16 72 12 Q79 13 74 20 Q64 24 54 43']
  const smile='M3 73 Q47 99 99 84 Q61 118 3 102 Q6 85 3 73'
  for(const s of [-1,1]) {
    const road = s<0
    const blue=road?'#286380':'#9fa9aa', deep=road?'#152f45':'#616e73', mid=road?'#1f465e':'#78898f'
    const glint=road?'#6494a0':'#dedfd5'
    const scale=road?.01734:.01721, left=road?-1.188:-1.227, top=20.445
    const detail=(shape,z,depth,c)=>applique(shape,left,top,scale,scale,2.053+z,depth,c,s)
    for(const jet of jets)detail(jet,0,.074,road?'#225380':'#507ca7')
    // Contrachapa más oscura y algo desplazada, anclada sobre la celosía.
    applique(body,left+.051,top-.084,scale,scale,2.042,.016,road?'#263f4c':'#647173',s)
    applique(fin,left+.05,top-.08,scale,scale,2.042,.016,deep,s)
    detail(fin,0,.088,deep)
    detail('M118 109 Q136 123 154 116 Q146 126 121 124',.083,.014,mid)
    detail(body,.004,.094,deep)
    detail('M1 71 Q15 53 50 54 Q82 53 106 81 Q91 126 59 138 Q10 131 3 103 Q7 88 1 71',.091,.033,blue)
    detail('M2 71 C17 53 36 51 60 56 Q26 57 37 84 Q16 81 2 71',.122,.008,mid)
    detail('M3 103 Q36 116 59 138 Q14 130 3 103',.123,.008,mid)
    detail('M56 137 Q88 127 105 83 Q116 109 116 147 Q102 184 98 193 Q90 154 56 137',.097,.013,mid)
    detail('M42 220 Q61 193 100 196 Q86 207 77 218 Q59 221 42 220',.093,.021,blue)
    detail('M51 216 Q73 203 93 198 Q75 206 70 216',.112,.01,mid)
    detail('M84 265 Q90 217 107 190 C142 104 118 58 59 54 Q106 61 113 95 Q137 145 100 195 Q80 231 84 265',.099,.011,deep)
    detail('M57 136 Q91 113 106 82 Q87 124 59 139',.123,.006,glint)
    detail('M3 73 Q14 53 53 54 C26 57 11 63 3 73',.135,.006,glint)
    detail('M46 219 Q63 197 99 196 Q68 204 46 219',.117,.009,glint)
    detail('M118 109 Q138 123 161 112 Q147 127 119 116',.094,.008,mid)
    detail(smile,.129,.017,'#fff8dd')
    // Juntas oscuras entre las placas de esmalte blanco.
    for(let i=1;i<13;i++) {
      const t=i/13
      const x=3+88*t+8*t*t, y=73+52*t-41*t*t
      const x1=x-.91-4*sin(pi*t), w=1.46-.49*t
      const u=(116-Math.sqrt(116*116-80*(x1-3)))/40, y2=102+32*u-50*u*u
      detail(`M${x-w} ${y} Q${(x+x1)/2-2} ${(y+y2)/2} ${x1} ${y2} L${x1+w} ${y2} Q${(x+x1)/2} ${(y+y2)/2} ${x+.4} ${y}`,.146,.008,road?deep:'#6b7778')
    }
    for(let i=0;i<5;i++){
      const x=83+5.25*i,y=120-7.5*i, h=25+8*i
      detail(`M${x} ${y} Q${x+16} ${y+h*.42} ${x+4} ${y+h} Q${x+11} ${y+h*.42} ${x} ${y}`,.11,.008,glint)
    }
    detail('M34 59 Q68 50 94 74 Q66 56 34 59',.125,.009,glint)
    detail('M82 246 Q81 223 97 202 Q83 228 82 246',.098,.009,glint)
    const stud=(x,y,r,d,c)=>sphere((left+x*scale)*s,top-y*scale,(2.053+d)*s,r,r,.016,c)
    stud(102,81,.067,.135,road?'#fffae5':glint)
    stud(102,81,.026,.153,deep)
    if(!road) for(const [x,y] of [[15,68],[41,61],[76,66],[21,115],[55,129],[112,122],[98,173],[89,214],[52,215],[137,119]]){
      stud(x,y,.021,y<132?.145:.124,'#4e585b')
    }
  }

  // Jardín. Los bordes respetan el paso del camino de servicio que rodea la torre.
  const green=[[-15.3,-4.8],[5.16,-5.24],[3.12,.1],[1.68,6.65],[-4.6,5.87],[-15.5,1.67]]
  put(new T.ShapeGeometry(new T.Shape(green.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-pi/2).translate(0,.071,0),'#86a657')
  for(let i=0;i<green.length;i++) {
    const [x,z]=green[i],[x1,z1]=green[(i+1)%green.length]
    bar(v(x,.054,z),v(x1,.054,z1),.072,'#c9ba99',.072,5)
  }
  // Manchas de semisombra y recorte de hierba, sin transparencias.
  function patch(x,y,z,rx,rz,c,n=13) {
    const p=[]
    for(let k=0;k<n;k++){
      const a=pi*2*k/n, r=.9+.1*rnd()
      p.push(v(x+rx*cos(a)*r,y,z+rz*sin(a)*r))
    }
    for(let j=1;j<n-1;j++)face(c,p[0],p[j+1],p[j])
  }
  patch(0,.076,0,3.98,3.62,'#718f4d')
  patch(0,.08,0,3.57,3.16,'#5d7d48')
  function shrubs(x,z,h,w) {
    patch(x,.082,z,w*1.35,w*1.12,'#617e3f')
    sphere(x,h*.43,z,w,h*.53,.88*w,'#517538')
    for(let j=0;j<12;j++){
      const a=2.4*j, r=.46+.24*rnd()
      const y=.43+.19*sin(j*4.1)
      sphere(x+w*cos(a)*r,y*h,z+w*sin(a)*r*.9,.52*w,h*(.35+.15*rnd()),w*.46,
        ['#6b8d39','#7c9a41','#486f38','#597d33'][j%4])
    }
    sphere(x,h*.8,z,.65*w,h*.34,.67*w,'#8ba94c')
  }
  for(const a of [[-12.6,-2.16,2.02,2.05],[-9.14,-2.74,2.5,2.11],[-6.3,-3.6,1.67,1.57],[-4.7,-3.31,1.41,1.09],[-2.9,-3.69,.99,1.04],[3.4,-3.24,1.64,1.3],[-2.61,1.67,1.39,.9],[-2.13,3.2,.96,.89]]) shrubs(...a)
  // Washingtonias agrupadas, con estípites anillados y hojas en abanico.
  function palm(x,z,h,size,leanX=0,leanZ=0) {
    const radius=h>5?.23:.15
    patch(x,.084,z,1.3,1.02,'#647f42')
    patch(x,.088,z,h>8?.71:.48,h>8?.66:.43,'#967145')
    if(h>8)for(let k=0;k<8;k++){
      const a=k*2.39+h
      bar(v(x,.344,z),v(x+cos(a)*(.44+.08*sin(k)),.094,z+.43*sin(a)),.067,
        k%3===0?'#ab8661':'#856441',.012,5)
    }
    const trunk=t=>v(x+leanX*t,h*t,z+leanZ*t)
    const head=trunk(1)
    bar(trunk(0),head,radius*1.19,'#9b7955',radius*.83,9)
    // Anillos de cicatrices de poda en la base y parte alta del fuste.
    const n=Math.floor(h/.24)
    for(let i=0;i<n;i++) {
      const t=i/n, ctr=trunk(t)
      const r=radius*(1.34-.31*t)
      const m=(i%3===0?5:3)
      for(let j=0;j<m;j++) {
        const a=pi*(2*j/m+t*5)
        function p(delta,r_,dy) {
          return v(ctr.x+cos(a+delta)*r_,ctr.y+dy,ctr.z+sin(a+delta)*r_)
        }
        face(i%2?'#b6996e':'#c6ac80',p(-.52,r,.01),p(0,r*1.18,.18),p(.52,r,.01),p(0,r*.98,-.07))
      }
    }
    sphere(head.x,h-.24*size,head.z,.49*size,.96*size,.49*size,'#876438')
    for(let j=0;j<12;j++){
      const a=j*2.4, dir=(r,h)=>v(head.x+r*cos(a)*size,head.y+h*size,head.z+r*sin(a)*size)
      const root=dir(.12,-.32), tip=dir(.24+.08*sin(4*j),1.25+.46*sin(j))
      const A=dir(.35,.68), B=A.clone().add(v(-.28*sin(a)*size,0,.28*cos(a)*size))
      face(j%2?'#9abb39':'#88a835',root,A,tip,B)
    }
    for(let i=0;i<31;i++) {
      const alpha=i*2.39996+.26*rnd(), u=cos(alpha), w=sin(alpha)
      const incline=-1.14+i/30*2.72
      const L=size*(1.73+.53*rnd())
      const color=i<5?['#957139','#967e42','#77633a']:i<14?
        ['#446d36','#557930','#628733']:i<23?['#8fa938','#728f34','#729d39']:['#b5cb4e','#8fa33a','#9bc351']
      const pt=(d,y,b=0)=>v(head.x+d*u-b*w,head.y+y,head.z+d*w+b*u)
      const jx=L*.44*cos(incline)+.128*size, jy=L*.44*sin(incline)+.18*size
      const joint=pt(jx,jy)
      const base=pt(.13*size,-.19*size)
      face(color[0],base,pt(.13*size,-.19*size,.105*size),pt(jx,jy,.058*size),joint)
      face(color[1],base,pt(.13*size,-.083*size),pt(jx,jy+.053*size),joint)
      const bend=incline-.68, span=L*.38
      function ray(t,dist,fold) {
        const len=L*dist*(1-.41*t*t)
        const y=jy+len*sin(bend)-dist*dist*L*.51+fold*.06*size
        return pt(jx+len*cos(bend),y,t*span)
      }
      for(let k=0;k<6;k++){
        const a=k/3-1, b=(k+1)/3-1, left=ray(a,.35,k%2), right=ray(b,.35,(k+1)%2)
        const tip=ray((a+b)*.5,.63+.195*rnd(),0)
        face(color[k%2],joint,left,right)
        face(color[k%2+1],left,tip,right)
      }
    }
  }
  palm(-4.69,-1.47,14.18,1.14,-.96,-.3)
  palm(-4.17,-.37,12.79,1.15,.42,.49)
  palm(-5.3,-.24,10.06,1.02,-1.47,.58)
  palm(2.83,-.5,15.09,1.17,2.29,-.77)
  palm(3.02,-1.74,10.73,1.03,1.19,-1.1)
  palm(-7.02,.04,2.13,.91,-.14,.12)
  palm(-5.58,1.64,1.34,.71)
  palm(2.42,-3.38,1.5,.72)
  palm(-3.17,2.73,1.76,.86)
  for(let i=0;i<216;i++) {
    const x=-14.4+16.9*rnd(), z=-4.5+rnd()*(6.02+(x+14)*.295)
    const c=['#a9b953','#7a9943','#a1b34f','#9ab444'][i%4]
    const len=.054+rnd()*.115
    face(c,v(x-.038,.071,z),v(x,.071,z+.07),v(x+len*.44,len+.071,z+.01))
    face(c,v(x,.071,z-.022),v(x+.05,.071,z),v(x+len*.99,len*.84+.071,z-.02))
  }

  // Remate interior del jardín. Losas de paso irregulares en el lado de servicio.
  for(let i=0;i<6;i++){
    const x=1.01+.074*sin(i*3),z=2.57+i*.664
    patch(x,.088,z,.816,.388,'#70833f',9)
    put(new T.BoxGeometry(1.37-.085*sin(i),.04,.559).rotateY(.052*cos(i)).translate(x,.103,z),i%3?'#d7c6a4':'#d0bc93')
  }
  for(const [x,z] of [[-2.8,-2.16],[-6.3,1.11],[-1.42,3.54],[-5.33,2.32]]){
    for(let i=0;i<13;i++){
      const a=i*2.39+z,h=.24+.36*sin(i*3.11+.35)**2,r=.08+.21*rnd()
      const punta=v(x+cos(a)*r,h,z+sin(a)*r)
      face(i%2?'#adc166':'#739039',v(x,.076,z),v(x+.16*cos(a)-.045*sin(a),h*.66,z+.16*sin(a)+.045*cos(a)),punta)
      face('#5b7f4a',v(x,.076,z),v(x+.11*cos(a)+.069*sin(a),h*.56,z+.11*sin(a)-.069*cos(a)),punta)
    }
  }
  // Asta y bandera blanca. La tela se deforma por filas, sin mover el borde izado.
  const mastX=.09,mastZ=-.32,top=26.23
  bar(v(mastX,20.54,mastZ),v(mastX,top,mastZ),.055,'#b0a894',.029,10)
  sphere(mastX,top,mastZ,.076,.076,.076,'#d7ad59')
  for(let k=0;k<2;k++){
    bar(v(mastX,top-.09-1.511*k,mastZ),v(mastX,top-.168-1.511*k,mastZ),.069,'#ccac6a')
  }
  bar(v(mastX+.078,20.72,mastZ),v(mastX+.078,top-.06,mastZ),.008,'#f6edd6')
  const solid=new T.BufferGeometry()
  solid.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  solid.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  solid.setIndex(indices)
  // Los perfiles de ambas alturas comparten datos sin recalcular vértices.
  const reticula=new T.BufferGeometry()
  for(const a of ['position','color'])reticula.setAttribute(a,solid.attributes[a])
  reticula.setIndex(indicesCelosia);reticula.computeVertexNormals()
  solid.computeVertexNormals()
  const main=new T.Mesh(solid,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  deposito(main.material,scene)
  main.name='Depósito · celosía, letras, emblemas, palmeras'
  main.castShadow=true
  main.receiveShadow=true
  group.add(main)
  const huecos=new T.Mesh(reticula,main.material)
  huecos.name='Celosía · vanos y jambas';huecos.receiveShadow=huecos.castShadow=true
  group.add(huecos)
  // Baldosa de dos columnas y cuatro filas. Mipmaps para conservar un
  // valor medio estable cuando cada jamba ocupa menos de un píxel.
  const malla=document.createElement('canvas')
  malla.width=128;malla.height=256
  const gc=malla.getContext('2d')
  gc.fillStyle='#84918e';gc.fillRect(0,0,128,256)
  for(let i=0;i<2;i++)for(let j=0;j<4;j++){
    const x=64*i,y=64*j,w=i?15:23,h=j?13:15
    gc.fillStyle='#616e67';gc.fillRect(x,y,54,46)
    gc.fillStyle='#9da39a';gc.fillRect(x+11,y+11,47,45)
    gc.fillStyle=i?bone:white;gc.fillRect(x-w/2,y,w,64)
    if(i===0)gc.fillRect(128-w/2,y,w/2,64)
    gc.fillStyle=j?bone:white;gc.fillRect(x,y-h/2,64,h)
    if(j===0)gc.fillRect(x,256-h/2,64,h/2)
  }
  const repeticion=new T.CanvasTexture(malla)
  repeticion.colorSpace=T.SRGBColorSpace
  repeticion.wrapS=repeticion.wrapT=T.RepeatWrapping
  repeticion.repeat.set(16,26);repeticion.anisotropy=2
  const perfil=new T.PlaneGeometry(4.352,H)
  const perfiles=[]
  const matPerfil=new T.MeshLambertMaterial({map:repeticion})
  for(const lado of [-1,1]){
    const plano=new T.Mesh(perfil,matPerfil)
    plano.name='Celosía filtrada · vista lejana';plano.visible=false
    plano.position.set(0,H/2,2.035*lado);plano.rotation.y=lado<0?pi:0
    plano.receiveShadow=true;group.add(plano);perfiles.push(plano)
  }

  const canvas=document.createElement('canvas')
  canvas.width=512; canvas.height=256
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fffcf4'
  ctx.fillRect(0,0,512,256)
  ctx.fillStyle='#f0e2c7';ctx.fillRect(0,0,14,256)
  ctx.strokeStyle='#c2b59b';ctx.lineWidth=1.3;ctx.setLineDash([5,2])
  ctx.strokeRect(17,5,489,246);ctx.setLineDash([])
  for(const y of [10,246]){
    ctx.beginPath();ctx.arc(7,y,4.7,0,pi*2);ctx.fillStyle='#ad8651';ctx.fill()
    ctx.beginPath();ctx.arc(7,y,2.8,0,pi*2);ctx.fillStyle='#716b5b';ctx.fill()
  }
  ctx.globalCompositeOperation='destination-out'
  ctx.fillStyle='#cccccc47';ctx.fillRect(502,0,10,256)
  ctx.fillStyle='#cccccc23';ctx.fillRect(0,0,512,7);ctx.fillRect(0,249,512,7)
  ctx.globalCompositeOperation='source-over'
  ctx.save()
  ctx.translate(196,16)
  ctx.scale(.74,.74)
  ctx.fillStyle='#225a90'
  for(const d of [fin,body,...jets])ctx.fill(new Path2D(d+'Z'))
  ctx.fillStyle='white'
  ctx.fill(new Path2D(smile+'Z'))
  ctx.beginPath();ctx.arc(102,81,4,0,pi*2);ctx.fill()
  ctx.restore()
  ctx.font='bold italic 16px sans-serif'
  ctx.textAlign='center'
  ctx.fillStyle='#b42232'
  ctx.fillText('LA BALLENA ALEGRE',256,236)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  const cloth=new T.PlaneGeometry(1,1,18,6)
  const flag=new T.Mesh(cloth,new T.MeshLambertMaterial({side:T.DoubleSide,map:tex,transparent:true,opacity:.957}))
  flag.name='Bandera del camping'
  flag.position.set(mastX,top-.12,mastZ)
  group.add(flag)
  const {position,uv}=cloth.attributes
  position.setUsage(T.DynamicDrawUsage)
  escalonar(solid,inicios)
  const filtrar=visibilidad(scene,[group])
  function update(t,dt,camera) {
    filtrar(camera)
    if(camera?.isPerspectiveCamera){
      const d=camera.position.distanceTo(group.position)*1.95/camera.projectionMatrix.elements[5]
      huecos.visible=d<(huecos.visible?42:36)
      for(const plano of perfiles)plano.visible=!huecos.visible
    }
    if(camera&&(!flag.layers.mask||group.position.distanceToSquared(camera.position)>195*195))return
    const viento=brisa(t,188.5,158.3,.04)
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i), down=1-uv.getY(i)
      const phase=t*3.65-u*8.15+down*.78
      position.setXYZ(i,
        (2.94+.23*viento)*u-u*.099*sin(phase),
        -1.525*down-(.42-.37*viento)*u+.146*u*sin(phase*.67),
        -.71*u+u*((.192+.316*viento)*sin(phase)+.104*sin(phase*1.74+down)))
    }
    position.needsUpdate=true
    cloth.computeVertexNormals()
  }
  update(0)
  return {update}
}
