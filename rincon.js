// La esquina del súper: el armario de la luz, la papelera y el arriate. Chapa
// pintada muchas veces, con su óxido, sus pegatinas y la pinaza que le cae encima.
import * as T from 'three'
import {Pieza} from './envases.js'
const {PI,sin,cos,min,max,abs,floor}=Math
export function crearRincon(scene,{lamina,pinta,P,rnd,material}){
 const g=lamina.g,{rect,punto,linea,forma,letra,D}=P,f=new Pieza(lamina.liso)
 // Pintura verde a brocha: dos manos, polvo abajo, desconchones y chorretes.
 function chapa(w,h,{base='#2c6b4a',oxido=10,polvo=.5}={}){
  rect(0,0,w,h,base)
  for(let i=0;i<w*h/110;i++){g.globalAlpha=rnd(.05,.16);punto(rnd(0,w),rnd(0,h),rnd(1,5),i%2?'#4d9870':'#184832',rnd(1,9))}
  for(let i=0;i<w/5;i++){g.globalAlpha=rnd(.04,.12);const x=rnd(0,w);linea(i%2?'#7fbf9a':'#123a28',rnd(.6,1.8),[x,rnd(0,h*.4)],[x+rnd(-2,2),rnd(h*.5,h)])}
  g.globalAlpha=1
  for(let i=0;i<oxido;i++){
   const x=rnd()<.6?(rnd()<.5?rnd(0,9):w-rnd(0,9)):rnd(0,w),y=rnd()<.5?h-rnd(0,h*.13):rnd(0,h),r=rnd(1.5,5.5)
   g.globalAlpha=.35;punto(x,y,r*1.7,'#5b2f17',r*1.4);g.globalAlpha=1;punto(x,y,r,'#a7582a',r*rnd(.5,1));punto(x-r*.2,y-r*.2,r*.5,'#7a3d1e')
   const l=rnd(8,34),q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'#94502888');q.addColorStop(1,'#94502800');rect(x-1.2,y,2.6,l,q)
  }
  const q=g.createLinearGradient(0,h*(1-.34*polvo),0,h);q.addColorStop(0,'#c9ae7c00');q.addColorStop(1,'#c9ae7ca8');rect(0,h*(1-.34*polvo),w,h*.34*polvo+1,q)
  rect(0,0,w,2,'#ffffff44')
 }
 const relieve=(x,y,w,h,s=1)=>{linea(s>0?'#7fc29caa':'#0d2f20aa',2.4,[x,y+h],[x,y],[x+w,y]);linea(s>0?'#0d2f20bb':'#7fc29c99',2.4,[x+w,y],[x+w,y+h],[x,y+h])}
 const rejilla=(x,y,w,n)=>{for(let i=0;i<n;i++){rect(x,y+i*11,w,6,'#0d2a1e');rect(x,y+i*11+6,w,2,'#7fc29c')}}
 const frente=pinta('armarioF',420,390,(w,h)=>chapa(w,h,{base:'#1f5f3f',oxido:9,polvo:.45}))
 const lado=pinta('armarioL',190,390,(w,h)=>chapa(w,h,{base:'#1f5f3f',oxido:6,polvo:.45}))
 const tapa=pinta('armarioT',400,180,(w,h)=>{chapa(w,h,{base:'#286d4b',oxido:8,polvo:0});for(let i=0;i<34;i++){const x=rnd(0,w),y=rnd(0,h),a=rnd(0,6),l=rnd(7,14);linea(['#a8814c','#c8a268','#7c5a34'][i%3],1.5,[x,y],[x+cos(a)*l,y+sin(a)*l])}})
 // La placa gris: aluminio cepillado, con su rayo.
 const placa=pinta('armarioP',330,350,(w,h)=>{
  rect(0,0,w,h,'#a9b1b1');for(let i=0;i<620;i++){g.globalAlpha=rnd(.06,.2);const y=rnd(0,h),x=rnd(-60,w);linea(i%2?'#e2e8e7':'#6d7778',rnd(.6,1.5),[x,y],[x+rnd(50,190),y])}
  for(let i=0;i<9;i++){g.globalAlpha=rnd(.25,.5);const x=rnd(20,w-40),y=rnd(20,h-20);linea('#66706f',1,[x,y],[x+rnd(8,34),y+rnd(-14,14)])}g.globalAlpha=1
  const q=g.createLinearGradient(0,h*.72,0,h);q.addColorStop(0,'#b99e6e00');q.addColorStop(1,'#b99e6e88');rect(0,h*.72,w,h*.28,q)
  const x=w/2,y=h*.37;rect(x-45,y-60,90,122,'#0002');rect(x-45,y-62,90,122,'#f3f1e4');linea('#c9c5b2',2,[x-45,y-62],[x+45,y-62],[x+45,y+60],[x-45,y+60],[x-45,y-62])
  forma('#d8930c',[x+15,y-46],[x-27,y+9],[x-3,y+9],[x-15,y+46],[x+28,y-11],[x+4,y-11]);forma('#ffc91f',[x+13,y-42],[x-22,y+6],[x+2,y+6],[x-11,y+38],[x+23,y-8],[x-1,y-8])
 })
 const hormigon=pinta('hormigon',220,90,(w,h)=>{rect(0,0,w,h,'#b7b2a4');for(let i=0;i<420;i++){g.globalAlpha=rnd(.15,.5);punto(rnd(0,w),rnd(0,h),rnd(.6,2.6),i%3?'#8f8a7d':'#d9d5c8')}g.globalAlpha=1;linea('#7d786c',1.4,[30,0],[38,24],[33,44],[46,90]);for(let i=0;i<5;i++){g.globalAlpha=.3;punto(rnd(0,w),h,rnd(12,30),'#6f7f4c',7)}g.globalAlpha=1})
 const cara=(z,x,y,q,w,h,o={})=>f.plano(z,x,y,q,w,h,{brillo:.28,...o})
 const Y=.06
 // El cajón de siempre: cuerpo verde, tapa que vuela y placa gris con el rayo.
 f.en(229.342,Y,215.57,0,()=>{
  const w=1.041,d=.46,h=.97
  f.caja('#1f5f3f',0,h/2,0,w,h,d,{r:.022,brillo:.3})
  const m=.03;cara(frente,0,h/2,d/2+.0015,w-m*2,h-m*2);cara(frente,0,h/2,-d/2-.0015,w-m*2,h-m*2,{ry:PI});cara(lado,w/2+.0015,h/2,0,d-m*2,h-m*2,{ry:PI/2});cara(lado,-w/2-.0015,h/2,0,d-m*2,h-m*2,{ry:-PI/2})
  // Tapa, con su goterón
  f.caja('#174a31',0,h+.006,0,w+.05,.02,d+.03);f.caja('#286d4b',0,h+.058,0,w+.13,.092,d+.08,{r:.024,brillo:.4});f.plano(tapa,0,h+.1055,0,w+.075,d+.025,{rx:-PI/2,brillo:.3})
  // Placa atornillada, con el canto doblado
  const y=.518,z=d/2;f.caja('#173e2b',0,y,z+.006,.775,.82,.012,{r:.004});f.caja('#a9b1b1',0,y,z+.022,.743,.788,.036,{r:.012,brillo:.7});f.plano(placa,0,y,z+.0415,.715,.76,{brillo:.6})
  for(const a of [-1,1])for(const b of [-1,1]){f.cil('#c3caca',a*.325,y+b*.347,z+.045,.013,.009,{rx:PI/2,n:12,brillo:1});f.caja('#59615f',a*.325,y+b*.347,z+.050,.018,.003,.002,{rz:a*b*.6})}
  f.cil('#7f898a',.30,y,z+.046,.017,.012,{rx:PI/2,n:14,brillo:1});f.caja('#23262b',.30,y,z+.053,.004,.016,.002)
  // Cuatro hierbas al pie
  for(let i=0;i<20;i++){const s=i%2?1:-1;f.pon(new T.ConeGeometry(.007,rnd(.05,.13),3),['#6f8a3c','#8fa352','#b8a45c'][i%3],{x:rnd(-.5,.5),y:.03,z:s*(d/2+.02),rx:s*rnd(0,.4),rz:rnd(-.5,.5)})}
 })
 // ——— Papelera ———
 const duelas=pinta('papelera',420,190,(w,h)=>{
  chapa(w,h,{oxido:22,polvo:.7})
  // Chapa troquelada en hileras de ranuras
  for(let i=0;i<28;i++)for(let j=0;j<3;j++){const x=i*15+4,y=30+j*46;g.fillStyle='#0c281c';g.beginPath();g.roundRect(x,y,7,36,3.5);g.fill();linea('#7fc29c',1.3,[x+7.6,y+4],[x+7.6,y+32])}
  for(let i=0;i<2;i++){const x=105+i*210;rect(x-44,62,88,62,'#2c6b4a');relieve(x-44,62,88,62);D.ballena(x-6,98,25,'#f2f4e6')}
 })
 f.en(229.749,Y,213.819,0,()=>{
  f.cil('#fff',0,.03,0,.27,.08,{zona:hormigon,n:22});for(let i=0;i<3;i++){const a=i*2.1;f.caja('#1c4a33',.19*cos(a),.10,.19*sin(a),.04,.09,.04)}
  f.cil('#173e2b',0,.47,0,.196,.68,{n:24});f.cil('#fff',0,.48,0,.216,.68,{n:28,hueco:1,zona:duelas,ry:-PI/2,brillo:.3,r2:.232})
  for(const [y,r] of [[.145,.218],[.82,.234]])f.pon(new T.TorusGeometry(r,.013,7,28),'#347a56',{y,rx:PI/2,brillo:.5})
  // La bolsa asoma, doblada sobre el borde
  f.torno('#2b2f33',[[.18,.72],[.205,.80],[.236,.845],[.246,.83],[.243,.775]],{n:26,brillo:.8});for(let i=0;i<9;i++)f.caja('#3a4046',.246*cos(i*.7),.79,.246*sin(i*.7),.004,.075,.03,{ry:-i*.7,rz:.1,brillo:.9})
  // Capucha con dos bocas y cenicero
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;f.caja('#2c6b4a',.20*cos(a),.935,.20*sin(a),.03,.21,.012,{ry:-a+PI/2,brillo:.4})}
  f.torno('#2f7350',[[.255,1.03],[.262,1.045],[.235,1.09],[.15,1.135],[.10,1.145]],{n:28,brillo:.45});f.torno('#9aa3a2',[[.10,1.145],[.095,1.165],[.078,1.165],[.07,1.13],[0,1.13]],{n:20,brillo:1});f.cil('#cbbd94',0,1.135,0,.072,.014,{n:16})
  f.torno('#1c4a33',[[.10,1.02],[.25,1.03]],{n:26})
  // Lo que alguien no acabó de meter
  f.en(.12,.86,.10,.6,()=>{f.caja('#e8415e',0,.0,0,.07,.11,.045,{rz:.5,r:.004,brillo:.4});f.tubo('#fff',[[-.01,.05,0],[-.03,.10,0],[-.07,.115,0]],.004,{n:5,k:5})});f.en(-.08,.85,.05,0,()=>f.bola('#f4efdf',0,0,0,.05,.045,.05,{n:7}))
 })
 // ——— Arriate de la entrada ———
 const tierra=pinta('tierra',240,90,(w,h)=>{rect(0,0,w,h,'#6b4a30');for(let i=0;i<520;i++){g.globalAlpha=rnd(.25,.8);punto(rnd(0,w),rnd(0,h),rnd(.8,3.6),['#4e3421','#83603f','#94714c','#5c3f28'][i%4],rnd(.8,2.6))}g.globalAlpha=1;for(let i=0;i<60;i++){const x=rnd(0,w),y=rnd(0,h),a=rnd(0,6);linea('#c19a62',1.2,[x,y],[x+9*cos(a),y+9*sin(a)])}})
 const W=4.69,Dd=1.17
 // ——— Papelera de la farola ———
 const roja=pinta('papeleraroja',200,270,(w,h)=>{chapa(w,h,{base:'#c93327',oxido:9,polvo:.2});relieve(14,42,w-28,h-60);rect(0,0,w,26,'#a3241b');punto(w/2,146,50,'#f6f2e2');D.ballena(w/2-8,152,30,'#1d4f9c');letra('Gràcies',w/2,226,27,'#f6f2e2',{tipo:'Mano,cursive',peso:400})})
 f.en(228.558,0,217.235,0,()=>{
  // Cuelga de dos abrazaderas; la boca mira a la calle.
  for(const y of [.76,1.08]){f.pon(new T.TorusGeometry(.078,.012,6,18),'#8e979a',{y,z:-.255,rx:PI/2,brillo:.9});f.caja('#8e979a',0,y,-.165,.05,.035,.05,{brillo:.8})}
  f.caja('#b52c21',0,.90,0,.40,.56,.29,{r:.03,brillo:.4});for(const [a,w,d] of [[0,.40,.29],[PI/2,.29,.40],[PI,.40,.29],[-PI/2,.29,.40]])f.en(0,.90,0,a,()=>f.plano(roja,0,0,d/2+.0015,w-.05,.51,{brillo:.35}))
  f.caja('#7d1c15',0,1.185,0,.36,.02,.25);f.caja('#c93327',0,1.30,-.02,.44,.035,.35,{r:.016,rx:.13,brillo:.5});for(const s of [-1,1])f.caja('#b52c21',s*.185,1.235,-.03,.022,.14,.22,{brillo:.4});f.caja('#2b2f33',0,1.20,0,.33,.03,.22,{r:.01,brillo:.8})
 })
 f.en(225.374,Y,216.746,-.096,()=>{
  f.caja('#6b4a30',0,.07,0,W-.1,.10,Dd-.1);for(let i=0;i<4;i++)f.plano(tierra,-W/2+.05+(i+.5)*(W-.1)/4,.1215,0,(W-.1)/4,Dd-.1,{rx:-PI/2,rz:i%2?PI:0,brillo:0})
  // Bordillo por piezas, con la junta y el canto romo
  const piezas=(l,fn)=>{const n=Math.round(l/.52);for(let i=0;i<n;i++)fn(-l/2+(i+.5)*l/n,l/n-.012)}
  piezas(W+.13,(x,l)=>{for(const s of [-1,1])f.caja('#fff',x,.085,s*Dd/2,l,.19,.13,{zona:hormigon,r:.022})});piezas(Dd-.13,(z,l)=>{for(const s of [-1,1])f.caja('#fff',s*W/2,.085,z,.13,.19,l,{zona:hormigon,r:.022})})
  // Valla de arquillos, verde de jardín, cada arco cruzado con el siguiente
  const arcos=(l,x,z,a)=>f.en(x,0,z,a,()=>{const n=Math.round(l/.24),p=l/n;for(let i=0;i<n;i++){const c=-l/2+(i+.5)*p,r=p*.78,t=[];for(let k=0;k<=8;k++){const u=k*PI/8;t.push([c-r*cos(u),.26+.17*sin(u),(i%2?1:-1)*.007])}f.tubo(i%3?'#2c6b4a':'#347a56',[[c-r,.10,(i%2?1:-1)*.007],...t,[c+r,.10,(i%2?1:-1)*.007]],.0085,{n:20,k:6,brillo:.55})}f.cil('#2c6b4a',0,.20,0,.007,l,{rz:PI/2,n:6,brillo:.5});for(const s of [-1,1]){f.cil('#24593e',s*l/2,.25,0,.017,.38,{n:10,brillo:.5});f.bola('#347a56',s*l/2,.455,0,.027,.027,.027,{n:10,brillo:.7})}})
  for(const s of [-1,1]){arcos(W-.26,0,s*(Dd/2-.13),0);arcos(Dd-.26,s*(W/2-.13),0,PI/2)}
  // Cartelito clavado
  const pisar=pinta('pisar',200,90,(w,h)=>{chapa(w,h,{oxido:5,polvo:0,base:'#f3efdc'});rect(0,0,w,h,'#f6f2e2dd');rect(0,0,w,7,'#2c6b4a');rect(0,h-7,w,7,'#2c6b4a');letra('No trepitgeu',w/2,33,29,'#2c6b4a',{tipo:'Mano,cursive',peso:400});letra('les flors',w/2,63,29,'#2c6b4a',{tipo:'Mano,cursive',peso:400})})
  f.cil('#7d6a4a',-1.45,.33,.34,.012,.46,{n:7});f.caja('#2c6b4a',-1.45,.55,.345,.36,.17,.012,{r:.005,rx:-.2});f.plano(pisar,-1.45,.551,.3525,.35,.158,{rx:-.2})
 })
 // ——— Poste de la salida ———
 // Tubo amarillo con su tira reflectante. A la altura del parachoques, lo que le han ido dejando los coches.
 const poste=pinta('poste',72,400,(w,h)=>{
  rect(0,0,w,h,'#dca527')
  for(let i=0;i<150;i++){g.globalAlpha=rnd(.05,.17);punto(rnd(0,w),rnd(0,h),rnd(1,6),i%2?'#f6cf5c':'#a8741a',rnd(1,12))}
  for(let i=0;i<13;i++){g.globalAlpha=rnd(.35,.8);const y=h*rnd(.60,.80),x=rnd(-8,w-14);linea(['#2f3338','#e9e6da','#a83226','#2f3338'][i%4],rnd(1,3.4),[x,y],[x+rnd(14,46),y+rnd(-3,3)])}g.globalAlpha=1
  for(let i=0;i<15;i++){const x=i%3?rnd()<.5?rnd(0,5):w-rnd(0,5):rnd(0,w),y=i%2?h-rnd(0,42):rnd(4,h),r=rnd(1.2,4);punto(x,y,r*1.4,'#6e3c1c',r*1.6);punto(x,y,r*.8,'#a7582a',r);const l=rnd(8,30),q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'#94502877');q.addColorStop(1,'#94502800');rect(x-1,y,2.2,l,q)}
  const q=g.createLinearGradient(0,h*.84,0,h);q.addColorStop(0,'#b99e6e00');q.addColorStop(1,'#b99e6ebb');rect(0,h*.84,w,h*.16,q)
 })
 const tira=pinta('tiraposte',30,320,(w,h)=>{
  rect(0,0,w,h,'#f4efdc');for(let y=-w;y<h;y+=9)for(const s of [0,1])linea(s?'#ffffff':'#d3ceba',.9,[0,y+s*4],[w,y+w+s*4]);for(let i=0;i<4;i++)rect(0,h*(i+.5)/4-13,w,26,'#c8382b')
  g.globalAlpha=.5;for(let i=0;i<22;i++)punto(rnd(0,w),rnd(0,h),rnd(.6,2),'#8d8672');g.globalAlpha=1
 })
 f.en(231.528,Y,215.228,0,()=>{
  const w=.148,d=.183,h=1.40
  f.caja('#8f979a',0,.008,0,.30,.016,.33,{r:.005,brillo:.6});for(const a of [-1,1])for(const b of [-1,1]){f.cil('#c3caca',a*.112,.024,b*.128,.015,.018,{n:6,brillo:1});f.cil('#e4e8e6',a*.112,.038,b*.128,.007,.014,{n:7,brillo:1})}
  f.caja('#b9831b',0,.045,0,w+.022,.05,d+.022,{r:.008})
  f.caja('#dca527',0,h/2,0,w,h,d,{r:.017,brillo:.35});for(const [a,q,o] of [[0,w,d],[PI/2,d,w],[PI,w,d],[-PI/2,d,w]])f.en(0,h/2,0,a,()=>f.plano(poste,0,0,o/2+.0012,q-.026,h-.03,{brillo:.32}))
  // Tapa de goma, remetida, y el ojo de gato que brilla de noche
  f.caja('#2a2d31',0,h+.012,0,w+.010,.030,d+.010,{r:.012,brillo:.5});f.caja('#2a2d31',0,h+.032,0,w-.03,.016,d-.03,{r:.007,brillo:.5})
  for(const s of [1,-1]){f.plano(tira,-.012*s,.80,s*(d/2+.0022),.046,.98,{ry:s>0?0:PI,brillo:.9});f.cil('#7f898a',0,1.345,s*(d/2+.004),.026,.012,{rx:PI/2,n:16,brillo:.8});f.cil('#f07a2c',0,1.345,s*(d/2+.011),.020,.006,{rx:PI/2,n:16,brillo:1.2})}
  for(let i=0;i<14;i++){const a=rnd(0,6.3);f.pon(new T.ConeGeometry(.006,rnd(.05,.12),3),['#6f8a3c','#8fa352','#b8a45c'][i%3],{x:cos(a)*.17,y:.03,z:sin(a)*.18,rx:rnd(-.5,.5),rz:rnd(-.5,.5)})}
 })
 const m=new T.Mesh(f.fin(),material);m.name='Esquina del súper';m.castShadow=m.receiveShadow=true;m.geometry.computeBoundingSphere();scene.add(m)
 return m
}
