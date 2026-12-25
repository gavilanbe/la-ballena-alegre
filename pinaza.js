// La pinaza suelta. Alrededor de Anahí el suelo del pinar es una cuadrícula de
// diez centímetros con el grosor de la capa. El pie empuja lo que encuentra, el
// montón se desmorona si queda muy empinado y nada aparece ni desaparece.
import * as T from 'three'
import {floorAt,resolve,marcarSuelo} from './fisica.js'
import {grosor,campoGLSL,pinazaGLSL} from './suelo.js'
import {antesDeProyectar} from './recorte.js'
import {dentroSelf} from './mostrador.js'
import {declaraciones} from './sombras.js'
const {floor,max,min,abs,hypot,round,ceil,sin,cos}=Math
export const CELDA=.1
const N=40,LADO=5,M=N*LADO,TOPE=.52,mod=(a,n)=>((a%n)+n)%n
const clave=(i,j)=>(i+64)*4096+j+64
const medio=T.DataUtils.toHalfFloat
// Cada bloque del campo ocupa 4 × 4 texelas. Solo se puede descartar
// cuando todas quedan bajo el umbral de .004 del fragment shader.
const PASO=4,FILA=M/PASO,MINIMO=.002
const parcela=(u,v)=>floor(v/PASO)*FILA+floor(u/PASO)

