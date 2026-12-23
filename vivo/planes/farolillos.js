// La verbena de Ona: dos cuerdas cruzadas sobre la plaza y seis farolillos de papel.
// La cuerda se mece; se salta cuando el gancho pasa por encima. Al final se encienden.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {add} from '../../fisica.js'
import {monigote} from '../monigotes.js'
import {SITIOS} from '../dibujos.js'
import {COLOR as C,cielo,suelo,luna,farol,pino} from '../fondos.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,sqrt,PI,random}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const POSTES=[[220.9,380.7],[230.3,380.7],[230.3,391.3],[220.65,392.3]],CUERDAS=[[0,2],[1,3]],ALTO=3.02,CAE=.80,TRAMOS=30
// Cuerda, dónde va el gancho en ella, y su nota.
const GANCHOS=[[0,.20,67],[0,.40,69],[1,.24,72],[1,.56,74],[0,.76,76],[1,.80,79]]
// Cuánto cuelga cada uno por debajo de la anilla, ya a su tamaño.
const TAM=1.32,BAJO=[.48,.54,.50,.40,.52,.50].map(v=>v*TAM)
const LUCES=['#ff5a42','#ffc53a','#4f9bff','#59c86a','#ff86c0','#5fd0ff']
const punto=(c,u,φ,b,v)=>{const [i,j]=CUERDAS[c],A=POSTES[i],B=POSTES[j],dx=B[0]-A[0],dz=B[1]-A[1],n=hypot(dx,dz),k=4*u*(1-u);return v.set(mez(A[0],B[0],u)-dz/n*φ*k,ALTO-CAE*k-b*sin(PI*u),mez(A[1],B[1],u)+dx/n*φ*k)}
const RUMBO=c=>{const [i,j]=CUERDAS[c];return atan2(POSTES[j][0]-POSTES[i][0],POSTES[j][1]-POSTES[i][1])}
const v1=new T.Vector3(),v2=new T.Vector3(),q1=new T.Quaternion(),m4=new T.Matrix4(),Y=new T.Vector3(0,1,0)
let j=null

// ── Los seis farolillos ── La anilla queda en el origen y el papel cuelga de ella.
function farolillo(M,k){
 const mat=M.papelLuz(),g=new T.Group();g.scale.setScalar(TAM);const cuerpo=M.prop('Farolillo '+k,({sumar,curva,tubo,bola,caja})=>{
  // Papel plegado: un torno en zigzag, con franjas de dos colores.
  const plegado=(H,R,n,colores,y0=-.115,ancho=1)=>{for(let f=0;f<colores.length;f++){const a=f/colores.length,b=(f+1)/colores.length,p=[],N=Math.max(2,Math.round(n*(b-a)));for(let i=0;i<=N*2;i++){const v=mez(a,b,i/(N*2));p.push(new T.Vector2(max(.03,R(v)*(i%2?1:.945)),y0-H*v))}sumar(new T.LatheGeometry(p,30),colores[f])}
   for(const v of [0,1]){sumar(new T.CylinderGeometry(max(.05,R(v))*1.02,max(.05,R(v))*1.02,.018,22),'#6b4530',0,y0-H*v+(v?-.006:.006),0)}}
  const fleco=(y,c,n=.13)=>{tubo('#6b4530',.004,[0,y,0],[0,y-.03,0],5);bola(c,0,y-.036,0,.013,.013,.013);for(let i=0;i<9;i++){const a=i/9*2*PI;curva(c,.0034,[[.004*cos(a),y-.044,.004*sin(a)],[.010*cos(a),y-.044-n*.5,.010*sin(a)],[.014*cos(a),y-.044-n,.014*sin(a)]])}}
  const redondo=v=>sqrt(max(.055,1-(2*v-1)**2*.90))
  if(k===0){plegado(.36,v=>.215*redondo(v),13,['#f0503c','#f0503c','#fff0d6','#f0503c','#f0503c']);fleco(-.48,'#ffc53a')}
  if(k===1){plegado(.42,v=>.135+.012*sin(v*PI),15,['#ffc53a','#ff9a2e','#ffc53a','#ff9a2e','#ffc53a']);fleco(-.54,'#f0503c')}
  if(k===2){plegado(.38,v=>.205*redondo(v),13,['#3f7fe0']);for(let i=0;i<14;i++){const a=i*2.4,v=.16+.70*((i*.618)%1),r=.205*redondo(v)+.002;sumar(new T.CircleGeometry(.024,12).translate(0,0,r).rotateY(a),'#fff6e2',0,-.115-.38*v,0)}fleco(-.50,'#fff0d6')}
  if(k===3){plegado(.27,v=>.250*redondo(v)**.8,10,['#59b85a','#bfe08a','#59b85a']);fleco(-.39,'#ff86c0')}
  if(k===4){plegado(.40,v=>.045+.185*(1-abs(2*v-1))**.82,13,['#ff86c0','#ffd0e4','#ff86c0','#ffd0e4']);fleco(-.52,'#5fd0ff')}
  if(k===5){// La ballena del camping, en papel: aros a lo largo, panza clara y surtidor.
   const L=.62,R=u=>.185*sqrt(max(.03,1-((u-.40)/.60)**2))*(u>.7?1-.55*(u-.7)/.3:1),y=-.30
   for(let i=0;i<18;i++){const a=i/18,b=(i+1)/18,p=[new T.Vector2(R(a)*.95,a*L),new T.Vector2(R((a+b)/2)*1.02,(a+b)/2*L),new T.Vector2(R(b)*.95,b*L)]
    const arco=(d,n,c)=>sumar(new T.LatheGeometry(p,Math.round(26*n),d,2*PI*n),c,-L*.45,y,0,0,0,-PI/2)
    arco(PI*.5+.75,1-1.5/(2*PI),'#3f8fe0');arco(PI*.5-.75,1.5/(2*PI),'#eaf6ff')}
   for(const s of [-1,1]){sumar(new T.CircleGeometry(.024,14),'#22304a',-.150,y+.045,s*.176,s>0?0:PI);sumar(new T.CircleGeometry(.008,8),'#ffffff',-.156,y+.052,s*.180,s>0?0:PI);curva('#22304a',.0036,[[-.245,y-.035,s*.105],[-.205,y-.062,s*.150],[-.150,y-.052,s*.178]])
    sumar(new T.SphereGeometry(1,12,8).scale(.065,.010,.040),'#2f74c8',-.03,y-.08,s*.185,s*.5,s*-.5,0)
    sumar(new T.SphereGeometry(1,12,8).scale(.075,.013,.062),'#2f74c8',.395,y+.085,s*.062,0,s*.55,.5)}
   for(const [a,b] of [[-.07,.05],[0,.075],[.07,.05]])curva('#bfeaff',.007,[[-.06,y+.17,0],[-.06+a*.4,y+.17+b*.9,0],[-.06+a,y+.17+b,0],[-.06+a*1.35,y+.17+b*.45,0]])
   for(const x of [-.14,.10])tubo('#6b4530',.0036,[x,y+.165,0],[0,-.03,0],5)
  }else{for(const s of [-1,1])curva('#6b4530',.0042,[[s*(k===1?.12:.075),-.11,0],[s*.055,-.055,0],[0,-.022,0]])}
  sumar(new T.TorusGeometry(.020,.0045,6,16),'#8a8f98',0,-.004,0)
 },mat);g.add(cuerpo);g.name='Farolillo '+k;g.cuerpo=cuerpo;g.luz=mat.luz
 g.halo=M.halo(LUCES[k],1.15);g.halo.position.y=-.30;g.add(g.halo);return g}

