// La guitarra: al caer la tarde alguien la saca al fresco y se hace corro. Quien toca da unos golpes
// en la caja y tú los devuelves con palmas; cuanto mejor sale, más gente se levanta a bailar.
import * as T from 'three'
import {BAILES,crearCompas} from '../baile.js'
import {RUMBA} from '../sonidos.js'
import {crearEscena} from '../escena.js'
import {dibujar,estampa} from '../lapices.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,tramo=(t,a,b,c,d)=>sv((t-a)/(b-a))*(1-sv((t-c)/(d-c)))
// Quién sabe tocar (la primera es la de siempre) y quién no se pierde una.
const TOCAN=[6,21,5,23,2],CORRO=[16,14,2,10,0,4,12,20,1,9,13,7,5,3,22,15]
// Los golpes que hay que devolver, en tiempos del compás. Cada ronda sale uno de su lista.
export const TOQUES=[[[0,1,2],[0,1,1.5]],[[0,1,1.5,2],[0,.5,1,2]],[[0,1,1.5,2.5,3],[0,.5,1.5,2,3],[0,.5,1,2,2.5]]]
const REMATE=[[0,1,2,3],[0,.5,1,1.5,3]],VALE=.19

const guitarra=M=>M.prop('Guitarra',({sumar,caja})=>{
 const forma=k=>{const s=new T.Shape(),p=(x,y)=>[x*k-(1-k)*.03,y*k];s.moveTo(...p(-.205,0));s.bezierCurveTo(...p(-.205,.09),...p(-.150,.138),...p(-.082,.134));s.bezierCurveTo(...p(-.030,.130),...p(-.022,.086),...p(.014,.084));s.bezierCurveTo(...p(.050,.082),...p(.060,.104),...p(.098,.100));s.bezierCurveTo(...p(.146,.094),...p(.158,.048),...p(.158,0));s.bezierCurveTo(...p(.158,-.048),...p(.146,-.094),...p(.098,-.100));s.bezierCurveTo(...p(.060,-.104),...p(.050,-.082),...p(.014,-.084));s.bezierCurveTo(...p(-.022,-.086),...p(-.030,-.130),...p(-.082,-.134));s.bezierCurveTo(...p(-.150,-.138),...p(-.205,-.09),...p(-.205,0));return s}
 sumar(new T.ExtrudeGeometry(forma(1),{depth:.062,curveSegments:9,bevelThickness:.006,bevelSize:.006,bevelSegments:2}),'#8d4f2a',0,0,-.036)
 sumar(new T.ExtrudeGeometry(forma(.985),{depth:.006,curveSegments:9,bevelThickness:.002,bevelSize:.002,bevelSegments:1}),'#cf9450',0,0,.029)
 sumar(new T.RingGeometry(.034,.047,26),'#b8452f',.040,0,.0385);sumar(new T.RingGeometry(.0385,.0425,26),'#fff0cf',.040,0,.0388);sumar(new T.CircleGeometry(.0345,24),'#2a1712',.040,0,.0384)
 caja('#5a3220',-.092,0,.041,.020,.092,.010);caja('#fff0cf',-.088,0,.047,.004,.076,.005)
 // Mástil, trastes, pala y clavijas
 caja('#7a4526',.270,0,.020,.250,.036,.024);caja('#3a2218',.245,0,.036,.305,.038,.007)
 for(let i=0;i<9;i++)caja('#d9d2bd',.150+.246*(1-2**(-(i+1)/7)),0,.0402,.0026,.037,.0016)
 caja('#7a4526',.435,0,.022,.088,.050,.016,0,0,0,0);caja('#5a3220',.396,0,.040,.005,.038,.006)
 for(const s of [-1,1])for(let i=0;i<3;i++){caja('#cfd4d8',.412+i*.024,s*.030,.022,.006,.014,.006);sumar(new T.SphereGeometry(.0085,8,6).scale(1,.8,.7),'#fff6e2',.412+i*.024,s*.041,.022)}
 for(let i=0;i<6;i++)caja(i<3?'#e9d8b0':'#fbfaf4',.152,(i-2.5)*.0062,.0475,.488,.0017,.0014)
 // Una ballena pegada en la caja, de las de recepción
 sumar(new T.CircleGeometry(.021,18),'#fff6e2',-.140,-.070,.0385);sumar(new T.CircleGeometry(.0125,16).scale(1.25,.8,1),'#2f7fc4',-.141,-.071,.039);sumar(new T.CircleGeometry(.006,3),'#2f7fc4',-.126,-.066,.039)
},M.lustre)
// Una caja de refrescos boca abajo: el asiento de toda la vida.
const cajon=M=>M.prop('Caja de refrescos',({caja})=>{const c='#d8402f',o='#a92c22',W=.40,D=.29,H=.31;caja(c,0,H-.012,0,W,.024,D,.006);caja(c,0,.022,0,W+.012,.044,D+.012,.006)
 for(const x of [-1,1])for(const z of [-1,1])caja(c,x*(W/2-.018),H/2,z*(D/2-.018),.036,H-.03,.036)
 for(const z of [-1,1]){caja(o,0,H/2,z*(D/2-.024),W-.05,H-.06,.012);caja(c,0,H*.60,z*(D/2-.012),W-.05,.036,.018);for(let i=-1;i<2;i++)caja(c,i*.092,H*.36,z*(D/2-.012),.020,H*.5,.018);caja('#fff6e2',0,H*.80,z*(D/2-.006),.17,.058,.010)}
 for(const x of [-1,1]){caja(o,x*(W/2-.024),H/2,0,.012,H-.06,D-.05);caja(c,x*(W/2-.012),H*.60,0,.018,.036,D-.05);caja(c,x*(W/2-.012),H*.36,0,.018,H*.5,.020)}})