export function crearPinaza(scene){
 const presentes=new Uint8Array(FILA*FILA)
 const cotas=Array.from({length:LADO*LADO},()=>({baja:Infinity,alta:-Infinity}))
 const trozos=new Map(),datos=new Uint16Array(M*M*2)
 const tex=new T.DataTexture(datos,M,M,T.RGFormat,T.HalfFloatType)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 const pinar=scene.userData.pinar
 pinar.campo.value=tex
 const puestos=new Array(LADO*LADO).fill(null)
 // `encima(x,z)`: lo que alguien ha dejado además de lo que cae de los pinos.
 let ci=1e9,cj=1e9,sucio=false,encima=null
 function trozo(i,j){
  const k=clave(i,j);let q=trozos.get(k)
  if(q)return q
  q={i,j,h:new Float32Array(N*N),y:new Float32Array(N*N),b:new Uint8Array(N*N),movido:false}
  let hay=0
  for(let v=0;v<N;v++)for(let u=0;u<N;u++){
   const x=(i*N+u+.5)*CELDA,z=(j*N+v+.5)*CELDA,n=v*N+u
   q.h[n]=grosor(x,z)+(encima?encima(x,z):0);hay=max(hay,q.h[n])
   // La cota se lee cada dos celdas; el terreno no cambia más deprisa.
   q.y[n]=u%2?q.y[n-1]:v%2?q.y[n-N]:floorAt(x,z)
  }
  marcarSuelo(q.b,i*N,j*N,N,CELDA,.02)
  // En el autoservicio se barre: ni cae pinaza ni entra empujada por los pies.
  if((i+1)*N*CELDA>274&&i*N*CELDA<287&&(j+1)*N*CELDA>367&&j*N*CELDA<397)for(let n=0;n<N*N;n++)if(dentroSelf((i*N+n%N+.5)*CELDA,(j*N+floor(n/N)+.5)*CELDA)){q.h[n]=0;q.b[n]=1}
  q.hay=hay;trozos.set(k,q);return q
 }
 function subir(q){
  const u=mod(q.i,LADO)*N,v=mod(q.j,LADO)*N
  const c=cotas[v/N*LADO+u/N]
  c.baja=Infinity;c.alta=-Infinity
  for(let b=0;b<N;b+=PASO)for(let a=0;a<N;a+=PASO)presentes[parcela(u+a,v+b)]=0
  for(let b=0;b<N;b++)for(let a=0;a<N;a++){
   const n=((v+b)*M+u+a)*2,k=b*N+a
   c.baja=min(c.baja,q.y[k]);c.alta=max(c.alta,q.y[k]+max(0,q.h[k]))
   if(q.h[k]>=MINIMO)presentes[parcela(u+a,v+b)]=1
   datos[n]=medio(q.h[k]);datos[n+1]=medio(q.y[k])
  }
  sucio=true
 }
 const pon=(ix,iz,h)=>{
  const i=floor(ix/N),j=floor(iz/N),q=trozo(i,j),k=(iz-j*N)*N+ix-i*N
  if(!q.movido){q.movido=true}
  q.h[k]=h
  if(abs(i-ci)<=2&&abs(j-cj)<=2){
   const u=mod(ix,M),v=mod(iz,M)
   datos[(v*M+u)*2]=medio(h);sucio=true
   const c=cotas[floor(v/N)*LADO+floor(u/N)]
   c.alta=max(c.alta,q.y[k]+h)
   if(h>=MINIMO)presentes[parcela(u,v)]=1
  }
 }
 const lee=(ix,iz)=>{const i=floor(ix/N),j=floor(iz/N),q=trozo(i,j);return q.h[(iz-j*N)*N+ix-i*N]}
 const tapa=(ix,iz)=>{const i=floor(ix/N),j=floor(iz/N),q=trozo(i,j);return q.b[(iz-j*N)*N+ix-i*N]}
 const alto=(x,z)=>lee(floor(x/CELDA),floor(z/CELDA))
 // Repartir entre las cuatro celdas vecinas evita que el montón avance a saltos.
 function deja(x,z,v){
  const u=x/CELDA-.5,w=z/CELDA-.5,i=floor(u),j=floor(w),a=u-i,b=w-j
  const pesos=[[i,j,(1-a)*(1-b)],[i+1,j,a*(1-b)],[i,j+1,(1-a)*b],[i+1,j+1,a*b]].filter(q=>q[2]>0&&!tapa(q[0],q[1]))
  const total=pesos.reduce((s,q)=>s+q[2],0)
  if(!total)return false
  for(const [I,J,p] of pesos)pon(I,J,lee(I,J)+v*p/total)
  return true
 }
 const talud=.088
 function asentar(x,z,r,veces=3){
  const i0=floor((x-r)/CELDA),j0=floor((z-r)/CELDA),n=ceil(2*r/CELDA)+1
  const a=new Float32Array(n*n),c=new Uint8Array(n*n)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){a[j*n+i]=lee(i0+i,j0+j);c[j*n+i]=tapa(i0+i,j0+j)}
  const b=a.slice()
  const par=(p,q)=>{
   if(c[p]||c[q])return
   const d=a[p]-a[q]
   if(abs(d)<=talud)return
   const m=(abs(d)-talud)*.24*Math.sign(d);a[p]-=m;a[q]+=m
  }
  for(let k=0;k<veces;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const p=j*n+i
   if(i<n-1)par(p,p+1)
   if(j<n-1)par(p,p+n)
  }
  for(let p=0;p<n*n;p++)if(a[p]!==b[p])pon(i0+p%n,j0+floor(p/n),a[p])
 }
 // El canto del pie recorre un tramo y se lleva por delante lo que pisa.
 // Devuelve los litros que ha movido, para el peso, el ruido y las agujas.
 function arar(x,z,dx,dz,ancho=.42){
  const largo=hypot(dx,dz);if(largo<1e-4)return 0
  const ux=dx/largo,uz=dz/largo,R=ancho*.5+.14,i0=floor((x-R)/CELDA),i1=floor((x+R)/CELDA),j0=floor((z-R)/CELDA),j1=floor((z+R)/CELDA)
  let movido=0
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const X=(i+.5)*CELDA-x,Z=(j+.5)*CELDA-z,s=X*ux+Z*uz,l=X*uz-Z*ux
   if(s<-.11||s>.09+.5*largo||abs(l)>ancho/2||tapa(i,j))continue
   const h=lee(i,j),queda=min(h,.0035+.03*h),v=h-queda
   if(v<.0006)continue
   const hasta=.15+largo
   // Primero se quita y luego se pone: el destino puede rozar la misma celda.
   pon(i,j,queda)
   if(deja((i+.5)*CELDA+ux*(hasta-s),(j+.5)*CELDA+uz*(hasta-s),v))movido+=v
   else pon(i,j,h)
  }
  if(movido>0)asentar(x+ux*.2,z+uz*.2,.85)
  return movido*CELDA*CELDA*1000
 }
 // Una pisada normal hunde un poco la capa y la echa a los lados.
 function pisar(x,z){
  const i=floor(x/CELDA),j=floor(z/CELDA)
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
   if(a&&b)continue
   const h=lee(i+a,j+b);if(h<.012||tapa(i+a,j+b))continue
   const v=h*(a||b?.10:.30)
   const lado=(a||0)*.16+((i+j)%2?.19:-.19)*(a?0:1),atras=(b||0)*.16+((i+j)%2?-.12:.12)*(b?0:1)
   pon(i+a,j+b,h-v)
   if(!deja(x+lado,z+atras,v))pon(i+a,j+b,h)
  }
 }
 function recorrer(x,z,r,f){
  for(let j=floor((z-r)/CELDA);j<=floor((z+r)/CELDA);j++)for(let i=floor((x-r)/CELDA);i<=floor((x+r)/CELDA);i++){
   const X=(i+.5)*CELDA,Z=(j+.5)*CELDA
   if(hypot(X-x,Z-z)<=r&&!tapa(i,j))f(X,Z,lee(i,j),h=>pon(i,j,h))
  }
 }
 // Litros que hay en un círculo.
 const litros=(x,z,r)=>{let n=0;recorrer(x,z,r,(X,Z,h)=>n+=h);return n*CELDA*CELDA*1000}
 function verter(x,z,r,cantidad){
  const partes=[];recorrer(x,z,r,(X,Z,h,p)=>{const w=1-(hypot(X-x,Z-z)/r)**2;if(w>0)partes.push([h,p,w])})
  const total=partes.reduce((s,q)=>s+q[2],0);if(!total)return
  for(const [h,p,w] of partes)p(h+cantidad*w/total/(CELDA*CELDA*1000))
  asentar(x,z,r+.4,6)
 }
 // Los alrededores solo se guardan si alguien los ha tocado.
 function olvidar(){
  if(trozos.size<150)return
  for(const [k,q] of trozos){
   if(abs(q.i-ci)<4&&abs(q.j-cj)<4)continue
   if(!q.movido||trozos.size>620)trozos.delete(k)
   if(trozos.size<90)break
  }
 }
 function rehacer(x,z,r){
  // Un obstáculo nuevo o retirado cambia dónde puede quedarse la pinaza.
  const s={x:0,z:0}
  for(let j=floor((z-r)/CELDA);j<=floor((z+r)/CELDA);j++)for(let i=floor((x-r)/CELDA);i<=floor((x+r)/CELDA);i++){
   const a=floor(i/N),b=floor(j/N),q=trozo(a,b);s.x=(i+.5)*CELDA;s.z=(j+.5)*CELDA
   q.b[(j-b*N)*N+i-a*N]=resolve(s,0,.02)?1:0
  }
 }
 const malla=crearMalla(scene,pinar,presentes,cotas)
 function actualizar(p,visible,ligero){
  const i=floor(p.x/CELDA/N),j=floor(p.z/CELDA/N)
  const lejos=abs(i-ci)>1||abs(j-cj)>1
  ci=i;cj=j
  // De uno en uno al andar; todos de golpe solo al aparecer en otro sitio.
  let cupo=lejos?25:1,falta=false
  for(let d=0;d<=2;d++)for(let b=-d;b<=d;b++)for(let a=-d;a<=d;a++){
   if(max(abs(a),abs(b))!==d)continue
   const I=i+a,J=j+b,k=mod(J,LADO)*LADO+mod(I,LADO),c=clave(I,J)
   if(puestos[k]===c)continue
   if(cupo<=0){falta=true;continue}
   subir(trozo(I,J));puestos[k]=c;cupo--
  }
  if(lejos||!falta)olvidar()
  const centro=pinar.centroCampo.value;centro.set(p.x,p.z,1)
  let hay=0
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const q=trozos.get(clave(i+a,j+b));if(q)hay=max(hay,q.movido?1:q.hay)}
  malla.colocar(p,visible&&hay>.006,ligero,sucio)
  if(sucio){tex.needsUpdate=true;sucio=false}
 }
 return {actualizar,arar,pisar,alto,litros,recorrer,verter,asentar,rehacer,lee,pon,set encima(f){encima=f},malla:malla.m,get trozos(){return trozos.size}}
}