function montar(M){
 const {K}=M,y0=M.suelo(225.6,386),raiz=new T.Group();raiz.name='Verbena de Ona';raiz.position.y=y0;K.scene.add(raiz)
 const postes=M.prop('Postes de la verbena',({sumar,tubo,caja,curva})=>{
  POSTES.forEach(([x,z],i)=>{const X=x-225.6,Z=z-386,a=i*1.3
   sumar(new T.CylinderGeometry(.215,.165,.30,20,1,true),['#e4503f','#2f74c8','#f0b429','#3f9f6c'][i],X,.15,Z);sumar(new T.TorusGeometry(.216,.011,6,24).rotateX(PI/2),'#f6efe0',X,.30,Z);sumar(new T.CylinderGeometry(.205,.205,.02,20),'#b9b2a4',X,.275,Z)
   sumar(new T.CylinderGeometry(.036,.044,ALTO+.02,10),'#b98350',X,ALTO/2+.05,Z);for(let n=0;n<9;n++){const y=.42+n*.29;sumar(new T.CylinderGeometry(.0445-.0008*n,.0445-.0008*n,.075,12),n%2?'#fff3dc':'#e4503f',X,y,Z)}
   sumar(new T.SphereGeometry(.062,14,10),'#f0b429',X,ALTO+.10,Z);curva('#e9e4d4',.008,[[X+.05*cos(a),ALTO-.05,Z+.05*sin(a)],[X+.05,ALTO-.02,Z-.05],[X-.05,ALTO-.04,Z-.05],[X-.05,ALTO-.02,Z+.05],[X+.04,ALTO-.05,Z+.05]])})
  // La caja de la luz, en el primer poste
  const [x,z]=[POSTES[0][0]-225.6,POSTES[0][1]-386];caja('#5f6b78',x+.03,1.06,z+.075,.15,.21,.075,.012);caja('#e9e4d4',x+.03,1.10,z+.1145,.095,.075,.004,.004);curva('#33343c',.007,[[x,.95,z+.06],[x+.05,.6,z+.06],[x+.06,.32,z+.10],[x+.16,.02,z+.24]])})
 postes.position.set(225.6,0,386);raiz.add(postes);for(const [x,z] of POSTES)add(x,z,.40,.40,0,.5,true)
 const palanca=M.prop('Palanca de la verbena',({tubo,bola})=>{tubo('#33343c',.010,[0,0,0],[0,.075,.030],8);bola('#e4503f',0,.082,.033,.020,.020,.020)});palanca.position.set(POSTES[0][0]+.03,1.02,POSTES[0][1]+.117);raiz.add(palanca)
 // Las cuerdas: un tubo de cinco lados que se rehace cuando se mueven, y sus banderines.
 const cuerdas=CUERDAS.map((_,c)=>{const n=(TRAMOS+1)*5,ix=[];for(let i=0;i<TRAMOS;i++)for(let k=0;k<5;k++){const a=i*5+k,b=i*5+(k+1)%5;ix.push(a,a+5,b,b,a+5,b+5)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));g.setIndex(ix)
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#e9e0c8',roughness:.9}));m.frustumCulled=false;m.castShadow=true;m.name='Cuerda '+c;raiz.add(m);return {c,m,φ:0,vφ:0,b:0,vb:0,amp:0,fase:random()*6}})
 const nb=11,forma=new T.Shape();forma.moveTo(-.085,0);forma.lineTo(.085,0);forma.lineTo(0,-.205);const gb=new T.ShapeGeometry(forma)
 const banderas=new T.InstancedMesh(gb,new T.MeshStandardMaterial({color:'#fff',roughness:.9,side:T.DoubleSide}),nb*2);banderas.frustumCulled=false;banderas.castShadow=true;const col=new T.Color();for(let i=0;i<nb*2;i++)banderas.setColorAt(i,col.set(['#f0503c','#ffc53a','#3f7fe0','#59b85a','#ff86c0','#fff0d6'][(i*7)%6]));raiz.add(banderas)
 const anillo=M.prop('Gancho',({curva})=>curva('#c9ced4',.0052,[[0,0,0],[.022,-.018,0],[.018,-.052,0],[-.012,-.062,0],[-.024,-.040,0]]),M.lustre)
 const ganchos=GANCHOS.map(()=>{const g=anillo.clone();raiz.add(g);return g})
 const aro=new T.Mesh(new T.RingGeometry(.082,.108,28),new T.MeshBasicMaterial({color:'#fff6cf',transparent:true,depthTest:false,toneMapped:false,side:T.DoubleSide}));aro.renderOrder=7;aro.visible=false;K.scene.add(aro)
 const faroles=GANCHOS.map(([c,u],k)=>{const g=farolillo(M,k);g.visible=false;g.a={x:0,z:0,vx:0,vz:0};g.quieto=true;const s=M.charco(LUCES[k],2.7);punto(c,u,0,0,v1);s.position.set(v1.x,y0+.02,v1.z);K.scene.add(s);g.charco=s;return g})
 return {M,K,y0,raiz,cuerdas,banderas,nb,ganchos,faroles,aro,palanca,luz:GANCHOS.map(()=>0),enciende:null,cerca:false,hechos:0}
}
// Cuerdas, banderines y farolillos: péndulos sueltos colgados de una cuerda que cabecea.
function mecer(dt,todo){
 const {M,K,cuerdas,banderas,nb,ganchos,faroles,y0}=j,d=M.dist({x:225.6,z:386},K.camera.position),lejos=d>62;if(lejos&&!todo)return
 const viento=.5+.5*sin(K.t*.37)*sin(K.t*.23+1);let nB=0
 for(const q of cuerdas){
  const n=max(1,Math.ceil(dt*90)),h=dt/n;for(let i=0;i<n;i++){q.vφ+=(-7.6*q.φ-.55*q.vφ+.32*viento*sin(K.t*1.9+q.fase))*h;q.φ+=q.vφ*h;q.vb+=(-92*q.b-3.4*q.vb)*h;q.b+=q.vb*h}
  if(q.amp){q.fase2=(q.fase2||0)+dt*q.w;q.φ=q.amp*sin(q.fase2);q.vφ=q.amp*q.w*cos(q.fase2)}
  const P=q.m.geometry.attributes.position,N=q.m.geometry.attributes.normal
  for(let i=0;i<=TRAMOS;i++){punto(q.c,i/TRAMOS,q.φ,q.b,v1);for(let k=0;k<5;k++){const a=k/5*2*PI;P.setXYZ(i*5+k,v1.x+.0085*cos(a),v1.y+.0085*sin(a),v1.z+.0085*cos(a)*.3);N.setXYZ(i*5+k,cos(a),sin(a),0)}}
  P.needsUpdate=N.needsUpdate=true
  const g=RUMBO(q.c)+PI/2;for(let i=0;i<nb;i++){const u=(i+.5)/nb,libre=GANCHOS.every(([c,w])=>c!==q.c||abs(w-u)>.052);punto(q.c,u,q.φ,q.b,v1);q1.setFromEuler(new T.Euler((.16+.30*viento)*sin(K.t*3.1+i*1.7)-q.vφ*.35,g+.10*sin(K.t*2.3+i),0,'YXZ'));banderas.setMatrixAt(nB++,m4.compose(v1,q1,v2.setScalar(libre?1:.0001)))}
 }
 banderas.instanceMatrix.needsUpdate=true
 GANCHOS.forEach(([c,u],k)=>{const q=cuerdas[c],G=ganchos[k],f=faroles[k],r=RUMBO(c);punto(c,u,q.φ,q.b,G.position);G.rotation.set(0,r,0)
  if(f.parent!==j.raiz)return
  // Péndulo de lado (con la cuerda) y a lo largo (con el aire)
  const w=q.φ*4*u*(1-u),aw=((w-(f.w0??w))/max(dt,.004)-(f.vw??0))/max(dt,.004);f.vw=(w-(f.w0??w))/max(dt,.004);f.w0=w
  const n=max(1,Math.ceil(dt*90)),h=dt/n;for(let i=0;i<n;i++){f.a.vx+=(-26*sin(f.a.x)-1.3*f.a.vx-max(-14,min(14,aw))*1.5)*h;f.a.x+=f.a.vx*h;f.a.vz+=(-26*sin(f.a.z)-1.3*f.a.vz+.9*viento*sin(K.t*2.7+k*2))*h;f.a.z+=f.a.vz*h}
  f.a.x=max(-1,min(1,f.a.x));f.position.copy(G.position);f.position.y-=.052;f.rotation.set(f.a.x,r+PI/2,f.a.z,'YXZ')})
}
function alumbrar(dt){
 const {K,faroles,luz,enciende,y0}=j,noche=suave((K.dia-.25)/.5),D=j.M.dist({x:225.6,z:386},K.camera.position);let suma=0
 faroles.forEach((f,k)=>{const si=f.parent===j.raiz&&(enciende?K.t-enciende>.62+.36*k:j.hechos===6&&!j.apagado)?1:0,antes=luz[k];luz[k]+=(si*noche-luz[k])*(1-exp(-dt*(si?9:4)));if(si&&enciende&&antes<.02&&!f.sono){f.sono=true;j.M.sonar('farol',{tono:2**((GANCHOS[k][2]-76)/12)});f.a.vx+=.8}
  const l=luz[k]*(1+.05*sin(K.t*7+k*2)*sin(K.t*3.1+k)),pop=f.sono&&enciende?1+.9*exp(-7*max(0,K.t-enciende-.62-.36*k)):1;f.luz.value=l*pop*1.45;f.halo.material.opacity=.62*l*pop*(f.humo??1);f.halo.visible=l>.01;f.charco.material.opacity=(.30+.26*K.oscuro)*l;f.charco.visible=l>.01;suma+=l/6})
 if(suma>.02&&D<30)j.M.alumbra(.85*suma*(1-suave((D-13)/16)),'#ffb066',[.15,1,.35])
}

function crearMotor(M,r){
 const {K}=M,{e}=r,s={fase:'coge',t:0,y:0,k:0,cara:0}
 const esc=j.escena||=crearEscena(K,{clase:'jFarol',salir:()=>K.soltar()})
 let k=0,c=0,u=0,g=0,f=null,q=null,H=.7,T0=.66,off=0
 const pulsa=()=>{if(s.fase!=='apunta'||s.t<.12)return;s.fase='salta';s.t=0;off=q.φ*4*u*(1-u);s.bien=abs(off)<.125;q.guardaAmp=q.amp;M.sonar('brinco',{tono:1.05})}
 const manos=(v,y=0)=>v.set(K.p.x+sin(K.rumbo)*.055,K.p.y+1.300+y,K.p.z+cos(K.rumbo)*.055)
 return {s,escena:esc,despeja:1.6,
  abrir(n){k=n;[c,u]=GANCHOS[k];q=j.cuerdas[c];f=j.faroles[k];g=RUMBO(c);punto(c,u,0,0,v1)
   // De cara al lado con más sitio para la cámara
   if(cos(M.vuelta(g-K.guinada-PI))<0)g+=PI
   esc.abrir({pulsa,tecla:t=>{if(t==='Space'||t==='Enter'||t==='KeyE'||t==='ArrowUp')pulsa()}});M.desdeAqui();s.x=v1.x;s.z=v1.z;s.fase='coge';s.t=0;s.x0=K.p.x;s.z0=K.p.z;H=max(.42,v1.y-.052-1.300-BAJO[k]+.03);T0=2*sqrt(2*H/12.5)
   q.amp=.0001;q.w=2*PI/(2.35-.10*k);q.fase2=-.9;q.quiere=.19+.050*k
   M.vuela(f,v=>manos(v,BAJO[k]),{dur:.42,alto:.32,al(){s.tiene=true;M.sonar('hojaEntra',{tono:1.3})}});M.gesto(22,'ofrece');j.r.lleva=false},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   s.t+=dt;const p=K.p;K.rumbo=K.rumbo+M.vuelta(g-K.rumbo)*(1-exp(-10*dt));if(q.quiere)q.amp+=(q.quiere-q.amp)*(1-exp(-4.5*dt))
   const llega=suave(s.t/.40);if(s.fase==='coge'){p.x=mez(s.x0,s.x,llega);p.z=mez(s.z0,s.z,llega);if(s.t>.62&&s.tiene){s.fase='apunta';s.t=0;s.avisos=0}}else{p.x=s.x;p.z=s.z}
   let y=0,ag=0,br=1,ex=0
   if(s.fase==='apunta'){const o=q.φ*4*u*(1-u),ya=abs(o)<.125;if(ya&&!s.ya&&s.t>.5){M.sonar('globito',{tono:1.5,fuerza:.35});if(k<2&&s.avisos<3&&M.vecino(22).orden){s.avisos++;M.dice(22,'¡Ahora!',{dur:.7})}}s.ya=ya}
   esc.ensenaSi(s.fase==='apunta'?'toca':null,dt,2)
   if(s.fase==='salta'){
    const a=.15,t=s.t-a;ag=t<0?suave(s.t/a):0
    if(t>=0){const w=t/T0;if(w<.5){y=H*4*w*(1-w)}else if(s.bien&&!s.colgado){s.colgado=true;s.cuelga=0;engancha()}else if(!s.bien&&!s.pego){s.pego=true;falla()}
     if(w>=.5){if(s.bien&&s.cuelga<.16){s.cuelga+=dt;s.t-=dt;y=H-.10*sin(PI*min(1,s.cuelga/.16));ex=1}else{y=max(0,H*4*w*(1-w));br=s.bien?0:1}}
     if(w>=1){s.fase=s.bien?'cae':'tonto';s.t=0;M.sonar('brinco',{tono:.8});K.golpe(.03)}}
    if(s.bien&&s.colgado){const w=q.guardaAmp;q.amp=0}else{p.x+=0}
    s.colgando=ex
   }
   if(s.fase==='cae'){ag=sin(PI*min(1,s.t/.26))*.9;br=0;if(s.t>1.15){K.soltar();return 'idle'}}
   if(s.fase==='tonto'){ag=sin(PI*min(1,s.t/.24))*.8;br=0
    if(s.t>1.15&&!s.quita){s.quita=true;M.sonar('globito',{tono:.8});M.vuela(f,v=>manos(v,BAJO[k]),{dur:.26,alto:.12})}
    if(s.t>1.50){s.fase='apunta';s.t=0;s.bien=s.pego=s.quita=s.colgado=false;q.quiere=.19+.050*k}}
   p.y=j.y0+y;s.y=y
   const gorro=s.fase==='tonto'&&s.t<1.15,sac=gorro?sin(s.t*23)*exp(-2.2*s.t):0
   if(s.tiene&&!gorro&&!s.quita&&f.parent===K.scene&&!M.vivos.some(o=>o.obj===f)&&(s.fase==='apunta'||s.fase==='salta')){manos(v1,BAJO[k]-.05*ag);f.position.copy(v1);f.rotation.set(.05*sin(K.t*2.2),g+(k===5?PI:PI/2),.05*sin(K.t*2.9)+(s.fase==='salta'?.12*sin(s.t*18):0),'YXZ')}
   if(gorro){const h=K.player.head;h.getWorldPosition(v1);f.position.set(v1.x,v1.y+.345+(BAJO[k]-.60)*.6-.02*abs(sac),v1.z);f.rotation.set(.10*sac,g+PI/2,.22*sac+.10,'YXZ')}
   const lleva=(s.tiene||s.t>.18)&&br>0&&!gorro||s.quita,alza=lleva?1:0;s.k=M.hacia(s.k,alza,16,dt)
   const apunta=s.fase==='apunta'||s.fase==='salta'&&s.t<.3,listo=s.fase==='cae'||s.colgado,k1=s.kApunta=M.hacia(s.kApunta||0,apunta?1:0,12,dt),k2=s.kListo=M.hacia(s.kListo||0,listo?1:0,14,dt),k3=s.kTonto=M.hacia(s.kTonto||0,gorro?1:0,16,dt)
   M.cuerpo({agacha:.55*ag,cara:{ceja:.45*k1+.5*k2+.3*k3,aprieta:.55*k1,contenta:1.3*k2+.3*k3,pasma:.65*k3*(s.t<.5?1:0),cierra:k3*(s.t>.5?1:0),tuerce:.7*k3},inclina:-.05*s.k+.10*ag,nuca:(s.fase==='apunta'||s.fase==='salta'?-.34:s.fase==='cae'?-.42*suave((s.t-.15)/.3):gorro?.10:0)*(1-ag*.5),tuerce:gorro?.16*sac:0,ladea:gorro?.05*sac:0,fondo:.01*ag,
    pies:s.y>.03?[{y:.02,z:-.05,punta:.5},{y:.05,z:-.09,punta:.55}]:[{},{}],
    mano:z=>gorro?{k:suave((s.t-.30)/.22),x:z*.155,y:1.10+.02*sac,z:.10,rx:-1.5,ry:z*.6,forma:'abierta',fuera:1,alza:-.2,frente:-.3}
     :br===0&&s.fase==='cae'?{k:1-suave(s.t/.35),x:z*.20,y:1.26-.2*suave(s.t/.35),z:.12,rx:-2.4,forma:'abierta',fuera:1,alza:.2,frente:-.3}
     :{k:s.k,x:z*.232,y:1.262-.05*ag+(ex?.03:0),z:.075,rx:-2.95,ry:0,rz:z*-.42,forma:'abierta',fuera:1,alza:-.10,frente:-.12}})
   return 'idle'},
  encuadrar(a,dt){
   const ancho=K.camera.aspect<1,o=q.φ*4*u*(1-u),D=ancho?2.95:2.55,yG=j.y0+(ancho?1.60:1.52),lado=.30
   const alza=s.fase==='cae'?.42*suave((s.t-.1)/.6):0
   M.camara([s.x+sin(g+lado)*D,j.y0+.80-.15*alza,s.z+cos(g+lado)*D],[s.x+cos(g)*.05,yG+.30*s.y+alza,s.z-sin(g)*.05],{fov:ancho?62:52,dt,k:6})
   const G=j.ganchos[k],ver=(s.fase==='apunta'||s.fase==='coge')&&s.t>.2,ya=abs(o)<.125;j.aro.visible=ver;if(ver){j.aro.position.copy(G.position).setY(j.y0+G.position.y-.05);j.aro.quaternion.copy(K.camera.quaternion);s.late=M.hacia(s.late||0,ya?1:0,18,dt);j.aro.scale.setScalar(1.15+.45*s.late);j.aro.material.color.set(ya?'#ffd23a':'#fff6e2');j.aro.material.opacity=.55+.45*s.late}},
  cerrar(){esc.cerrar();j.aro.visible=false;M.cuerpo(null);K.lente();q.quiere=0;q.amp=0;K.p.y=M.suelo(K.p.x,K.p.z)
   if(f&&f.parent!==j.raiz){M.vivos.forEach(o=>{});enLaMano(M,r)}}
 }
 function engancha(){
  j.raiz.attach(f);f.a.x=f.a.vx=0;f.a.vz=1.6;f.w0=undefined;f.vw=0;q.vb+=2.3;q.quiere=0;M.sonar('gancho');M.sonar('farol',{tono:2**((GANCHOS[k][2]-76)/12),delay:.05,fuerza:.7});K.golpe(.05);if(!M.quieto)M.camaraLenta(.35,.10)
  M.luego(.10,()=>{r.suma();M.luego(.25,()=>siguiente(M,r))});M.gesto(22,'viva');if(k!==5)M.dice(22,M.elige(['¡Ese, ese!','¡Qué bonito!','¡Toma!','¡Uno más!']),{tarda:.35,dur:1.2})}
 function falla(){e.datos.f=(e.datos.f||0)+1;M.sonar('pinaSuelo',{tono:1.3});M.sonar('hojaCae');M.gesto(22,'risa',1.8);M.dice(22,M.elige(['¡De sombrero no!','¡Ja, ja! ¡Te queda bien!','¡Uy, casi!']),{tarda:.35,dur:1.5});q.quiere=(.19+.050*k)*.85}
}
// El siguiente farolillo sale de la mochila de Ona y va con ella hasta su gancho.
function enLaMano(M,r){
 const k=r.e.n,f=j.faroles[k],m=M.mano(22);if(k>5)return;m.add(f);f.visible=true;f.position.set(0,-.085,.015);f.rotation.set(0,PI/2,0);j.r.lleva=true;M.anima(.34,u=>{const e=1+.35*exp(-5*u)*sin(u*16);f.cuerpo.scale.set(1.12-.12*u,max(.12,u)*e,1.12-.12*u)});M.sonar('hojaEntra',{x:M.vecino(22).p.x,z:M.vecino(22).p.z,tono:1.5})}
