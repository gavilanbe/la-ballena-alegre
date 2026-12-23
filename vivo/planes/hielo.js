// El hielo de Aina: del súper al carrito de granizados con un bloque que se derrite.
// Por la sombra aguanta; al sol se queda en nada. Y luego, a darle a la manivela.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {monigote} from '../monigotes.js'
import {TRASTOS as O} from '../dibujos.js'
import {COLOR as C,cielo,suelo,sol,pino} from '../fondos.js'
import {add} from '../../fisica.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,PI,random,pow}=Math,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
const AINA=20,ARCON={x:214.0,z:216.45},CARRO={x:234.45,z:389.7,g:-PI/2},SABORES=[['Fresa','#ff4f6d','#ff9aa8'],['Limón','#ffd23a','#fff0a0'],['Azul','#3aa0f0','#a6dcff']]
let j=null
// El bloque se redondea y encoge: cada punto sale de su dirección y de cuánto queda.
function bloque(){
 const g=new T.BoxGeometry(1,1,1,9,7,7),p=g.attributes.position,D=[];for(let i=0;i<p.count;i++)D.push(new T.Vector3().fromBufferAttribute(p,i).normalize())
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.09,metalness:.02,transparent:true,opacity:.90});mat.customProgramCacheKey=()=>'hielo2';mat.onBeforeCompile=q=>{q.vertexShader='varying vec3 vH;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position;')
  q.fragmentShader='varying vec3 vH;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 q=abs(vH)/vec3(.185,.115,.125);float m=max(q.x,max(q.y,q.z));vec2 r=m==q.x?q.yz:m==q.y?q.xz:q.xy;float nube=1.-smoothstep(.20,1.0,length(r)+.16*sin(vH.x*41.+vH.y*33.)*sin(vH.z*37.+1.));
    float g=abs(sin(vH.x*17.+vH.y*29.+2.2*sin(vH.z*21.+vH.x*9.))),g2=abs(sin(vH.z*23.-vH.y*19.+1.8*sin(vH.x*25.)));float raya=(1.-smoothstep(.0,.055,g))*.8+(1.-smoothstep(.0,.04,g2))*.6;
    diffuseColor.rgb=mix(vec3(.42,.76,.93),vec3(.93,.985,1.),clamp(nube*.85+raya*.75,0.,1.));diffuseColor.a=mix(.80,.97,clamp(nube+raya,0.,1.));}`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float b=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));totalEmissiveRadiance+=vec3(.60,.86,1.)*(b*b*.50+.05);}')}
 const m=new T.Mesh(g,mat);m.castShadow=true;m.name='Bloque de hielo';let ya=-1
 m.queda=k=>{if(abs(k-ya)<.006)return;ya=k;const n=mez(2.3,9,pow(k,.8)),e=mez(.34,1,pow(k,.42)),A=.185*e,B=.115*e,E=.125*e;for(let i=0;i<p.count;i++){const d=D[i],r=pow(pow(abs(d.x),n)+pow(abs(d.y),n)+pow(abs(d.z),n),-1/n)*(1+.035*(1-k)*sin(d.x*9+d.y*7)*sin(d.z*8+1));p.setXYZ(i,d.x*r*A,d.y*r*B,d.z*r*E)}p.needsUpdate=true;g.computeVertexNormals()};m.queda(1);return m}
function letrero(txt,w,h,fondo,color,tam){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=fondo;x.fillRect(0,0,w,h);x.fillStyle=color;x.font=`900 ${tam}px Rotulo, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+tam*.04);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,roughness:.7})}
function montar(M){
 const {K}=M,lustre=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,side:T.DoubleSide}),caja=(s,w,h,d,c,x,y,z)=>s(new T.BoxGeometry(w,h,d),c,x,y,z)
 // El arcón, delante del súper
 const arcon=new T.Group();arcon.name='Arcón del hielo';M.poner(arcon,ARCON.x,ARCON.z)
 arcon.add(M.prop('Arcón',({sumar})=>{caja(sumar,1.10,.70,.04,'#f4f7f8',0,.42,.27);caja(sumar,1.10,.70,.04,'#e6ecee',0,.42,-.27);for(const s of [-1,1])caja(sumar,.04,.70,.58,'#e9eff1',s*.53,.42,0);caja(sumar,1.06,.04,.54,'#dfe7ea',0,.09,0);caja(sumar,1.14,.05,.62,'#2f86c4',0,.095,0);for(const s of [-1,1])for(const q of [-1,1])sumar(new T.CylinderGeometry(.03,.03,.07,8),'#3a3f4a',s*.48,.035,q*.22);for(let i=0;i<9;i++)sumar(new T.BoxGeometry(.20,.13,.17),i%2?'#d9f2fc':'#c4e8f8',-.40+(i%5)*.20,.50+(i>4?.10:0),i%2?-.10:.10);sumar(new T.TorusGeometry(.02,.006,5,10),'#8d99a5',.50,.60,.295)},lustre))
 const cartel=new T.Mesh(new T.PlaneGeometry(.80,.34),letrero('HIELO',400,170,'#f4f7f8','#2076b8',128));cartel.position.set(0,.44,.292);arcon.add(cartel)
 const tapa=new T.Group();tapa.position.set(0,.785,-.28);tapa.add(M.prop('Tapa del arcón',({sumar})=>{caja(sumar,1.12,.055,.60,'#fbfdfd',0,.02,.29);caja(sumar,.30,.03,.03,'#2f86c4',0,.035,.60);caja(sumar,1.0,.008,.48,'#cfe6f0',0,-.010,.29)},lustre));arcon.add(tapa);add(ARCON.x,ARCON.z,1.14,.64,0,.80)
 // El carrito
 const carro=new T.Group();carro.name='Carrito de granizados';M.poner(carro,CARRO.x,CARRO.z,0,CARRO.g)
 carro.add(M.prop('Carrito',({sumar,tubo})=>{for(let i=0;i<9;i++)caja(sumar,.134,.46,.50,i%2?'#fff6e6':'#ef5a48',-.536+i*.134,.55,0);caja(sumar,1.28,.045,.60,'#fffaf0',0,.80,0);caja(sumar,1.30,.02,.62,'#2fae9f',0,.775,0);caja(sumar,1.22,.05,.52,'#c94536',0,.31,0)
  for(const s of [-1,1]){sumar(new T.TorusGeometry(.20,.022,8,26),'#4a4f5c',s*.40,.22,.285);for(let i=0;i<6;i++){const a=i*PI/3;tubo('#ffd36a',.007,[s*.40,.22,.285],[s*.40+cos(a)*.19,.22+sin(a)*.19,.285],5)}sumar(new T.SphereGeometry(.03,10,8),'#ffd36a',s*.40,.22,.295)}
  tubo('#d9dfe4',.014,[.64,.70,-.18],[.88,.86,-.18],8);tubo('#d9dfe4',.014,[.64,.70,.18],[.88,.86,.18],8);tubo('#ef5a48',.018,[.88,.86,-.20],[.88,.86,.20],8)
  tubo('#f2efe6',.017,[.56,.80,-.20],[.56,2.05,-.20],8)
  // Picadora
  caja(sumar,.30,.05,.30,'#c43f36',-.34,.85,-.02);tubo('#c43f36',.026,[-.44,.85,-.10],[-.44,1.24,-.10],8);tubo('#c43f36',.026,[-.24,.85,-.10],[-.24,1.24,-.10],8);sumar(new T.CylinderGeometry(.145,.10,.15,18,1,true),'#d8574b',-.34,1.27,-.03);sumar(new T.CylinderGeometry(.10,.09,.05,18),'#8f2d27',-.34,1.185,-.03);tubo('#c43f36',.020,[-.34,1.10,-.06],[-.55,.985,-.06],8);sumar(new T.CylinderGeometry(.034,.034,.09,12).rotateX(PI/2),'#a8342d',-.55,.985,-.04)},lustre))
 const rotulo=new T.Mesh(new T.PlaneGeometry(.86,.20),letrero('GRANIZADOS',560,130,'#fff6e2','#d23f33',84));rotulo.position.set(0,.62,.256);carro.add(rotulo)
 const sombrilla=M.prop('Sombrilla del carrito',({sumar})=>{for(let i=0;i<10;i++){const g=new T.ConeGeometry(.86,.30,10,1,true,i*PI/5,PI/5);sumar(g,i%2?'#fff6e6':'#ef5a48',.56,2.02,-.20)}sumar(new T.SphereGeometry(.03,8,6),'#ffd36a',.56,2.19,-.20)},new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide,flatShading:true}));carro.add(sombrilla)
 const tarros=SABORES.map(([n,c],i)=>{const g=new T.Group(),x=.02+i*.20;g.position.set(x,.822,-.02);g.add(M.prop('Jarabe '+n,({sumar})=>{sumar(new T.CylinderGeometry(.060,.060,.20,16),c,0,.112);sumar(new T.CylinderGeometry(.035,.050,.03,14),'#e9eef0',0,.262);sumar(new T.SphereGeometry(.018,8,6),'#ffd36a',0,.285);sumar(new T.CylinderGeometry(.010,.010,.07,8).rotateX(PI/2),'#c9ced4',0,.045,.085);sumar(new T.CylinderGeometry(.008,.008,.03,8),'#c9ced4',0,.032,.118)},lustre));const v=M.prop('Vidrio',({sumar})=>sumar(new T.CylinderGeometry(.070,.070,.235,18),'#ffffff',0,.12),M.cristal,false);v.renderOrder=3;g.add(v);carro.add(g);return g})
 const manivela=new T.Group();manivela.position.set(-.55,.985,.035);manivela.add(M.prop('Manivela',({tubo,sumar})=>{sumar(new T.TorusGeometry(.118,.014,8,26),'#3a3f4a');for(let i=0;i<3;i++){const a=i*PI/1.5;tubo('#3a3f4a',.009,[0,0,0],[sin(a)*.112,cos(a)*.112,0],6)}tubo('#8d99a5',.013,[0,0,-.06],[0,0,.012],8);sumar(new T.SphereGeometry(.024,10,8),'#ffd36a',0,0,.012);tubo('#e2b04a',.019,[0,.118,.005],[0,.118,.105],10)},lustre));carro.add(manivela)
 const vaso=new T.Group();vaso.position.set(-.34,.876,-.03);const vidrio=M.prop('Vaso',({sumar})=>sumar(new T.CylinderGeometry(.052,.038,.135,18,1,true),'#ffffff',0,.068),M.cristal,false);vidrio.renderOrder=4;const nieve=new T.Mesh(new T.CylinderGeometry(1,.80,1,18,3),new T.MeshStandardMaterial({vertexColors:false,color:0xf4fbff,roughness:.75}));const copete=new T.Mesh(new T.SphereGeometry(.050,16,8,0,2*PI,0,PI/2),nieve.material);const pajita=M.prop('Pajita',({tubo})=>{tubo('#ff7a9a',.0062,[.012,.03,0],[.030,.205,0],7);tubo('#fff2f4',.0064,[.022,.13,0],[.0255,.155,0],7)});pajita.visible=false;vaso.add(nieve,copete,vidrio,pajita);carro.add(vaso);add(CARRO.x,CARRO.z,1.36,.66,CARRO.g,1.2)
 const b=bloque();b.visible=false;K.scene.add(b)
 // Gotas que quedan un rato en el suelo
 const N=54,charcos=new T.InstancedMesh(new T.CircleGeometry(1,12).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x1c2a33,transparent:true,opacity:.17,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),N);charcos.frustumCulled=false;charcos.renderOrder=2;charcos.name='Gotas del hielo';const cero=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<N;i++)charcos.setMatrixAt(i,cero);charcos.visible=false;K.scene.add(charcos)
 const q={M,K,arcon,tapa,carro,tarros,manivela,vaso,nieve,copete,pajita,b,charcos,gotas:Array.from({length:N},()=>({t:99})),ig:0,sabor:0,abre:0};nivel(q,0);return q}