// El farol de gas azul, con su camisa encendida.
const farol=M=>{const g=new T.Group();g.name='Farol de gas';g.add(M.prop('Farol de gas',({sumar,curva})=>{sumar(new T.CylinderGeometry(.052,.056,.085,20),'#1f6fc0',0,.0425,0);sumar(new T.CylinderGeometry(.036,.052,.022,20),'#1f6fc0',0,.096,0);sumar(new T.CylinderGeometry(.0565,.0565,.016,20),'#fff6e2',0,.040,0);sumar(new T.CylinderGeometry(.014,.014,.05,10),'#c9a24a',0,.125,0);sumar(new T.CylinderGeometry(.043,.043,.010,20),'#cfd4d8',0,.146,0);sumar(new T.CylinderGeometry(.030,.047,.030,20),'#cfd4d8',0,.268,0);sumar(new T.CylinderGeometry(.013,.013,.012,10),'#8d959c',0,.288,0);for(let i=0;i<3;i++){const a=i*2.094;curva('#cfd4d8',.0028,[[sin(a)*.043,.15,cos(a)*.043],[sin(a)*.047,.20,cos(a)*.047],[sin(a)*.044,.256,cos(a)*.044]])}curva('#8d959c',.0034,[[-.046,.262,0],[-.052,.33,0],[0,.372,0],[.052,.33,0],[.046,.262,0]])},M.lustre))
 const v=new T.Mesh(new T.CylinderGeometry(.038,.040,.104,20,1,true).translate(0,.203,0),M.cristal);g.add(v)
 g.camisa=new T.Mesh(new T.SphereGeometry(.020,12,10).scale(1,1.35,1).translate(0,.196,0),new T.MeshBasicMaterial({color:'#fff3cc',toneMapped:false}));g.halo=M.halo('#ffc766',.44);g.halo.position.y=.20;g.luz=M.charco('#ffab4a',1.9);g.luz.position.y=.012;g.add(g.camisa,g.halo,g.luz);return g}

// Dos manos dando una palmada, a lápiz y luego a ceras.
const manos=d=>{for(const s of [1,-1])d.en(32+s*3.4,36,1,d=>d.forma('M-1 23Q-15 24 -19 10L-24 -3Q-26 -9 -21.500 -10.500Q-18 -11.500 -16 -7L-13.500 -1L-15.500 -17Q-16 -23 -11.500 -23.500Q-7.500 -24 -6.500 -18L-4.500 -5L-3.500 -20Q-3 -25 0 -25L0 23Z',s>0?'#ffc79a':'#f6ad78',{ang:s*.6}),s);d.linea('M32 5L32 -1M20 7L16.500 2.500M44 7L47.500 2.500',{g:2.4,c:'#e8483c'})}
let hoja=null
function papel(){
 if(hoja)return hoja;const el=document.createElement('div');el.className='toque';el.innerHTML='<div></div><i></i>'
 const f=dibujar(manos,{w:64,h:64,semilla:4}),L=estampa(f,{escala:2,color:false,fondo:false}),C=estampa(f,{escala:2,fondo:false})
 return hoja={el,fila:el.firstChild,bola:el.lastChild,
  pon(marcas){this.fila.textContent='';this.L=marcas.map(m=>{const s=document.createElement('span');s.style.left=(m.t+.5)*25+'%';if(m.gorda)s.className='gorda';for(const [c,n] of [[L,'lapiz'],[C,'cera']]){const q=document.createElement('canvas');q.width=q.height=128;q.className=n;q.getContext('2d').drawImage(c,0,0);s.append(q)}this.fila.append(s);return s})}}}

