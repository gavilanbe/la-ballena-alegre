// El estante de los recuerdos: cada figura que Tito mete en el horno se queda aquí hecha pan, con su cartelito. Se guarda con la partida.
import * as T from 'three'
import {crearMasa,bola} from './masa.js'
import {materialMasa,nivelCaras} from './vista-masa.js'
import {crearPegado} from './figuras.js'
import {conLuz} from './taller.js'
import {REPISA} from './cocina.js'
const {min,max,sin,cos,PI}=Math
export const TOPE=6
const LLAMADO={bola:'Pan de {n}',gato:'Gato de {n}',conejo:'Conejo de {n}',ballena:'La Ballena, de {n}',caracol:'Caracol de {n}',serpiente:'Serpiente de {n}',rosquilla:'Rosquilla de {n}',cara:'Carita de {n}',estrella:'Estrella de {n}',erizo:'Erizo de {n}',tortuga:'Tortuga de {n}',luna:'Luna de {n}'}
// Las dos que ya estaban cuando llegas: las hicieron otros, y así se entiende para qué es el estante.
const DE_OTROS=[
 {f:'W09_pFB_WjV_pTZ_gD3Jf0vHfz1Pf0tRtENgw0OqSUNgQEOpNEqbZEisb0-akE-agFF_mU9WZk9WSUgsVktwOUR-m0irzUqcZD-rgEXqVD1vLj6df0VGUT82qktwtUguyD2bnD-skTeabjabgDV_ZjZWmTdWrj83qj1vxkR-R02MV02dXk-TVkapVUmlMEemdE2zaEylbkq7d1GObFF_i02ygE-plFF_iVGOok-Tc1FqZk9xmVBxjVFpd01UgE9jiU1TWE1jXE13cEpGW0xFTkdnTEpTQkZCRkt_TERvSkd1KUePFkSfqE2du02NkUq6l0yk0Uenq0qlqUapbEbDgEjiVz-nYkKvgD_dbUDCbT67KD-QMT-lTz9nST92RDmNQz1_Wjl2SEEnRz9IgEhKb0ZAbz5Fb0BAgD9JpExHkEpFpU12pk1kukZEsUpVsEdoujmMqDqdoTaTqUCpqz6lyj-kjDq0mDylkj68iDWNkzV_dDm0gDWpbTV_dzWOXjWTjDVqmTVxZjVxczVriTpRgDVidzpSpjpkpTl2kT5DpDxGrz9osT5WtkBKuz1_s0Rvtj920T-N6kOfk0DDnkSvkkfDVzqeaDylVT6lXDxGVzpjTT5UuEMmkUA9kUc_1kePtkd1u0t_',n:'estrella',t:96,o:[[765,50,20,0],[812,50,20,0],[871,26,20,0],[887,26,20,0],[207,26,20,0],[847,26,20,0],[192,26,20,0]],de:'Mar'},
 {f:'gmqmkXuDbTh8fE9cx0x5wF2HPjx2OlOHUGRoq1J0WkSTpj-Mkk2Yv1GMplGOp1iFi3iXS2yGT1-VPUaNZVijc0egvmB7ol14w0iFzleBcz2MiTyJMUZ-QDmEYYBxPld5nE1rwlVzqUBzpTl7c0BoZD13YUloQUpwamJYjW1ji1uhn06Sl1uYtkeMq0iOnESRtFWKs1CNwlmKnF-ShnKfs1qFp1WKjnqMn2KLoGSEY3aaZW6hZ4SGY36QQlaNTGWOQVyHWFuccGWoOU2LRVCRX0ybT0yVSEOPelqob0eecVCmgU2fiUSVpVp_nWt8wmGCsluAplV2rVh6tVl3ylaJyl2FuEKJxE2KzFF8y0-Ex0p_ekGTmTyLZUGRdT2aeDyEbzqPdTWFOz-KSzyLM02DM0aHPDp9ND6CNUB5Q19_OlWAe4R6UHZ8RltxSGZ1VHFrjE9jo0Vvj0Vpt1VzsUxypk5wvUd2uktzx1F2jD9ud0dhvUN7qjx3cDtyiDx0gzt7c0Vjck5bdzp4dT5tTEBxYUFvTTt3ZFNfdVlWPUJyTUhsXGRgU1RnSVVshF1baXZfeW1YlFpmnldvzFh4xF12y15-mTiBukCArTuFTjh-azyBWDuHPVB0NUd2NU97mmRvfH1mkndy',n:'caracol',t:108,o:[[873,27,20,0],[932,27,20,0],[935,27,20,0],[223,27,20,0],[973,27,20,0],[968,27,20,0],[1061,27,20,0],[270,27,20,0],[642,27,20,0],[756,27,20,0],[766,27,20,0],[566,48,20,1],[2189,48,20,2]],a:[[566,24,30,-150,1],[2189,24,30,150,1]],de:'Nil'}]
