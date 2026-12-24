// Lo que se le cuelga a la bici. Cada adorno es una ficha: `pon(C)` lo dibuja donde va y devuelve cómo se mueve.
// Añadir otro son dos cosas: su ficha aquí y su reto en vivo/familias/bici.js (con qué se gana y cómo se dibuja).
//   C.pieza(padre,nombre,f,eje)  una malla hecha con bici-kit.js, girando alrededor de `eje`
//   C.manillar · C.chasis        de dónde cuelga (en el manillar, las medidas siguen siendo las de la bici)
//   devuelve {tick(dt,s), golpe(v)}   s: {v,viento,t,vuelta,oscuro,aire,W} (W: hacia dónde cae lo que cuelga, en sus ejes)
import * as T from 'three'
import {TIPO as t,cielo} from './bici-tela.js'
import {deshace} from './luz-personas.js'
const {sin,cos,PI,abs,min,max,exp,hypot,sqrt,sign}=Math,tau=2*PI,S=[-1,1]
const hueso='#fff6e2',crema='#f6e7c6',amarillo='#ffc62e',azul='#2f7fd0',rojo='#e8402f',verde='#43a85a',rosa='#f0709c'
const muelle=(k,c)=>({x:0,v:0,paso(dt,meta=0){const n=dt>1/90?2:1,h=dt/n;for(let i=0;i<n;i++){this.v+=(k*(meta-this.x)-c*this.v)*h;this.x+=this.v*h}return this.x}})
// Tela y cinta: lo que ondea se dobla en la tarjeta gráfica. `aTira`: cuánto va por la cinta, su fase, su largo y su ancho.
// Lo que mide la varilla del banderín: tiene que asomar por encima de la cabeza de quien monta.
const VARILLA=1.40
function telaTira(lona=false,mapa=null,acento){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),u=m.userData.u={uW:{value:new T.Vector3(0,-1,0)},uAire:{value:0},uT:{value:0},uDobla:{value:new T.Vector2()},uMapa:{value:mapa},uAcento:acento||{value:new T.Color(rojo)}}
 m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u)
  s.vertexShader='attribute vec4 aTira;attribute vec3 aSale;uniform vec3 uW;uniform float uAire,uT;uniform vec2 uDobla;varying vec2 vTira;\n'+s.vertexShader.replace('#include <begin_vertex>',lona?`
   vec3 transformed=position;float al=clamp((position.y-.24)/${VARILLA.toFixed(2)},0.,1.2),f=aTira.x;vTira=vec2(aTira.x,aTira.y);
   float on=sin(f*7.5-uT*(5.+13.*uAire)+aTira.y*1.4)*f*(.022+.046*uAire);
   transformed.x+=on+f*sin(uT*2.3+sin(uT*.9)*2.)*(.03+.07*uAire);transformed.y-=f*f*.105*(1.-uAire)+f*.012*sin(f*5.-uT*4.);transformed.z+=f*.05*(1.-uAire)*sin(uT*1.7);
   transformed.xz+=uDobla*al*al;transformed.y-=.35*dot(uDobla,uDobla)*al*al;`:`
   float f=aTira.x,F=aTira.y,L=aTira.z;vTira=vec2(f,F);
   vec3 sale=normalize(aSale),va=normalize(mix(sale,uW,smoothstep(0.,.5,f)));
   vec3 lado=normalize(cross(va,vec3(.13,.31,.94)));
   vec3 transformed=position+L*(sale*f*(.50-.26*f)+uW*f*(.16+.74*f))+lado*(aTira.w+(sin(f*8.-uT*(6.+15.*uAire)+F*6.3)*.022+sin(f*15.-uT*(9.+24.*uAire)+F*11.)*.008)*f*(.30+uAire));`)
  s.fragmentShader='uniform sampler2D uMapa;uniform vec3 uAcento;varying vec2 vTira;\n'+s.fragmentShader.replace('#include <color_fragment>',lona&&mapa?`#include <color_fragment>
   if(vTira.x>.001)diffuseColor.rgb=mix(uAcento,vec3(1.,.95,.84),texture2D(uMapa,vec2(vTira.x,vTira.y*.5+.5)).r)*(.90+.12*sin(vTira.x*9.));`:`#include <color_fragment>
   diffuseColor.rgb*=.86+.18*vTira.x;`)}
 m.customProgramCacheKey=()=>'bici-tira'+lona+!!mapa;return m
}
// ── Cintas en los puños ─────────────────────────────────────────────────────
function cintas({manillar,enP}){
 const P=[],N=[],C=[],A=[],Q=[],I=[],n=11,c=new T.Color(),colores=[rojo,hueso,azul,amarillo,rosa,hueso,verde,rojo,amarillo,azul,hueso]
 for(const s of S)colores.forEach((col,k)=>{
  const an=k/colores.length*tau,b=enP(s*.299,.782+.008*sin(an),.270+.008*cos(an)),L=.150+.065*((k*37%10)/10),off=P.length/3;c.set(col)
  for(let i=0;i<=n;i++)for(const w of S){P.push(...b);N.push(0,.6,-.8);C.push(c.r,c.g,c.b);A.push(i/n,(k*.37+s*.21)%1,L,w*.0052*(1-.20*i/n));Q.push(s*1,.16+.52*sin(an),.62*cos(an))}
  for(let i=0;i<n;i++){const a=off+i*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}})
 const g=new T.BufferGeometry();for(const [k,v,z] of [['position',P,3],['normal',N,3],['color',C,3],['aTira',A,4],['aSale',Q,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,z));g.setIndex(I);g.boundingSphere=new T.Sphere(new T.Vector3(...enP(0,.78,.27)),.62)
 const tela=telaTira(),m=new T.Mesh(g,tela),u=tela.userData.u;m.name='Cintas';m.castShadow=false;m.receiveShadow=true;manillar.add(m)
 return {mallas:[m],tick(dt,s){u.uW.value.copy(s.W);u.uAire.value=s.viento;u.uT.value=s.t}}
}
// ── Un cromo repe en los radios, cogido con una pinza de la ropa ────────────
function cromo({chasis,pieza,carta}){
 const g=new T.Group();g.position.set(.058,.352,-.505);g.rotation.set(.30,.98,0);chasis.add(g)
 const pinza=pieza(g,'Pinza',({de,caja,tubo})=>{de(t.madera,hueso,()=>{caja(.004,.012,0,.0075,.058,.0085,.002,0,0,.09,(x,y,z)=>[x+z,y]);caja(-.006,.012,0,.0075,.058,.0085,.002,0,0,-.09,(x,y,z)=>[x+z,y])});de(t.cromo,hueso,()=>tubo([[-.012,.010,.006,.0016],[.010,.010,.006,.0016],[.010,.010,-.006,.0016],[-.012,.010,-.006,.0016]],{n:5}))})
 const gc=new T.PlaneGeometry(.066,.088,4,1),p=gc.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.18*p.getX(i)**2*8);gc.computeVertexNormals();gc.translate(-.033,-.034,0)
 const map=carta?new T.CanvasTexture(carta()):null;if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=8}
 const m=new T.Mesh(gc,new T.MeshLambertMaterial({map,color:map?'#ffffff':'#f7d9a0',side:T.DoubleSide}));m.name='Cromo en los radios';m.material.onBeforeCompile=deshace;m.castShadow=true;g.add(m);let fase=0
 return {mallas:[m,pinza],tick(dt,s){fase+=dt*min(90,s.v*14);const k=min(1,s.v/2.5);m.rotation.y=.16*k*(.5+.5*sin(fase))+.05*k*sin(fase*2.7);m.rotation.z=.05*k*sin(fase*1.31)},golpe(){fase+=1.4}}
}
// ── Cuentas de colores en los radios: despacio caen y suenan; deprisa se van todas afuera ──
function cuentas({ruedas,suena}){
 const n=10,g=new T.CapsuleGeometry(.0092,.0085,4,10),m=new T.MeshStandardMaterial({roughness:.28,metalness:0}),c=new T.Color(),cols=[rojo,amarillo,azul,verde,rosa,hueso],L=[]
 m.onBeforeCompile=deshace
 const mallas=ruedas.map((r,k)=>{const im=new T.InstancedMesh(g,m,n);im.name='Cuentas';im.frustumCulled=false;im.castShadow=false;r.add(im);for(let i=0;i<n;i++){im.setColorAt(i,c.set(cols[(i*2+k)%cols.length]));L.push({im,i,a:tau*(i*2+(i%2))/20+.02,s:i%2?1:-1,r:.05+.09*((i*7%10)/10),v:0,rueda:k})}return im})
 const M=new T.Matrix4(),q=new T.Quaternion(),X=new T.Vector3(1,0,0),p=new T.Vector3(),uno=new T.Vector3(1,1,1);let calla=0,vuelta=[0,0]
 function pinta(){for(const b of L){const f=(b.r-.0235)/(.1575-.0235),x=b.s*(.0315+(.004-.0315)*f);p.set(x,b.r*cos(b.a),b.r*sin(b.a));q.setFromAxisAngle(X,b.a);b.im.setMatrixAt(b.i,M.compose(p,q,uno))}for(const im of mallas)im.instanceMatrix.needsUpdate=true}
 const ve=si=>{for(const im of mallas)im.visible=si}
 pinta()
 return {mallas,tick(dt,s){if(!(dt>0))return;calla-=dt;const k=max(1,Math.ceil(dt/.010)),h=dt/k;let choca=0
  for(let j=0;j<k;j++)for(const b of L){const w=b.rueda?s.wD:s.wT,an=b.a+(b.rueda?s.giroD:s.giroT);b.v+=(w*w*b.r-9.8*cos(an)*.9-3.2*b.v)*h;b.r+=b.v*h
   if(b.r>.140){b.r=.140;if(b.v>.18)choca=max(choca,b.v);b.v*=-.25}else if(b.r<.046){b.r=.046;if(b.v<-.18)choca=max(choca,-b.v);b.v*=-.25}}
  if(choca>.22&&calla<0&&s.v<5.5){calla=.045+.05*(b=>b-(b|0))(s.t*7.3);suena('bici:cuenta',min(1,choca*.8))}const si=s.velo<.72;ve(si);if(si)pinta()},golpe(v){for(const b of L)b.v+=(b.i%2?1:-1)*v*.05}}
}
// ── Molinillo ───────────────────────────────────────────────────────────────
function molinillo({manillar,pieza,enP}){
 const y0=.796,y1=.930,x=-.128,z=.336
 const palo=pieza(manillar,'Palo del molinillo',({de,tubo,torno})=>{de(t.madera,hueso,()=>tubo([[x,.760,z,.0052],[x,y1+.012,z,.0048]],{n:8,uv:(u,v)=>[v*.2,u]}));de(t.cromo,hueso,()=>torno([[.0125,-.008],[.0140,-.005],[.0140,.005],[.0125,.008]],{n:12,centro:[x,y0-.022,z]}))})
 const eje=enP(x,y1,z+.014),g=new T.Group();g.position.set(...eje);g.rotation.x=palo.rotation.x+.314;manillar.add(g)
 const aspas=pieza(g,'Molinillo',k=>{for(let i=0;i<6;i++)k.en(new T.Matrix4().makeRotationZ(i*tau/6),()=>{
   // Papel cogido por la punta: una esquina plana, la otra vuelta hacia el centro
   k.de(i%2?t.acento:t.plastico,i%2?hueso:i%4?amarillo:hueso,()=>k.rejilla(7,6,(a,b)=>{const u=a/7,v=b/6,r=.092*u*(1-.30*v*v),an=.02+v*1.26*(1-.42*u*u),alza=.034*sin(PI*v**.8)*u*(1-.45*u);return [r*cos(an),r*sin(an),.002+alza]}))
  });k.de(t.laton,hueso,()=>k.torno([[.0004,.020],[.0070,.018],[.0095,.013],[.0085,.007],[.0030,.004]],{n:12,eje:[0,0,1]}))})
 let w=0,a=0
 return {mallas:[palo,aspas],tick(dt,s){const meta=min(23,.9+.7*sin(s.t*.7)+s.v*2.1);w+=(meta-w)*(1-exp(-(meta>w?3.2:.9)*dt));a=(a+w*dt)%tau;aspas.rotation.z=a}}
}
// ── Banderín con varilla de fibra: se queda atrás al salir y se pasa de largo al frenar ──
let vela=null
function dibujoVela(){
 if(vela)return vela;const c=document.createElement('canvas');c.width=256;c.height=160;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,160);x.fillStyle=x.strokeStyle='#fff'
 x.lineWidth=9;x.beginPath();x.moveTo(6,8);x.lineTo(250,80);x.lineTo(6,152);x.closePath();x.stroke()
 // La ballena, mirando hacia la punta
 x.beginPath();x.moveTo(168,82);x.bezierCurveTo(160,46,92,42,74,78);x.bezierCurveTo(66,84,58,80,54,66);x.bezierCurveTo(46,66,40,60,38,50);x.bezierCurveTo(30,62,28,74,34,84);x.bezierCurveTo(44,108,72,116,104,116);x.bezierCurveTo(140,116,166,106,168,82);x.fill()
 x.fillStyle='#000';x.beginPath();x.arc(140,78,5.4,0,7);x.fill();x.lineWidth=5;x.strokeStyle='#000';x.beginPath();x.arc(140,86,20,.5,1.7);x.stroke()
 x.strokeStyle='#fff';x.lineWidth=6;x.lineCap='round';for(const s of S){x.beginPath();x.moveTo(118,42);x.quadraticCurveTo(118+s*3,28,118+s*15,29);x.stroke()}
 vela=new T.CanvasTexture(c);vela.anisotropy=8;return vela
}
function banderin({chasis,pieza,tela}){
 const P=[],N=[],C=[],A=[],Q=[],I=[],c=new T.Color(hueso),x0=.074,z0=-.452,alto=VARILLA,y0=.24
 // La varilla
 const m=12,q=6;for(let i=0;i<=m;i++)for(let j=0;j<q;j++){const a=j/q*tau,r=.0044-.0018*i/m;P.push(x0+r*cos(a),y0+alto*i/m,z0-.05*i/m+r*sin(a));N.push(cos(a),0,sin(a));C.push(c.r,c.g,c.b);A.push(0,0,0,0);Q.push(0,0,0)}
 for(let i=0;i<m;i++)for(let j=0;j<q;j++){const a=i*q+j,b=i*q+(j+1)%q;I.push(a,a+q,b,b,a+q,b+q)}
 // La tela, un triángulo que vuela hacia atrás
 const off=P.length/3,U=14,V=6;for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){const f=i/U,g=(j/V-.5)*2*(1-f)*.098;P.push(x0,y0+alto-.104+g,z0-.050-.004-f*.315);N.push(1,.15,0);C.push(1,1,1);A.push(max(.002,f),(j/V-.5)*2*(1-f),0,0);Q.push(0,0,0)}
 for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=off+i*(V+1)+j;I.push(a,a+V+1,a+1,a+1,a+V+1,a+V+2)}
 const g=new T.BufferGeometry();for(const [k,v,z] of [['position',P,3],['normal',N,3],['color',C,3],['aTira',A,4],['aSale',Q,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,z));g.setIndex(I);g.boundingSphere=new T.Sphere(new T.Vector3(0,.95,-.5),1.2)
 const mat=telaTira(true,dibujoVela(),tela.userData.u.uAcento),u=mat.userData.u,b=new T.Mesh(g,mat);b.name='Banderín';b.castShadow=true;b.receiveShadow=true;chasis.add(b)
 const pie=pieza(chasis,'Pie del banderín',({de,tubo,bola})=>{de(t.cromo,hueso,()=>tubo([[x0-.012,.232,-.436,.0058],[x0,.232,z0,.0064],[x0,.275,z0-.002,.0064]],{n:8}))})
 const X=muelle(62,2.6),Z=muelle(54,2.4)
 return {mallas:[b,pie],tick(dt,s){if(dt>0){X.paso(dt,-s.lado*.13);Z.paso(dt,-.012*s.v-s.acel*.011)}u.uDobla.value.set(max(-.42,min(.42,X.x)),max(-.5,min(.5,Z.x)));u.uAire.value=s.viento;u.uT.value=s.t},golpe(v){Z.v-=v*.16;X.v+=v*.10*sign(sin(v*77))}}
}
// ── Alforjas de lona, con lo que hace falta para pasar el día fuera ─────────
function alforjas({chasis,pieza}){
 const L=S.map(s=>{const g=new T.Group();g.position.set(.066*s,.512,-.430);chasis.add(g)
  const m=pieza(g,'Alforja '+(s>0?'izquierda':'derecha'),({de,caja,tubo,bola,torno,rejilla})=>{
   const W=.072,H=.190,Z=.205,x=s*(W/2+.012)
   // El saco, abombado
   de(t.acento,hueso,()=>rejilla(12,28,(i,j)=>{const f=i/12,a=j/28*tau,e=.42,sc=v=>sign(v)*abs(v)**e,h=-.010-H*f,p=.86+.17*sin(PI*min(1,f*1.08))-(f>.90?(f-.90)*3.2:0);return [x+s*.006*sin(PI*f)+W/2*p*sc(cos(a)),h,Z/2*p*sc(sin(a))]},{cierraJ:true,uv:(i,j)=>[-1,-1],reves:true}))
   de(t.acento,hueso,()=>caja(x,-.198,0,W*.60,.010,Z*.70,.004,0,0,0,()=>[-1,-1]))
   // La tapa, de la lona clara, con su canto
   de(t.tela,crema,()=>rejilla(9,12,(i,j)=>{const f=i/9,z=(j/12-.5)*(Z+.014),c=1-.10*(2*abs(j/12-.5))**4,y=f<.45?.004-.006*sin(f/.45*PI/2):-.002-(f-.45)/.55*.098*c,X=f<.45?s*(-.006+(W+.026)*(f/.45)):s*(W+.021+.004*sin((f-.45)/.55*PI));return [X,y,z]},{reves:s>0}))
   de(t.cuero,'#8a3f22',()=>{for(const z of [-.058,.058])tubo([[s*(W+.022),-.012,z,.0085],[s*(W+.029),-.070,z,.0085],[s*(W+.024),-.138,z,.0085]],{n:8,ancho:.34,ref:[1,0,0],uv:u=>[u,-1]});tubo([[0,.002,-.050,.0085],[-.036*s,.010,-.050,.0085]],{n:6});tubo([[0,.002,.050,.0085],[-.036*s,.010,.050,.0085]],{n:6})})
   de(t.laton,hueso,()=>{for(const z of [-.058,.058]){caja(s*(W+.031),-.092,z,.004,.018,.022,.0015)}})
   // Lo que asoma
   if(s>0){de(t.madera,hueso,()=>tubo([[x-.004,-.060,-.060,.0052],[x+.010,.200,-.105,.0050]],{n:8,uv:(u,v)=>[v*.2,u]}))
    de(t.plastico,azul,()=>{const q=Array.from({length:17},(_,i)=>{const a=i/16*tau;return [x+.012+.040*sin(a)*.96,.244+.042*cos(a),-.112-.010*cos(a),.0036]});tubo(q,{n:6,tapa:[0,0]})})
    de(t.tela,'#dff2ee',()=>rejilla(6,14,(i,j)=>{const f=i/6,a=j/14*tau;return [x+.012+.038*(1-f*.80)*sin(a),.244+.040*(1-f*.80)*cos(a),-.112-.075*f*(1-.2*f)-.01*cos(a)]},{cierraJ:true}))}
   else{de(t.vichy,hueso,()=>{tubo([[x,.030,-.085,.030],[x,.030,.085,.030]],{n:18,tapa:[.12,.12],uv:(u,v)=>[u,v*.19]})});de(t.cuero,'#8a3f22',()=>{for(const z of [-.050,.050])torno([[.0315,-.006],[.0325,0],[.0315,.006]],{n:18,centro:[x,.030,z],eje:[0,0,1]})})}
  });return {s,g,m,M:muelle(150,7)}})
 return {mallas:L.map(o=>o.m),tick(dt,s){for(const o of L){if(dt>0)o.M.paso(dt,-o.s*s.lado*.05);const a=max(-.03,o.s*o.M.x);o.g.rotation.z=o.s*a;o.g.rotation.x=-s.acel*.004}},golpe(v){for(const o of L)o.M.v+=o.s*v*.42}}
}
// ── Bombillas de verbena ────────────────────────────────────────────────────
function luces({chasis,manillar,pieza,enP}){
 const tono=['#ffcf5a','#ff6a4a','#7fd8ff','#ffe9b0','#8be07a'],mat=new T.MeshStandardMaterial({roughness:.22,vertexColors:true}),u=mat.userData.u={uOsc:{value:0},uT:{value:0}},mallas=[]
 mat.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u);s.vertexShader='attribute float aFase;varying float vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vF=aFase;')
  s.fragmentShader='uniform float uOsc,uT;varying float vF;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float lu=(.16+1.05*uOsc)*(.82+.18*sin(uT*2.3+vF*17.)*sin(uT*3.7+vF*5.));outgoingLight=mix(outgoingLight,diffuseColor.rgb*(1.05+.9*uOsc),clamp(lu,0.,1.));\n#include <opaque_fragment>')};mat.customProgramCacheKey=()=>'bici-bombilla'
 // Un recorrido con comba entre punto y punto, y una bombilla en cada punto
 function tira(padre,puntos,tr,nombre){
  const cable=[];puntos.forEach((p,i)=>{cable.push([...p,.0021]);const q=puntos[i+1];if(q)cable.push([(p[0]+q[0])/2,(p[1]+q[1])/2-.012,(p[2]+q[2])/2,.0021])})
  mallas.push(pieza(padre,nombre,({de,tubo,torno})=>{de(t.cable,'#1d3b2a',()=>{tubo(cable,{n:5,m:cable.length*3});for(const p of puntos)torno([[.0050,-.012],[.0056,-.010],[.0056,-.001],[.0040,.001]],{n:8,centro:p})})}))
  const G=[];puntos.forEach((p,i)=>{const w=tr(...p),g=new T.SphereGeometry(.0098,12,8).scale(1,1.28,1).translate(w[0],w[1]-.022,w[2]),c=new T.Color(tono[(i*2+puntos.length)%tono.length]),n=g.attributes.position.count,C=new Float32Array(n*3),F=new Float32Array(n).fill(i*.37+puntos.length*.11);for(let k=0;k<n;k++)C.set([c.r,c.g,c.b],k*3);g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('aFase',new T.BufferAttribute(F,1));G.push(g)})
  const g=new T.BufferGeometry(),I=[];let off=0;for(const a of ['position','normal','color','aFase']){const z=a==='aFase'?1:3;g.setAttribute(a,new T.Float32BufferAttribute(G.flatMap(h=>[...h.attributes[a].array]),z))}for(const h of G){for(const i of h.index.array)I.push(i+off);off+=h.attributes.position.count}g.setIndex(I)
  const m=new T.Mesh(g,mat);m.name='Bombillas';m.castShadow=false;padre.add(m);mallas.push(m)
 }
 const an=[];for(let i=0;i<=9;i++){const a=PI*(1.08-1.16*i/9)*-1+PI,e=.62,c=v=>sign(v)*abs(v)**e;an.push([.166*c(cos(a)),.716,.489+.120*c(-sin(a))*-1])}
 tira(manillar,an,enP,'Cable de la cesta')
 tira(chasis,[[.020,.522,.302],[.030,.440,.262],[.034,.356,.186],[.034,.292,.090],[.032,.268,-.010]],(x,y,z)=>[x,y,z],'Cable del cuadro')
 tira(chasis,[[.074,.512,-.300],[.074,.512,-.400],[.074,.512,-.500],[.058,.512,-.578],[-.058,.512,-.578],[-.074,.512,-.500],[-.074,.512,-.400],[-.074,.512,-.300]],(x,y,z)=>[x,y,z],'Cable del portabultos')
 return {mallas,tick(dt,s){u.uOsc.value+=(max(s.oscuro,cielo.noche.value)-u.uOsc.value)*(1-exp(-dt*4));u.uT.value=s.t}}
}
// ── Un pato de goma con casco ───────────────────────────────────────────────
function patito({manillar,pieza,enP,suena}){
 const g=new T.Group(),b=enP(0,.742,.318);g.position.set(...b);g.rotation.x=.314;manillar.add(g)
 const m=pieza(g,'Pato con casco',({de,bola,rejilla,torno,tubo,caja,sumar})=>{
  de(t.plastico,'#ffcb1f',()=>{bola(0,.026,-.004,.0270,.0230,.0350,18);bola(0,.062,.012,.0215,.0205,.0215,18);tubo([[0,.034,-.030,.0125],[0,.050,-.050,.0035]],{n:9});for(const s of S)bola(s*.0250,.029,-.006,.0070,.0135,.0210,12)})
  de(t.plastico,'#f2742a',()=>{bola(0,.0575,.0350,.0115,.0040,.0100,12);bola(0,.0535,.0335,.0090,.0030,.0080,10)})
  de(t.plastico,'#ffffff',()=>{for(const s of S)bola(s*.0098,.0650,.0292,.0058,.0070,.0040,12)});de(t.cable,'#15191c',()=>{for(const s of S)bola(s*.0092,.0645,.0322,.0034,.0046,.0024,10)});de(t.plastico,'#ffffff',()=>{for(const s of S)bola(s*.0092+.0014,.0664,.0342,.0011,.0011,.0009,7)})
  // El casco, de su talla y bien atado
  de(t.acento,hueso,()=>torno([[.0258,.0715],[.0264,.0735],[.0254,.0800],[.0212,.0885],[.0138,.0938],[.0004,.0958]],{n:22,centro:[0,0,.010]}))
  de(t.plastico,hueso,()=>{for(const x of [-.0095,0,.0095])tubo([[x,.0878-abs(x)*.25,.0300,.0022],[x*1.05,.0973-abs(x)*.18,.010,.0024],[x,.0878-abs(x)*.25,-.0100,.0022]],{n:6});torno([[.0258,.0705],[.0276,.0715],[.0258,.0735]],{n:22,centro:[0,0,.010]})})
  de(t.cable,'#2a2f33',()=>tubo([[.0236,.0715,.010,.0014],[.0205,.0520,.012,.0014],[0,.0405,.0165,.0014],[-.0205,.0520,.012,.0014],[-.0236,.0715,.010,.0014]],{n:5}))
  de(t.plastico,'#20262a',()=>torno([[.0150,-.006],[.0180,-.004],[.0180,.004],[.0120,.006]],{n:14}))
 })
 const X=muelle(230,5.5),Z=muelle(230,5.5),Y=muelle(420,9);let calla=0
 return {mallas:[m],tick(dt,s){calla-=dt;if(dt>0){X.paso(dt,-s.acel*.012);Z.paso(dt,s.lado*.16);Y.paso(dt)}m.rotation.set(max(-.5,min(.5,X.x)),0,max(-.5,min(.5,Z.x)));const y=max(-.34,min(.4,Y.x));m.scale.set(1-y*.45,1+y,1-y*.45)},golpe(v){Y.v-=v*1.1;X.v+=v*.9;if(v>2.1&&calla<0){calla=.5;suena('bici:cuac',min(1,v/5))}}}
}
export const ADORNOS={cintas,cromo,cuentas,molinillo,banderin,alforjas,luces,patito}
// El perchero: qué lleva puesto y que cada cosa se mueva.
export function crearPercha(C){
 const todo=new Map(),puestos=new Set(),W=new T.Vector3(0,-1,0),VW=new T.Vector3(),meta=new T.Vector3(),q=new T.Quaternion(),s={v:0,viento:0,t:0,acel:0,lado:0,oscuro:0,wT:0,wD:0,giroT:0,giroD:0,velo:0,W:new T.Vector3(0,-1,0)}
 // Cada adorno va en su propio nudo para poder aparecer de golpe, creciendo desde su sitio.
 function haz(id){
  if(todo.has(id))return todo.get(id)
  const a=ADORNOS[id](C),caja=new T.Box3(),c=new T.Vector3();a.piezas=a.mallas.map(m=>{m.geometry.computeBoundingBox();c.copy(m.geometry.boundingBox.getCenter(c));return {m,e:m.scale.clone(),p:m.position.clone(),c:c.clone()}});a.k=1;a.v=0;todo.set(id,a);enseña(a,false);return a}
 const enseña=(a,si)=>{a.puesto=si;for(const {m} of a.piezas)m.visible=si}
 function escala(a){for(const {m,e,p,c} of a.piezas){m.scale.copy(e).multiplyScalar(max(.001,a.k));if(m.isInstancedMesh)continue;m.position.copy(p).addScaledVector(c,1-a.k)}}
 return {puestos,todo,haz,tiene:id=>puestos.has(id),
  viste(lista,estrena=false){
   for(const id of Object.keys(ADORNOS)){const va=lista.includes(id);if(va===puestos.has(id))continue
    if(!va){puestos.delete(id);enseña(todo.get(id),false);continue}
    const a=haz(id);puestos.add(id);enseña(a,true);a.k=estrena?.02:1;a.v=0;escala(a)}},
  golpe(v){for(const id of puestos)todo.get(id).golpe?.(v)},
  tick(dt,d){
   if(!puestos.size)return
   // Lo que cuelga cae hacia donde tira el peso, menos lo que empuja el aire y lo que acelera la bici, siempre con retraso.
   Object.assign(s,d);s.t+=dt;const viento=min(1,d.v/8.5);s.viento+=(max(.10+.06*sin(s.t*.9),viento)-s.viento)*(1-exp(-5*dt))
   meta.set(-d.lado*.35+.06*sin(s.t*1.3),-1-.10*max(-6,min(6,d.vy)),-d.v*.24-d.acel*.03);if(dt>0){const h=min(dt,1/30);VW.addScaledVector(meta.sub(W),90*h).multiplyScalar(exp(-7*h));W.addScaledVector(VW,h)}
   s.W.copy(W).applyQuaternion(q.copy(C.manillar.quaternion).invert()).normalize()
   for(const id of puestos){const a=todo.get(id);a.tick?.(dt,s)
    if(a.k!==1||a.v){const h=min(dt,1/30);a.v+=(230*(1-a.k)-13*a.v)*h;a.k+=a.v*h;if(abs(a.k-1)<.002&&abs(a.v)<.02){a.k=1;a.v=0}escala(a)}}
  }}
}
