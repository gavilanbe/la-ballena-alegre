import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {pintarPicto,conGesto} from './pictos.js'

// El cartel de flechas del camping, en chapa. Bandejas amarillas, placas blancas
// atornilladas y marco de tubo doblado. Es el menú de la portada y el del juego:
// mallas del propio mundo, iluminadas por su sol y con la sombra de los pinos.
export const tintas={amarillo:'#fbd21a',chapa:'#fdfcf5',negro:'#14171b',azul:'#1a4fa3',marino:'#16357a',rojo:'#df3327',tubo:'#26342f'}
const {PI,sin,cos,exp,abs,max,min}=Math

// Sombra de pinaza: manchas suaves que se repiten sin costura.
let pinaza
function sombraPinaza(){
 if(pinaza)return pinaza
 const n=192,cv=document.createElement('canvas'),g=cv.getContext('2d');cv.width=cv.height=n
 let s=1960;const azar=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 g.fillStyle='#fff';g.fillRect(0,0,n,n)
 const mancha=(x,y,r,a)=>{
  for(const dx of [-n,0,n])for(const dy of [-n,0,n]){
   if(x+dx+r<0||x+dx-r>n||y+dy+r<0||y+dy-r>n)continue
   const d=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r)
   d.addColorStop(0,`rgba(0,0,0,${a})`);d.addColorStop(.55,`rgba(0,0,0,${a*.62})`);d.addColorStop(1,'rgba(0,0,0,0)')
   g.fillStyle=d;g.fillRect(x+dx-r,y+dy-r,2*r,2*r)
  }
 }
 // Ramas en diagonal, con racimos a los lados
 for(let i=0;i<9;i++){
  let x=azar()*n,y=azar()*n,a=.5+azar()*.9
  for(let j=0;j<11;j++){
   x+=cos(a)*9;y+=sin(a)*9;a+=(azar()-.5)*.5
   mancha(x,y,4+azar()*3,.2)
   for(let k=0;k<3;k++)mancha(x+(azar()-.5)*30,y+(azar()-.5)*26,5+azar()*9,.09+azar()*.13)
  }
 }
 pinaza=new T.CanvasTexture(cv);pinaza.wrapS=pinaza.wrapT=T.RepeatWrapping
 return pinaza
}
export const luzPino={uPino:{value:null},uHoraPino:{value:0},uTarde:{value:0},uPinoFuerza:{value:1},uPinoEscala:{value:1}}
// `propia`: parte del color que no depende del sol. El esmalte debe leerse blanco.
export function bajoElPino(material,propia=.5){
 luzPino.uPino.value??=sombraPinaza()
 const parte={value:propia}
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,luzPino,{uPropia:parte})
  s.vertexShader='varying vec3 vPino;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\n vPino=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\n vPino=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif')
  s.fragmentShader='varying vec3 vPino;uniform sampler2D uPino;uniform float uHoraPino,uTarde,uPinoFuerza,uPropia,uPinoEscala;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,diffuseColor.rgb*mix(vec3(1.),vec3(1.,.87,.74),uTarde),uPropia);
   vec2 qPino=vec2(vPino.x*.46+vPino.z*.31,vPino.y*.46+vPino.x*.12)*uPinoEscala;
   qPino+=vec2(sin(uHoraPino*.83+qPino.y*5.),cos(uHoraPino*.61+qPino.x*4.))*.0085;
   float solPino=smoothstep(.22,.9,texture2D(uPino,qPino).r*.72+texture2D(uPino,qPino*1.7+.31).r*.28);
   solPino=mix(1.,solPino,uPinoFuerza);
   outgoingLight*=mix(mix(vec3(.66,.73,.86),vec3(.68,.6,.76),uTarde),mix(vec3(1.05,1.04,1.),vec3(1.06,.99,.92),uTarde),solPino);
   #include <opaque_fragment>`)
 }
 material.customProgramCacheKey=()=>'pinaza'
 return material
}
const redondo=(w,h,r)=>{
 const s=new T.Shape(),x=-w/2,y=-h/2
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2)
 s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5)
 return s
}
export const estandar=(color,mas={},propia)=>bajoElPino(new T.MeshStandardMaterial({color,roughness:.42,metalness:0,...mas}),propia)
let comunes
const materiales=()=>comunes||={
 bandeja:estandar(tintas.amarillo,{roughness:.36},.62),banda:estandar(tintas.marino,{roughness:.36},.7),
 tubo:estandar(tintas.tubo,{roughness:.3},.2),perno:estandar('#d9dbd2',{roughness:.28,metalness:.2},.4)
}
// Tubo doblado con dos patas. Las esquinas son arcos, como un arco de portería.
function arco(w,alto,pie,radio){
 const p=[],r=radio
 p.push(new T.Vector3(-w/2,-pie,0),new T.Vector3(-w/2,alto-r,0))
 for(let i=1;i<9;i++){const a=PI-i*PI/16;p.push(new T.Vector3(-w/2+r+r*cos(a),alto-r+r*sin(a),0))}
 p.push(new T.Vector3(-w/2+r,alto,0),new T.Vector3(w/2-r,alto,0))
 for(let i=1;i<9;i++){const a=PI/2-i*PI/16;p.push(new T.Vector3(w/2-r+r*cos(a),alto-r+r*sin(a),0))}
 p.push(new T.Vector3(w/2,alto-r,0),new T.Vector3(w/2,-pie,0))
 const c=new T.CurvePath();for(let i=1;i<p.length;i++)c.add(new T.LineCurve3(p[i-1],p[i]))
 return c
}
const pxUnidad=300
// Rótulo impreso de una placa
function imprimir(celda,activo,t=null){
 const {cv,w,h,def}=celda,g=cv.getContext('2d'),W=cv.width,H=cv.height
 const chapa=activo?tintas.azul:def.fondo||tintas.chapa,tinta=activo?tintas.chapa:def.tinta||tintas.negro
 g.fillStyle=chapa;g.fillRect(0,0,W,H)
 g.textBaseline='alphabetic';g.fillStyle=tinta
 const op={tinta,chapa,t}
 const letra=(px,peso=800)=>`${peso} ${px}px Rotulo, "Gill Sans", sans-serif`
 const ajustar=(txt,px,ancho,peso)=>{g.font=letra(px,peso);const m=g.measureText(txt).width;if(m>ancho){px*=ancho/m;g.font=letra(px,peso)}return px}
 if(def.tipo==='flecha'){
  const lado=H*(def.texto?.length?.56:.74)
  pintarPicto(g,def.picto||'flecha',W/2-lado/2,def.texto?H*.1:H/2-lado/2,lado,op)
  if(def.texto){g.textAlign='center';const px=ajustar(def.texto,H*.165,W*.9);g.fillText(def.texto,W/2,H*.9-(H*.165-px)*.35)}
 }else if(def.tipo==='ancha'){
  const lado=H*(def.lado||.78),margen=H*.07
  pintarPicto(g,def.picto,margen,H/2-lado/2,lado,op)
  const x=margen*1.7+lado*(def.pega||1),ancho=W-x-margen*2
  g.textAlign='left'
  const lineas=Array.isArray(def.texto)?def.texto:[def.texto]
  let px=H*(def.cuerpo||(lineas.length>1?.33:.4))
  for(const l of lineas)px=min(px,ajustar(l,px,ancho,900))
  const alto=px*.94,y0=H/2+px*.33-(lineas.length-1)*alto/2-(def.dato?px*.3:0)
  g.font=letra(px,900);lineas.forEach((l,i)=>g.fillText(l,x,y0+i*alto))
  if(def.dato){g.fillStyle=activo?tintas.chapa:tintas.marino;ajustar(def.dato,H*.235,ancho,800);g.fillText(def.dato,x+px*.03,y0+px*.86)}
 }else{
  const lado=min(H*(def.lado||.6),W*.8)
  pintarPicto(g,def.picto,W/2-lado/2,H*.075+(H*(def.lado||.6)-lado)/2,lado,op)
  g.textAlign='center'
  const cuerpo=H*(def.cuerpo||.18),px=ajustar(def.texto,cuerpo,W*.92)
  g.fillText(def.texto,W/2,H*.905-(cuerpo-px)*.35)
  if(def.dato){
   // Contador en azul marino, en la esquina de la placa
   g.font=letra(H*.145,900)
   const a=max(H*.24,g.measureText(def.dato).width+H*.12),b=H*.2,x=W-a-H*.045,y=H*.045
   g.fillStyle=activo?tintas.amarillo:tintas.marino;g.beginPath();g.roundRect?.(x,y,a,b,b/2);g.fill()
   g.fillStyle=activo?tintas.marino:tintas.chapa;g.fillText(def.dato,x+a/2,y+b*.74)
  }
 }
 celda.textura.needsUpdate=true
}
// Flechas del teclado: de las placas que quedan enfrente en esa dirección, la más cercana
export function placaVecina(botones,actual,tecla){
 const vertical=tecla==='ArrowUp'||tecla==='ArrowDown',signo=tecla==='ArrowDown'||tecla==='ArrowRight'?1:-1
 const tramo=(r,v)=>v?[r.top,r.bottom]:[r.left,r.right],medio=([a,b])=>(a+b)/2
 const yo=actual.getBoundingClientRect(),ancho=tramo(yo,!vertical)
 let mejor=actual,d=1e9
 for(const b of botones){
  const r=b.getBoundingClientRect(),otro=tramo(r,!vertical),lejos=(medio(tramo(r,vertical))-medio(tramo(yo,vertical)))*signo
  if(b===actual||lejos<9||Math.min(otro[1],ancho[1])-Math.max(otro[0],ancho[0])<6)continue
  const c=Math.round(lejos/20)*20+Math.abs(medio(otro)-medio(ancho))*.15
  if(c<d){d=c;mejor=b}
 }
 return mejor
}
// filas: [[{id,tipo,picto,texto,dato,ancho}]]  ·  u: lado de una placa en metros
export function crearCartel({filas,columnas=5,u=.3,pie=1.4,cabecera=null,anisotropia=8,altos=[]}){
 const raiz=new T.Group(),cuerpo=new T.Group(),mat=materiales();raiz.add(cuerpo)
 raiz.name='Cartel de flechas'
 const h=u*.065,borde=u*.085,junta=u*.045,celdas=new Map(),orden=[]
 const interior=columnas*u+(columnas-1)*h,ancho=interior+2*borde
 const altoFila=filas.map((_,i)=>u*(altos[i]||1)+2*borde)
 const altoCab=cabecera?u*(cabecera.alto||.46):0
 const alto=altoFila.reduce((a,b)=>a+b,0)+junta*(filas.length-1)+(altoCab?altoCab+junta:0)
 const g3=u*.05
 const plancha=(w,a,color,y,radio=u*.12)=>{
  const g=new T.ExtrudeGeometry(redondo(w-.012*u,a-.012*u,radio),{depth:g3,bevelEnabled:true,bevelSize:.012*u,bevelThickness:.012*u,bevelSegments:2,curveSegments:8})
  const m=new T.Mesh(g,color);m.position.set(0,y,-g3);m.castShadow=m.receiveShadow=true;cuerpo.add(m);return m
 }
 const perno=new T.CylinderGeometry(u*.021,u*.024,u*.018,12).rotateX(PI/2)
 const pernos=[]
 let y=alto/2,cab=null
 if(altoCab){
  y-=altoCab/2;plancha(ancho,altoCab,mat.banda,y,u*.08)
  const cv=document.createElement('canvas');cv.width=Math.round(pxUnidad*(ancho-borde)/u);cv.height=Math.round(pxUnidad*(altoCab-borde*.7)/u)
  const textura=new T.CanvasTexture(cv);textura.colorSpace=T.SRGBColorSpace;textura.anisotropy=anisotropia
  const cara=new T.Mesh(new T.PlaneGeometry(ancho-borde,altoCab-borde*.7),estandar('#fff',{map:textura,roughness:.36},.86))
  cara.position.set(0,y,.0126*u);cuerpo.add(cara);cab={cv,textura,texto:cabecera.texto,dato:cabecera.dato}
  y-=altoCab/2+junta
 }
 function pintarCabecera(){
  if(!cab)return
  const g=cab.cv.getContext('2d'),W=cab.cv.width,H=cab.cv.height
  g.fillStyle=tintas.marino;g.fillRect(0,0,W,H)
  let px=H*.66;g.font=`900 ${px}px Rotulo, sans-serif`;g.textBaseline='alphabetic'
  // El punto rojo del plano de recepción: usted se encuentra aquí
  const r=H*.17,texto=cab.texto||'';let w=g.measureText(texto).width
  const libre=W*.94-r*3.4;if(w>libre){px*=libre/w;g.font=`900 ${px}px Rotulo, sans-serif`;w=libre}
  const x=W/2-(w+r*3.4)/2
  g.fillStyle=tintas.rojo;g.beginPath();g.arc(x+r,H*.5,r,0,PI*2);g.fill()
  g.fillStyle=tintas.amarillo;g.textAlign='left';g.fillText(texto,x+r*3.4,H*.5+px*.33)
  cab.textura.needsUpdate=true
 }
 filas.forEach((fila,i)=>{
  const a=altoFila[i],hp=a-2*borde;y-=a/2
  plancha(ancho,a,mat.bandeja,y)
  for(const s of [-1,1])for(const k of [-1,1])pernos.push([s*(ancho/2-borde*.42),y+k*(a/2-borde*.42),.013*u])
  let x=-interior/2
  const usado=fila.reduce((s,c)=>s+(c.ancho||1),0),huecos=fila.length-1,unidad=(interior-huecos*h)/usado
  for(const def of fila){
   const w=unidad*(def.ancho||1),grupo=new T.Group(),mov=new T.Group()
   grupo.position.set(x+w/2,y,.012*u);x+=w+h;grupo.add(mov);cuerpo.add(grupo)
   const placa=new T.Mesh(new RoundedBoxGeometry(w,hp,u*.05,3,u*.016),estandar(tintas.chapa,{roughness:.3},.62))
   placa.position.z=u*.025;placa.castShadow=placa.receiveShadow=true
   const cv=document.createElement('canvas'),px=pxUnidad/u;cv.width=Math.round((w-u*.034)*px);cv.height=Math.round((hp-u*.034)*px)
   const textura=new T.CanvasTexture(cv);textura.colorSpace=T.SRGBColorSpace;textura.anisotropy=anisotropia
   const cara=new T.Mesh(new T.PlaneGeometry(w-u*.034,hp-u*.034),estandar('#fff',{map:textura,roughness:.3},.86))
   cara.position.z=u*.0504;cara.receiveShadow=true
   mov.add(placa,cara)
   const celda={id:def.id,def,w,h:hp,grupo,mov,placa,cara,cv,textura,z:0,vz:0,rx:0,ry:0,obj:0,giro:0,vgiro:0,nace:0,activo:false,pulso:0,muda:0}
   celdas.set(def.id,celda);orden.push(celda);imprimir(celda,false)
  }
  y-=a/2+junta
 })
 const cabezas=new T.InstancedMesh(perno,mat.perno,pernos.length),m4=new T.Matrix4()
 pernos.forEach((q,i)=>cabezas.setMatrixAt(i,m4.makeTranslation(...q)));cuerpo.add(cabezas)
 const rt=u*.05,arcoTubo=arco(ancho+rt*2.7,alto/2+rt*1.9,alto/2+pie,u*.24)
 const tubo=new T.Mesh(new T.TubeGeometry(arcoTubo,96,rt,10,false),mat.tubo)
 tubo.position.z=-g3*.6;tubo.castShadow=true;cuerpo.add(tubo)
 pintarCabecera()
 document.fonts?.ready.then(()=>{for(const c of orden)imprimir(c,c.activo);pintarCabecera()})
 let elegido=null,grupoFoco=[],puntero={x:0,y:0},reloj=0
 const v=new T.Vector3()
 return {
  raiz,cuerpo,ancho,alto,celdas,orden,
  marco:{ancho:ancho+rt*4.7,alto:alto+rt*4},
  poner(id,cambios){
   const c=celdas.get(id);if(!c)return
   if(Object.entries(cambios).every(([k,x])=>String(c.def[k])===String(x)))return
   Object.assign(c.def,cambios);imprimir(c,c.activo)
  },
  titular(texto){if(cab&&cab.texto!==texto){cab.texto=texto;pintarCabecera()}},
  get foco(){return elegido},
  // Una flecha y su placa se encienden juntas: comparten botón
  enfocar(id){
   if(id===elegido||id&&!celdas.has(id))return false
   for(const c of grupoFoco){c.activo=false;c.obj=0;c.placa.material.color.set(c.def.fondo||tintas.chapa);imprimir(c,false)}
   elegido=id||null;grupoFoco=id?orden.filter(c=>c.id===id||c.def.par===id):[]
   for(const c of grupoFoco){c.activo=true;c.obj=1;c.muda=reloj;c.vgiro+=3.2;c.placa.material.color.set(tintas.azul);imprimir(c,true)}
   return true
  },
  pulsar(id){for(const c of orden)if(c.id===id||c.def.par===id){c.pulso=1;c.vz-=2.4}},
  apuntar(x,y){puntero.x=x;puntero.y=y},
  // Las placas van cayendo en su sitio, una detrás de otra
  nacer(desfase=0,paso=.034){orden.forEach((c,i)=>{c.nace=-desfase-paso*i;c.mov.visible=false})},
  asentar(){for(const c of orden){c.nace=9;c.mov.visible=true;c.mov.rotation.set(0,0,0);c.mov.position.z=0;c.z=c.vz=c.giro=c.vgiro=0}},
  repintar(){for(const c of orden)imprimir(c,c.activo);pintarCabecera()},
  actualizar(dt,quieto=false,alCaer){
   reloj+=dt;luzPino.uHoraPino.value+=quieto?0:dt
   for(const c of orden){
    if(c.nace<1){
     const antes=c.nace;c.nace+=dt*3.4
     if(c.nace>0&&!c.mov.visible){c.mov.visible=true;c.vgiro=0;c.giro=-1.5;c.z=u*.6}
     if(antes<.26&&c.nace>=.26)alCaer?.(c)
    }
    if(!c.mov.visible)continue
    // Muelles amortiguados: salto hacia delante y vuelco de la chapa
    const meta=c.obj*u*.085
    c.vz+=((meta-c.z)*210-c.vz*17)*dt;c.z+=c.vz*dt
    if(c.z<-u*.018){c.z=-u*.018;c.vz=abs(c.vz)*.3}
    c.vgiro+=(-c.giro*170-c.vgiro*13)*dt;c.giro+=c.vgiro*dt
    c.pulso=max(0,c.pulso-dt*5)
    const k=1-exp(-dt*11)
    c.rx+=((c.obj?-puntero.y*.13:0)-c.rx)*k;c.ry+=((c.obj?puntero.x*.16:0)-c.ry)*k
    c.mov.position.z=c.z;c.mov.rotation.set(c.giro+c.rx,c.ry,0)
    if(c.activo&&!quieto&&conGesto(c.def.picto||'flecha'))imprimir(c,true,reloj-c.muda)
   }
  },
  // Rectángulo en pantalla de una placa (y su pareja), para su botón accesible
  caja(id,camara,W,H){
   let a=1e9,b=1e9,d=-1e9,e=-1e9
   for(const c of orden){
    if(c.id!==id&&c.def.par!==id)continue
    c.grupo.updateWorldMatrix(true,false)
    for(const s of [-1,1])for(const k of [-1,1]){
     v.set(s*c.w/2,k*c.h/2,u*.05).applyMatrix4(c.grupo.matrixWorld).project(camara)
     const x=(v.x+1)*W/2,y=(1-v.y)*H/2;a=min(a,x);b=min(b,y);d=max(d,x);e=max(e,y)
    }
   }
   return [a,b,d-a,e-b]
  },
  destruir(){raiz.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose()})}
 }
}