function nivel(q,k,color){q.nieve.visible=k>.01;q.nieve.scale.set(mez(.038,.050,k)*.96,max(.001,.118*k),mez(.038,.050,k)*.96);q.nieve.position.y=.008+.059*k;q.copete.visible=k>.92;q.copete.position.y=.122;q.copete.scale.set(1,max(.05,(k-.92)/.08*1.0),1);if(color)q.nieve.material.color.set(color)}
function gota(x,z,r){const o=j.gotas[j.ig=(j.ig+1)%j.gotas.length];Object.assign(o,{x,z,r,t:0,y:j.M.suelo(x,z)+.012});j.charcos.visible=true}
const mm=new T.Matrix4()
function secar(dt){if(!j.charcos.visible)return;let vivas=0;j.gotas.forEach((o,i)=>{if(o.t>12)return;o.t+=dt;const k=min(1,o.t*8)*(1-suave((o.t-7)/5));mm.makeScale(o.r*k,1,o.r*k*.85).setPosition(o.x,o.y,o.z);j.charcos.setMatrixAt(i,mm);vivas++});j.charcos.instanceMatrix.needsUpdate=true;if(!vivas)j.charcos.visible=false}
const cara={ceja:0,contenta:0,aprieta:0,cierra:0,pasma:0,tuerce:0,risa:0}
const pon=(o,k,dt)=>{for(const n in cara)cara[n]=j.M.hacia(cara[n],o[n]||0,k,dt)}

