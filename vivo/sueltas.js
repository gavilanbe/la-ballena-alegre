// Cosas sueltas que se cogen del suelo. De cada familia con `sueltas` hay siempre unas cuantas a la
// vista; se cogen agachándose y cada pieza se mira a su manera. Ver familias/conchas.js.
import * as T from 'three'
const {sin,cos,atan2,hypot,min,max,PI,random,exp}=Math
export function crearSueltas(K,M,{lista,halla}){
 const F=lista.filter(r=>r.f.sueltas).map(r=>{const q=r.f.sueltas,s={r,q,hay:[],cerca:null,luego:0}
  s.e=M.sitio({x:0,z:-999,r:1.5,prio:-.4,altura:.34,texto:q.texto,icono:q.icono,permite:()=>!!s.cerca,usa:()=>coge(s,s.cerca)});return s})
 let huella=null,lecho=null,reloj=0
 // El agua que se retira deja una uve detrás de cada concha.
 function uve(){if(!huella){const c=document.createElement('canvas');c.width=128;c.height=192;const x=c.getContext('2d');for(let i=0;i<26;i++){const a=i/26;x.strokeStyle=`rgba(78,50,26,${.34*(1-a)})`;x.lineWidth=3.6-2.2*a;x.beginPath();x.moveTo(64-7-a*3,30);x.quadraticCurveTo(64-18-20*a,96,64-22-34*a,184-30*a);x.moveTo(64+7+a*3,30);x.quadraticCurveTo(64+18+20*a,96,64+22+34*a,184-30*a);x.stroke()}const g=x.createRadialGradient(64,30,4,64,30,30);g.addColorStop(0,'rgba(48,29,14,.82)');g.addColorStop(.5,'rgba(56,35,18,.50)');g.addColorStop(1,'rgba(70,45,24,0)');x.fillStyle=g;x.fillRect(0,0,128,80);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;huella=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})}
  const m=new T.Mesh(lecho||=new T.PlaneGeometry(.44,.66).rotateX(-PI/2).translate(0,0,.227),huella);m.renderOrder=2;m.name='Huella';return m}
 function pon(s){
  const {q,r}=s,f=r.f;for(let i=0;i<20;i++){const p=q.sitio(M);if(!p||hypot(p.x-K.p.x,p.z-K.p.z)<9||s.hay.some(o=>hypot(o.x-p.x,o.z-p.z)<q.separa))continue
   const y=M.suelo(p.x,p.z);if(M.choca(new T.Vector3(p.x,0,p.z),y+.1,.35))continue
   // Más de las que faltan, y sin dos iguales a la vez mientras se pueda.
   const pone=s.hay.map(o=>o.k),faltan=f.piezas.filter(k=>!r.veces(k)&&!pone.includes(k)),otras=f.piezas.filter(k=>!pone.includes(k)),k=M.elige(faltan.length&&random()<.72?faltan:otras.length?otras:f.piezas),g=new T.Group(),m=q.crea(k);q.posa?.(m,k,random()*2*PI);g.add(m);if(q.huella)g.add(uve());g.position.set(p.x,y+.004,p.z);g.name='Suelta '+k;K.scene.add(g);s.hay.push({k,x:p.x,z:p.z,g,m});return}}
 const quita=(s,o)=>{K.scene.remove(o.g);const i=s.hay.indexOf(o);if(i>=0)s.hay.splice(i,1)}
 function coge(s,o){
  s.cerca=null;const {q,r}=s,como=q.mira?.[o.k]||{dur:1,hace:(t,k)=>({mano:z=>z<0?{k,x:-.1,y:1,z:.32,rx:-2.3,forma:'pinza'}:null})},sabida=r.veces(o.k)>1
  const dx=o.x-K.p.x,dz=o.z-K.p.z,d=hypot(dx,dz)||1,g=atan2(dx,dz),X=o.x-dx/d*.40,Z=o.z-dz/d*.40,x0=K.p.x,z0=K.p.z,visto={},w=new T.Vector3(),una=c=>!visto[c]&&(visto[c]=true),suena=(id,p)=>M.sonar(id,p)
  const st={t:0,fase:'va',m:o.m,salta:false,pieza:null};let giro=0
  const toca=()=>{if(st.t>.25)st.salta=true},eu=new T.Euler(),qa=new T.Quaternion(),qb=new T.Quaternion(),arriba=new T.Vector3(0,1,0)
  // La pieza se queda en la mano, pero siempre de cara: se coloca cuando el cuerpo ya está puesto.
  function sujeta(){const h=st.pieza;if(!h)return;M.mano('yo',0).getWorldPosition(w);if(o.m.parent!==K.scene)K.scene.attach(o.m);const {rx=0,ry=0,rz=0,dx=0,dy=.07,dz=.03}=h,a=K.rumbo;o.m.position.set(w.x+cos(a)*dx+sin(a)*dz,w.y+dy,w.z-sin(a)*dx+cos(a)*dz);o.m.quaternion.copy(qa.setFromAxisAngle(arriba,a)).multiply(qb.setFromEuler(eu.set(rx,ry,rz)));o.m.scale.setScalar(o.m.k||1)}
  const aLaMano=()=>{const a=M.mano('yo',0);if(o.m.parent!==a){a.attach(o.m)}}
  const motor={cine:true,despeja:1.2,abrir(){},tecla(e){if(!e.repeat)toca()},
   avanzar(dt){const t=st.t+=dt;K.rumbo+=M.vuelta(g-K.rumbo)*(1-exp(-12*dt))
    if(st.fase==='va'){const u=M.suave(t/.30);K.p.x=x0+(X-x0)*u;K.p.z=z0+(Z-z0)*u;K.p.y=M.suelo(K.p.x,K.p.z);if(t<.30&&d>.6)K.anda(1.3,dt);if(t>.24)paso('baja')}
    else if(st.fase==='baja'){const c=M.suave(t/.34),e=M.enMi(o.x,M.suelo(o.x,o.z)+.05,o.z);M.cuerpo({agacha:.88*c,inclina:.66*c,nuca:.22*c,cara:{ceja:.6*c,contenta:.3*c},mano:z=>z<0?{k:c,x:e[0]-.015,y:e[1]+.085,z:e[2]-.02,rx:-.75,forma:c>.9?'pinza':'abierta',fuera:.7,alza:-.5}:null})
     if(t>.42){o.g.updateMatrixWorld();K.scene.remove(o.g);const a=M.mano('yo',0);a.add(o.m);o.m.position.set(0,-.082,.030);o.m.rotation.set(0,0,0);M.sonar(q.suelo||'cromo',{tono:1.25});if(q.motas)M.motas({x:o.x,y:M.suelo(o.x,o.z)+.03,z:o.z},{n:9,color:q.motas,vel:.5,sube:.7,cae:5,roza:.8,dur:.45,tam:.010,crece:1,suave:.1,ancho:.05,alfa:1});paso('sube')}}
    else if(st.fase==='sube'){const c=1-M.suave(t/.40),H0=como.hace(0,1,{una:()=>false,suena(){}}),h=H0.mano(-1);if(H0.pieza&&t>.1)st.pieza=H0.pieza;M.cuerpo({agacha:.88*c,inclina:.66*c,nuca:.22*c,mano:z=>z<0?{...h,k:1,x:M.mez(h.x,-.03,c),y:M.mez(h.y,.14,c)*1,z:M.mez(h.z,.40,c)}:null});if(t>.36){if(!st.dada)st.dada=halla(r.f.id,o.k);paso('mira')}}
    else if(st.fase==='mira'){const D=sabida?min(1.0,como.dur*.55):como.dur,k=1-M.suave((t-D)/.22),h=como.hace(min(t,D),k,{una,suena}),N=como.nariz;st.pieza=h.pieza;if(N){const si=t>N[0]&&t<N[1];nariz(o.m,si);if(si)st.pieza=null}if(h.dos!=null){M.entreManos('yo',o.m,{alto:.035,lejos:.01});o.m.rotation.y+=h.dos*2;o.m.rotation.x+=.3*sin(h.dos*2.2)}M.cuerpo(h);if(t>D+.16||st.salta&&t>.12)paso('guarda')}
    else if(st.fase==='guarda'){if(!st.bolsa){st.bolsa=true;st.pieza=null;aLaMano();M.sonar('cromo',{tono:1.1})}const c=M.suave(t/.20)*(1-M.suave((t-.26)/.18));o.m.scale.setScalar(max(.001,(o.m.k||1)*(1-M.suave((t-.12)/.14))));M.cuerpo({giro:-.10*c,cara:{contenta:.6},mano:z=>z<0?{k:c,x:-.235,y:.66,z:.02,rx:-.5,forma:'pinza',fuera:1.1}:null});if(t>.44)K.soltar()}
    return 'idle'},
   encuadrar(a,dt){sujeta();const p=K.p,al=K.camera.aspect<1,mira=st.fase==='mira'||st.fase==='sube'&&st.t>.1||st.fase==='guarda';if(!motor.puesto){motor.puesto=true;giro=M.despejado(p.x,p.z,g+PI+(sin(g+PI+.55-K.guinada)>0?.55:-.55)*1.0,2.2)}
    M.encuadre({x:p.x+(al?0:cos(giro)*-.16)+(mira?0:sin(g)*.24),z:p.z+(al?0:-sin(giro)*-.16)+(mira?0:cos(g)*.24),y:mira?al?.88:1.0:.38,giro,alto:mira?.06:.20,dist:mira?(al?2.5:1.75):(al?2.7:2.2),fov:al?46:40,dt,k:mira?6:4.6})},
   cerrar(){removeEventListener('pointerdown',toca);M.cuerpo(null);K.lente();o.m.parent?.remove(o.m);quita(s,o);s.luego=K.t+20;if(!st.dada)halla(r.f.id,o.k)}}
  const paso=f=>{st.fase=f;st.t=0}
  function nariz(m,si){const H=K.player.head;if(si&&m.parent!==H){H.add(m);m.position.set(0,-.040,.272);m.rotation.set(1.50,0,0);m.scale.setScalar(m.k*.80)}else if(!si&&m.parent===H){aLaMano();m.scale.setScalar(m.k)}}
  addEventListener('pointerdown',toca);M.desdeAqui();K.motor(motor,'')}
 function tick(dt){
  if((reloj-=dt)<0){reloj=.4;for(const s of F){const z=s.q.zona,d=hypot(z.x-K.p.x,z.z-K.p.z)-z.r;if(d<20&&K.t>s.luego)for(let n=s.hay.length?1:s.q.cuantas;n--&&s.hay.length<s.q.cuantas;)pon(s);else if(d>70)for(const o of [...s.hay])quita(s,o)}}
  for(const s of F){let q=null,d0=1.35;if(!K.activo&&K.enSuelo&&!K.enBici&&!K.modo)for(const o of s.hay){const d=hypot(o.x-K.p.x,o.z-K.p.z);if(d<d0){d0=d;q=o}}s.cerca=q;s.e.x=q?q.x:0;s.e.z=q?q.z:-999}}
 return {tick,F,coge,limpiar(){for(const s of F){for(const o of [...s.hay])quita(s,o);s.luego=0;s.cerca=null}}}
}
