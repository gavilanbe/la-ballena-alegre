// Los rasgos de Anahí, con bulto. Párpados que resbalan sobre un globo ocular, pestañas,
// cejas peinadas y una boca con labios, dientes y lengua. Se apoyan en el relieve de la
// cara esculpida y comparten con ella tono, sombra y rubor: no se ve dónde empieza cada uno.
import * as T from 'three'
const {sin,cos,min,max,abs,sqrt,hypot,PI,exp,sign}=Math
const lim=v=>max(0,min(1,v)),paso=(a,b,v)=>{const t=lim((v-a)/(b-a));return t*t*(3-2*t)},mez=(a,b,t)=>a+(b-a)*t,camp=(x,w)=>exp(-x*x/(w*w))
// Las secciones de los labios y la garganta no dependen de la expresión.
const NA=40,NB=48
const lomoLabio=Array.from({length:5},(_,i)=>i?sin(PI*min(1,i/4*.80+.12))**.8:0)
const fondoBoca=Array.from({length:8},(_,i)=>sin(PI*(i/7))**.55)
// Todos los rostros comparten los ángulos y perfiles de cada columna.
// Los puntos que dependen del gesto se siguen resolviendo sobre el relieve.
const arcoFijo=n=>Array.from({length:n+1},(_,i)=>{
 const a=PI*(i/n-.5),u=sin(a),f=cos(a)
 return {u,f,raiz:sqrt(f),punta:f**.55}
})
const iris=arcoFijo(22),puntas=arcoFijo(30)
const parpados=Array.from({length:NA},(_,i)=>{
 const a=2*PI*i/NA,v=sin(a)
 return {u:cos(a),v,f:abs(v),arriba:v>=0}
})
const labios=Array.from({length:NB},(_,i)=>{
 const a=2*PI*i/NB,u=cos(a),v=sin(a),f=abs(v),up=v>=0
 const perfil=up?.0086*f**.78*(1-.25*camp(u,.12)+.14*camp(abs(u)-.25,.15)):.0116*f**.66
 return {u,f,up,perfil,oy:-.120+(up?.0460:.0780)*v,raiz:sqrt(f),borde:f**.55,brillo:f**.35}
})
const surcos=[1,.90,.45,.15].map(k=>({k,comisura:camp(k-.10,.16),bajo:camp(k-.17,.10),canal:paso(.05,.4,k)*(1-paso(.55,.95,k))}))
// La esfera fija permite a Three descartar un rostro antes de pedir su
// geometría. Resolver el gesto al leerla, antes de subir los atributos,
// tanto para la sombra local como para una foto, un espejo o el color.
class MallaRostro extends T.Mesh{
 set geometry(g){this.geometriaBase=g;this.boundingSphere=g.boundingSphere??undefined}
 get geometry(){
  if(this.pendiente)this.esculpir()
  return this.geometriaBase
 }
}
// La conectividad es fija. Cada cara conserva su propio atributo de índice
// para que Three pueda liberar sus buffers sin tocar los de las demás.
const FO=12,FB=13
function plantillaRostro(){
 const I=[],T0=[]
 let n=0
 const malla=(nx,ny,tipo,cerrada=false)=>{const i=n;for(let c=0;c<nx-(cerrada?0:1);c++)for(let f=0;f<ny-1;f++){const a=i+c*ny+f,b=i+((c+1)%nx)*ny+f;I.push(a,b,a+1,a+1,b,b+1)}n+=nx*ny;for(let k=0;k<nx*ny;k++)T0.push(tipo);return {i,nx,ny,cerrada}}
 const lados=[-1,1].map(s=>({s,globo:malla(23,9,1),aro:malla(NA,FO,0,true),pestana:malla(31,4,2),ceja:malla(17,5,3)}))
 // Columnas alrededor de los labios y filas de fuera adentro.
 const boca={aro:malla(NB,FB,0,true),fondo:malla(31,8,5),arriba:malla(31,4,6),abajo:malla(23,4,6),lengua:malla(17,8,7)}
 return {n,lados,boca,indices:Uint16Array.from(I),tipos:Float32Array.from(T0)}
}
const {n,lados:ojos,boca,indices,tipos}=plantillaRostro()
// «rasgos» cambia la cara de cada cual; sin él sale la de Anahí.
export function crearRostro(cabeza,datos,material,rasgos={}){
 const {ceja:GC=1,cejaY:YC=0,cejaArco:AC=1,cejaGiro:RC=0,pestana:GP=1,alto:AO=1,ancho:WO=1,boca:WB=1,labio:LB=1,parpado:PB=0,comisura:CO=0,nombre='Expresión de Anahí'}=rasgos
 const {cara,oscuro}=datos,lados=ojos.map(l=>({...l}))
 const P=new Float32Array(n*3),N=new Float32Array(n*3),D=new Float32Array(n*3),S=new Float32Array(n),K=tipos.slice(),g=new T.BufferGeometry()
 g.setIndex(new T.BufferAttribute(indices,1));for(const [k,a,t] of [['position',P,3],['normal',N,3],['dato',D,3],['sombra',S,1],['tipo',K,1]])g.setAttribute(k,new T.BufferAttribute(a,t).setUsage(T.DynamicDrawUsage))
 g.boundingSphere=new T.Sphere(new T.Vector3(0,-.04,.2),.26)
 const m=new MallaRostro(g,material);m.name=nombre;m.receiveShadow=true;cabeza.add(m)
 // Lo que mide un píxel a la distancia de la cámara: de lejos la boca no puede ser más fina.
 let pixel=0;const ojoCam=new T.Vector3(),sitio=new T.Vector3()
 m.onBeforeRender=(r,_,c)=>{pixel=2*ojoCam.setFromMatrixPosition(c.matrixWorld).distanceTo(sitio.setFromMatrixPosition(m.matrixWorld))/(c.projectionMatrix.elements[5]*r.domElement.height)}
 const pon=(j,x,y,z,a=0,b=0,c=0,o=1)=>{const k=j*3;P[k]=x;P[k+1]=y;P[k+2]=z;D[k]=a;D[k+1]=b;D[k+2]=c;S[j]=o}
 // Normales a partir de los vecinos de la propia tira.
 function alisa(t){
  const {i,nx,ny,cerrada}=t,paso=3*ny
  for(let c=0;c<nx;c++){
   // Las columnas vecinas son las mismas para toda la tira.
   const inicio=i*3+c*paso,fin=inicio+paso
   let a=c?inicio-paso:cerrada?inicio+(nx-1)*paso:inicio
   let b=c<nx-1?fin:cerrada?i*3:inicio
   for(let o=inicio;o<fin;o+=3,a+=3,b+=3){
    const d=o===inicio?o:o-3,e=o+3===fin?o:o+3
    const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[e]-P[d],v=P[e+1]-P[d+1],w=P[e+2]-P[d+2]
    const p=y*w-z*v,q=z*u-x*w,r=x*v-y*u,l=sqrt(p*p+q*q+r*r)
    if(l>1e-12){N[o]=p/l;N[o+1]=q/l;N[o+2]=r/l}else{N[o]=0;N[o+1]=0;N[o+2]=1}
   }
  }
 }
 const normalCara=(j,x,y,peso)=>{const e=.004,a=(cara(x-e,y)-cara(x+e,y))/(2*e),b=(cara(x,y-e)-cara(x,y+e))/(2*e),l=sqrt(a*a+b*b+1),k=j*3,X=mez(N[k],a/l,peso),Y=mez(N[k+1],b/l,peso),Z=mez(N[k+2],1/l,peso),q=sqrt(X*X+Y*Y+Z*Z)||1;N[k]=X/q;N[k+1]=Y/q;N[k+2]=Z/q}
 let cambiaTipo=true
 const CX=.104,CY=-.013,RG=.30,TAPA=.0031
 // Una esfera ancha que sigue la caída de la cara: entre el párpado y el globo no queda pozo.
 for(const l of lados){const x=l.s*CX,e=.02,a=(cara(x-e,CY)-cara(x+e,CY))/(2*e)*1.15,b=(cara(x,CY-e)-cara(x,CY+e))/(2*e),q=hypot(a,b,1),h=RG+.0006;l.gx=x-a/q*h;l.gy=CY-b/q*h;l.gz=cara(x,CY)-h/q}
 const globoZ=(l,x,y)=>l.gz+sqrt(max(.0004,RG*RG-(x-l.gx)**2-(y-l.gy)**2))
 const SEP=[1,.90,.0215,.0168,.0136,.0108,.0078,.0040,0]
 function ojo(l,abre,dx,dy,alegria,ceja,inclina,curiosa){
  const {s,globo,aro,pestana,ceja:b}=l
  // El párpado de arriba acompaña a la mirada: baja al mirar al suelo y se abre al mirar arriba.
  const mira=max(-1,min(1,dy/.009)),sigue=1+(mira>0?.15:.30)*mira,sigueB=1-.10*mira
  const cx=s*CX,cy=CY+.003*alegria+.0011*dy,w=(.0555+.0015*alegria)*WO,alto=.0318*abre*AO*(1-PB*.55)
  const arco=(1-min(1,abre))*(.0085+.010*alegria),abr=min(1,abre)
  const linea=u=>cy+.0042*s*u+arco*(.31-u*u)-.0045*u*u*abre-.0045*(1-abr)
  const sube=u=>(1.13+.06*u*s-.05*u*u)*sigue*(1-PB*.35*(1-.5*u*u)),baja=u=>(.88-.05*u*s-.34*alegria*abr*(1-u*u)*.55)*sigueB
  const ix=cx+dx-s*.0035,iy=cy+.0025+.93*dy,fig=paso(.38,.72,abre)
  // En el atributo de material solo cambia la apertura de los iris.
  const tipo=Math.fround(1+.4*fig)
  if(K[globo.i]!==tipo){
   K.fill(tipo,globo.i,globo.i+globo.nx*globo.ny);cambiaTipo=true
  }
  // Globo, de abajo arriba.
  for(let c=0;c<23;c++){
   const {u,f}=iris[c],x=cx+u*(w+.001),y=linea(u),y0=y-alto*f*baja(u)-.0022,y1=y+alto*f*sube(u)+.0022
   for(let r=0;r<9;r++){const v=r/8,Y=mez(y0,y1,v),z=globoZ(l,x,Y),j=globo.i+c*9+r;pon(j,x,Y,z,x-ix,Y-iy,v,.96);const k=j*3,h=RG;N[k]=(x-l.gx)/h;N[k+1]=(Y-l.gy)/h;N[k+2]=(z-l.gz)/h}
  }
  // Párpados: del borde del ojo a la piel, con su grosor y su pliegue.
  for(let c=0;c<NA;c++){
   const {u,v,f,arriba}=parpados[c],y=linea(u)
   const X=cx+u*w,Y=arriba?y+alto*f*sube(u):y-alto*f*baja(u),OX=cx+u*.0800,OY=CY+.0660*v
   const vx=OX-X,vy=OY-Y,largo=hypot(vx,vy),pliegue=arriba?.80*f*paso(.25,.8,abr)+.35*f*(1-abr):.34*alegria*f
   for(let q0=0;q0<FO;q0++){
    // La fila del borde va repetida: a cada lado, su material.
    const j=aro.i+c*FO+q0,r=q0>8?q0-1:q0
    if(q0<9){
     const d=r<2?largo*SEP[r]:min(SEP[r],largo*(1-.10*r)),k=d/largo,x=X+vx*k,yy=Y+vy*k
     const piel=cara(x,yy)+(r===0?-.0032:.0011),tapa=globoZ(l,x,yy)+TAPA,e=tapa-piel,q=.0030
     let z=e>q?tapa:e<-q?piel:piel+(e+q)**2/(4*q)
     const surco=camp(d-(arriba?.0114:.0068),.0026)*pliegue*(r?1:0)
     z-=.0016*surco-(arriba?.0009*f*camp(d-.0055,.0035):0)
     pon(j,x,yy,z,0,0,r===8&&!arriba?.20:surco*(arriba?.50+.30*PB:.34),oscuro(x,yy));K[j]=0
    }else{
     const q=[0,.0012,.0021][q0-9],x=X-vx/largo*q,yy=Y-vy/largo*q,z=q0===9?P[(j-1)*3+2]:globoZ(l,x,yy)+(q0===10?.0012:-.0012);pon(j,x,yy,z,arriba?1:0,paso(-.62,-.98,u*s),0,.9);K[j]=8
    }
   }
  }
  alisa(aro);for(let c=0;c<NA;c++)for(let r=0;r<3;r++){const j=aro.i+c*FO+r;normalCara(j,P[j*3],P[j*3+1],[1,1,.5][r])}
  // Pestañas: una banda que nace en el borde y se abre en tres puntas por fuera.
  for(let c=0;c<31;c++){
   const {u,f,punta:ancho}=puntas[c],us=u*s,y=linea(u)+alto*f*sube(u)
   const fuera=paso(.45,1,us),punta=fuera*(.35+.65*abs(sin(us*9.6+.2))),g=mez(.0074,.0070,abr)*mez(.55,1,GP)*ancho*(1+.34*us)+.0094*punta*GP
   const vx=s*(.18*f+.95*fuera),vy=(1-.30*fuera)*mez(-.35,1,paso(.0,.5,abre)),h=hypot(vx,vy)||1,x=cx+u*w
   for(let r=0;r<4;r++){const k=[-.16,.12,.60,1][r]*g/h,X=x+vx*k,Y=y+vy*k,z=max(globoZ(l,X,Y)+TAPA+.0008,cara(X,Y)+.0018)+[.0004,.0022,.0044,.0050][r]*(.5+.5*abr);pon(pestana.i+c*4+r,X,Y,z,0,0,0,1)}
  }
  alisa(pestana)
  // Cejas gruesas por dentro y afiladas por fuera.
  for(let c=0;c<17;c++){
   const u=-1+c/8,us=u*s,x=cx+s*.001+u*.0530+.18*dx,y=.0545+YC+ceja+s*curiosa+.0125*AC*(.50-(us+.12)**2)+(inclina+RC)*us-.0012*us
   const r=.0066*GC*mez(.62,1,paso(-1,-.35,us))*(1-.86*paso(-.25,1,us))*paso(1.04,.94,abs(u))+.0004
   for(let f=0;f<5;f++){const v=f/2-1,Y=y+v*r;pon(b.i+c*5+f,x-s*v*.0016,Y,cara(x,Y)+.0012+.0042*sqrt(max(0,1-v*v)),x,v,0,oscuro(x,Y))}
  }
  alisa(b)
 }
 function sonrisa(apertura,redonda,risa,curva,lado,sesgo,habla,aprieta=0,saca=0){
  const gesto=lim(risa),amplia=gesto*(1-redonda)
  const w=(.0565+.0245*amplia-.035*redonda-.005*apertura)*WB,h=max(.0012,min(.0040,.80*pixel))+.0245*apertura+.0135*amplia*paso(.38,.81,gesto)*(1-habla)
  const dent=paso(.005,.016,h)*(1-paso(0,.676,redonda)),centro=-.1205+.007*risa-.003*apertura+.004*redonda
  const arco=u=>(curva+CO)*1.12*(u*u-.43)+sesgo*u+.002*risa*u,X=u=>u*w+lado,morro=.0105*redonda*(1-.35*apertura)-.0012*aprieta
  const alza=(u,f)=>centro+arco(u)+h*f*(.62-.09*amplia),cae=(u,f)=>centro+arco(u)-h*f*(1.16+.23*amplia)
  const aro=boca.aro
  for(let c=0;c<NB;c++){
   const {u,f,up,perfil,oy,raiz,borde,brillo}=labios[c],x=X(u),y=up?alza(u,f):cae(u,f)
   // Arco de Cupido arriba; el labio de abajo, más lleno.
   const t=perfil*(up?1-.28*amplia:1-.34*amplia)
   const L=t*LB*(1+.35*redonda)*(1-.45*aprieta),ex=.0010*u,OX=.1200*u,OY=oy,yl=up?y+L:y-L,xl=x+ex+.0018*sign(u)*(1-f)
   for(let q0=0;q0<FB;q0++){
    const j=aro.i+c*FB+q0,r=q0<5?q0:q0<10?q0-1:q0-2
    if(q0<5&&r===4){pon(j,xl,yl,cara(xl,yl)+.0013+morro*.80*raiz,0,0,.10*f,oscuro(xl,yl));K[j]=0;continue}
    if(r<4){const {k,comisura,bajo,canal:peso}=surcos[r],px=mez(xl,OX,k),py=mez(yl,OY,k),comi=(1-f)*comisura;// Surco bajo el labio y canal bajo la nariz: hacen que la boca salga de la cara.
     const bajoL=up?0:bajo*f**2,canal=up?camp(px,.0065)*peso:0
     pon(j,px,py,cara(px,py)+(r===0?-.0032:.0012)+morro*[0,.10,.42,.70][r]*raiz-(.0026*comi*(.35+gesto)+.0016*bajoL+.0011*canal)*(r?1:0),0,0,.50*comi*(.30+.70*gesto)+.16*bajoL,oscuro(px,py));K[j]=0}
    else if(q0<10){const v=(r-4)/4,py=mez(yl,y,v),px=mez(xl,x,v),lomo=lomoLabio[r-4];pon(j,px,py,cara(px,py)+.0013+morro*(.80+.20*v)*raiz+(up?.0046:.0066)*(.45+.55*LB)*borde*lomo-.0016*v,v<.05?.10:min(1,.25+v*1.2)*brillo,up?-1.2:1.0,v,oscuro(px,py)*(up?.90:1)*(1-.30*paso(.72,1,v)));K[j]=4}
    else{const v=q0-10;pon(j,x,y+(up?.0008:-.0006)*v,cara(x,y)+.0004+morro*raiz-[.0004,.0042,.0125][v],[.55,.3,0][v],0,0,.7);K[j]=5}
   }
  }
  alisa(aro);for(let c=0;c<NB;c++)for(let r=0;r<3;r++){const j=aro.i+c*FB+r;normalCara(j,P[j*3],P[j*3+1],[1,1,.5][r])}
  const hondo=min(.030,.006+h*.75)
  for(let c=0;c<31;c++){
   const {u,f,raiz}=puntas[c],x=X(u*.985),y1=alza(u,f)+.0016,y0=cae(u,f)-.0014
   for(let r=0;r<8;r++){const v=r/7,y=mez(y0,y1,v);pon(boca.fondo.i+c*8+r,x,y,cara(x,y)-.0042-hondo*fondoBoca[r]*raiz,(1-v)*f*.8,0,0,.8)}
   // Dientes de arriba, en arco y algo por detrás del labio.
   const q=dent*paso(1,.80,abs(u)),d=min(.0165,(y1-y0)*.60)*q*(1-.24*u*u),yb=y1-.0016-d,guarda=dent<.02?.018:0
   for(let r=0;r<4;r++){const v=[1,1,.35,0][r],y=mez(y1,yb,v);pon(boca.arriba.i+c*4+r,x,y+(r?0:.001),cara(x,y)-[.0110,.0056,.0048,.0062][r]-.0035*u*u-guarda,r===3?.25:1,0,0,1)}
  }
  alisa(boca.fondo);alisa(boca.arriba)
  const dq=paso(.020,.034,h)*(1-paso(.2,.6,redonda))
  for(let c=0;c<23;c++){
   const u=iris[c].u*.70,f=sqrt(1-u*u),x=X(u),y=cae(u,f),d=.0062*dq*iris[c].raiz+.0001
   for(let r=0;r<4;r++){const v=[-.3,.55,1,1][r];pon(boca.abajo.i+c*4+r,x,y+d*v,cara(x,y)-[.0085,.0072,.0080,.0130][r]-.004*u*u-(dq<.02?.016:0),[.2,.9,1,.5][r],0,0,.92)}
  }
  alisa(boca.abajo)
  const lq=max(paso(.006,.020,h),saca),aw=w*.60*(1-.2*redonda)
  for(let c=0;c<17;c++){
   const a=PI*(c/16-.5),u=sin(a),f=cos(a),x=lado+u*aw,yb=cae(u*.60,sqrt(1-.36*u*u)),alt=h*(.92+.35*apertura)*f**.6*lq
   for(let r=0;r<8;r++){
    const v=r/7,y=yb-.002+alt*v;let Y=y,Z=cara(x,y)-.0125-.004*(1-lq)+.0085*sin(PI*min(1,v*.80+.12))*f-.007*v*v,Q=x
    // Fuera: cae por encima del labio, con la punta redonda.
    if(saca>.01){const g=(1-v),ty=yb+h*.55-.034*g*f**.5,tz=cara(x,yb)+.0145*sin(PI*min(1,g*.9+.16))+.0030-.010*v*v*v;Y=mez(y,ty,saca);Z=mez(Z,tz,saca);Q=mez(x,lado+u*aw*(.86-.10*g),saca)}
    pon(boca.lengua.i+c*8+r,Q,Y,Z,.25+.75*max(v,saca)*f,0,0,.86)}
  }
  alisa(boca.lengua)
 }
 // Lo que la piel de alrededor ha de saber: cuánto cae la quijada y cuánto se hinchan los carrillos.
 const carne=[0,0],atributos=Object.values(g.attributes).filter(a=>a!==g.attributes.tipo)
 m.userData.boca={inicio:boca.aro.i,columnas:NB,filas:FB,labio:9}
 // La animación, el habla y el rubor avanzan incluso fuera del plano.
 // Guardar solo los valores del último gesto, sin retener el estado del actor.
 for(const l of lados)l.gesto=new Float64Array(7)
 const labiosAhora=new Float64Array(9)
 m.esculpir=()=>{
  m.pendiente=false
  const b=labiosAhora
  sonrisa(b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7],b[8])
  for(const l of lados){
   const a=l.gesto
   ojo(l,a[0],a[1],a[2],a[3],a[4],a[5],a[6])
  }
  for(const a of atributos)a.needsUpdate=true
  if(cambiaTipo){g.attributes.tipo.needsUpdate=true;cambiaTipo=false}
 }
 return {malla:m,lados,carne,
  ojo(l,abre,dx,dy,alegria,ceja,inclina,curiosa){
   const a=l.gesto
   a[0]=abre;a[1]=dx;a[2]=dy;a[3]=alegria;a[4]=ceja;a[5]=inclina;a[6]=curiosa
  },
  sonrisa(apertura,redonda,risa,curva,lado,sesgo,habla,aprieta=0,saca=0){
   const b=labiosAhora
   b[0]=apertura;b[1]=redonda;b[2]=risa;b[3]=curva;b[4]=lado;b[5]=sesgo;b[6]=habla;b[7]=aprieta;b[8]=saca
  },
  fin(){m.pendiente=true}
 }
}