// Sacarlo del arcón
function crearSaca(M,r){
 const {K}=M,s={t:0},x0=K.p.x,z0=K.p.z,px=ARCON.x+.05,pz=ARCON.z+.66;let m=null
 return {s,cine:true,despeja:1,tecla(){},
  avanzar(dt){const t=s.t+=dt,u=suave(t/.45);K.p.x=mez(x0,px,u);K.p.z=mez(z0,pz,u);K.p.y=M.suelo(K.p.x,K.p.z);if(t<.45)K.anda(1.4,dt);K.rumbo+=M.vuelta(PI-K.rumbo)*(1-exp(-11*dt))
   const ab=suave((t-.45)/.35)*(1-suave((t-1.75)/.35));j.tapa.rotation.x=-1.25*ab;if(t>.5&&!s.a){s.a=true;M.sonar('puertaNevera');M.sonar('hielo',{delay:.2});M.motas({x:ARCON.x,y:M.suelo(px,pz)+.82,z:ARCON.z+.1},{n:22,color:['#ffffff','#e4f5fc'],vel:.35,sube:.25,cae:.25,roza:1.4,dur:1.7,tam:.09,crece:2.6,ancho:.4,alfa:.5})}
   if(t>.95&&!j.b.visible){j.b.visible=true;j.b.queda(1);M.sonar('hielo',{tono:.8})}
   const c=suave((t-.6)/.35),l=suave((t-1.0)/.5),y=mez(.72,.64,l),z=mez(.52,.33,l);pon(t<1?{aprieta:.6,ceja:.2}:{pasma:t<1.5?.5:0,aprieta:.4,ceja:.6},12,dt)
   M.cuerpo({agacha:.10*c*(1-l)+.05*l,inclina:.40*c*(1-l)-.09*l,nuca:.05*l,fondo:-.02*l,cara,mano:q=>({k:c,x:q*.195,y,z,rx:-1.45,rz:q*.95,forma:'borde',fuera:.9,alza:-.4})});if(j.b.visible)M.entreManos('yo',j.b,{alto:.0,lejos:.035})
   if(t>1.95){K.soltar();r.e.datos.m=1;r.suma();j.t0=K.t;M.dice('yo','¡Qué fríooo!',{dur:1.2});r.guarda()}return 'idle'},
  encuadrar(q,dt){const y=M.suelo(px,pz),alto=K.camera.aspect<1;M.camara([px+(alto?1.5:1.9),y+1.35,pz+(alto?1.9:1.2)],[px-.05,y+.80,pz-.30],{fov:alto?50:42,dt,k:5})},
  cerrar(){K.lente();j.tapa.rotation.x=0;if(r.e.n<1){M.quitar(j.b);j.b.visible=false;M.cuerpo(null)}}}
}
// En el carrito: picar, elegir el jarabe y el primer sorbo
function crearPica(M,r){
 const {K}=M,s={fase:'pon',t:0,giro:0,vel:0,k:0,i:j.sabor},esc=j.escena||=crearEscena(K,{clase:'jHielo',salir(){}}),F=[sin(CARRO.g),cos(CARRO.g)],L=[cos(CARRO.g),-sin(CARRO.g)],mundo=(x,y,z,v=new T.Vector3())=>j.carro.localToWorld(v.set(x,y,z)),ray=new T.Raycaster(),pt=new T.Vector2(),w=new T.Vector3(),x0=K.p.x,z0=K.p.z,P=mundo(-1.05,0,-.01),m0=r.e.datos.m
 const pasa=f=>{s.fase=f;s.t=0},elige=()=>{j.sabor=s.i;pasa('echa');M.sonar('pegatina');M.gesto(AINA,'aplaude',1.2);M.dice(AINA,['¡De fresa!','¡Limón, limón!','¡El azul! Nadie sabe de qué es.'][s.i],{dur:1.5})}
 function pulsa(q){s.ap=true;if(s.fase==='sabor'&&s.t>.35){if(q){pt.set(q.x,q.y);ray.setFromCamera(pt,K.camera);const h=ray.intersectObjects(j.tarros,true)[0];if(h){let o=h.object;while(!j.tarros.includes(o))o=o.parent;s.i=j.tarros.indexOf(o)}}elige()}}
 return {s,escena:esc,despeja:1.4,
  abrir(){esc.abrir({pulsa,suelta(){s.ap=false},mueve(q){if(s.fase!=='sabor')return;pt.set(q.x,q.y);ray.setFromCamera(pt,K.camera);const h=ray.intersectObjects(j.tarros,true)[0];if(h){let o=h.object;while(!j.tarros.includes(o))o=o.parent;const n=j.tarros.indexOf(o);if(n!==s.i){s.i=n;M.sonar('tarro',{tono:.95+.12*n,fuerza:.5})}}},tecla:t=>{if(s.fase==='sabor'&&/^(ArrowLeft|KeyA|ArrowRight|KeyD)$/.test(t)){s.i=(s.i+(/Left|KeyA/.test(t)?2:1))%3;M.sonar('tarro',{tono:.95+.12*s.i,fuerza:.6})}else if(/^(Space|Enter|KeyE)$/.test(t))pulsa(null)},levanta(){s.ap=false}});M.desdeAqui()},
  tecla:t=>esc.tecla(t),
  avanzar(dt){
   const p=K.p,t=s.t+=dt;K.rumbo+=M.vuelta((s.fase==='bebe'?CARRO.g+.35:CARRO.g+PI/2)-K.rumbo)*(1-exp(-(s.fase==='bebe'?6:10)*dt));j.tarros.forEach((o,i)=>{const k=s.fase==='sabor'&&i===s.i?1:0;o.k=M.hacia(o.k||0,k,14,dt);o.scale.setScalar(1+.16*o.k+.03*o.k*sin(K.t*9));o.position.z=-.02+.07*o.k})
   esc.ensenaSi({pica:'manten',sabor:'toca'}[s.fase]||null,dt)
   if(s.fase==='pon'){const u=suave(t/.5);p.x=mez(x0,P.x,u);p.z=mez(z0,P.z,u);p.y=M.suelo(p.x,p.z);if(t<.5)K.anda(1.5,dt);if(t>.55&&!s.v){s.v=true;M.cuerpo(null);M.vuela(j.b,v=>mundo(-.34,1.42,-.03,v),{dur:.38,alto:.24,al(){j.b.rotation.set(0,CARRO.g+.3,0);M.sonar('hielo',{tono:.7});M.golpe(.02);pasa('pica')}})}}
   else if(s.fase==='pica'){s.vel=M.hacia(s.vel,s.ap?9.5:0,s.ap?4:7,dt);const a=s.vel*dt;s.giro+=a;s.k=min(1,s.k+a/27);j.manivela.rotation.z=-s.giro;nivel(j,s.k);j.b.queda(max(.02,m0*(1-s.k)));mundo(-.34,1.42-.13*s.k+.006*sin(s.giro*7)*s.vel/9,-.03,j.b.position);j.b.rotation.set(.10*sin(s.giro*.9),CARRO.g+.3+s.giro*.16,.08*cos(s.giro*.7))
    if((s.son=(s.son||0)-a)<0){s.son=1.15;M.sonar('hielo',{tono:.75+.5*s.k+.1*random(),fuerza:.55});M.sonar('palada',{tono:1.5,fuerza:.35});M.motas(mundo(-.34,1.14,-.03,w),{n:7,color:['#ffffff','#dff4fd'],vel:.10,sube:.02,cae:3.4,roza:.6,dur:.42,tam:.010,crece:1,suave:.2,ancho:.035,alfa:1})}
    if(s.k>=1){j.b.visible=false;M.sonar('palote',{tono:1.1});pasa('sabor');M.dice(AINA,'¿De qué lo quieres?',{dur:1.6})}}
   else if(s.fase==='echa'){const q=j.tarros[s.i],u=suave((t-.45)/1.0);q.rotation.z=.0;if(t<1.35){mundo(-.34,1.03,-.03,w);if(!s.ch){s.ch=true;M.vuela(q,v=>mundo(-.27,1.02,-.03,v),{dur:.34,alto:.06});M.sonar('chorrito',{delay:.35});M.sonar('chorrito',{delay:.8,tono:1.1})}if(t>.42){q.rotation.set(0,CARRO.g,1.75);M.motas(w,{n:2,color:SABORES[s.i][1],vel:.02,sube:.0,cae:4,roza:.4,dur:.18,tam:.009,crece:1,suave:0,ancho:.006,alfa:1})}}
     j.nieve.material.color.set('#f4fbff').lerp(new T.Color(SABORES[s.i][1]),.82*u);if(t>1.4&&!s.vv){s.vv=true;j.carro.attach(q);q.rotation.set(0,0,0);q.position.set(.02+s.i*.20,.822,-.02);j.pajita.visible=true;M.sonar('globito',{tono:1.3})}if(t>1.75){const h=M.mano('yo',0);M.vuela(j.vaso,v=>h.getWorldPosition(v),{dur:.30,alto:.12,al(){h.add(j.vaso);j.vaso.position.set(0,-.10,.045);j.vaso.rotation.set(PI*.62,0,0)}});pasa('bebe')}}
   else if(s.fase==='bebe'){if(t>.55&&!s.so){s.so=true;M.sonar('chorrito',{tono:.7})}if(t>1.25&&!s.fr){s.fr=true;M.sonar('hielo',{tono:1.5});M.dice('yo','¡La cabezaaa!',{dur:1.3});M.gesto(AINA,'risa',2);M.motas({x:p.x+sin(K.rumbo)*.3,y:p.y+.87,z:p.z+cos(K.rumbo)*.3},{n:9,color:'#ffffff',vel:.3,sube:.2,cae:-.1,dur:.9,tam:.05,crece:2.4,alfa:.55})}if(t>3.0){K.soltar();r.fin({oro:m0>=.70,marca:Math.round(m0*100)})}}
   cuerpo(dt);return 'idle'},
  encuadrar(q,dt){const alto=K.camera.aspect<1,b=s.fase==='bebe',f=b&&s.t>1.22&&s.t<2.5;
   const A=f?mundo(alto?-1.02:-.80,1.16,alto?1.9:1.45):b?mundo(alto?-.70:-.05,1.28,alto?3.7:2.75):s.fase==='sabor'||s.fase==='echa'?mundo(alto?.10:-.05,1.42,alto?2.4:1.75):mundo(alto?-.55:-.42,1.36,alto?2.6:1.95),B=f?mundo(alto?-1.10:-1.02,1.02,0):b?mundo(alto?-.66:-.08,.96,.1):s.fase==='sabor'||s.fase==='echa'?mundo(alto?.05:-.10,.99,0):mundo(alto?-.62:-.55,.98,0)
   const nuevo=f&&!s.corte;if(nuevo)s.corte=true;M.camara(A.toArray(),B.toArray(),{fov:f?(alto?44:38):alto?52:42,dt,k:nuevo?1e4:f?20:4})},
  cerrar(){esc.cerrar();M.cuerpo(null);K.lente();j.b.visible=false;M.quitar(j.vaso);j.carro.add(j.vaso);j.vaso.position.set(-.34,.876,-.03);j.vaso.rotation.set(0,0,0);nivel(j,0,'#f4fbff');j.pajita.visible=false;j.tarros.forEach((q,i)=>{if(q.parent!==j.carro)j.carro.add(q);q.position.set(.02+i*.20,.822,-.02);q.rotation.set(0,0,0);q.scale.setScalar(1)})}
 }
 function cuerpo(dt){
  const f=s.fase,t=s.t;pon(f==='pica'?{aprieta:.6*min(1,s.vel/5),tuerce:.3*min(1,s.vel/5),ceja:.2}:f==='sabor'?{ceja:.8,contenta:.8}:f==='echa'?{pasma:t<1.3?.35:0,contenta:.8,ceja:.6}:f==='bebe'?(t<1.25?{contenta:.9,cierra:t>.5?.6:0}:t<2.5?{cierra:1,aprieta:1.4,tuerce:1.2,ceja:-1.2,pasma:.25}:{contenta:1.4,risa:.6,ceja:.5}):{aprieta:.3},12,dt)
  if(f==='pon'){if(!s.v)llevar(M,dt);return}
  const a=s.giro,h=mundo(-.55+sin(a)*.118,.985+cos(a)*.118,.085,w),q=M.enMi(h.x,h.y,h.z),k=f==='pica'?suave(t/.25):f==='sabor'?1-suave(t/.25):0,b=f==='bebe'?suave(t/.45):0,fr=f==='bebe'?suave((t-1.2)/.14)*(1-suave((t-2.45)/.25)):0,ti=fr*.03*sin(K.t*46)
  M.cuerpo({agacha:.05*k*(1+sin(a))+.10*fr,inclina:.16*k+.05*k*sin(a)+.10*fr,giro:.06*k,tuerce:fr*.07*sin(K.t*41),ladea:ti+.04*k*cos(a),nuca:.14*fr-.05*b*(1-fr),cara,
   mano:s2=>{if(s2>0)return fr>.02?{k:fr,x:.075,y:1.20,z:.24,rx:-2.7,rz:-.5,forma:'abierta',fuera:.9,alza:.1}:k>.02?{k:k*.9,x:.16,y:.86,z:.30,rx:-1.35,forma:'abierta',fuera:.8}:null
    if(k>.02)return {k,x:q[0],y:q[1],z:q[2]-.03,rx:-1.5,forma:'barra',fuera:.8,alza:-.5};if(b>.02)return {k:b,x:mez(-.035,-.13,fr),y:mez(.93,.71,fr),z:mez(.34,.38,fr),rx:-1.95,forma:'vaso',fuera:.7,alza:-.5};return null}})}
}
// Cargar el bloque: echándose hacia atrás, con tiritonas
function llevar(M,dt){const {K}=M,t=K.t,fr=(t*.37)%1,ti=fr<.16?sin(t*52)*.022*sin(fr/.16*PI):0,m=j.R?.e.datos.m??1,e=mez(.7,1,pow(m,.42));M.cuerpo({agacha:.05,inclina:-.09+.03*sin(t*2),ladea:ti,nuca:.05,fondo:-.02,cara,mano:q=>({k:1,x:q*(.010+.185*e),y:.64+.008*sin(t*2),z:.33,rx:-1.45,rz:q*.95,forma:'borde',fuera:.9,alza:-.4})});M.entreManos('yo',j.b,{alto:0,lejos:.035})}
export default {
 id:'hielo',titulo:'Por la sombra',de:AINA,donde:'El bar de Poniente',picto:'hielo',semilla:71,meta:2,pasos:2,manual:true,repite:true,hora:'dia',
 puesto:{x:CARRO.x-.35,z:CARRO.z+1.08,rumbo:-PI/2-.3},llama:'¡Granizados! Bueno… casi.',
 pide:[{t:'Me he quedado sin hielo, y con este calor…',g:'abanica'},{t:'¿Me traes un bloque del súper? Ven por la sombra.',g:'senala'}],otra:[{t:'¿Otro viajecito? Hoy pega más el sol.',g:'visera'}],
 recuerda:(M,e)=>e.n?'¡Corre, por la sombra!':'El arcón está a la puerta del súper.',gesto:'viva',alegria:'aplaude',escribe:m=>'Llegó el '+m+' %',dato:e=>e.oro?'Casi sin derretir':'',medidor:e=>e.estado===1?(e.n?e.datos.m??1:1):1,
 icono:d=>O.hielo(d,32,33,1.08),
 paso:(d,i)=>i?d.en(32,34,1,d=>{d.forma('M-15 -12L15 -12L10 26L-10 26Z','#ff7a94').ovalo(0,-13,16,9,'#ffb3c0').linea('M4 -16L11 -31',{g:3,c:'#2fae9f'})}):O.hielo(d,32,34,.95),
 dibujo:d=>{cielo(d,C.cielo,.42);sol(d,272,40);pino(d,70,206,1.5);suelo(d,'#f3e2bd',.62);d.cera('M10 206Q80 188 176 204Q170 226 90 230Q20 228 10 206Z','#7d8a78',{base:.3})
  monigote(d,'yo',{x:132,y:214,h:114,cara:'cerrada',mi:[-22,-44],md:[22,-44]});d.forma('M104 146L160 146L160 174L104 174Z','#bfe8fa').linea('M104 146L112 138L168 138L160 146M168 138L168 166L160 174');d.linea('M112 182L110 190M134 180L133 190M152 182L154 191',{c:'#3aa0d8',g:2.2})
  monigote(d,AINA,{x:262,y:212,h:122,cara:'grito',mi:[-30,-60],md:[26,-62]});d.forma('M206 176L234 176L230 214L210 214Z','#fff6e6').forma('M196 142Q220 118 244 142Z','#ef5a48').linea('M220 142L220 176')},
 musica:{aire:'rumba',ritmo:116,acordes:'G C D G',timbre:'marimba',melodia:'D5 .5, G5 .5, B5 .5, A5 .5, G5 1, E5 .5, G5 .5, A5 .5, G5 .5, F#5 .5, A5 .5, G5 2'},
 siempre:true,preparar(M){j=montar(M)},
 empezar(M,e,r,vuelve){
  j.R=r;if(e.n>=2)e.n=1;if(!vuelve)e.datos={};if(vuelve&&e.n===1){j.b.visible=true;j.b.queda(e.datos.m??1);j.t0=M.K.t}else e.n=0
  r.coge=M.sitio({x:ARCON.x,z:ARCON.z+.9,r:1.9,prio:-3,texto:'Coger un bloque',icono:'hielo',permite:()=>r.activa&&e.n===0,usa:()=>{const m=crearSaca(M,r);M.K.motor(m,'');M.desdeAqui()}})
  r.da=M.sitio({x:CARRO.x-1.0,z:CARRO.z,r:2.0,prio:-3,texto:'Picar el hielo',icono:'hielo',permite:()=>r.activa&&e.n===1,usa:()=>{r.pon(1);const m=crearPica(M,r);M.paso(null);M.K.motor(m,'');m.abrir()}})},
 tick(dt,M,e,r){
  secar(dt);const {K}=M;if(e.n!==1||K.activo)return
  M.absorto=true;if(K.enBici)K.montarse(false);M.paso(4.1);const m=e.datos.m??1,so=M.sombra(K.p.x,K.p.z),corre=K.motion.speed>3?1.25:1;e.so=undefined;r.so=M.hacia(r.so??so,so,4,dt)
  // Al sol se derrite diez veces más: por la sombra llega a tres cuartos; en línea recta, a dos tercios.
  e.datos.m=max(0,m-dt*mez(.0150,.0015,r.so)*corre*(K.dia>.5?.5:1));j.b.visible=true;j.b.queda(e.datos.m);llevar(M,dt)
  const al=1-r.so;pon({aprieta:.35+.3*al,ceja:.25*al,tuerce:.35*al,pasma:m<.3?.4:0},6,dt)
  if((r.gota=(r.gota??.3)-dt*(1+3.2*al))<0){r.gota=.75;const g=K.rumbo,x=K.p.x+sin(g)*.36+(random()-.5)*.2,z=K.p.z+cos(g)*.36+(random()-.5)*.2;M.motas({x,y:K.p.y+.52,z},{n:1+(al>.5?1:0),color:'#dff4fd',vel:.05,sube:0,cae:7,roza:.2,dur:.42,tam:.011,crece:1,suave:.2,ancho:.12,alfa:.95});M.luego(.36,()=>gota(x,z,.035+.03*random()))}
  if((r.gu=(r.gu??1)-dt)<0){r.gu=al>.5?1.4:3.6;M.sonar('chorrito',{fuerza:.22+.2*al,tono:1.6})}
  r.dij=max(0,(r.dij||0)-dt);if(!r.dij&&al>.75&&(r.alsol=(r.alsol||0)+dt)>2.2){r.alsol=0;r.dij=14;M.dice('yo',M.elige(['¡A la sombra, a la sombra!','¡Que se me va!','¡Aguanta, aguanta!']),{dur:1.4})}
  for(const b of K.gente){if(b.orden||b.wet||b.fresco||M.dist(b.p)>2.6)continue;b.fresco=true;M.dice(b.i,M.elige(['¡Qué fresquito!','¡Déjame tocarlo!','¡Corre, que chorrea!']),{dur:1.4});break}
  if(e.datos.m<=.035){e.datos.m=1;r.pon(0);j.b.visible=false;M.quitar(j.b);M.cuerpo(null);M.paso(null);gota(K.p.x+sin(K.rumbo)*.4,K.p.z+cos(K.rumbo)*.4,.30);M.sonar('chorrito',{tono:.7});M.gesto('yo','resopla');M.dice('yo','Vaya… me he quedado con el charco.',{dur:2})}},
 fondo(dt){if(j)secar(dt)},
 objetivo:(M,e)=>M.K.activo?null:e.n?{x:CARRO.x-1.0,z:CARRO.z,nombre:'El carrito de Aina'}:{x:ARCON.x,z:ARCON.z+.9,nombre:'El arcón del súper'},
 acabar(M,e,r){r.coge?.quitar();r.da?.quitar();r.coge=r.da=null;M.paso(null);M.cuerpo(null);M.quitar(j.b);j.b.visible=false;for(const b of M.K.gente)b.fresco=false},
 limpiar(M){if(j){M.quitar(j.b);j.b.visible=false}}
}