export default {
 id:'guitarra',nombre:'Rumba al fresco',pista:'Al caer la tarde, donde suene una guitarra',peso:1.5,cada:240,lejos:46,cerca:9,hora:'tarde',
 icono(d){d.forma('M36 27L51 9L56 13L41 32Z','#7a4526',{ang:.8}).forma('M49 11L53 5L61 11L57 16Z','#5a3220').forma('M34 25Q28 20 21 25Q15 30 16 35Q7 34 4 43Q3 56 15 60Q27 62 31 52Q38 54 41 47Q46 40 42 33Z','#eebd72',{ang:-.5}).ovalo(28,38,5.4,5.4,'#4a2a1c').linea('M17 52L52 11M20 54L54 14',{g:1.1}).linea('M12 47L23 57',{g:3});d.linea('M8 9Q14 5 14 13L14 20M14 13Q20 12 20 18',{g:2.1,c:'#2f6fd0'}).ovalo(11,21,3.2,2.500,'#2f6fd0').punto(27,10,1.700,'#e8483c').punto(34,16,1.500,'#e8483c')},
 donde:M=>[{x:256,z:269},{x:226,z:391},{x:234,z:222}].sort((a,b)=>M.dist(a)-M.dist(b)).find(q=>M.dist(q)>9),
 busca(M,{gente}){
  const {K}=M,fuera=b=>!M.enPantalla(b.p.x,b.p.z,.8)||M.dist(b.p)>44,L=gente({de:0,a:1e3,vale:b=>TOCAN.includes(b.i)&&fuera(b)}).map(q=>q[0]);if(!L.length)return null
  const b=L.find(b=>b.i===TOCAN[0]&&random()<.7)||M.elige(L)
  // Un rincón despejado que ahora mismo no se vea, a tiro de oído.
  for(let n=0;n<14;n++){const a=random()*6.283,d=8+9*random(),x=K.p.x+sin(a)*d,z=K.p.z+cos(a)*d;if(z>470||K.bajoTecho(x,z)||M.enPantalla(x,z,.7)&&M.seVe(x,z,.7)||!M.claro(x,z,1.9))continue
   // De cara al hueco más grande, y con sitio para mirarlo de lado.
   for(let k=0;k<6;k++){const g=random()*6.283,cx=x+sin(g)*.85,cz=z+cos(g)*.85;if(!M.claro(cx,cz,1.7))continue
    for(const l of [1,-1]){let ok=true;for(const o of [1.40,1.15,1.65])for(let q=1.5;q<4.5&&ok;q+=.22){const p={x:cx+sin(g+l*o)*q,y:0,z:cz+cos(g+l*o)*q};if(M.choca(p,M.suelo(x,z)+1.1,.22)||abs(M.suelo(p.x,p.z)-M.suelo(x,z))>.6)ok=false}if(!ok)continue
     const van=gente({de:0,a:75,vale:o=>o!==b&&CORRO.includes(o.i)&&fuera(o)}).map(q=>q[0].i).sort((p,q)=>CORRO.indexOf(p)-CORRO.indexOf(q)+6*(random()-.5)).slice(0,3)
     return {gente:[b.i,...van],donde:{x,z},g,lado:l}}}}
  return null},
 empieza(M,s){
  const {K}=M,b=s.b=K.gente[s.gente[0]],{x,z}=s.donde;s.e=b.eyes/1.105;s.fase='toca';s.tf=0;s.rondas=0;s.mano={};s.C=crearCompas(M,{capas:['rumbaA','rumbaCajon','rumbaPalmas'],tiempo:RUMBA.tiempo,vuelta:RUMBA.vuelta,vez:(i,n)=>i?null:s.cual});s.C.empieza(.3)
  s.guit=guitarra(M);s.guit.scale.setScalar(s.e);s.guit.rotation.order='YXZ';b.actor.root.add(s.guit)
  s.caja=M.poner(cajon(M),x-sin(s.g)*.03,z-cos(s.g)*.03,0,s.g+.06);const l=[cos(s.g),-sin(s.g)];s.farol=M.poner(farol(M),x-s.lado*l[0]*.52+sin(s.g)*.34,z-s.lado*l[1]*.52+cos(s.g)*.34)
  M.plantar(b.i,x,z,{rumbo:s.g,fijo:true,atraviesa:true,manosLibres:true,mira:null});b.pose.silla=.325;b.pose.sentado=1;b.pose.manosFuera=true
  s.interes={x:x+sin(s.g)*.4,z:z+cos(s.g)*.4}
  // Enfrente de la cámara, en media luna. Llegan andando, cada cual por su lado.
  s.corro=s.gente.slice(1).map((i,n)=>{const o=K.gente[i],a=s.g-s.lado*[1.02,2.36,1.42][n],d=[1.74,1.70,1.92][n],q={i,b:o,e:o.eyes/1.105,x:x+sin(a)*d,z:z+cos(a)*d,est:'viene',estilo:[0,3,1][n],fase:n%2,k:0,bote:new M.Bote(0,15,.3)}
   if(M.dist(o.p,s.donde)>17){for(let t=0;t<10;t++){const h=random()*6.283,X=x+sin(h)*11,Z=z+cos(h)*11;if(!M.enPantalla(X,Z,.8)&&M.claro(X,Z,.4)){o.p.set(X,M.suelo(X,Z),Z);break}}}
   M.luego(1.5+n*2.6,()=>{if(q.fin)return;M.ir(i,q.x,q.z,{v:1.7,manosLibres:true,al:()=>{q.est='baila'}});if(!n)M.dice(o,M.elige(['¡Anda, la guitarra!','¿Eso es una guitarra?']),{dur:1.8})});return q})
  const e=s.sitio=M.sitio({x:x+sin(s.g)*1.2,z:z+cos(s.g)*1.2,r:2.5,prio:-3,texto:'Tocar las palmas',icono:'palmas',altura:1.1,permite:()=>s.fase==='toca'&&!s.motor&&s.t>1,usa:()=>palmas(M,s)});e.rato=true},
 tick(dt,M,s){
  const {K}=M,D=M.dist(s.donde);s.tf+=dt;s.D=D
  // ── La música: se decide el compás justo antes de que empiece ──
  if(s.C.o.on){const o=s.C.o;if(o.prox<M.t+.12){if(s.motor)s.motor.elige(o.n);else s.cual='rumba'+'ABCD'[o.n%4]}
   const lejos=min(1,(6.5/max(6.5,D))**1.35)*sv((34-D)/7),en=M.enMi(s.donde.x,0,s.donde.z),g=K.guinada,dx=s.donde.x-K.p.x,dz=s.donde.z-K.p.z,pan=D>1.5?M.lim((-dx*cos(g)+dz*sin(g))/D*.6,-.6,.6):0
   const mudo=s.motor&&s.motor.solo;s.C.avanza(mudo?1:1+(s.rondas>0||s.corro.length>1&&s.corro[1].est==='baila')+(s.rondas>1||s.corro[0]?.est==='baila'),lejos*(s.apaga??1),{pan})}
  toca(M,s,dt);for(const q of s.corro)anima(M,s,q,dt)
  // El farol: un resplandor que respira.
  const f=.86+.10*sin(K.t*9.1)*sin(K.t*3.7)+.05*sin(K.t*23),tarde=sv((K.dia-.3)/.5);s.farol.halo.material.opacity=.62*f*tarde;s.farol.luz.material.opacity=.34*f*tarde;if(D<5)M.alumbra(.34*tarde*f*(1-sv((D-2.5)/2.5)),'#ffb765',[s.donde.x-K.p.x,1.2,s.donde.z-K.p.z],1.6)
  if(s.fase==='toca'){if(s.t>150&&D>13&&!s.motor)return false}
  else if(s.fase==='despide'){
   if(s.tf>9&&s.C.o.on&&!s.para){s.para=true;s.apaga=.6}
   if(s.tf>16||D>20){if(s.C.o.on){s.C.para();if(D<16){M.dice(s.b,M.elige(['¡Hasta mañana, artistas!','Bueno… mañana más.']),{dur:2.2});M.sonar('olele',{fuerza:.5,...s.donde})}}if(s.tf>19||D>20)return false}}},
 acaba(M,s){
  const {K}=M,b=s.b;s.sitio.quitar();if(s.motor)K.soltar();s.C.para();for(const q of s.corro){q.fin=true;M.pose(q.i,null)}
  delete b.pose.silla;delete b.pose.sentado;delete b.pose.manosFuera;M.pose(b.i,null)
  // Se la cuelga a la espalda y para casa. La caja y el farol se quedan hasta que nadie mira.
  const P=M.pecho(b.i);P.add(s.guit);s.guit.position.set(.02*s.e,.10*s.e,-.155*s.e);s.guit.rotation.set(0,PI,-.95);M.seLoLleva(b,s.guit);const q={p:s.donde};M.seLoLleva(q,s.caja);M.seLoLleva(q,s.farol);s.farol.luz.material.opacity=0}
}

