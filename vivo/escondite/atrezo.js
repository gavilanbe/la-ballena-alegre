// Los trastos del escondite: el tendedero con la sábana, el cubo negro de la foto 101 y la tiza de la base.
import * as T from 'three'
import {add,quitar} from '../../fisica.js'
import {deshace} from '../../luz-personas.js'
import {Sabana} from './tela.js'
import {sin,cos,PI,min,max,atan2,hypot,abs,sv,mez,hacia,random} from './comun.js'

// ── La tiza: «CASA», una casita y una raya por cada vez que has salvado a todos ──
// `tinta`: letras, casita, chimenea y rayas. Sobre el ladrillo, blanca; en una baldosa clara no se vería.
export function tiza(M,{x,y,z,g,w=.92,h=.56,palos=0,nombre='Tiza de la base',tinta=['#fdfaf0','#fdfaf0','#f7d98a','#fdfaf0','#f6e3ea','#f7c9b4']}){
 const c=document.createElement('canvas');c.width=460;c.height=280;const k=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.material.onBeforeCompile=deshace
 m.position.set(x,y,z);m.rotation.y=g;m.name=nombre;m.receiveShadow=true;M.K.scene.add(m)
 // Cada trazo de tiza son muchas motas a lo largo de la línea: agarra en lo alto del ladrillo y salta en las juntas.
 let az=7;const r=()=>((az=(az*16807)%2147483647)/2147483647)
 const raya=(P,g=7,a=.8,color='#fdfaf0')=>{k.fillStyle=color;for(let i=1;i<P.length;i++){const [x0,y0]=P[i-1],[x1,y1]=P[i],n=max(2,hypot(x1-x0,y1-y0)*1.5);for(let j=0;j<n;j++){const u=j/n;for(let q=0;q<3;q++){k.globalAlpha=a*(.25+.75*r())*(r()<.16?.1:1);const s=1+2.2*r();k.fillRect(x0+(x1-x0)*u+(r()-.5)*g,y0+(y1-y0)*u+(r()-.5)*g,s,s)}}}k.globalAlpha=1}
 const LETRAS={C:[[[44,8],[24,0],[6,14],[0,40],[8,66],[26,78],[46,70]]],A:[[[0,78],[22,0],[46,78]],[[10,50],[37,48]]],S:[[[44,10],[22,0],[4,14],[8,32],[36,44],[44,60],[26,78],[2,70]]]}
 let hay=-1
 function pinta(n){
  if(n===hay)return;hay=n;az=7;k.clearRect(0,0,460,280)
  ;[...'CASA'].forEach((l,i)=>{for(const t of LETRAS[l])raya(t.map(([a,b])=>[150+i*66+a*1.05+(i%2)*2,26+b*1.05-(i%2)*7]),9,.92,tinta[0])})
  raya([[30,112],[32,62],[76,24],[122,60],[120,114],[30,112]],8,.85,tinta[1]);raya([[62,112],[62,82],[86,80],[88,112]],6,.7,tinta[1]);raya([[98,36],[99,20],[108,20],[109,46]],6,.7,tinta[2])
  // De cinco en cinco, cruzadas, como se apunta en la pared.
  for(let i=0;i<min(n,20);i++){const f=i/10|0,g=(i%10)/5|0,q=i%5,X=172+g*138,Y=152+f*58;q<4?raya([[X+q*21+r()*4,Y+r()*5],[X+q*21-3+r()*6,Y+44+r()*5]],7,.9,tinta[3+i%2]):raya([[X-13,Y+36],[X+80,Y+7]],7,.9,tinta[5])}
  t.needsUpdate=true}
 pinta(palos);return {malla:m,pinta,get n(){return hay}}
}