function siguiente(M,r,ya){
 const k=r.e.n;if(!r.activa)return
 if(k>=6){// A encender
  M.ir(22,POSTES[0][0]+1.1,POSTES[0][1]+.75,{v:2.7,mira:null,al:b=>{Object.assign(b.orden,{espera:true,mira:undefined});M.dice(22,'¡Dale tú! ¡Dale tú!')}});ponInterruptor(M,r);return}
 M.mandar(22,{ruta:null,espera:true,mira:undefined});if(!ya)M.gesto(22,'mochila',1.0)
 M.luego(ya?.1:.85,()=>{if(!r.activa)return;enLaMano(M,r);const [c,u]=GANCHOS[k],g=RUMBO(c)+PI/2;punto(c,u,0,0,v1);const s=M.vuelta(g-atan2(M.p.x-v1.x,M.p.z-v1.z));M.ir(22,v1.x+sin(g)*.95*(cos(s)>0?-1:1),v1.z+cos(g)*.95*(cos(s)>0?-1:1),{v:2.6,mira:null,al:b=>Object.assign(b.orden,{espera:true,mira:undefined})})})
 punto(...GANCHOS[k].slice(0,2),0,0,v1);r.gancho.x=v1.x;r.gancho.z=v1.z}
function ponInterruptor(M,r){
 r.luz?.quitar();const [x,z]=POSTES[0];r.luz=M.sitio({x:x+.1,z:z+.75,r:2.0,prio:-3,altura:1.5,texto:'Encender',icono:'farol',permite:()=>r.activa&&r.e.n>=6&&!j.enciende,usa:()=>encender(M,r)})}