// ── Las manos de quien toca ──
const v1=new T.Vector3(),MASTIL=[.345,.285,.315,.375]
// Por dónde va la mano del rasgueo en cada momento de dos tiempos: [cuándo, altura sobre las cuerdas, cuánto las tapa]
const RASGUEO=[[-.12,.055,0],[0,0,0],[.12,-.055,0],[.40,-.05,0],[.5,0,0],[.61,.05,0],[.68,.05,0],[.75,0,0],[.84,-.035,.2],[1,0,1],[1.14,0,1],[1.38,-.055,0],[1.5,0,0],[1.61,.05,0],[1.75,.01,1],[1.88,.055,0]]
function rasga(t){let i=0;while(i<RASGUEO.length-1&&RASGUEO[i+1][0]<=t)i++;const a=RASGUEO[i],b=RASGUEO[(i+1)%RASGUEO.length],w=(b[0]<a[0]?b[0]+2:b[0])-a[0],u=sv((t-a[0])/w);return [mez(a[1],b[1],u),mez(a[2],b[2],u)]}
function toca(M,s,dt){
 const {K}=M,b=s.b,e=s.e,B=s.C.b,J=s.motor,u=((B%2)+2)%2,n=Math.floor(B/2)&3,h=s.mano,suena=s.C.o.on,tipo=J?.tipo||'toca',solo=J&&(tipo==='oye'||tipo==='tuya')
 h.m=M.hacia(h.m??MASTIL[0],solo?MASTIL[0]:MASTIL[n],13,dt);h.solo=M.hacia(h.solo||0,solo?1:0,11,dt);h.k=M.hacia(h.k??1,suena?1:0,7,dt)
 // Los golpes en la caja: la mano se levanta un poco antes y cae a tiempo.
 let alza=0,cae=0;if(J&&tipo==='oye')for(const m of J.marcas){const d=J.u-m.t;alza=max(alza,tramo(d,-.34,-.08,-.07,0));cae=max(cae,tramo(d,-.05,0,.02,.20))}
 let [y,cubre]=rasga(u>1.88?u-2:u);y*=1-h.solo;y*=h.k
 const pulso=abs(cos(PI*B)),mece=sin(PI*B/2),mira=J?(tipo==='oye'?.25:tipo==='tuya'?1:.6):s.D<4.5?.45:0,bien=s.alegra=max(0,(s.alegra||0)-dt*.8)
 const G=s.guit;G.position.set((-.030+.006*mece)*e,(.560+.006*pulso)*e+.0,(.205)*e);G.rotation.set(-.24,.20,.30+.018*mece);G.updateMatrix()
 // La derecha sobre la boca; la izquierda, por debajo del mástil.
 v1.set(-.030-.075*h.solo,y-.030*h.solo,.072+.05*alza-.012*cae+.010*(1-cubre)*(1-h.solo)).applyMatrix4(G.matrix);const X=v1.x,Y=v1.y,Z=v1.z;v1.set(h.m,-.020,.058).applyMatrix4(G.matrix);const x2=v1.x,y2=v1.y,z2=v1.z,rz=.98-4.2*y
 M.pose(b.i,{inclina:.16+.02*pulso,ladea:-.045+.030*mece,giro:.05*mece,nuca:.16-.20*mira+.055*pulso*(solo?.6:1)-.10*bien,tuerce:-.10+.06*mece+.05*mira,lado:.006*mece,
  cara:{contenta:.55+.6*bien+.3*mira,ceja:.1+.7*(tipo==='tuya'?1:0)+.3*cae,cierra:.42*(1-mira)*(1-h.solo)*tramo(B%16,5,6,10,11),risa:.8*bien,aprieta:.25*alza},
  mano:q=>q<0?{k:h.k*1,x:X-.066*e*sin(rz),y:Y+.066*e*cos(rz),z:Z+.012*e,rx:-.10-.25*h.solo,rz,forma:h.solo>.5?'abierta':'reposo',fuera:.95,alza:.05,frente:-.25}:{k:1,x:x2+.012*e,y:y2-.050*e,z:z2+.018*e,rx:.18,rz:2.86+.10*sin(h.m*40),forma:'cuenco',fuera:.7,alza:-.8,frente:.1}})
 b.orden.mira=mira>.3?{x:K.p.x,y:K.p.y,z:K.p.z}:null;b.orden.rumbo=s.g;b.orden.fijo=true}
