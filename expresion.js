import * as T from 'three'

// Las facciones comparten la superficie de la cabeza y una sola malla.
// Cada columna se recorre de abajo arriba. La boca tiene un único contorno
// del que dependen tanto el color de la lengua como el borde superior.
const {sin,cos,min,max,sqrt,PI,exp}=Math
const limitar=x=>max(0,min(1,x))
const suave=u=>{u=limitar(u);return u*u*(3-2*u)}
const pulso=(t,a,b,c,d)=>suave((t-a)/(b-a))*(1-suave((t-c)/(d-c)))
const paleta={}
for(const [nombre,v] of Object.entries({
  labio:0x7d352b,interior:0x572027,lengua:0xf78676,diente:0xffe6c6,
  iris:0x2c1e27,ambar:0xaf5d37,borde:0x431e1d,ceja:0x542a24,
  rubor:0xff8364,piel:0xffbb87,peca:0xbf633d,brillo:0xfffbec
}))paleta[nombre]=new T.Color(v)
const P=paleta
function promedio(a,b,q){return a+(b-a)*q}
const instrumento=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})

export function crearExpresion(cabeza){
 const caras=[],geo=new T.BufferGeometry()
 let cantidad=0
 function tira(n,filas){
  const indice=cantidad,us=[],fs=[]
  for(let j=0;j<=n;j++){
   const a=PI*(j/n-.5)
   us.push(sin(a));fs.push(cos(a))
   if(j===n)continue
   for(let l=0;l<filas-1;l++){
    const i=indice+j*filas+l
    caras.push(i,i+filas,i+1,i+1,i+filas,i+filas+1)
   }
  }
  cantidad+=(n+1)*filas
  return {indice,n,filas,us,fs}
 }
 const boca=tira(24,9)
 const lados=[-1,1].map(s=>({s,ojo:tira(20,8),ceja:tira(14,2),reflejo:tira(10,2),luz:tira(8,2),
  mejilla:tira(16,7),pecas:[tira(8,2),tira(8,2),tira(8,2)]}))
 const coords=new Float32Array(3*cantidad),normales=new Float32Array(3*cantidad),color=new Float32Array(3*cantidad)
 geo.setIndex(caras)
 for(const [k,a] of [['position',coords],['normal',normales],['color',color]])
  geo.setAttribute(k,new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage))
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,0,.209),.24)
 const rasgos=new T.Mesh(geo,instrumento)
 rasgos.name='Expresión de Bruna';rasgos.receiveShadow=true
 cabeza.add(rasgos)
 const caraZ=(x,y)=>sqrt(max(.001,1-(x/.278)**2-(y/.268)**2))
 function punto(i,x,y,z,tinte,b=tinte,q=0){
  const j=i*3,h=caraZ(x,y)
  coords[j]=x;coords[j+1]=y;coords[j+2]=.258*h+z
  normales[j]=x/.278;normales[j+1]=y/.268;normales[j+2]=h
  color[j]=promedio(tinte.r,b.r,q);color[j+1]=promedio(tinte.g,b.g,q);color[j+2]=promedio(tinte.b,b.b,q)
 }
 function ovalo(obj,x,y,z,w,h,col){
  const {n,indice,us,fs}=obj
  for(let j=0;j<=n;j++){
   const a=indice+j*2,u=x+w*us[j],v=fs[j]*h
   punto(a,u,y-v,z,col);punto(a+1,u,y+v,z,col)
  }
 }
 // Rubor difuminado sobre las mejillas. Las pecas siguen la curvatura.
 for(const {s,mejilla:m,pecas} of lados){
  for(let j=0;j<=m.n;j++){
   const x=s*.153+.05*m.us[j],f=m.fs[j]
   for(let k=0;k<m.filas;k++){
    const v=k/3-1
    punto(m.indice+j*m.filas+k,x,-.075+.024*f*v+.004*s*m.us[j],.00052,P.piel,P.rubor,suave(f*(1-v*v)*1.13)*.94)
   }
  }
  for(let j=0;j<3;j++){
   const r=[.0041,.0046,.0036][j]
   ovalo(pecas[j],s*(.128+.018*j),-.054-(j===1?.008:.001*j),.00121,r,r,P.peca)
  }
 }
 function dibujarBoca(apertura,redonda,risa,curva,lado,sesgo){
  const {n,us,fs,indice,filas}=boca
  const ancho=.0465+.0129*risa-.023*redonda-.004*apertura
  const alto=.00575+.0214*apertura
  const dientes=suave((apertura-.46)/.36)*(1-redonda)
  const labio=suave(apertura/.52),centro=-.107+.003*risa-.002*apertura+.003*redonda
  for(let j=0;j<=n;j++){
   const u=us[j],f=fs[j],u2=u*u,ix=indice+j*filas
   const x=u*ancho+lado
   const arco=curva*(u2-.43)+sesgo*u
   const rev=centro+arco
   const bajo=rev-alto*f*(1+.12*apertura)
   const superior=rev+alto*f*(1-.23*apertura)
   const espesor=superior-bajo
   const lengua=suave((apertura-.235)/.51)*max(0,1-1.6*u2)
   const diente=dientes*suave((.88-Math.abs(u))/.34)
   const z=.00152+.0013*f
   punto(ix,x,bajo,z,P.labio)
   punto(ix+1,x,bajo+espesor*.101,z,P.labio,P.lengua,lengua*.74)
   punto(ix+2,x,bajo+espesor*(.143+.158*lengua),z,P.labio,P.lengua,lengua)
   punto(ix+3,x,bajo+espesor*(.186+.167*lengua),z,P.labio,P.interior,labio)
   punto(ix+4,x,rev,z,P.labio,P.interior,labio)
   punto(ix+5,x,superior-espesor*(.086+.197*diente),z,P.labio,P.interior,labio)
   punto(ix+6,x,superior-espesor*(.057+.175*diente),z,P.labio,P.diente,diente)
   punto(ix+7,x,superior-espesor*.038,z,P.labio,P.diente,diente)
   punto(ix+8,x,superior,z,P.labio)
  }
 }
 function ojos(l,abre,dx,dy,alegria,ceja,inclina,curiosa){
  const {s,ojo,ceja:b,reflejo,luz}=l
  const cx=s*.105+dx,cy=-.006+dy+.002*alegria
  const ancho=.0267+.0026*(1-abre),alto=.0049+.0392*abre
  const arco=(1-abre)*(.0067+.008*alegria)
  const pupila=suave((abre-.113)/.515)
  for(let j=0;j<=ojo.n;j++){
   const u=ojo.us[j],f=ojo.fs[j],base=ojo.indice+j*ojo.filas
   const x=cx+u*ancho
   const y=cy+arco*(.31-u*u)+.0023*s*u
   const inferior=y-alto*f,altura=2*alto*f
   const v=suave((f-.25)/.66)*pupila
   const relieve=.0016+.0047*f*abre
   punto(base,x,inferior,relieve,P.borde)
   punto(base+1,x,inferior+altura*.106,relieve,P.iris,P.ambar,.49*v)
   punto(base+2,x,inferior+altura*.19,relieve,P.iris,P.ambar,.81*v)
   punto(base+3,x,inferior+altura*.274,relieve,P.iris,P.ambar,.22*v)
   punto(base+4,x,inferior+altura*.341,relieve,P.iris)
   punto(base+5,x,inferior+altura*.56,relieve,P.iris)
   punto(base+6,x,inferior+altura*.877,relieve,P.iris)
   punto(base+7,x,inferior+altura,relieve,P.borde)
  }
  ovalo(reflejo,cx-.0065,cy+alto*.374,.0078,.0076*pupila,.008*pupila,P.brillo)
  ovalo(luz,cx+.008,cy-alto*.3,.0075,.0031*pupila,.0033*pupila,P.brillo)
  for(let j=0;j<=b.n;j++){
   const u=b.us[j],f=b.fs[j],a=b.indice+2*j
   const x=s*.104+u*.0398+.26*dx
   const y=.061+ceja+s*curiosa+.0064*(.44-u*u)+inclina*s*u
   const r=f*.0086*(1-.22*s*u)
   punto(a,x,y-r,.00175,P.ceja);punto(a+1,x,y+r,.00175,P.ceja)
  }
 }
 let rapidoX=0,rapidoY=0,apertura=0,redonda=0,risa=0,curva=.013,sesgo=0
 let parpadeo=0,siguiente=1.93,segundo=0,tiempo=0,conversacion=0
 let mirada=0,miraY=0,cambio=1.32,hablando=false,transicion=0
 function reset(){
  rapidoX=rapidoY=apertura=redonda=risa=sesgo=mirada=miraY=conversacion=segundo=tiempo=0
  hablando=false;transicion=0;parpadeo=1;siguiente=1.93;cambio=1.32;curva=.013
 }
 reset()
 function update(dt,estado){
  const {reloj,t,bote,saludo,salto,ducha,tiro,muelle,tobogan,choque,subida,bajada,correr,baile,vuelo,nado,paso,accion,trepa,equilibrio,quieta,foto,bebe,come,gira,orienta,cabeceo,pose,dialogo,mirando}=estado
  const interp=(v,u,k)=>promedio(v,u,1-exp(-k*dt))
  tiempo+=dt
  const guino=pose==='guino',retrato=!!pose,risita=pose==='risa'
  const habla=dialogo>=0
  if(habla!==hablando){transicion=.115;hablando=habla}
  transicion=max(0,transicion-dt)
  const cambioGesto=suave(transicion/.115)
  conversacion=interp(conversacion,+habla,17)
  const saluda=saludo*(1-conversacion)
  const sinc=(x,w)=>Math.exp(-((x/w)**2))
  const respuesta=habla?sinc(dialogo-.11,.058)+.78*sinc(dialogo-.246,.062)+.65*sinc(dialogo-.411,.065):0
  const entreCierra=habla?.55*sinc(dialogo-1.49,.088):0
  const gozo=limitar(.45*baile+.24*bote+.93*saluda+.88*muelle+.91*tobogan+.51*vuelo+.54*tiro+.39*ducha+
      .3*conversacion+(risita?1:guino?.81:pose==='sonrisa'?.56:0))
  const beber=accion==='water'||accion==='drink'?pulso(reloj,.56,.783,1.44,1.714)*bebe:0
  const helado=accion==='ice'?(pulso(reloj,.47,.692,.851,1.005)+pulso(reloj,1.246,1.44,1.61,1.81))*bebe:0
  const bocado=pulso(reloj,.84,1.099,1.272,1.412)*come
  const masticar=come*pulso(reloj,1.37,1.49,2.01,2.24)
  const esfuerzo=limitar(.8*trepa+.58*equilibrio+.5*paso+.55*correr+.4*foto+.36*nado)
  const sorpresa=limitar(.85*subida+.64*bajada+.34*vuelo)
  const circular=limitar(beber+.61*helado+.7*bocado+.72*sorpresa+.32*respuesta+.32*esfuerzo)
  let abrir=limitar(.57*saluda+.24*saluda*sin(reloj*9.15)+.43*salto+.36*ducha+.6*tiro+.47*baile+.22*bote+
     .78*muelle+.75*tobogan+.25*vuelo+.15*paso+.18*correr+.14*nado+.84*respuesta+.28*beber+.58*helado+.85*bocado+
     (risita?.925+.065*sin(t*9.4):guino?.22:0))
  if(pose==='calma')abrir=0
  apertura=interp(apertura,abrir,habla?41:22);redonda=interp(redonda,circular,22)
  risa=interp(risa,gozo*(1-cambioGesto),17+35*cambioGesto)
  curva=interp(curva,(.0121+.007*gozo-.008*esfuerzo-.004*conversacion)*(1-circular)*(pose==='calma'?.51:1),20)
  sesgo=interp(sesgo,(1-circular)*(.0014+.0019*mirada+.002*saluda+(guino?.004:0)),16)
  dibujarBoca(apertura,redonda,risa,curva,.0038*masticar*sin(reloj*18),sesgo)
  // Los ojos anticipan el giro de la cabeza. No se pierde el contacto visual
  // al escuchar a un vecino, beber o posar para la cámara.
  if(tiempo>=cambio){
   cambio=tiempo+1.23+.72*(1+cos(t*6.37))
   mirada=.84*sin(t*4.79);miraY=.69*sin(t*3.1)
  }
  const deriva=quieta*(1-conversacion)*(retrato||mirando?0:1)
  rapidoX=interp(rapidoX,.012*max(-1,min(1,.84*orienta+.148*gira+.75*mirada*deriva)),51)
  rapidoY=interp(rapidoY,max(-.009,min(.009,.005*miraY*deriva-.014*cabeceo+.003*trepa-.0073*come-.004*bebe-.002*equilibrio)),34)
  if(tiempo>=siguiente){
   parpadeo=0
   if(!segundo&&sin(t*3.18)>.66){segundo=1;siguiente=tiempo+.256}
   else{segundo=0;siguiente=tiempo+3.46+1.13*sin(t*2.7)}
  }
  const blink=retrato?0:pulso(parpadeo,0,.059,.081,.178)
  parpadeo+=dt
  const cerrar=max(blink,.81*choque,.86*ducha,.135*gozo+.063*esfuerzo+.045*sin(t*1.38)*quieta,entreCierra)
  for(const l of lados){
   const gui=guino&&l.s===1?suave(estado.fotoTiempo/.196):foto&&l.s===1?foto:0
   const foco=max(cerrar,gui,risita?.99*suave(estado.fotoTiempo/.206):0)
   const abre=max(0,min(1.047,1-foco+.043*sorpresa))
   const eleva=.010*sorpresa+.004*gozo-.005*esfuerzo+.004*respuesta+.0044*conversacion+.0025*sin(t*2.08)*quieta-.0042*gui
   ojos(l,abre,rapidoX,rapidoY,gozo,eleva,-.0024+.005*esfuerzo-.004*sorpresa+.0024*gozo,
       .005*orienta-.004*conversacion*sin(reloj*3.12)-.005*gui)
  }
  for(const a of Object.values(geo.attributes))a.needsUpdate=true
 }
 return {update,reset}
}