function encender(M,r){
 const {K}=M,[x,z]=POSTES[0],s={t:0};let dado=false
 const motor={s,cine:true,despeja:0,avanzar(dt){s.t+=dt;const u=suave(s.t/.35);if(!s.plano){K.p.x+=(x+.03-K.p.x)*(1-exp(-9*dt));K.p.z+=(z+.42-K.p.z)*(1-exp(-9*dt))};K.p.y=M.suelo(K.p.x,K.p.z);if(!s.plano)K.rumbo+=M.vuelta(PI-K.rumbo)*(1-exp(-10*dt))
   if(s.t>1.75&&!dado){dado=true;M.sonar('palanca');K.golpe(.06);j.enciende=K.t;j.hechos=6;K.anochecer(true);M.cierraNoche({x:225.6,z:386});M.mirad({x:225.6,y:j.y0+2.6,z:386},{s:4.6,r:26,menos:[22],gesto:['aplaude','viva','manos']})}
   const baja=suave((s.t-1.66)/.10);j.palanca.rotation.x=1.35*baja;const kk=u*(1-suave((s.t-2.15)/.4))
   M.cuerpo({inclina:.10*kk,nuca:s.plano?-.34:0,cara:s.plano?{pasma:.5*(1-suave((s.t-4)/.8)),ceja:.6,contenta:1.4*suave((s.t-3.6)/.8)}:{ceja:.3},mano:q=>q<0?{k:kk,x:-.03,y:1.115-.075*baja,z:.345+.03*baja,rx:-1.35,forma:'pinza',fuera:.8,alza:-.5}:null})
   if(s.t>6.6&&!s.fin){s.fin=true;K.soltar();r.fin({oro:!(r.e.datos.f>0)})}
   return 'idle'},
  encuadrar(a,dt){const alto=K.camera.aspect<1
   if(!dado)M.camara([x-1.15,j.y0+1.30,z+1.75],[x+.06,j.y0+1.04,z+.20],{fov:alto?52:40,dt,k:5})
   else{const w=suave((s.t-1.9)/3.6);if(!s.plano){M.ojoNuevo=true;s.plano=true;corrillo(M)}M.camara([mez(226.3,225.2,w),j.y0+mez(1.02,1.22,w),mez(393.4,392.4,w)],[225.3,j.y0+mez(2.45,2.30,w),385.4],{fov:alto?80:58,dt,k:9})}},
  cerrar(){M.cuerpo(null);K.lente()},tecla(){}}
 M.desdeAqui();K.motor(motor,'');M.dice(22,'¡Tres…!',{dur:.62});M.luego(.62,()=>M.dice(22,'¡dos…!',{dur:.55}));M.luego(1.2,()=>M.dice(22,'¡uno!',{dur:.8}));M.luego(4.2,()=>M.gesto('yo','viva',2.2))
}
// Al encenderse, todos debajo de los farolillos: quien juega con Ona delante y los de por allí detrás.
function corrillo(M){
 const {K}=M;K.p.set(224.35,j.y0,387.9);K.rumbo=.25;M.plantar(22,226.15,387.7,{rumbo:-.15,espera:true,mira:null,fijo:true});M.gesto(22,'viva',3)
 const sitios=[[222.3,385.2,.35],[228.5,385.4,-.35],[223.2,383.4,.2],[227.3,383.1,-.2],[225.4,384.4,0]],vienen=[6,15,16,13,10,8].filter(i=>M.libre(i)||K.gente[i].orden&&M.dist(K.gente[i].p,{x:225.6,z:386})<16).slice(0,5)
 vienen.forEach((i,n)=>{const [x,z,g]=sitios[n];M.plantar(i,x,z,{rumbo:g,espera:true,mira:{x:225.4,z:388,y:j.y0+2.6}});M.luego(.7+.36*n,()=>M.gesto(i,M.elige(['aplaude','viva','botes','manos']),2.8));M.luego(9+n*.6,()=>M.soltar(i))})
}
export default {
 id:'farolillos',titulo:'La verbena de Ona',de:22,donde:'La plaza del escenario',picto:'farol',semilla:17,meta:6,manual:true,siempre:true,
 puesto:{x:223.4,z:379.7,rumbo:.25},llama:'¡Eh! ¡Tú que eres más alto que yo!',
 pide:[{t:'Quiero hacer una verbena, pero no llego.',g:'puntillas'},{t:'¿Me ayudas a colgarlos?',g:'manos'}],
 gesto:'viva',alegria:'viva',dato:e=>e.oro?'Sin fallar ni uno':'',
 icono:d=>{d.linea('M4 9Q32 20 60 8',{g:2.4});farol(d,20,33,12,C.rojo);farol(d,45,36,12.5,C.amarillo)},
 paso:(d,i)=>{d.linea('M32 4L32 14');i===5?SITIOS.ballena(d,32,38,.86):farol(d,32,35,18,LUCES[i])},
 dibujo:d=>{cielo(d,C.noche,.70);luna(d,278,34,14);for(const [x,y] of [[40,24],[96,16],[170,22],[222,14],[250,52],[20,60]])d.punto(x,y,1.8,'#fff2b0');suelo(d,'#c9a27c',.70);pino(d,20,180,130)
  d.linea('M-4 52Q90 104 190 74T326 58',{g:2.6}).linea('M-4 92Q70 60 170 92T326 36',{g:2.6})
  farol(d,62,94,17,LUCES[0]);farol(d,112,74,15,LUCES[1]);farol(d,206,94,17,LUCES[2]);farol(d,254,76,16,LUCES[3]);farol(d,296,68,14,LUCES[4])
  monigote(d,'yo',{x:160,y:206,h:120,cara:'grito',mi:[-12,-108],md:[14,-108],pi:[-10,-10],pd:[12,-14]});farol(d,161,62,18,C.naranja)
  monigote(d,22,{x:236,y:226,h:88,cara:'risa',mi:[-26,-74],md:[24,-76]});monigote(d,6,{x:66,y:224,h:104,cara:'risa',md:[30,-60],mi:[-28,-40]})
  d.linea('M150 214L146 222M170 214L175 222',{g:2})},
 musica:{aire:'vals',ritmo:168,acordes:'C G Am F C G C',timbre:'acordeon',melodia:'E5 2, G5 1, D5 2, G4 1, C5 2, E5 1, A4 2, C5 1, G4 1, C5 1, E5 1, D5 2, B4 1, C5 3'},
 preparar(M){j=montar(M);mecer(1/60,true)},
 restaurar(M){M.farolillos=j.faroles;j.faroles.forEach(f=>{j.raiz.add(f);f.visible=true;f.cuerpo.scale.setScalar(1)});j.hechos=6;mecer(1/60,true)},
 empezar(M,e,r,vuelve){j.r=r;j.hechos=0;r.gancho=M.sitio({x:0,z:-999,r:1.9,prio:-3,altura:2.3,texto:'Colgar el farolillo',icono:'farol',
   permite:()=>r.activa&&e.n<6&&j.r.lleva&&M.dist(M.vecino(22).p)<4.6,usa:()=>{const m=j.motor=crearMotor(M,r);M.K.motor(m,'');m.abrir(e.n)}})
  for(let k=0;k<e.n;k++){const f=j.faroles[k];j.raiz.add(f);f.visible=true;f.cuerpo.scale.setScalar(1)}
  if(vuelve){const [c,u]=GANCHOS[min(5,e.n)];punto(c,u,0,0,v1);M.plantar(22,v1.x+.9,v1.z-.3,{rumbo:0})}
  else M.aguanta(1.75)
  M.luego(.25,()=>siguiente(M,r))},
 tick(dt){mecer(dt);alumbrar(dt)},
 fondo(dt,M,e){if(!j)return;mecer(dt);alumbrar(dt)},
 objetivo(M,e,r){if(e.n>=6)return j.enciende?null:M.dist({x:POSTES[0][0],z:POSTES[0][1]})>3?{x:POSTES[0][0],z:POSTES[0][1]+.5,nombre:'La luz'}:null;return r.gancho.z>-900&&M.dist(r.gancho)>3.2?{x:r.gancho.x,z:r.gancho.z,nombre:'Ona'}:null},
 acabar(M,e,r,bien){if(bien)M.farolillos=j.faroles;r.gancho?.quitar();r.luz?.quitar();r.gancho=r.luz=null;if(!bien)M.soltar(22);else M.mandar(22,{ruta:null,espera:true})},
 limpiar(M){if(!j)return;M.farolillos=null;j.hechos=0;j.enciende=null;j.faroles.forEach(f=>{M.quitar(f);f.visible=false;f.sono=false})}
}
