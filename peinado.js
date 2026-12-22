// La melena de Anahí. Nueve guías con peso, aire y choques mueven los huesos del pelo;
// la malla los sigue en la tarjeta gráfica. Se calcula en los ejes de sus pies, pero
// conserva la inercia del mundo: al frenar, el pelo sigue; al girar, llega tarde.
import * as T from 'three'
import {CARA_Y} from './figura-tela.js'
const {sin,cos,min,max,abs,exp,hypot,atan2,ceil,sqrt}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v)),paso=(a,b,v)=>{const t=lim((v-a)/(b-a));return t*t*(3-2*t)}
// Cuánto obedece cada nudo a la cabeza y con cuánta fuerza vuelve a su caída.
const SIGUE=[1,.80,.52,.32,.21,.15],TIRA=[0,810,470,348,285,262]
// Cuánto cede cada tramo al aire: la raíz apenas y la punta casi del todo.
const CEDE=[0,.0200,.0430,.0550,.0600,.0610],CEDE_CARA=[0,.006,.011,.015],JUNTA=170
export function crearPeinado(datos,{root,balanceo,hip,upper,head,pack,limbs,bultos}){
 const huesos=[],reposo=[]
 const cadenas=datos.pelo.cadenas.map((c,i)=>{
  const n=c.length,r=new Float32Array(n*3);c.forEach((p,k)=>r.set(p,k*3))
  const l=[];for(let k=1;k<n;k++)l.push(hypot(c[k][0]-c[k-1][0],c[k][1]-c[k-1][1],c[k][2]-c[k-1][2]))
  const b=[];for(let k=0;k<n-1;k++){const h=new T.Bone();h.name='pelo '+i+'·'+k;head.add(h);b.push(h);huesos.push(h);reposo.push(new T.Vector3(c[k][0],c[k][1]+CARA_Y,c[k][2]))}
  return {n,r,l,b,arco:0,borde:i===0||i===6?.012:0,melena:i<7,lado:Math.sign(c[0][0])||1,p:new Float32Array(n*3),v:new Float32Array(n*3),m:new Float32Array(n*3),w:new Float32Array(n*3)}
 })
 const fleco=datos.pelo.fleco.map((c,i)=>{const h=new T.Bone();h.name='flequillo '+i;head.add(h);huesos.push(h);reposo.push(new T.Vector3(c[0],c[1]+CARA_Y,c[2]));h.position.set(...c);return {h,x:0,vx:0,z:0,vz:0}})
 // Recogido solo quedan las patillas, el flequillo y un moño que cabecea con retraso.
 const mono=new T.Quaternion(),rosca={x:0,vx:0,z:0,vz:0};let suelta=true,desde=0
 const antes=new T.Matrix4(),rel=new T.Matrix4(),M=new T.Matrix4(),H=new T.Matrix4(),Hi=new T.Matrix4(),U=new T.Matrix4(),K=new T.Matrix4(),R=new T.Matrix4()
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Quaternion(),uno=new T.Vector3(1,1,1)
 const local=(o,m)=>m.compose(o.position,o.quaternion,uno)
 const cap=new Float32Array(7*7);let nc=0
 const capsula=(x,y,z,r)=>{const o=nc*7;cap[o]=a.x;cap[o+1]=a.y;cap[o+2]=a.z;cap[o+3]=x;cap[o+4]=y;cap[o+5]=z;cap[o+6]=r;nc++}
 let nuevo=true,cabX=0,cabY=0,cabZ=0,vX=0,vY=0,vZ=0,brisa=0,antesX=0,antesY=0,aireX=0,aireY=0,aireZ=0
 // El saco y todo lo que queda entre él y el cuello: ahí no cabe pelo. Distancia al borde.
 let kx=0,ky=0,kz=0
 function enSaco(x,y,z){
  const k=K.elements,dx=x-k[12],dy=y-k[13],dz=z-k[14]
  kx=dx*k[0]+dy*k[1]+dz*k[2];ky=dx*k[4]+dy*k[5]+dz*k[6]+.098;kz=dx*k[8]+dy*k[9]+dz*k[10]+.052
  // Caja redondeada: el saco, con el bolsillo sobresaliendo abajo.
  const hz=.104+.030*paso(.0,-.05,ky),hx=.170-.040*paso(.10,.17,ky),hy=.180,r=.050,m=.027
  const qx=abs(kx)-hx+r,qy=ky>0?ky-hy+r:-1,qz=kz<0?-kz-hz+r:kz-.16
  return hypot(max(qx,0),max(qy,0),max(qz,0))+min(max(qx,qy,qz),0)-r-m
 }
 // «Holgura»: el borde de la melena lleva por delante mechones sin guía propia; ha de rodear el hombro.
 function choca(P,o,holgura=0){
  let x=P[o],y=P[o+1],z=P[o+2]
  // Espalda y pecho, como un cilindro ovalado en los ejes del tronco.
  const u=U.elements;let dx=x-u[12],dy=y-u[13],dz=z-u[14]
  let lx=dx*u[0]+dy*u[1]+dz*u[2],ly=dx*u[4]+dy*u[5]+dz*u[6],lz=dx*u[8]+dy*u[9]+dz*u[10]
  if(ly>-.02&&ly<.40){const e=paso(.42,.33,ly),rx=.166*e+.02,rz=.140*e+.02,d=hypot(lx/rx,(lz-.002)/rz);if(d<1&&d>1e-4){const f=1/d;lx*=f;lz=.002+(lz-.002)*f;x=u[12]+lx*u[0]+ly*u[4]+lz*u[8];y=u[13]+lx*u[1]+ly*u[5]+lz*u[9];z=u[14]+lx*u[2]+ly*u[6]+lz*u[10]}}
  for(let i=0;i<nc;i++){
   const j=i*7,ax=cap[j],ay=cap[j+1],az=cap[j+2],bx=cap[j+3]-ax,by=cap[j+4]-ay,bz=cap[j+5]-az
   const t=lim(((x-ax)*bx+(y-ay)*by+(z-az)*bz)/(bx*bx+by*by+bz*bz)),ex=x-ax-bx*t,ey=y-ay-by*t,ez=z-az-bz*t,d=hypot(ex,ey,ez),r=cap[j+6]+holgura
   if(d<r&&d>1e-5){const f=(r-d)/d;x+=ex*f;y+=ey*f;z+=ez*f}
  }
  P[o]=x;P[o+1]=y;P[o+2]=z
 }
 // Un nudo que se mete en el saco vuelve hacia su caída, que siempre está fuera.
 function alSitio(P,o,m){
  if(enSaco(P[o],P[o+1],P[o+2])>=0)return
  let a=0,b=1;const x=P[o],y=P[o+1],z=P[o+2],X=m[o]-x,Y=m[o+1]-y,Z=m[o+2]-z
  for(let i=0;i<5;i++){const c=(a+b)/2;if(enSaco(x+X*c,y+Y*c,z+Z*c)<0)a=c;else b=c}
  P[o]=x+X*b;P[o+1]=y+Y*b;P[o+2]=z+Z*b
 }
 function cabezaFuera(P,o,margen){
  const e=Hi.elements,x=P[o],y=P[o+1],z=P[o+2]
  const lx=e[0]*x+e[4]*y+e[8]*z+e[12],ly=e[1]*x+e[5]*y+e[9]*z+e[13],lz=e[2]*x+e[6]*y+e[10]*z+e[14]
  const k=.80+.20*paso(-.26,-.05,ly),d=hypot(lx/((.264+margen)*k),(ly-.03)/(.262+margen),(lz+.012)/((.262+margen)*k))
  if(d<1&&d>.2){const f=1/d,X=lx*f,Y=.03+(ly-.03)*f,Z=-.012+(lz+.012)*f,h=H.elements;P[o]=h[0]*X+h[4]*Y+h[8]*Z+h[12];P[o+1]=h[1]*X+h[5]*Y+h[9]*Z+h[13];P[o+2]=h[2]*X+h[6]*Y+h[10]*Z+h[14]}
 }
 function metas(conMochila,dt){
  const h=H.elements,giro=atan2(h[8],h[10]),cg=cos(giro),sg=sin(giro)
  // El aire de la marcha inclina la caída entera, no solo las puntas.
  const f=hypot(aireX,aireY,aireZ),wx=-aireX*f,wy=-aireY*f,wz=-aireZ*f
  for(let c=desde;c<cadenas.length;c++){
   const k=cadenas[c];let px=0,py=0,pz=0
   for(let i=0;i<k.n;i++){
    const o=i*3,x=k.r[o],y=k.r[o+1];let z=k.r[o+2]
    // Sin mochila la melena cae pegada a la espalda.
    if(k.melena&&!conMochila)z+=.115*(i/5)**1.4*paso(.10,-.10,z)
    const s=SIGUE[i],X=h[0]*x+h[4]*y+h[8]*z+h[12],Y=h[1]*x+h[5]*y+h[9]*z+h[13],Z=h[2]*x+h[6]*y+h[10]*z+h[14]
    const ox=h[0]*k.r[0]+h[4]*k.r[1]+h[8]*k.r[2]+h[12],oy=h[1]*k.r[0]+h[5]*k.r[1]+h[9]*k.r[2]+h[13],oz=h[2]*k.r[0]+h[6]*k.r[1]+h[10]*k.r[2]+h[14]
    const rx=x-k.r[0],ry=y-k.r[1],rz=z-k.r[2]
    const nx=X*s+(ox+rx*cg+rz*sg)*(1-s),ny=Y*s+(oy+ry)*(1-s),nz=Z*s+(oz-rx*sg+rz*cg)*(1-s)
    if(!i){k.m[0]=nx;k.m[1]=ny;k.m[2]=nz}
    else{
     const L=k.l[i-1],q=(k.melena?CEDE:CEDE_CARA)[i],lat=k.melena?0:-.35*k.lado*min(1,-q*wz)
     let dx=(nx-px)/L+q*wx+lat,dy=(ny-py)/L+min(1.35,q*wy),dz=(nz-pz)/L+q*wz
     // Al caer se abre hacia fuera y hacia atrás, sin plegarse sobre la nuca.
     if(wy>0){const a=min(1,q*wy);dx+=.55*a*k.r[0]/.29;dz-=.5*a}
     const e=L/(hypot(dx,dy,dz)||1);k.m[o]=k.m[o-3]+dx*e;k.m[o+1]=k.m[o-2]+dy*e;k.m[o+2]=k.m[o-1]+dz*e
     if(!k.melena)cabezaFuera(k.m,o,.006)
    }
    px=nx;py=ny;pz=nz
   }
  }
  // Por encima de la mochila: la caída entera se arquea lo justo para librarla.
  for(let c=desde;c<7;c++)arco[c]=conMochila?librar(cadenas[c]):0
  for(let c=desde;c<7;c++){
   const k=cadenas[c],v=max(arco[c],.55*((arco[c-1]??arco[c])+(arco[c+1]??arco[c])));k.arco=nuevo?v:k.arco+(v-k.arco)*(1-exp(-dt*(v>k.arco?26:9)))
   if(k.arco>.002)arquear(k,k.arco,k.m)
   for(let i=1;i<k.n;i++){choca(k.m,i*3,k.borde);largo(k.m,i*3,k.l[i-1])}
  }
 }
 // Cuánto se echa atrás cada tramo: sale de la nuca, salva la solapa y vuelve a colgar.
 const PERFIL=[0,.42,.92,1,.62,.22],arco=new Float32Array(7),prueba=new Float32Array(18)
 function arquear(k,g,P){
  const m=k.m;let ax=m[0],ay=m[1],az=m[2];P[0]=ax;P[1]=ay;P[2]=az
  for(let i=1;i<k.n;i++){
   const o=i*3,dx=m[o]-ax,dy=m[o+1]-ay,dz=m[o+2]-az,w=g*PERFIL[i],cw=cos(w),sw=sin(w);ax=m[o];ay=m[o+1];az=m[o+2]
   P[o]=P[o-3]+dx;P[o+1]=P[o-2]+dy*cw-dz*sw;P[o+2]=P[o-1]+dy*sw+dz*cw
  }
 }
 function librar(k){
  const mide=g=>{arquear(k,g,prueba);let d=1;for(let i=2;i<k.n;i++){const o=i*3;d=min(d,enSaco(prueba[o],prueba[o+1],prueba[o+2]),enSaco((prueba[o]+prueba[o-3])/2,(prueba[o+1]+prueba[o-2])/2,(prueba[o+2]+prueba[o-1])/2)+.012)}return d}
  if(mide(0)>=0)return 0
  let g=.12;while(g<1.32&&mide(g)<0)g+=.12
  let a=g-.12,b=g;for(let i=0;i<4;i++){const c=(a+b)/2;if(mide(c)<0)a=c;else b=c}
  return b
 }
 const largo=(P,o,L)=>{const dx=P[o]-P[o-3],dy=P[o+1]-P[o-2],dz=P[o+2]-P[o-1],f=L/(hypot(dx,dy,dz)||1);P[o]=P[o-3]+dx*f;P[o+1]=P[o-2]+dy*f;P[o+2]=P[o-1]+dz*f}
 function reset(){nuevo=true}
 function update(t,dt,state,visible,libre=true){
  if(libre!==suelta){suelta=libre;desde=libre?0:7;nuevo=true}
  local(balanceo,H);H.multiply(local(hip,M)).multiply(local(upper,M));U.copy(H);H.multiply(local(head,M));Hi.copy(H).invert()
  if(!visible){nuevo=true;return}
  const conMochila=pack.visible;K.copy(U).multiply(local(pack,M))
  nc=0
  for(const l of limbs){
   R.copy(U).multiply(local(l.arm,M));a.setFromMatrixPosition(R);const s=l.s
   b.set(s*.055,.352,-.012).applyMatrix4(U);{const g=a.clone();a.copy(b);capsula(g.x,g.y,g.z,.082);a.copy(g)}
   R.multiply(local(l.fore,M));b.setFromMatrixPosition(R);capsula(b.x,b.y,b.z,.081)
   a.copy(b);b.set(0,-.17,0).applyMatrix4(R);capsula(b.x,b.y,b.z,.052)
  }
  // El bidón asoma por el costado de la mochila.
  if(conMochila){a.set(.196,-.180,-.079).applyMatrix4(K);b.set(.196,-.050,-.079).applyMatrix4(K);capsula(b.x,b.y,b.z,.052)}
  for(let i=0;i<7;i++){const o=i*7,v=bultos.bultoA.value[i];if(i>=nc){v.w=0;continue}v.set(cap[o],cap[o+1],cap[o+2],cap[o+6]-(i<6?0:.008));bultos.bultoB.value[i].set(cap[o+3]-cap[o],cap[o+4]-cap[o+1],cap[o+5]-cap[o+2],0)}
  bultos.tronco.value.copy(U);bultos.troncoV.value.copy(U).invert();bultos.saco.value.copy(K);bultos.sacoV.value.copy(K).invert();bultos.conSaco.value=conMochila?1:0
  root.updateWorldMatrix(true,false)
  if(nuevo)antes.copy(root.matrixWorld)
  rel.copy(root.matrixWorld).invert().multiply(antes);antes.copy(root.matrixWorld)
  const e=rel.elements
  if(hypot(e[12],e[13],e[14])>1.1)nuevo=true
  if(nuevo)aireX=aireY=aireZ=0
  else if(dt>0){
   const g=1-exp(-dt*9),n=(state.swim?.3:1)/dt
   aireX+=(lim(-e[12]*n,-7,7)-aireX)*g;aireY+=(lim(-e[13]*n,-7,7)-aireY)*g;aireZ+=(lim(-e[14]*n,-7,7)-aireZ)*g
  }
  metas(conMochila,dt)
  if(nuevo||!(dt>0)){
   if(nuevo){for(const k of cadenas){k.p.set(k.m);k.w.set(k.m);k.v.fill(0);for(let i=1;i<k.n;i++){if(k.melena)choca(k.p,i*3,k.borde)}}for(const f of [...fleco,rosca])f.x=f.z=f.vx=f.vz=0;vX=vY=vZ=0;a.setFromMatrixPosition(H);cabX=antesX=a.x;cabY=antesY=a.y;cabZ=a.z}
   nuevo=false
  }else{
   // La gravedad del salto es de juego. El pelo solo nota una parte, para flotar sin volcarse.
   e[13]*=.42
   // Lo mismo con el rebote de cada paso: la melena acompaña parte del vaivén de la cabeza.
   a.setFromMatrixPosition(H);const sigueX=(a.x-antesX)*.45,sigueY=(a.y-antesY)*.90;antesX=a.x;antesY=a.y
   for(const k of cadenas)for(let o=0;o<k.n*3;o+=3){
    let x=k.p[o],y=k.p[o+1],z=k.p[o+2];k.p[o]=e[0]*x+e[4]*y+e[8]*z+e[12]+sigueX;k.p[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13]+sigueY;k.p[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14]
    x=k.v[o];y=k.v[o+1];z=k.v[o+2];k.v[o]=e[0]*x+e[4]*y+e[8]*z;k.v[o+1]=e[1]*x+e[5]*y+e[9]*z;k.v[o+2]=e[2]*x+e[6]*y+e[10]*z
    x=k.w[o];y=k.w[o+1];z=k.w[o+2];k.w[o]=e[0]*x+e[4]*y+e[8]*z+e[12]+sigueX;k.w[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13]+sigueY;k.w[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14]
   }
   const n=max(1,ceil(dt*110)),h=dt/n;brisa+=dt
   const agua=state.swim?.4:1,ola=min(1,hypot(aireX,aireY,aireZ)/5.75)
   for(let r=1;r<=n;r++){
    const u=r/n
    for(let j=desde;j<cadenas.length;j++){
     const k=cadenas[j],P=k.p,V=k.v,m=k.m,w=k.w,fase=k.r[0]*7,A=j&&j<7?cadenas[j-1]:null,Z=j<6?cadenas[j+1]:null
     for(let i=0;i<k.n;i++){
      const o=i*3,tx=w[o]+(m[o]-w[o])*u,ty=w[o+1]+(m[o+1]-w[o+1])*u,tz=w[o+2]+(m[o+2]-w[o+2])*u
      if(!i){P[0]=tx;P[1]=ty;P[2]=tz;continue}
      const mvx=(m[o]-w[o])/dt,mvy=(m[o+1]-w[o+1])/dt,mvz=(m[o+2]-w[o+2])/dt
      const S=k.melena?TIRA[i]:TIRA[i]*2.6,C=2*sqrt(S)*(k.melena?.36:.42),aire=.78*agua,s=(.10+.85*ola)*i,B=i>1?(k.melena?480:420):0
      const bx=i>1?2*P[o-3]-P[o-6]-P[o]:0,by=i>1?2*P[o-2]-P[o-5]-P[o+1]:0,bz=i>1?2*P[o-1]-P[o-4]-P[o+2]:0
      V[o]+=h*(B*bx+S*(tx-P[o])+C*(mvx-V[o])-aire*V[o]+s*sin(brisa*1.7+fase+i*.7))
      V[o+1]+=h*(B*by+S*(ty-P[o+1])+C*(mvy-V[o+1])-aire*V[o+1]+s*ola*1.6*sin(brisa*9.1+fase-i*.95))
      V[o+2]+=h*(B*bz+S*(tz-P[o+2])+C*(mvz-V[o+2])-aire*V[o+2]+s*.7*sin(brisa*1.3+fase*1.6+i))
      if(i>1&&k.melena)for(let e=0;e<3;e++)V[o+e]+=h*11*(V[o+e-3]-V[o+e])
      // Los mechones vecinos se arrastran entre sí: vuela la melena, no cada punta.
      if(i>1)for(const N of [A,Z])if(N)for(let e=0;e<3;e++)V[o+e]+=h*(JUNTA*(N.p[o+e]-P[o+e]-N.m[o+e]+m[o+e])+9*(N.v[o+e]-V[o+e]))
      const x=P[o],y=P[o+1],z=P[o+2];P[o]+=h*V[o];P[o+1]+=h*V[o+1];P[o+2]+=h*V[o+2]
      const L=k.l[i-1];largo(P,o,L)
      if(k.melena){choca(P,o,k.borde);if(conMochila&&i>1)alSitio(P,o,m)}
      cabezaFuera(P,o,k.melena?.016:.006);largo(P,o,L)
      V[o]=(P[o]-x)/h;V[o+1]=(P[o+1]-y)/h;V[o+2]=(P[o+2]-z)/h
     }
    }
   }
   for(const k of cadenas)k.w.set(k.m)
   // El flequillo oscila con los tirones de la cabeza.
   a.setFromMatrixPosition(H);b.set(cabX,cabY,cabZ).applyMatrix4(rel)
   const vx=(a.x-b.x)/dt,vy=(a.y-b.y)/dt,vz=(a.z-b.z)/dt,f=1-exp(-dt*30)
   c.set(vx-(e[0]*vX+e[4]*vY+e[8]*vZ),vy-(e[1]*vX+e[5]*vY+e[9]*vZ),vz-(e[2]*vX+e[6]*vY+e[10]*vZ)).divideScalar(dt);vX=vx;vY=vy;vZ=vz;cabX=a.x;cabY=a.y;cabZ=a.z
   for(let i=0;i<3;i++){
    const g=fleco[i],mx=lim(.0052*c.z+.0040*c.y-.010*hypot(vx,vz)*(i-1)*(i-1),-.16,.035),mz=lim(-.0050*c.x,-.10,.10)
    const w2=30-2*i;for(let r=0;r<n;r++){g.vx+=h*(w2*w2*(mx-g.x)-.62*w2*g.vx);g.x+=h*g.vx;g.vz+=h*(w2*w2*(mz-g.z)-.62*w2*g.vz);g.z+=h*g.vz}
    g.x=lim(g.x,-.20,.045);g.z=lim(g.z,-.13,.13)
   }
   if(!suelta){
    const g=rosca,mx=lim(-.0062*c.z+.0030*c.y,-.24,.24),mz=lim(.0062*c.x,-.22,.22)
    for(let r=0;r<n;r++){g.vx+=h*(19*19*(mx-g.x)-.44*19*g.vx);g.x+=h*g.vx;g.vz+=h*(21*21*(mz-g.z)-.44*21*g.vz);g.z+=h*g.vz}
    g.x=lim(g.x,-.26,.26);g.z=lim(g.z,-.24,.24)
   }
  }
  mono.set(sin(rosca.x/2),0,sin(rosca.z/2),1).normalize()
  for(const g of fleco)g.h.quaternion.set(sin(g.x/2),0,sin(g.z/2),1).normalize()
  for(let c0=desde;c0<cadenas.length;c0++)for(let k=cadenas[c0],i=0;i<k.n-1;i++){
   const o=i*3;a.set(k.p[o],k.p[o+1],k.p[o+2]).applyMatrix4(Hi);b.set(k.p[o+3],k.p[o+4],k.p[o+5]).applyMatrix4(Hi).sub(a).normalize()
   c.set(k.r[o+3]-k.r[o],k.r[o+4]-k.r[o+1],k.r[o+5]-k.r[o+2]).normalize()
   k.b[i].position.copy(a);k.b[i].quaternion.copy(q.setFromUnitVectors(c,b))
  }
 }
 return {huesos,reposo,update,reset,cadenas,mono}
}
