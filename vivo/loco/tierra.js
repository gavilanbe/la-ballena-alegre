// El alcorque vivo: lo que hay dibujado, quien contesta al tres en raya cuando no miras y quien se arrima a adivinar.
import * as T from 'three'
import {TIERRA,tierra,GUA} from '../../alcorque.js'
import {crearSurcos,leeTrazos,escribeTrazos,HONDO} from './surcos.js'
import {crearBroza} from './broza.js'
import {crearPalito} from './palito.js'
import {queParece} from './adivina.js'
import {leerAlcorque} from './memoria.js'
const {sin,cos,atan2,hypot,min,max,abs,exp,floor,PI,random}=Math
const CX=222.890,CZ=372.800,C=.120,PEQUES=[0,4,22,13,7,9]
const TRES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],gana=(t,q)=>TRES.find(l=>l.every(i=>t[i]===q)),pon=(t,i,q)=>t.slice(0,i)+q+t.slice(i+1),cuenta=(t,q)=>t.split(q).length-1
const casilla=i=>[CX+(i%3-1)*C,CZ+(floor(i/3)-1)*C]
export function crearTierra(K,M){
 const A=K.scene.userData.alcorque;if(!A)return {tick(){},limpiar(){},cargar(){}}
 const S=crearSurcos(K,A),B=crearBroza(K,M,A,S),mem={}
 const lee=()=>{for(const k in mem)delete mem[k];Object.assign(mem,{s:null,t:null,h:-1,g:0,n:0,k:0,r:0,c:null},leerAlcorque(K.partida.alcorque))}
 const guarda=()=>{mem.s=escribeTrazos(S.trazos);if(B.c.suelta)mem.c=[S.enX(B.c.x),S.enZ(B.c.z)];mem.k=B.c.suelta?1:0;const o={};for(const k in mem)if(mem[k]!=null&&mem[k]!==-1)o[k]=mem[k];K.partida.alcorque=o;K.save()}
 // ── El tres en raya de no se sabe quién ──
 // Las rayas tiemblan un poco: están hechas con una uña.
 const linea=(ax,az,bx,bz,n=5,q=.0022)=>Array.from({length:n},(_,i)=>{const u=i/(n-1),a=ax*31+az*17+i*2.3;return [ax+(bx-ax)*u+q*sin(a),az+(bz-az)*u+q*cos(a*1.3)]})
 const reja=()=>{const e=1.52*C;for(const s of [-.5,.5]){S.traza(linea(CX+s*C,CZ-e,CX+s*C+.004*s,CZ+e));S.traza(linea(CX-e,CZ+s*C,CX+e,CZ+s*C-.005*s))}}
 const equis=i=>{const [x,z]=casilla(i),e=.031;S.traza(linea(x-e,z-e,x+e*.9,z+e,4,.0016));S.traza(linea(x+e,z-e*.95,x-e,z+e*.9,4,.0016))}
 const raya=l=>{const [a,b]=[casilla(l[0]),casilla(l[2])],dx=b[0]-a[0],dz=b[1]-a[1],q=.17;S.traza(linea(a[0]-dx*q,a[1]-dz*q,b[0]+dx*q,b[1]+dz*q,6,.0018))}
 // Una huella de gato: la almohadilla y cuatro dedos.
 const pata=(x,z,a,e=1)=>{const u=sin(a),w=cos(a),en=(p,q)=>[x+w*p+u*q,z-u*p+w*q];S.hunde(...en(0,0),.0098*e,.0072);S.hunde(...en(-.0055*e,-.0045*e),.0062*e,.0066);S.hunde(...en(.0055*e,-.0045*e),.0062*e,.0066);for(const [p,q] of [[-.0145,.0105],[-.0056,.0178],[.0056,.0178],[.0145,.0105]])S.hunde(...en(p*e,q*e),.0044*e,.0068)}
 const POR=i=>{const z=casilla(i)[1];return [[[222.99,372.28],[223.10,372.46],[223.135,z]],[[223.150,z+.01],[223.23,372.60],[223.31,372.42]]]}
 function huellas(i){if(!(i>=0))return;let n=0;for(const R of POR(i)){const c=new T.CatmullRomCurve3(R.map(([x,z])=>new T.Vector3(x,0,z))),l=c.getLength(),m=floor(l/.066);for(let k=0;k<=m;k++){const u=k/m,p=c.getPointAt(u),q=c.getTangentAt(u),a=atan2(q.x,q.z),s=n++%2?.0135:-.0135;pata(p.x+cos(a)*s,p.z-sin(a)*s,a)}}const [x,z]=casilla(i);pata(x+.042,z+.040,PI+.5,.72)}
 const viva=()=>{if(!mem.t||!S.listo)return !!mem.t;let n=0,k=0;for(const s of [-.5,.5])for(let u=-1.35;u<=1.36;u+=.30){n+=2;if(S.en(CX+s*C,CZ+u*C)<-HONDO*.28)k++;if(S.en(CX+u*C,CZ+s*C)<-HONDO*.28)k++}return k>n*.5}
 const limpio=()=>{for(let x=-1.6;x<=1.6;x+=.2)for(let z=-1.6;z<=1.6;z+=.2)if(S.en(CX+x*C,CZ+z*C)<-HONDO*.4)return false;return true}
 // Quien juega contra ti juega bien, pero no siempre: se distrae.
 function piensa(t){const L=[...t].map((c,i)=>c==='.'?i:-1).filter(i=>i>=0),con=q=>L.find(i=>gana(pon(t,i,q),q));return con('X')??(random()<.66?con('O'):undefined)??(t[4]==='.'&&random()<.4?4:M.elige(L))}
 let novedad=null,lejos=0,movi=0
 const barreReja=()=>{for(let k=0;k<3;k++)for(let x=-1.9;x<=1.9;x+=.25)for(let z=-1.9;z<=1.9;z+=.25)S.alisa(CX+x*C,CZ+z*C,1,.2*k,.9,1.1);S.poda()}
 function estrena(i){reja();equis(i);mem.t=pon('.........',i,'X')}
 // Lo que pasa cuando no miras.
 function contesta(){
  if(!viva()){mem.t=null;if(!limpio())return false;estrena(M.elige([0,2,4,6,8]));mem.h=-1;novedad='nueva';return true}
  const t=mem.t,fin=gana(t,'X')||gana(t,'O')||!t.includes('.');if(fin){const he=!!gana(t,'O');barreReja();estrena(M.elige([0,2,4,6,8]));mem.h=mem.t.indexOf('X');huellas(mem.h);if(he){mem.r=1;B.regala(223.235,372.93)}novedad=he?'premio':'revancha';return true}
  if(cuenta(t,'X')>cuenta(t,'O'))return false
  const i=piensa(t);equis(i);mem.t=pon(t,i,'X');mem.h=i;huellas(i);const g=gana(mem.t,'X');if(g)raya(g);novedad=g?'pierdes':'equis';return true}
 function rival(dt,d){
  if(!S.listo||pal.abierto)return;movi+=dt;const ve=d<15&&M.enPantalla(CX,CZ);lejos=ve?0:lejos+dt
  if(movi>6&&(d>17||lejos>6&&d>3.2)&&mem.n&&!hecho){hecho=true;if(contesta())guarda()}
  if(novedad&&d<2.7&&ve&&!K.activo){const q=novedad;novedad=null;mem.v=(mem.v||0)+1;M.dice('yo',{equis:mem.v<2?'¿Quién ha puesto esa equis?':M.elige(['¡Me ha contestado!','Otra equis. Y pisadas.','…Esto lo ha hecho alguien con uñas.']),pierdes:'¡Tres en raya! ¿¡Y quién me ha ganado!?',nueva:'¡Hala! Otra partida. ¿Quién la ha empezado?',revancha:'Quiere la revancha. ¿Pero quién?',premio:'¿Una raspa? ¿Es… el premio?'}[q],{dur:2.4});if(mem.v>1&&random()<.6)M.luego(2.2,()=>M.sonar('miau',{x:222.6,z:368.7,y:.3,fuerza:.55}))}}
 let hecho=false
 // Tu marca vale como quieras hacerla: un redondel, un punto o una estrella. Cuenta dónde cae.
 function juegas(t){
  if(!mem.t||gana(mem.t,'X')||gana(mem.t,'O')||cuenta(mem.t,'X')<=cuenta(mem.t,'O'))return;let x0=1,x1=0,z0=1,z1=0;for(let i=0;i<t.length;i+=2){x0=min(x0,t[i]);x1=max(x1,t[i]);z0=min(z0,t[i+1]);z1=max(z1,t[i+1])}
  const L=TIERRA.l,x=TIERRA.x+(x0+x1)/2*L,z=TIERRA.z+(z0+z1)/2*L,a=floor((x-CX)/C+1.5),b=floor((z-CZ)/C+1.5);if(a<0||a>2||b<0||b>2||max(x1-x0,z1-z0)*L>C*1.5||!viva())return
  const i=b*3+a;if(mem.t[i]!=='.')return;mem.t=pon(mem.t,i,'O');movi=0;hecho=false
  if(gana(mem.t,'O')){mem.g++;M.sonar('gua',{x,z,y:.1});M.luego(.25,()=>pal.abierto&&M.dice('yo','¡TRES EN RAYA!',{dur:2.2,clase:'grande'}));M.luego(.5,()=>pal.abierto&&M.golpe(.01))}
  else{M.sonar('palitoCoge',{x,z,y:.1,tono:1.3,fuerza:.8});if(cuenta(mem.t,'O')===1)M.luego(.5,()=>pal.abierto&&M.dice('yo',mem.t.includes('.')?M.elige(['Te toca, quien seas.','Hala. Ahora tú.']):'Empate.',{dur:1.8}))}}
 // ── Quien se arrima a adivinar ──
 // Viene solo cuando se deja el palito quieto. La cámara baja a verles la cara a los dos; con un toque se sigue pintando.
 let amigo=null
 const suelta=()=>{if(!amigo)return;const {i,b,dev}=amigo;amigo=null;pal.s.mira=null;M.pose(i,null);if(b.orden)b.orden.mira=null;dev()}
 function viene(){
  const L=PEQUES.filter(i=>M.prestable(i)).map(i=>({i,b:K.gente[i]})).sort((a,b)=>M.dist(a.b.p)-M.dist(b.b.p));if(!L.length)return false
  const {i,b}=L[0],dev=M.prestar(i),l=pal.P.x>223.62?-1:1,D=l<0?[222.40,373.00]:[224.80,373.06];if(!dev)return false;amigo={i,b,dev,t:0,f:0,l,D,c:{ceja:0,pasma:0,risa:0,contenta:0},g:0,ve:0,corta:false}
  M.plantar(i,D[0]+l*1.9,D[1]+.75,{rumbo:atan2(-l*1.9,-.75),mira:null,manosLibres:true});M.ir(i,...D,{v:2.1,al(){if(amigo?.i===i&&!amigo.f){amigo.f=1;amigo.t=0}},mira:{x:pal.P.x,z:pal.P.z}});return true}
 function mirando(dt,s){
  const a=amigo;a.t+=dt;if(s.abajo||s.porTecla)a.corta=true
  if(a.f===0&&a.t>4){a.f=1;a.t=0}
  if(a.f){a.g=M.hacia(a.g,a.f<9?1:0,7,dt);const c=a.c,h=a.f===4&&!a.corta?abs(sin(a.t*9))*max(0,1-a.t/.9):0;c.ceja=.5;c.pasma=M.hacia(c.pasma,a.f===1?.5:0,6,dt);c.risa=M.hacia(c.risa,a.f===4?.9:0,6,dt);c.contenta=.4
   M.pose(a.i,{agacha:.58*a.g*(1-.5*h),inclina:.40*a.g*(1-.7*h),nuca:.06*a.g-.2*h,tuerce:.16*a.g*sin(a.t*.9),firme:.8,cara:c,mano:q=>a.f===4&&!a.corta?{k:a.g,x:q*.20,y:.52+.42*h,z:.18,rx:-1.6,forma:'abierta',fuera:1}:a.f===2&&q*a.l>0?{k:a.g,x:q*.05,y:.36,z:.34,rx:-1.1,forma:'indice',fuera:.8}:{k:a.g,x:q*.13,y:.33,z:.20,rx:-.4,forma:'abierta',fuera:.9}})}
  const oye=a.f>0&&a.f<9&&!a.corta;a.ve=a.f>0||hypot(a.b.p.x-a.D[0],a.b.p.z-a.D[1])<.9?1:0;s.mira=oye&&a.f!==1?[a.b.p.x,.62,a.b.p.z]:null
  const di=(t,o)=>M.dice(a.b,t,{dur:1.7,...o}),yo=(t,o)=>M.dice('yo',t,{dur:1.5,...o})
  if(a.corta){if(a.f&&a.f<9){a.f=9;a.t=0;di('¡Pues es una ballena!')}else if(!a.f||a.t>1.6)suelta();return}
  if(a.f===1&&a.t>.85){a.f=2;a.t=0;di(queParece(S.trazos.slice(-s.nuevos||undefined)))}
  else if(a.f===2&&a.t>1.8){a.f=3;a.t=0;yo(M.elige(['¡Que no!','Frío, frío.','¿¡Pero tú lo has mirado!?','…No.']))}
  else if(a.f===3&&a.t>1.65){a.f=4;a.t=0;di(M.elige(['¡Ya sé! ¡Una ballena!','¡Ah! ¡La ballena!','Entonces… ¡una ballena!']));M.sonar('brinco',{x:a.b.p.x,z:a.b.p.z,y:.1,fuerza:.5})}
  else if(a.f===4&&a.t>2.0){a.f=5;a.t=0;s.risa=1;yo(M.elige(['…Pues sí. Una ballena.','Eso. Una ballena.','…Venga, vale.']))}
  else if(a.f===5&&a.t>2.0){a.f=9;a.t=0}
  else if(a.f===9&&a.t>.5)suelta()}
 // Desde el lado contrario, para verles la cara a los dos y lo dibujado en medio.
 const dedos=v=>amigo&&amigo.ve&&!amigo.corta&&amigo.f<9?v?[[223.55-amigo.l*1.60,1.75,375.85],[223.55+amigo.l*.60,.60,372.75],61]:[[223.55-amigo.l*1.74,1.24,374.60],[223.55+amigo.l*.36,.65,372.62],46]:null
 const pal=crearPalito(K,M,A,S,B,{
  con:b=>amigo?.b===b,
  vista:v=>dedos(v),corta(){if(amigo)amigo.corta=true},
  mesa:()=>mem.t&&!gana(mem.t,'X')&&!gana(mem.t,'O')&&cuenta(mem.t,'X')>cuenta(mem.t,'O')&&viva()?CX:0,
  abre(){mem.n++;hecho=true;lejos=0},
  trazo(t){pal.s.nuevos=(pal.s.nuevos||0)+1;juegas(t);guarda()},
  poda(todo){if(todo){mem.t=null;mem.h=-1;pal.s.nuevos=0;if(mem.r){mem.r=0;B.regala(null)}}else{if(mem.t&&!viva())mem.t=null;pal.s.nuevos=min(pal.s.nuevos||0,S.trazos.length)}guarda()},
  pinta(dt,s,P){if(amigo)mirando(dt,s);else if(!s.vino&&s.util==='palo'&&s.modo==='dibuja'&&!s.abajo&&s.tt>9&&(s.nuevos>=3||s.metros>1.6)&&s.nuevos>0&&P.v<.1){s.vino=viene()?1:0;if(!s.vino)s.tt=1}
   // La canica, en el gua.
   const c=B.c;if(c.suelta&&c.duerme&&hypot(c.x-GUA.x,c.z-GUA.z)<.017){if(!s.gua){s.gua=true;M.sonar('gua',{x:c.x,z:c.z,y:.1});M.dice('yo','¡GUA!',{dur:1.8,clase:'grande'})}}else if(!c.duerme)s.gua=false},
  frase:s=>s.nuevos?M.elige(['Que no lo pise nadie, ¿eh?','Firmado y todo.','Me ha quedado clavado.','Esto, a un museo.']):M.elige(['Como nueva.','Lista para otro.']),
  cierra(s){suelta();s.vino=s.nuevos=0;movi=0;hecho=false;guarda()}})
 B.avisa(q=>{if(q==='canica'&&pal.abierto)M.luego(.25,()=>pal.abierto&&M.dice('yo','¡Una canica!',{dur:1.6}))
  else if(q==='hormigas'&&pal.abierto&&!pal.s.perdon){pal.s.perdon=true;M.dice('yo',M.elige(['Perdón, perdón…','¡Uy! Pasad, pasad.','¡Eh, por la derecha!']),{dur:1.5})}})
 const sitio=M.sitio({x:223.74,z:373.42,r:1.24,prio:-.6,altura:.80,texto:'Dibujar en la tierra',icono:'palo',permite:p=>!pal.abierto&&!K.enBici&&p.z>372.6&&S.listo,usa:()=>pal.entrar()})
 let sol=null
 // Lo que hay al empezar: lo guardado o, la primera vez, una partida a medias.
 function siembra(){S.carga(mem.s!=null?leeTrazos(mem.s):[]);B.carga(mem);B.regala(...(mem.r?[223.235,372.93]:[null]));if(mem.s==null&&!mem.t)estrena(2);if(mem.h>=0)huellas(mem.h);{const c=B.c;pal.s.gua=!!c.suelta&&hypot(c.x-GUA.x,c.z-GUA.z)<.017}novedad=null;hecho=false;movi=99}
 lee();let sembrado=false
 return {A,S,B,pal,mem,sitio,rival:()=>contesta()&&guarda(),
  tick(dt){
   const c=K.camera.position,d=hypot(c.x-223.6,c.z-372.6,c.y-.1);if(d>60&&!pal.abierto){if(d<200)rival(dt,d);B.g.visible=false;return}
   if(!S.listo){if(!sembrado){sembrado=true}if(d<34&&S.prepara(48))siembra();A.suelo.geometry.setDrawRange(0,A.suelo.geometry.userData.fina);return}
   sol||=K.scene.children.find(o=>o.isDirectionalLight&&o.castShadow);if(sol)A.u.uSol.value.copy(sol.position).sub(sol.target.position).normalize()
   const q=A.suelo.geometry,fina=d<16;q.setDrawRange(fina?0:q.userData.fina,fina?q.userData.fina:q.userData.basta)
   rival(dt,hypot(K.p.x-CX,K.p.z-CZ));B.tick(dt,d<13||pal.abierto);pal.quieta(dt);S.sube()},
  limpiar(){if(pal.abierto)K.soltar();suelta();B.limpia()},
  cargar(){this.limpiar();lee();if(S.listo)siembra()}}
}