// ── El cubo negro de la foto, con su tapa ──
export function cuboNegro(M,{x,z,g=0}){
 const y=M.suelo(x,z),R=.285,H=.80,PERFIL=[[.205,0],[.215,.012],[.222,.05],[.252,.42],[.268,.62],[.276,.70],[.292,.705],[.296,.725],[.292,.742],[.279,.745],[.285,.785],[.297,.79],[.300,.80],[.284,.804],[.270,.79],[.262,.70],[.215,.05],[0,.045]]
 const cuerpo=M.prop('Cubo negro del escondite',({sumar,caja,tubo})=>{
  sumar(new T.LatheGeometry(PERFIL.map(([a,b])=>new T.Vector2(a,b)),30),'#2b3134')
  // Nervios, los asideros, el barro de abajo y la pegatina medio arrancada.
  for(let i=0;i<14;i++)sumar(new T.BoxGeometry(.013,.50,.012).rotateX(.083).translate(0,.35,.247).rotateY(i/14*2*PI),i%3?'#343b3f':'#272c2f')
  for(const s of [-1,1]){caja('#3a4245',s*.318,.672,0,.050,.030,.15,.010);caja('#22282a',s*.300,.655,0,.02,.05,.12,.006)}
  sumar(new T.LatheGeometry([[.207,.002],[.224,.03],[.229,.075],[.2268,.11]].map(([a,b])=>new T.Vector2(a,b)),30),'#5a5143')
  caja('#e9e1c8',0,.475,.262,.135,.085,.004,0,-.06);caja('#3b8a5a',-.022,.482,.2655,.06,.035,.003,0,-.06);caja('#c9b48a',.045,.452,.2652,.03,.022,.003,0,-.06,0,.3)
 })
 const tapa=M.prop('Tapa del cubo negro',({sumar,caja,tubo})=>{
  sumar(new T.LatheGeometry([[0,.086],[.06,.085],[.10,.074],[.215,.052],[.262,.036],[.296,.030],[.311,.014],[.311,-.020],[.302,-.022],[.299,.010],[.255,.018],[0,.050]].map(([a,b])=>new T.Vector2(a,b)),30),'#343b3e')
  for(let i=0;i<8;i++)sumar(new T.BoxGeometry(.013,.010,.155).rotateX(.185).translate(0,.063,.170).rotateY(i/8*2*PI),'#3f484b')
  tubo('#454e51',.014,[-.075,.108,0],[.075,.108,0]);for(const s of [-1,1])tubo('#454e51',.013,[s*.075,.075,0],[s*.075,.110,0])
 })
 // El mismo cubo partido por la mitad, para verla por dentro como en un cuento: solo sale mientras te escondes ahí.
 const mitad=M.prop('Cubo negro por dentro',({sumar,curva,caja,bola})=>{
  sumar(new T.LatheGeometry(PERFIL.map(([a,b])=>new T.Vector2(a,b)),22,PI/2,PI),'#30373a');for(const s of [-1,1])curva('#8b979a',.0052,PERFIL.slice(1,-1).map(([a,b])=>[s*a,b,0]),4)
  sumar(new T.CylinderGeometry(.212,.212,.006,22,1,false,PI/2,PI).translate(0,.050,0),'#3d3a30')
  // Lo que se queda en el fondo de un cubo: un corazón de manzana, un tapón y un palo de polo.
  bola('#e8d9a8',-.105,.072,-.10,.017,.020,.017);bola('#c9452f',-.105,.090,-.10,.021,.008,.021);bola('#c9452f',-.105,.056,-.10,.020,.007,.020);caja('#e6c795',.10,.060,-.12,.085,.004,.013,.002,.6);bola('#3f8f5c',.03,.060,-.165,.016,.007,.016)});mitad.visible=false
 const g0=new T.Group();g0.name='Cubo negro';g0.position.set(x,y,z);g0.rotation.y=g;tapa.position.y=H;g0.add(cuerpo,tapa,mitad);M.K.scene.add(g0);add(x,z,.52,.52,0,y+.86,true)
 return {grupo:g0,cuerpo,tapa,x,y,z,R,H,
  // `u` 0–1 cuánto se levanta y `l` hacia dónde se vence.
  // Partido hacia el rumbo `a` del mundo; sin nada, entero otra vez.
  parte(a=null){const si=a!=null;mitad.visible=si;cuerpo.visible=!si;if(si)mitad.rotation.y=a-g},
  abre(u,l=0,gira=0){tapa.position.set(.10*l*u,H+.30*u,-.10*u);tapa.rotation.set(-.55*u,gira,.35*l*u)}}
}

