// La piscina en agosto. Las tumbonas y las toallas son las que ya están puestas (recinto.js y solana.js);
// `u` y `r`, en la grande, son los metros a lo largo (lo hondo hacia +u) y a lo ancho desde su centro.
import {hamacasAgua} from '../../recinto.js'
import {toallasAgua} from '../../solana.js'
import {aGrande} from '../../agua-piscina.js'
const {PI,sin,cos}=Math,GIRO=.062,BORDE=.241
export default {
 id:'piscina',lugar:'playa',hora:'dia',
 sitios(M,azar){
  const L=[],TARDE=['dia','tarde'],pon=o=>L.push({pasa:true,...o})
  // ── En las tumbonas ── [cuál, quién, qué hace, con quién va]
  const T=(i,quien,que,o)=>{const [x,z,a]=hamacasAgua[i];pon({x,z,y:.155,a:-a,quien,oficio:'tumbona',que,tumbona:i,...o})}
  const charla=(n,i,p,j,q,o)=>{T(i,p,'charla',{grupo:'tumbonas'+n,jefe:true,mano:-1,...o});T(j,q,'charla',{grupo:'tumbonas'+n,mano:1,pelado:true,...o})}
  charla(0,3,'helga',4,'dieter',{hora:TARDE});charla(1,8,'mari',7,'nadia');charla(2,27,'opa',28,'oma',{hora:TARDE})
  T(0,'kees','sol');T(1,'anke','lee');T(5,'rosa','lee',{hora:TARDE});T(6,'john','duerme');T(10,'john','sol',{sem:2});T(12,'manolo','duerme');T(13,'pepi','lee')
  T(15,'irene','sol');T(16,'marc','duerme');T(18,'sonia','lee');T(19,'toni','sol',{sem:2});T(20,'anke','sol',{sem:3});T(21,'dieter','lee',{sem:2});T(23,'helga','duerme',{sem:3});T(25,'mari','sol',{sem:1})
  // ── En las toallas de la hierba ──
  toallasAgua.forEach(([x,z,a],n)=>{const u=azar(n,71);if(u<.62)L.push({x,z,y:.135,a:-a,edad:['joven','mayor'],oficio:u<.24?'sol':u<.46?'lee':'siesta',sem:azar(n,72)*4|0})})
  // ── En el bordillo, con los pies en el agua ── `l`: 1 al sur, -1 al norte.
  const B=(u,l,quien,o)=>{const [x,z]=aGrande(u,l*6.17);pon({x,z,y:BORDE,a:GIRO+(l>0?PI:0),quien,oficio:'bordillo',...o})}
  B(4.2,1,'irene',{grupo:'bordillo0',jefe:true,mano:1,hora:TARDE});B(5.0,1,'sonia',{grupo:'bordillo0',mano:-1,hora:TARDE})
  B(10.2,-1,'mila',{sem:1});B(9.5,-1,'teo',{sem:1})
  const redonda=(a,quien,o)=>{pon({x:296+7.10*cos(a),z:421.6+7.10*sin(a),y:BORDE,a:Math.atan2(-cos(a),-sin(a)),quien,oficio:'bordillo',...o})}
  redonda(-1.47,'nadia',{sem:2,grupo:'bordillo1',jefe:true,mano:1});redonda(-1.36,'toni',{sem:1,grupo:'bordillo1',mano:-1})
  // ── En bomba, por lo hondo ── El pasillo entra por la cabecera de la grande; esperan a un lado y salen más allá.
  const [ex,ez]=aGrande(12.5,3.3),g=GIRO-PI/2,[sx,sz]=aGrande(12.5,1.1),vuelve=[aGrande(16.6,1.0),aGrande(17.0,4.6)]
  ;[['nico','bomba'],['bruno','estrella'],['sami','corre']].forEach(([quien,estilo],k)=>{const [x,z]=aGrande(13.4+.92*k,4.75+.18*(k%2));pon({x,z,a:g,quien,estilo,k,n_:3,oficio:'bomba',grupo:'bomba',jefe:!k,lado:-1,lanza:{x:ex,z:ez,g},sale:{x:sx,z:sz,g},vuelve})})
  // ── Por el tobogán ── Salen por el lado de levante y dan la vuelta por fuera hasta la escalera.
  const A=-.07,S={x:296+7.16*cos(A),z:421.6+7.16*sin(A),g:Math.atan2(-cos(A),-sin(A))}
  ;[['carla','brazos'],['lotte','agarra'],['nico','brazos']].forEach(([quien,estilo],k)=>pon({x:299.0+.5*k,z:438.6-1.1*k,a:-PI/2,quien,estilo,k,sem:k===2?2:0,oficio:'tobogan',grupo:'tobogan',jefe:!k,sale:S,vuelve:[[304.5,422.6],[304.3,428.4],[302.3,433.6],[299.7,438.4]]}))
  // ── La clase de natación, en la pequeña ──
  const vaso=[242,420.5,1.75,1.70],clase={grupo:'natacion',vaso};pon({x:243.7,z:420.5,quien:'toni',oficio:'ensena',jefe:true,...clase});pon({x:243.4,z:419.7,y:-.02,quien:'mila',oficio:'aprende',...clase})
  // ── El puesto de socorrismo ── [x, z, hacia dónde mira]: el del torpedo y una vueltecita.
  pon({x:280.4,z:418.0,a:-1.9,quien:'gael',sem:0,viste:'socorro',oficio:'socorrista',ronda:[[280.4,418.0,-1.9],[278.7,414.4,-1.3],[286.6,414.6,.9]]})
  // ── La gimnasia de las doce ── En lo que menos cubre, con quien la da en el bordillo de tierra.
  const [mx,mz]=aGrande(-8.6,-7.15),clase2={grupo:'aquagym'};pon({x:mx,z:mz,a:GIRO,quien:'awa',sem:0,viste:'gimnasia',oficio:'monitora',jefe:true,...clase2})
  ;[[-10.3,-4.2,'oma',1,{fase:.10}],[-8.7,-4.35,'rosa',2,{gana:1.25}],[-7.1,-4.2,'avia',0,{fase:.38,gana:.85}],[-9.5,-2.6,'pepi',1,{fase:.05,gana:1.1}],[-7.9,-2.6,'dieter',3,{reves:-1,fase:.16}]].forEach(([u,r,quien,sem,o])=>{const [x,z]=aGrande(u,r);pon({x,z,y:-.70,a:GIRO+PI,quien,sem,oficio:'aquagym',...clase2,...o})})
  // ── En las burbujas ── Queda sitio enfrente para quien juega.
  for(const [a,quien,k] of [[.12,'manolo',0],[5.60,'pepi',1]])pon({x:309+1.90*sin(a),z:440.34+1.90*cos(a),y:-.30,a:a+PI,quien,sem:2,oficio:'burbujas',grupo:'burbujas',jefe:!k,mano:k?-1:1,hora:TARDE})
  // ── En el agua ──
  const agua=(x,z,a,quien,oficio,o)=>pon({x,z,y:oficio==='largos'?-.32:.10,a,quien,oficio,...o}),en=(u,r)=>aGrande(u,r)
  agua(...en(.5,4.7),0,'marc','largos',{sem:1,rumbo:PI/2+GIRO,largo:20,hora:TARDE})
  agua(...en(-1.5,-3.6),2.2,'awa','flotando',{sem:1});agua(312.8,430.6,.4,'anke','flotando',{sem:2});agua(327,434.2,-1.1,'kees','flotando',{sem:1})
  agua(325.6,420.6,2.5,'avi','muerto')
  agua(313.6,434.8,.8,'teo','pato',{sem:3});agua(317.2,421.6,-.6,'mila','pato',{sem:2})
  return L}
}
