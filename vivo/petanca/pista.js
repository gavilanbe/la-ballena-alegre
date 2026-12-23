// Lo que se ve en la calle de petanca: bolas, boliche, tiza, surcos en la arena, la guía de puntería,
// los ábacos del tanteo y la pinaza que la tapa hasta que alguien la barre.
import * as T from 'three'
import {pista,campo,grava,calles} from '../../pistas.js'
import {sombraBlanda} from '../bichos/util.js'
import {campoGLSL,pinazaGLSL} from '../../suelo.js'
import {pajaGLSL,mezclaMascara,CELDA} from '../../pinaza.js'
import {declaraciones} from '../../sombras.js'
import {R,RB,Y,ARO,ANCHO} from './partida.js'
const {sin,cos,min,max,hypot,PI,random,round,floor,abs}=Math,mez=(a,b,f)=>a+(b-a)*f,suave=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u)
export const GIRO=-pista[4],RUMBO=PI-pista[4],TINTES=['#e8452f','#2272c4']
export const mundo=(u,x,z)=>campo(u+x,z)
const cos0=cos(pista[4]),sin0=sin(pista[4])
export const local=(u,X,Z)=>{const dx=X-pista[0],dz=Z-pista[1];return [dx*cos0+dz*sin0-u,dz*cos0-dx*sin0]}

// ── Los ábacos: trece cuentas por color en cada calle, que corren al anotar ──
export function crearAbacos(K,M){
 const m=new T.InstancedMesh(new T.SphereGeometry(.5,14,10),new T.MeshStandardMaterial({roughness:.34,metalness:.02}),78),q=new T.Object3D(),pon=calles.map(()=>[Array(13).fill(0),Array(13).fill(0)]),val=calles.map(()=>[0,0]);let vivo=2
 m.name='Cuentas de petanca';m.castShadow=true;const c=new T.Color()
 const pinta=()=>{let n=0;calles.forEach((u,k)=>[0,1].forEach(i=>{const s=i?1:-1;for(let j=0;j<13;j++){const [X,Z]=campo(u+s*(.386-j*.051-pon[k][i][j]*.162),.52);q.position.set(X,.748+s*.088,Z);q.rotation.set(0,GIRO,0);q.scale.set(.049,.071,.071);q.updateMatrix();m.setMatrixAt(n++,q.matrix)}}));m.instanceMatrix.needsUpdate=true}
 let n=0;calles.forEach(()=>[0,1].forEach(i=>{for(let j=0;j<13;j++)m.setColorAt(n++,c.set(i?'#23698a':'#c23f2e'))}));pinta();m.computeBoundingSphere?.();K.scene.add(m)
 return {pon(k,i,n,seco){val[k][i]=n;vivo=2;if(seco)for(let j=0;j<13;j++)pon[k][i][j]=j>12-n?1:0},
  avanza(dt){if(vivo<=0)return;vivo-=dt;calles.forEach((u,k)=>[0,1].forEach(i=>{for(let j=0;j<13;j++){const meta=j>12-val[k][i]?1:0,a=pon[k][i][j];if(a===meta)continue;const b=meta?min(1,a+dt*7.5):max(0,a-dt*7.5);pon[k][i][j]=b;vivo=max(vivo,.3);if(b===meta){const [X,Z]=campo(u,.52);M.sonar('cuenta',{x:X,z:Z,y:.7,tono:.92+.06*(12-j)})}}}));pinta()}}
}