// ——— La alfombra con volumen ———
// Cuatro capas sobre la misma cuadrícula. La primera es el cuerpo del montón y
// las otras solo dejan pasar las agujas que sobresalen.
export const pajaGLSL=`
uniform sampler2D under,ruido;
float granoP(vec2 p){vec2 b=floor(p),u=fract(p);u=u*u*(3.-2.*u);return textureLod(ruido,(b+u+.5)*(1./1024.),0.).r-.5;}
vec3 paja(vec2 q,vec2 pos2,out float alto){
 float t1=granoP(pos2*.31),t2=granoP(pos2*1.35),dry=granoP(pos2*.088+t2*.27);
 vec4 a=leerPinaza(q,t1);alto=a.a;
 float o=texture2D(under,pos2/640.).r;
 float lum=(1.+.093*t1+.072*t2)*(.12+.88*o);
 vec3 c=a.rgb*(1.+.42*t1+.3*t2)*mix(vec3(1.07,1.,.86),vec3(1.19,1.05,.8),smoothstep(-.1,.3,dry));
 c*=mix(vec3(.81,.869,.998),vec3(1.),smoothstep(.26,.996,o));
 return c*clamp(1.+.55*(lum-1.),.33,1.54);
}`
export const mezclaMascara={transparent:false,alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}
function crearMalla(scene,pinar,presentes,cotas){
 const R=76,n=2*R,g=new T.InstancedBufferGeometry(),pos=new Float32Array((n+1)**2*3),idx=new Uint16Array(n*n*6),filas=new Uint32Array(n+1)
 for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++){pos[k++]=i-R;pos[k++]=0;pos[k++]=j-R}
 let q=0
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  if(!i)filas[j]=q
  if(hypot(i-R+.5,j-R+.5)>R+1)continue
  const a=j*(n+1)+i,b=a+n+1;idx.set([a,b,a+1,b,b+1,a+1],q);q+=6
 }
 filas[n]=q
 const indices=new T.BufferAttribute(new Uint16Array(q),1).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(indices);g.setDrawRange(0,0)
 g.setAttribute('capa',new T.InstancedBufferAttribute(Float32Array.of(0,1,2,3),1));g.instanceCount=4
 const origen={value:new T.Vector2()}
 const mat=new T.MeshLambertMaterial({color:'#fff',...mezclaMascara})
 mat.onBeforeCompile=s=>{
  scene.userData.filtroSol(s)
  Object.assign(s.uniforms,pinar,scene.userData.pasos,{origen})
  s.vertexShader=`uniform highp sampler2D campo;uniform vec3 centroCampo;uniform vec2 origen;attribute float capa;
   varying vec2 vSuelo;varying float vCapa,vVelo;varying vec3 vSitio;
   vec2 celda(vec2 c){return texelFetch(campo,ivec2(mod(c,${M}.)),0).rg;}
   `+s.vertexShader.replace('#include <beginnormal_vertex>',`
   vec2 c=position.xz+origen;vec2 e=celda(c);
   vSuelo=(c+.5)*${CELDA};vCapa=capa;vVelo=1.-smoothstep(5.9,7.5,distance(vSuelo,centroCampo.xy));
   vec3 objectNormal=normalize(vec3(celda(c-vec2(1.,0.)).r-celda(c+vec2(1.,0.)).r,${(2*CELDA).toFixed(2)},celda(c-vec2(0.,1.)).r-celda(c+vec2(0.,1.)).r));`)
   .replace('#include <begin_vertex>',`
   vec3 transformed=vec3(vSuelo.x,e.g-.011+vVelo*(e.r*.93+capa*(.0028+.045*min(e.r,.09))),vSuelo.y);
   transformed.xz+=objectNormal.xz*capa*.003;vSitio=transformed;`)
  s.fragmentShader=declaraciones+pinazaGLSL+campoGLSL+pajaGLSL+`
   varying vec2 vSuelo;varying float vCapa,vVelo;varying vec3 vSitio;
   `+s.fragmentShader.replace('#include <color_fragment>',`
   float e=texture2D(campo,vSuelo*.05).r;
   if(e<.004||vVelo<.02)discard;
   float altoAguja;vec3 tono=paja(vSuelo,vSuelo,altoAguja);
   float corte=vCapa<.5?.62-smoothstep(.008,.026,e):.36+.17*vCapa+.35*(1.-smoothstep(.008,.034,e))+.5*(1.-vVelo);
   float borde=clamp((altoAguja-corte)/max(fwidth(altoAguja),.02)+.5,0.,1.);
   if(borde<.05)discard;
   diffuseColor.a=borde;
   diffuseColor.rgb=tono*(.72+.13*vCapa)*(.86+1.1*min(e,.2))*sombraPasos(vSitio);`)
 }
 mat.customProgramCacheKey=()=>'alfombra-pinaza'
 const m=new T.Mesh(g,mat);m.name='Pinaza suelta';m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false
 scene.add(m)
 // La cuadrícula del shader sigue avanzando de diez en diez centímetros.
 // La lista de dibujo puede durar más: centrar su selección en bloques de
 // cuatro celdas y cubrir el desplazamiento hasta el siguiente bloque.
 const lado=n/PASO,mascara=new Uint8Array(lado*lado)
 let revisar=true,cx,cz
 function colocar(p,visible,ligero,sucio){
  m.visible=visible;g.instanceCount=ligero?2:4
  origen.value.set(floor(p.x/CELDA),floor(p.z/CELDA))
  revisar||=sucio
 }
 // Las ocho vecinas cubren tanto el avance del origen como el filtrado
 // bilineal. La textura es circular incluso en el borde del pinar.
 function hay(u,v){
  const i=mod(u,FILA),a=i?i-1:FILA-1,b=i+1===FILA?0:i+1
  for(let j=v-1;j<=v+1;j++){
   const k=mod(j,FILA)*FILA
   if(presentes[k+a]||presentes[k+i]||presentes[k+b])return true
  }
  return false
 }
 // Guardar un poco más de encuadre. Acotamos el cambio de la distancia
 // a cada plano en todo el disco: si cabe en ese margen, ningún bloque
 // descartado puede haber entrado, aunque se esté girando la cámara.
 const anterior=new T.Frustum(),local=new T.Frustum(),holgura=.32
 let altura=0
 function cabe(f){
  for(let i=0;i<6;i++){
   const a=anterior.planes[i],b=f.planes[i],u=a.normal,v=b.normal
   const cambio=b.constant-a.constant+abs(u.x-v.x)*8+abs(u.z-v.z)*8+abs(u.y-v.y)*altura
   if(cambio>0)return false
  }
  return true
 }
 antesDeProyectar(scene,(_,f)=>{
  if(!m.visible)return
  const x=round(origen.value.x/PASO),z=round(origen.value.y/PASO)
  const X0=x*PASO*CELDA,Z0=z*PASO*CELDA
  // Distancias en los ejes locales de la malla, centrados en el bloque.
  for(let i=0;i<6;i++){
   const a=local.planes[i].copy(f.planes[i])
   a.constant+=X0*a.normal.x+Z0*a.normal.z
  }
  if(!revisar&&cx===x&&cz===z&&cabe(local))return
  revisar=false;cx=x;cz=z
  anterior.copy(local)
  for(const a of anterior.planes)a.constant+=holgura
  let baja=Infinity,alta=-Infinity
  for(const c of cotas){baja=min(baja,c.baja);alta=max(alta,c.alta)}
  // Altura de las cuatro capas, relieve en media precisión y empuje de
  // las normales. El margen horizontal incluye dos celdas de movimiento.
  const paso=CELDA*PASO,pad=paso*.5+.02
  baja-=.06;alta+=.06
  altura=max(abs(baja),abs(alta))
  // Las cajas de una fila solo se desplazan en X. El vértice más
  // favorable de cada caja debe estar dentro de cada plano. Resolver
  // las seis desigualdades una vez por fila, redondeando hacia fuera.
  const primero=(.5-R)*CELDA
  let cambio=false
  for(let j=0,k=0;j<lado;j++){
   const Z=primero+j*paso
   let izq=0,der=lado-1
   for(let h=0;h<6;h++){
    const plano=anterior.planes[h],v=plano.normal
    const px=primero+(v.x>=0?paso+pad:-pad),pz=Z+(v.z>=0?paso+pad:-pad)
    const d=v.x*px+v.y*(v.y>=0?alta:baja)+v.z*pz+plano.constant+.0001
    if(v.x>0)izq=max(izq,ceil(-d/(v.x*paso)))
    else if(v.x<0)der=min(der,floor(-d/(v.x*paso)))
    else if(d<0)der=-1
    if(der<izq)break
   }
   for(let i=0;i<lado;i++,k++){
    const dentro=i>=izq&&i<=der&&hay(x+i-lado/2,z+j-lado/2)?1:0
    if(mascara[k]!==dentro){cambio=true;mascara[k]=dentro}
   }
  }
  if(!cambio)return
  // Conservar exactamente el orden de las caras y de las capas. Solo
  // se envía la parte del índice que ha cambiado desde el último dibujo.
  let fin=0,ini=q,tope=0
  for(let j=0;j<n;j++){
   const fila=floor(j/PASO)*lado
   for(let k=filas[j];k<filas[j+1];k+=6){
    const i=idx[k]-j*(n+1)
    if(!mascara[fila+floor(i/PASO)])continue
    if(indices.array[fin]!==idx[k]||fin>=g.drawRange.count){
     ini=min(ini,fin);tope=fin+6
     for(let v=0;v<6;v++)indices.array[fin+v]=idx[k+v]
    }
    fin+=6
   }
  }
  if(tope){
   if(indices.updateRanges.length){
    const r=indices.updateRanges[0]
    ini=min(ini,r.start);tope=max(tope,r.start+r.count);indices.clearUpdateRanges()
   }
   indices.addUpdateRange(ini,tope-ini);indices.needsUpdate=true
  }
  g.setDrawRange(0,fin)
 })
 return {m,colocar}
}