// ── El tendedero del rincón de la lavandería ──
export function tendedero(M,{A,B,alto,suelo}){
 const {K}=M,[ax,az]=A,[bx,bz]=B,l=hypot(bx-ax,bz-az),dx=(bx-ax)/l,dz=(bz-az)/l,g=-atan2(dz,dx),Y=suelo+alto,S0=.50,S1=S0+1.9
 const cae=s=>.050*sin(PI*s/l)
 const cuerda=M.prop('Tendedero del escondite',({sumar,caja,tubo,curva,bola})=>{
  curva('#d9d2bd',.0055,Array.from({length:9},(_,i)=>[i/8*l,-cae(i/8*l),0]),6)
  for(const s of [0,l]){bola('#8f9a98',s,0,0,.018);tubo('#8f9a98',.007,[s+(s?.07:-.07),.02,0],[s,0,0])}
  const pinza=(s,c,y=0)=>{for(const k of [-1,1])caja(c,s,-cae(s)-.012+y,k*.0075,.013,.066,.008,.002,k*.10)}
  // Una camiseta, dos calcetines que no son pareja y unos calzoncillos de corazones.
  const prenda=(f,c,s,y,h=.012)=>{const e=new T.Shape();f(e);const q=new T.ExtrudeGeometry(e,{depth:h,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:1,curveSegments:5});q.deleteAttribute('uv');sumar(q,c,s,-cae(s)+y,-h/2)}
  prenda(e=>{e.moveTo(-.10,-.30);e.lineTo(.10,-.30);e.lineTo(.105,-.10);e.lineTo(.165,-.135);e.lineTo(.195,-.065);e.lineTo(.10,.0);e.quadraticCurveTo(0,-.045,-.10,0);e.lineTo(-.195,-.065);e.lineTo(-.165,-.135);e.lineTo(-.105,-.10)},'#e36a50',.235,.004)
  prenda(e=>{e.moveTo(-.10,-.215);e.lineTo(.10,-.215);e.lineTo(.10,-.175);e.lineTo(-.10,-.175)},'#f7ead0',.235,.004,.022)
  prenda(e=>{e.moveTo(-.035,0);e.lineTo(.035,0);e.lineTo(.035,-.155);e.quadraticCurveTo(.075,-.175,.08,-.20);e.quadraticCurveTo(.06,-.222,.02,-.215);e.lineTo(-.035,-.195)},'#f4f1e6',S1+.13,.002)
  prenda(e=>{e.moveTo(-.035,-.03);e.lineTo(.035,-.03);e.lineTo(.035,-.055);e.lineTo(-.035,-.055)},'#4d8fc0',S1+.13,.002,.020)
  prenda(e=>{e.moveTo(-.033,0);e.lineTo(.033,0);e.lineTo(.033,-.135);e.quadraticCurveTo(.07,-.155,.073,-.178);e.quadraticCurveTo(.05,-.198,.015,-.19);e.lineTo(-.033,-.172)},'#7cb86c',S1+.265,.002)
  prenda(e=>{e.moveTo(-.115,0);e.lineTo(.115,0);e.lineTo(.135,-.17);e.lineTo(.03,-.178);e.lineTo(0,-.10);e.lineTo(-.03,-.178);e.lineTo(-.135,-.17)},'#fbf3ea',S1+.50,.002)
  for(const [a,b] of [[-.07,-.055],[.06,-.065],[-.085,-.13],[.09,-.135],[0,-.045]]){const s=S1+.50+a,y=-cae(s)+b;for(const k of [-1,1])bola('#d94a4a',s+k*.008,y,.012,.0105,.0105,.004);bola('#d94a4a',s,y-.012,.012,.0085,.011,.004)}
  for(const [s,c] of [[.11,'#f2c84b'],[.36,'#5aa0d0'],[S1+.12,'#e36a50'],[S1+.255,'#7cb86c'],[S1+.41,'#f2c84b'],[S1+.59,'#5aa0d0']])pinza(s,c)
 })
 cuerda.position.set(ax,Y,az);cuerda.rotation.y=g;K.scene.add(cuerda)
 const sabana=new Sabana(),en=(s,y=0)=>[dx*(s-S0-.95),y-cae(s),dz*(s-S0-.95)],cx=ax+dx*(S0+.95),cz=az+dz*(S0+.95)
 sabana.malla.position.set(cx,Y,cz);K.scene.add(sabana.malla)
 const pinzas=Array.from({length:5},(_,i)=>{const m=M.prop('Pinza '+(i%3),({caja,aro})=>{const c=['#e36a50','#f2c84b','#5aa0d0'][i%3];for(const k of [-1,1])caja(c,0,-.014,k*.0085,.015,.074,.009,.002,k*.10);caja('#9aa3a2',0,-.008,0,.017,.010,.020)});m.name='Pinza de la sábana';m.scale.setScalar(1.25);K.scene.add(m);return m})
 const q={cuerda,sabana,pinzas,x:cx,z:cz,Y,suelo,g,dx,dz,nx:0,nz:0,limpio:true,
  tiende(){sabana.tiende(en(S0),en(S1),5);q.nx=sabana.n[0];q.nz=sabana.n[1];q.limpio=true;sabana.u.capaK.value=0
   sabana.pinzas.forEach((o,i)=>{const m=pinzas[i];m.position.set(cx+o.x,Y+o.y,cz+o.z);m.rotation.set(0,g,(i%2?-.06:.05));m.visible=true;m.v=null})},
  // Una pinza salta: la tela se suelta de ahí y la pinza sale volando y cae al suelo.
  salta(i){const o=sabana.suelta(i);if(!o)return false;const m=pinzas[i],a=random()*2*PI;q.limpio=false;m.v=[.5*sin(a)-q.nx*.5,1.5+.7*random(),.5*cos(a)-q.nz*.5,9*(random()-.5),7+5*random()];M.sonar('esc:pinza',{x:m.position.x,z:m.position.z,y:Y,tono:.92+.05*i});return true},
  tick(dt){for(const m of pinzas){if(!m.v)continue;const v=m.v;v[1]-=9.8*dt;m.position.x+=v[0]*dt;m.position.y+=v[1]*dt;m.position.z+=v[2]*dt;m.rotation.x+=v[3]*dt;m.rotation.z+=v[4]*dt
    if(m.position.y<suelo+.012){m.position.y=suelo+.012;if(abs(v[1])>.7){v[1]*=-.32;v[0]*=.5;v[2]*=.5;v[3]*=.5;v[4]*=.5;M.sonar('esc:pinza',{x:m.position.x,z:m.position.z,fuerza:.35,tono:1.3})}else{m.rotation.x=PI/2;m.v=null}}}},
  // De un punto del mundo a los ejes de la tela tendida: a lo largo, hacia abajo y a cuánto queda de ella.
  local(x,y,z){const X=x-cx,Z=z-cz;return [X*dx+Z*dz+.95,Y-y,X*q.nx+Z*q.nz]}}
 // Solo estorba la sábana mientras cuelga: por los lados se pasa por debajo de la ropa.
 let cuerpo=null;q.solida=si=>{if(si&&!cuerpo)cuerpo=add(cx,cz,1.9,.09,-g,suelo+1.35);else if(!si&&cuerpo){quitar(cuerpo);cuerpo=null}}
 const tiende=q.tiende;q.tiende=()=>{tiende();q.solida(true)};q.tiende()
 return q
}
// La piel de plátano que sale del cubo puesta de sombrero.
export function pielDePlatano(M){
 const m=M.prop('Piel de plátano',({sumar,curva,bola})=>{for(let i=0;i<4;i++){const a=i/4*2*PI+.3,L=[0,1,2,3,4].map(k=>{const u=k/4;return [sin(a)*(.018+.105*u),.050-.012*u-.085*u*u,cos(a)*(.018+.105*u)]});for(let k=1;k<L.length;k++){const [x0,y0,z0]=L[k-1],[x1,y1,z1]=L[k],l=hypot(x1-x0,y1-y0,z1-z0),w=.040*(1-.17*k),q=new T.BoxGeometry(w,.0075,l*1.15);q.rotateX(atan2(y0-y1,hypot(x1-x0,z1-z0)));q.rotateY(a);sumar(q,k>3?'#a8742f':'#f4cf3e',(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);const e=new T.BoxGeometry(w*.8,.004,l);e.rotateX(atan2(y0-y1,hypot(x1-x0,z1-z0)));e.rotateY(a);sumar(e,'#fbf0c4',(x0+x1)/2-0,(y0+y1)/2-.005,(z0+z1)/2)}}bola('#d9b233',0,.054,0,.020,.014,.020);curva('#7a5a24',.008,[[0,.056,0],[.006,.078,.004],[.016,.094,.006]],5)})
 m.visible=false;M.K.scene.add(m);return m
}
