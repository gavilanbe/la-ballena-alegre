// Lo que pasa ahí dentro. Nadie ha visto nunca al loco, y aquí tampoco: lo que hay son ruidos, un gato,
// una silla que no se está quieta y una pelota que vuelve. Cada vez que te asomas toca una cosa distinta.
import * as T from 'three'
import {alMundo,PLANTA,verja,agujero,pino,escalera,velador,vela as pabilo} from '../../casa-loco.js'
import {crearCuerpos} from '../cuerpos.js'
import {crearPercebe} from '../bichos/percebe.js'
import {deshace} from '../../luz-personas.js'
import {dibujar,estampa} from '../lapices.js'
import {monigote} from '../monigotes.js'
const {sin,cos,atan2,hypot,min,max,abs,sqrt,exp,floor,PI,random,sign}=Math
const sv=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f
export const enMundo=(x,y,z)=>{const [X,Z]=alMundo(x,z);return {x:X,y,z:Z}}
// Dónde puede amanecer la silla: sitio, hacia dónde mira y si está del revés.
const SILLAS=[[.42,2.78,.08],[-.30,1.55,PI+.12],[-.62,-.85,PI-.10],[-.98,-2.62,PI],[1.9,-1.6,-2.2],[-1.95,1.35,2.4]]
export function crearDentro(K,M,A,mem){
 const S=A.sueltos,alto=A.suelo,D={ojo:()=>A.dentro.ojo.value,va:null,n:0,ultimo:null,lista:null}
 const son=(id,x,y,z,o={})=>M.sonar(id,{...enMundo(x,y,z),...o})
 // ── Los pesos: por dónde rueda y contra qué da lo que entra ──
 const cajas=[],caja=(x,y,z,w,h,d,a=0,s='')=>{const c={x,y,z,w,h,d,a,s};cajas.push(c);return c}
 PLANTA.forEach((a,i)=>{const b=PLANTA[(i+1)%PLANTA.length],L=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;if(i!==9)caja((a[0]+b[0])/2+dz*.10,1.35,(a[1]+b[1])/2-dx*.10,L/2+.05,1.4,.10,atan2(-dz,dx))})
 caja(-.5,.5,verja.z,2.7,.52,.022,0,'verja');for(const [x,z] of [[-2.9,.35],[.05,.3],[3.35,-.95]])caja(x,1.33,z,.14,1.4,.14);caja(pino[1][0],1.33,pino[1][2],.35,1.4,.35,.4,'tronco')
 caja(velador.x,.19,velador.z,.20,.18,.15,.22,'caja');caja(-4.28,.17,-1.98,.93,.20,.40,.05,'somier');caja(-4.35,.35,-.95,.75,.36,.07);caja(.50,.14,-.07,.18,.15,.18,.5,'bote');caja(1.02,.09,-1.02,.13,.09,.09,1.1,'bote');caja(3.16,.16,1.12,.15,.14,.12,.5,'carton')
 for(let i=0;i<escalera.n;i++){const y=.05+(i+1)*escalera.alza;caja(escalera.x0-(i+.5)*escalera.paso,y/2,(escalera.z0+escalera.z1)/2,escalera.paso/2,y/2,(escalera.z1-escalera.z0)/2)}
 const choca=(a,b,v,q)=>{a.golpes=(a.golpes||0)+1;a.choque?.(v,q)},F=crearCuerpos({g:9.8,suelo:alto,cajas,choque:choca}),con=new Map()
 // Un cuerpo con su malla. `suena(v,q)`: qué se oye en cada golpe.
 const suelta=(malla,o,p,v,choque)=>{if(con.has(malla))F.quitar(con.get(malla));const b=(o.h?F.bote:F.bola)(o);b.p.set(...p);b.v.set(...v);b.choque=choque;b.malla=malla;malla.visible=true;malla.position.copy(b.p);malla.quaternion.copy(b.q);con.set(malla,b);A.alumbraYa(malla);return b}
 // Lo que vuelve rodando tiene que llegar: el suelo es de tierra y a su aire se quedaría a medias. `a`: adónde, y con qué prisa sale y llega.
 const rodando=b=>{b.w.set(b.v.z/b.r,0,-b.v.x/b.r);return b}
 const guia=b=>{const g=b.guia,x=g.x-b.p.x,z=g.z-b.p.z,d=hypot(x,z);if(d<.05||g.pasa&&b.p.z<g.pasa){b.guia=null;return}const v=mez(g.v1,g.v0,min(1,d/g.d));b.v.x=x/d*v+g.s*z/d*sin(d*2.3);b.v.z=z/d*v-g.s*x/d*sin(d*2.3);rodando(b)}
 const retira=m=>{const b=con.get(m);if(b){F.quitar(b);con.delete(m)}m.visible=false}
 function fisica(dt){if(!con.size||F.quietos)return;for(const b of con.values())if(b.guia)guia(b);F.paso(min(dt,.05));for(const [m,b] of con)if(!b.duerme){m.position.copy(b.p);m.quaternion.copy(b.q);A.alumbraYa(m)
   // Lo que rueda se va oyendo rodar.
   const l=hypot(b.v.x,b.v.z);if(b.rueda&&l>.35&&b.p.y-b.r<alto(b.p.x,b.p.z)+.03){if((b.oye=(b.oye??0)-dt)<0){b.oye=b.rueda==='ruedaPiedra'?1.25:1.2;son(b.rueda,b.p.x,b.p.y,b.p.z,{fuerza:min(1.3,.45+l*.4),variante:floor(random()*3)})}}else b.oye=0}}
 // ── Hacia dónde se mira ──
 const dir=new T.Vector3(),v1=new T.Vector3()
 // ¿Cae ese punto cerca del centro de lo que se ve? `a`: hasta cuántos radianes. Se pregunta por la última mirada
 // (M.ojo, M.foco) y no por la cámara: a estas alturas del fotograma el paseo la ha vuelto a poner a su espalda.
 D.mirando=(x,y,z,a=.24)=>{const q=enMundo(x,y,z);dir.subVectors(M.foco,M.ojo).normalize();v1.set(q.x,q.y,q.z).sub(M.ojo).normalize();return dir.dot(v1)>cos(a)}
 // ¿Se ve, aunque sea de reojo?
 D.seVe=(x,y,z,m=1.12)=>{const q=enMundo(x,y,z),h=Math.tan(M.zoom*PI/360)*m;dir.subVectors(M.foco,M.ojo).normalize();v1.set(q.x,q.y,q.z).sub(M.ojo);const f=v1.dot(dir),l=hypot(dir.x,dir.z)||1,rx=-dir.z/l,rz=dir.x/l;return f>.05&&abs(v1.x*rx+v1.z*rz)<f*h*K.camera.aspect&&abs(-v1.x*rz*dir.y+v1.y*l+v1.z*rx*dir.y)<f*h}
 // ── El gato ──
 let G=null,ojos=null;const pen={value:new T.Color(1,1,1)}
 function gato(){if(G)return G;G=crearPercebe(K,M);const m=G.h.carne.malla,k=m.material.clone();k.onBeforeCompile=s=>{deshace(s);s.uniforms.uPen=pen;s.fragmentShader='uniform vec3 uPen;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=uPen;\n#include <opaque_fragment>')};k.customProgramCacheKey=()=>'gatoLoco';m.material=k;m.name='El gato del loco';G.root.name='El gato del loco'
  ojos=[0,1].map(()=>{const h=M.halo('#e2ff86',.042);h.visible=false;K.scene.add(h);return h});return G}
 const luzDe=(x,y,z)=>{const a=A.luzEn([x,y,z],[0,1,0]),b=A.luzEn([x,y,z],[0,0,-1]),q=D.ojo(),c=A.dentro.cielo.value;return [a,b].reduce((s,l)=>[s[0]+l[0]*.5*c.r*q,s[1]+l[1]*.5*c.g*q,s[2]+l[2]*.5*c.b*q],[0,0,0])}
 function gatea(dt){
  if(!G||!G.root.visible){if(ojos)for(const o of ojos)o.visible=false;return}
  G.tick(dt);const [lx,lz]=aLocal(G.p.x,G.p.z),k=sv((lz-verja.z+.05)/.35)*(abs(lx+.5)<6?1:0),y=alto(lx,lz);if(k>0&&!G.salto&&!G.arriba){G.p.y=max(G.p.y,y*k);G.root.position.y=max(G.root.position.y,G.p.y+G.y)}
  const l=luzDe(lx,G.root.position.y+.2,lz),t=pen.value;t.setRGB(mez(1,min(1.4,l[0]*1.5),k),mez(1,min(1.4,l[1]*1.5),k),mez(1,min(1.4,l[2]*1.5),k))
  const br=k*sv((G.fulgor??1))*(1-.55*sv((D.ojo()-.9)/1.0))*(1-sv((G.s.parpa-.4)/.4));[-1,1].forEach((s,i)=>{const o=ojos[i],q=G.h.carne.por['ojo'+s].q;o.visible=br>.02;if(!o.visible)return;G.root.updateMatrixWorld();G.root.localToWorld(o.position.set(q.x,q.y,q.z));o.position.lerp(K.camera.position,.02);o.material.opacity=.95*br})}
 const aLocal=(X,Z)=>{const p=A.grupo.worldToLocal(v1.set(X,0,Z));return [p.x,p.z]}
 // Sale por donde los barrotes están rotos, se frota y se va a lo suyo.
 const GATERA=-.72
 function saleGato(){const R=[[-.95,-2.7],[GATERA,-3.12],[GATERA,-3.45],[GATERA,-3.78]].map(([x,z])=>alMundo(x,z)),u=R.pop();G.arriba=false;G.anda(u[0],u[1],{v:1.0,ruta:R,al(){if(M.dist(G.p)<1.6)G.roza(()=>vete());else vete()}})}
 function vete(){if(!G)return;G.calma?.();const fin=enMundo(6.6,0,-4.6),R=[[1.5,-3.95],[4.2,-4.25]].map(([x,z])=>alMundo(x,z));G.anda(fin.x,fin.z,{v:1.15,ruta:R,al(){G.ve(false)}})}
 D.fuera=()=>!!G?.root.visible
 // ── La silla ──
 let silla=SILLAS[0];D.silla=()=>silla
 const ponSilla=q=>{silla=q;const m=S.silla;m.position.set(q[0],alto(q[0],q[1]),q[1]);m.rotation.set(0,q[2],0,'YXZ');m.visible=true;A.alumbraYa(m)}
 // ── Lo escrito con tiza: las veces que has venido y, un día, tú ──
 const lienzo=document.createElement('canvas');lienzo.width=lienzo.height=512;const x=lienzo.getContext('2d'),tex=new T.CanvasTexture(lienzo);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const pared=(()=>{const g=new T.BufferGeometry(),P=[],U=[],N=[],L=[],I=[];const quad=(p,A2,B2,u0,u1,n)=>{const b=P.length/3;for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){P.push(p[0]+A2[0]*s+B2[0]*t,p[1]+A2[1]*s+B2[1]*t,p[2]+A2[2]*s+B2[2]*t);U.push(u0+(u1-u0)*s,t);N.push(...n);L.push(...A.luzEn([p[0]+A2[0]*s,p[1]+B2[1]*t,p[2]+A2[2]*s],n))}I.push(b,b+1,b+2,b,b+2,b+3)}
  const a=PLANTA[3],b=PLANTA[4],l=hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[d[1],0,-d[0]],en=s=>[a[0]+d[0]*s+n[0]*.212,0,a[1]+d[1]*s+n[2]*.212],p=en(1.02);p[1]=.30;quad(p,[-d[0]*.76,.03,-d[1]*.76],[-.03*-d[0],1.05,0],.5,1,n)
  quad([.185,.86,.30-.142],[-.27,0,0],[0,.62,0],0,.5,[0,0,-1])
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('luz',new T.Float32BufferAttribute(L.map((e,i)=>e*1.5),3));g.setAttribute('color',new T.Float32BufferAttribute(P.map(()=>1),3));g.setIndex(I)
  const m=new T.Mesh(g,A.material({map:tex,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.name='Lo escrito con tiza';m.renderOrder=1;A.grupo.add(m);m.updateMatrixWorld(true);m.matrixAutoUpdate=false;return m})()
 D.pared=pared
 function escribe(){
  const c=x;c.clearRect(0,0,512,512);const n=min(60,mem.v||0),tiza=(P,w=7)=>{c.lineCap='round';for(let k=0;k<3;k++){c.globalAlpha=.55;c.strokeStyle=k?'#e9e6dc':'#cfcabd';c.lineWidth=w*(1-k*.22);c.beginPath();P.forEach(([a,b],i)=>{const u=a+(random()-.5)*1.6,v=b+(random()-.5)*1.6;i?c.lineTo(u,v):c.moveTo(u,v)});c.stroke()}c.globalAlpha=1}
  for(let i=0;i<n;i++){const g=floor(i/5),k=i%5,X=24+(g%2)*118,Y=26+floor(g/2)*78;k<4?tiza([[X+k*20+2,Y],[X+k*20-2,Y+54]]):tiza([[X-8,Y+44],[X+72,Y+10]],8)}
  if(mem.d){const im=estampa(dibujar(d=>{monigote(d,'yo',{x:64,y:196,h:128,cara:'sonrisa',mi:[-30,-74],md:[26,-34]})},{w:128,h:220,semilla:5}),{escala:2,cuadro:0});c.globalAlpha=.92;c.drawImage(im,256,30,256,440);c.globalAlpha=1;c.textAlign='center';c.font='900 46px "Comic Neue",Rotulo,Arial';c.fillStyle='#efece2';const t=(K.nombre()||'').toUpperCase().slice(0,9);c.fillText(t,384,54,236)}
  // Motas de menos: la tiza no agarra en todas partes.
  c.globalCompositeOperation='destination-out';for(let i=0;i<1400;i++){c.fillStyle=`rgba(0,0,0,${.35+.6*random()})`;c.fillRect(random()*250,random()*512,1+random()*2.4,1+random()*2)}c.globalCompositeOperation='source-over';tex.needsUpdate=true}
 D.escribe=escribe
 // ── La vela ──
 const llama=M.halo('#ffb45a',.16),brasa=M.halo('#ff5a1e',.045);for(const o of [llama,brasa]){o.visible=false;const q=enMundo(pabilo[0],pabilo[1]+.033,pabilo[2]);o.position.set(q.x,q.y,q.z);K.scene.add(o)}
 A.dentro.velaEn.value.set(pabilo[0],pabilo[1]+.09,pabilo[2]-.05);const vela={k:0,m:0,brasa:0};D.vela=vela
 D.enciende=()=>{vela.m=1};D.sopla=()=>{if(vela.m){vela.m=0;vela.brasa=1;son('soplaVela',pabilo[0],.5,pabilo[2],{fuerza:1.5});const q=enMundo(pabilo[0],pabilo[1]+.05,pabilo[2]);for(let i=0;i<4;i++)M.luego(i*.35,()=>M.motas(q,{n:3,color:'#cfd2d6',vel:.05,sube:.22,cae:-.10,roza:1.2,dur:2.0,tam:.05,crece:2.6,ancho:.01,alfa:.20,suave:true}))}}
 function velea(dt){vela.k=M.hacia(vela.k,vela.m,vela.m?3:22,dt);vela.brasa=max(0,vela.brasa-dt*.22);const t=K.t,f=.82+.10*sin(t*11.3)+.08*sin(t*23.1+1);A.dentro.vela.value=vela.k<.004?0:vela.k*f*.9;llama.visible=vela.k>.02;llama.material.opacity=vela.k*f;llama.scale.set(.17,.26+.03*sin(t*17),1);brasa.visible=vela.brasa>.02;brasa.material.opacity=vela.brasa*(.7+.3*sin(t*5))}
 // ── Las cosas que pasan. Cada una: `dt`, cuánto lleva y qué hace; al acabar, true ──
 const di=(t,o)=>D.habla?.(t,o),susto=k=>D.susto?.(k)
 const SUCESOS={
  // Dos ojos en lo oscuro.
  gato(){const g=gato(),caja=D.mirando(3.16,.4,1.12,.45),[a,y,b]=caja?[3.16,.17,1.12]:[-2.02,.62,2.30],p=enMundo(a,y,b),o=enMundo(-1.06,1.15,-3.6);let t=0,visto=0,f=0;g.calma?.();g.pon(p.x,p.y,p.z,atan2(o.x-p.x,o.z-p.z),'sienta');g.arriba=true;g.ocio=false;g.ve(true);g.fulgor=0;g.ojo=()=>M.ojo;Object.assign(g.C,{cola:.3,parpa:1,pupila:1})
   return {tick(dt){t+=dt;if(f===0){g.C.parpa=t<1.6?1:t<2.0?0:t<2.18?1:0;g.fulgor=sv((t-1.5)/.25);if(t>2.2&&D.mirando(a,y+.3,b,.22)){if(!visto)M.sonar('corazon');visto+=dt}
     if(visto>1.3||t>10){f=1;t=0;g.C.parpa=0;di('¿Q-quién anda ahí?',{dur:1.5});for(let i=1;i<4;i++)M.luego(i*.55,()=>M.sonar('corazon',{fuerza:1+.2*i}))}}
    else if(f===1&&t>2.0){f=2;t=0;delete g.C.parpa;g.di('miau',{fuerza:1.8});g.C.boca=.9;susto(.5);M.luego(.5,()=>di('¡Si es un gato!',{dur:1.6}));M.luego(.6,()=>delete g.C.boca)}
    else if(f===2&&t>1.7){f=3;t=0;const q=caja?enMundo(2.6,alto(2.6,.6),.55):enMundo(-1.95,alto(-1.95,1.45),1.45);g.arriba=false;g.salta(q.x,q.y,q.z,{dur:.42,arco:.22,al(){son('pasoSuelo',-1.9,.1,1.4,{fuerza:.5});saleGato()}})}
    return f===3&&t>6.5},
    quita(){if(f<3){g.arriba=false;g.ve(false)}}}},
  // Alguien está botando una pelota. Y la suelta.
  pelota(){let t=0,n=0,f=0,b=null;const ida=()=>{const d=5.35,v=2.35+.25*n;b=suelta(S.pelota,{r:.115,m:.3,rebota:.66,roza:.4,frena:.30},[-2.55,.16,1.78],[1.62/d*v,.2,-5.2/d*v],(v,q)=>{if(v>.7)son(q.z<-3.3?'verjaMeneo':'boteDentro',q.x,q.y,q.z,{fuerza:min(1.2,v*.42),tono:q.z<-3.3?1.25:1});if(q.z<-3.25&&v>.8){D.empujon(.55);susto(.35)}});rodando(b).rueda='ruedaBola';b.guia={x:-.96+.1*n,z:-3.6,pasa:-3.22,v0:2.3+.2*n,v1:1.35,d:5.4,s:.10}}
   const o={tick(dt){t+=dt;if(f===0){for(const [i,s] of [[1,1.3],[2,2.15],[3,3.0]])if(n===i-1&&t>s){n=i;son('boteDentro',-3.1,.1,1.9,{fuerza:.9});if(i===1)di('¿Eso qué es?',{dur:1.2,tarda:.3})}if(t>4.3){f=1;t=0;n=0;ida()}}
     else if(f===1){if(t>2.2&&b.p.z<-2.6&&hypot(b.v.x,b.v.z)<.5||b.duerme||t>7){f=2;t=0;if(!n)di('Pues… toma.',{dur:1.3,tarda:.7})}}
     else if(f===2&&t>9)return true
     else if(f===3){if(n<3){if(t>2.6+.5*n){f=1;t=0;ida();M.sonar('corazon');if(n===2)son('risita',-2.6,.8,1.9,{tono:.8,fuerza:.8})}}else if(t>3.4){f=4;t=0;D.contesta('…gracias',[-2.6,1.0,1.9]);M.luego(1.0,()=>{susto(.2);di('¡DE NADAAA!',{dur:1.2,clase:'grito'})});retira(S.pelota)}}
     return f===4&&t>2.6},
    // Se la devuelves de una patada.
    empuja(){if(f!==2)return false;n++;f=3;t=0;F.despierta(b);const d=hypot(-2.4-b.p.x,1.9-b.p.z)||1;b.v.set((-2.4-b.p.x)/d*4.1,.9,(1.9-b.p.z)/d*4.1);b.guia=null;rodando(b);son('pasoSuelo',b.p.x,.1,b.p.z,{fuerza:1});son('boteDentro',b.p.x,.1,b.p.z,{fuerza:.8});return true},get llama(){return f===2},quita(){if(f!==4)retira(S.pelota)}};return o},
  // El escondite inglés: la silla se acerca en cuanto no la ves, y para eso basta un parpadeo. Pero si la pillas, al principio.
  silla(){let k=0,t=0,q=0,si=0,no=0,fin=0,f=0,dicho=0;ponSilla(SILLAS[0]);const corre=n=>{const [a,b]=silla;q=si=no=dicho=0;ponSilla(SILLAS[n]);son('arrastra',a,.2,b,{fuerza:1.1+.2*k,tono:n?1+.05*k:.82})}
   const anda=()=>{corre(++k);M.luego(.7,()=>M.sonar('corazon',{fuerza:.7+.25*k}));if(k===1)di('La silla… ¿no estaba allí?',{dur:1.8,tarda:.9})},vuelve=()=>{f=4;k=0;corre(0);D.contesta('…jo.',[-2.2,1.0,1.5],{tarda:1.0})}
   return {get tiembla(){return k===2&&si>1.3&&!fin?min(1,(si-1.3)/1.5):0},
    parpadea(){if(k<3&&!fin&&q>1.6)anda();else if(f===3&&t-fin>7.4)vuelve()},
    tick(dt){t+=dt;q+=dt;const [a,b]=silla,ve=D.seVe(a,.55,b)||D.seVe(a,.92,b);if(ve){si+=dt;no=0}else no+=dt
     if(k<3&&!fin){if(no>.45&&q>1.6&&(si>.4||t>4))anda();else if(ve&&si>[2.8,2.4,3.6][k])D.guina=true}
     if(k===2&&ve&&si>.35&&!dicho){dicho=1;di('¡Se ha movido!',{dur:1.1})}if(k===2&&ve&&si>1.5&&dicho===1){dicho=2;di('No parpadees. No parpadees…',{dur:1.8,clase:'susurro'})}
     if(k===3&&!fin&&ve&&q>.08){fin=t;susto(.8);di('¡AAAH!',{dur:1.0,clase:'grito'})}
     const w=fin?t-fin:0;if(w>1.8&&f===0){f=1;di('¿Estás jugando al escondite inglés?',{dur:2.0})}if(w>4.3&&f===1){f=2;D.contesta('…sí.',[-2.2,1.0,1.5])}if(w>5.7&&f===2){f=3;di('¡Pues te he visto! ¡Al principio!',{dur:1.7,clase:'grito'})}
     if(f===3&&w>7.6){if(ve)D.guina=true;else vuelve()}return f===4&&q>4||t>60},quita(){D.guina=false}}},
  // Uno con sombrero, muy quieto, junto al pilar.
  abrigo(){const m=S.chubasquero;let t=0,v=0,f=0,sw=0,no=0,av=0;m.visible=true;return {tick(dt){t+=dt;const ve=D.mirando(-2.92,1.1,.08,.22);if(ve){v+=dt;no=0}else no+=dt
     // Si no se le ve, se hace notar: un crujido de aquel lado y la percha que se mece.
     if(f===0&&!v&&t>4.5*(av+1)&&av<4){av++;sw=.55;son('cruje',-2.9,1.4,.1,{fuerza:1.5,variante:av%3})}
     if(f===0&&v>.7){f=1;M.sonar('corazon',{fuerza:1.2});M.luego(.5,()=>M.sonar('corazon',{fuerza:1.3}));di('Hay… hay alguien.',{dur:1.5})}
     else if(f===1&&v>2.4&&D.ojo()>.85){f=2;t=0;sw=1;son('gotaEco',-2.9,1.5,.1,{fuerza:1.2});di('¡Anda! Un chubasquero.',{dur:1.6,tarda:.5})}
     else if(f===2&&no>.7){f=3;t=0;m.visible=false;son('cruje',-2.9,1.2,.1,{fuerza:1.2})}
     else if(f===3&&ve&&v>.2){f=4;t=0;susto(.7);di('¿¡Y el chubasquero!?',{dur:1.6})}
     sw=max(0,sw-dt*.3);const a=.075*sw*sin(K.t*4.2)+.006*sin(K.t*1.1);m.rotation.set(0,PI,a,'YXZ');m.position.set(-2.92+sin(a)*1.42,1.42*(1-cos(a)),.08);if(f===4&&t>4)D.guina=true;return f===5||t>26},parpadea(){if(f===4&&t>4)f=5},quita(){m.visible=true;m.rotation.set(0,PI,0,'YXZ');m.position.set(-2.92,0,.08)}}},
  // Había luz.
  vela(){let t=0,v=0,f=0;D.enciende();return {tick(dt){t+=dt;if(f===0){if(D.mirando(pabilo[0],.5,pabilo[2],.30))v+=dt;if(v>1.0||t>7){f=1;t=0;D.sopla();M.luego(.25,()=>susto(.35));M.luego(.8,()=>di('¡La han apagado!',{dur:1.5}))}}else if(f===1&&t>3.4){f=2;son('muelles',-4.3,.4,-2,{fuerza:1.1});M.luego(1.1,()=>D.contesta('…zzz',[-4.3,.8,-2]))}return f===2&&t>6.5},quita(){if(!f)D.sopla()}}},
  // El carrito solo anda cuando no lo miras.
  carrito(){const m=S.carrito,R=[[2.62,-.35],[1.75,-1.7],[.35,-2.62],[-.55,-2.86]];let u=0,t=0,s=0,v=0,vio=0,fin=0,ya=false,g0=2.5;return {parpadea(){ya=fin>0&&t-fin>4},tick(dt){t+=dt;const p=m.position,ve=D.mirando(p.x,.6,p.z,.52);if(fin){if(t-fin>4)D.guina=true;return ya||t-fin>9}
     const quiere=!ve&&t>1.6||t>24?.62:0;if(quiere&&v<.02&&u<1){son('carritoAnda',p.x,.4,p.z,{fuerza:1.2});s=1.7}v=M.hacia(v,quiere,quiere?3:26,dt);if((s-=dt)<0&&quiere){s=1.7;son('carritoAnda',p.x,.4,p.z,{fuerza:1.2})}
     if(ve&&u>.04&&!vio){vio=1;di('Ese carrito…',{dur:1.2});M.sonar('corazon')}
     if(v>.01){u=min(1,u+v*dt/4.3);const q=u*3,i=min(2,floor(q)),w=q-i,a=R[i],b=R[i+1];p.x=mez(a[0],b[0],w);p.z=mez(a[1],b[1],w);p.y=alto(p.x,p.z)+.004*abs(sin(u*90));g0+=M.vuelta(atan2(b[0]-a[0],b[1]-a[1])-g0)*(1-exp(-3*dt));m.rotation.set(0,g0+.03*sin(u*70),.02*sin(u*50),'YXZ');A.alumbraYa(m)}
     if(u>=1){fin=t;son('verjaMeneo',-.6,.6,-3.3,{fuerza:1});D.empujon(.8);susto(.8);M.luego(.3,()=>di('¡Que venía solo!',{dur:1.5}))}return t>40},quita(){S.pon(m,2.62,alto(2.62,-.35),-.35,2.5,0,.03)}}},
  // Uno resfriado.
  estornudo(){let t=0,f=0;return {tick(dt){t+=dt;if(f===0&&t>3.4){f=1;t=0;D.estornuda();M.luego(.42,()=>susto(.45));D.jesus=9}return f===1&&t>9},quita(){D.jesus=0}}},
  // Te han dibujado.
  retrato(){let t=0,v=0,f=0;if(!mem.d){mem.d=1;escribe();mem.guarda()}return {tick(dt){t+=dt;if(D.mirando(-.62,.80,4.0,.17))v+=dt;if(f===0&&v>1.1&&D.ojo()>.7){f=1;t=0;son('tiza',-.6,1,4,{fuerza:1.2});di('¡Pero si soy yo!',{dur:1.7});M.luego(1.6,()=>M.sonar('corazon'))}return f===1&&t>4||t>22},fija:.46,quita(){}}}
 }
 D.SUCESOS=Object.keys(SUCESOS)
 // ── Lo mismo, pero a la vista de toda la pandilla (ratos/atreves.js) ──
 D.ponSilla=k=>{ponSilla(SILLAS[k]);son('arrastra',silla[0],.2,silla[1],{fuerza:1.2+.15*k})}
 D.estornuda=()=>{son('estornudoDentro',-3.8,1.6,2.4,{fuerza:1.6});M.luego(.42,()=>{D.palomas?.();for(let i=0;i<5;i++)M.motas(enMundo(-3+random()*3.6,2.52,-1+random()*3),{n:7,color:['#8d8578','#a79c8a'],vel:.12,sube:0,cae:.7,roza:1.4,dur:2.4,tam:.022,crece:1.6,ancho:.3,alfa:.4,suave:true});D.contesta('¡ACHÍS!',[-3.0,1.7,2.4],{mudo:true,clase:'eco grande'})})}
 // El gato sale disparado por el roto de abajo y se va derecho a la esquina.
 D.escapa=()=>{D.corta();const g=gato(),p=enMundo(-.95,alto(-.95,-2.5),-2.5),[X,Z]=alMundo(9.5,-8.4);g.calma?.();g.pon(p.x,p.y,p.z,PI+.118);g.arriba=false;g.ocio=false;g.ve(true);g.fulgor=0;g.anda(X,Z,{v:4.6,ruta:[[GATERA,-3.12],[GATERA,-3.45],[GATERA,-3.86],[.9,-4.5],[4.2,-4.35],[5.7,-4.85],[7.6,-6.2]].map(([x,z])=>alMundo(x,z)),al(){g.ve(false)}});g.di('bufido',{fuerza:1.8});return g}
 // Un pelotazo contra la verja, desde lo oscuro.
 D.pelotazo=al=>{D.corta();let dio=false;const b=suelta(S.pelota,{r:.115,m:.3,rebota:.62,roza:.4,frena:.5},[-1.85,.6,1.9],[2.30,3.5,-8.7],(v,q)=>{if(!dio&&q.z<-3.1){dio=true;S.vel[0]+=3.0;S.vel[1]+=2.4;S.dormida=0;son('verjaGolpe',q.x,q.y,q.z,{fuerza:1.4});al?.()}else if(v>.7)son('boteDentro',q.x,q.y,q.z,{fuerza:min(1.2,v*.35)})});b.rueda='ruedaBola';return b}
 // El chubasquero se descuelga y viene a saltitos. `u`: de 0, en su clavo, a 1, casi en la verja.
 const SALTOS=[[-2.92,.08],[-2.35,-.85],[-1.75,-1.75],[-1.15,-2.60]]
 D.brinca=(u,t)=>{const m=S.chubasquero,q=min(2.999,max(0,u)*3),i=floor(q),w=q-i,a=SALTOS[i],b=SALTOS[i+1],v=sv(w);m.visible=true;m.position.set(mez(a[0],b[0],v),.30*sin(PI*w)*(u>0&&u<1),mez(a[1],b[1],v));m.rotation.set(-.16*sin(PI*w),PI-.25*sv(u*2),(u<=0?.07*sin(t*17)*min(1,t*2):.10*sin(q*PI)),'YXZ');A.alumbraYa(m)}
 D.cuelga=()=>{const m=S.chubasquero;m.visible=true;m.rotation.set(0,PI,0,'YXZ');m.position.set(-2.92,0,.08);A.alumbraYa(m)}
 // Los primeros, en orden; luego, por sorteo y sin repetir hasta que salgan todos.
 const ORDEN=['gato','pelota','abrigo','retrato','carrito','silla','estornudo','vela']
 function toca(){const n=ORDEN.length;mem.q=mem.q??0;if(mem.q<n)return ORDEN[mem.q++];if(!D.lista?.length){D.lista=ORDEN.filter(k=>k!==D.ultimo&&k!=='retrato');for(let i=D.lista.length-1;i>0;i--){const k=random()*(i+1)|0;[D.lista[i],D.lista[k]]=[D.lista[k],D.lista[i]]}}return D.lista.pop()}
 D.empieza=(cual=toca())=>{D.corta();if(cual!=='gato'&&G?.root.visible)G.ve(false);D.ultimo=cual;D.va=Object.assign(SUCESOS[cual](),{id:cual});return cual}
 D.corta=()=>{const v=D.va;D.va=null;v?.quita()}
 // ── La piedrecita ──
 let echada=null;const TOC=(v,q,caja)=>{const s=cajas.find(c=>c.s&&abs(q.x-c.x)<c.w+.05&&abs(q.z-c.z)<c.d+.05&&q.y<c.y+c.h+.04)?.s,f=min(1.25,.25+v*.22);if(v<.6)return;son(s==='bote'?'candadoToca':s==='somier'?'muelles':s==='verja'?'cadenaToca':'tocDentro',q.x,q.y,q.z,{fuerza:f,variante:floor(random()*4),tono:M.entre(.94,1.08)})}
 const VUELVE=['piedra','dos','ay','canica','piedra']
 D.tira=(x,y,z,vx,vy,vz)=>{retira(S.piedra);const b=suelta(S.piedra,{r:.026,m:.05,rebota:.44,roza:.5,frena:1.5},[x,y,z],[vx,vy,vz],TOC);b.w.set(random()*20,0,random()*20);b.rueda='ruedaPiedra';mem.p=(mem.p||0)+1;const n=mem.p-1;echada={t:0,b,que:n<4?VUELVE[n]:M.elige(VUELVE.filter(q=>q!==D.anterior)),espera:M.entre(1.3,2.4),f:0};D.anterior=echada.que}
 const devuelve=(malla,que,lado=0)=>{const z0=1.75,x0=-.75+lado,x1=-1.0+lado*.5,d=hypot(x1-x0,-3.4-z0),v=sqrt(2*.52*d)*1.06,b=suelta(malla,{r:que==='canica'?.019:.026,m:.05,rebota:.30,roza:.5,frena:.52},[x0,.075,z0],[(x1-x0)/d*v,0,(-3.4-z0)/d*v],TOC);rodando(b).rueda='ruedaPiedra';b.guia={x:x1,z:-3.36,v0:1.9,v1:.30,d,s:.16};return b}
 function piedrea(dt){const e=echada;if(!e)return;e.t+=dt
  if(e.f===0){if(e.que==='ay'&&e.b.golpes&&e.t>.45){e.f=3;D.contesta(M.elige(['…¡ay!','…¡au!','…¡eh!']),[-2.2,1.0,1.5]);M.luego(.9,()=>di('¡PERDÓN!',{dur:1.1,clase:'grito'}));e.t=0;return}
   if((e.b.duerme||e.t>3.6)&&(e.espera-=dt)<0){e.f=1;e.t=0;retira(S.piedra);M.sonar('corazon',{fuerza:.8});e.r=devuelve(e.que==='canica'?S.canica:S.piedra,e.que);if(e.que==='dos')M.luego(.7,()=>{if(echada===e)devuelve(S.canica,'canica',.22)})}}
  else if(e.f===1&&(e.r.p.z<-3.15||e.r.duerme||e.t>9)){e.f=2;e.t=0;di({piedra:M.elige(['Me la han devuelto…','¡Ha vuelto!','La misma. Ha vuelto la misma.']),dos:'He tirado una… y vuelven dos.',canica:'¡Esto no es mío! ¡Es una canica!'}[e.que],{dur:2.0,tarda:.3})}
  else if(e.f>1&&e.t>3)echada=null}
 D.ocupada=()=>!!echada&&echada.f<2
 // ── Lo que se cae cuando se zarandea la verja ──
 let cae=0;const LATA=()=>{const X=escalera.x0-4.4*escalera.paso,Y=.05+5*escalera.alza+.112;S.pon(S.lata,X,Y,2.14,.4);if(con.has(S.lata)){F.quitar(con.get(S.lata));con.delete(S.lata)}S.lata.visible=true}
 D.cae=()=>{const n=cae++%3;if(n===0){let k=0;const p=S.lata.position;const b=suelta(S.lata,{r:.08,h:.11,m:.35,rebota:.42,roza:.45},[p.x,p.y+.02,p.z],[.35,.9,-1.25],(v,q)=>{if(v>1.1&&k++<5)son(k===1?'lataDentro':'lataSuelo',q.x,q.y,q.z,{fuerza:min(1.5,v*.35)})});b.w.set(-3,1,2)}
  else if(n===1){son('tablasCaen',4.2,.4,-2.2,{fuerza:1.5});for(let i=0;i<3;i++)M.motas(enMundo(3.6-i*.7,.3,-1.9),{n:9,color:['#8d8578','#a79c8a'],vel:.5,sube:.35,cae:.12,roza:1.6,dur:2.6,tam:.10,crece:2.6,ancho:.3,alfa:.28,suave:true})}
  else{son('muelles',-4.3,.4,-2,{fuerza:1.5});M.luego(.4,()=>son('muelles',-4.3,.4,-2,{fuerza:1,tono:.9}))}
  return n}
 // ── Lo que se oye estando cerca ──
 let gota=1,cruj=9;function ambiente(dt,cerca){if((gota-=dt)<0){gota=M.entre(2.6,6.5);if(cerca<7){son('gotaEco',-1.55,.05,-.72,{fuerza:cerca<2?1.5:.8,variante:floor(random()*5),tono:M.entre(.9,1.1)});D.gotea?.()}}if((cruj-=dt)<0){cruj=M.entre(11,24);if(cerca<6&&!D.va)son(M.elige(['cruje','cruje','muelles','pasosArriba']),-2+random()*4,2.2,random()*3,{fuerza:.7,variante:floor(random()*3)})}}
 // La gota cae del techo y deja su aro en el charco.
 D.gotea=()=>{S.charco.material.uniforms.gota.value=0}
 // ── Cada visita ──
 // Lo que uno se encuentra al llegar: la silla en otro sitio, la lata otra vez en su escalón.
 D.prepara=()=>{retira(S.pelota);D.cuelga();const L=SILLAS.filter(q=>q!==silla),n=mem.v||0;ponSilla(n<1?SILLAS[0]:L[random()*L.length|0]);LATA();S.pon(S.carrito,2.62,alto(2.62,-.35),-.35,2.5,0,.03);escribe()}
 D.tick=(dt,{asomado,cerca})=>{ambiente(dt,cerca);fisica(dt);gatea(dt);velea(dt);piedrea(dt);if(D.jesus>0)D.jesus-=dt;if(D.va&&D.va.tick(dt)){const v=D.va;D.va=null;v.quita();D.libre=0}if(!D.va)D.libre=(D.libre||0)+dt}
 D.limpia=()=>{D.corta();echada=null;for(const m of [S.pelota,S.piedra,S.canica])retira(m);if(G){G.calma?.();G.ve(false)}if(ojos)for(const o of ojos)o.visible=false;vela.m=vela.k=vela.brasa=0;velea(0);LATA()}
 D.cajas=cajas;D.cuerpos=con;D.gato=gato;D.calienta=()=>{gato();S.pelota.visible=S.piedra.visible=S.canica.visible=false}
 gato();LATA();escribe()
 return D
}
