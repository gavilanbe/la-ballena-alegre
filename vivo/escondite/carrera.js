// La carrera hasta la base. Mantener es correr con todo; soltar en el último momento es estirar la mano.
// Vale para los dos papeles: la última persona que encuentras, o quien te ha visto salir de tu rincón.
import {Vector3} from 'three'
import {sin,cos,PI,min,max,abs,exp,hypot,atan2,lim,sv,mez,vuelta,hacia,random,viste} from './comun.js'
const PASO=new Vector3()
// Una ruta con sus metros: punto a `s` metros del principio y hacia dónde va.
export function senda(p,puntos){
 const L=[[p.x,p.z],...puntos],l=[0];for(let i=1;i<L.length;i++)l.push(l[i-1]+hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]))
 const largo=l[l.length-1]
 return {largo,en(s,q={}){let i=1;s=max(0,s);while(i<L.length-1&&l[i]<s)i++;const a=L[i-1],b=L[i],d=max(1e-4,l[i]-l[i-1]),u=min(1.0,(s-l[i-1])/d),sobra=max(0,s-largo);q.g=atan2(b[0]-a[0],b[1]-a[1]);q.x=a[0]+(b[0]-a[0])*u+sin(q.g)*sobra;q.z=a[1]+(b[1]-a[1])*u+cos(q.g)*sobra;return q}}
}
// Quita los picos de una ruta: dos pasadas de esquinas recortadas, sin meterse en nada.
export function suaviza(M,p,L){
 let P=[[p.x,p.z],...L];for(let k=0;k<2;k++){const Q=[P[0]];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],da=hypot(b[0]-a[0],b[1]-a[1]),dc=hypot(c[0]-b[0],c[1]-b[1]),r=min(.9,da*.45,dc*.45);if(r<.12){Q.push(b);continue}const u=[b[0]+(a[0]-b[0])*r/da,b[1]+(a[1]-b[1])*r/da],v=[b[0]+(c[0]-b[0])*r/dc,b[1]+(c[1]-b[1])*r/dc];if(M.recto(u[0],u[1],v[0],v[1],.27))Q.push(u,v);else Q.push(b)}Q.push(P[P.length-1]);P=Q}
 return P.slice(1)
}
// ¿Se cabe en línea recta? Mirando cada palmo, que un tabique es muy fino.
const pasa=(M,a,b,c,d)=>{const n=Math.ceil(hypot(c-a,d-b)/.1);for(let i=3;i<n-3;i++){const x=a+(c-a)*i/n,z=b+(d-b)*i/n,y=M.suelo(x,z);if(M.choca({x,y,z},y+.1,.18))return false}return true}
// Por las puertas se pasa por el medio: donde la ruta roza una jamba, se aparta lo justo para que no asome la cabeza por la pared.
export function holgada(M,p,L){
 const s=senda(p,L),n=Math.round(s.largo/.30);if(n<4)return L;const cabe=(x,z,r)=>{const y=M.suelo(x,z);return !M.choca({x,y,z},y+.1,r)},P=[],D=[]
 for(let i=0;i<=n;i++){const e=s.en(s.largo*i/n,{});let d=0;if(s.largo*i/n>.45&&s.largo*(1-i/n)>.55&&!cabe(e.x,e.z,.34)){busca:for(const r of [.34,.27])for(const l of [.08,-.08,.16,-.16,.24,-.24,.32,-.32])if(cabe(e.x+cos(e.g)*l,e.z-sin(e.g)*l,r)){d=l;break busca}}P.push(e);D.push(d)}
 if(!D.some(Boolean))return L
 for(let k=0;k<2;k++)for(let i=1;i<n;i++)if(!D[i])D[i]=(D[i-1]+D[i+1])*.4
 return P.slice(1).map((e,i)=>[e.x+cos(e.g)*D[i+1],e.z-sin(e.g)*D[i+1]])}
