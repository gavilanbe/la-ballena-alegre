// El césped regado de la piscina: corto, tupido y verde al lado de tanta hierba seca. Igual que el prado, una alfombra
// que sigue a la cámara y en la que cada mata cae siempre en su casilla; se aplasta al pisarla y se levanta sola.
// El mapa se pinta con el contorno del vuelo (recinto.js) y con huecos donde hay toallas, peanas y troncos.
import * as T from 'three'
import {mata,alfombra} from './prado.js'
import {vientoGLSL} from './brisa.js'
import {bordeAgua,soleraAgua,jardinerasAgua,hojaAgua,setoAgua,duchasAgua,brezos,quitasoles} from './recinto.js'
const {sin,cos,hypot,PI}=Math,TAU=2*PI,X0=216,Z0=403,ANCHO=134,ALTO=44,F=8
function mapa(toallas){
 const cv=document.createElement('canvas');cv.width=ANCHO*F;cv.height=ALTO*F
 const c=cv.getContext('2d',{willReadFrequently:true}),poli=(P,s)=>{c.beginPath();for(const [x,z] of P)c.lineTo(x,z);c.closePath();c.fillStyle=s;c.fill()}
 c.fillStyle='#000';c.fillRect(0,0,cv.width,cv.height);c.scale(F,F);c.translate(-X0,-Z0)
 // La mata abre más que su pie: se deja un palmo sin sembrar en los bordes para que no crezca sobre la losa.
 poli(bordeAgua,'#f00');poli(soleraAgua,'#000');for(const j of jardinerasAgua)poli(hojaAgua(j,.82),'#ff0')
 c.strokeStyle='#000';c.lineWidth=.22;c.lineJoin='round';c.beginPath();for(const [x,z] of soleraAgua)c.lineTo(x,z);c.closePath();c.stroke()
 c.beginPath();for(const [x,z] of bordeAgua)c.lineTo(x,z);c.stroke()
 c.lineWidth=1.8;c.beginPath();for(const [x,z] of setoAgua)c.lineTo(x,z);c.stroke()
 const caja=(x,z,a,w,d)=>{c.save();c.translate(x,z);c.rotate(a);c.fillStyle='#000';c.fillRect(-w/2,-d/2,w,d);c.restore()}
 for(const [x,z,a] of toallas)caja(x,z,a,1.04,1.84)
 for(const [x,z,a] of duchasAgua)caja(x,z,a,.98,1.52)
 c.fillStyle='#000';for(const [x,z] of [...brezos,...quitasoles]){c.beginPath();c.arc(x,z,.22,0,TAU);c.fill()}
 const D=c.getImageData(0,0,cv.width,cv.height).data,px=new Uint8Array(cv.width*cv.height*2);for(let i=0;i<px.length/2;i++){px[2*i]=D[4*i];px[2*i+1]=D[4*i+1]}
 const t=new T.DataTexture(px,cv.width,cv.height,T.RGFormat);t.magFilter=t.minFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return {t,px,w:cv.width,h:cv.height}
}
// Una margarita de las de césped: rabillo, ocho pétalos y el botón. En `w`, 2 el pétalo y 3 el botón.
function margarita(){
 const pos=[],ix=[],p=(x,y,z,t)=>pos.push(x,y,z,t)/4-1
 ix.push(p(-.0016,0,0,.3),p(.0016,0,0,.3),p(0,1,0,.6))
 const o=p(0,.985,0,2);for(let i=0;i<9;i++){const a=i*TAU/9,b=a+TAU/9*.80,m=(a+b)/2,R=.0185;ix.push(o,p(cos(a)*R*.62,1.03,sin(a)*R*.62,2),p(cos(m)*R,1.0,sin(m)*R,2),o,p(cos(m)*R,1.0,sin(m)*R,2),p(cos(b)*R*.62,1.03,sin(b)*R*.62,2))}
 const k=p(0,1.10,0,3),V=Array.from({length:6},(_,i)=>p(cos(i*TAU/6)*.0066,1.035,sin(i*TAU/6)*.0066,3));for(let i=0;i<6;i++)ix.push(k,V[(i+1)%6],V[i])
 const g=new T.InstancedBufferGeometry();g.setAttribute('brizna',new T.Float32BufferAttribute(pos,4));g.setAttribute('position',new T.Float32BufferAttribute(pos.filter((_,i)=>i%4<3),3));g.setIndex(ix);return g
}
const cabeza=`attribute vec4 brizna,mata,trazo;uniform sampler2D cesped,rastro,grano,bajo;uniform vec4 foco,marco,huella;uniform float viento,flor;varying vec3 vHoja;
float gr(vec2 p){vec2 b=floor(p),u=fract(p);u=u*u*(3.-2.*u);return textureLod(grano,(b+u+.5)*(1./1024.),0.).r-.5;}
`
const cuerpo=`
 vec2 sitio=mata.xy*foco.z;sitio+=floor((foco.xy-sitio)/foco.z+.5)*foco.z;
 vec2 uvp=(sitio-marco.xy)*marco.zw;
 vec2 hay=uvp.x<0.||uvp.y<0.||uvp.x>1.||uvp.y>1.?vec2(0.):textureLod(cesped,uvp,0.).rg;
 float entra=1.-smoothstep(.30,.49,length(sitio-foco.xy)/foco.z);
 // Las margaritas salen a corros.
 float cabe=flor>.5?hay.r*smoothstep(.10,.30,gr(sitio*.16+90.)+.35*gr(sitio*.6)):hay.r;
 if(cabe<mata.z*.82+.12||entra<.02){gl_Position=vec4(2.,2.,2.,1.);return;}
 float grumo=gr(sitio*.55)+.6*gr(sitio*2.1+7.),alto=(flor>.5?.066+.034*mata.w:.043+.024*mata.w+.036*grumo)*entra;
 vec2 punta=vec2(brizna.x*trazo.x-brizna.z*trazo.y,brizna.x*trazo.y+brizna.z*trazo.x);
 float g=brisa(viento,sitio,.12);
 vec2 dobla=.55*trazo.zw-.27+vec2(.16,-.30)*g+.05*vec2(sin(viento*4.1+sitio.x*5.),cos(viento*3.6+sitio.y*4.));
 vec3 h=vec3(0.);
 if(max(abs(sitio.x-huella.x),abs(sitio.y-huella.y))<huella.w){h=textureLod(rastro,sitio*huella.z,0.).rgb;h.xy=h.xy*2.-1.;h.z*=step(.02,h.z);}
 dobla=mix(dobla,(h.xy+.5*trazo.xy)*1.3,min(1.,h.z*1.2));
 float y=brizna.y;
 transformed=vec3(sitio.x+punta.x+dobla.x*y*y*alto,mix(.107,.163,hay.g)+y*alto*(1.-.72*h.z)+.012*h.z*smoothstep(0.,.3,y),sitio.y+punta.y+dobla.y*y*y*alto);
 // Verde de regadío: rodales más azules o más limón, y alguna brizna tostada por la segadora.
 float limon=smoothstep(-.10,.34,gr(sitio*.23+11.)+.30*(trazo.z-.5)),tuesta=smoothstep(.90,.97,brizna.w)*step(.55,mata.w);
 vec3 hoja=mix(vec3(.150,.300,.052),vec3(.290,.415,.085),limon);hoja=mix(hoja,vec3(.47,.40,.19),.8*tuesta)*(.82+.34*brizna.w);
 vHoja=mix(hoja*vec3(.52,.58,.50),hoja*1.24+vec3(.020,.030,.004),smoothstep(.0,.85,y))*(1.+.10*g*y);
 vHoja=mix(vHoja,hoja*1.22+vec3(.02,.03,.01),.5*h.z);
 if(brizna.w>1.5)vHoja=brizna.w>2.5?vec3(.93,.62,.08):vec3(.90,.89,.85);
 vHoja*=.40+.60*textureLod(bajo,sitio/640.,0.).r;
 vNormal=normalize(normalMatrix*vec3(dobla.x*.35+punta.x*2.,1.,dobla.y*.35+punta.y*2.));
`
export function crearCesped(scene,toallas){
 const P=scene.userData.prado;if(!P)return null
 const {comun,sol,ligera}=P,m=mapa(toallas),marco={value:new T.Vector4(X0,Z0,1/ANCHO,1/ALTO)}
 const en=(x,z)=>{const i=((x-X0)*F)|0,j=((z-Z0)*F)|0;return x<X0||z<Z0||i>=m.w||j>=m.h?0:m.px[2*(j*m.w+i)]/255}
 const capas=[
  {nombre:'brizna',n:ligera?5000:14600,lado:ligera?13:17,g:mata(15,1301,{radio:.155,ancho:.0105,cae:.05,cortes:[0,1]})},
  {nombre:'margaritas',n:ligera?500:1300,lado:ligera?13:17,flor:1,g:margarita()}
 ].map((c,i)=>{
  alfombra(c.g,c.n,1409+i*53)
  const foco={value:new T.Vector4(0,0,c.lado,0)},mat=new T.MeshLambertMaterial({side:T.DoubleSide})
  mat.onBeforeCompile=s=>{
   sol(s);Object.assign(s.uniforms,{rastro:comun.rastro,huella:comun.huella,grano:comun.grano,bajo:comun.bajo,viento:comun.viento,cesped:{value:m.t},marco,foco,flor:{value:c.flor||0}})
   s.vertexShader=vientoGLSL+cabeza+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>','vec3 transformed;'+cuerpo)
   s.fragmentShader='varying vec3 vHoja;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vHoja;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  }
  mat.customProgramCacheKey=()=>'cesped'
  const o=new T.Mesh(c.g,mat);o.name='Césped de la piscina · '+c.nombre;o.frustumCulled=false;o.receiveShadow=true;o.matrixAutoUpdate=false;o.renderOrder=3;o.userData.alfombra=true
  const d=new T.Vector3()
  o.onBeforeRender=(r,s,cam)=>{
   const e=cam.matrixWorld.elements,x=e[12],z=e[14],R=c.lado*.8
   if(e[13]>24||x<X0-R||x>X0+ANCHO+R||z<Z0-R||z>Z0+ALTO+R){c.g.instanceCount=0;return}
   c.g.instanceCount=c.g.userData.todas;cam.getWorldDirection(d);const k=hypot(d.x,d.z)||1;foco.value.x=x+d.x/k*c.lado*.33;foco.value.y=z+d.z/k*c.lado*.33
  }
  scene.add(o);return o
 })
 P.zonas.push({X0,Z0,X1:X0+ANCHO,Z1:Z0+ALTO,en})
 return {capas,en}
}
