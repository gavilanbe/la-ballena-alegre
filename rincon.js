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
 const puerta=k=>pinta('armario'+k,250,430,(w,h)=>{
  chapa(w,h,{oxido:13});relieve(12,12,w-24,h-24);relieve(30,104,w-60,h-196)
  rejilla(48,34,w-96,5);rejilla(48,h-76,w-96,4)
  if(k){
   // Riesgo eléctrico, placa del cuadro y restos de un cartel.
   forma('#23262b',[w/2,128],[w/2+66,240],[w/2-66,240]);forma('#ffc91f',[w/2,142],[w/2+54,233],[w/2-54,233]);forma('#23262b',[w/2+9,160],[w/2-17,200],[w/2-2,200],[w/2-13,227],[w/2+19,190],[w/2+4,190])
   rect(w/2-62,252,124,40,'#fff8e2');rect(w/2-62,252,124,3,'#0003');letra('NO TOCAR',w/2,267,19,'#c22a20',{ancho:110});letra('No toqueu',w/2,283,12,'#23262b',{tipo:'Letra,Arial',peso:700})
   punto(w/2-55,258,2,'#777');punto(w/2+55,286,2,'#777')
  }else{
   rect(58,122,134,44,'#d9dcd4');rect(62,126,126,36,'#eef0e8');letra('QUADRE 7',w/2,145,22,'#1d3f60',{ancho:112});for(const x of [66,184])punto(x,144,2.2,'#888')
   g.save();g.translate(150,240);g.rotate(.07);rect(-48,-52,92,108,'#f4efdf');forma('#2c6b4a',[46,58],[46,18],[6,58]);letra('Ball de',-4,-30,17,'#c22a20',{tipo:'Mano,cursive',peso:400});letra('disfresses',-4,-10,18,'#c22a20',{tipo:'Mano,cursive',peso:400});D.estrella(-22,22,14,'#f3b21b');for(const [x,y] of [[-44,-48],[40,-48],[-44,50]]){g.globalAlpha=.6;rect(x-9,y-5,20,11,'#e9dcae');g.globalAlpha=1}g.restore()
   g.globalAlpha=.75;D.ballena(74,310,22,'#dfeee2');g.globalAlpha=1
  }
 })
 const lado=pinta('armarioL',200,400,(w,h)=>{chapa(w,h,{oxido:12});relieve(16,16,w-32,h-32);rejilla(46,40,w-92,6)})
 const tapa=pinta('armarioT',400,180,(w,h)=>{chapa(w,h,{base:'#347a56',oxido:16,polvo:.2});for(let i=0;i<120;i++){const x=rnd(0,w),y=rnd(0,h),a=rnd(0,6),l=rnd(7,16);linea(['#a8814c','#c8a268','#7c5a34'][i%3],1.5,[x,y],[x+cos(a)*l,y+sin(a)*l])}})
 const hormigon=pinta('hormigon',220,90,(w,h)=>{rect(0,0,w,h,'#b7b2a4');for(let i=0;i<420;i++){g.globalAlpha=rnd(.15,.5);punto(rnd(0,w),rnd(0,h),rnd(.6,2.6),i%3?'#8f8a7d':'#d9d5c8')}g.globalAlpha=1;linea('#7d786c',1.4,[30,0],[38,24],[33,44],[46,90]);for(let i=0;i<5;i++){g.globalAlpha=.3;punto(rnd(0,w),h,rnd(12,30),'#6f7f4c',7)}g.globalAlpha=1})
 const cara=(z,x,y,q,w,h,o={})=>f.plano(z,x,y,q,w,h,{brillo:.28,...o})
 const Y=.06
 f.en(229.342,Y,215.57,0,()=>{
  const w=1.08,d=.46,h=.98
  // Bancada, zócalo y cuerpo
  f.caja('#fff',0,.05,0,w+.16,.12,d+.16,{zona:hormigon,r:.012});f.caja('#173e2b',0,.13,0,w-.04,.06,d-.03)
  f.caja('#2c6b4a',0,.15+h/2,0,w,h,d,{r:.012,brillo:.25});cara(lado,w/2+.0015,.15+h/2,0,d-.02,h-.02,{ry:PI/2});cara(lado,-w/2-.0015,.15+h/2,0,d-.02,h-.02,{ry:-PI/2});cara(lado,0,.15+h/2,-d/2-.0015,w-.02,h-.02,{ry:PI})
  // Dos puertas con canto, bisagras y falleba
  for(const s of [-1,1]){
   f.caja('#24593e',s*w*.2465,.15+h/2,d/2+.008,w*.478,h-.05,.022,{r:.006,brillo:.3});cara(puerta(s>0?1:0),s*w*.2465,.15+h/2,d/2+.0205,w*.468,h-.065)
   for(const y of [.32,.66,.98])f.cil('#1c4a33',s*(w/2-.012),y,d/2+.018,.012,.085,{n:8,brillo:.5})
   for(let i=0;i<5;i++)f.caja('#1a4630',s*w*.2465,1.01+.0-i*.026,d/2+.026,w*.29,.007,.014,{rx:.6})
  }
  f.caja('#9aa3a2',.045,.66,d/2+.034,.036,.17,.018,{r:.006,brillo:.9});f.cil('#c7cdcb',.045,.70,d/2+.048,.011,.02,{rx:PI/2,n:3,brillo:1})
  // Candado que cuelga
  f.pon(new T.TorusGeometry(.020,.005,6,14,PI),'#d5dada',{x:.045,y:.585,z:d/2+.047,brillo:1});f.caja('#c9a03a',.045,.562,d/2+.047,.052,.044,.022,{r:.006,brillo:.9});f.caja('#2b2b26',.045,.560,d/2+.059,.006,.014,.002)
  // Tejadillo a un agua con goterón y pinaza encima
  f.en(0,.15+h+.045,0,0,()=>{f.caja('#2f7350',0,0,0,w+.13,.055,d+.14,{rx:.055,r:.014,brillo:.35});f.plano(tapa,0,.0295,.002,w+.11,d+.12,{rx:-PI/2+.055,brillo:.3});f.caja('#1c4a33',0,-.034,d/2+.058,w+.1,.018,.012)
   for(let i=0;i<46;i++){const x=rnd(-.55,.55),z=rnd(-.27,.27);f.caja(['#a8814c','#c8a268','#8a6238'][i%3],x,.036-z*.055,z,.085,.005,.006,{ry:rnd(0,3.1)})}
  })
  // Tubo de la acometida y su caja estanca
  f.cil('#8e979a',w/2+.05,.50,-.10,.024,1.0,{n:12,brillo:.7});for(const y of [.35,.80])f.caja('#6c7679',w/2+.03,y,-.10,.075,.022,.062,{brillo:.8});f.tubo('#8e979a',[[w/2+.05,.98,-.10],[w/2+.05,1.04,-.10],[w/2+.02,1.07,-.10],[w/2-.03,1.07,-.10]],.024,{n:8,k:10,brillo:.7})
  // Hierbas y agujas al pie
  for(let i=0;i<34;i++){const s=i%2?1:-1,x=rnd(-.62,.62);f.pon(new T.ConeGeometry(.008,rnd(.08,.19),3),['#6f8a3c','#8fa352','#b8a45c'][i%3],{x,y:.06,z:s*(d/2+.09+rnd(0,.03)),rx:s*rnd(0,.5),rz:rnd(-.5,.5)})}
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
 const m=new T.Mesh(f.fin(),material);m.name='Esquina del súper';m.castShadow=m.receiveShadow=true;m.geometry.computeBoundingSphere();scene.add(m)
 return m
}
