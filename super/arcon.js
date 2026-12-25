// El arcón: la tapa de cristal que se empuja hacia atrás, el frío que rebosa y la escarcha donde se dibuja con el dedo
// hasta que se vuelve a empañar. Si te vas y la dejas abierta, alguien la cierra (y lo dice).
import * as T from 'three'
import {frio} from '../tacto.js'
import {color,junta} from './sitio.js'
import {Muelle,V,PI,sin,cos,min,max,abs,exp,hypot,sat,suave,mez,lim,hacia,entre,elige} from './comun.js'
const CLAVADA={ya:true},ANCHO=1.66,HONDO=.50,Z0=2.5175,Y0=.951,PASO=.462
const VERT='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const FRAG=`varying vec2 vU;uniform sampler2D uPasada;uniform float uNivel;
float az(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float nube(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 p=vU*vec2(3.32,1.);float d=min(min(vU.x,1.-vU.x)*3.32,min(vU.y,1.-vU.y)),borde=1.-smoothstep(.0,.26,d);
 float n=.52*nube(p*7.)+.30*nube(p*19.+3.)+.18*nube(p*53.),q=nube(p*13.+n*2.6),aguja=pow(1.-abs(q*2.-1.),10.);
 float e=texture2D(uPasada,vU).r,m=smoothstep(.05,.8,e),f=clamp(uNivel*(.56+.38*n+.48*borde*borde+.42*aguja*(.35+borde)),0.,.93)*(1.-.97*m);
 // El surco: un borde en luz y otro en sombra, y dentro el cristal mojado, más oscuro que la escarcha.
 vec2 g=vec2(.0030,.020);float surco=texture2D(uPasada,vU+g).r-texture2D(uPasada,vU-g).r,agua=.34*m*uNivel;
 float canto=smoothstep(.10,.42,e)*(1.-smoothstep(.42,.85,e)),luz=(smoothstep(.030,.0,abs(vU.y-.66+.05*vU.x))*.34+smoothstep(.014,.0,abs(vU.y-.58+.05*vU.x))*.2)*(.5+.5*sin(vU.x*9.));
 vec3 c=mix(vec3(.76,.87,.94),vec3(1.),clamp(n*1.1+aguja*.5+canto,0.,1.))+vec3(.16,.13,.10)*surco*(1.-m*.6);
 float a=clamp(f+canto*.20,0.,1.),t=a+agua*(1.-a);c=(c*a+vec3(.10,.27,.40)*agua*(1.-a))/max(t,.001);
 gl_FragColor=vec4(mix(c,vec3(1.),luz),t*(1.-luz)+luz+.03);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
// Una ballena de un solo trazo, para quien no lleva ratón: se mantiene Espacio y el dedo la va dibujando.
const BALLENA=[[.30,.60],[.31,.44],[.37,.34],[.45,.32],[.53,.36],[.60,.46],[.66,.50],[.71,.44],[.71,.30],[.68,.20],[.73,.27],[.79,.20],[.76,.33],[.75,.48],[.70,.62],[.60,.72],[.46,.75],[.36,.71],[.30,.60]]
const CHORRITO=[[.42,.30],[.42,.17],[.38,.10],[.35,.13]],CHORRITO2=[[.42,.17],[.46,.10],[.49,.13]]
export function crearArcon(S){
 const {tienda}=S,H={},v1=V(),v2=V(),marco=S.sitio.mate
 for(const [k,x] of [['bebida',-2.72],['helado',1.3]]){
  const c=document.createElement('canvas');c.width=512;c.height=154;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,512,154);const tex=new T.CanvasTexture(c)
  const u={uPasada:{value:tex},uNivel:{value:1}},grupo=new T.Group();grupo.name='Tapa del arcón · '+k
  const cristal=new T.Mesh(new T.PlaneGeometry(ANCHO-.03,HONDO-.02).rotateX(-PI/2),new T.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false}));cristal.renderOrder=6;cristal.name='Cristal con escarcha'
  const P=[];for(const s of [-1,1]){P.push(color(new T.BoxGeometry(ANCHO,.020,.022).translate(0,0,s*(HONDO/2-.010)),'#cfd6d8',1));P.push(color(new T.BoxGeometry(.022,.020,HONDO).translate(s*(ANCHO/2-.011),0,0),'#cfd6d8',1))}
  P.push(color(new T.BoxGeometry(.42,.030,.030).translate(0,.018,HONDO/2-.022),'#23292d',.7),color(new T.BoxGeometry(.38,.012,.036).translate(0,.038,HONDO/2-.022),'#3a4347',.9))
  const hierro=new T.Mesh(junta(P),marco);hierro.name='Marco de la tapa';grupo.add(cristal,hierro);grupo.position.set(x,Y0,Z0);tienda.add(grupo)
  const f=frio({n:26,radio:.62,alto:.62,talla:.21,denso:.42});f.malla.position.set(x,.965,2.83);f.malla.scale.set(1.15,1,.34);tienda.add(f.malla)
  H[k]={k,x,g,tex,u,grupo,f,ab:new Muelle(0,15,.86),meta:0,agarra:null,nivel:1,sucio:false,quieto:9,pega:1,lleno:0,abierta:0,v:0,t0:0}
 }
 let h=null,ult=null,trazo=0,ballena=-1,dedoEn=0,hurga=0,xAntes=0
 const uvDe=(p,q)=>[lim((p.x-q.x)/(ANCHO-.03)+.5,0,1),lim((p.z-q.grupo.position.z)/(HONDO-.02)+.5,0,1)]
 function pasa(q,u,v,r=9){const {g}=q;g.lineCap=g.lineJoin='round';g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=7;g.lineWidth=r*2;const a=ult||[u,v];g.beginPath();g.moveTo(a[0]*512,a[1]*154);g.lineTo(u*512+.01,v*154);g.stroke();g.shadowBlur=0
  // Alguna gota se escurre hacia ti.
  const l=hypot((u-a[0])*ANCHO,(v-a[1])*HONDO);trazo+=l;if(trazo>.05){trazo=0;S.suena('s:dedo',{tono:entre(.86,1.2),vol:.55+min(.5,l*9)});if(Math.random()<.3)q.gotas=[...(q.gotas||[]).slice(-7),{x:u*512+entre(-6,6),y:v*154+7,v:entre(9,30),l:entre(12,46)}]}
  ult=[u,v];q.tex.needsUpdate=true;q.quieto=0;q.sucio=true}
 function abre(q,si,{auto,mudo}={}){if(q.meta===(si?1:0))return;q.meta=si?1:0;if(mudo)return;S.suena('s:tapa',{tono:si?1:.93});if(si){sopla(q);if(q.pega){q.pega=0;S.suena('s:despega')}}q.auto=auto}
 function sopla(q){S.suena('s:frioSale');q.lleno=1;S.golpe(.2);if(!S.prefs.quieto)for(let i=0;i<5;i++)S.motas(S.mundo(q.x+(i-2)*.32,.98,2.72,v1),{n:3,color:['#f4fbff','#e3f3fb'],vel:.35,sube:.34,cae:.25,roza:1.4,tam:.12,crece:2.2,alfa:.30,ancho:.26,dur:1.5})}
 const enTapa=(p,q)=>abs(p.x-q.x)<ANCHO/2+.02&&abs(p.z-q.grupo.position.z)<HONDO/2+.03
 const asaZ=q=>q.grupo.position.z+HONDO/2-.022
 return {
  // Sola: primero llega la mano al tirador, y entonces corre.
  abre(k){const q=H[k];if(q.ab.x>.6||q.meta||q.espera>0)return 0;q.espera=.11;q.auto=true;return .36},
  enAsa(ev){if(!h)return false;const p=S.rayo({x:ev.clientX/innerWidth*2-1,y:1-ev.clientY/innerHeight*2},'y',Y0,v1);return abs(p.x-h.x)<ANCHO/2&&abs(p.z-asaZ(h))<.045},
  get tapada(){return h?h.ab.x<.5:false},H,
  empieza(k){h=H[k];ult=null;ballena=-1;h.t0=0;h.ya=false},
  acaba(){if(!h)return;h.agarra=null;h.dibuja=false;hurga=0;h.espera=0;ult=null;ballena=-1;const q=h;h=null
   // Se quedó abierta: la cierra quien ande cerca.
   if(q.meta){q.cierra=entre(1.6,2.6)}},
  pulsa(r){
   if(!h)return false;const p=S.rayo(r,'y',Y0,v1);if(abs(p.x-h.x)<(h.ab.x>.5?ANCHO/2:.40)&&abs(p.z-asaZ(h))<.075||h.ab.x<.5&&abs(p.x-h.x)<ANCHO/2&&p.z>asaZ(h)-.02&&p.z<asaZ(h)+.10){h.agarra={z:p.z,m:h.ab.x,d:0};S.suena('tap',{vol:.5});return true}
   if(h.ab.x<.5&&enTapa(p,h)){ult=null;h.dibuja=true;pasa(h,...uvDe(p,h));return true}
   if(h.ab.x>=.5&&abs(p.x-h.x)<ANCHO/2&&abs(p.z-Z0)<HONDO/2+.05){hurga=1;xAntes=p.x;return true}
   return false},
  mueve(r){
   if(!h)return;const p=S.rayo(r,'y',Y0,v1)
   if(h.agarra){const d=h.agarra.z-p.z;if(h.pega){if(d<.05)return;h.pega=0;h.agarra.z=p.z;S.suena('s:despega');sopla(h);S.golpe(.35);return}
    const m=lim(h.agarra.m+d/PASO,0,1),a=h.ab.x;h.ab.pon(m);h.meta=m>.5?1:0;h.agarra.d+=abs(m-a);if(h.agarra.d>.16){h.agarra.d=0;S.suena('s:tapa',{vol:.45,tono:entre(.92,1.1)})}if(a<.18&&m>=.18)sopla(h);return}
   if(h.dibuja){if(enTapa(p,h))pasa(h,...uvDe(p,h));else ult=null;return}
   if(hurga){const l=abs(p.x-xAntes);if(l>.018){xAntes=p.x;S.tintinea?.(p.x,l)}}},
  suelta(){if(!h)return false;const q=h,a=q.agarra,d=q.dibuja,m=hurga;q.agarra=null;q.dibuja=false;ult=null;hurga=0
   if(a){const antes=q.meta;q.meta=q.ab.x>(a.m>.5?.72:.28)?1:0;S.suena('s:tope',{vol:.7});return true}return !!(d||m)},
  // Con teclas: tocar abre; mantener dibuja la ballena.
  tecla(){if(!h||h.ab.x>.5)return false;ballena=0;dedoEn=0;ult=null;return true},
  levanta(){if(ballena<0)return;const b=ballena;ballena=-1;ult=null;if(b<.22)this.abre(h.k)},
  // Dónde va la mano: al tirador, al trazo o entre las botellas. Devuelve si la usa.
  mano(p){
   if(!h)return false;const r=S.esc.raton,{D}=S.manos
   if(h.agarra||h.auto&&(h.espera>0||h.meta===1&&h.ab.x<.92)){tienda.localToWorld(v2.set(h.x+.05,Y0+.075,asaZ(h)+.075));S.manos.lleva(D,v2,-.62,.16,0,h.espera>.015?null:CLAVADA);D.agarra('borde',1);return true}
   if(h.dibuja||ballena>=.22){const q=ult||[.5,.5];tienda.localToWorld(v2.set(h.x+(q[0]-.5)*(ANCHO-.03),Y0+.006,h.grupo.position.z+(q[1]-.5)*(HONDO-.02)));S.manos.toca(D,v2,.46,.34,.10,'dedo');return true}
   if(hurga){const q=S.rayo(r,'y',.90,v1);tienda.localToWorld(v2.set(lim(q.x,h.x-.75,h.x+.75)+.03,1.02,lim(q.z,2.36,2.68)+.10));S.manos.lleva(D,v2,-1.0,.12,.1*sin(S.t*9));D.agarra('garra',.5+.2*sin(S.t*8));return true}
   return false},
  avanza(dt,cerca){
   for(const q of Object.values(H)){
    if(q.cierra!=null&&(q.cierra-=dt)<0){q.cierra=null;if(q!==h&&q.meta){abre(q,false);S.alguien?.(elige(['La tapa, que se nos va el fresco.','¡Que cerréis la tapa!','Otra vez el arcón abierto…']))}}
    if(!cerca&&q!==h){if(q.ab.x){q.ab.pon(0);q.meta=0;q.grupo.position.z=Z0}q.f.avanza(dt,0);continue}
    if(q.espera>0&&(q.espera-=dt)<=0){q.espera=0;if(q===h)abre(q,true,{auto:true})}
    const a=q.ab.x;if(!q.agarra)q.ab.va(q.meta,dt);if(q.ab.x>1){q.ab.x=1;if(q.ab.v>.5){S.suena('s:tope');S.golpe(.4)}q.ab.v*=-.18}if(q.ab.x<0){q.ab.x=0;if(q.ab.v<-.5&&q===h)S.suena('s:tope',{vol:.8});q.ab.v=0}
    const m=q.ab.x;q.grupo.position.set(q.x,Y0+.013*suave(m*6),Z0-PASO*m);q.lleno=hacia(q.lleno,0,.8,dt)
    q.f.avanza(dt,(q===h||cerca)?max(.10,m*.55+q.lleno*.7):0)
    q.quieto+=dt
    // La escarcha vuelve: primero a los trazos finos, luego a todo.
    if(q===h&&ballena>=0){ballena+=dt;if(ballena>=.22){const L=[BALLENA,CHORRITO,CHORRITO2],n=.5,u=(ballena-.22)*n;let i=0,w=u/.72;if(u>.72){i=1;w=(u-.72)/.16}if(u>.88){i=2;w=(u-.88)/.10}if(i!==dedoEn){dedoEn=i;ult=null}if(w<1){const l=L[i],j=min(l.length-2,Math.floor(w*(l.length-1))),z=w*(l.length-1)-j;pasa(q,mez(l[j][0],l[j+1][0],z)*.62+.19,mez(l[j][1],l[j+1][1],z),7)}else if(u>.98){ballena=-1;ult=null;S.suena('ding',{tono:1.3,vol:.6})}}}
    if(q.gotas?.length&&q.sucio){for(const o of q.gotas){if(o.l<=0)continue;const d=min(o.l,o.v*dt);q.g.fillStyle='#ffffffb0';q.g.beginPath();q.g.arc(o.x,o.y,2.6,0,7);q.g.fill();o.y+=d;o.l-=d}q.tex.needsUpdate=true}
    if(q.sucio&&q.quieto>2.2){q.reloj=(q.reloj||0)+dt;if(q.reloj>.09){q.reloj=0;q.g.fillStyle='rgba(0,0,0,.055)';q.g.fillRect(0,0,512,154);q.tex.needsUpdate=true;if(q.quieto>9){q.g.fillStyle='#000';q.g.fillRect(0,0,512,154);q.sucio=false;q.gotas=[]}}}
    q.u.uNivel.value=hacia(q.u.uNivel.value,m>.5?.72:1,.5,dt)
    if(q===h){q.t0+=m>.5?dt:0;if(q.t0>16&&!q.ya){q.ya=true;S.alguien?.('Cierra, corazón, que se derrite.')}}
   }}
 }
}