// ── El corro ──
function anima(M,s,q,dt){
 if(q.est!=='baila')return;const J=s.motor,B=s.C.b,tipo=J?.tipo||'toca',e=q.e,o=q.b.orden;if(!o)return;q.k=min(1,q.k+dt*2);o.rumbo=atan2(s.donde.x+sin(s.g)*.5-q.b.p.x,s.donde.z+cos(s.g)*.5-q.b.p.z);const at=q.bote.va(0,dt),solo=J&&(tipo==='oye'||tipo==='tuya'),fiesta=s.fiesta>0
 o.mira=tipo==='tuya'||fiesta?M.K.p:{x:s.donde.x,y:M.K.p.y-.1,z:s.donde.z};o.fijo=true
 if(q.gesta>0){q.gesta-=dt;M.pose(q.i,null);return}
 q.sol=M.hacia(q.sol||0,solo?1:0,8,dt)
 // Bailar, o quedarse a la escucha con las manos preparadas y el pie que marca.
 const baila=BAILES[fiesta?1:s.rondas>q.fase+1?[1,0,2][q.fase+(q.estilo>1?1:0)]:q.estilo](B,e,q.fase),k=q.sol,p=abs(cos(PI*B)),w=sv(q.k),bm=baila.mano
 const c={...baila};for(const n of ['agacha','ladea','lado','cadera','giro','tuerce','nuca','inclina'])if(c[n])c[n]*=(1-.8*k)*w;c.agacha=(c.agacha||0)+.10*max(0,at)+k*.03*p;c.inclina=(c.inclina||0)+.07*k;c.nuca=(c.nuca||0)+.05*k*p;c.salto=max(0,-at)*.10
 if(k>.5)c.pies=[{punta:.32*(1-p)},{}];c.cara={contenta:.6+.6*w,ceja:.25+.5*(tipo==='tuya'?1:0)+.4*abs(at),risa:.6*max(0,at)+(fiesta?.8:0)}
 const cierra=max(0,at);c.mano=z=>{const a=bm(z),l={x:z*(.105-.085*cierra)*e,y:.84*e,z:.29*e,rx:-1.15,rz:z*-1.25};return {k:w*mez(a.k,1,k),x:mez(a.x,l.x,k),y:mez(a.y,l.y,k),z:mez(a.z,l.z,k),rx:mez(a.rx,l.rx,k),rz:mez(a.rz,l.rz,k),forma:'abierta',fuera:.7,alza:-.5}}
 M.pose(q.i,c)}

