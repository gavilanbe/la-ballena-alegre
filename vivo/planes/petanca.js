// La petanca de Biel: primero se barre la calle con el rastro, luego se juega a cinco puntos.
// La partida entera está en vivo/petanca/.
import {monigote} from '../monigotes.js'
import {COLOR as C,cielo,suelo,pino,sol} from '../fondos.js'
import {TRASTOS as O} from '../dibujos.js'
import {calles,desdeCampo} from '../../pistas.js'
import {ARO} from '../petanca/partida.js'
import {mundo,RUMBO,hacerRastro,ALCANCE,TABLON} from '../petanca/pista.js'
const {sin,cos,min,max,abs,PI,hypot}=Math
const U=calles[1],BIEL=15,[X,Z]=mundo(U,.98,ARO+2.62),[AX,AZ]=mundo(U,0,ARO)
const bola=(d,x,y,r,c)=>d.ovalo(x,y,r,r,C.acero||'#b9c3cc',{ang:.6}).linea(`M${x-r} ${y}Q${x} ${y+r*.55} ${x+r} ${y}M${x-r*.86} ${y-r*.45}Q${x} ${y+r*.05} ${x+r*.86} ${y-r*.45}`,{g:2.2,c})
const rastro=(d,x,y,e=1)=>d.linea(`M${x-2*e} ${y+18*e}L${x+17*e} ${y-24*e}`,{g:4*e,c:'#a8743f'}).forma(`M${x-24*e} ${y+13*e}L${x+17*e} ${y+20*e}L${x+16*e} ${y+28*e}L${x-25*e} ${y+21*e}Z`,C.verde)
let j=null
const sucia=(M,e,r)=>!r.e.estado||r.e.estado===1&&e.n<1
// Con el rastro en las manos: a la altura del pecho y empujando con el cuerpo.
function empuja(M,dt,r){
 const {K}=M,s=j,p=K.p,g=K.rumbo,v=K.motion.speed,f=[sin(g),cos(g)],hx=p.x+f[0]*ALCANCE,hz=p.z+f[1]*ALCANCE,pinaza=K.pinaza;let litros=0
 if(s.hx!=null){const dx=hx-s.hx,dz=hz-s.hz,ad=dx*f[0]+dz*f[1];if(hypot(dx,dz)<.6&&ad>.002){const n=max(1,Math.ceil(ad/.05));for(let i=1;i<=n;i++)litros+=pinaza.arar(s.hx+dx*i/n,s.hz+dz*i/n,f[0]*ad/n,f[1]*ad/n,TABLON)}}
 s.hx=hx;s.hz=hz;const carga=min(1,pinaza.litros(p.x+f[0]*(ALCANCE+.16),p.z+f[1]*(ALCANCE+.16),.55)/60);s.carga=M.hacia(s.carga||0,carga,5,dt);M.paso(2.35-1.0*s.carga)
 const anda=min(1,v/1.2),b=sin(K.t*9)*anda;s.suena=(s.suena||0)-dt;if(litros>.12&&s.suena<0){s.suena=.13;M.sonar('rastro',{x:hx,z:hz,fuerza:min(1,.25+litros*.10+.4*s.carga),tono:1.1-.25*s.carga})}
 if(litros>.5&&Math.random()<.5)M.motas({x:hx+f[1]*(Math.random()-.5)*TABLON,y:M.suelo(hx,hz)+.12,z:hz-f[0]*(Math.random()-.5)*TABLON},{n:2,color:['#b98a4a','#8f6331','#d2ab6b'],vel:.6,sube:.9,cae:4,dur:.6,tam:.032,crece:1,ancho:.1,forma:'aguja'})
 const y=M.suelo(hx,hz)-p.y;s.o.position.set(p.x,p.y+.5*y,p.z);s.o.rotation.set(-y*.5+.006*b,g,0);if(!s.o.parent)K.scene.add(s.o);s.o.visible=true
 // Las manos, en el mango: una arriba y la otra más abajo.
 M.cuerpo({agacha:.05+.10*s.carga+.02*abs(b),inclina:.10+.24*s.carga*anda,fondo:.02*s.carga,giro:.05*b,nuca:-.06*s.carga,cara:s.carga>.5&&anda>.4?{aprieta:.5*s.carga,ceja:-.2}:null,mano:q=>q<0?{k:1,x:-.035,y:.675+.006*b,z:.195,rx:-.15,rz:.9,forma:'barra',fuera:.9,alza:-.35}:{k:1,x:.035,y:.545+.006*b,z:.345,rx:-.05,rz:-.9,forma:'barra',fuera:.9,alza:-.45}})
}
const guarda=M=>{if(!j)return;j.con=M.petanca.barriendo=false;M.quitar(j.o);j.o.visible=false;j.hx=null;M.cuerpo(null);M.paso(null)}
function apoyado(M){const [x,z]=mundo(U,1.50,ARO+2.72);j.o.visible=true;M.K.scene.add(j.o);j.o.position.set(x,M.suelo(x,z)+.02,z);j.o.rotation.set(0,RUMBO+.9,0)}
function juega(M,e,r,saluda){
 const p=e.datos.p||0;M.paso(null);r.ocupa=true;M.petanca.entrar({pista:1,rival:BIEL,meta:5,saluda,pulso:.40+.07*min(4,p),
  dice:gana=>gana?'Treinta veranos en esta pista… y llegas tú.':'¿La revancha?',
  alPunto(q){r.pon(1+q[0]);r.guarda()},
  alDejar(){r.ocupa=false;r.pon(1)},
  alAcabar(gana,q,o){r.ocupa=false;if(gana){r.pon(6);r.fin({oro:q[1]<=1,marca:q[1]})}else{e.datos.p=p+1;r.pon(1);r.guarda()}}})
}
export default {
 id:'petanca',titulo:'La partida de Biel',de:BIEL,donde:'La petanca',picto:'petanca',semilla:33,meta:6,manual:true,menos:true,repite:true,espera:true,siempre:true,
 puesto:{x:X,z:Z,rumbo:RUMBO-.5+PI},llama:'¡Eh! ¿Cómo andas de puntería?',frente:RUMBO+PI-.4,
 pide:[{t:'Con tanta pinaza no corre ni una bola.',g:'resopla'},{t:'Tú pasas el rastro y yo te enseño a jugar.',g:'ofrece'}],
 otra:['¿Otra, antes de cenar?'],
 recuerda:(M,e)=>e.n<1?'Empújala hasta el fondo, por el medio.':'La calle ya está. ¿Jugamos?',
 gesto:'viva',alegria:'reverencia',escribe:n=>n?'Biel se quedó en '+n:'Biel se fue a cero',dato:e=>e.marca?'Biel se quedó en '+e.marca:'Biel se fue a cero',
 icono:d=>{bola(d,22,41,17,C.rojo);bola(d,47,30,12,C.azul);d.ovalo(45,51,5.5,5.5,C.naranja)},
 paso:(d,i)=>i?bola(d,32,34,21,C.rojo):rastro(d,34,30),
 medidor:e=>e.n<1&&e.datos.b?e.datos.b:0,
 dibujo:d=>{cielo(d,C.cielo,.54);sol(d,286,32,12);pino(d,30,158,128);pino(d,292,156,112);suelo(d,C.arena,.54)
  d.forma('M22 146L300 140L303 150L20 157Z',C.madera,{ang:.05}).linea('M54 156L16 236M268 149L312 232',{g:3,c:'#a8743f'})
  monigote(d,15,{x:232,y:206,h:132,cara:'asombro',mi:[-30,-92],md:[30,-88]});monigote(d,'yo',{x:86,y:228,h:134,cara:'grito',md:[44,-84],mi:[-36,-34],pd:[20,-2],pi:[-14,0]})
  d.linea('M140 128Q166 92 190 128T214 176',{g:2.2}).linea('M126 140L117 134M130 152L119 151',{g:2});bola(d,148,122,13,C.rojo);bola(d,196,216,12,C.azul);bola(d,166,206,11,C.rojo);d.ovalo(182,196,5,5,C.naranja)},
 musica:{aire:'habanera',ritmo:116,acordes:'G C D G',timbre:'acordeon',melodia:'D5 1, B4 .5, G4 .5, A4 1, B4 1, C5 .5, E5 .5, G5 1, F#5 .5, E5 .5, D5 1, A4 .5, C5 .5, B4 1, G4 2'},
 preparar(M,e,r){j={o:hacerRastro(M),carga:0,mira:0};j.o.visible=false;const s=sucia(M,e,r);M.petanca.manto.tapa(s);if(s)apoyado(M)},
 restaurar(M){if(M.petanca.manto.tapada)M.petanca.manto.tapa(false);if(j)apoyado(M)},
 limpiar(M){if(!j)return;guarda(M);M.petanca.manto.tapa(true);apoyado(M)},
 empezar(M,e,r,vuelve){
  j.fin=false;if(r.otra){r.pon(1);M.luego(.3,()=>{if(r.activa)juega(M,e,r)});return}
  const man=M.petanca.manto;if(e.n<1){if(!man.tapada){man.tapa(true);apoyado(M)}e.datos.b=0;r.t0=man.queda()||1}else if(man.tapada)man.tapa(false)
  r.da=M.sitio({x:AX,z:AZ,r:3.4,prio:-3.1,texto:'Jugar con Biel',icono:'petanca',altura:.8,permite:()=>r.activa&&e.n>=1&&!j.fin&&M.dist(M.vecino(BIEL).p,{x:AX,z:AZ})<8,usa:()=>juega(M,e,r)})},
 tick(dt,M,e,r){
  const {K}=M,man=M.petanca.manto;if(M.petanca.abierto||e.n>=1){if(j.fin>0)acabaDeBarrer(dt,M,e,r);return}
  const [u,v]=desdeCampo(K.p.x,K.p.z),en=abs(u-U)<2.5&&v>-.6&&v<18.2&&!K.enBici&&!K.activo&&!M.hablaCon()
  if(en){M.absorto=true;if(!j.con){j.con=M.petanca.barriendo=true;j.hx=null;M.sonar('palote',{tono:.7,fuerza:.5})}empuja(M,dt,r)}else if(j.con){j.con=M.petanca.barriendo=false;guarda(M);apoyado(M)}
  man.lee();j.mira-=dt;if(j.con&&j.mira<0){j.mira=.3;const q=man.queda();e.datos.b=max(e.datos.b||0,M.lim(1-(q-.13)/max(.2,r.t0-.13),0,1));M.mide()
   if(e.datos.b>.5&&!r.anima){r.anima=true;M.dice(BIEL,'¡Así, así! ¡Hasta el fondo!');M.gesto(BIEL,'aplaude',1.6)}
   if(q<=.13){j.con=M.petanca.barriendo=false;j.fin=.001;guarda(M);apoyado(M);r.suma();M.sonar('musica-petanca',{dura:2.2});M.gesto('yo','puno',1.8);M.gesto(BIEL,'viva',2)}}},
 fondo(dt,M,e,r){if(e.estado!==2&&!r.activa)M.petanca.manto.lee()},
 objetivo(M,e,r){if(M.petanca.abierto)return null;if(e.n<1){const [x,z]=mundo(U,0,ARO-.5);return M.dist({x,z})>7?{x,z,nombre:'La petanca'}:null}return M.dist({x:AX,z:AZ})>4?{x:AX,z:AZ,nombre:'Biel'}:null},
 acabar(M,e,r,bien){r.ocupa=false;r.da?.quitar();r.da=null;guarda(M);if(!bien&&e.n<1)apoyado(M);if(M.petanca.abierto)M.K.soltar()}
}
// Lo poco que queda se lo lleva la brisa, y Biel viene a mirar el suelo.
function acabaDeBarrer(dt,M,e,r){
 const man=M.petanca.manto;j.fin+=dt;if(j.fin<.9){j.paso=(j.paso||0)-dt;if(j.paso<0){j.paso=.06;man.sopla(.72)}man.lee(true);if(Math.random()<.4){const [x,z]=mundo(U,(Math.random()-.5)*2.6,4+Math.random()*9);M.motas({x,y:.16,z},{n:2,color:['#b98a4a','#d2ab6b'],vel:1.2,sube:1,cae:2.4,dur:.8,tam:.032,crece:1,forma:'aguja',dir:[1,.4]})}return}
 j.fin=false;man.tapa(false);juega(M,e,r,[{t:'¡Como una mesa de billar!',g:'aplaude',yo:'puno'},{t:'A cinco, que a trece se hace de noche.',g:'manos'}])
}