// ── La pinaza de la calle del medio ──
export function crearManto(K,M,u){
 const NX=33,NZ=152,datos=new Uint16Array(NX*NZ),tex=new T.DataTexture(datos,NX,NZ,T.RedFormat,T.HalfFloatType);tex.minFilter=tex.magFilter=T.LinearFilter
 const pinaza=K.pinaza,pinar=K.scene.userData.pinar,x0=-ANCHO+.02,ancho=2*ANCHO-.04,z0=grava.v-grava.d/2+.02,largo=grava.d-.04,m=new T.Mesh(new T.PlaneGeometry(ancho,largo).rotateX(-PI/2),new T.MeshLambertMaterial({color:'#fff',...mezclaMascara}))
 m.name='Pinaza de la pista';m.receiveShadow=true;m.renderOrder=1;const g=new T.Group();g.position.set(...(([X,Z])=>[X,Y+.012,Z])(campo(u,0)));g.rotation.y=GIRO;g.add(m);m.position.z=grava.v
 m.material.onBeforeCompile=s=>{K.scene.userData.filtroSol(s);Object.assign(s.uniforms,pinar,K.scene.userData.pasos,{capaPista:{value:tex}})
  s.vertexShader='varying vec2 vSuelo,vCapaP;varying vec3 vSitio;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 enMundo=modelMatrix*vec4(position,1.);vSuelo=enMundo.xz;vSitio=enMundo.xyz;vCapaP=vec2(uv.x,1.-uv.y);')
  s.fragmentShader=declaraciones+pinazaGLSL+campoGLSL+pajaGLSL+'uniform sampler2D capaPista;varying vec2 vSuelo,vCapaP;varying vec3 vSitio;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   float e=texture2D(capaPista,vCapaP).r,lejos=max(1.-centroCampo.z,smoothstep(5.7,7.0,distance(vSuelo,centroCampo.xy)));
   if(e<.004||lejos<.02)discard;
   float altoAguja;vec3 tono=paja(vSuelo,vSuelo,altoAguja);
   float corte=.50-smoothstep(.006,.022,e)*.42+.6*(1.-lejos),borde=clamp((altoAguja-corte)/max(fwidth(altoAguja),.02)+.5,0.,1.);
   if(borde<.05)discard;
   diffuseColor.a=borde;diffuseColor.rgb=tono*.86*(.86+1.1*min(e,.2))*sombraPasos(vSitio);`)}
 m.material.customProgramCacheKey=()=>'pinaza-pista'
 // Cuánta hay en cada celda, según lo tapada que esté.
 const espesor=(x,z)=>{const v=.5+.5*sin(x*1.9+1.3*sin(z*.8)),w=.5+.5*sin(z*1.45+x*.9+2),b=min(1,(ANCHO-abs(x))/.16)*min(1,(z-z0)/.2)*min(1,(z0+largo-z)/.3);return b*(.006+.013*v+.010*w)}
 const s={g,tapada:false,limpia:1,total:1}
 s.echar=(x,z)=>{if(!s.tapada)return 0;const [a,b]=local(u,x,z);return abs(a)<ANCHO-.02&&b>z0&&b<z0+largo?espesor(a,b):0}
 const celdas=f=>{const e=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>campo(u+a*ANCHO,grava.v+b*grava.d/2)),i0=floor(min(...e.map(q=>q[0]))/CELDA),i1=floor(max(...e.map(q=>q[0]))/CELDA),j0=floor(min(...e.map(q=>q[1]))/CELDA),j1=floor(max(...e.map(q=>q[1]))/CELDA)
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const [a,b]=local(u,(i+.5)*CELDA,(j+.5)*CELDA);if(abs(a)<ANCHO-.04&&b>z0+.03&&b<z0+largo-.03)f(i,j,a,b)}}
 // Poner o quitar toda la pinaza de golpe (al cargar una partida o al empezar otra vez).
 s.tapa=si=>{s.tapada=si;celdas((i,j,a,b)=>pinaza.pon(i,j,si?espesor(a,b):0));s.lee(true)}
 let fila=0
 // Copiar la cuadrícula del suelo a la calle, unas filas en cada paso. Dice cuánto queda por barrer donde se juega.
 s.lee=todo=>{const n=todo?NZ:26;for(let k=0;k<n;k++){const v=(fila+k)%NZ,z=z0+(v+.5)/NZ*largo;for(let i=0;i<NX;i++){const x=x0+(i+.5)/NX*ancho,[X,Z]=campo(u+x,z);datos[v*NX+i]=T.DataUtils.toHalfFloat(pinaza.alto(X,Z))}}fila=(fila+n)%NZ;tex.needsUpdate=true}
 s.queda=()=>{let n=0,t=0;for(let z=3.4;z<ARO-1.1;z+=.17)for(let x=-1.3;x<=1.31;x+=.17){t++;const [X,Z]=campo(u+x,z);if(pinaza.alto(X,Z)>.0065)n++}return n/t}
 // Lo poco que quede se lo lleva el aire.
 s.sopla=k=>celdas((i,j)=>{const h=pinaza.lee(i,j);if(h>0)pinaza.pon(i,j,h<.0006?0:h*k)})
 K.scene.add(g);return s
}

// ── Las cosas de jugar: se montan una vez y valen para las tres calles ──
export function crearCosas(K,M){
 const G=new T.Group();G.name='Petanca';G.visible=false;K.scene.add(G)
 const acero=new T.MeshStandardMaterial({vertexColors:true,roughness:.30,metalness:.42}),madera=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,emissive:'#ff7a12',emissiveIntensity:.42})
 // Cada bola lleva sus rayas: por ellas se ve de quién es y cómo rueda.
 const bola=i=>M.prop('Bola de petanca '+i,({sumar})=>{sumar(new T.SphereGeometry(R,30,20),'#c3cad1');for(const [h,g,c] of [[0,.0056,TINTES[i]],[.40,.0042,TINTES[i]],[-.40,.0042,TINTES[i]],[.68,.0018,'#6d757d'],[-.68,.0018,'#6d757d']])sumar(new T.TorusGeometry(R*cos(h)*1.002,g,5,34).rotateX(PI/2),c,0,R*sin(h),0)},acero)
 const mallas=[[],[]].map((l,i)=>[0,1,2].map(()=>{const m=bola(i);m.visible=false;G.add(m);return m})),boliche=M.prop('Boliche',({sumar})=>{sumar(new T.SphereGeometry(RB,20,14),'#ff9b1c');sumar(new T.TorusGeometry(RB*.99,.0022,4,22).rotateX(PI/2),'#a34f08')},madera);boliche.visible=false;G.add(boliche)
 const enMano=[bola(0),bola(1)],palito=boliche.clone();palito.visible=true
 const sombras=Array.from({length:7},(_,i)=>{const m=sombraBlanda(i?R*1.35:RB*1.5);m.material=m.material.clone();m.visible=false;G.add(m);return m})
 const plano=(geo,c,o,orden=3)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=orden;G.add(m);return m}
 // Surcos y golpes en la arena: más oscuros, se quedan toda la mano.
 const N=340,surco=new T.InstancedMesh(new T.CircleGeometry(1,12).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#8a5f2e',transparent:true,opacity:.27,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),N);surco.count=0;surco.frustumCulled=false;surco.renderOrder=1;G.add(surco);let ns=0,lleno=0
 const m4=new T.Matrix4(),q4=new T.Quaternion(),p3=new T.Vector3(),e3=new T.Vector3(),EJE=new T.Vector3(0,1,0)
 const marca=(x,z,a,b,g=0)=>{surco.setMatrixAt(ns,m4.compose(p3.set(x,Y+.0025,z),q4.setFromAxisAngle(EJE,g),e3.set(a,1,b)));ns=(ns+1)%N;lleno=min(N,lleno+1);surco.count=lleno;surco.instanceMatrix.needsUpdate=true}
 // Un cerco de tiza con el trazo de siempre, mida lo que mida.
 const S=72,cerco=(c,o,g,orden)=>{const m=plano(new T.PlaneGeometry(1,1,S,1),c,o,orden);m.frustumCulled=false;m.visible=false;const P=m.geometry.attributes.position;m.radio=(r,x,z,{trozo=1,gira=0,grueso=g}={})=>{for(let i=0;i<=S;i++){const a=i/S*2*PI*trozo+gira,w=grueso*(1+.22*sin(i*2.7)+.12*sin(i*6.1)),j=r*.012*sin(i*1.3);P.setXYZ(i,cos(a)*(r+j+w),0,sin(a)*(r+j+w));P.setXYZ(i+S+1,cos(a)*max(0,r+j-w),0,sin(a)*max(0,r+j-w))}P.needsUpdate=true;m.position.set(x,Y+.006,z);m.filo?.radio(r,0,0,{trozo,gira,grueso:grueso+.010});if(m.filo)m.filo.position.set(0,0,0)};return m}
 // Un filo oscuro alrededor, para que la tiza se lea también a pleno sol.
 const conFilo=(m,o=.42)=>{const f=cerco('#3b2410',o,.02,m.renderOrder-1);f.visible=true;f.material.depthTest=m.material.depthTest;m.filo=f;m.add(f);return m}
 const punto=cerco(TINTES[0],.95,.016,4),mira=cerco('#fff6da',.95,.012,7),nucleo=plano(new T.CircleGeometry(1,40).rotateX(-PI/2),'#fff6da',.22,6),cruz=cerco('#ff5a2c',1,.013,7),cuentas=[0,1,2].map(()=>cerco('#fffdf0',1,.012,5));mira.material.depthTest=nucleo.material.depthTest=cruz.material.depthTest=false;nucleo.visible=false;for(const m of [mira,cruz])conFilo(m);for(const m of cuentas)conFilo(m,.3)
 const guia=new T.InstancedMesh(new T.SphereGeometry(.025,8,6),new T.MeshBasicMaterial({color:'#fffbe8',toneMapped:false}),40);guia.count=0;guia.frustumCulled=false;guia.renderOrder=6;G.add(guia)
 // El metro amarillo, de una bola al boliche.
 const cinta=M.prop('Metro',({caja})=>{caja('#ffd12e',0,0,.5,.026,.004,1,.001);for(let i=1;i<20;i++)caja('#3a3420',i%5?.007:0,.0024,i/20,i%5?.010:.024,.0008,.004)},M.mate);cinta.visible=false;G.add(cinta)
 return {G,mallas,boliche,enMano,palito,sombras,punto,mira,nucleo,cruz,cuentas,guia,cinta,marca,
  borra(){ns=lleno=0;surco.count=0},
  calle(u){const [X,Z]=campo(u,0);G.position.set(X,0,Z);G.rotation.y=GIRO;G.updateMatrixWorld(true)},
  puntea(L,k=1){let n=0;for(const [x,y,z,e] of L)if(n<40)guia.setMatrixAt(n++,m4.compose(p3.set(x,y,z),q4.identity(),e3.setScalar(e*k)));guia.count=n;guia.instanceMatrix.needsUpdate=true},
  mide(a,b){cinta.visible=!!a;if(!a)return;const dx=b.x-a.x,dz=b.z-a.z;cinta.position.set(a.x,Y+.012,a.z);cinta.rotation.y=Math.atan2(dx,dz);cinta.scale.set(1,1,max(.001,hypot(dx,dz)))}}
}

// ── El rastro: un tablón ancho con su mango, para llevarse la pinaza por delante ──
export const TABLON=1.36,ALCANCE=.92
export const hacerRastro=M=>M.prop('Rastro de la petanca',({sumar,caja,tubo})=>{
 caja('#2f8f6b',0,.088,ALCANCE,TABLON,.150,.032,.008);caja('#e9e2cf',0,.018,ALCANCE,TABLON*.995,.024,.036,.004);for(const x of [-.40,.40])caja('#247356',x,.088,ALCANCE-.020,.05,.13,.014,.003)
 tubo('#d3a066',.0155,[0,.095,ALCANCE-.014],[0,.70,.14],10);for(const s of [-1,1])tubo('#c08d55',.010,[s*.30,.10,ALCANCE-.02],[0,.36,.60],7)
 sumar(new T.CylinderGeometry(.021,.021,.15,10).rotateX(-.90),'#c8452f',0,.665,.185);for(const [x,y] of [[-.30,.10],[.30,.10],[0,.10]])sumar(new T.CylinderGeometry(.013,.013,.05,8).rotateX(PI/2),'#5b5f66',x,y,ALCANCE)})
