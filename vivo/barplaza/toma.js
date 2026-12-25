// Lo que haces tú en la barra: coger el vaso al vuelo, tirar de la palanca, sorber, soplar, morder, pinchar, escupir
// el hueso y encestar la servilleta. Cada cosa es un modo con las mismas piezas: `entra`, `tick`, `pulsa`, `suelta`, `sale`.
// Con una sola tecla o un dedo se puede todo; hacerlo regular también tiene su gracia.
import * as T from 'three'
import {barra,SUELO,BATE} from '../../barplaza-planta.js'
import {elige} from './memoria.js'
const {sin,cos,PI,min,max,abs,exp,random,hypot,tan}=Math,H=PI/2,A=barra.alto,lim=(v,a,b)=>max(a,min(b,v)),suave=u=>(u=lim(u,0,1))*u*(3-2*u),mez=(a,b,k)=>a+(b-a)*k,hacia=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt))
export const RIEL=SUELO+.202   // el reposapiés: de puntillas ahí se llega a todo
const CESTA=[-4.45,SUELO+.37,4.28]
export function crearToma(X,B){
 const {K,M,cosas}=X,{conchi,ramon,paco,julian}=X.gente,{vj,v0,yo}=B,{vasos,espuma,charco,humos,chorros}=vj,{gran}=cosas,I=cosas.I,son=(id,q,o)=>X.suena(id,q,o)
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Quaternion(),yoQ=()=>X.yo||[-4.04,.85,v0]
 // La boca de quien juega, en las medidas del local.
 const boca=(v=new T.Vector3())=>I.worldToLocal(K.player.head.localToWorld(v.set(0,-.128,.232)))
 const dice=(o,L,op)=>{if(X.t-(B.dicho||-9)<1.1&&!op?.ya)return;B.dicho=X.t;o.di(Array.isArray(L)?elige(L):L,{dur:1.8,...op})}
 const motas=(q,o)=>X.motas(q,o)
 // Una mano que acompaña a una cosa: en qué punto de ella se coge, contando desde su sitio.
 const en=(o,du,dy,dv)=>()=>{const p=o.position;return [p.x+du,p.y+dy,p.z+dv]}
 // El dibujo del tiro: unos puntos hasta donde caerá.
 const tiro=(de,a_,alto)=>u=>[mez(de[0],a_[0],u),mez(de[1],a_[1],u)+alto*4*u*(1-u),mez(de[2],a_[2],u)]
 const apunta=f=>{const m=vj.puntos;m.visible=!!f;if(!f)return;for(let i=0;i<10;i++){const p=f((i+1)/11);m.setMatrixAt(i,vj.pon(p[0],p[1],p[2],0,0,0,.0075*(1.05-.055*i)))}m.instanceMatrix.needsUpdate=true}
 // La fuerza sube y baja mientras se aguanta: se suelta cuando convenga.
 const vaiven=t=>{const f=(t/.95)%2;return f<1?f:2-f}

 // ── El vaso que viene por la barra ──
 function vuelo(o){
  const g=o.g.position;let vel=3.35,fase='viene',t=0,mano=-9,freno=0,lento=false;const pista=v=>-3.27-.38*suave((v+1.70)/1.75)
  const m={n:'vuelo',get fase(){return fase},hecho:false,cam:()=>fase==='cogido'?[[-3.68,1.50,v0-.76],[-3.88,1.42,v0],52,6]:fase==='ramon'?[[-3.50,1.56,v0+.08],[-3.90,1.33,2.52],47,9]:B.sigue(min(g.z,v0+.1)),
   entra(){M.ojoNuevo=true;yo.mira(-3.0,.45);yo.lleva(0,()=>[-3.70+.02*sin(X.t*9),A+.17,v0+.17],'vaso',{dur:.25});yo.vista=()=>[g.x,g.y+.08,g.z];yo.D.ceja=.6;yo.D.pasma=.15},
   pulsa(){if(fase!=='viene'||X.t-mano<.34)return;mano=X.t;const d=v0-g.z;if(d>.78){son('nudillos',[-3.66,A,v0],{fuerza:.5});yo.lleva(0,[-3.67,A+.055,v0+.05],'vaso',{dur:.07});dice(conchi,['¡Aún no!','¡Espera, espera!'],{dur:.9})}else if(d>-.17)coge(d>.27)},
   tick(dt){t+=dt;const s=g.z
    if(fase==='viene'||fase==='pasa'){vel*=exp(-.5*dt);g.z+=vel*dt;g.x=pista(g.z);g.y=A;o.g.rotation.y+=vel*1.7*dt;if(random()<dt*20)motas([g.x,A+.004,g.z],{n:1,color:'#ffffff',vel:.1,sube:.05,cae:.3,dur:.35,tam:.006})
     if(mano>0&&X.t-mano>.34){mano=-9;yo.lleva(0,()=>[-3.70,A+.17,v0+.17],'vaso',{dur:.15})}
     if(!lento&&v0-g.z<.80&&!K.prefs.quieto){lento=true;M.camaraLenta(.42,.42)}
     // La mano que ya esperaba también vale: choca, salpica y se queda.
     if(fase==='viene'&&mano>0&&v0-g.z<.10)coge(true)
     if(fase==='viene'&&v0-g.z<-.17){fase='pasa';yo.D.pasma=.7;yo.lleva(0,[-3.66,A+.05,v0+.34],'vaso',{dur:.12});dice(conchi,['¡Que se va, que se va!','¡Ramon!'],{dur:1,ya:true,clase:'grito'});ramon.lleva(1,[-3.66,A+.065,2.44],{f:[.35,-.10,.92],n:[-.95,0,-.2],agarre:.5},{dur:.22})}
     if(fase==='pasa'&&g.z>2.36){fase='ramon';t=0;g.z=2.36;son('bar:agarra',[-3.66,1.1,2.4],{fuerza:.9});o.liq.mece(1.4,1.5);M.golpe(.006);dice(ramon,['Hoy también.','Aquesta m’ha vist jove.','Uno.'],{ya:true,dur:1.5})}}
    else if(fase==='ramon'){// Ni ha levantado la vista del diario. Lo devuelve despacio.
     if(t>.95){g.z=mez(2.36,v0,suave((t-.95)/.70));g.x=-3.65;if(t-dt<=.95){son('bar:roza',[-3.65,1.1,2],{fuerza:.5,tono:.86});X.luego(.5,()=>X.gente.agarra())}if(t>=1.66)coge(false,true)}}
    else if(fase==='cogido'){freno+=dt;g.z=hacia(g.z,v0,9,dt);g.x=hacia(g.x,-3.66,9,dt);if(freno>.80)m.hecho=true}
    B.pista(fase==='viene'?'toca':null,dt,.15)},
   sale(){yo.D.ceja=0;yo.D.pasma=0;yo.D.risa=0;yo.vista=null}}
  function coge(tarde,facil){fase='cogido';freno=0;if(facil)M.ojoNuevo=true;yo.lleva(0,en(o.g,.0,.066,.045),'vaso',{dur:.05});son('bar:agarra',[g.x,A,g.z],{fuerza:facil?.5:1});o.liq.mece(facil?.5:1.5,1.55);M.golpe(facil?.003:.011);yo.D.pasma=0;yo.D.risa=.5
   if(tarde){o.liq.nivel-=.10;son('bar:rebosa',[g.x,A,g.z],{fuerza:.35});motas([g.x,A+.14,g.z],{n:14,color:[B.color(o),'#ffffff'],vel:.7,sube:1.3,cae:5,dur:.5,tam:.010,suave:0,dir:[0,.4]});charco.pon(g.x+.03,g.z+.05,B.color(o));charco.k=max(charco.k,.32);dice(conchi,['¡Uy, el salpicón!','¡Casi me la bautizas!'],{ya:true})}
   else if(!facil){B.cogidos=(B.cogidos||0)+1;motas([g.x,A+.12,g.z],{n:12,color:['#ffffff','#fff3c4'],vel:.6,sube:.9,cae:4,dur:.35,tam:.008,suave:0});dice(B.cogidos%3===2?paco:conchi,B.cogidos>2?['¡Otra! ¡Vaya manos!','¡Olé, olé y olé!','¡Que venga más deprisa!']:['¡Toma reflejos!','¡Olé!','¡Ni en el circo!'],{ya:true,clase:'grito'})}}
  return m}

 // ── Con pajita: aguantar es sorber; hacia abajo, soplar ──
 function pajita(o){
  const g=o.g.position,gr=o.tipo==='granizado',V=gr?.25:.20;let k=0,z=0,ruido=0,fin=0,seguido=0,frio=0,helada=0,avisos=0,sopladas=0,wy=0,al=0,sale_=false;const x0=g.x,y0=g.y,z0=g.z,m={n:'pajita',hecho:false,cam:()=>helada>0?[[-3.16,1.55,v0-.46],[-3.92,1.48,v0+.02],42,7]:z>.4?[[-3.18,1.47,v0-.44],[-3.80,1.29,v0-.01],41,3.4]:[[-3.14,1.52,v0-.50],[-3.86,1.34,v0-.01],44,3.6],
   entra(){yo.lleva(0,en(o.g,.0,.056,.040),'vaso',{dur:.22});yo.lleva(1,[-3.695,A+.012,v0-.25],'barra',{dur:.3});B.explica(['sorber','soplar']);X.luego(.9,()=>{if(B.modoDe===m)dice(ramon,gr?['Bebe despacio, que da punxada.','Despacito, que luego vienen los lloros.']:['Con pajita sabe mejor.','La de verdad, la de xufa.'],{dur:1.7})})},
   tick(dt){
    const N=o.liq.nivel,sorbe=B.E.man&&!B.E.sopla&&helada<=0&&N>.0004,sopla=B.E.sopla&&helada<=0&&N>.04;k=hacia(k,sorbe?1:0,sorbe?11:7,dt);z=hacia(z,sopla?1:0,sopla?9:6,dt);const pega=max(k,z);wy=hacia(wy,(B.E.man||B.E.sopla)?1:.35,6,dt)
    // El vaso, en las dos manos y un poco en el aire; el cuerpo va a la pajita, no al revés: así beben los niños.
    al=hacia(al,helada>0||sale_?0:1,helada>0?16:9,dt);g.set(mez(x0,-3.715,al),mez(y0,A+.034+.004*sin(X.t*2.1),al),mez(z0,v0,al));o.sombra.visible=al<.2
    yo.Q.inclina=.20+.11*wy+.03*sin(X.t*2);yo.Q.nuca=.10+.12*wy;yo.D.hincha=1.25*z;yo.D.redonda=helada>0?0:max(k,z,.55);yo.D.aprieta=helada>0?1:0;yo.D.ceja=.35*k+.6*z-(helada>0?1:0);yo.D.cierra=helada>0?1:N<.12&&k>.4?.45:0;yo.D.contenta=pega>.3||helada>0?0:.6;yo.vista=()=>[g.x,g.y+.10,g.z]
    // La pajita llega a los labios en cuanto se sorbe o se sopla.
    boca(a);o.g.updateWorldMatrix(true,false);b.copy(a);o.g.worldToLocal(I.localToWorld(b));o.pajita(B.E.man||B.E.sopla||pega>.12||true?b:null);o.paja.u.uJugo.value=hacia(o.paja.u.uJugo.value,sorbe?1:.10,sorbe?9:5,dt);o.paja.u.uTinta.value.set(B.color(o))
    if((ruido-=dt)<0){if(sorbe){const fondo=N<.13;ruido=fondo?.86:.53;son(fondo?'bar:fondo':'bar:sorbo',[g.x,1.3,g.z],{tono:fondo?1:1+.45*(1-N),fuerza:fondo?1.1:.9});if(fondo&&!fin){fin=1;X.gente.R.fijo=1;for(const p of [ramon,conchi])p.mirar=()=>[yoQ()[0],1.45,yoQ()[2]];X.luego(.9,()=>{dice(ramon,['Se ha acabado. Creo.','¿Falta mucho, el concierto?','Ya. Ya está.'],{ya:true});X.gente.R.fijo=0})}}
     else if(sopla){ruido=.40;son('bar:burbuja',[g.x,1.2,g.z],{tono:1.15-.35*min(1,espuma.k),fuerza:1})}}
    if(sorbe){const v=N<.12?.055:V*(gr?1+.35*min(1,seguido):1);o.liq.nivel=max(0,N-v*dt);seguido+=dt;o.liq.mece(.02,random()*6);if(gr)frio+=dt*(seguido>1.1?.55:.16)}else{seguido=max(0,seguido-dt*2);frio=max(0,frio-dt*.30)}
    // Soplar: pompas, más pompas, y al final por fuera.
    o.liq.burbujas=max(z,gr?0:.0);if(sopla){sopladas+=dt;espuma.k=min(1.6,espuma.k+dt*(espuma.k<.7?.62:.42));o.liq.mece(.10,random()*6);if(espuma.k>.98){if(!m.lleno){m.lleno=true;son('bar:rebosa',[g.x,1.2,g.z]);M.golpe(.005);dice(conchi,['¡Que me lo pones todo perdido!','¡Niágara! ¡Se sale, se sale!','¡Para, para, que lo acabo de fregar!'],{ya:true,clase:'grito'});yo.D.risa=.9;charco.pon(-3.64,g.z+.03,B.color(o))}o.liq.nivel=max(.04,o.liq.nivel-dt*.10);charco.k=min(1,charco.k+dt*.50)}}
    else{espuma.k=max(0,espuma.k-dt*(espuma.k>.6?.42:.30));if(m.lleno&&espuma.k<.5){m.lleno=false;yo.D.risa=0;B.bayeta(g.z)}}
    espuma.tinta(gr?colr.set(B.tinte).lerp(col2.set('#ffffff'),.55):'#fffaf0');espuma.avanza(dt,o);if(gr)vj.montea(o,dt)
    // ── El pinchazo ──
    if(gr){B.escarcha(max(0,frio-.45)*.9+(helada>0?1:0));if(frio>1&&helada<=0){helada=2.6;frio=0;seguido=0;son('bar:pinchazo',[g.x,1.5,g.z]);M.golpe(.016);yo.lleva(0,()=>{boca(a);return [a.x-.085,a.y+.055,a.z+.200]},'cara',{dur:.16});yo.lleva(1,()=>{boca(a);return [a.x-.085,a.y+.055,a.z-.200]},'cara',{dur:.18});avisos++;dice(avisos>1?ramon:conchi,avisos>1?['Te lo he dicho.','I tant que sí.']:['¡La lengua al paladar, corre!','¡El pinchazo! ¡Lengua arriba!'],{ya:true})}
     if(helada>0){// Aguantar es apretar la lengua contra el paladar: se pasa antes.
      helada-=dt*(B.E.man?2.1:1);yo.Q.tuerce=.10*sin(X.t*24)*min(1,helada);yo.Q.nuca=.34;yo.Q.inclina=.30;if(helada<=0){B.escarcha(0);yo.Q.tuerce=0;son('bar:frio',[g.x,1.5,g.z]);humos.boca.malla.position.set(0,0,0);m.vaho=.7;yo.D.contenta=1;yo.lleva(0,en(o.g,.0,.056,.040),'vaso',{dur:.3});yo.lleva(1,[-3.695,A+.012,v0-.25],'barra',{dur:.34})}}
     m.vaho=max(0,(m.vaho||0)-dt);boca(a);humos.boca.malla.position.copy(a);humos.boca.avanza(dt,m.vaho>0?.9:0,[.8,0])}
    if(o.liq.nivel<=.002&&!B.E.man||o.liq.nivel<=.0005)m.hecho=helada<=0
    if(helada<=0)B.pista(N>.96?'manten':null,dt,.8)},
   *sale(){sale_=true;B.explica(null);B.escarcha(0);let t=0;yield dt=>{t+=dt;al=hacia(al,0,14,dt);g.set(mez(x0,-3.715,al),mez(y0,A+.034,al),mez(z0,v0,al));return t>.24};g.set(x0,y0,z0);o.sombra.visible=true;son('bar:clonc',[x0,y0,z0],{fuerza:.8,tono:1.1});o.paja.u.uJugo.value=0;espuma.limpia();humos.boca.avanza(9,0);X.gente.R.fijo=0;conchi.mirar=ramon.mirar=null;for(const n of ['hincha','aprieta','ceja','cierra','risa','redonda'])yo.D[n]=0;yo.D.contenta=.7;yo.Q.tuerce=0;yo.bajaTodo();yo.vista=null}}
  return m}

 // ── La granizadora: de puntillas en el reposapiés, y a tirar de la palanca ──
 function palancas(o){
  const g=o.g.position,DV=.105,SAL=[[-3.505,1.276,.30-DV],[-3.505,1.276,.30+DV]],col=['#f7df45','#f05a78'];let i=0,t=0,cual=-1,ocio=0,ruido=0,ha=[0,0],lista=false,derrama=0,avisado=false,mano='vaso'
  // De puntillas en el escalón, se corre de lado hasta tener el pomo delante de la mano derecha.
  const sitio=n=>.30+(n?DV:-DV)-.17
  const m={n:'palancas',hecho:false,cam:()=>m.va===2?[[-3.02,1.66,v0-.66],[-3.88,1.46,v0-.02],52,4]:m.va?[[-3.60,1.55,1.24],[-3.68,1.32,.12],47,4]:null,
   *entra(){yo.lleva(0,en(o.g,.0,.056,.036),'vaso',{dur:.22});yield .24;B.suelto(function*(){yield .46;if(B.modoDe===m){m.va=1;M.ojoNuevo=true}}());son('bar:vaso',[-3.6,1.1,.9],{fuerza:.4,tono:.8})
    // Baja del taburete con el vaso en la mano.
    let u=0;const x=g.x,z=g.z;yo.baja(1);B.suelto(dt=>{if(B.modoDe!==m)return true;u=min(1,u+dt/.54);const w=suave(u);g.set(mez(x,-3.505,w),mez(A,A+.0225,w)+.16*4*w*(1-w),mez(z,.30-DV,w));return u>=1});yield* B.salta([-3.985,RIEL,sitio(0),0],.50,.16);yield()=>u>=1;son('bar:clonc',g.toArray(),{fuerza:.5,tono:.8})
    yo.lleva(1,()=>[-3.695,A+.012,X.uv[1]-.17],'barra',{dur:.22});lista=true;B.explica(['limon','fresa'])},
   lado(d){i=d>0?1:0},
   tick(dt){if(!lista)return;t+=dt
    // Cada mitad de la pantalla es una palanca; con una sola tecla, la que tengas delante. Primero va el vaso y luego la mano al pomo.
    const E=B.E,p=E.izq?0:E.der?1:E.man?(E.dedo?(E.x<0?0:1):i):-1,z1=.30+(i?DV:-DV);if(p>=0)i=p;yo.vista=()=>[g.x,g.y+.08,g.z]
    if(abs(g.z-z1)>.004){if(mano!=='vaso'){mano='vaso';yo.lleva(0,en(o.g,.0,.056,.036),'vaso',{dur:.13});son('bar:roza',g.toArray(),{fuerza:.35,tono:1.2})}else if(yo.H[0].t>.95)g.z+=lim(z1-g.z,-dt*.95,dt*.95)}
    else if(mano!=='pomo'){mano='pomo';yo.lleva(0,()=>cosas.pomo(i),'agarra',{dur:.15,alto:.02})}
    const tira=p>=0&&mano==='pomo'&&yo.H[0].t>.95?p:-1;if(tira!==cual){if(tira>=0){ocio=0;son('bar:palanca',SAL[tira])}else son('bar:palanca',SAL[cual],{fuerza:.5,tono:1.2});cual=tira}
    // El cuerpo sigue a la palanca, que pesa.
    const [px,pz]=X.enBar(-3.985,sitio(i));K.p.x=hacia(K.p.x,px,7,dt);K.p.z=hacia(K.p.z,pz,7,dt);yo.mira(X.uv[0]+.96,X.uv[1]+.26)
    for(const n of [0,1])gran.tira[n]=hacia(gran.tira[n],n===cual?1:0,n===cual?15:10,dt);cosas.ponPalancas()
    const c0=[chorros.limon,chorros.fresa];for(const n of [0,1]){const abre=gran.tira[n]>.45&&n===cual,va=c0[n].avanza(dt,abre,a.set(...SAL[n]),b.set(g.x,g.y+o.nivelY+.004,g.z));if(abre&&va){o.liq.nivel=min(1.02,o.liq.nivel+dt*.44);ha[n]+=dt;gran.nivel[n]=max(.25,gran.nivel[n]-dt*.028);vj.monte.userData.k=min(1.5,(vj.monte.userData.k||0)+(o.liq.nivel>.88?dt*1.15:0));o.liq.mece(.08,random()*6);vj.monte.material.color.lerp(c.set?colr.set(col[n]):colr,min(1,dt*6))}}
    if(cual>=0&&(ruido-=dt)<0){ruido=.30;son('bar:hielo',SAL[cual],{tono:1+.4*o.liq.nivel})}
    const s=ha[0]+ha[1]||1;colr.set(col[0]).lerp(col2.set(col[1]),ha[1]/s);B.tinte=`#${colr.getHexString()}`;if(m.pri==null&&cual>=0)m.pri=cual;const pri=m.pri??-1;if(pri>=0)o.liq.tinta(ha[1-pri]>.12?col[1-pri]:col[pri],col[pri]);o.cristal.material.vaho.value=min(1,o.liq.nivel*1.4);vj.montea(o,dt)
    if((vj.monte.userData.k||0)>1.18){derrama+=dt;if(!avisado){avisado=true;dice(conchi,['¡Que se sale, que se sale!','¡Suelta, suelta la palanca!'],{ya:true,clase:'grito'});son('bar:rebosa',g.toArray(),{fuerza:.7})}if(random()<dt*26)motas([g.x-.03,g.y+o.h,g.z],{n:1,color:col[max(0,cual)],vel:.25,sube:.2,cae:5,dur:.6,tam:.016,suave:0});charco.pon(g.x-.04,.30,B.tinte);charco.k=min(.9,charco.k+dt*.7)}
    yo.Q.inclina=.05+.07*gran.tira[i];yo.Q.lado=.02*gran.tira[i];yo.Q.nuca=.10;yo.D.saca=cual>=0?.45:0;yo.D.ceja=cual>=0?.3:0
    if(cual<0){ocio+=dt;if(o.liq.nivel>.45&&ocio>.75)m.hecho=true;B.pista(o.liq.nivel<.45?'manten':null,dt,.5)}else B.pista(null,dt);if(derrama>1.0)m.hecho=true},
   *sale(){lista=false;B.explica(null);yo.D.saca=0;gran.tira[0]=gran.tira[1]=0;cosas.ponPalancas();B.suelto(dt=>{for(const x of [chorros.limon,chorros.fresa])x.avanza(dt,false);return !chorros.limon.malla.visible&&!chorros.fresa.malla.visible});if(derrama<=0&&(vj.monte.userData.k||0)>.45)dice(conchi,['¡Clavado! Ni una gota fuera.','¡Con su copete y todo!'],{ya:true});else if(ha[0]>.3&&ha[1]>.3)dice(ramon,['A medias. Como en la vida.','Bandera de verano.'],{ya:true})
    // El vaso, a su sitio; y tú, al tuyo.
    yo.lleva(0,en(o.g,.0,.056,.038),'vaso',{dur:.16});yield .18;let u=0;const x=g.x,y=g.y,z=g.z;yo.Q.lado=0;m.va=2;M.ojoNuevo=true;yo.baja(1);if(derrama>0)B.bayeta(.30,true);B.suelto(dt=>{if(B.modoDe!==m)return true;u=min(1,u+dt/.52);const w=suave(u);g.set(mez(x,-3.66,w),mez(y,A,w)+.17*4*w*(1-w),mez(z,v0,w));return u>=1});yield* B.salta([-4.04,X.ASIENTO,v0,1],.50,.20);yield()=>u>=1;son('bar:clonc',g.toArray(),{fuerza:.6,tono:.8});g.set(-3.66,A,v0);o.pajita();yo.vista=null;yo.Q.nuca=0}}
  return m}
 const colr=new T.Color(),col2=new T.Color()

 // ── La batidora: ella aguanta la tapa y tú el botón ──
 function licua(o){
  const j=vj.jarra,g=j.g.position,bt=vj.boton;let p=0,w=0,ruido=0,ocio=0;const casa=j.casa
  const m={n:'licua',hecho:false,cam:()=>[[B.OJO[0][0]+.005*w*sin(X.t*53),B.OJO[0][1]+.004*w*sin(X.t*61),B.OJO[0][2]],...B.OJO.slice(1)],
   *entra(){M.ojoNuevo=true;yield* B.asoma()},
   tick(dt){const on=B.E.man&&B.asomada;w=hacia(w,on?1:0,on?9:6,dt);B.hunde=on?1:0;if(on){p+=dt/2.5;ocio=0;if((ruido-=dt)<0){ruido=1.5;son('bar:batidora',[-3.2,1.3,BATE])}}else{ruido=0;ocio+=dt}
    g.set(casa.x+.0032*w*sin(X.t*97),casa.y+.0022*w*abs(sin(X.t*83)),casa.z+.0032*w*sin(X.t*71));j.liq.burbujas=w;if(w>.2)j.liq.mece(.34*w,X.t*13);j.liq.espuma=min(.13,.02+.11*p);j.liq.tinta(colr.set('#b98a63').lerp(col2.set('#8a5434'),min(1,p*1.2)),col2.set('#8a5a3a').lerp(new_.set('#6d3d22'),min(1,p*1.2)))
    // A Conchi le tiembla hasta el moño.
    conchi.q.ty=.010*w*sin(X.t*61);conchi.q.lado=.008*w*sin(X.t*47);conchi.cara.cierra=.55*w;conchi.cara.aprieta=.7*w;conchi.cara.hincha=.5*w;yo.Q.salto=.006*w*sin(X.t*57);yo.D.risa=.7*w;yo.D.cierra=.3*w
    if(p>=1||p>.45&&ocio>1.5)m.hecho=true;B.pista(p<.1?'manten':null,dt,.4)},
   *sale(){B.hunde=0;son('bar:frena',[-3.2,1.3,BATE],{fuerza:.6});g.copy(casa);j.liq.burbujas=.3;for(const n of ['cierra','aprieta','hincha'])conchi.cara[n]=0;conchi.q.ty=conchi.q.lado=0;yo.Q.salto=0;yo.D.risa=yo.D.cierra=0;if(p<1)dice(conchi,['Con tropezones. Como en casa.','Así, rústico.'],{ya:true});else dice(conchi,['¡Para, para, que despega!','¡Listo! Aún me tiembla el moño.'],{ya:true});B.suelto(function*(){yield .2;yield* B.vuelve()}());yield .35}}
  return m}
 const new_=new T.Color()

 // ── El batido, a morro: se levanta y se inclina ──
 function trago(o){
  const g=o.g;let k=0,inc=0,ruido=0,tragos=0,alto=0,limpio=false;const m={n:'trago',hecho:false,cam:()=>[[-3.06,1.54,v0-.56],[-3.92,1.40+.05*suave(k),v0+.02],41,3.6],
   entra(){M.ojoNuevo=true;yo.lleva(1,[-3.70,A+.012,v0-.24],'barra',{dur:.3});yo.lleva(0,()=>{a.set(-.012,.112,.030).applyQuaternion(g.quaternion);return [g.position.x+a.x-.01,g.position.y+a.y,g.position.z+a.z]},'vaso',{dur:.22})},
   tick(dt){const N=o.liq.nivel,bebe=B.E.man&&N>.001;k=hacia(k,bebe?1:0,bebe?7:6,dt);const quiere=bebe?.62+.95*(1-N)**1.3:0;inc=hacia(inc,quiere*k,8,dt)
    // El borde del vaso va a los labios y el resto cuelga de ahí.
    boca(b);g.rotation.set(0,0,inc);a.set(-o.r*.92,o.h,0).applyQuaternion(g.quaternion);const w=suave(k);c.set(b.x+.012,b.y-.004,b.z).sub(a);g.position.set(mez(-3.64,c.x,w),mez(A,c.y,w),mez(v0,c.z,w));o.gx=0;o.sombra.visible=w<.05
    yo.Q.inclina=.20-.09*w;yo.Q.nuca=.04-.10*w-.24*w*(1-N);yo.D.cierra=.7*w;yo.D.hincha=.25*w;alto+=w>.85&&bebe?dt:0
    if(bebe&&w>.86){o.liq.nivel=max(0,N-.21*dt);if((ruido-=dt)<0){ruido=.46;son('bar:traga',[b.x,b.y,b.z],{tono:1+.2*(1-N)});tragos++}}
    // Cada vez que baja el vaso, el bigote es un poco más grande.
    if(!bebe&&w<.5&&tragos&&m.vio!==tragos){m.vio=tragos;B.bigote(min(1,.45+(1-N)*.7));son('bar:clonc',[-3.64,A,v0],{fuerza:.5});if(!m.dijo){m.dijo=true;X.gente.R.fijo=1;dice(ramon,['Te queda bien. Como el mío.','Ya somos dos con bigote.','Bigote de primera.'],{ya:true});X.luego(1.8,()=>X.gente.R.fijo=0)}else dice(conchi,['¡Limpia ese bigote!','¡Fíjate, clavado al del Ramon!'])}
    yo.D.risa=!bebe&&tragos?.5:0;if(N<=.002&&w<.2)m.hecho=true;B.pista(N>.9?'manten':null,dt,.5)},
   sale(){g.rotation.set(0,0,0);g.position.set(-3.64,A,v0);o.sombra.visible=true;B.bigote(1);yo.D.cierra=yo.D.hincha=yo.D.risa=0;yo.Q.nuca=0;yo.bajaTodo();son('bar:clonc',[-3.64,A,v0],{fuerza:.7});X.gente.R.fijo=0}}
  return m}

 // ── El punto de la plancha: lo dices tú ──
 function punto(bk){
  let t=0,dicho=0;const q=bk.g.position,m={n:'punto',hecho:false,cam:()=>[[-3.70,1.74,v0-.58],[-2.88,1.23,v0-.02],41,2.2],
   entra(){yo.lleva(0,[-3.70,A+.012,v0+.20],'barra',{dur:.3});yo.lleva(1,[-3.70,A+.012,v0-.20],'barra',{dur:.3});yo.vista=()=>[q.x,q.y,q.z];yo.Q.inclina=.34;yo.Q.nuca=.05},
   pulsa(){if(m.hecho)return;B.toque=t*.42;m.hecho=true;yo.lleva(0,[-3.86,1.86,v0+.16],'alto',{dur:.14});M.sonar('risita',{fuerza:.6});yo.D.risa=.6;yo.D.ceja=.5},
   tick(dt){t+=dt;const d=min(1.75,t*.42);bk.dora(1.0,d);B.humea=.55+.45*min(1,d);humos.plancha.uniforms.uTinta.value.setRGB(...(d>1.2?[1-.75*suave((d-1.2)/.4),1-.78*suave((d-1.2)/.4),1-.80*suave((d-1.2)/.4)]:[1,1,1]));if((m.r=(m.r||0)-dt)<0){m.r=.8;son('bar:aprieta',[q.x,q.y,q.z],{fuerza:.35+.3*d,tono:.9+.25*d})}
    // Quien se fía de la nariz del señor Ramon, acierta.
    if(d>.80&&dicho<1){dicho=1;dice(ramon,['Ya huele…','Mmm. Ahora.','Esa olor…'],{ya:true,dur:1.2})}if(d>1.25&&dicho<2){dicho=2;dice(conchi,['¡Cielo, que se me quema!','Eso ya no es doradito…'],{ya:true,clase:'grito'})}
    if(d>1.6&&!m.hecho){B.toque=1.6;m.hecho=true;dice(ramon,'Huele a barbacoa.',{ya:true})}B.pista(d>.3?'toca':null,dt,.6)},
   sale(){B.suelto(function*(){yield .6;humos.plancha.uniforms.uTinta.value.setRGB(1,1,1)}());X.luego(.5,()=>{if(B.sentada)yo.bajaTodo()});yo.D.risa=0;yo.Q.inclina=.16}}
  return m}

 // ── Bocados de verdad, con su hilo de queso ──
 function bocados(bk,p){
  const M1=[[-.049,.049,.031],[-.017,.030,.034],[.016,.014,.036]],lista=[bk.medios[0],bk.medios[1]];let n=0,k=0,fase='coge',t=0,w=0,largo=0,mast=0,pos=new T.Vector3(),mq=lista[0].x,cola=0,calor=1
  const local=(i,s,v)=>v.set(M1[i][0]*s,.021,M1[i][1]*s),giro=()=>PI/4+(lista[n]?.s<0?PI:0)
  // Cada mano, en un lado de la corteza.
  const mano=s=>()=>{const z=lista[n]?.s||1;a.set(...(s?[.054*z,.012,-.010*z]:[-.010*z,.012,.054*z])).applyMatrix4(mq.matrix);return [a.x+.006,a.y-.012,a.z]}
  function toma(){mq=lista[n].x;mq.updateWorldMatrix(true,false);I.attach(mq);pos.copy(mq.position);fase='coge';t=0;yo.lleva(0,mano(0),'pan',{dur:.24});yo.lleva(1,mano(1),'pan',{dur:.24});son('bar:papel',mq.position.toArray(),{fuerza:.5})}
  const m={n:'bocados',get fase(){return fase},hecho:false,cam:()=>[[-3.10,1.67,v0-.50],[-3.86,1.37,v0+.01],41,4],
   entra(){M.ojoNuevo=true;toma();yo.D.contenta=.6;B.explica(null);I.add(humos.plato.malla)},
   pulsa(){if(fase==='lista'||fase==='mastica'&&t>.18||fase==='tira'&&t>.35){if(fase==='tira')corta();fase='muerde';t=0;yo.C.bosteza=.45;yo.D.bosteza=1;yo.D.risa=yo.D.contenta=0}},
   tick(dt){t+=dt;boca(b);const z=lista[n]?.s||1;const W=fase==='muerde'?.35:1;q.setFromEuler(e0.set(-.40*W,0,-.20*W)).multiply(q2.setFromAxisAngle(ARRIBA,giro()));humos.plato.malla.position.copy(pos);humos.plato.malla.position.y+=.03;let lejos=.135,baja=-.075;calor=max(0,calor-dt*.04)
    if(fase==='muerde'){const w=suave(t/.17);lejos=mez(.10,.002,w);baja=mez(-.055,0,w)}else if(fase==='tira'){lejos=.13+.10*min(1,t/.5)+(B.E.man?.10*min(1,t/1.2):0);baja=-.07-.03*min(1,t)}
    // El trozo que toca va delante de los labios.
    local(min(2,k),z,c).applyQuaternion(q);c.set(b.x+lejos-c.x,b.y+baja-c.y,b.z-c.z);const r=1-exp(-(fase==='muerde'?26:11)*dt);pos.lerp(c,r);mq.position.copy(pos);mq.quaternion.slerp(q,r);mq.updateMatrix();mq.updateWorldMatrix(true,false)
    if(fase==='coge'&&t>.42){fase='lista';t=0}
    if(fase==='muerde'&&t>.20){yo.D.bosteza=0;yo.C.bosteza=.15;
     if(k<3){lista[n].b.muerde(local(k,z,c),M1[k][2]);son('bar:muerde',b.toArray());motas([b.x+.03,b.y-.01,b.z],{n:9,color:['#e0a24a','#fff0c8','#b9793a'],vel:.35,sube:.3,cae:4,dur:.5,tam:.0055,suave:0,ancho:.02});M.golpe(.003);k++;fase='tira';t=0;largo=0;if(!n&&k===1&&(!X.cobrado||random()<.35)){X.cobrado=true;const w=I.worldToLocal(lista[1].x.getWorldPosition(new T.Vector3()));X.gorrion.roba(w.toArray())}vj.queso.malla.visible=true;w=1;yo.D.hincha=.75;yo.D.risa=0}
     else{mq.visible=false;son('bar:muerde',b.toArray(),{tono:1.12});yo.D.hincha=1;n++;k=0;if(n>=2){fase='fin';t=0;yo.bajaTodo()}else{fase='pausa';t=0}}}
    if(fase==='tira'){// El hilo nace en el último mordisco y muere en los labios.
     local(k-1,z,c);c.x+=.010*z;c.z-=.004*z;c.applyMatrix4(mq.matrix);const d=c.distanceTo(b),tope=.21+.12*calor+(B.E.man?.10:0);largo=max(largo,d);const g=.0042*lim(.055/max(.02,d),.16,1.15);b.x+=.012;a.lerpVectors(c,b,.5);a.y-=.012+.05*suave((d-.05)/.2)*(1-.5*suave((d-.18)/.12));vj.queso.u.uG.value.set(.0058,g,.0048);vj.queso.pon(c,a,b);if(t>.12&&t<.16+dt)son('bar:queso',b.toArray());if(d>tope||t>(B.E.man?1.5:.70))corta()}
    if(fase==='tira'||fase==='mastica'){if((mast-=dt)<0){mast=.60;son('bar:mastica',b.toArray(),{fuerza:.8})}yo.D.hincha=.55+.25*sin(X.t*11);yo.D.aprieta=.3+.3*sin(X.t*11)}
    if(fase==='mastica'&&t>.55){fase='lista';t=0;yo.D.hincha=0;yo.D.aprieta=0;yo.D.contenta=1}
    if(fase==='pausa'){yo.D.hincha=.7+.2*sin(X.t*11);if(t>.55){yo.D.hincha=0;dice(conchi,['¿Qué? ¿Está bueno o no?','Come despacio, que no se escapa.','Eso es comer.']);toma()}}
    if(fase==='fin'){yo.D.hincha=.6*(1-t/.7);if(t>.75)m.hecho=true}
    if(cola>0){cola-=dt;boca(b);b.x+=.012;a.copy(b);a.y-=.02;c.copy(b);c.y-=.045*min(1,cola*2);vj.queso.u.uG.value.set(.0008,.0022,.0036);vj.queso.pon(c,a,b);if(cola<=0)vj.queso.malla.visible=false}
    yo.Q.inclina=.20+(fase==='muerde'?.10:0);yo.Q.nuca=fase==='tira'?-.12:.06;{const ve=X.distrae&&fase!=='muerde';yo.vista=()=>ve&&X.distrae?X.distrae():[pos.x,pos.y,pos.z];yo.Q.vuelve=ve?-.30:0;yo.D.pasma=X.t-(X.robado??-9)<.85&&fase!=='muerde'?.9:0}if(fase==='lista')B.pista('toca',dt,.5);else B.pista(null,dt)},
   sale(){vj.queso.malla.visible=false;yo.Q.vuelve=0;for(const n of ['hincha','aprieta','risa','pasma'])yo.D[n]=0;yo.Q.nuca=0;yo.vista=null;yo.bajaTodo();dice(conchi,['¡Ni las migas!','Da gusto ver comer así.','¡Limpito! Ni lo friego.'],{ya:true})}}
  function corta(){fase='mastica';t=0;son('bar:chas',b.toArray(),{fuerza:.45,tono:1.5-.8*min(1,largo*2)});cola=.9;if(largo>.30&&!m.record){m.record=true;dice(paco,['¡Mira qué hilo! ¡Como los tuyos, Julián!','¡Eso es queso, no lo tuyo!'],{ya:true})}}
  return m}
 const e0=new T.Euler(),q2=new T.Quaternion(),ARRIBA=new T.Vector3(0,1,0)

 // ── Bravas: pinchar, soplar (o no) y para dentro ──
 const HB=[[-.030,.024,-.026],[.024,.024,-.034],[.040,.025,.012],[.004,.024,.038],[-.040,.024,.018],[-.004,.043,-.006],[.020,.045,.016],[-.016,.046,.022]]
 const MOJO=new Float32Array(8),papa=(j,k=1)=>vj.pon(...HB[j],j*1.7,.15*sin(j*3),.12*cos(j*5),k,k,1)
 function sirveBravas(i){for(const q of [vj.patatas,vj.mojos]){vj.cazuela.add(q);q.frustumCulled=false;q.visible=true;for(let j=0;j<9;j++)q.setMatrixAt(j,q===vj.patatas&&j<(i?8:4)?papa(j):vj.nada);q.instanceMatrix.needsUpdate=true}MOJO.fill(0)}
 // A cada patata le cae la salsa cuando el bote le pasa por encima, con lo que tarda en llegar. Al final, a las que falten.
 function salsea(dt,x,z,fin){for(let j=0;j<8;j++){if(MOJO[j]>=1||!MOJO[j]&&!fin&&(HB[j][0]-x)**2+(HB[j][2]-z)**2>.0007)continue;MOJO[j]=min(1,MOJO[j]+dt/.30);if(MOJO[j]>.45)vj.mojos.setMatrixAt(j,papa(j,.3+.7*suave((MOJO[j]-.45)/.55)))}vj.mojos.instanceMatrix.needsUpdate=true}
 function bravas(cz){
  let n=5,fase='plato',t=0,temp=1,ignora=false,quemadas=0,mast=0;const P=vj.palillo,Z=vj.brava,p=new T.Vector3(),de=new T.Vector3(),D0=new T.Vector3(-.42,.74,.52).normalize(),D1=new T.Vector3(-.34,.42,.84).normalize(),d=D0.clone()
  const m={n:'bravas',get fase(){return fase},hecho:false,cam:()=>fase==='plato'||fase==='pincha'?[[-3.08,1.70,v0-.52],[-3.78,1.24,v0+.03],42,4]:[[-3.05,1.63,v0-.60],[-3.85,1.42,v0+.03],41,4],
   entra(){M.ojoNuevo=true;I.add(P);P.visible=true;P.rotation.set(0,0,0);p.set(-3.72,A+.16,v0+.10);yo.lleva(0,()=>[P.position.x+d.x*.058,P.position.y+d.y*.058,P.position.z+d.z*.058],'pinza',{dur:.25});yo.lleva(1,[-3.70,A+.012,v0-.22],'barra',{dur:.3});B.explica(['pinchar','soplar'])},
   pulsa(){if(fase==='plato'){fase='pincha';t=0;ignora=true;de.copy(p)}},
   suelta(s){if(ignora){ignora=false;return}if(fase==='boca'&&s<.24){fase='come';t=0}},
   tick(dt){t+=dt;temp=max(.0,temp-dt*.012);boca(b);const h=HB[n]||HB[0],g=cz.position,punta=c.set(g.x+h[0],g.y+h[1]+.012,g.z+h[2])
    if(fase==='plato'){a.set(g.x+h[0]*.5-.012,A+.125+.008*sin(X.t*2.4),g.z+h[2]*.5+.03);p.lerp(a,1-exp(-9*dt));B.pista('toca',dt,.8)}
    else if(fase==='pincha'){const u=min(1,t/.15);p.lerpVectors(de,punta,u*u);if(u>=1){son('bar:pincha',p.toArray());M.golpe(.002);for(const q of [vj.patatas,vj.mojos]){q.setMatrixAt(n,vj.nada);q.instanceMatrix.needsUpdate=true}Z.visible=true;P.add(Z);Z.position.set(0,.002,0);Z.rotation.set(0,n*1.7,0);fase='sube';t=0;de.copy(p);m.t=temp*(.8+.2*random())}}
    else if(fase==='sube'){const u=suave(t/.34);a.set(b.x+.088,b.y-.012,b.z+.004);p.lerpVectors(de,a,u);p.y+=.05*4*u*(1-u);if(t>.34){fase='boca';t=0}}
    else if(fase==='boca'){const sopla=B.E.man&&B.E.t>.24||B.E.sopla;m.z=hacia(m.z||0,sopla?1:0,9,dt);p.set(b.x+.088+.006*m.z*sin(X.t*31),b.y-.012,b.z+.004);yo.D.hincha=.9*m.z;yo.D.aprieta=.4*m.z;if(sopla){m.t=max(0,m.t-dt*.62);if((m.r=(m.r||0)-dt)<0){m.r=.46;son('bar:sopla',b.toArray())}}humos.boca.malla.position.set(p.x,p.y+.012,p.z);humos.boca.avanza(dt,m.t*1.2,sopla?[2.6,0]:[0,0]);B.pista(m.t>.5&&quemadas?'manten':'toca',dt,.7)}
    else if(fase==='come'){const u=min(1,t/.16);p.x=b.x+.088*(1-u);p.y=b.y-.012*(1-u);yo.D.bosteza=u<1?1:0;if(u<.4)yo.C.bosteza=max(yo.C.bosteza,.4);if(u>=1){Z.visible=false;son('bar:muerde',b.toArray(),{fuerza:.7,tono:1.15});humos.boca.avanza(9,0);yo.D.hincha=.7;n--;t=0;if(m.t>.52){fase='quema';quemadas++;son('bar:ay',b.toArray());M.golpe(.006);yo.D.hincha=0;yo.D.contenta=0;yo.D.saca=1;yo.C.bosteza=.4;yo.D.bosteza=.42;yo.D.pasma=1;yo.D.ceja=1;yo.lleva(1,()=>{boca(a);return [a.x+.10,a.y-.02+.035*sin(X.t*34),a.z-.07]},'alto',{dur:.12});dice(quemadas>1?ramon:conchi,quemadas>1?['Soplar, soplar es la ciencia.','La letra con fuego entra.']:['¡Que queman! ¡Sopla antes!','¡Agua! No, agua no, ¡pan!'],{ya:true})}else{fase='mastica';if(m.t<.2&&!m.fria){m.fria=true;dice(julian,['Esa ya está fría, eh.'],{})}}}}
    else if(fase==='quema'){humos.boca.malla.position.copy(b);humos.boca.avanza(dt,t<1.2?1:0,[2.2,0]);yo.Q.tuerce=.07*sin(X.t*22);yo.D.cierra=t>.8?.95:0;yo.D.ceja=t>.8?-1:1;if((m.l=(m.l||0)-dt)<0){m.l=.13;for(const s of [-1,1])motas([b.x-.02,b.y+.155,b.z+s*.115],{n:1,color:'#bfe9ff',vel:.12,sube:.55,cae:4.5,dur:.5,tam:.0072,suave:0,dir:[.35,s*.55],ancho:.01})}if(t>1.5){fase='mastica';t=0;for(const k of ['pasma','cierra','saca','bosteza','ceja'])yo.D[k]=0;yo.Q.tuerce=0;yo.lleva(1,[-3.70,A+.012,v0-.22],'barra',{dur:.3});temp*=.8}}
    else if(fase==='mastica'){if((mast-=dt)<0){mast=.58;son('bar:mastica',b.toArray(),{fuerza:.7})}yo.D.hincha=.5+.2*sin(X.t*11);a.set(-3.70,A+.15,v0+.06);p.lerp(a,1-exp(-6*dt));if(t>.62){yo.D.hincha=0;yo.D.contenta=1;t=0;if(n<0)m.hecho=true;else{fase='plato';if(B.E.man)ignora=true}}}
    d.lerp(fase==='sube'||fase==='boca'||fase==='come'?D1:D0,1-exp(-9*dt)).normalize();P.position.copy(p);P.quaternion.setFromUnitVectors(ARRIBA,d);yo.Q.inclina=fase==='pincha'?.36:.25;yo.Q.nuca=fase==='plato'||fase==='pincha'?.16:.02;yo.vista=()=>[p.x,p.y,p.z]},
   sale(){B.explica(null);humos.boca.avanza(9,0);P.visible=Z.visible=false;I.add(Z);for(const k of ['hincha','aprieta','pasma','cierra','bosteza','saca','ceja'])yo.D[k]=0;yo.Q.tuerce=yo.Q.nuca=0;yo.vista=null;yo.bajaTodo();dice(quemadas?conchi:ramon,quemadas?['Ya no te queda lengua, ¿no?','Valiente. Muy valiente.']:['Sopladas y sin prisa. Así, sí.'],{ya:true})}}
  return m}

 // ── Aceitunas: comerlas es lo de menos ──
 const HO=[[-.020,.020,-.018],[.016,.020,-.022],[.028,.021,.008],[.004,.020,.026],[-.026,.021,.012],[.002,.030,.000],[.014,.031,.012]]
 function sirveOlivas(i){const q=vj.olivas;vj.platillo.add(q);q.frustumCulled=false;q.visible=true;for(let j=0;j<9;j++)q.setMatrixAt(j,j<(i?7:4)?vj.pon(...HO[j],j*2.1,.2*sin(j*3),.3*cos(j)):vj.nada);q.instanceMatrix.needsUpdate=true}
 let huesos=0
 function olivas(pl){
  let n=4,fase='plato',t=0,car=0,hits=0,mast=0,vuela=null,cayo=0;const dentro=[],Z=vj.oliva,p=new T.Vector3(),de=new T.Vector3(),D=vj.diana.position
  const m={n:'olivas',get fase(){return fase},hecho:false,cam:()=>fase==='hueso'||fase==='vuela'?ojoVaso():[[-3.08,1.64,v0-.52],[-3.82,1.32,v0+.03],41,4],
   entra(){M.ojoNuevo=true;yo.lleva(1,[-3.70,A+.012,v0-.22],'barra',{dur:.3});p.set(-3.72,A+.13,v0+.09);yo.lleva(0,()=>[p.x,p.y+.01,p.z],'pinza',{dur:.25});B.explica(['toca','escupir'])},
   pulsa(){if(fase==='plato'){fase='coge';t=0;de.copy(p)}else if(fase==='hueso'){car=.0001}},
   suelta(){if(fase==='hueso'&&car>0)escupe()},
   tick(dt){t+=dt;boca(b);const h=HO[n]||HO[0],g=pl.position
    if(fase==='plato'){a.set(g.x-.03,A+.11+.006*sin(X.t*2.6),g.z+.05);p.lerp(a,1-exp(-9*dt));B.pista('toca',dt,.8)}
    else if(fase==='coge'){const u=suave(t/.17);p.set(mez(de.x,g.x+h[0],u),mez(de.y,g.y+h[1]+.006,u),mez(de.z,g.z+h[2],u));if(u>=1){son('bar:pincha',p.toArray(),{fuerza:.5,tono:1.5});vj.olivas.setMatrixAt(n,vj.nada);vj.olivas.instanceMatrix.needsUpdate=true;Z.visible=true;fase='sube';t=0;de.copy(p)}}
    else if(fase==='sube'){const u=suave(t/.28);p.lerpVectors(de,b,u);p.y+=.04*4*u*(1-u);if(u>=1){Z.visible=false;son('bar:chas',b.toArray(),{fuerza:.3,tono:1.4});fase='mastica';t=0;yo.lleva(0,[-3.72,A+.012,v0+.20],'barra',{dur:.3})}}
    else if(fase==='mastica'){if((mast-=dt)<0){mast=.5;son('bar:mastica',b.toArray(),{fuerza:.6,tono:1.2})}yo.D.hincha=.45+.2*sin(X.t*12);if(t>.75){fase='hueso';t=0;yo.D.hincha=.5;car=B.E.man?.0001:0;M.ojoNuevo=true;yo.planta(D.x,D.z);yo.lleva(0,[-3.72,A+.012,v0-.30],'barra',{dur:.01,ya:true});yo.baja(1)}}
    else if(fase==='hueso'){// Mofletes hinchados y un ojo guiñado: cuanto más se aguanta, más lejos.
     if(car>0){car+=dt;const f=vaiven(car);yo.D.hincha=.55+.75*f;yo.D.cierra=.18;yo.D.ceja=-.7*f;yo.D.sesga=.5;yo.Q.nuca=-.04-.22*f;yo.Q.inclina=.10-.14*f;apunta(tiro([b.x,b.y,b.z],llega(f),.10+.12*f))}else{apunta(null);B.pista('manten',dt,.4)}}
    else if(fase==='vuela'&&vuela?.fin&&(cayo+=dt)>.75){n--;cayo=0;yo.D.risa=yo.D.pasma=0;if(m.acierto&&n>=0){m.acierto=false;B.suelto(B.cocina.mueveDiana(4-n))}if(n<0)m.hecho=true;else{fase='plato';t=0;M.ojoNuevo=true;yo.planta(-3,v0);yo.lleva(1,[-3.70,A+.012,v0-.22],'barra',{dur:.01,ya:true});p.set(-3.74,A+.14,v0+.12);yo.lleva(0,()=>[p.x,p.y+.01,p.z],'pinza',{dur:.25})}}
    for(const [i,x,y,z] of dentro)vj.hueso.setMatrixAt(i,vj.pon(D.x+x,D.y+y,D.z+z,2+i,i,0));if(dentro.length)vj.hueso.instanceMatrix.needsUpdate=true
    Z.position.copy(p);if(fase!=='hueso')yo.Q.inclina=.22;yo.vista=()=>fase==='hueso'||fase==='vuela'?[D.x,D.y+.05,D.z]:[p.x,p.y,p.z]},
   sale(){B.explica(null);apunta(null);Z.visible=false;for(const k of ['hincha','aprieta','cierra','sesga','ceja','redonda','risa','pasma'])yo.D[k]=0;yo.Q.nuca=0;yo.vista=null;yo.bajaTodo();dice(hits>3?ramon:conchi,hits>3?['Ni yo a tus años. Y mira que yo.','Campionat d’Espanya, com a mínim.']:hits?['¡'+hits+' de 5! Para empezar, no está mal.']:['El suelo también come, ¿no?','Ya los barro yo, ya…'],{ya:true})}}
  m.justo=()=>lim((largo()-.22)/2.95,0,1);const largo=()=>hypot(D.x-b.x,D.z-b.z),llega=f=>{const d=.22+2.95*f,l=largo();return [mez(b.x,D.x,d/l),A,mez(b.z,D.z,d/l)]}
  // Desde detrás del vaso: el hueso viene hacia la cámara y se ve la cara que pones.
  function ojoVaso(){const f=lim((-.1-D.z)/1.6,0,1);return [[D.x-.30,mez(1.42,1.30,f),D.z-.60],[mez(D.x,b.x,.55),1.31,mez(D.z,b.z,.55)],mez(45,34,f),3]}
  function escupe(){
   const f=vaiven(car),d=.22+2.95*f,l=largo(),cae=abs(d-l)<[.30,.24,.20,.17,.15][4-n]?1:0,fin=cae?[D.x,D.y+.012+.004*hits,D.z]:llega(f),i=huesos++%12,tr=tiro([b.x,b.y,b.z],cae?[D.x,D.y+.08,D.z]:fin,.10+.12*f),T0=.26+.15*d;car=0;fase='vuela';t=0;apunta(null);son('bar:chas',b.toArray(),{fuerza:.6,tono:1.9});yo.D.hincha=yo.D.cierra=yo.D.sesga=yo.D.ceja=0;yo.C.hincha=.1;yo.D.redonda=1;yo.Q.nuca=.10;yo.Q.inclina=.30;X.luego(.24,()=>{yo.D.redonda=0;yo.Q.nuca=0});motas(b.toArray(),{n:3,color:'#eef6e0',vel:.5,sube:.2,cae:3,dur:.2,tam:.004,suave:0,dir:[0,-1]});vj.hueso.visible=true;const pone=(x,y,z,r)=>{vj.hueso.setMatrixAt(i,vj.pon(x,y,z,r,r*1.7,0));vj.hueso.instanceMatrix.needsUpdate=true}
   vuela=M.anima(T0,u=>pone(...tr(u),u*14),()=>{if(cae){dentro.push([i,(random()-.5)*.022,.010+.005*hits,(random()-.5)*.022]);hits++;yo.D.risa=.9;son('bar:hueso',[D.x,1.15,D.z]);pone(...fin,2);M.golpe(.003);motas([D.x,D.y+.09,D.z],{n:8,color:['#ffffff','#fff3c4'],vel:.4,sube:.7,cae:3,dur:.35,tam:.006,suave:0});dice(elige([conchi,paco,ramon]),['¡Clinc!','¡Dentro!','¡Olé la puntería!','Molt bé.'],{dur:1.1,ya:true});m.acierto=true}
    else{// Bote, bote… y al suelo o a donde caiga.
     yo.D.pasma=.5;     const y=fin[1]+.004,z=fin[2],x=fin[0],k=(z-b.z)>0?1:-1;son('bar:fichita',[x,y,z],{fuerza:.6,tono:1.4});if(z<-2.2&&!m.susto){m.susto=true;dice(conchi,['¡Eh! ¡Que me das!','¡Que apuntes al vaso!'],{ya:true,clase:'grito'})}else if(d<.5)dice(conchi,['Ese casi te cae en el pie.','¡Con más ganas!'])
     M.anima(.5,u=>pone(x-.05*u,y+.05*abs(sin(u*PI*2.5))*(1-u),z+k*.16*u,3+u*9))}})}
  return m}

 // ── «Gracias por su visita»: tiras de una y salen cuatro ──
 let tiradas=0
 function papel(){
  const SV=vj.serv,L=vj.papeles,bo=vj.bola,S0=[SV.position.x-.052,A+.062,SV.position.z-.008];let fase='quieto',t=0,car=0,vuela=null,p=new T.Vector3(-3.76,A+.17,1.34);const caen=[[-3.66,.004,1.12],[-3.73,.004,.96],[-3.60,.006,.98]]
  const m={n:'papel',get fase(){return fase},hecho:false,cam:()=>fase==='bola'||fase==='vuela'?K.camera.aspect<1?[[-4.80,1.02,5.05],[-4.30,1.00,2.6],46,4]:[[-5.35,1.00,5.15],[-4.48,.86,3.3],47,4]:[[-3.06,1.68,v0-.48],[-3.80,1.31,v0+.08],50,4.5],
   entra(){M.ojoNuevo=true;yo.lleva(1,[-3.70,A+.012,v0-.26],'barra',{dur:.3});yo.lleva(0,()=>[p.x,p.y,p.z],'pinza',{dur:.22});yo.vista=()=>[p.x,p.y,p.z];yo.Q.inclina=.26},
   pulsa(){if(fase==='quieto'){fase='va';t=0}else if(fase==='cuatro'){fase='arruga';t=0;son('bar:arruga',[-3.66,1.2,v0]);yo.lleva(1,()=>[p.x+.01,p.y-.01,p.z-.045],'pan',{dur:.2});yo.lleva(0,()=>[p.x+.01,p.y-.01,p.z+.045],'pan',{dur:.2})}else if(fase==='bola')car=.0001},
   suelta(){if(fase==='bola'&&car>0)lanza()},
   tick(dt){t+=dt
    if(fase==='quieto'){a.set(-3.76,A+.12,1.34);p.lerp(a,1-exp(-10*dt));B.pista('toca',dt,.5)}
    else if(fase==='va'){const u=suave(t/.16);p.lerp(a.set(...S0),u);if(t>.16){fase='tira';t=0;for(const x of L)x.visible=false;L[0].visible=true}}
    else if(fase==='tira'){// Se resiste un poco… y salen cuatro.
     const u=t<.16?.12*t/.16:min(1,.12+(t-.16)/.12);p.set(mez(S0[0],-3.80,u),mez(S0[1],A+.22,u),mez(S0[2],1.20,u));SV.rotation.z=t<.16?.10*sin(t*90)*t/.16:0;pega(L[0],p,.9*(1-u)+.2,X.t);if(t>.16&&!m.salio){m.salio=true;son('bar:servilleta',S0);tiradas++;for(const i of [1,2,3]){const x=L[i],f=caen[i-1],g0=random()*3;x.visible=true;M.anima(.5+.14*i,w=>{const s=1-(1-w)**2;x.position.set(mez(S0[0],f[0],s),mez(S0[1],A+f[1],w*w)+.13*4*w*(1-w)*(1+.2*i),mez(S0[2],f[2],s));x.rotation.set(.9*sin(w*7+i)*(1-w),g0+2.2*w,.8*cos(w*6+i)*(1-w))},()=>{x.rotation.set(0,g0+2.2,0);if(i===3)son('bar:papel',[f[0],A,f[2]])})}
      if(tiradas===1||random()<.4)dice(elige([conchi,ramon]),['Siempre salen cuatro. Es ley.','Y no secan nada, ya verás.','De una en una… no se puede.'],{ya:true})}
     if(u>=1&&t>.75){fase='cuatro';t=0;m.salio=false}}
    else if(fase==='cuatro'){a.set(-3.76,A+.20,1.16);p.lerp(a,1-exp(-8*dt));pega(L[0],p,.2,X.t);B.pista('toca',dt,.5)}
    else if(fase==='arruga'){const u=min(1,t/.60);a.set(-3.78,A+.22,v0);p.lerp(a,1-exp(-9*dt));for(const [i,x] of L.entries()){x.position.lerp(p,1-exp(-(9+2*i)*dt));x.rotation.x+=dt*(5+i);x.rotation.z+=dt*(4-i);x.scale.setScalar(mez(1,.32,suave(u)))}if(u>.62){bo.visible=true;bo.position.copy(p);bo.scale.setScalar(mez(1.5,1,(u-.62)/.38))}if(u>=1){for(const x of L)x.visible=false;fase='bola';t=0;M.ojoNuevo=true;yo.planta(CESTA[0],CESTA[2]);car=B.E.man?.0001:0;yo.baja(1);yo.lleva(0,()=>[p.x,p.y-.02,p.z],'vaso',{dur:.15})}}
    else if(fase==='bola'){const g=yoQ();yo.mira(CESTA[0],CESTA[2],dt);const f=car>0?vaiven(car+=dt):0;a.set(g[0]-.17-.02*f,1.50+.12*f,g[2]+.16-.32*f);p.lerp(a,1-exp(-10*dt));bo.position.copy(p);if(car>0)apunta(tiro(p.toArray(),llega(f),.75));else{apunta(null);B.pista('manten',dt,.4)}yo.Q.inclina=.02-.10*f}
    else if(fase==='vuela'&&vuela?.fin&&t>1.0)m.hecho=true},
   // El servilletero, de un empujón, a su sitio.
   *sale(){fase='recoge';apunta(null);bo.visible=false;for(const x of L){x.visible=false;x.scale.setScalar(1)}const q=SV.position,[x1,,z1,g1]=vj.SERV;M.ojoNuevo=true;yo.planta(-3,q.z);yo.vista=()=>[q.x,q.y+.1,q.z];yo.lleva(0,()=>[q.x-.05,q.y+.05,min(q.z,1.42)+.055],'barra',{dur:.24});yield .25;son('bar:roza',q.toArray(),{fuerza:.8});const x0=q.x,z0=q.z,g0=SV.rotation.y;M.anima(.5,k=>{const f=1-(1-k)**2;q.set(mez(x0,x1,f),A,mez(z0,z1,f));SV.rotation.set(0,mez(g0,g1,f),0)});yield .22;yo.vista=null;yo.bajaTodo();yo.Q.inclina=.05;yield .2}}
  const pega=(x,p,r,t)=>{x.position.set(p.x+.055,p.y-.052,p.z+.01);x.rotation.set(.35*sin(t*5)*.4,.7,-1.05-r*.4)}
  m.justo=()=>lim((dist()-1.15)/3.35,0,1);const dist=()=>hypot(CESTA[0]-p.x,CESTA[2]-p.z),llega=f=>{const d=1.15+3.35*f,l=dist();return [mez(p.x,CESTA[0],d/l),d<l+.2&&d>l-.2?CESTA[1]:SUELO+.03,mez(p.z,CESTA[2],d/l)]}
  function lanza(){
   const f=vaiven(car),d=1.15+3.35*f,l=dist(),de=p.toArray(),dentro=abs(d-l)<.21,gorra=d<l-.75&&d>1.15&&(l-d)<1.75,fin=dentro?[CESTA[0],CESTA[1]-.02,CESTA[2]]:gorra?[-4.13,1.80,2.72]:llega(f),tr=tiro(de,fin,gorra?.35:.75),T0=.42+.12*d;car=0;fase='vuela';t=0;apunta(null);son('bar:vuelo',de,{fuerza:.7});yo.lleva(0,[yoQ()[0]-.12,1.66,yoQ()[2]+.42],'alto',{dur:.10});X.luego(.35,()=>yo.baja(0));let g=0
   vuela=M.anima(T0,u=>{bo.position.set(...tr(u));bo.rotation.set(g+=.3,u*9,0)},()=>{
    if(dentro){son('bar:cesta',CESTA);B.canastas=(B.canastas||0)+1;B.deja([CESTA[0]+.05*(random()-.5),SUELO+.05+.030*min(7,B.canastas),CESTA[2]+.05*(random()-.5)]);bo.visible=false;dice(elige([ramon,paco]),['¡Canasta!','¡Triple!','Ni tocar el aro.','Esta no hay que barrerla.'],{ya:true,dur:1.3});yo.D.risa=.6;X.luego(1,()=>yo.D.risa=0)}
    else if(gorra){son('bar:papel',fin,{fuerza:1.2});ramon.gesto('mosquito',1.4);X.gente.R.sacude=1;dice(ramon,['Eh.','Que estoy leyendo.','Tercer aviso.'],{ya:true,dur:1.3});const x=fin;M.anima(.55,u=>bo.position.set(x[0]-.42*u,x[1]+.22*4*u*(1-u)-(x[1]-SUELO-.03)*u*u,x[2]+.30*u),()=>{B.deja([x[0]-.42,SUELO+.025,x[2]+.30]);bo.visible=false})}
    else{const cerca=abs(d-l)<.5;if(cerca){son('bar:cesta',CESTA,{fuerza:.35,tono:1.3});dice(ramon,['¡Uy!','Por un pelo.'],{ya:true,dur:1.1})}else son('bar:papel',fin);M.anima(.4,u=>bo.position.set(fin[0]-.10*u,SUELO+.03+.10*abs(sin(u*PI*2))*(1-u),fin[2]+.14*u),()=>{B.deja([fin[0]-.10,SUELO+.025,fin[2]+.14]);bo.visible=false})}})}
  return m}
 return {vuelo,pajita,palancas,licua,trago,punto,bocados,bravas,olivas,papel,sirveBravas,salsea,sirveOlivas,boca,dice}
}
