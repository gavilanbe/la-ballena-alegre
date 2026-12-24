// El súper por dentro, según la foto de la web de 2001: mostrador de madera clara
// con vitrina curva, nevera de tartas, arcón azul lleno de botellas y techo blanco
// con fluorescentes. El reparto de lo que no sale en la foto es interpretación.
// Coordenadas de la nave: x a la derecha y z hacia la puerta. Los muebles
// respetan las colisiones de mercado.js.
import * as T from 'three'
import {crearLamina,pinceles,Pieza,crearEnvases,LADO} from './envases.js'
import {salidaPatio} from './patio.js'
import {articulos,dinero} from './surtido.js'
import {crearExtra} from './extras.js'
import {crearRincon} from './rincon.js'
const {PI,sin,cos,min,max,abs,floor,hypot,atan2,round}=Math
const SUELO=.084,TECHO=3.17
const filas=[-5.62,-1.94,1.02,4.44]
const blanco='#fbfaf3',crema='#f4ecd8',haya='#dfb679',roble='#a86f3a',azul='#1d4a86',marino='#143258',acero='#c9d0d2',oscuro='#2b3338',verde='#17735f',rojo='#d8342a',amarillo='#fbcb1f'

const bultos=[[-.889,-3.491,3.55,.48],[-.889,-.732,3.55,.48],[-10.62,.341,.31,4.04],[-6.445,6.16,4.33,.36],[-5.389,-6.459,4.39,.46],[-6.827,-4.798,2.62,.40],[-3.62,-4.86,.37,.35],[-6.13,1.93,1.0,.48],[-.917,2.325,3.58,.54],[8.29,5.95,1.88,.30],[.472,6.12,2.2,.32],[7.936,-2.613,1.7,.42],[7.936,-.437,1.7,.42],[7.936,1.739,1.7,.42],[6.72,-4.795,.52,.2]]
const pies=`float alPie(vec2 p){float d=9.;vec2 q;${bultos.map(([x,z,w,h])=>`q=abs(p-vec2(${x.toFixed(3)},${z.toFixed(3)}))-vec2(${w.toFixed(3)},${h.toFixed(3)});d=min(d,length(max(q,0.)));`).join('')}return smoothstep(-.10,.62,d);}
`
// ——— Luz de fluorescente ———
// Los tubos no son luces de verdad: iluminan desde arriba y se reflejan en lo
// que brilla (suelo, vidrio, latas) cruzando el rayo reflejado con el techo.
function alumbrar(mat,scene,local,{vidrio=false}={}){
 mat.onBeforeCompile=s=>{
  if(!vidrio)scene.userData.filtroSol?.(s)
  s.uniforms.uTienda={value:local}
  s.vertexShader='attribute vec2 acabado;varying vec2 vAcabado;varying vec3 vNave;varying vec3 vDirNave;uniform mat4 uTienda;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  vec4 pn=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  pn=instanceMatrix*pn;
  #endif
  pn=modelMatrix*pn;vDirNave=mat3(uTienda)*(pn.xyz-cameraPosition);vNave=(uTienda*pn).xyz;vAcabado=acabado;`)
  s.fragmentShader=`${pies}varying vec2 vAcabado;varying vec3 vNave;varying vec3 vDirNave;uniform mat4 uTienda;
  float tubos(vec3 p,vec3 r,float rug){
   if(r.y<.04)return 0.;
   float t=(3.06-p.y)/r.y;vec2 q=p.xz+r.xz*t;float a=.05+rug*t,s=0.;
   float d=min(min(abs(q.y+5.62),abs(q.y+1.94)),min(abs(q.y-1.02),abs(q.y-4.44)));
   s=smoothstep(a+.05,a*.25,d)*(.05/(a*.7+.015));
   s*=smoothstep(10.9,10.4,abs(q.x))*(.35+.65*smoothstep(.02,.09,abs(fract(q.x/1.62)-.5)*1.62));
   return min(s,1.);
  }
`+s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 nn=normalize(mat3(uTienda)*inverseTransformDirection(normal,viewMatrix)),vv=normalize(vDirNave);
  float br=vAcabado.x,canto=pow(1.-min(1.,abs(dot(nn,vv))),4.);
  vec3 rr=reflect(vv,nn);
  // Dentro manda el fluorescente; junto a los cristales entra algo de día.
  float dentro=smoothstep(11.6,10.9,abs(vNave.x))*smoothstep(7.5,7.,abs(vNave.z));
  float cenital=.40+.34*max(0.,nn.y)+.13*abs(nn.z)+.05*abs(nn.x);
  float bajo=mix(.66,1.,smoothstep(.0,1.1,vNave.y));
  outgoingLight+=diffuseColor.rgb*vec3(1.02,1.,.93)*cenital*bajo*dentro*.62;
  // Penumbra al pie de los muebles y brillo largo del suelo fregado.
  float piso=step(.95,nn.y)*step(vNave.y,.10)*dentro;
  if(piso>.5)outgoingLight*=mix(.50,1.,alPie(vNave.xz));
  outgoingLight+=diffuseColor.rgb*vAcabado.y;
  outgoingLight+=vec3(1.,.99,.94)*mix(tubos(vNave,rr,mix(.11,.012,br))*br*(.38+.62*canto),tubos(vNave,rr,.055)*(.55+.45*canto)*1.5,piso)*dentro;
  outgoingLight+=vec3(.78,.86,.88)*canto*br*.22;
  ${vidrio?'diffuseColor.a=clamp(diffuseColor.a+.45*canto+.8*tubos(vNave,rr,.02),0.,.9);':''}
  #include <opaque_fragment>`)
 }
 mat.customProgramCacheKey=()=>'colmado'+vidrio
 return mat
}
export function crearColmado(tienda,scene){
 tienda.updateMatrixWorld(true)
 const local=tienda.matrixWorld.clone().invert()
 const lamina=crearLamina(),g=lamina.g,P=pinceles(g),{rect,punto,linea,forma,letra,D}=P
 const envases=crearEnvases(lamina,P)
 const material=alumbrar(new T.MeshLambertMaterial({map:lamina.mapa,vertexColors:true}),scene,local)
 const cristal=alumbrar(new T.MeshLambertMaterial({color:'#d9efee',transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}),scene,local,{vidrio:true})
 // Veta de la madera clara del mostrador y baldosa del suelo.
 let semilla=2001;const rnd=(a=0,b=1)=>a+(b-a)*((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
 const pinta=(id,w,h,f)=>lamina.zona(id,w,h,(a,b)=>{semilla=[...id].reduce((s,c)=>s*31+c.charCodeAt(0)|0,7);f(a,b)})
 const veta=pinta('veta',420,120,(w,h)=>{rect(0,0,w,h,'#f3d9ac');for(let i=0;i<46;i++){const y=rnd(0,h),k=rnd(2,9);g.globalAlpha=rnd(.10,.34);linea(i%3?'#d3a561':'#fff0cf',rnd(.8,2.6),...Array.from({length:9},(_,j)=>[j*w/8,y+k*sin(j*.9+i)]));}g.globalAlpha=1})
 const mimbre=pinta('mimbre',160,80,(w,h)=>{rect(0,0,w,h,'#a8733a');for(let j=0;j<8;j++)for(let i=-1;i<17;i++){punto(i*10+(j%2)*5+5,j*10+5,5.2,j%2?'#dcae69':'#cd9b55',3.7);punto(i*10+(j%2)*5+4,j*10+3.6,3,'#edc98a',1)}})
 const rotulo=(id,w,h,t,bg,fg,o={})=>pinta('r_'+id,w,h,()=>{rect(0,0,w,h,bg);if(o.marco)for(const [m,c] of [[0,o.marco],[7,bg]])rect(m,m,w-2*m,h-2*m,c);letra(t,w/2,h*(o.sub?.40:.53),h*(o.sub?.46:.62),fg,{ancho:w*.9,tipo:o.tipo,peso:o.peso});if(o.sub)letra(o.sub,w/2,h*.78,h*.21,o.fg2||fg,{ancho:w*.86,tipo:'Letra,Arial',peso:700})})
 const precios=new Map(),precio=(c,grande=false)=>{const k=c+(grande?'g':'');if(!precios.has(k))precios.set(k,pinta('p_'+k,grande?150:92,grande?84:46,(w,h)=>{rect(0,0,w,h,grande?'#ffe14a':'#fffdf4');if(grande)letra(dinero(c).replace(' €',''),w*.42,h*.52,h*.74,rojo,{ancho:w*.7,borde:'#fff'}),letra('€',w*.87,h*.40,h*.5,rojo);else{rect(0,0,w,8,'#e03a2c');letra(dinero(c),w/2,h*.60,h*.62,'#20242a',{ancho:w*.9})}}));return precios.get(k)}
 const f=new Pieza(lamina.liso),v=new Pieza(lamina.liso)
 // Instancias: tipo → lista de matrices y tonos.
 const listas=new Map(),formas=new Map()
 const A=new T.Matrix4(),Q=new T.Quaternion(),U=new T.Euler(),X=new T.Vector3(),Y=new T.Vector3()
 let marco=new T.Matrix4()
 const en=(x,y,z,a,fn)=>{const m=marco.clone();marco=marco.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x,y,z));f.en(x,y,z,a,()=>v.en(x,y,z,a,fn));marco=m}
 function pon(id,x,y,z,{ry=0,rx=0,rz=0,k=1,luz=1,lejos=false}={}){
  const n=id+(lejos?'~':'');if(!listas.has(n))listas.set(n,[])
  listas.get(n).push([marco.clone().multiply(A.compose(X.set(x,y,z),Q.setFromEuler(U.set(rx,ry,rz,'YXZ')),Y.setScalar(k))),luz])
 }
 const define=(id,fn,lejos)=>{const p=new Pieza(lamina.liso);fn(p);const cerca=p.fin();let l=cerca;if(lejos){lejos(p);l=p.fin()}formas.set(id,{cerca,lejos:l})}
 // Una hilera de un artículo entre x0 y x1 con el frente en z. Las latas se apilan.
 function hilera(id,x0,x1,y,z,{fondo=2,alto=.36,falta=.05,luz=1}={}){
  const q=envases[id],paso=q.w*1.045,n=max(1,floor((x1-x0+.004)/paso)),sobra=(x1-x0-n*paso)/2,pisos=['lata','pack','refresco'].includes(q.hechura)||q.h<.08?max(1,min(4,floor(alto/q.h))):1
  for(let i=0;i<n;i++){
   const hueco=rnd()<falta?1+floor(rnd(0,2)):0
   for(let k=hueco;k<fondo+(hueco?1:0);k++){
    const p=pisos>1?max(1,pisos-(rnd()<.22?1:0)):1
    for(let j=0;j<p;j++)pon(id,x0+sobra+(i+.5)*paso+rnd(-.003,.003),y+j*q.h,z-q.d/2-.012-k*q.d*1.06-rnd(0,.006),{ry:rnd(-.05,.05),luz:luz*(k?.58:1)*rnd(.95,1.03),lejos:k>0})
   }
  }
 }
 const etiqueta=(x,y,z,c,o={})=>f.plano(precio(c),x,y,z,.088,.044,o)
 const cartelon=(x,y,z,c,o={})=>f.plano(precio(c,true),x,y,z,o.w||.26,(o.w||.26)*.56,o)

 // ——— La nave ———
 const pavimento=pinta('suelo',256,256,(w,h)=>{rect(0,0,w,h,'#b9ad97');for(let j=0;j<2;j++)for(let i=0;i<2;i++){rect(i*128+1,j*128+1,126,126,['#dfd5bf','#d9ceb6','#dcd1ba','#e3dac6'][i+2*j]);for(let k=0;k<260;k++)punto(i*128+rnd(3,125),j*128+rnd(3,125),rnd(.5,1.9),['#c2b392','#f3ecdc','#a99b80','#cbb68f'][k%4])}})
 for(let i=0;i<22;i++)for(let j=0;j<14;j++)f.pon(new T.PlaneGeometry(1.008,1.008),'#fff',{x:-10.56+i*1.0055,y:SUELO,z:-6.53+j*1.005,rx:-PI/2,rz:((i*7+j*3)%4)*PI/2,zona:pavimento,brillo:.62})
 // Techo de lamas con jácenas blancas y las hileras de tubos de la foto.
 f.pon(new T.PlaneGeometry(22.1,14.0),'#f3f6f8',{y:TECHO,rx:PI/2,brillo:0,luz:.34,sombra:-.38})
 for(let z=-6.8;z<6.9;z+=.34)f.caja('#e4e1d6',0,TECHO-.003,z,22.1,.008,.018,{luz:.12})
 for(const x of [-7.278,-.12,6.718])f.caja(blanco,x,TECHO-.10,0,.20,.20,14,{luz:.2})
 for(const z of filas){
  f.caja('#eceae0',0,TECHO-.055,z,21.6,.05,.17,{luz:.2})
  for(let i=0;i<13;i++){const x=-9.72+i*1.62;f.cil('#fffdf0',x,TECHO-.105,z,.022,1.5,{rz:PI/2,n:8,luz:1.2});for(const s of [-1,1])f.caja('#dcdcd4',x+s*.77,TECHO-.095,z,.03,.055,.07)}
 }
 // Paredes encaladas por dentro, con la tira de ventanas altas sobre el mostrador.
 const pared=(x,z,w,a)=>en(x,0,z,a,()=>{
  f.caja('#f6f1e2',0,1.62,0,w,3.1,.02,{luz:.03});f.caja('#8d5f3c',0,.16,.02,w,.17,.03,{sombra:.1})
 })
 const luces=(x,z,w,a)=>en(x,2.68,z,a,()=>{f.caja('#dff0f2',0,0,.014,w,.40,.012,{luz:.55,brillo:.7});for(let i=0;i<=round(w/.9);i++)f.caja(blanco,-w/2+i*w/round(w/.9),0,.03,.045,.46,.04);for(const y of [-.22,.22])f.caja(blanco,0,y,.03,w+.05,.05,.05)})

 pared(-5.389,-6.985,11.5,0);pared(-11.05,0,13.9,PI/2);pared(8.296,6.985,5.66,PI);pared(11.04,5.62,2.8,-PI/2)
 luces(-5.4,-6.97,10.2,0);luces(-11.03,0,10.8,PI/2)
 for(const x of [-7.278,-.12,6.718])for(const z of [-3.519,2.331]){f.caja(blanco,x,1.62,z,.20,3.1,.20,{r:.02,brillo:.2});f.caja('#7d868a',x,.2,z,.215,.24,.215,{brillo:.6})}
 f.pon(new T.CylinderGeometry(.2,.2,.05,28),'#2b3338',{x:-2.6,y:2.68,z:-6.93,rx:PI/2,brillo:.6})
 f.plano(pinta('reloj',128,128,()=>{punto(64,64,63,'#fffdf4');for(let i=0;i<12;i++){const a=i*PI/6;linea('#23262b',i%3?3:7,[64+cos(a)*50,64+sin(a)*50],[64+cos(a)*58,64+sin(a)*58])}linea('#23262b',7,[64,64],[42,44]);linea('#23262b',5,[64,64],[64,18]);punto(64,64,6,rojo)}),-2.6,2.68,-6.90,.36,.36)

 // ——— Géneros sueltos ———
 define('barra',p=>{p.bola('#d08434',0,0,0,.05,.27,.043,{n:12});for(let i=-3;i<=3;i++)p.bola('#ffe0a0',0,i*.066,.036-abs(i)*.0035,.032,.011,.010,{rz:.6,n:8,luz:.04})})
 define('payes',p=>{p.bola('#a9652c',0,.06,0,.13,.075,.13,{n:16});p.bola('#c98a48',0,.075,0,.115,.066,.115,{n:16});for(const a of [0,PI/2])p.caja('#f3dcae',0,.139,0,.15,.007,.016,{ry:a+.4,r:.003})})
 define('croissant',p=>{for(let i=-3;i<=3;i++){const a=i*.42,k=1-abs(i)*.2;p.bola(i%2?'#b9692a':'#e09a44',.07*sin(a),.026,.06-.07*cos(a),.026*k+.006,.03*k+.004,.04*k+.004,{ry:-a,n:9,brillo:.4})}})
 define('ensaimada',p=>{const t=[];for(let i=0;i<=44;i++){const a=i*.40,r=.011+.0052*a;t.push([r*cos(a),.02+.014*(1-i/44),r*sin(a)])}p.tubo('#e6b068',t,.0155,{n:80,k:5});for(let i=0;i<26;i++){const a=i*.68,r=.011+.0052*a;p.bola('#fffaf0',r*cos(a),.036+.012*(1-a/18),r*sin(a),.012,.003,.009,{n:6})}})
 define('madalena',p=>{p.cil('#f6e7c6',0,.02,0,.027,.04,{n:12,r2:.036});p.bola('#d99a48',0,.043,0,.04,.026,.04,{n:12})})
 define('palmera',p=>{for(const s of [-1,1])p.pon(new T.TorusGeometry(.034,.014,7,16),'#c7843c',{x:s*.033,y:.045,rx:-.2,brillo:.6});p.caja('#c7843c',0,.012,0,.03,.03,.026,{rx:-.2,brillo:.5})})
 define('durazno',p=>{p.bola('#ff9f4a',0,.043,0,.046,.043,.046,{n:12});p.bola('#ec5a3c',.014,.047,.010,.034,.037,.037,{n:10});p.caja('#6b4526',0,.09,0,.005,.014,.005)})
 define('naranja',p=>{p.bola('#ff8f1c',0,.046,0,.047,.045,.047,{n:12,brillo:.35});p.cil('#4e7a2c',0,.092,0,.006,.004,{n:6})})
 define('limon',p=>{p.bola('#ffdf32',0,.036,0,.05,.035,.036,{n:12,brillo:.35});p.bola('#f2c91c',.048,.036,0,.012,.01,.01,{n:7})})
 define('fresco',p=>{p.bola('#e0301f',0,.038,0,.047,.038,.047,{n:12,brillo:.85});for(let i=0;i<5;i++)p.caja('#3c7a2c',.012*cos(i*1.26),.077,.012*sin(i*1.26),.026,.003,.007,{ry:-i*1.26})})
 define('manzana',p=>{p.bola('#b9d24a',0,.042,0,.046,.042,.046,{n:12,brillo:.7});p.caja('#5a3a1e',0,.09,0,.004,.018,.004,{rz:.3})})
 define('pimiento',p=>{for(let i=0;i<3;i++)p.bola('#d1261c',.018*cos(i*2.1),.05,.018*sin(i*2.1),.027,.054,.027,{n:9,brillo:.9});p.cil('#3f7a2e',0,.108,0,.006,.026,{n:6})})
 define('lechuga',p=>{for(let k=0;k<3;k++)for(let i=0;i<7;i++){const a=i*.9+k*.4;p.bola(['#5f9e35','#86bd4a','#c6df82'][k],cos(a)*(.075-.026*k),.05+.022*k,sin(a)*(.075-.026*k),.05,.052,.016,{ry:-a+PI/2,rx:0,n:7})}})
 define('platano',p=>{for(let i=-2;i<=2;i++){const a=i*.34;p.tubo('#ffd634',[[sin(a)*.02,.10,.0],[sin(a)*.06,.075,.05],[sin(a)*.075,.03,.075],[sin(a)*.07,.004,.066]],.0165,{n:8,k:6})}p.cil('#7d6a22',0,.108,-.002,.014,.03,{n:7})})
 define('sandia',p=>{p.bola('#357e33',0,.115,0,.15,.115,.12,{n:18,brillo:.6});for(let i=0;i<9;i++)p.pon(new T.TorusGeometry(.1,.006,4,18,PI),'#1b5226',{y:.115,rx:i*PI/9*2,rz:0,ry:0,sx:1.52,sy:1.16,sz:1.2,brillo:.5})})
 define('mediasandia',p=>{p.pon(new T.SphereGeometry(.12,18,9,0,2*PI,0,PI/2),'#357e33',{y:.09,z:0,rx:-PI/2,sx:1.15,brillo:.5});p.pon(new T.CircleGeometry(.12,22),'#eef2c9',{y:.09,z:.002,sx:1.15,rx:0});p.pon(new T.CircleGeometry(.106,22),'#ef3a49',{y:.09,z:.004,sx:1.15,brillo:.6});for(let i=0;i<14;i++)p.bola('#23262b',sin(i*2.4)*.024*Math.sqrt(i)*.95,.09+cos(i*2.4)*.022*Math.sqrt(i),.005,.004,.006,.002,{n:5})})
 define('queso',p=>{p.cil('#e9b93c',0,.045,0,.12,.09,{n:26,brillo:.25});p.cil('#fbe08a',0,.0905,0,.105,.002,{n:26})})
 define('quesocorte',p=>{p.pon(new T.CylinderGeometry(.13,.13,.085,20,1,false,0,PI*1.35),'#c78d2c',{y:.043,brillo:.25});p.pon(new T.CylinderGeometry(.122,.122,.08,20,1,false,0,PI*1.35),'#fde79c',{y:.046});for(const a of [0,PI*1.35])p.caja('#fbe08f',sin(a)*.061,.043,cos(a)*.061,.004,.078,.12,{ry:a})})
 define('jamonyork',p=>{p.caja('#e8958c',0,.055,0,.13,.11,.24,{r:.035,brillo:.6});p.caja('#f6b7ae',0,.055,.121,.10,.085,.004,{brillo:.5});p.caja('#e8958c',.03,.012,.17,.12,.004,.09,{rx:.05})})
 define('chorizo',p=>{p.tubo('#8e2017',[[-.09,.02,0],[-.05,.022,.05],[.05,.022,.05],[.09,.02,0]],.021,{n:12,k:8,brillo:.6});for(const s of [-1,1])p.bola('#efe3c8',s*.094,.02,-.008,.008,.006,.008,{n:6})})
 define('fuet',p=>{p.pon(new T.CapsuleGeometry(.021,.25,4,9),'#a8584a',{y:.022,rz:PI/2,brillo:.2});for(let i=0;i<8;i++)p.bola('#f2e6dc',-.12+i*.034,.036,.006*sin(i*3),.015,.007,.012,{n:6})})
 define('jamon',p=>{p.bola('#7a3b26',0,-.36,0,.125,.24,.085,{n:16,brillo:.5});p.bola('#c98a5a',.025,-.34,.028,.10,.19,.066,{n:14,brillo:.5});p.cil('#8a4a30',.01,-.10,0,.05,.24,{n:12,r2:.027,brillo:.5});p.bola('#33231c',.012,.045,0,.03,.052,.027,{n:9});p.cil('#e9e0cd',0,.0,0,.031,.014,{n:10});p.caja('#c7cdd0',0,.10,0,.008,.07,.008,{brillo:1});p.caja('#fffdf4',0,-.60,0,.055,.03,.055,{r:.01})})
 define('tortilla',p=>{p.cil('#cf9630',0,.032,0,.12,.06,{n:24,r2:.115});p.cil('#e9b748',0,.0625,0,.108,.003,{n:22});for(let i=0;i<9;i++)p.bola('#a8641e',cos(i*2.4)*.03*Math.sqrt(i),.063,sin(i*2.4)*.03*Math.sqrt(i),.018,.002,.013,{n:7})})
 define('tarta',p=>{p.cil('#f4f1ea',0,.006,0,.155,.012,{n:26,brillo:.8});p.cil('#fbe6ec',0,.06,0,.125,.095,{n:26});p.cil('#d2314a',0,.109,0,.112,.005,{n:24,brillo:.9});for(let i=0;i<10;i++){const a=i*PI/5;p.bola('#fffaf2',cos(a)*.105,.12,sin(a)*.105,.021,.02,.021,{n:8})}p.bola('#d2182f',0,.122,0,.02,.02,.02,{n:8,brillo:1})})
 define('sacher',p=>{p.cil('#f4f1ea',0,.006,0,.155,.012,{n:26,brillo:.8});p.cil('#4a2517',0,.052,0,.13,.08,{n:26,brillo:.9});for(let i=0;i<8;i++){const a=i*PI/4;p.bola('#7b4426',cos(a)*.10,.1,sin(a)*.10,.016,.013,.016,{n:7,brillo:.7})}})
 define('hielo',p=>{for(let i=0;i<5;i++)p.pon(new T.IcosahedronGeometry(.032,0),'#e9f7fc',{x:sin(i*2.4)*.05,y:.0+.006*(i%2),z:cos(i*2.4)*.045,rx:i,ry:i*2,brillo:.9,luz:.12})})
 define('cajahelado',p=>{p.caja('#fff',0,.05,0,.21,.10,.13,{r:.004})})
 for(const [id,q] of Object.entries(envases))formas.set(id,{cerca:q.cerca,lejos:q.lejos})

 // ——— Góndolas ———
 // Cuatro tablas, cuatro módulos. plan[lado][tabla][módulo] = artículos.
 const niveles=[.298,.717,1.136,1.555]
 function gondola(x,z,w,a,plan,{titulo,sub,color,dos=true,hueco=()=>false,frisos=[]}){
  const d=dos?.966:.62,m=plan[0][0].length
  en(x,0,z,a,()=>{
   f.caja(oscuro,0,.17,0,w,.17,d-.05,{brillo:.3});f.caja('#ece5d0',0,1.05,dos?0:-d/2+.03,w,1.72,.045,{brillo:.15})
   // Chapa perforada del fondo.
   for(let j=0;j<=m;j++)for(const s of dos?[-1,1]:[1])f.caja(acero,w*(j/m-.5),1.06,s*(dos?.05:-d/2+.08),.038,1.76,.05,{brillo:.8})
   for(const s of dos?[-1,1]:[1])f.en(0,0,0,s>0?0:PI,()=>{const M=marco;marco=marco.clone().multiply(new T.Matrix4().makeRotationY(s>0?0:PI))
    const pl=plan[s>0?0:1],fz=dos?d/2:d/2,prof=dos?d/2-.03:d-.06
    niveles.forEach((y,i)=>{
     f.caja(crema,0,y-.02,fz-prof/2,w,.028,prof,{brillo:.35});f.caja(color,0,y-.026,fz+.004,w,.062,.018,{r:.006,brillo:.5})
     f.caja('#fffbe6',0,y-.026,fz+.0135,w-.02,.036,.003,{brillo:.4})
     for(let j=0;j<m;j++){
      if(hueco(s,i,j))continue
      const ids=[pl[i][j]].flat(),l=w/m-.05,x0=w*(j/m-.5)+.025
      ids.forEach((id,k)=>{
       const a0=x0+l*k/ids.length,a1=x0+l*(k+1)/ids.length
       hilera(id,a0,a1-.012,y-.005,fz-.02,{fondo:dos?2:3,luz:1-.06*(3-i)})
       etiqueta((a0+a1)/2,y-.026,fz+.0165,[55,120,85,145,95,60,210,75][(i*3+j+k*5+id.length)%8])
      })
     }
    });marco=M})
   // Cabeceras: madera, rótulo de sección y montón de oferta.
   for(const s of [-1,1]){
    f.caja(haya,s*(w/2+.02),1.0,0,.04,1.86,d,{zona:veta,brillo:.25,r:.0})
    if(titulo)en(s*(w/2+.042),0,0,s*PI/2,()=>f.plano(rotulo(titulo,420,104,titulo,color,'#fffbe8',{sub}),0,1.72,0,.86,.213,{brillo:.3}))
   }
   f.caja(color,0,1.955,0,w+.04,.05,d*.5+.02,{r:.01,brillo:.4})
   if(titulo)for(const q of [-1,1])f.en(0,0,0,q>0?0:PI,()=>f.plano(rotulo(titulo,420,104,titulo,color,'#fffbe8',{sub}),0,2.12,.02,1.32,.327,{brillo:.3}));if(titulo)f.caja(color,0,2.12,0,1.36,.36,.03,{r:.01})
  })
 }
 const despensa=[[
  [['tomate','guisantes'],['lejia','detergente'],['atun','mejillones'],['rollos']],
  [['arroz','harina'],['pasta','espagueti'],['garbanzos','aceitunas'],['azucar','cafe']],
  [['maria','cacao'],['maria'],['copos','aros'],['chococopos','aros']],
  [['aros','copos'],['mermelada','melocoton'],['miel','cacao'],['chococopos','copos']]],
 [[['lavavajillas','lejia'],['detergente'],['rollos'],['garbanzos','tomate']],
  [['aceite','vinagre'],['aceite'],['mayonesa','aceitunas'],['maiz','guisantes']],
  [['pasta','arroz'],['espagueti','pasta'],['frito','tomate'],['atun','mejillones']],
  [['fritas'],['onduladas','fritas'],['gusanitos'],['palomitas','gusanitos']]]]
 const bebidas=[[
  [['agua'],['agua','gaseosa'],['cola'],['leche']],
  [['cola','naranjada'],['lima','naranjada'],['agua'],['leche','lechedesnatada']],
  [['zumo','pina'],['zumo'],['lataCola','lataNaranja'],['lataLimon','cerveza']],
  [['horchata','gaseosa'],['naranjada'],['vino'],['vino','horchata']]],
 [[['gaseosa'],['cola'],['agua'],['lima','naranjada']],
  [['lataCola','lataLimon'],['cerveza'],['lataNaranja','lataCola'],['zumo']],
  [['cola'],['lima','naranjada'],['pina','zumo'],['gaseosa','agua']],
  [['vino'],['horchata'],['agua','lima'],['cola','naranjada']]]]
 const conservas=[[
  [['tomate','aceitunas','maiz'],['lejia','lavavajillas'],['detergente'],['rollos'],['camping','agua']],
  [['guisantes','maiz'],['atun','mejillones'],['frito','tomate'],['mosquitos','camping'],['lavavajillas','lejia']],
  [['mermelada','miel'],['mayonesa','garbanzos'],['aceite','vinagre'],['bronceador','aftersun'],['mosquitos','bronceador']],
  [['onduladas'],['fritas'],['palomitas','gusanitos'],['aros','copos'],['aftersun','bronceador']]]]
 gondola(-.889,-3.491,7.098,0,despensa,{titulo:'DESPENSA',sub:'Galetes · Cereals',color:rojo,hueco:(s,i,j)=>s>0&&i===2&&j===1})
 gondola(-.889,-.732,7.098,0,bebidas,{titulo:'BEBIDAS',sub:'Aigua · Refrescos',color:azul})
 gondola(-10.62,.341,8.072,PI/2,conservas,{titulo:'',color:verde,dos:false})
 // El hueco de la despensa es el de las muestras: un forro de papel de cuadros.
 f.plano(pinta('cuadros',160,60,(w,h)=>{rect(0,0,w,h,'#fff');for(let i=0;i<16;i++){g.fillStyle='#d8342a66';if(i%2)g.fillRect(i*10,0,10,h);if(i%2&&i<6)g.fillRect(0,i*10,w,10)}}),-1.776,1.134,-3.23,1.68,.42,{rx:-PI/2})

 // ——— Mostrador de pan y charcutería ———
 en(-6.827,0,-4.798,0,()=>{
  const w=5.2
  f.caja('#5b4632',0,.13,-.04,w,.1,.66);f.caja('#fff',0,.50,.02,w,.66,.72,{zona:veta,brillo:.3})
  for(let i=0;i<=6;i++)f.caja('#c08f50',-w/2+i*w/6,.50,.384,.014,.62,.006)
  f.caja('#fff',0,.845,.03,w+.05,.045,.80,{zona:veta,brillo:.45,r:.012})
  f.caja(acero,0,.872,-.03,w-.06,.012,.64,{brillo:.9})
  // Vitrina curva: frente que se tumba hacia dentro y tapa de cristal.
  const perfil=[[.36,.87],[.385,1.02],[.36,1.16],[.27,1.27],[.12,1.335],[-.34,1.345]]
  for(let i=0;i<perfil.length-1;i++){const [z0,y0]=perfil[i],[z1,y1]=perfil[i+1],l=hypot(z1-z0,y1-y0);v.pon(new T.PlaneGeometry(w-.05,l),'#fff',{y:(y0+y1)/2,z:(z0+z1)/2,rx:-atan2(z0-z1,y1-y0),brillo:.95})}
  for(const s of [-1,0,1])f.tubo(acero,perfil.map(([z,y])=>[s*(w/2-.02),y,z]),.011,{n:18,k:6,brillo:1})
  f.caja(acero,0,1.35,-.33,w,.022,.05,{brillo:1});f.caja('#fff',0,1.352,-.14,w,.018,.36,{zona:veta,brillo:.5})
  f.caja('#fffdf0',0,1.325,.05,w-.2,.012,.03,{luz:1.1})
  // Bandejas. A la izquierda, bollería; a la derecha, embutido y quesos.
  const bandejas=['croissant','ensaimada','palmera','madalena','tortilla','jamonyork','queso','quesocorte','chorizo','fuet']
  bandejas.forEach((id,i)=>{
   const x=-w/2+.26+i*(w-.52)/9,k=.47
   f.caja(i<4?'#c98f4c':'#f7f7f2',x,.888,.01,k,.02,.60,{r:.006,brillo:i<4?.2:.8,...(i<4?{zona:mimbre}:{})})
   if(i<4){const n=[3,2,3,4][i],m=[4,3,4,5][i];for(let a=0;a<n;a++)for(let b=0;b<m;b++)if(rnd()>.06)pon(id,x+(a-(n-1)/2)*k/n*.94+rnd(-.006,.006),.898,.01+(b-(m-1)/2)*.56/m,{ry:rnd(-.4,.4),luz:rnd(.92,1.06)});for(let a=0;a<n-1;a++)for(let b=0;b<m-1;b++)if(id==='croissant'||id==='madalena')pon(id,x+(a-(n-2)/2)*k/n*.94,.94,.01+(b-(m-2)/2)*.56/m,{ry:rnd(-.6,.6)})}
   else if(id==='tortilla')for(const b of [-1,1])pon(id,x,.898,b*.15)
   else if(id==='jamonyork')for(const a of [-1,1])pon(id,x+a*.11,.898,-.06)
   else if(id==='queso'){for(const b of [-1,1])pon(id,x,.898,b*.15);pon(id,x,.988,.02,{luz:1.05})}
   else if(id==='quesocorte')for(const b of [-1,1])pon(id,x,.898,b*.15,{ry:b*.6+2.2})
   else for(let b=0;b<6;b++){pon(id,x,.898,-.23+b*.092,{ry:rnd(-.06,.06)});if(b<5)pon(id,x,.934,-.18+b*.092)}
   // Pinchos con el precio y hojas de adorno entre carne y queso.
   f.caja(acero,x+.13,.96,.27,.004,.12,.004);cartelon(x+.13,1.03,.272,[75,130,90,45,390,690,780,840,360,240][i],{w:.15})
   if(i>4)for(let b=0;b<5;b++)f.bola('#5d9a38',x+k/2+.02,.905,-.24+b*.12,.02,.022,.045,{n:6,ry:b})
  })
  // Encima: cesto de muestras, balanza, caja de caramelos y rollo de papel.
  f.caja('#fff',.367,1.365,.078,1.86,.022,.38,{zona:mimbre,r:.008});for(const s of [-1,1])f.tubo('#b98245',[[.367-.94,1.385,.078+s*.19],[.367+.94,1.385,.078+s*.19]],.013,{n:2});for(const s of [-1,1])f.tubo('#b98245',[[.367+s*.94,1.385,-.11],[.367+s*.94,1.385,.268]],.013,{n:2})
  en(2.05,1.36,-.12,0,()=>{f.caja('#e9ecec',0,.07,0,.34,.13,.32,{r:.03,brillo:.7});f.caja(acero,0,.155,.02,.37,.016,.27,{r:.006,brillo:1});f.caja('#e9ecec',0,.27,-.14,.06,.28,.05);f.caja('#e9ecec',0,.46,-.13,.36,.17,.07,{r:.02,brillo:.6});for(const s of [-1,1])f.plano(rotulo('balanza',150,56,'0,000 kg','#12302a','#8dff9d',{tipo:'monospace'}),0,.46,-.13+s*.037,.28,.10,{ry:s>0?0:PI,luz:.5})})
  en(-2.0,1.36,-.12,0,()=>{f.cil(acero,0,.10,0,.012,.2,{brillo:1});f.cil('#f7f1df',0,.10,0,.075,.32,{rz:PI/2,n:16});for(const s of [-1,1])f.caja(roble,s*.19,.08,0,.02,.19,.14)})
  for(let i=0;i<3;i++)en(-1.45+i*.23,1.36,-.13,0,()=>{v.cil('#fff',0,.11,0,.085,.2,{n:16,brillo:1});f.cil(rojo,0,.22,0,.088,.025,{n:16,brillo:.6});for(let k=0;k<34;k++)f.bola([rojo,amarillo,'#3aa655','#f58a1f','#e85f9a'][(k+i)%5],sin(k*2.4)*.06*((k%5+1)/5),.02+k*.0045,cos(k*2.4)*.06*((k%5+1)/5),.017,.017,.017,{n:6,brillo:.8})})
 })
 // Trasera: pan en cajones de madera, visera de madera clara y bolsas de patatas arriba, como en la foto.
 en(-5.389,0,-6.459,0,()=>{
  const w=8.785
  f.caja('#fff',0,.46,0,w,.76,.90,{zona:veta,brillo:.3});f.caja('#fff',0,.855,.01,w+.03,.04,.94,{zona:veta,brillo:.5,r:.01});f.caja('#5b4632',0,.10,.02,w,.1,.86)
  for(let i=0;i<8;i++){const x=-w/2+(i+.5)*w/8;f.caja('#e8c48c',x,.47,.455,w/8-.05,.62,.012,{zona:veta,brillo:.3});f.caja(acero,x,.72,.47,.16,.018,.02,{brillo:1})}
  // Panera inclinada
  for(let i=0;i<5;i++){
   const x=-w/2+.55+i*1.08
   for(const s of [-1,1])f.caja('#fff',x+s*.52,1.22,-.10,.03,.72,.62,{zona:veta})
   for(let r=0;r<2;r++){
    const y=.93+r*.36;f.caja('#fff',x,y,-.10,1.02,.022,.62,{zona:veta,rx:.22});f.caja('#fff',x,y+.0,.21,1.02,.09,.02,{zona:veta})
    const barra=(i+r)%2===0
    if(barra)for(let k=0;k<8;k++){if(rnd()<.08)continue;pon('barra',x-.44+k*.125,y+.085+rnd(0,.012),-.08,{rx:PI/2+.22,rz:rnd(-.05,.05),luz:rnd(.9,1.08)})}
    else for(let k=0;k<3;k++)for(let q=0;q<2;q++)pon('payes',x-.33+k*.33,y+.012+.05*(1-q),-.21+q*.25,{rx:.22,ry:rnd(0,3),luz:rnd(.9,1.08)})
    cartelon(x+.3,y-.0,.222,[55,95,60,120,70][i],{w:.17})
   }
  }
  // Bollería seca y bolsas en los estantes de la derecha.
  for(let r=0;r<3;r++){f.caja('#fff',2.55,1.16+.34*r,-.24,3.1,.024,.36,{zona:veta,brillo:.3});const ids=[['mermelada','miel','melocoton'],['maria','cacao','cafe'],['fritas','onduladas','gusanitos']][r];ids.forEach((id,k)=>hilera(id,1.05+k*1.02,2.05+k*1.02,1.173+.34*r,-.07,{fondo:1,alto:.2}))}
  // Visera
  f.caja('#fff',0,2.22,.10,w+.06,.20,.74,{zona:veta,brillo:.35,r:.012});f.caja('#fffdf0',0,2.115,.16,w-.3,.014,.08,{luz:1.1})
  f.plano(rotulo('fleca',760,96,'FLECA  ·  XARCUTERIA','#7a3a1a','#ffe7b0'),0,2.22,.474,2.9*1.1,.40*.42*1.2,{brillo:.2})
  for(let i=0;i<40;i++)pon(['fritas','onduladas','palomitas','gusanitos'][floor(i/5)%4],-w/2+.16+i*.218,2.32,.24,{ry:rnd(-.12,.12),rx:-.08,luz:rnd(.95,1.04)})
  // Jamones colgados de su barra
  f.cil(acero,-1.9,2.02,.26,.012,4.6,{rz:PI/2,brillo:1});for(let i=0;i<7;i++)pon('jamon',-4.0+i*.66,1.93,.27,{ry:rnd(-.5,.5),k:.60,luz:rnd(.92,1.05)})
 })
 // Nevera de tartas, blanca y estrecha, al final del mostrador.
 en(-3.62,0,-4.86,0,()=>{
  f.caja('#f4f6f5',0,.27,0,.72,.42,.66,{r:.02,brillo:.6});for(let i=0;i<7;i++)f.caja('#8f999c',0,.14+i*.032,.333,.58,.012,.008)
  f.caja('#f4f6f5',0,1.12,-.31,.72,1.36,.04,{brillo:.4,luz:.2});for(const s of [-1,1])for(const z of [-.3,.3])f.caja('#f4f6f5',s*.34,1.12,z,.04,1.36,.04,{r:.008})
  f.caja('#f4f6f5',0,1.94,0,.76,.30,.70,{r:.03,brillo:.5});f.plano(rotulo('pastissos',256,84,'PASTISSOS',marino,'#fff'),0,1.94,.352,.62,.2,{luz:.35})
  for(let i=0;i<4;i++){const y=.50+i*.335;f.caja('#e8f1f2',0,y,0,.64,.012,.56,{brillo:.9,luz:.12});pon(i%2?'sacher':'tarta',0,y+.008,.02,{ry:i,k:1.12,luz:1.12})}
  for(const s of [-1,1])v.pon(new T.PlaneGeometry(.60,1.34),'#fff',{x:s*.352,y:1.12,ry:s*PI/2,brillo:1});v.pon(new T.PlaneGeometry(.64,1.34),'#fff',{y:1.12,z:.322,brillo:1});f.caja(acero,.27,1.12,.35,.022,.42,.03,{brillo:1})
 })

 // ——— Murales de frío ———
 const frio=[[['agua'],['agua','gaseosa'],['cola'],['lima','naranjada']],[['lataCola','lataNaranja'],['cola','naranjada'],['cerveza','lataLimon'],['cola']],[['zumo','pina'],['zumo'],['horchata'],['pina','zumo']],[['yogur','yogurlimon'],['leche','lechedesnatada'],['natillas','yogur'],['mantequilla','quesitos']]]
 const nombresFrio=[['AIGUA','Agua'],['REFRESCOS','Refrescs'],['SUCS','Zumos'],['LÀCTICS','Lácteos']]
 for(let j=0;j<4;j++)en(-9.691+j*2.164,0,6.16,PI,()=>{
  const w=2.12
  f.caja('#eef2f1',0,1.12,-.34,w,2.12,.04,{luz:.05});for(const s of [-1,1])f.caja('#eef2f1',s*(w/2-.02),1.12,0,.04,2.12,.70,{r:.008,brillo:.4})
  f.caja('#dfe9ea',0,1.12,-.31,w-.08,1.85,.01,{luz:.35});f.caja(oscuro,0,.17,.0,w,.18,.68,{brillo:.4});for(let k=0;k<4;k++)f.caja('#5a666b',0,.11+k*.036,.345,w-.14,.012,.008)
  f.caja(azul,0,2.09,.05,w,.24,.66,{r:.02,brillo:.5});f.plano(rotulo('frio'+j,420,72,nombresFrio[j][0],azul,'#fff'),0,2.09,.383,1.25,.214,{luz:.3})
  for(const s of [-1,1])f.caja('#fffdf4',s*(w/2-.055),1.12,.27,.022,1.7,.022,{luz:1.3})
  for(let i=0;i<4;i++){const y=.30+i*.42;f.caja('#e6eeef',0,y-.012,-.02,w-.1,.018,.56,{brillo:.8,luz:.1});f.caja('#fff',0,y-.012,.262,w-.1,.04,.01);const ids=frio[j][i];ids.forEach((id,k)=>{const l=(w-.18)/ids.length,x0=-(w-.18)/2+k*l;hilera(id,x0,x0+l-.02,y,.25,{fondo:2,alto:.31,luz:1.12});etiqueta(x0+l/2,y-.012,.2685,[50,85,65,95][(i+k+j)%4])})}
  for(const s of [-1,1]){v.pon(new T.PlaneGeometry(w/2-.03,1.70),'#fff',{x:s*w/4,y:1.115,z:.352,brillo:1});for(const q of [-1,1])f.caja(acero,s*(w/4+q*(w/4-.022)),1.115,.358,.028,1.74,.03,{brillo:.9});f.caja(oscuro,s*.075,1.2,.392,.02,.44,.03,{r:.006})}
  for(const y of [.258,1.975])f.caja(acero,0,y,.358,w-.02,.03,.03,{brillo:.9})
 })
 // Desde la calle se ven las traseras con los carteles de la semana.
 const oferta=(id,t,c,d,a=rojo)=>pinta('o_'+id,190,250,(w,h)=>{rect(0,0,w,h,'#fffdf2');rect(0,0,w,54,a);letra('OFERTA',w/2,29,36,'#fff',{ancho:w*.86});D[d](w/2,118,44);letra(t,w/2,178,30,'#23262b',{ancho:w*.9,tipo:'Mano,cursive',peso:400});letra(dinero(c),w/2,220,46,a,{ancho:w*.9})})
 const carteles=[oferta('tom','Tomàquet madur',99,'tomate'),oferta('llet','Llet sencera',65,'leche',azul),oferta('tar','Taronja de suc',89,'citrico','#e0761a'),oferta('per','Pernil salat',795,'jamon'),oferta('oli','Oli d’oliva',285,'aceituna',verde),oferta('mel','Mel de romaní',310,'miel','#b06a12')]
 for(let j=0;j<8;j++)f.plano(carteles[j%6],-10.2+j*1.082,1.5+.05*(j%2),6.53,.62,.815,{rz:.02*(j%3-1)})

 // ——— Arcón ———
 en(-.917,0,2.325,0,()=>{
  const w=7.16,d=1.08
  f.caja('#1c242b',0,.13,0,w-.06,.1,d-.08)
  for(const s of [-1,1]){f.caja(azul,0,.50,s*(d/2-.03),w,.66,.05,{brillo:.6});f.caja('#f7f8f4',0,.87,s*(d/2-.045),w,.12,.075,{r:.02,brillo:.5});f.caja('#eef4f6',0,.80,s*(d/2-.072),w-.1,.25,.012,{luz:.08})
   f.caja('#5f8fd0',0,.62,s*(d/2-.002),w,.018,.006,{brillo:.8});f.caja('#5f8fd0',0,.35,s*(d/2-.002),w,.018,.006,{brillo:.8})}
  for(const s of [-1,1]){f.caja(azul,s*(w/2-.03),.50,0,.05,.66,d,{brillo:.6});f.caja('#f7f8f4',s*(w/2-.045),.87,0,.075,.12,d,{r:.02,brillo:.5})}
  f.caja('#f7f8f4',0,.86,0,.09,.13,d,{r:.02,brillo:.5});f.caja('#e6f2f6',0,.70,0,w-.1,.03,d-.12,{luz:.15,brillo:.4})
  for(const s of [-1,1])for(const [x,t,c] of [[-1.79,'BEGUDES FRESQUES','#fff'],[1.79,'GELATS I POLOS',amarillo]])f.en(0,0,0,s>0?0:PI,()=>f.plano(rotulo('arc'+t[0],620,92,t,azul,c),x*s,.487,d/2-.003,2.1,.31,{brillo:.4}))
  // Botellas de pie, por colores, hundidas en hielo.
  const tipos=['cola','cola','lima','lima','agua','agua','agua','naranjada','naranjada']
  for(let i=0;i<32;i++)for(let k=0;k<8;k++){
   const x=-3.45+i*.106,z=-.41+k*.115;if(z>.02&&abs(x+1.803)<.80||x>-.1)continue
   if(rnd()<.05)continue
   pon(tipos[min(8,floor(i/3.6))],x,.715-.02+rnd(0,.012),z,{ry:rnd(0,6),luz:rnd(.94,1.05)})
  }
  for(let i=0;i<120;i++)pon('hielo',rnd(-3.42,-.12),.735+rnd(0,.02),rnd(-.44,.44),{ry:rnd(0,6),k:rnd(.8,1.2)})
  // El hueco del frente, colmado de hielo, para las muestras.
  f.caja('#e2f3f9',-1.803,.84,.235,1.62,.05,.40,{r:.02,luz:.2,brillo:.6});for(let i=0;i<70;i++)pon('hielo',-1.803+rnd(-.80,.80),.852,.235+rnd(-.19,.19),{ry:rnd(0,6),k:rnd(.6,.95)})
  // Helados: cajas por sabores y tarrinas, con las tapas de cristal corridas.
  const sabores=[['#ff8a1f','#fff','TARONJA','citrico'],['#e8415e','#fff','MADUIXA','fresa'],['#5a2f1a','#ffd9a0','XOCO','bol'],['#1f8fd0','#fff','GEL','burbujas'],['#ffd23b','#17693a','LLIMONA','limon'],['#f3e4c6','#6b3a22','NATA','estrella']]
  sabores.forEach(([c,b,n,q],i)=>{const zt=pinta('h_'+n,170,110,(w,h)=>{rect(0,0,w,h,c);punto(w*.72,h*.55,h*.42,'#fff');D[q](w*.72,h*.55,h*.28);letra(n,w*.33,h*.5,h*.34,b,{ancho:w*.55,giro:-.2})})
   for(let k=0;k<4;k++)for(let a=0;a<2;a++){const x=.22+i*.565+a*.265,z=-.36+k*.17;if(z>-.01&&abs(x-2.217)<.75)continue;const y=.735+(k%2)*.02;f.caja(c,x,y+.05,z,.25,.10,.155,{r:.006,brillo:.3});f.plano(zt,x,y+.1012,z,.24,.148,{rx:-PI/2,brillo:.4});f.plano(zt,x,y+.05,z+.0785,.24,.095)}})
  f.caja('#eaf6fa',2.217,.84,.235,1.5,.05,.40,{r:.02,luz:.2,brillo:.6});for(let i=0;i<50;i++)pon('hielo',2.217+rnd(-.72,.72),.848,.235+rnd(-.19,.19),{ry:rnd(0,6),k:rnd(.4,.7)})
  for(let i=0;i<4;i++){const x=.47+i*.88;v.pon(new T.PlaneGeometry(.86,.5),'#fff',{x,y:.945,z:-.26,rx:-PI/2,brillo:1});for(const s of [-1,1])f.caja(acero,x,.945,-.26+s*.25,.86,.016,.016,{brillo:1});f.caja(oscuro,x,.957,-.05,.2,.02,.022,{r:.005})}
  for(const [x,c] of [[-3.0,85],[-.55,50],[.8,65],[3.2,110]])cartelon(x,.985,.505,c,{rx:-.5,w:.24})
 })
 // Rótulo de helados con un cucurucho de bulto, colgado sobre el arcón.
 const colgante=(x,z,t,s,c,w=1.5)=>en(x,2.52,z,0,()=>{for(const k of [-.4,.4])f.caja('#9aa3a6',w*k,.36,0,.008,.5,.008);f.caja(c,0,0,0,w,.36,.045,{r:.02,brillo:.35});for(const q of [-1,1])f.plano(rotulo(t,420,100,t,c,'#fffbe8',{sub:s}),0,0,q*.0235,w*.96,.33,{ry:q>0?0:PI,brillo:.3})})
 colgante(1.0,2.325,'HELADOS','Gelats i polos','#d8437a');en(1.98,2.36,2.325,0,()=>{f.pon(new T.ConeGeometry(.11,.34,18),'#dba055',{y:-.05,rx:PI});f.bola('#ffe9cf',0,.16,0,.13,.12,.13);f.bola('#f08aa8',.02,.30,0,.11,.10,.11);f.bola(rojo,.02,.42,0,.03,.03,.03,{brillo:.9})})
 colgante(-6.386,1.947,'FRUTA','Fruita del dia','#2f8a3c')

 // ——— Fruta ———
 en(-6.13,0,1.93,0,()=>{
  f.caja('#5b4632',0,.14,0,1.94,.12,.9);f.caja('#fff',0,.42,0,2.0,.48,.96,{zona:veta,r:.01});for(let i=0;i<11;i++)for(const s of [-1,1])f.caja('#b98245',-.96+i*.192,.42,s*.484,.012,.46,.008)
  const caj=[['naranja','fresco','limon'],['durazno','manzana','pimiento']]
  for(const s of [-1,1])f.en(0,0,0,s>0?0:PI,()=>{const M=marco;marco=marco.clone().multiply(new T.Matrix4().makeRotationY(s>0?0:PI))
   caj[s>0?0:1].forEach((id,i)=>{const x=(i-1)*.66;en(x,.745,.36,0,()=>{
    // Caja de madera inclinada hacia quien compra.
    const rx=.42;f.caja('#fff',0,.0,0,.645,.02,.40,{zona:veta,rx});for(const k of [-1,1])f.caja('#fff',k*.318,.045,0,.018,.11,.40,{zona:veta,rx});f.caja('#fff',0,-.04,.187,.645,.115,.018,{zona:veta,rx:.1})
    for(let a=0;a<6;a++)for(let b=0;b<4;b++)pon(id,-.265+a*.102+(b%2)*.02+rnd(-.008,.008),.018-(b-1.5)*.043,(b-1.5)*.094,{ry:rnd(0,6),rx:rnd(-.3,.3),luz:rnd(.88,1.06)})
    for(let a=0;a<5;a++)for(let b=0;b<3;b++)if(rnd()>.2)pon(id,-.21+a*.105+rnd(-.008,.008),.085-(b-1)*.043,(b-1)*.094,{ry:rnd(0,6),rx:rnd(-.3,.3),luz:rnd(.95,1.1)})
    cartelon(.0,-.045,.202,[89,129,99,149,119,179][i+(s>0?0:3)],{w:.2})})
   });marco=M})
  // La cumbre, con paja, es para las muestras; a los lados, sandías y lechugas.
  f.caja('#fff',0,.94,0,1.98,.05,.44,{zona:veta,r:.01});f.caja('#fff',-.22,.972,-.14,1.50,.022,.24,{zona:mimbre})
  for(const [id,x,z,k] of [['sandia',-.80,.10,.95],['mediasandia',-.44,.13,1],['lechuga',-.12,.13,1.1],['lechuga',.11,.12,1],['lechuga',.33,.14,1.1],['platano',.62,.10,1.3],['platano',.84,.11,1.2]])pon(id,x,.966,z,{k,ry:id==='mediasandia'?0:rnd(-.4,.4)})
 })
 // Balanza de colgar y bolsas de papel junto a la fruta.
 en(-7.278,0,2.331,0,()=>{f.caja(acero,.2,2.02,0,.24,.02,.02,{brillo:1});f.cil(acero,.30,1.94,0,.006,.16);f.cil('#f4f2e8',.30,1.77,0,.105,.05,{rx:PI/2,n:22,brillo:.5});f.pon(new T.TorusGeometry(.105,.01,6,24),rojo,{x:.30,y:1.77,z:.026});f.torno(acero,[[0,0],[.10,.012],[.14,.05]],{x:.30,y:1.40,n:18,brillo:1});for(let i=0;i<3;i++)f.tubo(acero,[[.30+.14*cos(i*2.1),1.45,.14*sin(i*2.1)],[.30,1.66,0]],.003,{n:2,k:4})})

 // ——— Playa ———
 en(8.29,0,6.0,PI,()=>{
  f.caja('#fff',0,.36,.0,3.72,.56,.56,{zona:veta,r:.01});f.caja('#1f8fd0',0,.655,.02,3.76,.03,.60,{r:.008,brillo:.4})
  f.caja('#e7d7ad',0,1.62,-.27,3.72,1.9,.03,{luz:.02});for(let i=0;i<19;i++)f.caja(i%2?'#fffdf4':'#1f8fd0',-1.86+i*.2067+.0,2.72,-.12,.2067,.10,.34,{rx:.35})
  f.plano(rotulo('platja',620,100,'PLAYA · PLATJA','#1f8fd0','#fff'),0,2.5,-.23,2.3,.37)
  // Sombrillas en su cubo, cubos encajados, flotadores y pelotas colgados.
  const cols=[rojo,amarillo,'#1f8fd0','#2fa36b','#f58a1f']
  for(let i=0;i<6;i++){const x=1.72-i*.17;f.cil(blanco,x,1.05,.05,.012,.78,{n:8});f.pon(new T.ConeGeometry(.062,.95,10),cols[i%5],{x,y:1.72,z:.05,brillo:.2});for(const [y,q] of [[1.36,.0605],[1.58,.046]])f.cil('#fffdf4',x,y,.05,q,.10,{n:10,r2:q-.0065});f.cil('#e7e4d8',x,2.24,.05,.008,.1,{n:6})}
  f.caja('#fff',1.3,.80,.05,1.02,.28,.34,{zona:mimbre,r:.012});f.caja('#fff',1.3,.945,.05,1.06,.03,.38,{zona:veta,r:.008})
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)f.torno(cols[(j+i)%5],[[0,0],[.075,0],[.105,.15],[.112,.15],[.112,.162],[.098,.162]],{x:.55-j*.26,y:.67+i*.048,z:.05,n:16,brillo:.4})
  for(let j=0;j<4;j++)f.tubo(cols[(j+2)%5],[[.55-j*.26,.80,.05],[.60-j*.26,1.05,.05],[.60-j*.26,1.18,.05]],.011,{n:6,brillo:.4})
  for(let i=0;i<5;i++){const x=.62-i*.40,y=1.60+(i%2)*.30;for(let k=0;k<8;k++)f.pon(new T.TorusGeometry(.125,.045,8,5,PI/4),k%2?'#fffdf4':cols[i%5],{x,y,z:-.20,rz:k*PI/4,brillo:.7})}
  for(let i=0;i<6;i++){const x=-.95-(i%3)*.32,y=1.32+floor(i/3)*.40;for(let k=0;k<6;k++)f.pon(new T.SphereGeometry(.145,5,10,k*PI/3,PI/3),k%2?'#fffdf4':cols[(i+k)%5],{x,y,z:-.09,rx:.5,rz:i,brillo:.9})}
  for(let i=0;i<9;i++)en(-.62-(i%5)*.27,.675,.10+floor(i/5)*.0,0,()=>{});for(let i=0;i<5;i++)for(let k=0;k<3;k++){const x=-.72-i*.25;f.caja(cols[(i+k)%5],x,.69+k*.034,.06,.21,.03,.32,{r:.012});}
  cartelon(.15,.52,.292,235,{w:.34});cartelon(1.3,.44,.292,990,{w:.34});cartelon(-1.2,.52,.292,590,{w:.34})
 })
 // Gorras, chanclas y gafas en la pared del rincón.
 en(11.02,0,5.62,-PI/2,()=>{f.caja('#1f8fd0',0,1.62,.02,2.45,1.75,.03,{r:.01});f.caja('#fff6dc',0,1.60,.035,2.35,1.62,.02);for(let i=0;i<5;i++)for(let k=0;k<2;k++){const x=-.94+i*.47,y=1.28-k*.42,cc=[rojo,'#1f8fd0',amarillo,'#2fa36b','#e85f9a'][(i+k*2)%5];f.caja(acero,x,y+.17,.07,.012,.012,.09,{brillo:1});for(const s of [-1,1]){f.bola(cc,x+s*.055,y,.075,.045,.13,.012,{n:14,brillo:.2});f.tubo('#fffdf4',[[x+s*.055-.032,y-.01,.085],[x+s*.055,y+.07,.115],[x+s*.055+.032,y-.01,.085]],.006,{n:8,k:5})}}for(let i=0;i<5;i++){const x=-.94+i*.47,cc=[azul,'#fffdf4',rojo,'#2fa36b',amarillo][i];f.bola(cc,x,1.86,.12,.13,.10,.12,{n:16});f.bola(cc,x,1.81,.23,.10,.012,.10,{n:14});f.bola(i===1?rojo:'#fffdf4',x,1.96,.12,.014,.01,.014,{n:7})}f.plano(rotulo('estiu',420,76,'GORRES · XANCLES','#1f8fd0','#fff'),0,2.33,.055,1.8,.29);for(const [x,q] of [[-.70,390],[.70,295]])cartelon(x,.68,.06,q,{w:.3})})
 // Mesa de muestras, con su mantel.
 en(8.29,0,5.42,PI,()=>{const zt=pinta('mantel',240,60,(w,h)=>{for(let i=0;i<12;i++)rect(i*20,0,20,h,i%2?'#fffdf4':'#1f6fc4')});f.caja('#fffdf4',0,.785,0,1.9,.026,.44,{r:.006});f.plano(zt,0,.69,.222,1.9,.2);for(let i=0;i<12;i++)f.bola(i%2?'#fffdf4':'#1f6fc4',-1.9/2+(i+.5)*1.9/12,.592,.222,.079,.03,.004,{n:10});for(const s of [-1,1])for(const q of [-1,1])f.caja('#fff',s*.86,.40,q*.17,.05,.74,.05,{zona:veta})})

 // ——— Prensa y recuerdos ———
 const portadas=[['ONES',rojo,'sol'],['MOTS','#23262b','estrella'],['CUINA',verde,'tomate'],['MAR','#1f8fd0','pez'],['VIATGES','#f58a1f','ballena'],['CROMOS','#7a3d8c','estrella'],['JOCS',amarillo,'aros'],['HORT','#6aa23a','fresa']]
 const zp=portadas.map(([t,c,d],i)=>pinta('m_'+t,110,150,(w,h)=>{rect(0,0,w,h,'#fdf7e6');rect(0,0,w,h*.27,c);letra(t,w/2,h*.15,h*.2,'#fff',{ancho:w*.88});rect(6,h*.31,w-12,h*.52,['#bfe3f2','#ffe9b8','#fbd3de','#d9ecc0'][i%4]);D[d](w/2,h*.58,w*.24);rect(8,h*.88,w*.55,4,'#9aa');rect(8,h*.93,w*.4,4,'#9aa')}))
 const vistas=Array.from({length:6},(_,i)=>pinta('v'+i,120,84,(w,h)=>{const s=[['#8fd3f0','#e9d29a'],['#ffb870','#23506b'],['#9adcf5','#3f8a4a'],['#6fc3e8','#e9d29a'],['#ffcf8a','#7a3d5c'],['#aee3f5','#c9a56a']][i];rect(0,0,w,h,'#fff');rect(4,4,w-8,h-8,s[0]);rect(4,h*.6,w-8,h*.4-4,i%2?'#2b78b5':s[1]);if(i%3===0)D.ballena(w*.42,h*.60,24,'#1d4f9c');else if(i%3===1)D.sol(w*.7,h*.35,14);else for(const x of [.3,.55,.78]){rect(w*x-2,h*.3,4,h*.4,'#7a5233');punto(w*x,h*.3,17,'#2f7a3c',8)}letra('La Ballena Alegre',w/2,h*.86,13,'#fff',{tipo:'Mano,cursive',peso:400,borde:'#0006'})}))
 en(.472,0,6.12,PI,()=>{
  const w=4.4;f.caja('#fff',0,.40,0,w,.62,.62,{zona:veta,r:.01});f.caja('#5b4632',0,.12,0,w-.06,.1,.56);f.caja('#fff',0,.73,0,w+.03,.03,.66,{zona:veta,brillo:.45})
  for(let r=0;r<3;r++)f.caja('#fff',.95,.86+r*.24,-.05-r*.12,2.4,.018,.10,{zona:veta});f.caja('#fff',.95,1.2,-.33,2.45,.9,.02,{zona:veta})
  for(let r=0;r<3;r++)for(let i=0;i<11;i++)f.plano(zp[(i+r*3)%8],-.14+i*.218,.975+r*.24,-.02-r*.12,.165,.225,{rx:-.28,rz:.02*((i*7)%3-1),brillo:.35})
  // Postalero giratorio
  en(-1.75,.75,.0,0,()=>{f.cil(acero,0,.42,0,.012,.86,{brillo:1});f.cil(acero,0,.01,0,.12,.02,{n:18,brillo:1});for(let c=0;c<4;c++)f.en(0,0,0,c*PI/2+.35,()=>{for(let i=0;i<5;i++)f.plano(vistas[(i+c*2)%6],0,.12+i*.155,.135,.18,.126,{rx:-.12});f.caja(acero,0,.42,.115,.02,.8,.01,{brillo:1})})})
  // Ballenas de recuerdo, en fila
  for(let i=0;i<5;i++)en(-1.18+i*.23,.745,.12,rnd(-.5,.2),()=>{const c=['#2b6fc2','#1f8fd0','#e0563a','#2b6fc2','#f3b21b'][i];f.bola(c,0,.055,0,.085,.058,.058,{n:14,brillo:.9});f.bola('#fffdf4',-.012,.035,0,.074,.04,.05,{n:12,brillo:.8});f.tubo(c,[[.07,.06,0],[.115,.075,0],[.13,.12,0]],.016,{n:6});for(const s of [-1,1])f.bola(c,.138,.13,s*.026,.012,.009,.03,{n:7,rx:s*.4});for(const s of [-1,1])f.bola('#fff',-.052,.068,s*.041,.01,.01,.006,{n:6})})
  f.plano(rotulo('prensa',420,76,'PRENSA · RECUERDOS',rojo,'#fff'),.95,1.78,-.3,2.0,.33);f.caja(rojo,.95,1.78,-.32,2.06,.37,.03,{r:.01})
  cartelon(-1.18+.46,.70,.336,350,{w:.24})
 })

 // ——— Cajas ———
 for(let j=0;j<3;j++)en(7.936,0,-2.613+j*2.176,0,()=>{
  const abierta=j===1
  f.caja('#1c242b',0,.13,0,3.2,.1,.70);f.caja('#fff',-.05,.50,0,3.25,.66,.76,{zona:veta,r:.01,brillo:.3});f.caja(azul,0,.90,0,3.40,.15,.86,{r:.03,brillo:.5});f.caja(acero,0,.985,0,3.42,.024,.88,{brillo:.95})
  for(const s of [-1,1])f.en(0,0,0,s>0?0:PI,()=>f.plano(rotulo('ballena',420,120,'La Ballena Alegre','#f3d9ac',azul,{tipo:'Mano,cursive',peso:400}),s*-.55,.52,.383,1.7,.42))
  // Cinta de goma, con lustre, y sus guías
  f.caja('#20272b',-.627,1.062,0,2.08,.05,.74,{r:.018,brillo:.55});for(let i=0;i<26;i++)f.caja('#2f383d',-1.62+i*.08,1.0875,0,.006,.002,.72)
  for(const s of [-1,1])f.caja(acero,-.627,1.078,s*.395,2.12,.05,.024,{r:.008,brillo:1})
  f.caja(acero,.484,1.072,0,.13,.034,.76,{brillo:1});f.caja('#101518',.484,1.0905,.14,.09,.003,.28,{brillo:1});f.caja('#ff3a2a',.484,1.0925,.14,.07,.002,.012,{luz:1.2})
  f.caja(acero,1.2,1.055,0,.94,.03,.74,{brillo:.9});for(let i=0;i<9;i++)f.cil('#dfe4e5',.80+i*.1,1.075,0,.018,.7,{rx:PI/2,n:8,brillo:1})
  // Registradora
  en(.70,1.06,-.27,0,()=>{f.caja('#d9d5c8',0,.09,0,.42,.16,.30,{r:.025,brillo:.3});f.caja('#c6c1b2',0,.21,.02,.38,.10,.24,{r:.02,rx:.4});for(let a=0;a<7;a++)for(let b=0;b<4;b++)f.caja(a>5?rojo:a>4?verde:'#f7f4ea',-.15+a*.05,.262-b*.018,-.04+b*.045,.036,.014,.030,{rx:.4,r:.004});f.caja('#fffdf4',-.12,.30,-.10,.07,.10,.004,{rx:-.3})})
  f.caja('#9aa3a6',.799,1.42,-.129,.03,.46,.03,{brillo:.8});f.caja('#23292d',.799,1.703,-.129,.06,.17,.36,{r:.012})
  // Farola con el número: encendida solo en la que cobra.
  f.cil(blanco,.91,1.9,.357,.022,1.8,{n:10,brillo:.4});f.caja(abierta?'#fff6c8':'#d8d6cc',.91,2.62,.357,.30,.30,.30,{r:.03,luz:abierta?.7:0});const zn=pinta('n'+j,90,90,(w,h)=>{rect(0,0,w,h,abierta?'#fff3b8':'#dcd9cf');letra(3-j,w/2,h*.54,h*.86,abierta?rojo:'#8b8a83')});for(let c=0;c<4;c++)f.en(.91,2.62,.357,c*PI/2,()=>f.plano(zn,0,0,.1512,.26,.26,{luz:abierta?.5:0}))
  if(!abierta){f.caja(rojo,-.35,1.16,0,.04,.14,.70,{r:.01});f.plano(rotulo('cerrada',300,62,'CAJA CERRADA',rojo,'#fff'),-.372,1.17,0,.62,.12,{ry:-PI/2});f.tubo(rojo,[[-1.6,1.0,.42],[-1.0,.90,.44],[-.4,1.0,.42]],.012,{n:12})}
  else{for(let i=0;i<2;i++)f.pon(new T.CylinderGeometry(.017,.017,.6,3),amarillo,{x:-1.5+i*.16,y:1.1,z:0,rx:PI/2,brillo:.5})}
  // Tentaciones: chicles, chocolatinas y pilas en la cabecera.
  en(-1.80,0,0,-PI/2,()=>{f.caja('#fff',0,.72,-.05,.66,1.22,.05,{zona:veta});f.plano(rotulo('dolços',220,60,'DOLÇOS','#e8415e','#fff'),0,1.27,-.02,.56,.15);for(let r=0;r<5;r++){const y=.42+r*.165;f.caja(acero,0,y,.03,.62,.012,.15,{brillo:.8});for(let i=0;i<6;i++){const c=[rojo,amarillo,'#2fa36b','#1f8fd0','#e8415e','#f58a1f'][(i+r*2+j)%6];for(let k=0;k<3;k++)f.caja(c,-.26+i*.104,y+.045+k*.008,.06-k*.042,.085,.075,.016,{rx:-.3,r:.004,brillo:.7});f.caja('#fffdf4',-.26+i*.104,y+.05,.071,.06,.024,.002,{rx:-.3})}}})
  // Bolsas de plástico en su gancho
  en(1.52,1.07,.24,0,()=>{f.caja(acero,0,.13,0,.02,.26,.02,{brillo:1});for(let i=0;i<4;i++)f.caja('#f7f8f4',.018+i*.008,.09,0,.005,.24,.24,{brillo:.7});f.plano(rotulo('bolsa',150,150,'','#f7f8f4',azul),.05,.09,0,.2,.2,{ry:PI/2})})
 })
 // Torre de cestas junto a la entrada, con asas.
 for(let j=0;j<2;j++)en(6.441+j*.554,.09,-4.795,0,()=>{for(let i=0;i<7;i++){const y=.06+i*.075;f.caja(j?rojo:'#1d6fb8',0,y,0,.46,.022,.36,{r:.008,brillo:.4});for(const s of [-1,1]){f.caja(j?rojo:'#1d6fb8',s*.225,y+.03,0,.012,.05,.35,{brillo:.4});f.caja(j?rojo:'#1d6fb8',0,y+.03,s*.175,.45,.05,.012,{brillo:.4})}}for(const s of [-1,1])f.tubo('#23292d',[[-.2,.58,s*.05],[-.1,.66,s*.02],[.1,.66,s*.02],[.2,.58,s*.05]],.009,{n:8})})
 // Felpudos y papelera
 for(const [x,z] of [[4.203,6.35],[salidaPatio,-6.35]]){f.caja('#33403f',x,.092,z,2.2,.014,1.1);for(let k=0;k<22;k++)f.caja('#47595a',x-1.04+k*.099,.101,z,.04,.006,1.04)}
 // Extintor, corcho con anuncios y plantas
 en(3.02,0,-6.9,0,()=>{f.plano(pinta('corcho',300,200,(w,h)=>{rect(0,0,w,h,'#8a5a30');rect(8,8,w-16,h-16,'#c99a5e');for(let i=0;i<9;i++){g.save();g.translate(44+(i%5)*53,54+floor(i/5)*84);g.rotate(.1*sin(i*5));rect(-22,-30,44,58,['#fff','#ffe98a','#cfeaf5','#fbd3de'][i%4]);for(let k=0;k<5;k++)rect(-16,-20+k*8,20+(k*7+i*5)%14,3,'#8893a0');punto(0,-26,4,rojo);g.restore()}}),-1.0,1.62,.02,.9,.6)})

 // ——— Rótulo ———
 // Letras amarillas con remates, pegadas al cristal de encima de la puerta.
 const grupo=new T.Group();grupo.name='Colmado'
 {const cv=document.createElement('canvas');cv.width=1536;cv.height=220;const q=cv.getContext('2d');q.textAlign='center';q.textBaseline='middle';q.font='900 190px Georgia,"Times New Roman",serif';const w=q.measureText('SUPERMERCADO').width;q.translate(768,116);q.scale(1490/w,1);q.lineJoin='round';q.lineWidth=16;q.strokeStyle='#8a5a00';q.strokeText('SUPERMERCADO',0,0);q.fillStyle='#ffd21c';q.fillText('SUPERMERCADO',0,0)
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const cara=new T.MeshBasicMaterial({map,alphaTest:.5,transparent:false}),canto=new T.MeshBasicMaterial({map,alphaTest:.5,color:'#9a6a10',side:T.DoubleSide})
  for(let i=0;i<4;i++){const m=new T.Mesh(new T.PlaneGeometry(3.25,.465),i===3?cara:canto);m.position.set(4.203,2.925,7.262+i*.013);grupo.add(m)}}
 for(const s of [-1,1])f.caja(blanco,4.203+s*1.72,2.925,7.24,.09,.62,.10,{r:.01});for(const y of [2.63,3.215])f.caja(blanco,4.203,y,7.24,3.53,.06,.10,{r:.01});f.caja('#2f4f56',4.203,2.925,7.238,3.4,.55,.02,{brillo:.9})
 f.caja(rojo,2.22,2.93,7.24,.17,.24,.13,{r:.02,brillo:.5});f.cil('#fff3d0',2.22,3.08,7.24,.035,.06,{n:12,brillo:.8})
 // ——— Montar las mallas ———
 const muebles=new T.Mesh(f.fin(),material);muebles.receiveShadow=true;muebles.name='Muebles del súper';grupo.add(muebles)
 const vidrio=new T.Mesh(v.fin(),cristal);vidrio.renderOrder=3;vidrio.name='Vitrinas';grupo.add(vidrio)
 const mallas=[],tono=new T.Color();let n=0
 for(const [clave,lista] of listas){
  const lejos=clave.endsWith('~'),id=lejos?clave.slice(0,-1):clave,q=formas.get(id)
  if(!q)throw Error('Falta la forma '+id)
  const m=new T.InstancedMesh(lejos?q.lejos:q.cerca,material,lista.length);m.name='Género · '+clave;m.receiveShadow=true
  lista.forEach(([M,l],i)=>{m.setMatrixAt(i,M);m.setColorAt(i,tono.setScalar(l))});m.computeBoundingSphere()
  if(!lejos&&q.lejos!==q.cerca)mallas.push([m,q]);grupo.add(m);n+=lista.length
 }
 // Se ve desde la calle a través de los cristales: no se apaga con la caja.
 grupo.position.copy(tienda.position);grupo.rotation.copy(tienda.rotation);scene.add(grupo)
 // Fijar solo el mobiliario y los envases. La raíz sigue recorriendo a
 // los clientes que se añaden después. Los envases pueden cambiar de malla.
 grupo.updateMatrixWorld(true)
 grupo.traverse(o=>{o.matrixAutoUpdate=false;if(o!==grupo)o.matrixWorldAutoUpdate=false})
 const esquina=crearRincon(scene,{lamina,pinta,P,rnd,material})
 lamina.pintar();document.fonts?.ready.then(()=>Promise.all([document.fonts.load('900 40px Rotulo'),document.fonts.load('400 30px Mano'),document.fonts.load('700 20px Letra')])).then(()=>lamina.pintar())

 // ——— Gente ———
 // Detrás del mostrador hay tarima: se la ve de pecho para arriba.
 const gente=[{a:crearExtra(9,'pizzeria'),x:-6.1,y:.17,z:-5.52,ry:0,tipo:'sirve'}]
 for(const [i,x,z,ry] of [[4,-5.15,-3.93,PI-.12],[7,-8.75,-3.95,PI+.1],[2,-4.62,4.62,-.25],[8,2.05,.92,.2]])gente.push({a:crearExtra(i),x,z,ry,tipo:'compra',i})
 for(const q of gente){q.a.root.position.set(q.x,SUELO+(q.y||0),q.z);q.a.root.rotation.y=q.ry;grupo.add(q.a.root)}
 const giro=a=>atan2(sin(a),cos(a))
 let cerca=null
 function actualizar(t,dt,p,camera){
  const c=X.copy(camera.position).applyMatrix4(local),u=Y.set(p.x,0,p.z).applyMatrix4(local)
  const d=hypot(max(0,abs(c.x)-11),max(0,abs(c.z)-7)),k=d<5
  grupo.visible=d<62;esquina.visible=d<90;if(!grupo.visible)return
  if(k!==cerca){cerca=k;for(const [m,q] of mallas)m.geometry=k?q.cerca:q.lejos}
  const px=u.x,pz=u.z
  gente.forEach((q,i)=>{
   const l=hypot(px-q.x,pz-q.z),mira=l<2.6&&l>.05,rumbo=giro(atan2(px-q.x,pz-q.z)-q.ry),ve=mira&&abs(rumbo)<1.75
   const ritmo=t*.31+i*1.9,habla=q.tipo==='sirve'?sin(ritmo*2)>.1:i===1&&sin(ritmo*2)<-.2
   q.a.root.visible=d<16
   if(d<16)q.a.update(t,dt,{detalle:l<5?1:0,lookYaw:ve?max(-.8,min(.8,rumbo)):.42*sin(ritmo),lookPitch:ve?0:.14+.12*sin(ritmo*1.7),action:habla?'talk':'idle'})
  })
 }
 return {grupo,actualizar,gente,cuenta:n,lamina,envases,material}
}
