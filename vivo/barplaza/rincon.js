// El rincón de los críos: la bola de chicle y su pompa, la cabeza metida en el arcón de los helados y la bolsa de
// patatas, que vacía también sirve. Tres ratos cortos, de pie; cada uno es un guion y se juega con una tecla o un dedo.
import * as T from 'three'
import {crearEscena} from '../escena.js'
import {deshace} from '../../luz-personas.js'
import {mordible,frio,vapor} from '../../tacto.js'
import {vidrio} from '../../barplaza.js'
import {LISO,ACERO} from '../../barplaza-obra.js'
import {SUELO} from '../../barplaza-planta.js'
import {PASILLO} from './gente.js'
import {elige} from './memoria.js'
const {sin,cos,PI,min,max,abs,exp,random,hypot,sqrt}=Math,H=PI/2,lim=(v,a,b)=>max(a,min(b,v)),suave=u=>(u=lim(u,0,1))*u*(3-2*u),mez=(a,b,k)=>a+(b-a)*k
const BOLAS=['#e2372c','#f4c321','#2f7fd0','#3f9f4a','#f07fb0','#f3f1ea','#7a3d8f'],SABORES=['#f07fb0','#f07fb0','#5aa7e8','#e8503f','#8f5ab8','#f2cf3a']
const BLANCO=new T.Color('#ffffff'),CU=-8.92,CV=[3.21,3.45],Y0=SUELO+.875,TAPA=[-8.77,SUELO+.884,-3.97],BOLSA=[-4.805,1.183,-4.634]
export function crearRincon(X){
 const {K,M,guion,cosas}=X,{conchi,ramon,paco,julian,todos,R}=X.gente,yo=X.yoCuerpo,I=cosas.I,{pon,pieza,repite}=cosas,cab=K.player.head,son=(id,q,o)=>X.suena(id,q,o)
 const E={man:false,t:0},a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler()
 let esc=null,s=null,hielo=null,revuelto=false
 const boca=(v=a)=>I.worldToLocal(cab.localToWorld(v.set(0,-.128,.236)))
 // Un punto delante de quien juega: tanto hacia delante, a esta altura y tanto a su izquierda.
 const ante=(d,y,l=0)=>{const g=K.rumbo-X.rumboBar(0),[u,v]=X.uv;return [u+d*sin(g)+l*cos(g),y,v+d*cos(g)-l*sin(g)]}
 const piel=(o={})=>{const m=new T.MeshStandardMaterial({roughness:.45,...o});m.onBeforeCompile=deshace;return m},malla=(nombre,g,m,padre=I)=>{const x=new T.Mesh(g,m);x.name=nombre;x.visible=false;x.frustumCulled=false;padre.add(x);return x}
 const dice=(o,L,op)=>o.di(Array.isArray(L)?elige(L):L,{dur:1.8,ya:true,...op})
 const mira=()=>X.yo&&[X.yo[0],X.yo[1]+1.1,X.yo[2]]

 // ══ Las cosas ══
 // Las bolas de las dos máquinas, y sus manivelas. Al girar una, todo el montón se recoloca.
 const NB=36,bolas=repite('Bolas de chicle',o=>{o.de(LISO).bola('#ffffff',0,0,0,.0150,.0150,.0150,8,6)},NB*2,[CU,Y0,3.33,.4]),manis=repite('Manivelas del chicle',o=>{o.de(ACERO).caja('#c9ced0',0,0,0,.018,.015,.058,.005).bola('#c9ced0',.004,0,.028,.0105,.0105,.0105,8,6).bola('#c9ced0',.004,0,-.028,.0105,.0105,.0105,8,6)},2,[CU,Y0,3.33,.4])
 const BB=[];{const col=new T.Color();for(const m of [0,1])for(let i=0;i<NB;i++){const h=i/NB,y=-.066+.072*sqrt(h),r=sqrt(max(.0001,.0705**2-y*y))*sqrt((i*.618)%1);BB.push({m,y,r,g:i*2.39996,s:random()*6});bolas.setColorAt(BB.length-1,col.set(BOLAS[(i*3+m*2)%7]))}bolas.instanceColor.needsUpdate=true}
 const maq={g:[0,0],agita:0,t:0}
 function ponMaquina(){for(const [i,o] of BB.entries()){const k=o.m?0:maq.agita,y=Y0+o.y+k*.007*abs(sin(maq.t*31+o.s));bolas.setMatrixAt(i,pon(CU+o.r*cos(o.g),y,CV[o.m]+o.r*sin(o.g),o.s,o.s*2))}bolas.instanceMatrix.needsUpdate=true;for(const m of [0,1])manis.setMatrixAt(m,pon(CU+.094,SUELO+.725,CV[m],0,maq.g[m],0));manis.instanceMatrix.needsUpdate=true}
 ponMaquina()
 const chicle=piel({roughness:.22}),bola=malla('Bola de chicle',new T.SphereGeometry(.0215,16,12),chicle)
 // La pompa: fina por el centro, espesa por el borde, y con temblores cuando ya no puede más.
 const pompa=(()=>{const m=new T.MeshStandardMaterial({color:'#f58fc0',roughness:.08,transparent:true,emissive:'#f58fc0',emissiveIntensity:.10}),u={uFino:{value:0},uT:{value:0}};m.customProgramCacheKey=()=>'pompaBar'
  m.onBeforeCompile=s=>{deshace(s);Object.assign(s.uniforms,u);s.vertexShader='uniform float uT,uFino;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed*=1.+.028*uFino*sin(position.y*7.+uT*23.)*sin(position.x*6.-uT*19.);{float cu=smoothstep(-.62,-1.,position.z);transformed.xy*=1.-.62*cu;transformed.z-=.13*cu;}`)
   s.fragmentShader='uniform float uFino;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{float fr=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),1.8);diffuseColor.a=mix(.84-.34*uFino,.97,fr);outgoingLight+=.10*fr;}\n#include <opaque_fragment>`)}
  const x=malla('Pompa de chicle',new T.SphereGeometry(1,30,22),m);x.renderOrder=6;x.userData.u=u;return x})()
 // Y estampada en la cara, siguiendo la nariz y los mofletes.
 const CARA=(x,y)=>{const d=y+.07;return .254-(1+lim(d/.07,0,1))*x*x-(d<0?3.6:.5)*d*d+.016*exp(-(x*x+(y+.062)**2)/.0011)+.008*exp(-(x*x/.0016+(y+.118)**2/.0005))},AR=10,AS=34
 const cromo=(()=>{const g=new T.BufferGeometry(),n=(AR+1)*AS,ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));for(let i=0;i<AR;i++)for(let j=0;j<AS;j++){const k=(j+1)%AS,A=i*AS+j,B=i*AS+k,C=(i+1)*AS+j,D=(i+1)*AS+k;ix.push(A,C,B,B,C,D)}g.setIndex(ix);return malla('Chicle por la cara',g,piel({roughness:.24,side:T.DoubleSide}),cab)})()
 function estampa(k,z0=0){const P=cromo.geometry.attributes.position;for(let i=0;i<=AR;i++)for(let j=0;j<AS;j++){const w=j/AS*2*PI,l=1+.20*sin(w*3+1.2)+.13*sin(w*5+2)+.07*sin(w*9),r=(.018+.106*k)*l*i/AR*(1-.52*max(0,sin(w))**.7),x=cos(w)*r*1.12,y=-.112+sin(w)*r;P.setXYZ(i*AS+j,x,y,CARA(x,y)+(i===AR?-.003:.004+.004*sin(i/AR*PI))+.05*z0*(1-i/AR))}P.needsUpdate=true;cromo.geometry.computeVertexNormals()}
 estampa(1)
 // La tapa del arcón, que corre por encima de la otra.
 const tapa=new T.Group();tapa.name='Tapa del arcón';tapa.position.set(...TAPA);I.add(tapa);tapa.add(pieza('Marco de la tapa',o=>{o.de(ACERO);for(const w of [-1,1])o.caja('#c9ced0',w*.285,0,0,.026,.016,.50,.004).caja('#c9ced0',0,0,w*.238,.57,.016,.026,.004);o.de(LISO).caja('#2f63b0',.225,.014,0,.030,.016,.15,.006).caja('#fdfdf9',-.05,.0085,.05,.20,.001,.12,0,.1)},{padre:null}),pieza('Cristal de la tapa',o=>o.caja('#dff1f6',0,0,0,.55,.007,.47),{material:vidrio,padre:null}))
 // La foca de verdad: cada una sale con la cara donde le ha dado la gana.
 const foca=new T.Group();foca.name='Polo de la foca';foca.visible=false;foca.scale.setScalar(1.22);I.add(foca)
 const cuerpo=(()=>{const f=new T.Shape(),w=.036,h=.052;f.moveTo(-w+.008,0);f.lineTo(w-.008,0);f.quadraticCurveTo(w,0,w,.010);f.lineTo(w,h);f.absarc(0,h,w,0,PI,false);f.lineTo(-w,.010);f.quadraticCurveTo(-w,0,-w+.008,0);const g=new T.ExtrudeGeometry(f,{depth:.012,bevelThickness:.0065,bevelSize:.0055,bevelSegments:3,curveSegments:12});g.translate(0,.008,-.006);const m=piel({color:'#74bfe9',roughness:.34}),k=mordible(m,{miga:'#d9f2fc',max:5,diente:.10}),x=new T.Mesh(g,m);x.name='Foca';x.frustumCulled=false;foca.add(x);return {x,k}})()
 const rasgos=(()=>{const x=new T.InstancedMesh(new T.SphereGeometry(1,12,9),piel({color:'#ffffff',roughness:.4}),8);x.name='Cara de la foca';x.frustumCulled=false;const col=new T.Color();['#2b1a14','#2b1a14','#fdf6ee','#fdf6ee','#e2372c','#5fa9d6','#5fa9d6','#2b1a14'].forEach((h,i)=>x.setColorAt(i,col.set(h)));foca.add(x);return x})(),RA=[]
 const palo=pieza('Palo del polo',o=>o.de(LISO).caja('#ecd0a0',0,-.002,0,.0185,.118,.0058,.0027),{padre:foca}),letras=[X.bar.carteles.sigue,X.bar.carteles.premio].map((r,i)=>pieza(i?'Premio':'Sigue buscando',o=>o.lamina(0,.014,.0032,.082,.0142,0,r,0,-H),{padre:foca}))
 function moldea(){// Un ojo en la frente, otro en el moflete, y la nariz por ahí.
  const z=.0130,f=()=>random()*2-1,m=random()<.5?1:-1,L=[[-.0155+.005*f(),.064+m*(.006+.008*random()),z,.0050+.0014*random(),.0062+.001*f(),.0030],[.0155+.005*f(),.064-m*(.006+.008*random()),z,.0062+.0034*random(),.0076+.002*random(),.0030],[-.0085+.006*f(),.042+.004*f(),z,.0118,.0088,.0056],[.0085+.007*f(),.042+.005*f(),z,.0112,.0084,.0056],[.011*f(),.049+.010*f(),z+.0045,.0064,.0064,.0060],[-.0400,.030+.008*f(),0,.0095,.0185,.0062],[.0400,.026+.008*f(),0,.0095,.0175,.0062],[.004+.008*f(),.0315+.003*f(),z+.003,.0085,.0016,.0030]]
  RA.length=0;RA.push(...L.map(l=>({l,g:.5*f(),v:true})));ponCara();cuerpo.k.entero();cuerpo.x.visible=rasgos.visible=true;foca.rotation.set(0,0,0)}
 const ponCara=()=>{for(const [i,{l,g,v}] of RA.entries())rasgos.setMatrixAt(i,v?pon(l[0],l[1],l[2],0,0,i===5||i===6?(i===5?-.5:.5):g,l[3],l[5],l[4]):cosas.nada);rasgos.instanceMatrix.needsUpdate=true}
 moldea()
 // La escarcha de la cara: cejas, pestañas, la punta de la nariz y el flequillo.
 const escarcha=(()=>{const L=[];for(let i=0;i<72;i++){const w=i%2?1:-1,t=(i*.618)%1,f=(i*.387)%1;if(i<20)L.push([w*(.038+.095*t),.066+.014*sin(t*PI)+.005*sin(i*4),.0070+.0035*f]);else if(i<26)L.push([.030*(t-.5),-.050+.022*(f-.5),.0045+.0030*f]);else if(i<34)L.push([w*(.085+.06*t),-.070-.055*f,.0040+.0030*f]);else L.push([w*.158*t,.098+.040*f,.0060+.0045*f])}const x=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),piel({color:'#f6fcff',roughness:.7,emissive:'#cfeaff',emissiveIntensity:.30}),72);x.name='Escarcha en la cara';x.frustumCulled=false;x.visible=false;cab.add(x);x.userData.L=L;return x})()
 function hiela(k){escarcha.visible=k>.02;if(k<=.02)return;for(const [i,[x,y,r]] of escarcha.userData.L.entries()){const w=suave((k*1.6-((i*.618)%1)*.9)/.6);escarcha.setMatrixAt(i,pon(x,y,CARA(x,y)+(y>.095?.026:.002),i,i*2,i*3,max(1e-4,r*w*(.8+.5*sin(i*5.1)**2)),max(1e-4,r*w*.7)))}escarcha.instanceMatrix.needsUpdate=true}
 const nieblas=[frio({n:20,radio:.26,alto:.62,talla:.20,denso:.55}),vapor({n:8,radio:.012,alto:.20,talla:.055,color:'#f3fbff',denso:.6})];for(const n of nieblas)I.add(n.malla);nieblas[0].malla.position.set(-8.46,SUELO+.93,-3.98)
 // La bolsa: plana de fábrica, abierta por arriba, y un globo si se le sopla. Se vuelve a hacer solo cuando cambia.
 const BX=14,BY=14,bolsa=(()=>{const g=new T.BufferGeometry(),n=(BX+1)*(BY+1),ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*4),2));for(const l of [0,1])for(let j=0;j<BY;j++)for(let i=0;i<BX;i++){const A=l*n+j*(BX+1)+i,B=A+1,C=A+BX+1,D=C+1;l?ix.push(A,C,B,B,C,D):ix.push(A,B,C,B,D,C)}g.setIndex(ix);const x=malla('Bolsa de patatas',g,piel({map:X.bar.carteles.tex,roughness:.30,side:T.DoubleSide}));x.visible=true;return x})(),forma={h:.30,abre:0,cuello:0,tipo:0,ya:''}
 function haz(){
  const f=forma,k=[f.h.toFixed(3),f.abre.toFixed(2),f.cuello.toFixed(2)].join();if(k===f.ya)return;f.ya=k;const P=bolsa.geometry.attributes.position,n=(BX+1)*(BY+1),W=.112*(1+.24*f.h*f.h),A=.232*(1-.10*f.h)
  for(let j=0;j<=BY;j++)for(let i=0;i<=BX;i++){const u=i/BX*2-1,v=j/BY*2-1,al=.5+.5*v,cu=f.cuello*suave((al-.66)/.34),pl=(1-abs(u)**2.4)*(1-max(0,abs(v)-.10)**2.2*1.12),ar=.0034*(1-.75*f.h)*sin(i*2.7+j*1.3)*cos(j*2.1-i*.8);let z=max(0,pl)*(.018+.078*f.h)+ar*max(0,pl)*3+f.abre*(1-u*u)*suave((al-.72)/.28)*.026;z*=1-.7*cu;const x=u*W/2*(1-.72*cu)*(1-.16*f.h*v*v),y=v*A/2+(j===BY?.003*sin(i*3.1):0)
   P.setXYZ(j*(BX+1)+i,x,y,z+.0008);P.setXYZ(n+j*(BX+1)+i,x,y,-z*.92-.0008)}P.needsUpdate=true;bolsa.geometry.computeVertexNormals();if(f.tuya)bolsa.scale.setScalar(1+.34*max(0,f.h-.35)/.65)}
 function etiqueta(t){forma.tipo=t;const [u0,v0,u1,v1]=X.bar.carteles.patatas[t],U=bolsa.geometry.attributes.uv,n=(BX+1)*(BY+1);for(let j=0;j<=BY;j++)for(let i=0;i<=BX;i++){const u=i/BX,v=j/BY;U.setXY(j*(BX+1)+i,mez(u0,u1,u),mez(v0,v1,v));U.setXY(n+j*(BX+1)+i,mez(u0,u1,.12+.05*u),mez(v0,v1,.02+.04*v))}U.needsUpdate=true}
 function repon(){etiqueta((forma.tipo+1+(random()*4|0))%5);Object.assign(forma,{h:.30,abre:0,cuello:0,tuya:false});haz();bolsa.position.set(...BOLSA);bolsa.rotation.set(-.10,-H+.35,.05,'YXZ');bolsa.scale.setScalar(1);bolsa.visible=true}
 repon()
 const patata=malla('Una patata',(()=>{const g=new T.CircleGeometry(.023,16),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);P.setZ(i,(x*x-y*y)*17+.0015*sin(i*2.3))}g.computeVertexNormals();return g})(),piel({color:'#f4c84e',roughness:.6,side:T.DoubleSide}))
 // La mosca que no se entera.
 const mosca={x:malla('Mosca',new T.SphereGeometry(.0085,7,5),new T.MeshBasicMaterial({color:'#15181a'})),t:0,s:9,va:false}

 // ══ Un rato, el que sea ══
 const toque=(gesto='toca',tras=.6,tope=0)=>{let t=0;if(s)s.pul=0;return dt=>{if(!s)return true;esc.ensenaSi(gesto,dt,tras);t+=dt;if(s.pul||tope&&t>tope){s.pul=0;esc.ensenaSi(null,0);return true}return false}}
 const dura=(d,f)=>{let t=0;return dt=>{t+=dt;const k=min(1,t/d);f(k,dt,t);return k>=1}}
 // Con el quinto dato se mira con sus ojos: el punto de vista va contado desde la cabeza, y la cabeza no se pinta.
 const plano=(o,m,f=46,k=6,propia=0,corta=true)=>{if(!s)return;s.cam=[o,m,f,k,propia];yo.sinCabeza=!!propia;if(corta)M.ojoNuevo=true}
 // Una mano que no suelta la cosa: va donde va ella.
 const con=(o,du=0,dy=0,dv=0)=>()=>{const w=o.position||o;return [w.x+du,w.y+dy,w.z+dv]}
 function* masca(d,k=1){let t=0,m=.05;yield dt=>{t+=dt;if((m-=dt)<0){m=.46;son('bar:mastica',boca().toArray(),{fuerza:.55+.2*k,tono:.80+.10*random()})}muele(t,k);return t>d}}
 const muele=(t,k=1)=>{const w=sin(t*13.6);yo.D.hincha=(.36+.26*w)*k;yo.D.aprieta=(.34-.34*w)*k;yo.D.tuerce=.34*sin(t*6.8)*k}
 const quietaCara=()=>{for(const n in yo.D)yo.D[n]=0}

 // ── La bola de chicle ──
 // Se pone a un lado de la máquina: así se ven a la vez la manivela, las bolas y las ganas.
 const CH={llega:[[-7.55,1.55,1.75],[-8.75,1.02,3.0],42,4],mani:[[-7.98,1.22,3.34],[-8.80,1.00,3.05],42,6],cara:[[-9.26,1.34,2.18],[-8.86,1.22,2.80],44,6]}
 function* chicles(){
  const v=CV[0],color=elige(SABORES);chicle.color.set(color);pompa.material.color.set(color).lerp(BLANCO,.18);pompa.material.emissive.copy(chicle.color);cromo.material.color.copy(pompa.material.color)
  // Una vuelta entera a la manivela: aguantando va sola; a toquecitos, también llega.
  plano(...CH.mani);yo.Q.inclina=.20;yo.vista=()=>[CU+.02,SUELO+.80,v];const nudo=()=>[CU+.114,SUELO+.725+.026*sin(maq.g[0]),v-.026*cos(maq.g[0])];yo.lleva(1,nudo,'pinza',{dur:.3});yo.lleva(0,[CU-.02,Y0+.03,v-.088],'alto',{dur:.34});yield .30
  let w=0,g=0,paso=.5;s.pul=0;yield dt=>{if(s.pul){s.pul=0;w=max(w,7.5)}w=E.man&&E.t>.12?w+(5.4-w)*(1-exp(-9*dt)):w*exp(-5*dt);g+=w*dt;maq.g[0]=g;maq.agita=max(maq.agita,min(1,w*.16));if(g>paso){paso+=PI/5;son('bar:manivela',[CU+.1,.85,v],{tono:.92+.05*(random()*3|0)})}yo.Q.giro=.06*sin(g);yo.Q.ladea=.05*sin(g+1);yo.D.contenta=.8;esc.ensenaSi('manten',dt,.5);return g>=2*PI}
  esc.ensenaSi(null,0);maq.g[0]=0;maq.agita=1;yo.Q.giro=yo.Q.ladea=0;son('bar:baja',[CU,.95,v]);yo.lleva(1,[CU+.135,SUELO+.672,v-.01],'bajo',{dur:.22});yo.vista=()=>[CU+.1,SUELO+.67,v];yield .44
  bola.visible=true;yield dura(.17,k=>bola.position.set(CU+.070+.034*k,SUELO+.684+.010*sin(PI*k),v));son('bar:fichita',[CU,.8,v],{tono:.8});yield .10
  // La enseña, la lanza y la caza con la boca.
  p.copy(bola.position);yo.lleva(1,()=>[p.x+.004,p.y-.016,p.z-.010],'pinza',{dur:.12});yield .14;b.copy(p);const en=()=>ante(.235,1.085,.07);s.g=-H;s.kg=11;yo.baja(0);plano(...CH.cara);yield dura(.34,k=>{const f=suave(k),t=en();p.set(mez(b.x,t[0],f),mez(b.y,t[1],f)+.05*sin(PI*k),mez(b.z,t[2],f));bola.position.copy(p)});yo.Q.inclina=0;yo.vista=()=>[p.x,p.y,p.z];yo.D.contenta=1;const g1=()=>{const t=en();p.set(t[0],t[1],t[2]);bola.position.copy(p)}
  {const f=toque('toca',.45,2.4);yield dt=>{g1();return f(dt)}}
  yo.Q.nuca=.10;yield dura(.13,k=>{g1();p.y-=.045*k;bola.position.copy(p)});b.copy(p);yo.Q.nuca=-.40;yo.D.bosteza=1;yo.D.contenta=0;yo.baja(1);son('zas',[p.x,p.y,p.z],{fuerza:.22,tono:1.7});yield dura(.62,k=>{boca(c);const w=k*k;p.set(mez(b.x,c.x,w),mez(b.y,c.y,k)+.40*4*k*(1-k),mez(b.z,c.z,w));bola.position.copy(p)})
  bola.visible=false;yo.D.bosteza=0;yo.Q.nuca=0;son('bar:chas',boca().toArray(),{fuerza:.6,tono:.6});yo.vista=null;yo.baja(1);yield* masca(1.15);let rotas=0
  for(let n=0;n<7;n++){
   // Mascando, que es gerundio, hasta que apetezca soplar.
   let t=0,m=.3;s.pul=0;plano(...CH.cara.slice(0,3),4,0,false);yield dt=>{t+=dt;if((m-=dt)<0){m=.46;son('bar:mastica',boca().toArray(),{fuerza:.5,tono:.85})}muele(t);yo.D.contenta=.5;esc.ensenaSi('manten',dt,.7);return !!s.pul}
   esc.ensenaSi(null,0);quietaCara();const L=.128+.036*random();let r=.012,f=0,ruido=0;t=0;pompa.visible=true;cab.add(pompa)
   yield dt=>{t+=dt;const sopla=E.man||t<.30;if(!sopla)return true;r+=dt*(.066-.020*r/L);f=s.f=r/L;infla(r,f);if((ruido-=dt)<0){ruido=.33;son('bar:infla',boca().toArray(),{tono:.78+.75*f,fuerza:.7+.5*f})}yo.D.redonda=.9;yo.D.hincha=1.05-.35*f;yo.D.bizca=f>.18&&f<.72?.75:0;yo.D.pasma=lim((f-.62)*2.4,0,1);yo.D.ceja=.7*f;yo.Q.inclina=-.10*f;yo.Q.tuerce=f>.7?.02*sin(t*34)*(f-.7)*3:0;if(f>.62&&!s.aviso){s.aviso=true;dice(paco,['¡Eso no es una pompa, es un globo!','¡Sopla, sopla, que sale volando!'])}return f>=1}
   s.aviso=false;yo.Q.tuerce=0;yo.D.bizca=0
   if(f>=1){rotas++;yield* revienta(r,color,rotas)}
   else if(f>.86){yield* vuela(r);return}
   else{const r0=r;son('bar:chup',boca().toArray());yield dura(.13,k=>infla(r0*(1-k)+.004,f*(1-k)));pompa.visible=false;quietaCara();yo.Q.inclina=0;yo.D.contenta=1;if(f>.55)dice(paco,['Bah. Yo las hacía el doble.','¡Cobarde! ¡Si aún le cabía aire!']);yield* masca(.5)}}}
 function infla(r,f){pompa.position.set(0,-.124,.240+r*1.02);pompa.rotation.set(.10,0,0);pompa.scale.set(r,r*(1+.03*sin(s?.t*9||0)),r);const u=pompa.userData.u;u.uFino.value=lim((f-.35)/.6,0,1);u.uT.value=X.t}
 function* revienta(r,color,n){
  const q=boca().toArray();pompa.visible=false;son('bar:plop',q,{tono:1.15-1.6*r});M.golpe(.007);X.motas(q,{n:18,color:[color,'#ffd9ec'],forma:'trozo',vel:1.1,sube:.7,cae:3.6,dur:.8,tam:.011,suave:0,ancho:.10});quietaCara();cromo.visible=true;yo.D.cierra=1;yo.Q.inclina=-.16;yo.Q.nuca=-.12;yield dura(.08,k=>estampa(.35+.75*k,1-k));yield dura(.14,k=>estampa(1.10-.10*k,.25*sin(PI*k)));yo.Q.inclina=0;yo.Q.nuca=0;yield .34
  yo.D.cierra=0;yo.D.pasma=.9;yo.D.bizca=.8;n===1?dice(ramon,['Ara sí que fas bona cara.','¿Hola? ¿Hay alguien ahí?']):dice(elige([paco,julian]),['¡Otra vez! ¡Que te quedas sin cejas!','Eso con jabón no sale, ¿eh?','¡Pero si le ha crecido la nariz!']);yield .85;yo.D.pasma=yo.D.bizca=0
  // Se recoge con dos dedos y la lengua, y a la boca otra vez: aquí no se tira nada.
  const borde=()=>{c.set(.062,-.10,.262);I.worldToLocal(cab.localToWorld(c));return [c.x,c.y,c.z]};yo.lleva(1,borde,'pinza',{dur:.20});yo.D.saca=.9;yield .20;son('bar:servilleta',q,{fuerza:.3,tono:.7});yield dura(.46,(k,dt,t)=>{estampa(1-.92*suave(k),.5*sin(PI*k));yo.Q.tuerce=.10*sin(t*15)});cromo.visible=false;yo.Q.tuerce=0;yo.D.saca=0;yo.baja(1);son('bar:chup',q,{tono:.8});yield* masca(.55)}
 // La que se escapa: sube, cruza el bar y acaba donde acaba todo lo que vuela aquí dentro.
 function* vuela(r){
  boca(p);p.x-=r*1.1;I.add(pompa);pompa.position.copy(p);son('bar:chup',p.toArray(),{tono:1.5});quietaCara();yo.D.pasma=1;yo.D.bosteza=.35;yo.Q.inclina=0;pompa.rotation.set(0,-H,0);const u=pompa.userData.u;u.uFino.value=.25;b.copy(p);const fin=[-6.52,2.655,2.16];let t=0;yo.vista=()=>[p.x,p.y,p.z];s.cam=[[-9.32,1.46,2.36],[p.x,p.y,p.z],50,5];s.sigue=p
  dice(paco,['¡Que se escapa! ¡Que se escapa!','¡Cierra la persiana, Conchi!']);yield dura(.2,k=>pompa.scale.set(r*(1+.10*sin(PI*k)),r*(1-.08*sin(PI*k)),r));yield dt=>{t+=dt;const k=min(1,t/3.5),f=suave(k);p.set(mez(b.x,fin[0],f)+.07*sin(t*2.1),mez(b.y,fin[1],k**.8)+.03*sin(t*3.4),mez(b.z,fin[2],f)+.10*sin(t*1.6)*(1-k));u.uT.value=t*.4;pompa.position.copy(p);pompa.scale.set(r*(1+.05*sin(t*5)),r*(1-.05*sin(t*5)),r);yo.Q.nuca=-.30*f;for(const o of [ramon,paco,julian])if(t>.6&&!o.mirando){o.mirando=o.pompa=true;o.mirar=()=>[p.x,p.y,p.z]}return k>=1}
  pompa.visible=false;cab.add(pompa);son('bar:plop',p.toArray(),{tono:1.2,fuerza:1.1});son('bar:vuelo',p.toArray(),{fuerza:.8});X.motas(p.toArray(),{n:26,color:[chicle.color.getStyle(),'#ffd9ec','#ffffff'],forma:'trozo',vel:1.6,sube:.3,cae:2.4,roza:1.3,dur:1.8,tam:.014,suave:0,ancho:.1});cosas.van.w*=.55;for(const o of [ramon,paco,julian])if(o.pompa){o.pompa=o.mirando=false;o.mirar=null}yield .55;s.sigue=null;plano(...CH.cara);yo.vista=null;yo.Q.nuca=0;yo.D.pasma=0;yo.D.bosteza=0;yo.D.tuerce=.5;dice(ramon,['Minut de silenci.','Se’n va com ha vingut.']);yield 1.0;yo.D.tuerce=0;yo.D.risa=.8;yo.D.contenta=1;yield .9}

 // ── La cabeza en el arcón, y la foca ──
 const AR_={llega:[[-6.9,1.62,-2.75],[-8.4,.95,-4.0],42,4],tapa:[[-9.12,1.66,-2.98],[-8.50,1.02,-4.06],50,6],dentro:[[-8.80,.60,-4.12],[-8.52,1.06,-3.99],62,7],fuera:[[-6.55,1.30,-2.62],[-8.25,.86,-4.02],40,5],cara:[[-9.02,1.50,-3.42],[-8.30,1.27,-3.98],42,6],cartel:[[-.02,.03,0],[-9.14,1.665,-3.69],43,7,1],palo:[[-.02,.03,0],[-8.42,1.235,-3.975],42,9,1]}
 function* helados(){
  plano(...AR_.tapa);yo.Q.inclina=.26;yo.vista=()=>[-8.75,SUELO+.5,-4.05];const asa=()=>[tapa.position.x+.215,TAPA[1]+.034,tapa.position.z];yo.lleva(0,asa,'barra',{dur:.28});yield .32
  son('bar:tapa',TAPA);s.abierto=true;yield dura(.36,k=>{tapa.position.z=TAPA[2]-.50*suave(k);yo.Q.ladea=.10*suave(k)});s.hielo=1;hielo??=X.dura('bar:motor',TAPA,{fuerza:.5});yo.Q.ladea=0
  for(const m of [0,1])yo.lleva(m,[-8.44,SUELO+.90,-3.97+(m?.20:-.20)],'barra',{dur:.22});yo.D.contenta=.9;s.pul=0;yield dt=>{esc.ensenaSi('manten',dt,.6);return !!s.pul}
  // Agosto en la calle, enero ahí dentro. Mientras se aguante, cabeza abajo.
  esc.ensenaSi(null,0);let t=0,k=0,fr=0,fase=0,m=.2;son('zas',TAPA,{fuerza:.3,tono:.8});yield dt=>{t+=dt;const q=E.man||t<.7;k+=((q?1:0)-k)*(1-exp(-(q?5.5:7)*dt));if(!s)return true
   yo.vuelco=1.30*suave(k);yo.eje=.80;yo.sube=.225*suave(k);yo.Q.inclina=.26*(1-k)+.12*k;yo.Q.nuca=-.42*k;const pa=k*.10;yo.pies=[-1,1].map(w=>({x:0,y:.05*k+pa*.4*(1+sin(t*6.5+w*1.6)),z:-.05*k+pa*sin(t*6.5+w*1.6),punta:.35*k}));if(k>.6){if(fase===0){fase=1;plano(...AR_.dentro);son('bar:frio',TAPA,{fuerza:1})}fr=min(1,fr+dt/3.4)}
   hiela(fr);B_escarcha(.85*fr*(fase===1?1:0));yo.D.cierra=fr<.5&&k>.5?1:0;yo.D.contenta=1;yo.D.risa=k>.5&&fr<.5?.35:0;yo.D.pasma=fr>.8?.5:0;yo.D.aprieta=fr>.6?.5+.5*sin(t*40):0;if(fr>.6)yo.Q.tuerce=.03*sin(t*47)
   if((m-=dt)<0&&k>.6){m=1.5;son('bar:frio',TAPA,{fuerza:.7,tono:.9+.2*random()})}
   if(fase===1&&t>2.1){fase=2;plano(...AR_.fuera);B_escarcha(0);dice(conchi,['¡Que se va el frío!','¡Cierra, que se me hacen sopa!'],{clase:'grito'})}
   if(fase===2&&t>5.2){fase=3;dice(conchi,['¿Te subo una manta o qué?','¡Que ahí no se alquila!']);plano([-8.42,.46,-4.42],[-8.62,1.02,-3.98],60,6)}
   return !q&&k<.05||t>8.6&&k<.05||(t>8.4&&(E.man=false,false))}
  B_escarcha(0);yo.vuelco=yo.sube=0;yo.pies=null;yo.Q.nuca=0;yo.Q.tuerce=0;const helada=fr
  // Vuelve con las cejas blancas… y con algo en la mano.
  plano(...AR_.cara);son('bar:hurga',TAPA);yo.lleva(0,[-8.50,SUELO+.72,-4.02],'pinza',{dur:.14});yo.baja(1);yo.Q.inclina=.42;yield .30;moldea();for(const l of letras)l.visible=false;foca.visible=true;s.racha=(s.racha||0);const premio=random()<.28||(X.focas=(X.focas||0)+1)%3===0;if(premio)X.focas=0
  let gi=.66,alza=0;const po=()=>alza?K.camera.aspect<1?ante(.30,1.235,.105):ante(.285,1.355,.050):ante(.27,1.10,-.075);p.set(-8.52,SUELO+.62,-4.02);b.copy(p);yo.lleva(0,()=>[p.x+.004,p.y-.048,p.z],'pinza',{dur:.08});yield dura(.40,k=>{const f=suave(k),t=po();p.set(mez(b.x,t[0],f),mez(b.y,t[1],f)+.05*sin(PI*k),mez(b.z,t[2],f));ponFoca(gi);yo.Q.inclina=.42*(1-f)});yo.Q.inclina=0;const sigue=()=>{const t=po();const w=alza?1-exp(-.4):1;p.set(p.x+(t[0]-p.x)*w,p.y+(t[1]-p.y)*w,p.z+(t[2]-p.z)*w);ponFoca(gi)}
  if(helada>.45){let t=0;yo.vista=null;nieblas[1].malla.position.copy(boca());yield dt=>{t+=dt;sigue();const w=sin(t*46);yo.Q.tuerce=.045*w;yo.Q.giro=.03*w;yo.D.aprieta=.6+.4*w;yo.D.pasma=.5;yo.D.cierra=0;nieblas[1].malla.position.copy(boca());nieblas[1].avanza(dt,sin(t*5)>0?1:0,[1.2,0]);return t>1.0};guion.lanza((function*(){yield dt=>{nieblas[1].avanza(dt,0);return nieblas[1].fuerza<.01}})(),'rincon-vaho')
   // Y el estornudo, que se lleva la escarcha.
   yo.Q.tuerce=yo.Q.giro=0;yo.D.aprieta=yo.D.pasma=0;yo.Q.nuca=-.22;yo.D.cierra=.8;yo.D.bosteza=.5;son('bar:chis',boca().toArray());yield dura(.30,sigue);yo.Q.nuca=.30;yo.Q.inclina=.22;yo.D.bosteza=0;yo.D.cierra=1;hiela(0);const h=boca().toArray();h[1]+=.12;X.motas(h,{n:70,color:['#ffffff','#dff3ff'],vel:1.0,sube:.7,cae:3.6,dur:.8,tam:.0048,suave:0,ancho:.12});M.golpe(.004);dice(conchi,['¡Jesús!','¡Jesús, María y… un pañuelo!']);yield dura(.30,sigue);yo.Q.nuca=yo.Q.inclina=0;yo.D.cierra=0}
  else{hiela(0);yield dura(.3,sigue)}
  for(;;){
   // Lo que prometía el cartel y lo que ha salido.
   plano(...AR_.cartel);yo.vista=()=>[p.x,p.y+.03,p.z];yo.D.contenta=0;yo.D.ceja=.6;gi=PI;alza=1;yield dura(.75,sigue);yo.vista=()=>[-9.16,1.68,-3.45];yo.D.tuerce=.6;dice(elige([paco,julian,conchi]),['En el cartel era más guapa.','A esa le ha dado un aire.','Se parece a mi cuñado.','Mira, te está mirando. Creo.']);yield dura(.95,sigue);yo.vista=()=>[p.x,p.y+.03,p.z];yo.D.tuerce=0;yo.D.ceja=0;yo.D.contenta=.9;gi=.66;alza=0
   plano(...AR_.cara);const BO=[[-.024,.082,.031],[.021,.080,.032],[-.019,.036,.036],[.021,.034,.036]]
   for(let i=0;i<4;i++){
    {const f=toque('toca',.6,i?6:0);yield dt=>{sigue();return f(dt)}}const [x,y,r]=BO[i];yo.C.bosteza=.45;yo.D.bosteza=1;b.copy(p);yield dura(.17,k=>{boca(c);const w=suave(k);p.set(mez(b.x,c.x+.012,w),mez(b.y,c.y-y+.004,w),mez(b.z,c.z,w));ponFoca(gi,w)})
    yo.D.bosteza=0;yo.C.bosteza=.15;cuerpo.k.muerde(c.set(x,y,.004),r);for(const o of RA)if(o.v&&hypot(o.l[0]-x,o.l[1]-y)<r*1.02)o.v=false;ponCara();if(i===3)cuerpo.x.visible=rasgos.visible=false;boca(c);son('bar:muerde',c.toArray(),{tono:1.35,fuerza:.8});son('bar:hielos',c.toArray(),{fuerza:.35,tono:1.3});X.motas([c.x,c.y-.01,c.z],{n:12,color:['#d9f2fc','#8fd0f2','#ffffff'],vel:.4,sube:.4,cae:4.5,dur:.55,tam:.0040,suave:0,ancho:.03});M.golpe(.003);yo.D.hincha=.75
    b.copy(p);const t0=X.t;yield dura(.26,k=>{const t=po(),f=suave(k);p.set(mez(b.x,t[0],f),mez(b.y,t[1],f),mez(b.z,t[2],f));ponFoca(gi);muele(X.t-t0)});if(i===0)dice(elige([ramon,julian]),['Pobra bèstia.','Empieza por el ojo. Bien hecho.']);yield dura(.24,()=>{sigue();muele(X.t-t0)});quietaCara();yo.D.contenta=.9}
   // Y lo mejor de un polo: lo que pone en el palo.
   letras[premio?1:0].visible=true;plano(...AR_.palo);yo.lleva(0,()=>[p.x+.006,p.y-.004,p.z-.062],'pinza',{dur:.16});yo.vista=()=>[p.x,p.y,p.z];son('bar:papel',p.toArray(),{fuerza:.5});yield dura(.34,k=>{const f=suave(k);p.x=mez(p.x,-8.405,.25);p.y=mez(p.y,1.228,.25);p.z=mez(p.z,-3.985,.25);foca.rotation.set(0,H,0);foca.position.copy(p);foca.rotation.z=H*f*.95});if(premio){son('bar:caja',p.toArray(),{fuerza:.7});M.golpe(.004);X.motas(p.toArray(),{n:26,color:['#ffd23c','#e2372c','#74bfe9','#ffffff'],forma:'trozo',vel:1.2,sube:1.3,cae:3,roza:1.4,dur:1.6,tam:.014,suave:0,ancho:.05})}else son('bar:oy',[-5,1.4,3],{fuerza:.35,tono:1.1})
   yield 1.35;plano(...AR_.cara);yo.vista=null;foca.visible=false;letras[0].visible=letras[1].visible=false;yo.baja(0)
   if(premio){yo.D.risa=1;yo.Q.salto=.04;for(const m of [0,1])yo.lleva(m,()=>ante(.05,1.46+.03*sin(X.t*13),m?.24:-.24),'alto',{dur:.16});dice(conchi,['¡Premio! ¡Me vas a arruinar!','¿Otra vez? ¡Tú las hueles!']);yield 1.25}else{yo.D.tuerce=.6;yo.D.ceja=-.4;dice(conchi,['Eso pone en todos desde el 92.','Sigue, sigue buscando.']);yield 1.1}
   quietaCara();yo.Q.salto=0;yo.bajaTodo();return}}
 // `w`: tumbada hacia la boca al morder.
 const ponFoca=(g,w=0)=>{foca.position.copy(p);foca.rotation.set((-.10+.25*w)*(g>2?-1:1),K.rumbo-X.rumboBar(0)+g,.10*(1-w),'YXZ')}
 // La escarcha de los bordes de la pantalla.
 const B_escarcha=k=>{if(!s?.frio)return;s.frio.style.opacity=lim(k,0,1).toFixed(2);s.frio.hidden=k<.02}

 // ── La bolsa de patatas ──
 const PA={llega:[[-7.0,1.62,-3.1],[-5.1,1.0,-4.42],42,4],coge:[[-4.80,1.46,-3.00],[-5.08,1.10,-4.52],46,6],cara:[[-5.02,1.40,-3.30],[-5.33,1.13,-4.34],42,6],arriba:[[-4.62,1.22,-3.60],[-5.31,1.29,-4.27],44,6],globo:[[-4.78,1.30,-3.60],[-5.30,1.13,-4.22],44,6],sala:[[-6.9,1.92,-1.7],[-4.35,1.12,3.2],54,8],mesa:[[-4.72,1.40,5.35],[-6.62,1.10,4.86],46,9],conchi:[[-4.70,1.52,1.02],[-2.42,1.27,1.76],38,7],diario:[[-2.62,1.54,2.22],[-3.98,1.37,2.71],42,7]}
 const luce=(g=0)=>{bolsa.position.copy(p);bolsa.rotation.set(-.08,K.rumbo-X.rumboBar(0)+g,.04,'YXZ')}
 function* patatas(){
  plano(...PA.coge);yo.vista=()=>BOLSA;p.set(...BOLSA);yo.lleva(0,()=>[p.x-.03,p.y+.01,p.z+.02],'vaso',{dur:.30});yo.Q.inclina=.14;yield .32;son('bar:bolsa',BOLSA);b.copy(p);yo.Q.inclina=0
  const en=()=>ante(.300,.985,.0);yield dura(.34,k=>{const f=suave(k),t=en();p.set(mez(b.x,t[0],f),mez(b.y,t[1],f)+.03*sin(PI*k),mez(b.z,t[2],f));bolsa.position.copy(p);bolsa.rotation.set(-.09,-H+.35,.04+.12*sin(PI*k),'YXZ')});s.g=.10;s.kg=8;yield dura(.36,k=>{const t=en();p.set(...t);bolsa.position.copy(p);bolsa.rotation.set(-.09,mez(-H+.35,K.rumbo-X.rumboBar(0),suave(k)),.04,'YXZ')})
  plano(...PA.cara);const sigue=()=>{const t=en();p.set(t[0],t[1],t[2]);luce()},borde=l=>()=>ante(.300,p.y+.092,l*(.034+.045*forma.abre));yo.lleva(0,borde(-1),'lado',{dur:.2,fuera:.95});yo.lleva(1,borde(1),'lado',{dur:.2,fuera:.95});yo.vista=()=>[p.x,p.y+.08,p.z];yo.D.contenta=.9
  {const f=toque('toca',.5,0);yield dt=>{sigue();return f(dt)}}
  // Tira de los dos lados… y se abre, siempre de golpe.
  yo.D.aprieta=.9;yo.D.ceja=-.8;yield dura(.24,(k,dt,t)=>{sigue();p.x+=.003*sin(t*70)*k;bolsa.position.copy(p);forma.h=.30+.10*k;haz()});yo.D.aprieta=yo.D.ceja=0;son('bar:abre',p.toArray());forma.abre=1;forma.h=.24;haz();X.motas([p.x,p.y+.13,p.z],{n:9,color:['#f4c84e','#e9b53a'],forma:'trozo',vel:.5,sube:1.6,cae:5.5,dur:.7,tam:.020,suave:0,ancho:.03});yo.D.pasma=.7;yield dura(.35,sigue);yo.D.pasma=0
  yo.lleva(1,()=>ante(.300,p.y-.030,.040),'vaso',{dur:.2});const N=4
  for(let i=0;i<N;i++){
   {const f=toque('toca',.6,i?7:0);yield dt=>{sigue();return f(dt)}}const ultima=i===N-1;yo.vista=()=>[p.x,p.y+.10,p.z];yo.lleva(0,()=>[p.x,p.y+.085,p.z],'pinza',{dur:.13});yield dura(.14,sigue);son('bar:bolsa',p.toArray(),{tono:1+.1*random()});yo.lleva(0,()=>[p.x,p.y+.040+(ultima?.02*sin(X.t*24):0),p.z],'pinza',{dur:.07});yield dura(ultima?.34:.12,(k,dt,t)=>{sigue();bolsa.rotation.z+=.10*sin(t*(ultima?44:30));forma.h=.24-.05*i+.03*sin(t*40);haz()})
   patata.visible=true;b.set(p.x,p.y+.075,p.z);const w=new T.Vector3().copy(b);yo.D.bosteza=1;yo.vista=()=>[w.x,w.y,w.z];yo.lleva(0,()=>[w.x,w.y-.016,w.z],'pinza',{dur:.04});yield dura(.24,k=>{sigue();boca(c);const f=suave(k);w.set(mez(b.x,c.x,f),mez(b.y,c.y,f)+.02*sin(PI*k),mez(b.z,c.z,f));patata.position.copy(w);patata.rotation.set(-.5,X.t*2,.4)})
   patata.visible=false;yo.D.bosteza=0;boca(c);son('bar:cruje',c.toArray(),{tono:.94+.14*random()});X.motas([c.x,c.y-.020,c.z],{n:11,color:['#f4c84e','#ffe08a','#e3a92f'],forma:'trozo',vel:.32,sube:.30,cae:4.5,dur:.55,tam:.0070,suave:0,ancho:.024});yo.lleva(0,()=>[p.x,p.y+.095,p.z],'pinza',{dur:.22});const t0=X.t;yield dura(.40,()=>{sigue();muele(X.t-t0);yo.D.contenta=.8});quietaCara();yo.D.contenta=.9;if(i===1)dice(conchi,['¡No me llenes el suelo de migas!','Eso, y luego no cenas.'])}
  // El fondo de la bolsa, directamente a la boca.
  yo.vista=()=>[p.x,p.y+.06,p.z];yo.Q.nuca=.18;{const f=toque('toca',.5,2.2);yield dt=>{sigue();return f(dt)}}
  plano(...PA.arriba);yo.Q.nuca=-.15;yo.Q.inclina=-.04;yo.D.bosteza=.9;yo.vista=null;b.copy(p);const vuelca=(k,t=0)=>{// La boca de la bolsa, sobre la suya; el fondo, hacia arriba y hacia delante.
   const g=K.rumbo-X.rumboBar(0),f=suave(k),h=1.86*f;boca(c);const y=c.y+.026-.112*cos(h),w=.024+.112*sin(h);p.set(mez(b.x,c.x+w*sin(g),f),mez(b.y,y,f)+t,mez(b.z,c.z+w*cos(g),f));luce();bolsa.rotation.x=-.08-h}
  for(const m of [0,1])yo.lleva(m,()=>{const g=K.rumbo-X.rumboBar(0),l=m?.054:-.054;return [p.x+l*cos(g)-.040*sin(g),p.y-.002,p.z-l*sin(g)-.040*cos(g)]},'bolsa',{dur:.22,fuera:.9});yield dura(.36,k=>vuelca(k));son('bar:bolsa',p.toArray(),{tono:.9})
  let m=0;yield dura(1.0,(k,dt,t)=>{vuelca(1,.012*abs(sin(t*17)));if((m-=dt)<0){m=.10;boca(c);X.motas([c.x+.012*sin(K.rumbo-X.rumboBar(0)),c.y+.030,c.z+.012*cos(K.rumbo-X.rumboBar(0))],{n:5,color:['#f4c84e','#ffe08a','#e9b53a'],forma:'trozo',vel:.05,sube:-.15,cae:3.5,dur:.22,tam:.0066,suave:0,ancho:.022});if(random()<.5)son('bar:cruje',c.toArray(),{fuerza:.25,tono:1.4})}});yo.D.bosteza=0;yo.Q.nuca=0;yo.Q.inclina=0;for(const m of [0,1])yo.lleva(m,()=>ante(.300,p.y+.04,m?.050:-.050),'vaso',{dur:.2});plano(...PA.cara);const d0=p.clone();yield dura(.28,k=>{const f=suave(k),t=en();p.set(mez(d0.x,t[0],f),mez(d0.y,t[1],f),mez(d0.z,t[2],f));luce();bolsa.rotation.x=-.08-1.86*(1-f)});if(random()<.6)dice(julian,['Eso, eso. Hasta las migas.','Lo del fondo es lo mejor.'])
  yield* globo()}
 // Vacía, se sopla. Y soplada… ya se sabe.
 function* globo(){
  plano(...PA.globo);forma.tuya=true;forma.h=.06;forma.abre=.7;haz();const cuello=()=>{const g=K.rumbo-X.rumboBar(0);boca(c);const e=bolsa.scale.x;p.set(c.x+(.012+.03*forma.h)*sin(g),c.y-.112*e,c.z+(.012+.03*forma.h)*cos(g));luce();bolsa.rotation.x=.10+.22*(1-forma.h)-.30*forma.h};for(const m of [0,1])yo.lleva(m,()=>{const g=K.rumbo-X.rumboBar(0);boca(c);return [c.x+(m?.030:-.030)*cos(g)+.012*sin(g),c.y-.028,c.z-(m?.030:-.030)*sin(g)+.012*cos(g)]},'lado',{dur:.2,fuera:.95});yo.vista=()=>[p.x,p.y-.05,p.z];b.copy(p);{let k=0;yield dt=>{k=min(1,k+dt/.22);const x=p.x,y=p.y,z=p.z;cuello();const f=suave(k);p.set(mez(x,p.x,f),mez(y,p.y,f),mez(z,p.z,f));bolsa.position.copy(p);forma.cuello=.8*k;haz();return k>=1}}
  let aire=0,t=0,ciclo=0,lleno=0,antes=false;s.pul=0;yield dt=>{t+=dt;cuello();const q=E.man;if(q){ciclo+=dt/.52;const u=ciclo%1,echa=u>.30;if(echa&&!antes)son('bar:sopla',p.toArray(),{fuerza:.9,tono:.8+.5*aire});if(echa&&!antes)son('bar:bolsa',p.toArray(),{fuerza:.5,tono:.8});antes=echa;if(echa)aire=min(1,aire+dt*.92);yo.D.hincha=echa?.75*(1-(u-.30)/.7)+.3:1.15*(u/.30);yo.D.redonda=echa?1:.3;yo.D.ceja=.5;yo.Q.inclina=echa?.05:-.05;if(aire>=1)lleno+=dt}else{ciclo=0;antes=false;yo.D.hincha=.2;yo.D.redonda=.5;yo.Q.inclina=0;if(aire<.45)aire=max(0,aire-dt*.12)}
   forma.h=.06+.94*suave(aire)+(aire>.9?.012*sin(t*40):0);haz();if(aire>.6&&!s.aviso){s.aviso=true;conchi.mirar=mira;dice(conchi,['Ni se te ocurra.','Oye, oye, oye… ¿qué haces?'])}if(!q)esc.ensenaSi('manten',dt,.5);else esc.ensenaSi(null,0);return !q&&aire>=.45||lleno>1.5}
  esc.ensenaSi(null,0);s.aviso=false;const sola=lleno>1.5
  if(!sola){// Se retuerce el cuello, se levanta… y se mira a los lados, por si acaso.
   plano(...PA.cara);quietaCara();yo.D.contenta=1;yo.D.risa=.4;yo.D.aprieta=.5;b.copy(p);const en=()=>ante(.29,1.06,.02);yo.lleva(0,()=>ante(.29,p.y-.02,-.055-.17*(s?.sep||0)),'cara',{dur:.2,fuera:.95});yo.lleva(1,()=>ante(.29,p.y+.088*bolsa.scale.x,.036),'lado',{dur:.2,fuera:.95});s.sep=0;son('bar:bolsa',p.toArray());yield dura(.30,k=>{const f=suave(k),t=en();p.set(mez(b.x,t[0],f),mez(b.y,t[1],f),mez(b.z,t[2],f));luce(.55*f);forma.cuello=.8+.2*k;haz()});s.sep=0;yield dura(.52,(k,dt,t)=>{const w=en();p.set(...w);luce(.55);yo.Q.vuelve=.42*sin(k*2*PI);s.sep=suave(k)});yo.Q.vuelve=0;yield dura(.07,k=>s.sep=1-k)}
  yield* pum(sola)}
 // ¡PUM! Cada uno se asusta como es.
 function* pum(sola){
  const q=p.toArray(),col={0:'#f4c21f',1:'#d5322a',2:'#4a9a3c',3:'#2f6fb8',4:'#ef7f22'}[forma.tipo];bolsa.visible=false;revuelto=true;guion.corta('conchi');guion.corta('domino');guion.corta('ramon');guion.corta('tele');X.gente.libera();X.mudo=true;for(const o of todos){o.calla();for(const k in o.q)o.q[k]=0}
  son('bar:pum',q);M.golpe(.030);X.motas(q,{n:44,color:[col,col,'#dfe5e6','#f7f5ee'],forma:'trozo',vel:2.3,sube:1.3,cae:3.2,roza:1.6,dur:2.2,tam:.026,suave:0,ancho:.06});X.motas(q,{n:20,color:'#ffffff',vel:2.6,sube:.2,cae:0,roza:5,dur:.28,tam:.05,alfa:.5,ancho:.04});quietaCara();yo.D.cierra=1;yo.C.cierra=.8;yo.D.aprieta=.7;if(sola){yo.D.pasma=1;yo.D.cierra=0;yo.Q.inclina=-.2}
  susto();yield .21;plano(...PA.sala);X.motas([-6.2,1.7,-.5],{n:26,color:[col,'#dfe5e6'],forma:'trozo',vel:1.2,sube:.3,cae:1.8,roza:.8,dur:1.6,tam:.024,suave:0,ancho:.5,dir:[1.2,0,3]});yield .62
  // Los del dominó, veteranos de tantas verbenas.
  plano(...PA.mesa);for(const o of [paco,julian]){o.q.salto=0;alTecho(o);o.q.tx=.50;o.q.hx=.32;o.cara.cierra=.9;o.cara.aprieta=1;o.cara.pasma=0}X.mesa.golpe(1.7);son('bar:remueve',[-6.75,.9,4.9],{fuerza:.8});yield .10;dice(paco,['¡CUERPO A TIERRA!','¡A CUBIERTO, JULIÁN!'],{clase:'grito',dur:1.3});yield 1.15
  julian.q.tx=0;julian.q.hx=0;julian.cara.cierra=julian.cara.aprieta=0;julian.cara.tuerce=.6;julian.mirar=()=>[paco.u,1.35,paco.v];yield .30;julian.baja(0);julian.baja(1);dice(julian,['Paco. Que es una bolsa.','Paco, sal, que son patatas.'],{dur:1.8});yield 1.0;paco.cara.cierra=0;paco.q.hx=0;paco.mirar=()=>[julian.u,1.4,julian.v];dice(paco,['¿Seguro?','¿Ya ha pasado?'],{dur:1.3});yield 1.05
  plano(...PA.conchi);conchi.mirar=mira;yield .20;{let k=0;yield dt=>{k=min(1,k+dt/.5);conchi.q.baja=.42*(1-suave(k*1.2));return k>=1}}dice(conchi,['¡AY, MARE MEVA! ¿Quién ha sido?','¡Un día de estos me da algo!'],{clase:'grito',dur:1.7});conchi.cara.ceja=-1;conchi.cara.pasma=0;for(const m of [0,1])conchi.lleva(m,()=>{const g=conchi.g,w=m?1:-1;return [conchi.u+w*.235*cos(g)-.02*sin(g),conchi.y+.98,conchi.v-w*.235*sin(g)-.02*cos(g)]},'cadera',{dur:.35,polo:[1,-.1,-.5]});yield 1.35
  plano(...PA.diario);for(const m of [0,1])ramon.baja(m);X.gente.agarra();ramon.mirando=true;ramon.mirar=()=>[X.gente.diario.position.x,X.gente.diario.position.y+.05,X.gente.diario.position.z];yield .35;dice(ramon,['Jo? Jo no he sentit res.','Interessant… molt interessant.'],{dur:1.9});yield 1.55
  // Y aquí, silbando, quien no ha sido.
  plano(...PA.cara);quietaCara();yo.D.cierra=yo.D.aprieta=yo.D.pasma=0;yo.Q.inclina=0;yo.bajaTodo();for(const m of [0,1])yo.lleva(m,()=>ante(-.085,.80,m?.055:-.055),'barra',{dur:.3,fuera:.95});yo.D.redonda=1;yo.D.ceja=.7;yo.vista=()=>ante(.5,2.3,.5);yo.Q.nuca=-.24;for(const o of [paco,julian]){o.mirando=true;o.mirar=mira}son('bar:silba',boca().toArray());let t=0;yield dt=>{t+=dt;yo.Q.bascula=.035*sin(t*4);yo.Q.vuelve=.16*sin(t*2);return t>1.7}
  dice(paco,['A mí que me registren.','Eso ha sido el Julián.']);yo.vista=mira;yo.D.redonda=0;yo.D.risa=.9;yo.Q.bascula=yo.Q.vuelve=yo.Q.nuca=0;yield 1.1}
 // Las orejas tapadas, vaya donde vaya la cabeza.
 const alTecho=o=>{for(const m of [0,1])o.lleva(m,()=>{const w=m?1:-1,g=o.g;I.worldToLocal(a.copy(o.boca.p));return [a.x+w*.215*cos(g)-.01*sin(g),a.y-.055,a.z-w*.215*sin(g)-.01*cos(g)]},{f:[-.05,.98,-.12],n:[-1,0,0],agarre:.05},{dur:.16,polo:[1,-.35,-.1]})}
 function susto(){
  for(const o of todos){o.cara.pasma=1;o.cara.risa=0;o.mirar=mira}const alto=(o,d)=>{for(const m of [0,1])o.lleva(m,()=>{const g=o.g,w=m?1:-1;return [o.u+w*.24*cos(g)+.16*sin(g),o.y+1.42,o.v-w*.24*sin(g)+.16*cos(g)]},'abierta',{dur:.10});o.q.salto=d}
  alto(paco,.16);alto(julian,.13);X.luego3(.24,()=>{for(const o of [paco,julian])o.q.salto=0});
  X.mesa.golpe(2);son('bar:remueve',[-6.75,.9,4.9],{fuerza:1.1});son('bar:grito',[-5.5,1.4,3.5],{fuerza:.55,tono:1.25});ramon.q.salto=.08;X.luego3(.2,()=>ramon.q.salto=0);X.luego3(1.2,()=>ramon.cara.pasma=0)
  // Conchi, al suelo; y el diario, por los aires, vuelve del revés. Él, como si nada.
  conchi.u=PASILLO;conchi.v=1.76;conchi.ruta=null;conchi.g=conchi.G=-H;conchi.q.baja=.42;conchi.cara.cierra=1;X.luego3(.7,()=>conchi.cara.cierra=0);son('bar:vaso',[-2.9,1,-1],{fuerza:1});son('bar:plato',[-3,1.1,1.4],{fuerza:1,tono:.8});guion.lanza((function*(){let t=0;yield dt=>{t+=dt;const k=min(1,t/.72);R.alto=4*k*(1-k)*1.15;R.reves=suave(k);R.abre=.42+.7*sin(PI*k);R.sacude=1.2*(1-k);return k>=1};R.alto=0;R.reves=1;R.abre=.42})(),'rincon-diario')}
 let n3=0;X.luego3=(t,f)=>guion.lanza((function*(){yield t;f()})(),'rincon-l'+(n3=(n3+1)%40))

 // ══ Dónde se empieza cada uno ══
 const RATOS=[
  {id:'chicle',texto:'Una bola de chicle',icono:'pompa',en:[-8.40,3.10,1.05],cam:CH.llega,donde:[-8.70,2.80,-.24],altura:1.35,hace:chicles,permite:([u])=>u>-9.2&&u<-7.6},
  {id:'arcon',texto:'Meter la cabeza en el arcón',icono:'helado',cam:AR_.llega,en:[-8.05,-4.02,1.15],donde:[-8.17,-3.97,-H],altura:1.45,hace:helados,permite:([u])=>u>-8.6&&u<-6.9},
  {id:'patatas',texto:'Una bolsa de patatas',icono:'comer',cam:PA.llega,en:[-5.25,-4.42,1.15],donde:[-5.34,-4.38,H+.35],altura:1.5,hace:patatas,permite:([u])=>u<-4.4&&u>-6.4&&bolsa.visible}]
 for(const r of RATOS){const [x,z]=X.enBar(r.en[0],r.en[1]);M.sitio({x,z,r:r.en[2],prio:-1.45,altura:r.altura,texto:r.texto,icono:r.icono,permite:()=>X.abierto&&!M.absorto&&K.enSuelo&&!!X.uv&&hypot(X.uv[0]-r.en[0],X.uv[1]-r.en[1])<r.en[2]+.1&&r.permite(X.uv),usa:()=>entra(r)})}
 function entra(r){
  if(s||!X.abierto)return;if(!esc){esc=crearEscena(K,{clase:'jBar',salir:()=>K.soltar()});const d=document.createElement('div');d.className='barUI';d.innerHTML='<div class="escarcha hielo" hidden></div>';esc.el.insertBefore(d,esc.el.firstChild)}
  s={r,t:0,fase:'va',cam:null,pul:0,g:null,frio:esc.el.querySelector('.escarcha'),sigue:null,mv:[0,0,0]};E.man=false;E.t=0;s.frio.hidden=true
  X.mudo=true;K.motor(motor,r.texto);esc.abrir({pulsa:()=>{E.man=true;E.t=0;if(s)s.pul++},suelta:()=>{E.man=false},tecla:c=>{if(/^(Space|Enter|KeyE|ArrowUp|KeyW|ArrowDown|KeyS|ArrowLeft|ArrowRight|KeyA|KeyD)$/.test(c)){E.man=true;E.tecla=c;E.t=0;if(s)s.pul++}},levanta:c=>{if(c===E.tecla){E.man=false;E.tecla=null}}});M.desdeAqui()}
 const motor={cine:false,escena:null,despeja:0,roza:99,con:()=>false,
  avanzar(dt){
   if(!s)return 'idle';s.t+=dt;if(E.man)E.t+=dt;const [u,v,g]=s.r.donde
   if(s.fase==='va'){if(yo.anda(u,v,dt,2)||s.t>2.4){s.fase='hace';s.t=0;guion.lanza(seguido(s.r),'rincon')}}
   else{const [x,z]=X.enBar(u,v),k=1-exp(-9*dt);K.p.x+=(x-K.p.x)*k;K.p.z+=(z-K.p.z)*k;K.p.y+=(M.suelo(K.p.x,K.p.z)-K.p.y)*k;yo.gira(s.g??g,dt,s.kg||9)}
   yo.tick(dt);return 'idle'},
  encuadrar(w,dt){
   if(!s)return;const v=K.camera.aspect<1;let [o,m,f,k]=s.cam||s.r.cam||[[s.r.donde[0]+1.9,1.7,s.r.donde[1]+1.4],[s.r.donde[0],1.05,s.r.donde[1]],46,3];if(s.sigue)m=[s.sigue.x,s.sigue.y,s.sigue.z];if(s.cam?.[4]){cab.getWorldPosition(a);const h=X.desdeBar(a.x,a.z);o=[h[0]+o[0],a.y+o[1],h[1]+o[2]];if(v)f=min(74,f*1.3)}else
   if(v){o=[m[0]+(o[0]-m[0])*1.16,m[1]+(o[1]-m[1])*1.16,m[2]+(o[2]-m[2])*1.16];f=min(70,f*1.34)}X.ojo(o,m,{fov:f,dt,k:k||6})},
  cerrar,tecla:e=>esc.tecla(e)}
 function* seguido(r){yield* r.hace();if(s)s.fin=true}
 // Se salga como se salga: la pompa, el polo, la bolsa y el chicle de la cara, cada cosa a su sitio.
 function recoge(){
  bola.visible=pompa.visible=cromo.visible=foca.visible=patata.visible=false;if(pompa.parent!==cab)cab.add(pompa);hiela(0);for(const l of letras)l.visible=false;for(const o of todos)if(o.pompa){o.pompa=o.mirando=false;o.mirar=null}maq.g[0]=0}
 function cerrar(){
  if(!s)return;const r=s.r;s.frio.hidden=true;s=null;X.mudo=false;guion.corta('rincon');recoge();yo.limpia();esc.cerrar();K.lente();E.man=false;E.tecla=null;if(r.id==='patatas'){faltan=9;bolsa.visible=false}
  if(revuelto){revuelto=false;R.alto=R.reves=0;for(const o of todos){o.calla();o.mirando=false;o.mirar=null;for(const k in o.q)o.q[k]=0;for(const k in o.cara)o.cara[k]=k==='contenta'?.35:0;o.baja(0);o.baja(1)}X.gente.agarra();X.mesa.para();if(X.abierto&&X.viva){X.gente.libera();guion.lanza(X.gente.turno(),'conchi');guion.lanza(X.gente.lectura(),'ramon');X.mesa.reparte();guion.lanza(X.mesa.partida(),'domino')}}
  // Con la cabeza en el arcón se está más cerca de lo que deja el choque: al salir, un paso atrás, a donde se ofrecía.
  const [x,z]=X.enBar(r.en[0],r.en[1]);if(M.choca({x:K.p.x,y:0,z:K.p.z},K.p.y+.1,.28)){K.p.x=x;K.p.z=z}
  K.guinada=X.rumboBar(r.id==='patatas'?.10:-H)}
 let faltan=0
 // Una mosca, muy de vez en cuando, y el matamoscas morado que la llama.
 function zumba(dt){
  const m=mosca;if(!m.va){m.x.visible=false;if((m.s-=dt)<0&&X.abierto&&X.lejos<5){m.va=true;m.t=0;m.s=16+26*random()}return}
  m.t+=dt;const k=m.t/6.2,w=1-suave((k-.62)/.38);m.x.visible=true;m.x.position.set(-8.2+w*(1.5*sin(m.t*1.7)+.5*sin(m.t*5.3)),2.46-w*(.75+.25*sin(m.t*2.9)),-6.50+w*(1.5+1.1*sin(m.t*1.3)));if((m.r=(m.r||0)-dt)<0){m.r=.6;son('bar:zumba',m.x.position.toArray(),{fuerza:.9,tono:.9+.25*random()})}
  if(k>=1){m.va=false;m.x.visible=false;const q=[-8.2,2.45,-6.53];son('bar:bzzt',q);X.motas(q,{n:12,color:['#c9b0ff','#ffffff'],vel:.9,sube:.2,cae:2,dur:.35,tam:.012,ancho:.05});X.motas([q[0],q[1]-.08,q[2]+.04],{n:3,color:'#4a4a4e',vel:.05,sube:-.1,cae:1.6,dur:1,tam:.008,suave:0});if(random()<.45&&!X.mudo&&!s)dice(elige([conchi,ramon]),['Otra menos.','Ale, frita.','Descansi en pau.'])}}
 function tick(dt){
  if(s?.fin)K.soltar();maq.t+=dt;if(maq.agita>.01){maq.agita*=exp(-3.2*dt);ponMaquina()}else if(maq.agita){maq.agita=0;ponMaquina()}else if(s?.r.id==='chicle')ponMaquina()
  // El arcón se queda abierto solo si alguien tiene la cabeza dentro.
  if(!s&&tapa.position.z<TAPA[2]-.001){const z=tapa.position.z;tapa.position.z=min(TAPA[2],z+dt*1.3);if(tapa.position.z>=TAPA[2])son('bar:tapa',TAPA,{fuerza:.6,tono:1.1})}const ab=lim((TAPA[2]-tapa.position.z)/.5,0,1);nieblas[0].avanza(dt,ab*.9,[.5,0]);if(!s&&nieblas[1].fuerza>.01)nieblas[1].avanza(dt,0);if(hielo&&(!s||s.r.id!=='arcon')){hielo.corta?.();hielo=null}
  if(!s&&faltan>0&&(faltan-=dt)<=0)repon();if(!s&&!bolsa.visible&&faltan<=0)repon();zumba(dt)}
 function limpia(){if(s)K.soltar();if(s)cerrar();recoge();tapa.position.z=TAPA[2];faltan=0;repon();maq.agita=0;ponMaquina();mosca.va=false;mosca.s=9;mosca.x.visible=false}
 return {tick,limpia,get s(){return s},E,foca,forma,haz,estampa,hiela,moldea}
}