// ——— La pierna ———
// Al andar va estirada delante, con el canto del pie por pala. Parada, barre
// hacia delante una y otra vez.
export function crearPierna(pinaza){
 const e={activa:false,peso:0,z:.2,alza:0,carga:0,fase:0,barre:false}
 let x0=0,z0=0,previo=false
 function avanzar(dt,quiere,p,rumbo,velocidad,suena){
  e.activa=quiere
  e.peso+=((quiere?1:0)-e.peso)*(1-Math.exp(-dt*(quiere?13:10)))
  if(e.peso<.01){e.peso=0;previo=false;e.carga=0;return e}
  const anda=velocidad>.22
  let z=.225,alza=0
  if(!anda){
   e.fase=(e.fase+dt/.92)%1
   if(e.fase<.62){const t=e.fase/.62;z=-.10+.37*t*t*(3-2*t)}
   else{const t=(e.fase-.62)/.38;z=.27-.37*t*t*(3-2*t);alza=.07*sin(Math.PI*t)}
  }else e.fase=.1
  e.z+=(z-e.z)*(1-Math.exp(-dt*(anda?11:26)));e.alza+=(alza-e.alza)*(1-Math.exp(-dt*26))
  const s=sin(rumbo),c=cos(rumbo),lx=-.11,lz=e.z+.05,x=p.x+c*lx+s*lz,z1=p.z+c*lz-s*lx
  let litros=0
  if(previo&&quiere&&e.alza<.022){
   const dx=x-x0,dz=z1-z0,d=hypot(dx,dz)
   // Parada solo empuja en la ida; al recoger la pierna pasa por el aire.
   if(d<.6&&(anda||dx*s+dz*c>0)){
    const n=max(1,ceil(d/.05))
    for(let i=1;i<=n;i++)litros+=pinaza.arar(x0+dx*i/n,z0+dz*i/n,dx/n,dz/n)
   }
  }
  x0=x;z0=z1;previo=true
  const meta=min(1,pinaza.litros(x+s*.22,z1+c*.22,.36)/52)
  e.carga+=(meta-e.carga)*(1-Math.exp(-dt*6))
  e.litros=litros;e.x=x;e.zPie=z1
  if(litros>.25)suena(litros)
  return e
 }
 return {avanzar,estado:e,soltar(){e.peso=0;e.activa=previo=false;e.carga=0}}
}
