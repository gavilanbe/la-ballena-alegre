// El oficio de Tito: una pizza detrás de otra, de la bola a la caja, con cada herramienta en la mano. Cada tarea es una
// función que se va contando fotograma a fotograma; quien pide solo le cambia el guion y, al irse, vuelve a lo suyo.
import * as T from 'three'
import {crearTito,NOMBRE} from './figura-tito.js'
import {taller,BOCA,aMundo} from './taller.js'
import {MESA,MARMOL,PILA,TABLA} from './cocina.js'
import {RADIO_P,altura} from './pizzas.js'
import {cascaron} from './escarcha.js'
const {PI,sin,cos,min,max,abs,sqrt,exp,atan2,hypot,random,floor}=Math,TAU=2*PI
const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,suave=u=>(u=lim(u))*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,elige=L=>L[random()*L.length|0],vuelta=a=>atan2(sin(a),cos(a)),fract=x=>x-floor(x)
export const SUELO=.262,PUESTO=[-.70,-1.005],FRENTE=[-.04,-.99],HORNO=[.46,-1.22]
// Lo que canta y lo que suelta mientras trabaja.
const SUELTAS=['Una de queso, una de amor…','¡Marchando la de la doscientas doce!','El secreto es el agua del camping.','Esta me ha salido redonda.','¡Ay, qué calor, madre mía!','Mi abuela la hacía más fina.']
const HOLAS=['¡Buenas! ¿Hay hambre?','¡Hombre, clientela!','Pasa, pasa, que está recién hecha.'],HOLAS3=['¡{n}! ¿Lo de siempre?','¡Mira quién viene! ¡{n}!','¡{n}, que te estaba esperando!']
// Hacia dónde van los dedos y hacia dónde mira la palma: así se pide una mano, y de ahí salen los tres giros.
const mO=new T.Matrix4(),eO=new T.Euler(),oy=new T.Vector3(),oz=new T.Vector3(),ox=new T.Vector3()
export function postura(F,P){oy.set(-F[0],-F[1],-F[2]).normalize();oz.set(-P[0],-P[1],-P[2]);oz.addScaledVector(oy,-oz.dot(oy)).normalize();ox.crossVectors(oy,oz);mO.makeBasis(ox,oy,oz);eO.setFromRotationMatrix(mO,'XYZ');return [eO.x,eO.y,eO.z]}
export function crearPizzero(P){
 const {grupo,pizzas,suya}=P,fig=crearTito(),{actor,root}=fig;grupo.add(root);root.position.set(PUESTO[0],SUELO,PUESTO[1]);root.rotation.y=0
 // ── Herramientas ──
 const pon=(nombre,fn)=>{const t=taller(nombre.length*3);fn(t);const o=t.malla(nombre,fig.mat);o.visible=false;o.castShadow=true;grupo.add(o);return o}
 // La pala: el centro de la hoja es el origen y el mango corre hacia +z.
 const pala=pon('Pala de Tito',t=>{t.cil('#a9b0ae',0,0,0,.215,.006,{n:28,liso:.62});t.cil('#b8bfbc',0,.0035,0,.180,.001,{n:28,liso:.45});t.tubo('#b98148',[0,.012,.17],[0,.045,1.22],.0145,{n:9});t.tubo('#8b9391',[0,.008,.12],[0,.022,.34],.019,{n:9,liso:.7});t.bola('#8a5a34',0,.046,1.225,.019,.019,.019)})
 const cazo=pon('Cazo de Tito',t=>{t.torno('#cfd4d3',[[0,-.004],[.026,0],[.039,.014],[.042,.030]],0,0,0,{n:14,liso:.8});t.cil('#a82314',0,.024,0,.037,.004,{n:14,liso:.7});t.tubo('#d6dad8',[0,.028,-.040],[-.05,.20,-.17],.0055,{liso:.8})})
 const rueda=pon('Rodaja de Tito',t=>{t.cil('#dfe4e2',0,.040,0,.040,.0035,{n:22,rx:PI/2,liso:.85});t.cil('#8b9391',0,.040,0,.009,.012,{n:8,rx:PI/2,liso:.7});t.tubo('#8b9391',[0,.040,0],[-.035,.085,0],.007,{liso:.7});t.tubo('#7a2a1e',[-.035,.085,0],[-.125,.145,0],.0135,{n:9,liso:.4})})
 const bayeta=pon('Bayeta de Tito',t=>{const g=new T.PlaneGeometry(1,1,7,6);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setXYZ(i,x*.17,.012+.007*sin(x*13)*cos(z*11),z*.13)}g.computeVertexNormals();t.poner(g,'#ffffff',0,0,0,1,1,1,{foto:'trapo',sombra:0});g.dispose()})
 // La caja de cartón: el fondo con sus paredes, y la tapa aparte, con la bisagra a la izquierda.
 const caja=pon('Caja de Tito',t=>{t.caja('#ffffff',0,.003,0,.44,.006,.44,{foto:'canto',corte:[0,0,1,.4],b:.001});for(const s of [-1,1]){t.caja('#ffffff',s*.217,.025,0,.006,.044,.44,{foto:'canto',b:.001});t.caja('#ffffff',0,.025,s*.217,.44,.044,.006,{foto:'canto',b:.001})}})
 const tapa=pon('Tapa de Tito',t=>{t.caja('#ffffff',.22,.002,0,.446,.005,.446,{foto:'canto',corte:[0,0,1,.4],b:.001});t.papel('caja',.22,.0052,0,.436,.436,{rx:-PI/2})})
 const pilaMalla=(()=>{const t=taller(4);t.caja('#ffffff',0,.0235,0,.44,.047,.44,{foto:'canto',b:.002});t.papel('caja',0,.0476,0,.432,.432,{rx:-PI/2});const o=new T.InstancedMesh(t.geometria(),fig.mat,9);o.name='Cajas para llevar';o.count=0;o.frustumCulled=false;o.receiveShadow=true;grupo.add(o);return o})()
 // Las bolas de la noche, bajo su trapo.
 const bolas=cascaron(grupo)
 const S={fig,actor,root,pala,cazo,rueda,bayeta,caja,tapa,bolas,encargo:null,paso:'',mira:null,cajas:2,vapor:0,humo:null,bola:0,cocido:1,tranquilo:true,camina:0,parado:0}
 function apila(n){S.cajas=n;const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();for(let i=0;i<n;i++){m.compose(new T.Vector3(PILA[0]+.008*sin(i*2.1),MESA+i*.0475,PILA[2]+.008*cos(i*3.3)),q.setFromEuler(e.set(0,.10*sin(i*1.9+1),0)),new T.Vector3(1,1,1));pilaMalla.setMatrixAt(i,m)}pilaMalla.count=n;pilaMalla.visible=n>0;pilaMalla.instanceMatrix.needsUpdate=true}
 apila(2);S.apila=apila
 // ── Manos: metas en los ejes del puesto; las de verdad las persiguen ──
 const nueva=s=>({s,k:0,x:s*.2,y:1.2,z:-.8,rx:-1.2,ry:0,rz:-s*.3,g:.2,fuera:.63,alza:-.72,frente:-.44,m:{k:0,x:s*.2,y:1.2,z:-.8,rx:-1.2,ry:0,rz:-s*.3,g:.2,fuera:.63,alza:-.72,frente:-.44},ritmo:16}),dcha=nueva(-1),izda=nueva(1),MANOS=[dcha,izda]
 S.dcha=dcha;S.izda=izda
 // `lleva(mano, x,y,z, rx,ry,rz, garra)`; `suelta(mano)` la deja caer a su aire.
 const lleva=(h,x,y,z,rx=-1.4,ry=0,rz=0,g=.2,o)=>{const m=h.m;m.k=1;m.x=x;m.y=y;m.z=z;m.rx=rx;m.ry=ry;m.rz=rz;m.g=g;m.fuera=o?.fuera??.63;m.alza=o?.alza??-.72;m.frente=o?.frente??-.44},suelta=h=>{h.m.k=0}
 const cuerpo={inclina:0,giro:0,ladea:0,nuca:0,fondo:0,lado:0,agacha:0,cadera:0,tuerce:0},metaC={...cuerpo},cara={},quieto=(o={})=>{for(const k in metaC)metaC[k]=o[k]||0}
 let DT=.016,K=null,M=null,guion=null,cerca=0,lejos=99
 const v=new T.Vector3(),v2=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),pies=new T.Vector3(),boca={i:3,p:pies,eyes:1.50,orden:{accion:''}}
 S.boca=boca
 const suena=(id,x=root.position.x,z=root.position.z,o={})=>{if(!M||lejos>13)return;const p=aMundo(x,0,z);M.sonar(id,{x:p[0],z:p[2],...o})}
 const polvo=(x,y,z,n=5,o={})=>{if(!M||lejos>9)return;const p=aMundo(x,y,z);M.motas({x:p[0],y:p[1],z:p[2]},{n,color:'#fff8ea',vel:.35,sube:.35,cae:.5,roza:2.4,dur:.7,tam:.06,crece:2.4,alfa:.55,suave:true,...o})}
 S.polvo=polvo;S.suena=suena
 // `rotulo`: dónde de la pantalla sale lo que dice, cuando encima de la cabeza le taparía el gorro.
 S.di=(t,o)=>{if(M&&lejos<9)return M.dice(boca,t,S.rotulo?{...o,en:S.rotulo}:o)}
 // Desde lejos: una voz y dos silbidos que se oyen en la plaza.
 S.grita=(t,o)=>{if(!M||lejos>24)return;const p=root.getWorldPosition(v);M.sonar('pizzaChifla',{x:p.x,z:p.z,fuerza:1.2});return M.dice(boca,t,o)}
 // ── Las tareas ──
 function* espera(s,fn){let t=0;while(t<s){t+=DT;fn?.(lim(t/s),t);yield}}
 // Va andando a un sitio y se queda mirando hacia `a`.
 function* ve(x,z,a){const d=hypot(x-root.position.x,z-root.position.z);if(d<.03&&abs(vuelta(a-root.rotation.y))<.05)return;const T_=max(.32,d/1.15,abs(vuelta(a-root.rotation.y))/4.2),x0=root.position.x,z0=root.position.z,a0=root.rotation.y,da=vuelta(a-a0);let t=0;while(t<T_){t+=DT;const u=suave(t/T_),nx=mez(x0,x,u),nz=mez(z0,z,u);S.camina=hypot(nx-root.position.x,nz-root.position.z)/max(DT,1e-3);root.position.x=nx;root.position.z=nz;root.rotation.y=a0+da*u;yield}root.rotation.y=vuelta(a);S.camina=0}
 // Dónde quedan la hoja de la pala y las dos manos: centro de la hoja, hacia dónde apunta y cuánto se inclina.
 const conPala=(x,y,z,a,incl=0)=>{pala.visible=true;pala.position.set(x,y,z);pala.rotation.set(incl,a+PI,0,'YXZ');const sx=sin(a),cz=cos(a),m=(l,h,rz,g)=>[x-sx*l,y+.02+l*.027+h+sin(incl)*l*0,z-cz*l],A=m(.90,0),B=m(.50,0),zurda=a>-2.4&&a<.0,D=zurda?A:A
  lleva(dcha,D[0],D[1]+.035,D[2],-1.15,0,.5,1,{fuera:.9});lleva(izda,B[0],B[1]-.035,B[2],-1.55,PI,-.3,1,{fuera:.7})}
 S.conPala=conPala
 const enMesa=p=>{p.ve=true;p.x=MARMOL[0];p.y=MARMOL[1];p.z=MARMOL[2];p.rx=p.rz=0;p.cae=p.onda=0;p.ex=p.ey=p.ez=1}
 function* coge(p){// Una bola de debajo del trapo.
  S.paso='coge';yield* ve(PUESTO[0]-.10,PUESTO[1],-.35);S.mira=[-.955,1.1,-.70]
  yield* espera(.42,u=>{quieto({inclina:.30*u,giro:-.12*u});lleva(dcha,-.90,1.20-.06*suave(u),-.74,-1.3,0,.2,.2)})
  bolas.quita();p.ve=true;pizzas.entera(p);S.limpiaEncima(p);Object.assign(p,{abre:0,hecho:0,salsa:0,queso:0,k:.92,giro:random()*6,rx:0,rz:0,cae:0,onda:0,ex:1,ey:1,ez:1,x:-.955,y:MESA+.03,z:-.70,semilla:random()*40});suena('masaSale',-.9,-.7,{fuerza:.5})
  yield* espera(.50,u=>{const s=suave(u);p.x=mez(-.955,MARMOL[0],s);p.z=mez(-.70,MARMOL[2],s);p.y=MESA+.03+.12*sin(PI*u);quieto({inclina:.3-.05*s});lleva(dcha,p.x+.02,p.y+.10,p.z-.10,-1.35,0,.3,.25);lleva(izda,p.x+.06,p.y+.05,p.z-.08,-1.45,0,-.5,.3)});p.y=MESA;suena('masaPlof',p.x,p.z,{fuerza:.6});polvo(p.x,MESA+.03,p.z,7);S.cae?.();yield* ve(PUESTO[0],PUESTO[1],0)}
 function* harina(p){// Un puñado de harina con el revés de la mano.
  S.paso='harina';S.mira=[p.x,MESA,p.z];yield* espera(.55,(u,t)=>{const s=sin(PI*u);quieto({inclina:.18});lleva(dcha,p.x+.16-.30*u,1.36-.05*s,p.z-.04+.05*s,-1.2,.3,.6*s,.5-.5*s);lleva(izda,p.x+.18,1.18,p.z-.12,-1.3,0,-.4,.2);if(!S.fh&&u>.35){S.fh=true;polvo(p.x+.04,1.30,p.z,12,{vel:.6,sube:.2,cae:1.2,tam:.09});suena('masaHarina',p.x,p.z)}});S.fh=false}
 function* amasa(p,veces=6,f=1.05){
  S.paso='amasa';let n=0,g0=p.giro;for(let i=0;i<veces;i++){let dado=false;g0=p.giro;const T_=1/f*(.92+.16*random());let t=0;while(t<T_){t+=DT;const u=lim(t/T_),e=u<.42?suave(u/.42):1-suave((u-.42)/.40),r=suave((u-.55)/.40);S.mira=cerca>.5&&i%3===2?null:[p.x,MESA+.1,p.z]
    quieto({inclina:.27+.17*e,fondo:.035*e,nuca:.06-.06*e});const a=.5*r*(i%2?1:-1);lleva(dcha,p.x-.062-.02*r,1.168-.052*e,p.z-.115+.125*e-.05*r,-1.05-.45*e,0,.26+a,.12+.35*r);lleva(izda,p.x+.062+.02*r,1.168-.052*e,p.z-.115+.125*e-.05*r,-1.05-.45*e,0,-.26+a,.12+.35*r)
    p.ez=1+.30*e-.05*r*(1-e);p.ey=1-.30*e+.10*sin(PI*r);p.ex=1+.09*e-.05*r;p.abre=.06+.05*e;p.giro=g0+1.35*r*(1-0);if(!dado&&e>.8){dado=true;suena(i%2?'masaPlof':'masaHunde',p.x,p.z,{fuerza:.62,tono:.8+.12*random()});polvo(p.x,MESA+.02,p.z+.08,3,{vel:.22,sube:.12,tam:.045})}yield}}
  p.ex=p.ey=p.ez=1}
 function* estira(p,T_=2.6,hasta=.62){// Palmaditas y vueltas: la bola se hace torta.
  S.paso='estira';const a0=p.abre,k0=p.k;let t=0,n=-1;while(t<T_){t+=DT;const u=lim(t/T_),f=t*4.4,i=floor(f),x=fract(f),golpe=x<.45?suave(x/.45):1-suave((x-.45)/.55),s=i%2?1:-1,R=.05+.115*lim(p.abre);S.mira=[p.x,MESA,p.z]
   if(i!==n){n=i;suena('pizzaPuno',p.x,p.z,{fuerza:.5+.15*random(),tono:1.1-.3*u});if(i%2)polvo(p.x+s*R,MESA+.03,p.z,2,{vel:.2,sube:.15,tam:.04})}
   p.abre=mez(a0,hasta,suave(u*.96+.04*golpe));p.k=mez(k0,.86,u);p.giro+=DT*(1.1+1.6*golpe);p.ey=1-.10*golpe;p.ex=p.ez=1+.03*golpe
   quieto({inclina:.30+.05*golpe,ladea:s*.03*golpe});const alto=q=>1.142+.075*(1-q);lleva(dcha,p.x-R,alto(s<0?golpe:.2),p.z-.07+.03*sin(f),-1.48,0,.30,.02);lleva(izda,p.x+R,alto(s>0?golpe:.2),p.z-.07-.03*sin(f),-1.48,0,-.30,.02);yield}
  p.ex=p.ey=p.ez=1}
 // Los dos puños debajo, girándola; la suelta, la mira subir y la caza.
 const punos=(p,a,y,k=1)=>{const r=.066*k;lleva(dcha,p.x-r*cos(a),y,p.z-.03-r*sin(a),-1.30,PI*.92,.35,1,{fuera:.9});lleva(izda,p.x+r*cos(a),y,p.z-.03+r*sin(a),-1.30,PI*1.08,-.35,1,{fuera:.9})}
 function* lanza(p,veces=2,fuerza=1){
  S.paso='lanza';const y0=1.385;{const ya=p.y,x0=p.x,z0=p.z;yield* espera(.42,u=>{const s=suave(u);p.y=mez(ya,y0,s);p.z=mez(z0,-.60,s);p.x=mez(x0,root.position.x,s);p.cae=.22*s;p.giro+=DT*2;quieto({inclina:.26*(1-s)});punos(p,p.giro*.0,p.y-.055);S.mira=[p.x,p.y,p.z]})}
  let w0=2.2;for(let i=0;i<veces;i++){// Anticipa: baja con las rodillas y tuerce las muñecas.
   const vy=(2.45+.42*min(i,2))*fuerza,g=6.4,V=2*vy/g,ab0=p.abre,k0=p.k,ult=i===veces-1,abre=ult?1:min(1,mez(ab0,1,.55)),kk=ult?1:mez(k0,1,.5)
   yield* espera(.30,u=>{const s=sin(PI*u*.5);p.y=y0-.10*s;p.cae=.22+.16*s;p.giro+=DT*w0;quieto({agacha:.16*s,inclina:.05*s});punos(p,-.9*s,p.y-.055);S.mira=[p.x,p.y,p.z]})
   suena('masaSube',p.x,p.z,{fuerza:.7,tono:.9+.1*i});polvo(p.x,y0,p.z,4);let t=0;w0=9.5+1.5*i
   while(t<V){t+=DT;const u=lim(t/V);p.y=y0-.10+.10*suave(u*4)+vy*t-.5*g*t*t;p.giro+=DT*w0;p.cae=mez(.38,-.10,suave(u*3))*(1-suave((u-.2)/.5))+.0;p.onda=.10*exp(-3*u)+.03;p.fase=t*9;p.rx=.13*sin(PI*u);p.rz=.08*sin(TAU*u);p.abre=mez(ab0,abre,suave(u*1.5));p.k=mez(k0,kk,suave(u*1.5));S.mira=[p.x,p.y,p.z]
    quieto({agacha:0,inclina:-.06*sin(PI*u),nuca:-.10*sin(PI*u),salto:0});const ab=sin(PI*lim(u*1.05));lleva(dcha,p.x-.075-.13*ab,1.33+.05*ab,p.z-.05,-1.2,PI*.9,.3,.75-.6*ab,{fuera:.9});lleva(izda,p.x+.075+.13*ab,1.33+.05*ab,p.z-.05,-1.2,PI*1.1,-.3,.75-.6*ab,{fuera:.9});yield}
   suena('masaCaza',p.x,p.z,{fuerza:.7});polvo(p.x,y0,p.z,4);p.rx=p.rz=0;yield* espera(.20,u=>{const b=sin(PI*u);p.y=y0-.07*b;p.cae=.22+.30*b;p.onda=.05*(1-u);p.giro+=DT*4;quieto({agacha:.12*b});punos(p,.3*b,p.y-.055)})
   if(ult&&cerca>.4)S.guinyo?.()}}
 function* posa(p,X=MARMOL[0],Z=MARMOL[2],Y=MESA){// De los puños a la mesa.
  S.paso='posa';const x0=p.x,y0=p.y,z0=p.z,c0=p.cae;yield* espera(.46,u=>{const s=suave(u);p.x=mez(x0,X,s);p.z=mez(z0,Z,s);p.y=mez(y0,Y,s*s);p.cae=c0*(1-s);p.onda=.05*sin(PI*u);S.mira=[X,Y,Z];quieto({inclina:.42*s*(abs(Z)<.3?1.35:.85),fondo:abs(Z)<.3?.09*s:0});lleva(dcha,p.x-.15,p.y+.05-.02*s,p.z-.10,-1.45,PI*(1-s),.4,.2);lleva(izda,p.x+.15,p.y+.05-.02*s,p.z-.10,-1.45,PI*(1+s),-.4,.2)})
  p.cae=p.onda=0;p.y=Y;suena('pizzaMesa',X,Z,{fuerza:.8});polvo(X,Y+.02,Z,10,{vel:.55,sube:.18,tam:.07});yield* espera(.16,u=>{const b=sin(PI*u);p.ey=1-.25*b;p.ex=p.ez=1+.02*b});p.ey=p.ex=p.ez=1}
 // El tomate: el cazo dibuja la misma espiral que va apareciendo.
 function* salsa(p,T_=3.0){
  S.paso='salsa';const cx=-.27,cz=-.435;yield* espera(.46,u=>{const s=suave(u);quieto({inclina:.26,giro:.20*s*(p.x<-.4?1:0)});cazo.visible=true;const x=mez(p.x,cx,s),z=mez(p.z,cz,s),y=MESA+.03+.10*(1-s)+.0;cazo.position.set(x,y,z);cazo.rotation.set(0,0,0);lleva(dcha,x-.055,y+.22,z-.20,-1.25,0,.2,.9);lleva(izda,p.x+.22,1.17,p.z-.12,-1.35,0,-.4,.2);S.mira=[x,MESA,z]});suena('pizzaTomate',cx,cz,{fuerza:.5})
  yield* espera(.30,u=>{const s=suave(u);cazo.position.set(mez(cx,p.x,s),MESA+.03+.09*sin(PI*u),mez(cz,p.z,s));lleva(dcha,cazo.position.x-.055,cazo.position.y+.22,cazo.position.z-.20,-1.25,0,.2,.9)})
  suena('pizzaTomate',p.x,p.z,{fuerza:.7});let t=0,cu=0;while(t<T_){t+=DT;const u=lim(t/T_);p.salsa=.02+.98*u;const tau=p.salsa*4.9,a=(fract(tau)-.5)*TAU,r=.160*min(1,tau/4.5)*p.k,lx=r*cos(a),lz=r*sin(a),c=cos(p.giro),s=sin(p.giro),x=p.x+lx*c+lz*s,z=p.z-lx*s+lz*c;cazo.position.set(x,p.y+.016,z);cazo.rotation.set(.12*sin(a),0,.12*cos(a));lleva(dcha,x-.055,p.y+.236,z-.20,-1.25,0,.2,.9);lleva(izda,p.x+.23,1.16,p.z-.10,-1.4,0,-.5,.2);S.mira=[x,MESA,z];quieto({inclina:(p.x>-.4?.52:.30)+.04*cos(a),ladea:.02*sin(a),fondo:p.x>-.4?.10:0});if((cu+=DT)>1){cu=0;suena('pizzaTomate',x,z,{fuerza:.4,tono:1.05})}yield}
  p.salsa=1;yield* espera(.28,u=>{cazo.position.y+=DT*.5;lleva(dcha,cazo.position.x-.055,cazo.position.y+.22,cazo.position.z-.20,-1.25,0,.2,.9)});cazo.visible=false}
 // El queso se siembra: la mano alta, los dedos sueltos.
 function* siembra(p,T_=2.2){
  S.paso='queso';const cx=-.12,cz=-.435;suelta(dcha);if(p.x<-.4)yield* ve(-.40,-.985,.12);yield* espera(.44,u=>{const s=sin(PI*u);quieto({inclina:.24,giro:.24*s*(p.x<-.4?1:0)});lleva(dcha,mez(p.x,cx,s),1.30-.13*s,mez(p.z,cz,s)-.10,-1.35,0,.2,.2+.6*suave(u*2-.6));lleva(izda,p.x+.22,1.17,p.z-.12,-1.35,0,-.4,.2);S.mira=[mez(p.x,cx,s),MESA,cz]});suena('pizzaPunado',cx,cz,{fuerza:.5});if(p.x<-.4)yield* ve(PUESTO[0]+.04,PUESTO[1],0)
  let t=0,cu=0;while(t<T_){t+=DT;const u=lim(t/T_),a=t*3.6,r=.085*(.4+.6*sin(t*1.3)**2);p.queso=suave(u);const x=p.x+r*cos(a),z=p.z+r*sin(a);lleva(dcha,x-.01,1.415+.025*sin(t*19),z-.085,-1.15,0,.25+.12*sin(t*19),.42+.25*sin(t*19));lleva(izda,p.x+.22,1.18,p.z-.10,-1.4,0,-.5,.2);S.mira=[x,MESA,z];quieto({inclina:p.x>-.4?.42:.16,ladea:-.03,fondo:p.x>-.4?.10:0});if((cu+=DT)>.085){cu=0;polvo(x+.03*(random()-.5),1.36,z+.03,2,{color:['#fff3cf','#f7e3a8','#fffaf0'],vel:.10,sube:-.5,cae:4.5,roza:.6,dur:.32,tam:.024,crece:1,alfa:1,forma:'aguja',ancho:.02,suave:false});if(random()<.4)suena('pizzaQueso',x,z,{fuerza:.42,tono:.9+.3*random()})}yield}
  p.queso=1}
 // Tres hojas de albahaca, puestas una a una y con mimo.
 function* hojas(p,n=3){S.paso='hojas';for(let i=0;i<n;i++){const a=i*2.2+.6+random()*.5,r=.035+.055*random(),x=p.x+r*cos(a),z=p.z+r*sin(a);let ya=false;S.mira=[x,MESA,z];yield* espera(.40,u=>{const s=suave(u/.55);quieto({inclina:.30,nuca:.04});lleva(dcha,mez(p.x-.18,x-.012,s),1.27-.12*s+.09*suave((u-.62)/.38),mez(p.z-.10,z-.10,s),-1.3,0,.25,.72);lleva(izda,p.x+.20,1.20,p.z-.12,-1.3,0,-.4,.3);if(!ya&&u>.58){ya=true;S.adorna?.(p,'albahaca',x,z);suena('pizzaPunado',x,z,{fuerza:.18,tono:1.6})}})}}
 // Se la lleva con la pala: la arrastra hasta la hoja y, media vuelta, al horno.
 const POSE_P=[-.70,1.105,-.92]
 function* aPala(p,desde=1){
  S.paso='pala';if(p.x>-.4){yield* palaFrente(p);return}const px=p.x,lx=px+.66;suelta(dcha);suelta(izda);yield* ve(lx,-1.02,-PI/2);const by=MESA+.018,bz=-.93;S.mira=[px,MESA,bz]
  yield* espera(.34,u=>{const s=suave(u);quieto({inclina:.10});conPala(px,by+.28*(1-s),bz,-PI/2)});suena('pizzaPala',px,bz,{fuerza:.6})
  const z0=p.z,y0=p.y;yield* espera(.44,u=>{const s=suave(u);p.z=mez(z0,bz,s);p.y=mez(y0,by+.004,s);p.x=px;conPala(px,by,bz,-PI/2);lleva(izda,p.x+.18,p.y+.06,p.z+.07,-1.4,0,.9,.3);quieto({inclina:.22*sin(PI*u)+.1,giro:-.2*s})})
  S.lleva=p}
 function* palaFrente(p){suelta(dcha);suelta(izda);yield* ve(p.x+.02,-1.04,0);const y=p.y;S.mira=[p.x,y,p.z];yield* espera(.30,u=>{const s=suave(u);quieto({inclina:.20*s});conPala(p.x,y+.16-.13*s,mez(-.46,-.40,s),0)});suena('pizzaPala',p.x,p.z,{fuerza:.7});yield* espera(.28,u=>{const s=suave(u);quieto({inclina:.20+.10*s});conPala(p.x,y+.010,mez(-.40,p.z,s),0,-.02);p.y=y+.016*s});yield* espera(.24,u=>{const s=suave(u);p.y=y+.016+.09*s;p.z=mez(TABLA[2],TABLA[2]-.06,s);conPala(p.x,p.y-.005,p.z,0);quieto({inclina:.30*(1-s)+.06})});S.lleva=p}
 // Si la suya aún se está haciendo cuando entra la tuya, le hace sitio: al rincón, lejos del fuego. Luego la saca de ahí.
 const RINCON=[BOCA[0]+.185,-2.46]
 function arrincona(p){const q=suya,x0=q.x,z0=q.z;return p!==q&&q.ve&&S.lleva!==q&&z0<-1.9?s=>{q.x=mez(x0,RINCON[0],s);q.z=mez(z0,RINCON[1],s);q.y=1.196}:()=>{}}
 S.arrincona=arrincona
 function* alHorno(p,T_=1){
  S.paso='alHorno';const a0=root.rotation.y,a1=-PI,x0=root.position.x,z0=root.position.z,x1=BOCA[0],z1=-1.03,D0=hypot(p.x-x0,p.z-z0),y0=p.y-.004;let t=0
  while(t<.72*T_){t+=DT;const u=suave(t/(.72*T_)),a=mez(a0>0?a0-TAU:a0,a1,u);root.position.x=mez(x0,x1,u);root.position.z=mez(z0,z1,u);root.rotation.y=a;S.camina=.5;const f=a,D=mez(D0,.36+.20*(1-u),u),X=root.position.x+sin(f)*D,Z=root.position.z+cos(f)*D,y=mez(y0,1.232,u)+(D0>.75?.20:.05)*sin(PI*u);conPala(X,y,Z,f);p.x=X;p.y=y+.004;p.z=Z;S.mira=[X,y,Z];quieto({inclina:.06});yield}
  S.camina=0;P.horno.aviva(.35);suena('pizzaHorno',BOCA[0],BOCA[2],{fuerza:.5});const z2=-2.20,zi=p.z,corre=arrincona(p)
  yield* espera(.62*T_,u=>{const s=suave(u);corre(suave((u-.35)/.6));const z=mez(zi,z2,s);root.position.z=mez(z1,-1.22,s);conPala(BOCA[0]+.05,1.214+.014*(1-s),z,-PI);p.x=BOCA[0]+.05;p.z=z;p.y=1.218+.014*(1-s);quieto({inclina:.30*s,fondo:.02*s,agacha:.5*s});S.mira=[BOCA[0],1.25,-2.1]}) // Se agacha a mirar: así el gorro le cabe en el arco.
  yield* espera(.20*T_,u=>{conPala(BOCA[0]+.05,1.205,mez(z2,z2+.10,u),-PI)});p.y=1.196;suena('pizzaPala',BOCA[0],BOCA[2],{fuerza:.7});yield* espera(.42*T_,u=>{const s=suave(u);root.position.z=mez(-1.22,-1.06,s);conPala(BOCA[0]+.05,1.205+.10*s,mez(z2+.10,-1.52,s),-PI);quieto({inclina:.3*(1-s),agacha:.5*(1-s)});S.mira=[BOCA[0],1.25,-2.1]});S.lleva=null}
 // Mientras se hace: se apoya en la pala, canta, se seca la frente, mira quién hay.
 const apoyado=(x=.98,z=-1.24)=>{pala.visible=true;pala.position.set(x+.02,1.52,z-.02);pala.rotation.set(-PI/2+.10,0,.05,'XYZ')}
 function* cuece(p,T_=4.2,meta=1){
  S.paso='cuece';const h0=p.hecho;yield* ve(.93,-1.14,.35);let t=0,cu=0,seca=random()<.5;if(cerca>.3&&random()<.5)S.di(elige(SUELTAS),{dur:2.2});suena(random()<.5?'pizzaSilba':'pizzaSilba2',.9,-1.1,{fuerza:.7})
  while(t<T_){t+=DT;const u=lim(t/T_);p.hecho=mez(h0,meta,u);for(const o of p.encima||[])o.hecho=p.hecho;apoyado(1.16,-1.20);lleva(izda,1.13,1.44,-1.12,-.6,0,-1.2,1,{fuera:1});const b=seca?sin(PI*lim((t-.9)/1.3)):0;if(b>.01){lleva(dcha,.86,1.80,-.98,.4,0,2.2,.6,{fuera:1.4,alza:.4});quieto({ladea:.05*b,nuca:.1*b,inclina:-.02})}else{lleva(dcha,.80,1.23,-1.10,.6,.6,1.6,.7,{fuera:1.6,alza:-.2});quieto({ladea:.045*sin(t*5.2),cadera:.10*sin(t*2.6),nuca:.05*sin(t*5.2)})}S.mira=cerca>.3?null:[-.2,1.3,2];if((cu+=DT)>.55){cu=0;if(p.hecho>.35)suena('pizzaChup',BOCA[0],BOCA[2],{fuerza:.35,tono:.8+.5*random()})}cara.tararea=1;yield}cara.tararea=0}
 function* saca(p){
  S.paso='saca';suelta(dcha);suelta(izda);yield* ve(BOCA[0],-1.05,-PI);S.mira=[BOCA[0],1.25,-2.1];P.horno.aviva(.5);const px=p.x,pz=p.z;yield* espera(.44,u=>{const s=suave(u);p.x=mez(px,BOCA[0]+.05,s);p.z=mez(pz,-2.10,s);root.position.z=mez(-1.05,-1.22,s);conPala(BOCA[0]+.05,1.225-.022*s,mez(-1.50,-2.18,s),-PI);quieto({inclina:.28*s,agacha:.5*s})});suena('pizzaPala',BOCA[0],BOCA[2],{fuerza:.8});p.y=1.208
  yield* espera(.56,u=>{const s=suave(u),z=mez(-2.18,-1.52,s),y=1.203+.05*s;root.position.z=mez(-1.22,-1.03,s);conPala(BOCA[0]+.05,y,z,-PI);p.x=BOCA[0]+.05;p.y=y+.004;p.z=z;quieto({inclina:.28*(1-s),agacha:.5*(1-suave((u-.70)/.30))})});S.vapor=1;S.lleva=p}
 // Del horno a donde toque, con la pala por delante. Al llegar, un tirón seco y la pizza se queda.
 function* trae(p,X=MARMOL[0],Z=MARMOL[2],Y=MESA+.006){
  S.paso='trae';const a0=-PI,lejosZ=Z>-.3,a1=lejosZ?-.35:-PI/2-.35,x1=lejosZ?X+.18:X+.60,z1=lejosZ?-1.02:-1.10,x0=root.position.x,z0=root.position.z;let t=0;const x_=p.x,y_=p.y,z_=p.z
  while(t<.86){t+=DT;const u=suave(t/.86),a=mez(a0,a1,u);root.position.x=mez(x0,x1,u);root.position.z=mez(z0,z1,u);root.rotation.y=a;S.camina=.6;const D=mez(.50,.62,u),f=mez(a0,atan2(X-x1,Z-z1),u),X1=root.position.x+sin(f)*D,Z1=root.position.z+cos(f)*D,y=mez(y_,Y+.17,u)+.05*sin(PI*u);conPala(X1,y,Z1,f);p.x=X1;p.y=y+.004;p.z=Z1;p.giro+=0;S.mira=[X1,y,Z1];quieto({inclina:.08});yield}
  S.camina=0;const X0=p.x,Z0=p.z,Y0=p.y,f=atan2(X-x1,Z-z1);yield* espera(.34,u=>{const s=suave(u);p.x=mez(X0,X,s);p.z=mez(Z0,Z,s);p.y=mez(Y0,Y+.03,s);conPala(p.x,p.y-.004,p.z,f,.05*s);quieto({inclina:.34*s})})
  yield* espera(.24,u=>{const s=u*u,l=.50*s;conPala(X-sin(f)*l,Y+.02+.02*s,Z-cos(f)*l,f,.06);p.y=mez(Y+.03,Y,suave(u*1.5));quieto({inclina:.34*(1-s)})});suena('pizzaPala',X,Z,{fuerza:.7});polvo(X,Y+.02,Z,4);S.lleva=null;pala.visible=false;yield* espera(.14,()=>{})}
 // Cras, cras, cras: tres pasadas y seis porciones.
 function* corta(p,vel=1){
  S.paso='corta';suelta(izda);suelta(dcha);yield* ve(p.x<-.4?PUESTO[0]+.02:FX,p.x<-.4?PUESTO[1]:FZ,0);rueda.visible=true;for(let i=0;i<3;i++){const a=p.giro*-1+i*PI/3;let ya=false;const dx=cos(a),dz=sin(a),s0=dz>0?1:-1;yield* espera(.20*vel,u=>{const L=-.20*s0,x=p.x+dx*L,z=p.z+dz*L;rueda.position.set(x,p.y+.02+.07*(1-u),z);rueda.rotation.set(0,-a,0);lleva(dcha,x-.13,p.y+.20+.05*(1-u),z-.06,-1.2,0,.5,.95);S.mira=[p.x,MESA,p.z];quieto({inclina:.26})})
   yield* espera(.26*vel,u=>{const L=mez(-.20,.20,suave(u))*s0,x=p.x+dx*L,z=p.z+dz*L;rueda.position.set(x,p.y+.014,z);rueda.rotation.set(0,-a,0);lleva(dcha,x-.13,p.y+.185,z-.06,-1.2,0,.5,.95);lleva(izda,p.x+.24,1.17,p.z-.10,-1.4,0,-.6,.2);quieto({inclina:.30+.05*sin(PI*u)});if(!ya&&u>.25){ya=true;suena('pizzaCras',p.x,p.z,{fuerza:.8,tono:.92+.12*random()})}});p.gajos.forEach(w=>{w.abre=.0022*(i+1)})}
  rueda.visible=false}
 // A la caja, se cierra y a la pila de los que se la llevan.
 function* alaCaja(p){
  S.paso='caja';const enF=p.x>-.4;yield* ve(enF?FX:PUESTO[0],enF?FZ:PUESTO[1],0);caja.visible=tapa.visible=true;let ang=2.0;const ponT=(x,y,z,a,g=0)=>{caja.position.set(x,y,z);caja.rotation.y=g;tapa.position.set(x-.22*cos(g),y+.047,z+.22*sin(g));tapa.rotation.set(0,g,a,'YXZ')}
  yield* espera(.55,u=>{const s=suave(u),y=mez(MESA+.42,MESA+.001,s);p.y=y+.010+.05*(1-s)*0;ponT(p.x,y,p.z,ang);p.y=max(MESA+.006,y+.008);lleva(dcha,p.x-.20,y+.07,p.z-.17,-1.3,0,.2,.6);lleva(izda,p.x+.23,y+.07,p.z-.17,-1.3,0,-.2,.6);quieto({inclina:.18+.1*s});S.mira=[p.x,y,p.z]});suena('pizzaCaja',p.x,p.z,{fuerza:.6})
  yield* espera(.52,u=>{const s=suave(u);ang=mez(2.0,0,s*s);ponT(p.x,MESA+.001,p.z,ang);lleva(dcha,p.x-.22+.40*cos(ang),MESA+.09+.40*sin(ang),p.z-.13,-1.3,0,.4,.2);quieto({inclina:.2,giro:-.1*(1-s)});if(u>.72)S.vapor=0});suena('pizzaCaja',p.x,p.z,{fuerza:.9,tono:.85});yield* espera(.22,u=>{lleva(dcha,p.x+.02,MESA+.075-.012*sin(PI*u),p.z-.10,-1.5,0,.2,.05)})
  p.ve=false;S.limpiaEncima(p);const X=p.x,Z=p.z,yp=MESA+S.cajas*.0475;yield* espera(.85,u=>{const s=suave(u),x=mez(X,PILA[0],s),z=mez(Z,PILA[2],s),y=mez(MESA+.001,yp,suave(u*1.4))+.09*sin(PI*u);ponT(x,y,z,0,.1*sin(S.cajas*1.9+1)*s);root.position.z=mez(enF?FZ:PUESTO[1],-.90,s);if(enF)root.position.x=mez(FX,-.60,s);lleva(dcha,x-.225,y+.03,z-.19,-1.45,0,-.1,.55);lleva(izda,x+.225,y+.03,z-.19,-1.45,0,.1,.55);quieto({inclina:.12+.50*s,fondo:.08*s});S.mira=[x,y,z]})
  suena('pizzaCaja',PILA[0],PILA[2],{fuerza:.5,tono:.8});apila(min(9,S.cajas+1));caja.visible=tapa.visible=false;yield* espera(.30,u=>{root.position.z=mez(-.90,PUESTO[1],suave(u));quieto({inclina:.5*(1-suave(u))});suelta(dcha);suelta(izda)})}
 function* limpia(T_=2.6){S.paso='limpia';bayeta.visible=true;let t=0;suena('pizzaSilba2',PUESTO[0],PUESTO[1],{fuerza:.6});while(t<T_){t+=DT;const a=t*5.4,x=MARMOL[0]+.17*sin(t*1.2)+.07*cos(a),z=MARMOL[2]+.05*sin(a);bayeta.position.set(x,MESA+.002,z);bayeta.rotation.y=a*.12;lleva(dcha,x-.01,1.135,z-.09,-1.5,0,.2,.05);lleva(izda,MARMOL[0]+.30,1.15,MARMOL[2]-.16,-1.5,0,-.4,.1);quieto({inclina:.30,ladea:.03*sin(a),giro:.05*cos(a)});S.mira=cerca>.4?null:[x,MESA,z];cara.tararea=.8;yield}cara.tararea=0;bayeta.visible=false}
 // Saluda, guiña y se pavonea. Lo que hace cuando ve a alguien, entre tarea y tarea.
 const libre=()=>{const h=root.position.x<-.25?izda:dcha,o=h===dcha?izda:dcha;return [h,o,h.s]}
 // Un punto en sus ejes (a su izquierda, arriba, delante) llevado a los del puesto, y la mano con sus dedos y su palma.
 const enSi=(h,x,y,z,F,Pa,g,o)=>{const c=cos(root.rotation.y),n=sin(root.rotation.y);lleva(h,root.position.x+x*c+z*n,y,root.position.z-x*n+z*c,...postura(F,Pa),g,o)}
 function* saluda(texto,T_=1.15){S.paso='saluda';S.mira=null;if(texto)S.di(texto,{dur:2.1});const [h,o,s]=libre();yield* espera(T_,(u,t)=>{const k=suave(min(1,4*u))*suave(min(1,5*(1-u)));quieto({ladea:-.05*s*k,nuca:-.04});enSi(h,s*(.335+.03*sin(t*13)),1.18+.32*k,.22,[s*(.12-.42*sin(t*13)),1,.05],[-s*.05,0,1],.03,{fuera:1.2,alza:-.3});suelta(o);cara.contenta=1;cara.risa=.6*k});cara.contenta=0;cara.risa=0;suelta(h)}
 // El beso de los dedos: «mua», perfecta.
 function* beso(){S.paso='beso';S.mira=null;const [h,o,s]=libre();suelta(o);yield* espera(1.0,u=>{const a=suave(u/.34),f=suave((u-.52)/.26);enSi(h,s*(.075+.19*f),mez(1.24,1.475,a)+.07*f,.325+.10*f,[mez(-.55,.25,f)*s,1,mez(-.30,.45,f)],[s*mez(-.2,-.1,f),mez(-.3,.5,f),mez(-1,.9,f)],.85*(1-f),{fuera:1.1,alza:-.5});quieto({nuca:-.08*a});cara.cierra=a*(1-f);cara.hincha=a*(1-f);cara.contenta=f*1.3;if(u>.5&&!S.fb){S.fb=true;suena('masaCoco',root.position.x,root.position.z,{fuerza:.35,tono:1.9})}});S.fb=false;cara.cierra=cara.hincha=cara.contenta=0;suelta(h)}
 // ── Cuando atiende ──
 const FX=FRENTE[0],FZ=-.955
 // De dónde sale la bola: se agacha bajo el mostrador y sube con ella. O levanta el gorro, y allí estaba.
 function* sacaBola(p,gorro){
  const pon_=()=>{p.ve=true;pizzas.entera(p);Object.assign(p,{abre:0,hecho:0,salsa:0,queso:0,k:.92,giro:random()*6,rx:0,rz:0,cae:0,onda:0,ex:1,ey:1,ez:1,semilla:random()*40})}
  if(gorro){const G=fig.gorro,y0=G.position.y;S.mira=null;let ya=false
   yield* espera(.95,u=>{const a=suave(u/.32),b=suave((u-.70)/.30),k=a*(1-b);G.position.y=y0+.20*k;G.rotation.z=-.085-.35*k;enSi(dcha,-.255-.02*k,1.60+.17*k,.05,[.25,1,.05],[1,-.1,0],.7,{fuera:1.3,alza:.2});if(u>.26&&!ya){ya=true;pon_();suena('masaSale',FX,FZ)}if(ya){const v_=suave((u-.40)/.30);v.set(0,.235,0).applyQuaternion(fig.cabeza.quaternion);fig.cabeza.getWorldPosition(w);const [hx,hy,hz]=[w.z-grupo.position.z,w.y,grupo.position.x-w.x];p.x=mez(hx,root.position.x,v_);p.y=mez(hy+.185,1.30,v_*v_);p.z=mez(hz,FZ+.36,v_);p.k=.80}enSi(izda,mez(.24,.05,suave((u-.42)/.2)),mez(1.45,1.22-SUELO+.262,suave((u-.42)/.26)),mez(.10,.33,suave((u-.40)/.25)),[-1,.2,.6],[-.1,1,0],.15);quieto({nuca:.10*k});cara.ceja=.8*k;cara.contenta=k})
   G.position.y=y0;G.rotation.z=-.085;cara.ceja=0;S.di(elige(['Ahí se mantiene calentita.','¿Qué? ¡Si está limpísimo!','El mejor sitio para que suba.']),{dur:2});S.gorro=(S.gorro||0)+1}
  else{let ya=false;yield* espera(.78,u=>{const k=suave(u/.42)*(1-suave((u-.52)/.46));quieto({agacha:.62*k,inclina:.55*k});if(u>.47&&!ya){ya=true;pon_();suena('masaBulto',FX,FZ);polvo(FX,.9,FZ+.3,5)}if(ya){p.x=root.position.x;p.y=1.30-.62*k;p.z=root.position.z+.34}enSi(dcha,-.08,1.20-.62*k-SUELO+.262,.32,[.5,.0,1],[.3,1,0],.2);enSi(izda,.08,1.20-.62*k-SUELO+.262,.32,[-.5,.0,1],[-.3,1,0],.2);S.mira=[FX,1.0,FZ+.4]})}
  p.y=1.30;p.k=.92}
 // La base de quien pide, delante de sus narices: bola, una vuelta por los aires, tomate y queso.
 function* prepara(p,{gorro=false}={}){
  yield* aparta();limpiaMano();yield* ve(FX,FZ,0);yield* sacaBola(p,gorro);S.paso='estira'
  yield* espera(.55,(u,t)=>{p.abre=.62*suave(u);p.k=mez(.92,.86,u);p.giro+=DT*9;p.y=1.31+.02*sin(t*22);p.x=root.position.x;p.z=root.position.z+.36;p.cae=.2*u;const a=t*11;punos(p,a*.4,p.y-.055);S.mira=[p.x,p.y,p.z];if((S.cu=(S.cu||0)+DT)>.17){S.cu=0;suena('pizzaPuno',p.x,p.z,{fuerza:.45,tono:1+.2*random()})}})
  yield* lanza(p,1,1.12);yield* posa(p,TABLA[0],TABLA[2],TABLA[1]);p.giro=Math.round(p.giro/(PI/3))*(PI/3);yield* salsa(p,1.35);yield* siembra(p,1.05);S.listo=true}
 // Apoyado en el mostrador, a ver qué haces.
 function* vigila(p){S.paso='vigila';while(true){const t=S.tv=(S.tv||0)+DT;S.mira=S.ojea||null;quieto({inclina:.46+.012*sin(t*1.7),ladea:.03*sin(t*.9)});cara.contenta=.6;cara.arquea=.25;enSi(dcha,-.30,1.115-SUELO+.262,.36,[.45,-.05,1],[.1,-1,0],.12,{fuera:1.2});enSi(izda,.30,1.115-SUELO+.262,.36,[-.45,-.05,1],[-.1,-1,0],.12,{fuera:1.2});yield}}
 // Un paso atrás y los brazos en jarras: el primer bocado es cosa tuya.
 function* aparte(){S.paso='aparte';suelta(dcha);suelta(izda);yield* ve(-.40,-1.14,.30);while(true){const t=S.tv=(S.tv||0)+DT;S.mira=S.ojea||null;quieto({ladea:.04*sin(t*1.3),nuca:-.04,inclina:.04});cara.contenta=1;cara.arquea=.5;enSi(dcha,-.235,1.10,.07,[1,-.55,.25],[0,-.4,-1],.3,{fuera:1.5,alza:-.2});enSi(izda,.235,1.10,.07,[-1,-.55,.25],[0,-.4,-1],.3,{fuera:1.5,alza:-.2});yield}}
 // Detrás de las tres, enseñándote la que señalas. No se mueve de la punta del cristal: más allá, la repisa del pan le cortaría la cara.
 function* ensena(){S.paso='ensena';let x0=null;while(true){const i=S.senala||0,V=P.vitrina[i],X=.50+.03*i;if(x0!==i){if(x0===null){suelta(dcha);suelta(izda)}x0=i;yield* ve(X,-1.02,.10+.10*i);continue}const t=S.tv=(S.tv||0)+DT,k=.5+.5*sin(t*2.4);S.mira=(t%4.2)<1.1?[V.x,V.y,V.z]:null;quieto({inclina:.05+.01*sin(t*2)+.05*i,ladea:.035*sin(t*1.2)-.03*i,giro:.14*i,lado:.03*i})
  if(!i){lleva(izda,V.x+.235,V.y+.055,V.z-.205,...postura([-.5,-.1,1],[-.3,-1,0]),.25,{fuera:1.1});lleva(dcha,V.x-.235-.02*k,V.y+.085+.02*k,V.z-.20,...postura([.75,.05,1],[.15,1,.25]),.05,{fuera:1.1})}
  else{lleva(izda,min(X+.62,V.x-.13)+.02*k,V.y+.30+.022*k,V.z-.20,...postura([.75,-.35,.55],[-.1,.9,.45]),.05,{fuera:1.2,alza:-.35});lleva(dcha,X-.24,V.y+.10,V.z-.24,...postura([.6,-.2,1],[-.1,-1,.1]),.2,{fuera:1.1})}yield}}
 // Del cristal a tu mano: despega la porción y te la pasa por encima.
 function* despacha(i,al){S.paso='despacha';const V=P.vitrina[i];S.mira=null;yield* ve(V.x,-1.0,0);yield* espera(.26,u=>{quieto({inclina:.30*suave(u)});lleva(dcha,V.x,V.y+.16-.06*suave(u),V.z-.10,...postura([0,-.6,1],[0,-1,-.6]),.6)});al(0);yield* espera(.60,u=>{al(suave(u));quieto({inclina:.30+.10*suave(u)});if(S.sigue)lleva(dcha,S.sigue[0],S.sigue[1]-.02,S.sigue[2]-.10,...postura([0,0,1],[0,1,.1]),.35)});al(1);suelta(dcha);yield* espera(.2,()=>quieto())}
 S.tareas={prepara,vigila,aparte,ensena,despacha,sacaBola,espera,ve,coge,harina,amasa,estira,lanza,posa,salsa,siembra,hojas,aPala,alHorno,cuece,saca,trae,corta,alaCaja,limpia,saluda,beso}
 S.ayuda={lleva,suelta,quieto,cara,punos,apoyado,enSi}
 // Lo de cada día. Se puede dejar a medias y seguir por donde iba la pizza.
 function* jornada(){
  const p=suya;while(true){
   // Las cajas se las van llevando; pero no delante de ti, que desaparecerían.
   if(S.cajas>=5&&(lejos>45||M&&!M.enPantalla(grupo.position.x,grupo.position.z,1.4)))apila(2)
   if(S.cajas>=9){yield* limpia(4);yield* beso();continue}
   if(!p.ve){yield* coge(p);yield* harina(p)}
   if(p.abre<.12)yield* amasa(p,cerca>.5?4:6);if(p.abre<.6)yield* estira(p)
   if(p.abre<.99)yield* lanza(p,cerca>.4?3:2,cerca>.4?1.08:1);if(p.y>MESA+.03&&p.z>-1.4)yield* posa(p)
   if(p.salsa<.99)yield* salsa(p);if(p.queso<.99)yield* siembra(p);if(!p.encima?.length&&p.hecho<.1)yield* hojas(p)
   if(p.hecho<.98){if(p.z>-1.5){yield* aPala(p);yield* alHorno(p)}yield* cuece(p,5.2,1)}
   if(p.z<-1.4)yield* saca(p);if(S.lleva===p)yield* trae(p);if(!p.gajos[0].abre){yield* corta(p);if(random()<.6)yield* beso()}
   yield* alaCaja(p);yield* limpia()}}
 S.jornada=()=>{limpiaMano();aparca();guion=jornada()};S.jornada0=jornada
 // Cambia de guion sin que nada se quede en el aire.
 function limpiaMano(){for(const o of [pala,cazo,rueda,bayeta,caja,tapa])o.visible=false;S.camina=0;for(const k in cara)cara[k]=0;S.fh=S.fb=false;suelta(dcha);suelta(izda);quieto()}
 function aparca(){const p=suya;if(!p.ve)return;p.ex=p.ey=p.ez=1;p.rx=p.rz=p.onda=0;p.cae=0;if(p.z<-1.4&&p.hecho<.98)return;if(p.z<-1.4&&S.lleva!==p)return;S.lleva=null;p.x=MARMOL[0];p.y=MESA+(p.hecho>.9?.006:0);p.z=MARMOL[2]}
 // Deja lo que tenga a un lado, sin prisa pero sin pausa: vale para interrumpirle en cualquier momento.
 function* aparta(){const p=suya;if(!p.ve||p.z<-1.4&&S.lleva!==p){limpiaMano();return}const x0=p.x,y0=p.y,z0=p.z,rx=p.rx,rz=p.rz,c0=p.cae;S.lleva=null;for(const o of [cazo,rueda,bayeta])o.visible=false;const enCaja=caja.visible;yield* espera(y0>MESA+.05?.42:.12,u=>{const s=suave(u);p.x=mez(x0,MARMOL[0],s);p.z=mez(z0,MARMOL[2],s);p.y=mez(y0,MESA,s);p.rx=rx*(1-s);p.rz=rz*(1-s);p.cae=c0*(1-s);p.onda=0;lleva(dcha,p.x-.14,p.y+.07,p.z-.1,-1.4,0,.3,.2);lleva(izda,p.x+.14,p.y+.07,p.z-.1,-1.4,0,-.3,.2)});pala.visible=false;if(enCaja){caja.visible=tapa.visible=false;p.ve=false}p.ex=p.ey=p.ez=1}
 S.aparta=aparta;S.limpiaMano=limpiaMano;S.aparca=aparca
 // Quien manda: hacer.js y regalo.js le dan un guion propio.
 S.haz=g=>{guion=g};S.libre=()=>{S.jornada()};S.guion=()=>guion
 let visto=0,hola=0,guino=0,huele=0,tarima=0;S.guinyo=()=>{if(guino<=0&&cerca>.3){guino=.5}}
 const st={detalle:1,lookYaw:0,lookPitch:0,action:'idle',grounded:true,speed:0,sereno:true,agarre:[0,0],encargo:null}
 const CAB=1.62
 S.conecta=(k,m)=>{K=k;M=m}
 // Lo que Tito pone encima cae de verdad y se queda pegado a su pizza.
 S.adorna=(p,tipo,x,z)=>{const c=cos(p.giro),n=sin(p.giro),dx=(x-p.x)/p.k,dz=(z-p.z)/p.k,X=dx*c-dz*n,Z=dx*n+dz*c,g=(atan2(Z,X)+TAU)%TAU;(p.encima||=[]).push(P.sueltos.echa(tipo,X,altura(hypot(X,Z),p)+.001,Z,0,0,0,{de:p,gajo:floor(g/(TAU/6)),rx:.25*(random()-.5),rz:.25*(random()-.5),k:1.1,quieto:true}))}
 S.limpiaEncima=p=>{for(const o of p.encima||[]){const i=P.sueltos.L.indexOf(o);if(i>=0)P.sueltos.L.splice(i,1)}p.encima=null}
 S.tick=(t,dt,p,camera,d)=>{
  dt=min(dt,.05);DT=dt*(S.prisa||1);S.dt=DT;lejos=d;S.lejos=d
  const lx=p?p.z-grupo.position.z:0,lz=p?grupo.position.x-p.x:9,dp=hypot(lx-root.position.x,lz-root.position.z);cerca+=((dp<6.2&&lz>.2?1:0)-cerca)*(1-exp(-2.5*dt));S.cerca=cerca
  if(!guion)guion=jornada();if(S.pausa!==true){const g=guion;if(g.next().done&&guion===g)guion=null}
  // Al verte llegar levanta la mano sin dejar la faena, y a la tercera ya se sabe tu nombre.
  if(cerca<.1)visto=max(0,visto-dt);if(cerca>.55&&visto<=0&&!P.ocupado&&K&&!K.activo&&/^(amasa|estira|salsa|queso|hojas|cuece|limpia)$/.test(S.paso)){hola=1.4;visto=45;const n=K.partida.masa?.v||0;S.di(elige(n>1?HOLAS3:HOLAS).replace('{n}',K.nombre()),{dur:2.2});S.guinyo()}
  if(hola>0){hola-=dt;const k=suave((1.4-hola)*5)*suave(hola*5),w_=sin((1.4-hola)*13);if(hola>.25)enSi(izda,.335+.03*w_,1.18+.32*k,.22,[.12-.42*w_,1,.05],[-.05,0,1],.03,{fuera:1.2,alza:-.3});cara.contenta=max(cara.contenta||0,k)}
  // Las manos y el cuerpo persiguen lo que se les pide: nunca saltan.
  for(const h of MANOS){const m=h.m,k=1-exp(-h.ritmo*dt);if(m.k>.5&&h.k<.05){for(const n of ['x','y','z','rx','ry','rz','g'])h[n]=m[n]}h.k+=((m.k>.5?1:0)-h.k)*(1-exp(-9*dt));for(const n of ['x','y','z','rx','ry','rz','g','fuera','alza','frente'])h[n]+=(m[n]-h[n])*k}
  for(const n in cuerpo)cuerpo[n]+=(metaC[n]-cuerpo[n])*(1-exp(-12*dt))
  // Para enseñar lo del cristal se sube a su tarima: si no, la barra de arriba le cruza el bigote.
  tarima+=((/^(ensena|despacha)$/.test(S.paso)&&S.camina<.4?.13:0)-tarima)*(1-exp(-7*dt));root.position.y=SUELO+tarima
  const a=root.rotation.y,c=cos(a),s=sin(a);grupo.updateWorldMatrix(true,false);root.getWorldPosition(pies);boca.eyes=1.52+(S.globo||0)
  // A dónde mira: a su faena o, si no tiene dicho nada, a quien se acerque.
  let mx,my,mz;if(S.mira)[mx,my,mz]=S.mira;else if(p&&dp<7.5&&lz>0){mx=lx;my=p.y+1.22;mz=lz}else{mx=root.position.x+.6*sin(t*.31);my=1.5;mz=2.4}
  const dx=mx-root.position.x,dz=mz-root.position.z,yaw=vuelta(atan2(dx,dz)-a),alto=root.position.y+CAB-.05;st.lookYaw=lim(yaw,-1.15,1.15);st.lookPitch=lim(atan2(alto-my,max(.25,hypot(dx,dz)-.12)),-.5,.62)
  st.detalle=d<14?1:d<26?.4:.2;st.speed=S.camina;st.action=boca.orden.accion==='talk'?'talk':'idle';st.agarre[0]=dcha.k>.3?dcha.g:.12;st.agarre[1]=izda.k>.3?izda.g:.12;guino=max(0,guino-dt)
  S.camina=0
  st.encargo=enc;Object.assign(enc,cuerpo);enc.cara=cara;cara.sesga=guino>0?1.6*sin(PI*lim(guino/.5)):0;cara.cierra=max(cara.cierra||0,guino>0?.5*sin(PI*lim(guino/.5)):0)
  actor.update(t,dt,st);if(guino<=0&&S.paso!=='beso')cara.cierra=0
  // Cuando huele a pizza recién hecha, el bigote se le va solo.
  huele+=((/^(saca|trae|corta|beso|vigila|espia)$/.test(S.paso)?1:0)-huele)*(1-exp(-4*dt));const bi=huele*max(0,sin(t*1.7))**2;fig.bigote.rotation.z=.050*bi*sin(t*27);fig.bigote.scale.set(1+.05*bi*sin(t*27+1),1,1);bolas.tick(dt)}
 const rm={x:0,y:0,z:0},enc={mano:s=>{const h=s<0?dcha:izda;if(h.k<.01)return null;const a=root.rotation.y,c=cos(a),sn=sin(a),dx=h.x-root.position.x,dz=h.z-root.position.z,o=s<0?md:mi;o.k=h.k;o.x=dx*c-dz*sn;o.y=h.y-root.position.y;o.z=dx*sn+dz*c;o.rx=h.rx;o.ry=h.ry;o.rz=h.rz;o.fuera=h.fuera;o.alza=h.alza;o.frente=h.frente;return o}},md={forma:'libre'},mi={forma:'libre'}
 return S}
export {SUELTAS,HOLAS,HOLAS3,NOMBRE}