// Si se arranca pegada a algo no sale camino: primero, dos pasos hasta donde lo haya.
export function rodeo(M,q,f){
 let r=M.camino(q,[f]);if(r?.length||M.recto(q.x,q.z,f[0],f[1],.22))return r
 for(const d of [.45,.75,1.1,1.5])for(let k=0;k<8;k++){const g=k*PI/4+atan2(f[0]-q.x,f[1]-q.z),x=q.x+sin(g)*d,z=q.z+cos(g)*d,y=M.suelo(x,z);if(abs(y-M.suelo(q.x,q.z))>.3||M.choca({x,y,z},y+.1,.30))continue;r=M.camino({x,y,z},[f]);if(r?.length||M.recto(x,z,f[0],f[1],.22))return [[x,z],...(r?.length?r:[f])]}
 return null}
const VMAX=5.0,VMIN=3.5,MANO=2.5
export function crearCarrera(M,capa,S,{i,ventaja=.10,papel='para',castigo=0,salida=null,salto=null,previo=null,sale=null,con=null,victoria,derrota,al}){
 // `previo` es cómo se sale del rincón: canal abajo, soltándose de una barra, por encima del murete.
 const {K}=M,V=previo?.crear(),desde=V?{x:sale[0],y:M.suelo(...sale),z:sale[1]}:K.p,B=S.base.llegada?.(desde.x,desde.z,M)||S.base,b=M.vecino(i),MA=B.mano||-1
 // Los dos llegan a la vez, cada cual a su lado de la base.
 const lado=d=>[B.x+cos(B.g)*d,B.z-sin(B.g)*d],yo=lado(-.02),el=B.otro?[B.otro[0],B.otro[1]]:lado(B.junto??.46)
 const ruta=(p,f,antes,guia)=>{const q=antes?.length?{x:antes[antes.length-1][0],y:p.y,z:antes[antes.length-1][1]}:p,r=rodeo(M,q,f);
  // El sitio de la base está tan pegado a la pared que a veces no sale camino: se llega por delante, y no a través del muro.
  let L=r?.length?r:null;if(!L&&!pasa(M,q.x,q.z,f[0],f[1])){const a=[B.x-sin(B.g)*.75,B.z-cos(B.g)*.75],w=rodeo(M,q,a);if(w?.length)L=[...w,f];else if(pasa(M,q.x,q.z,a[0],a[1]))L=[a,f]
   // Y si tampoco, por donde vas tú, que por ahí se cabe seguro.
   else if(guia){const G=Array.from({length:Math.ceil(guia.largo/.5)},(_,i)=>guia.en(i*.5,{})).map(e=>[e.x,e.z]);let k=0;G.forEach((e,i)=>{if(hypot(e[0]-q.x,e[1]-q.z)<hypot(G[k][0]-q.x,G[k][1]-q.z)+.05)k=i});L=[...G.slice(k+1,-1),f]}}
  return senda(p,[...(antes||[]),...holgada(M,q,suaviza(M,q,L||[f]))])}
 const Y=ruta(desde,yo,V?null:salida)
 // Quien te ha visto sale a tu lado, un paso atrás: por medio del camino habría que atravesarle el cuerpo.
 if(papel!=='para'){
  let cerca=9;for(let q=0;q<min(5,Y.largo);q+=.25){const a=Y.en(q,{});cerca=min(cerca,hypot(a.x-b.p.x,a.z-b.p.z)-q*.12)}
  if(cerca<.85){const D0=(B.junto??.46)<0?1:-1;busca:for(const atras of [.45,.9,0,1.5])for(const l of [D0,-D0])for(const a of [.85,.62]){const q=Y.en(0,{}),x=q.x-cos(q.g)*l*a-sin(q.g)*atras,z=q.z+sin(q.g)*l*a-cos(q.g)*atras,y=M.suelo(x,z);if(abs(y-M.suelo(q.x,q.z))>.3||M.choca({x,y,z},y+.1,.26))continue;const e=Y.en(min(Y.largo,1.6),{});if(!M.recto(x,z,e.x,e.z,.22))continue;b.p.set(x,y,z);b.yaw=q.g;break busca}}
 }
 const R=ruta(salto?{x:salto.a[0],y:b.p.y,z:salto.a[1]}:b.p,el,!salto&&!V&&salida?.length&&hypot(salida[0][0]-b.p.x,salida[0][1]-b.p.z)<2.2?salida:null,Y)
 const de=[b.p.x,b.p.y,b.p.z],y0=desde.y,DS=(B.junto??.46)<0?1:-1,s={t:0,s:0,v:0,r:0,vr:0,fase:'corre',lunge:0,q:{},qr:{},corre:false,paso:0,gano:null,ya:0,late:0,sur:!!B.vuelve,pasado:!V}
 // Lo que tardaría quien juega haciéndolo bien marca el listón; quien corre al lado se acomoda a su paso y siempre se decide al final.
 const antes=V?previo.dura:0,tarda=(vel,k,fin)=>{let s=0,t=antes,v=V?vel*.8:0;while(Y.largo-s>fin&&t<20){v=hacia(v,vel,k,1/60);s+=v/60;t+=1/60}return t},mio=tarda(VMAX,5.5,.42)+.30,lento=tarda(VMIN,3.2,.03)
 // Por corto que sea el camino, quien persigue sale a tiempo de ganarte si te quedas al trote.
 const reaccion=salto?salto.dura:papel==='para'?.12:papel==='rinde'?1e9:max(.05,min(.55+.5*antes,lento-.50-R.largo/5.6))
 let margen=ventaja;if(papel!=='para'){const adv=R.largo/4.7+reaccion-mio;margen=min(.60*(lento-mio),(adv>0?.16+.30*min(2,adv):.16+.75*adv)-castigo);
  // Hasta desde el rincón más apurado, correr sin más basta: soltar a tiempo es ir sobrado.
  margen=max(margen,min(.15,.5*(lento-mio))-.6*castigo)}
 // Metros libres desde ella hacia la cámara: con holgura para que ni una reja ni una esquina tapen media pantalla.
 const libre=(c,hasta)=>{const p=K.p;let d=.5;for(;d<hasta;d+=.2)if(M.choca(PASO.set(p.x+sin(c)*(d+.2),0,p.z+cos(c)*(d+.2)),p.y+.95,.24))break;return min(hasta,d)}
 const ritmo=()=>{const falta=(Y.largo-s.s)/max(s.pasado?VMIN:VMAX,s.v)+(s.pasado?0:max(0,antes-s.t)),g=margen-(s.t+falta-mio);return lim((R.largo-s.r)/max(.10,falta+.30*Math.tanh(g/.30)),2.4,6.0)}
 const aprieta=()=>{if(s.fase==='corre')s.corre=true},afloja=()=>{if(s.corre&&s.fase==='corre'){s.corre=false;const queda=Y.largo-s.s;if(queda<MANO+.25&&queda>.35&&!s.lunge){s.lunge=.001;s.buena=queda<MANO;M.sonar('esc:boquea',{fuerza:.7,tono:1.25})}}}
 const polvo=(p,n)=>M.motas({x:p.x,y:M.suelo(p.x,p.z)+.03,z:p.z},{n,color:['#d9c4a0','#c7ad84','#efe2c8'],vel:.55,sube:.35,cae:.5,roza:2.4,dur:.6,tam:.045,crece:2.4,suave:1,alfa:.32})
 const llega=gano=>{
  if(s.gano!=null)return;s.gano=gano;s.fase='golpe';s.ya=0;s.corre=false;capa.esc.pista(null)
  if(gano){B.golpea(M,.98);capa.grita(victoria);M.sonar(papel==='para'?'esc:porti':'esc:pormi',{delay:.06,tono:1.06});M.sonar(papel==='para'?'palmasCorro':'esc:salva',{delay:papel==='para'?.5:1.35});if(!M.quieto){M.camaraLenta(.30,.34);M.golpe(.05)}}
  else{B.golpea(M,.7,b);M.sonar(papel==='para'?'esc:pormi':'esc:porti',{x:b.p.x,z:b.p.z,y:1,delay:.06,tono:b.eyes>1.2?.62:1.2});M.sonar('esc:pillado',{delay:papel==='para'?1.75:.7});capa.grita(derrota,true);if(!M.quieto)M.golpe(.03)}
  al.llega?.(gano,B)}
 return {s,Y,R,escena:capa.esc,cine:true,roza:12,despeja:.7,vecino:b,con:con||(q=>q===b),
  abrir(){capa.abrir({pulsa:aprieta,suelta:afloja,tecla:t=>{if(/^(Space|KeyE|Enter|KeyW|ArrowUp|Shift)/.test(t))aprieta()},levanta:afloja});if(capa.esc.raton.abajo||Object.keys(capa.esc.teclas).some(t=>/^(Space|KeyE|Enter|KeyW|ArrowUp|Shift)/.test(t)))aprieta();M.ojoNuevo=true
   M.mandar(i,{ruta:null,mira:null,conduce:(b,dt)=>{
    // Del rincón a la carrera, de un brinco por encima de lo que haya.
    if(salto&&s.t<salto.dura&&s.fase==='corre'){const u=lim(s.t/salto.dura),[ax,az]=salto.a;b.p.set(mez(de[0],ax,u),mez(de[1],M.suelo(ax,az),u)+salto.alto*4*u*(1-u),mez(de[2],az,u));b.yaw=atan2(ax-de[0],az-de[2]);b.pose.speed=0;M.pose(i,{agacha:-.1,inclina:.2*(1-u),mano:q=>({k:.9,x:q*.34,y:1.06,z:.05,rx:-2.6,rz:q*.6,forma:'abierta',fuera:1}),cara:{risa:1,ceja:.8}});if(!s.cruje){s.cruje=true;salto.suena?.()}return}
    if(salto&&!s.cae){s.cae=true;M.sonar('esc:pisa',{x:b.p.x,z:b.p.z,fuerza:1.6,tono:.8});polvo(b.p,9)}
    // Quien corre al lado: arranca, se inclina y, al final, también estira la mano.
    if(s.fase==='corre'&&s.t>reaccion){s.vr=hacia(s.vr,ritmo(),7,dt);s.r+=s.vr*dt}else if(s.fase==='golpe'&&s.gano&&s.r<R.largo-(B.frena||0)){s.vr=hacia(s.vr,2.4,5,dt);s.r=min(R.largo-(B.frena||0),s.r+s.vr*dt)}else s.vr=hacia(s.vr,0,10,dt)
    const q=R.en(min(R.largo,s.r),s.qr),dx=q.x-K.p.x,dz=q.z-K.p.z,d=hypot(dx,dz),x0=b.p.x,z0=b.p.z;
    // Por su carril, al lado, mientras quepan los dos: así se le ve la cara todo el camino.
    const ancho=.60*(1-sv((s.r-(R.largo-1.7))/1.2)),cx=-cos(q.g)*DS,cz=sin(q.g)*DS;let cabe=ancho>.05;for(let a=0;cabe&&a<1.3;a+=.32){const e=R.en(min(R.largo,s.r+a),s.qe||={}),X=e.x-cos(e.g)*DS*ancho,Z=e.z+sin(e.g)*DS*ancho;if(M.choca({x:X,y:0,z:Z},M.suelo(e.x,e.z)+.1,.25)||abs(M.suelo(X,Z)-M.suelo(e.x,e.z))>.25)cabe=false}s.carril=hacia(s.carril||0,cabe?ancho:0,cabe?4:11,dt)
    let X=q.x+cx*s.carril,Z=q.z+cz*s.carril;if(d<.52&&s.fase==='corre'){const u=(.52-d);X+=cos(q.g)*u*(s.codo||=dx*cos(q.g)-dz*sin(q.g)>=0?1:-1);Z-=sin(q.g)*u*s.codo}
    b.p.set(mez(x0,X,1-Math.exp(-18*dt)),M.suelo(X,Z),mez(z0,Z,1-Math.exp(-18*dt)));const v=hypot(b.p.x-x0,b.p.z-z0)/max(1e-3,dt)
    if(v>.25)b.yaw+=vuelta(q.g-b.yaw)*(1-Math.exp(-12*dt));else b.yaw+=vuelta((s.gano||s.ya>.5?!s.gano&&B.rivalP||atan2(K.p.x-b.p.x,K.p.z-b.p.z):B.otro?.[2]??B.g)-b.yaw)*(1-Math.exp(-6*dt))
    b.pose.speed=min(5.4,v);b.pose.walked=v*dt;const k=sv((s.r-(R.largo-1.7))/1.5)*(s.fase==='corre'||s.gano===false?1:1-sv(s.ya/.3)),susto=papel!=='para'&&s.t<reaccion?1:0
    M.pose(i,{inclina:.10*sv(v/4)+.12*k,mano:q=>q===MA&&k>.01?{k,x:MA*.20,y:B.y-.08,z:mez(.24,.40,k),rx:-1.45,forma:'abierta',fuera:.3}:null,cara:{pasma:.7*susto,contenta:.5*(1-susto),aprieta:s.fase==='corre'&&!susto?.45:0}})}})},
  // Salir a media carrera es dejarse ganar: se pasa a lo siguiente sin soltar la cámara.
  tecla:t=>capa.esc.tecla(t),salir(){const g=s.gano??=false,q=Y.en(Y.largo,{}),w=R.en(R.largo,{});K.p.set(q.x,M.suelo(q.x,q.z),q.z);b.p.set(w.x,M.suelo(w.x,w.z),w.z);K.rumbo=B.tras??B.g+PI*.72;K.soltar();al.fin(g,s)},
  avanzar(dt){
   const p=K.p;s.t+=dt
   if(!s.pasado){const e=V.avanza(dt,M);if(e!==true){viste(M,e);return V.accion}s.pasado=true;s.v=s.corre?VMAX*.8:VMIN*.8;p.set(desde.x,desde.y,desde.z);K.rumbo=Y.en(.3,{}).g;M.ojoNuevo=true;viste(M,null)}
   if(s.fase==='corre'){
    if(s.lunge){s.lunge+=dt;s.v=hacia(s.v,s.buena?VMAX+1.15:VMAX,14,dt);if(s.lunge>.75&&Y.largo-s.s>.6){s.lunge=0}}
    else s.v=hacia(s.v,s.corre?VMAX:VMIN,s.corre?5.5:3.2,dt)
    s.s=min(Y.largo,s.s+s.v*dt);const q=Y.en(s.s,s.q),g=Y.en(min(Y.largo+.4,s.s+.55),{});p.x=q.x;p.z=q.z;const h=M.suelo(q.x,q.z);p.y=y0-h>.06||h-y0>.06?mez(y0,h,sv(s.s/1.1)):h;K.anda(s.v,dt);K.rumbo+=vuelta((Y.largo-s.s<.6?B.g:atan2(g.x-q.x,g.z-q.z)||q.g)-K.rumbo)*(1-Math.exp(-13*dt))
    // Las pisadas y el corazón, que van a la carrera.
    if((s.paso+=s.v*dt)>.92){s.paso=0;if(!S.techado(S.zona(p.x,p.z)))polvo(p,3);M.sonar('esc:'+S.piso(p.x,p.z),{fuerza:.8,tono:1.1});if(!M.quieto)M.golpe(.006)}
    if((s.late-=dt)<0){s.late=.36;M.sonar('esc:latido',{fuerza:.55,tono:1.15})}
    if((s.eco=(s.eco??.1)-dt)<0&&s.vr>1){s.eco=.86/s.vr;if(!S.techado(S.zona(b.p.x,b.p.z)))polvo(b.p,3);M.sonar('esc:'+S.piso(b.p.x,b.p.z),{x:b.p.x,z:b.p.z,y:b.p.y,fuerza:.9,tono:.92})}
    if(s.t>.35)capa.esc.ensenaSi(Y.largo-s.s>MANO&&!s.corre&&!s.lunge?'manten':null,dt,.05)
    const queda=Y.largo-s.s;capa.apuro(queda<MANO&&s.corre?.55+.35*sin(K.t*22):0)
    if(queda<(s.buena?.42:.03))llega(true);else if(R.largo-s.r<.05)llega(false)}
   else{
    // Si se pierde, se llega igual: trotando y con la lengua fuera.
    // Con el corte de cámara se salta el trozo que le quede de más: entra corriendo en el plano.
    s.ya+=dt;if(!s.gano&&s.ya>.30&&!s.salta){s.salta=true;s.s=max(s.s,Y.largo-2.3)}const s0=s.s,q=Y.en(s.s=min(Y.largo,s.s+max(0,(s.v=hacia(s.v,s.gano?0:min(4.4,(Y.largo-s.s)*3.2),7,dt)))*dt),s.q);p.x=q.x;p.z=q.z;K.anda((s.s-s0)/max(1e-3,dt),dt);const mira=s.ya<.55?B.g:(s.gano?null:B.trasP)??B.tras??B.g+PI*.72;K.rumbo+=vuelta(mira-K.rumbo)*(1-Math.exp(-(s.ya<.55?16:6)*dt))
    const gira=B.remata?.(M,s,dt);if(gira)viste(M,gira)
    if(s.ya>(s.gano&&B.gira||.6)&&!s.fiesta){s.fiesta=true;capa.apuro(0);viste(M,null);if(s.gano){M.gesto('yo','viva',1.7);M.gesto(i,papel==='para'?'resopla':'jarras',1.8)}else{M.gesto(i,'viva',1.8);M.gesto('yo','risa',1.7)}}
    if(s.ya>2.15+(s.gano&&B.gira?.45:0)){K.soltar();al.fin(s.gano,s);return 'idle'}}
   const gira_=s.fase==='golpe'&&s.gano&&B.gira&&s.ya<B.gira,lanza=s.fase==='golpe'?(s.gano?1-sv((s.ya-.42)/.16):0):s.lunge?sv(s.lunge/.16):0,fz=sv(s.v/4.6)*(s.fase==='corre'?1:0)
   if(!s.fiesta&&!gira_)viste(M,{inclina:.13*fz+.16*lanza,nuca:-.06*fz-.10*lanza,giro:-MA*.24*lanza,cara:{aprieta:s.corre?.5:.1,contenta:.35+.4*lanza,ceja:-.35*(s.corre?1:0)+.6*lanza,pasma:.25*lanza},
    // El cuerpo se vence contra la pared: un pie delante, el otro de puntillas, y la palma entera.
    pies:s.fase==='golpe'&&lanza>.01?[{x:0,y:0,z:-.20*lanza,punta:.5*lanza},{x:.02*lanza,y:0,z:.10*lanza}]:null,mano:k=>k===MA&&lanza>.01?{k:lanza,x:MA*mez(.12,.25,lanza),y:B.y,z:mez(.20,.40,lanza),rx:-1.45,forma:'abierta',fuera:.4}:null})
   return 'idle'},
  // Por delante de los dos, a la altura de los ojos; y el golpe, de lado, con un corte limpio.
  encuadrar(q,dt){
   const alto=K.camera.aspect<1,p=K.p,queda=Y.largo-s.s
   if(!s.pasado){const c=(V.camara||previo.camara)(alto);M.camara(c.ojo,c.mira,{fov:c.fov,dt,k:9});return}
   // El corte a la base espera a que se la vea venir: por el lado de la valla no asoma hasta el final.
   const llega=()=>{const o=B.golpe(alto).ojo;return queda<1.3||M.seVe(o[0],o[2],o[1]-M.suelo(o[0],o[2]),.12)}
   if(s.fase==='golpe'||s.cerca||queda<(alto?3.1:2.7)&&llega()){if(!s.cerca){s.cerca=true;M.ojoNuevo=true}const c=B.golpe(alto,s.gano===false&&s.ya>.30),[ox,oy,oz]=c.ojo;if((c.n||0)!==(s.corte||0)){s.corte=c.n;s.alta=0;s.de_lado=true;M.ojoNuevo=true}
    // Si el otro viene por delante de la cámara, se mira por encima de su cabeza.
    const lx=p.x-ox,lz=p.z-oz,L=max(.1,hypot(lx,lz)),u=((b.p.x-ox)*lx+(b.p.z-oz)*lz)/L,w=abs((b.p.x-ox)*lz-(b.p.z-oz)*lx)/L;if(!s.de_lado&&u>-.5&&u<L-.55&&w<.8)s.alta=1;const h=s.alta?.95:0
    // Mientras llega, la mirada va a buscarla y vuelve con ella a la pared.
    let mx=c.mira[0],mz=c.mira[2];if(s.fase==='corre'&&!s.de_lado){const ab=atan2(mx-ox,mz-oz),R=hypot(mx-ox,mz-oz),v=lim(vuelta(atan2(p.x-ox,p.z-oz)-ab),-.62,.62)*sv((queda-.35)/1.7)*(alto?1:.3);mx=ox+sin(ab+v)*R;mz=oz+cos(ab+v)*R}
    M.camara([ox,oy+h,oz],[mx,c.mira[1]-.06*h,mz],{fov:c.fov+3*h-(s.gano&&!M.quieto?6*sv(s.ya/.4):0),dt,k:7});return}
   // Siempre de cara y a la vista: se prueba en abanico por delante de ella y se va hacia donde haya más sitio. Si no lo hay (un seto, un murete), por encima.
   const D0=alto?3.3:2.75,y=M.suelo(p.x,p.z);s.tasa=(s.tasa||0)-dt
   if(s.tasa<=0){s.tasa=.07;const g=K.rumbo;let mejor=-9,a0=g;const vale=(c,hasta,extra)=>{const d=libre(c,hasta),qx=b.p.x-p.x,qz=b.p.z-p.z,qu=qx*sin(c)+qz*cos(c),n=d-(qu>.3&&qu<d+.9&&abs(qx*cos(c)-qz*sin(c))<.62?1.7:0)+(d>=hasta-.1?extra:0)-.55*abs(vuelta(c-(s.CA??a0)))-.25*abs(vuelta(c-a0))-.25*abs(vuelta(c-g));if(n>mejor){mejor=n;s.QA=c;s.QD=d}}
    // Lo primero, el propio camino que va a pisar: por ahí nunca hay paredes.
    for(const q of [1,.75,.5]){const e=Y.en(s.s+D0*q,s.qc||={}),c=atan2(e.x-p.x,e.z-p.z);if(q===1)a0=c;vale(c,hypot(e.x-p.x,e.z-p.z),.5)}for(const c of [g,a0+.5,a0-.5,g+.5,g-.5,g+.95,g-.95])vale(c,D0,0);s.sube=s.QD<1.5&&!S.techado(S.zona(p.x,p.z))?1:0;s.QD=max(s.sube?2.0:1.0,s.QD)}
   s.A=hacia(s.A||0,s.sube,s.sube?8:3,dt);s.CA=s.CA==null?s.QA:s.CA+vuelta(s.QA-s.CA)*(1-exp(-6.5*dt));s.D=s.D==null?s.QD:hacia(s.D,s.QD,s.QD<s.D?12:3,dt)
   // Si al doblar una esquina algo se mete por medio, se acerca; y si ni así, corta al sitio bueno.
   const hay=libre(s.CA,s.D),salta=abs(vuelta(s.QA-s.CA))>.8;if(hay<s.D-.15||salta){if(hay>1.5&&!salta)s.D=hay;else if(s.t-(s.salto??-9)>.45&&(salta||s.QD>hay+.4)){s.salto=s.t;s.CA=s.QA;s.D=s.QD;M.ojoNuevo=true}}
   const D=s.D,dr=hypot(b.p.x-p.x,b.p.z-p.z),w=(dr<5?(alto?.16:.42)*(1-dr/5):0)*sv((D-1.2)/1.2),bota=M.quieto?0:.020*sin(s.s*6.8),a={x:p.x+sin(s.CA)*D,z:p.z+cos(s.CA)*D}
   if(!s.toma||s.t-(s.salto??-9)>.45&&!M.ojoNuevo&&!M.seVe(a.x,a.z,1,.06,{x:M.ojo.x,y:M.ojo.y-1.12,z:M.ojo.z})){s.toma=true;s.salto=s.t;M.ojoNuevo=true}const lx=mez(p.x,b.p.x,w),lz=mez(p.z,b.p.z,w);M.camara([a.x,y+(alto?1.18:1.02)+.95*s.A+bota,a.z],[lx,y+.80+bota*.5,lz],{fov:(alto?66:58)+3*sv(s.v/5),dt,k:15})},
  cerrar(){capa.cerrar();capa.apuro(0);viste(M,null);K.lente();if(b.orden?.conduce)Object.assign(b.orden,{conduce:null,ruta:null,fijo:false,mira:undefined,rumbo:undefined});M.pose(i,null);if(s.gano==null){const q=Y.en(s.s,{});K.p.set(q.x,M.suelo(q.x,q.z),q.z);K.guinada=M.despejado(q.x,q.z,K.rumbo,2.5);al.deja?.()}}
 }
}