// ── Las palmas ──
function palmas(M,s){
 const {K}=M,H=papel(),x0=K.p.x,z0=K.p.z,G=s.donde,a0=s.g-s.lado*.34,x1=G.x+sin(a0)*1.70,z1=G.z+cos(a0)*1.70,ab=new M.Bote(1,40,.62),salta=new M.Bote(0,13,.34)
 const esc=crearEscena(K,{clase:'jPalmas',salir:()=>K.soltar()}),n0=s.C.o.n
 let tt=0,cierra=0,ronda=0,fallos=0,entra=-1,cola=[],toque=null,racha=0,dado=0,adios=0,golpe=0,plano=null,cerca=0
 const plan={}
 const J=s.motor={cine:true,tipo:'toca',u:0,marcas:[],solo:false,
  // Qué compás viene ahora. Se llama una vez por compás, un suspiro antes.
  elige(n){
   if(plan[n])return;let t;if(cola.length)t=cola.shift();else{if(ronda>=TOQUES.length)cola=['finA','finB','fuera'];else{toque=toque||M.elige(TOQUES[ronda]);cola=['oye','tuya','toca','toca']}t=cola.shift()}
   plan[n]={tipo:t,marcas:(t==='oye'||t==='tuya'?toque:t==='finA'?REMATE[0]:t==='finB'?REMATE[1]:[]).map(t=>({t,gorda:false}))};if(t==='finB')plan[n].marcas.at(-1).gorda=true
   s.cual=t==='toca'||t==='fuera'?'rumba'+'ABCD'[n%4]:{oye:'rumbaOye',tuya:'rumbaTuya',finA:'rumbaFinA',finB:'rumbaFinB'}[t];J.solo=t!=='toca'
   if(t==='oye'){const d=max(0,s.C.o.prox-M.t);for(const m of plan[n].marcas)M.sonar('cajaGuitarra',{delay:d+m.t*RUMBA.tiempo,tono:m.t%1?1.12:1})}},
  tecla(q){if(['KeyE','Space','Enter'].includes(q.code)){q.preventDefault();if(!q.repeat)da()}else esc.tecla(q)},
  avanzar(dt){
   tt+=dt;const w=sv(tt/.55),B=s.C.b;if(tt<.7){K.p.x=mez(x0,x1,w);K.p.z=mez(z0,z1,w);K.p.y=M.suelo(K.p.x,K.p.z);K.anda(hypot(x1-x0,z1-z0)/.55*(tt<.55?1:0),dt)}K.rumbo+=M.vuelta(atan2(G.x-K.p.x,G.z-K.p.z)-K.rumbo)*(1-exp(-9*dt))
   const n=Math.floor(B/4);J.u=B-4*n;if(n!==entra&&n>=n0){if(entra>=0)sale(plan[entra]);entra=n;llega(plan[n])}
   // Lo que se ha pasado sin tocar
   const P=plan[n];if(P&&P.tipo!=='oye')P.marcas.forEach((m,i)=>{if(m.ok==null&&J.u-m.t>VALE/RUMBA.tiempo){m.ok=0;racha=0;H.L[i]?.classList.add('no')}})
   if(P?.tipo==='oye')P.marcas.forEach((m,i)=>{if(!m.oido&&J.u>=m.t){m.oido=true;H.L[i]?.classList.add('va')}})
   if(P?.tipo==='tuya'||P?.tipo==='finA')esc.ensenaSi(dado?null:'toca',dt,.8,{tecla:'E'});else esc.ensenaSi(null,dt)
   bola(H,J.u,P,plan[n+1]);cierra-=dt;s.fiesta=max(0,(s.fiesta||0)-dt)
   const b=ab.va(cierra>0?-.12:1,dt),y=salta.va(0,dt),l=sin(PI*B/2),p=abs(cos(PI*B)),listo=P&&P.tipo!=='toca'?1:.0,fie=s.fiesta>.2?1:0;cerca=M.hacia(cerca,listo,3,dt)
   J.l=M.hacia(J.l||0,listo,8,dt);J.f=M.hacia(J.f||0,fie,12,dt);const L=J.l,F=J.f
   M.cuerpo({agacha:max(0,.05+.05*p*(1-.5*L)+.16*max(0,y)),ladea:.075*l*(1-.6*L),lado:.030*l*(1-.6*L),cadera:-.13*l*(1-.6*L),giro:.05*l,tuerce:-.06*l,nuca:.05*p-.16*F,inclina:.05*L,cara:{contenta:.6+.5*F+.3*min(3,racha)/3,ceja:.25+.35*L,risa:.9*F,aprieta:.2*max(0,1-b)},pies:[{y:.035*max(0,l)*(1-L),punta:.3*(1-p)*L},{y:.035*max(0,-l)*(1-L)}],
    mano:q=>({k:sv(tt/.4),x:mez(q*(.026+.105*b),q*.24,F),y:mez(.86+.02*b,1.20,F),z:mez(.31,.10,F),rx:mez(-1.15,-2.6,F),rz:mez(q*-1.25,q*-.3,F),forma:'abierta',fuera:mez(.7,1,F),alza:mez(-.5,.25,F)})})
   if(adios&&(adios-=dt)<=0){adios=0;K.soltar()}return 'idle'},
  encuadrar(a,dt){const al=K.camera.aspect<.85,g=s.g,l=s.lado,X=G.x+sin(g)*.86,Z=G.z+cos(g)*.86,h=g+l*(al?1.12:1.40),d=(al?5.35:4.15)-.40*cerca-.25*sv(golpe);golpe=max(0,golpe-dt*2.4)
   M.camara([X+sin(h)*d,K.p.y+(al?1.42:1.22),Z+cos(h)*d],[X-(al?0:sin(h)*.1),K.p.y+(al?.50:.56),Z-(al?0:cos(h)*.1)],{fov:al?53:37,dt,k:3.6})},
  cerrar(){esc.cerrar();H.el.remove();M.cuerpo(null);K.lente();s.motor=null;s.fiesta=0;if(ronda)s.vive();if(s.hecho){s.fase='despide';s.tf=0}for(const q of s.corro)q.gesta=0}}
 // Empieza o acaba un compás
 function llega(P){if(!P)return;J.tipo=P.tipo==='fuera'?'toca':P.tipo;J.marcas=P.marcas;const ver=P.tipo!=='toca'&&P.tipo!=='fuera'
  if(P.tipo==='oye'||P.tipo==='finA'||P.tipo==='finB')H.pon(P.marcas);H.el.dataset.de=P.tipo==='oye'?'oye':'tuya';H.el.classList.toggle('va',ver);if(P.tipo==='tuya'||P.tipo==='finA')M.sonar('palote',{tono:1.2,fuerza:.5})
  if(P.tipo==='fuera'){s.hecho=true;adios=1.0}}
 function sale(P){if(!P||P.tipo!=='tuya')return
  const bien=P.marcas.filter(m=>m.ok).length,n=P.marcas.length,clava=P.marcas.every(m=>m.ok>.62)
  if(bien>=Math.ceil(n*.6)){ronda++;s.rondas=ronda;toque=null;fallos=0;s.alegra=1;M.dice(M.elige(s.corro.filter(q=>q.est==='baila'))?.b||s.b,clava?M.elige(['¡Olé!','¡Eso, eso!','¡Clavado!']):M.elige(['¡Ahí va!','¡Bien!','¡Toma ya!']),{dur:1.2});for(const q of s.corro)if(q.est==='baila'){q.gesta=1.1;M.gesto(q.i,M.elige(['aplaude','viva','botes']),1.1)}M.sonar('palmasCorro',{delay:.05});M.sonar('palmasCorro',{delay:.24,fuerza:.8})}
  else{fallos++;M.dice(s.b,fallos>1?'Más despacito: escucha…':M.elige(['¡Casi! Otra vez.','Escucha, escucha…']),{dur:1.5});if(fallos>1){toque=TOQUES[ronda][0];cola=[]}}}
 // Una palmada
 function da(){
  cierra=.075;dado++;salta.v+=1.6;M.sonar('palma',{tono:1+.02*random(),fuerza:1.25});const P=plan[entra];if(!P||P.tipo==='oye'||P.tipo==='toca'||P.tipo==='fuera')return
  let cual=-1,d0=VALE/RUMBA.tiempo;P.marcas.forEach((m,i)=>{const d=abs(J.u-.03-m.t);if(m.ok==null&&d<d0){d0=d;cual=i}});if(cual<0){H.el.classList.remove('uy');void H.el.offsetWidth;H.el.classList.add('uy');racha=0;return}
  const m=P.marcas[cual];m.ok=1-d0/(VALE/RUMBA.tiempo)*.9;racha++;H.L[cual].classList.add('va','si');M.sonar('palmasCorro',{fuerza:.55+.45*m.ok,tono:1+.03*min(6,racha)});for(const q of s.corro)if(q.est==='baila')q.bote.v+=9+4*m.ok;s.alegra=max(s.alegra||0,.35)
  if(m.gorda){golpe=1;s.fiesta=1.7;s.alegra=1;M.golpe(.09);M.luego(.05,()=>ole(M,s))}}
 // Quien aún viene de camino da la vuelta por detrás, para no cruzarse por delante.
 const por=(a,d)=>[G.x+sin(s.g+a)*d,G.z+cos(s.g+a)*d];for(const q of s.corro)if(q.est==='viene'&&sin(atan2(q.b.p.x-G.x,q.b.p.z-G.z)-s.g)*s.lado>-.1)M.mandar(q.i,{ruta:[por(s.lado*2.75,2.7),por(-s.lado*2.7,2.5),[q.x,q.z]],v:1.9,manosLibres:true,al:()=>{q.est='baila'}})
 M.desdeAqui();K.motor(J,'');esc.el.append(H.el);H.el.classList.remove('va');esc.abrir({pulsa:da});M.calla(s.b);M.dice(s.b,M.elige(['¡Haz lo mismo que yo!','Yo doy y tú respondes.']),{dur:2})
}
// El remate: brazos arriba y el pino suelta unas cuantas agujas del susto.
function ole(M,s){for(const q of s.corro)if(q.est==='baila'){q.gesta=1.6;M.gesto(q.i,'viva',1.6)}M.dice(M.elige(s.corro)?.b||s.b,'¡¡OLÉ!!',{dur:1.4,clase:'grito'})
 const {x,z}=s.donde,y=M.suelo(x,z);for(let i=0;i<3;i++)M.luego(.15+i*.28,()=>M.motas({x:x+sin(s.g)*.8,y:y+2.7,z:z+cos(s.g)*.8},{n:12,color:['#b07a3c','#8f5f2c','#cf9a55'],vel:.9,sube:.1,cae:1.1,roza:1.8,dur:2.6,tam:.042,ancho:.5,crece:1,alfa:.95,forma:'aguja'}))}
// Una pelota salta de palma en palma, siempre a tiempo.
function bola(H,u,P,sig){
 if(!P||!P.marcas.length){H.bola.style.opacity=0;return}
 const L=P.marcas.map(m=>m.t);let a=-.9,b=L[0];if(u>=L[0]){let i=L.length-1;while(L[i]>u)i--;a=L[i];b=i+1<L.length?L[i+1]:max(4+(sig?.marcas?.[0]?.t??0),a+1)}
 const w=b-a,k=min(1,max(0,(u-a)/w)),x=mez(a,b,k),y=44*min(1.25,w**.6)*4*k*(1-k),q=max(0,1-abs(k-.5)*2.6),plasta=k<.10?1-k/.10:k>.93?(k-.93)/.07:0
 H.bola.style.cssText=`opacity:${u>3.72&&b>3.9?max(0,(4-u)/.28):1};left:calc(10px + (100% - 20px)*${((x+.5)/4).toFixed(4)});translate:-50% ${(-y).toFixed(1)}px;scale:${(1+.28*plasta).toFixed(3)} ${(1-.34*plasta+.10*(1-q)*(1-plasta)).toFixed(3)}`}