// Los huecos, por orden: primero los tres que quedan a la altura de los ojos; los de otros niños, arriba, hasta que haga falta el sitio.
export const HUECO=i=>{const j=[0,1,2,5,3,4][i],[x,y,z]=REPISA[j<3?0:1];return [x+[-.225,0,.225][j%3],y+.002,z-.004]}
// Cómo se pone en su hueco: lo que hay que encogerla y, si es plana (una estrella, una rosquilla), de pie para que se le vea la cara.
const medida=m=>{const b=m.caja(),rx=b.y1-b.y0<.52*min(b.x1-b.x0,b.z1-b.z0)?1.16:0,c=cos(rx),s=sin(rx);let x0=9,x1=-9,y0=9,y1=-9,z0=9,z1=-9;for(let j=0;j<m.N*3;j+=3){const x=m.X[j],y=m.X[j+1]*c-m.X[j+2]*s,z=m.X[j+1]*s+m.X[j+2]*c;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);z0=min(z0,z);z1=max(z1,z)}
 const k=min(1.18,.205/max(.05,x1-x0),.140/max(.03,z1-z0),.190/max(.03,y1-y0));return {k,rx,c,s,dx:-(x0+x1)/2*k,dy:-y0*k,dz:-(z0+z1)/2*k}}
export function crearPanes(grupo){
 const N=642,caras=nivelCaras(3),mat=conLuz(materialMasa({varios:true})),{U}=bola(),g=new T.BufferGeometry(),P=new Float32Array(N*TOPE*3),Q=new Float32Array(N*TOPE*3),A=new Float32Array(N*TOPE*3),D=new Float32Array(N*TOPE*4),H=new Float32Array(N*TOPE),I=new Uint16Array(caras.length*TOPE)
 for(let k=0;k<TOPE;k++){A.set(U.subarray(0,N*3),k*N*3);for(let i=0;i<caras.length;i++)I[k*caras.length+i]=caras[i]+k*N}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('aU',new T.BufferAttribute(A,3));g.setAttribute('aDato',new T.BufferAttribute(D,4));g.setAttribute('aTueste',new T.BufferAttribute(H,1));g.setIndex(new T.BufferAttribute(I,1));g.setDrawRange(0,0)
 const malla=new T.Mesh(g,mat);malla.name='Panes del estante';malla.frustumCulled=false;malla.castShadow=true;malla.receiveShadow=true;malla.visible=false;grupo.add(malla)
 // Los ojos y las agujas de todos, en dos lotes.
 const po=crearPegado({N:0}),O=new T.InstancedMesh(po.O.geometry,conLuz(po.O.material.clone()),TOPE*22),J=new T.InstancedMesh(po.A.geometry,conLuz(po.A.material.clone()),TOPE*18);for(const q of [O,J]){q.frustumCulled=false;q.count=0;q.visible=false;grupo.add(q)}O.name='Ojos de los panes';J.name='Bigotes de los panes'
 const c=document.createElement('canvas');c.width=512;c.height=192;const x=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const cg=new T.BufferGeometry(),cp=new Float32Array(TOPE*12),cu=new Float32Array(TOPE*8),ci=[];for(let i=0;i<TOPE;i++){const a=i%2*.5,b=1-Math.floor(i/2)/3,o=i*4;cu.set([a,b-1/3,a+.5,b-1/3,a+.5,b,a,b],i*8);ci.push(o,o+1,o+2,o,o+2,o+3)}
 cg.setAttribute('position',new T.BufferAttribute(cp,3));cg.setAttribute('uv',new T.BufferAttribute(cu,2));cg.setAttribute('normal',new T.BufferAttribute(new Float32Array(TOPE*12).map((v,i)=>i%3===2?1:0),3));cg.setIndex(ci);const carteles=new T.Mesh(cg,conLuz(new T.MeshStandardMaterial({map:tex,roughness:.9})));carteles.name='Carteles de los panes';carteles.frustumCulled=false;carteles.visible=false;grupo.add(carteles)
 let m=null,ultimo='',n=0;const M4=new T.Matrix4(),M5=new T.Matrix4(),R0=new T.Matrix4(),escala=new T.Vector3(),moreno=new T.Color('#5a3517')
 // Cada pan se amasa otra vez con lo que se guardó y se copia, menudo, en la malla de todos.
 function pinta(L,quien){
  L=(L||[]).slice(-TOPE);const suyos=L.length;L=[...L];for(let i=0;i<2;i++)if(suyos<=4+i)L[4+i]=DE_OTROS[i];const clave=JSON.stringify(L)+quien;if(clave===ultimo)return;ultimo=clave;n=TOPE;let c0=0;let no=0,na=0
  m||=crearMasa();x.fillStyle='#fff';x.fillRect(0,0,512,192)
  for(let k=0;k<n;k++){const q=L[k];if(!q)continue;const [hx,hy,hz]=HUECO(k),k0=c0++;m.suelo=0;m.nueva();m.monta=0;m.caida=0;m.vol*=1.28;m.desempaqueta(q.f);const {k:kk,rx,c,s,dx,dy,dz}=medida(m)
   for(let i=0;i<N;i++){const j=i*3,o=(k0*N+i)*3;P[o]=hx+dx+m.X[j]*kk;P[o+1]=hy+dy+(m.X[j+1]*c-m.X[j+2]*s)*kk;P[o+2]=hz+dz+(m.X[j+1]*s+m.X[j+2]*c)*kk;Q[o]=m.nor[j];Q[o+1]=m.nor[j+1]*c-m.nor[j+2]*s;Q[o+2]=m.nor[j+1]*s+m.nor[j+2]*c;const e=(k0*N+i)*4;D[e]=.10;D[e+1]=0;D[e+2]=m.fino[i];D[e+3]=m.hondo[i];H[k0*N+i]=q.t/100}
   const pe=crearPegado(m);pe.O.geometry.dispose();pe.A.geometry.dispose();pe.desempaqueta(q);for(const w of [...pe.ojos,...pe.agujas])w.t=9;pe.pinta(0);M5.makeRotationX(rx).scale(escala.setScalar(kk)).setPosition(hx+dx,hy+dy,hz+dz)
   for(let i=0;i<pe.O.count;i++){pe.O.getMatrixAt(i,M4);O.setMatrixAt(no++,R0.multiplyMatrices(M5,M4))}for(let i=0;i<pe.A.count;i++){pe.A.getMatrixAt(i,M4);J.setColorAt(na,moreno);J.setMatrixAt(na++,R0.multiplyMatrices(M5,M4))}
   // Su cartel, escrito a mano.
   const a=k0%2*256,d=Math.floor(k0/2)*64;x.fillStyle=['#fff6d8','#e9f4e2','#fde6de'][k%3];x.fillRect(a,d,256,64);x.strokeStyle='#c3372a';x.lineWidth=5;x.strokeRect(a+4,d+4,248,56);x.fillStyle='#2b241c';x.textAlign='center';x.textBaseline='middle';const t=(LLAMADO[q.n]||LLAMADO.bola).replace('{n}',q.de||quien);let pt=40;do{x.font=`400 ${pt}px Mano,cursive`;pt--}while(x.measureText(t).width>228&&pt>12);x.fillText(t,a+128,d+33)
   const w=.078,h=.039,yc=hy-.012,zc=hz+.076;cp.set([hx-w,yc-h/2,zc,hx+w,yc-h/2,zc,hx+w,yc+h/2,zc-.004,hx-w,yc+h/2,zc-.004],k0*12)}
  n=c0;g.setDrawRange(0,n*caras.length);for(const k of ['position','normal','aDato','aTueste'])g.attributes[k].needsUpdate=true;O.count=no;J.count=na;O.instanceMatrix.needsUpdate=J.instanceMatrix.needsUpdate=true;if(J.instanceColor)J.instanceColor.needsUpdate=true;cg.setDrawRange(0,n*6);cg.attributes.position.needsUpdate=true;tex.needsUpdate=true}
 return {malla,pinta,medida,get n(){return n},ve(d){const si=n>0&&d<18;malla.visible=n>0&&d<30;O.visible=si&&O.count>0;J.visible=si&&d<9&&J.count>0;carteles.visible=si}}}
