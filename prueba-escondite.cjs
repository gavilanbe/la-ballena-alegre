// El escondite de los lavabos y el del parque, jugados con teclas (o con el dedo): los dos papeles de principio a
// fin, un hallazgo y una pillada en cada rincón, y dejarlo a medias en cada momento sin que quede nada colgando.
//   node prueba-escondite.cjs [--tactil] [--sitio=lavabos|parque]
const fs=require('node:fs'),movil=process.argv.includes('--tactil'),pide=process.argv.find(a=>a.startsWith('--sitio='))?.slice(8)
const dir=movil?'qa/escondite-movil':'qa/escondite';fs.mkdirSync(dir,{recursive:true})
const PLAN={lavabos:'esconditeLavabos',parque:'esconditeParque'},t0=Date.now()
require('./banco-prueba.cjs')(async({p,ev,assert,wait})=>{
 const foto=async q=>{await ev(()=>test.step(1,1/30));await wait(90);await p.screenshot({path:dir+'/'+q+'.jpg',quality:86})},anda=n=>ev(n=>anda(n),n),fase=()=>ev(()=>pa())
 // Apretar y soltar de verdad: la tecla, o el dedo encima de su botón (y, si no hay botones, en mitad de la pantalla).
 const cdp=movil?await p.context().newCDPSession(p):null,BOTON={KeyW:'.asoma',Space:'.calla',KeyE:'.corre'}
 const dedo=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[{x:q[0],y:q[1],id:1}]:[]})
 const baja=async k=>{if(!movil)return p.keyboard.down(k);const q=await ev(s=>{const m=document.querySelector('.mandosDentro'),b=m&&!m.hidden&&m.querySelector(s);if(!b||b.hidden)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},BOTON[k]);await dedo('touchStart',q||[195,560])}
 const sube=k=>movil?dedo('touchEnd'):p.keyboard.up(k)
 // Lo que se tiene a mano se usa con la E o con el botón de abajo.
 const usa=async texto=>{await ev(texto=>{const e=hay(texto);if(!e)throw Error('No está: '+texto+' · hay '+todos());ponte(e.x-.25,e.z-.25,Math.PI/4);anda(4);test.step(1,1/30)},texto)
  const cerca=await ev(()=>document.querySelector('#act')?.innerText.replace(/\s+/g,' ')||'');assert(cerca.includes(texto),'a mano sale «'+cerca+'» y no «'+texto+'»')
  if(movil){const b=await p.locator('#act').boundingBox();await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)}else await p.keyboard.press('KeyE');await anda(2)}

 await ev(()=>{
  test.stop?.();test.audio.activar(false);test.start(20);test.step(6,1/30);const V=test.vivo;V.V.visto=true
  Object.assign(window,{V,K:V.K,M:V.M,dt:1/30})
  // En cada paso se mira que la cámara no se quede metida en nada macizo. Bajo la pila, dentro del cubo, por debajo
  // de la puerta, entre los barrotes de la bola y entre las hojas del seto, está a propósito.
  window.malas=new Set();let seguidas=0;const APOSTA=/^dentro (pila|cubo|bola) pillada|^hallazgo (pies|aparta|achis)/
  // Se la cambia de sitio a mano: `test.resetPose` da un paso de tiempo cero y descoloca a la gente que ande por ahí.
  window.ponte=(x,z,g=0)=>{K.p.set(x,M.suelo(x,z),z);K.rumbo=K.guinada=g;M.ojoNuevo=true}
  window.anda=n=>{for(let i=0;i<n;i++){test.sim(1,dt);const m=K.activo?.motor;if(!m||!window.E||m!==E.j.motor){seguidas=0;continue}const c=K.camera.position,q={x:c.x,y:0,z:c.z},que=[E.j.pa,E.j.pa==='hallazgo'?'':E.j.mio||'',m.s.f||m.s.fase||''].filter(Boolean).join(' ')
   seguidas=M.choca(q,c.y,.005)&&!APOSTA.test(que)?seguidas+1:0;if(seguidas>5)malas.add(que+' en '+[c.x,c.y,c.z].map(v=>v.toFixed(1)))}}
  window.tecla=(t,c)=>dispatchEvent(new KeyboardEvent(t?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.suelta=()=>{for(const c of ['Space','KeyW','KeyE'])tecla(0,c)}
  window.dicho=e=>typeof e.label==='function'?e.label():e.label;window.vivos=()=>K.events.filter(e=>e.type==='vivo'&&e.permite?.(K.p));window.todos=()=>vivos().map(dicho).join(' · ');window.hay=t=>vivos().find(e=>String(dicho(e)).startsWith(t))
  window.hasta=(f,n=900)=>{for(let i=0;i<n;i++){if(f())return i;anda(1)}return f()?n:-1}
  window.PON=(s,id)=>{window.E=ESC[s];window.S=E.S;window.L=V.por[id]};window.pa=()=>E.j.pa
  window.LISTA=()=>{suelta();if(K.activo)K.soltar();if(L.activa)L.deja();anda(2);const B=S.base;ponte(B.x+.9*Math.sin(B.g+Math.PI),B.z+.9*Math.cos(B.g+Math.PI),B.g);anda(2);V.empezar(L);anda(3)}
  // Reparto fijo, para pasar por todos los rincones: `falta` se queda vacío.
  window.REPARTO=(falta,ids=S.gente)=>{const R=Object.keys(S.rincones).filter(k=>k!==falta),out={},libre=new Set(R),orden=[...ids].sort((a,b)=>S.gorra.has(b)-S.gorra.has(a));for(const k of R){const s=S.rincones[k].solo;if(s){const i=ids.find(i=>s.includes(i)&&!out[i]);if(i!=null){out[i]=k;libre.delete(k)}}}for(const i of orden){if(out[i])continue;const k=[...libre].find(k=>!(S.gorra.has(i)&&S.rincones[k].sinGorra)&&!S.rincones[k].solo)||[...libre][0];if(k){libre.delete(k);out[i]=k}}return out}
  window.CUENTA=f=>{E.j.fuerza=f||null;hay(S.base.cuenta).usa();return hasta(()=>pa()==='busca')}
  window.VE=k=>{const b=S.rincones[k].busca;ponte(b.x-Math.sin(b.g)*.5,b.z-Math.cos(b.g)*.5,b.g);anda(2);const e=hay(b.texto);e?.usa();return !!e}
  window.HALLA=k=>{const v=VE(k);let n=0;while(pa()==='hallazgo'&&n<900){if(n%24===0)tecla(1,'Space');if(n%24===17)tecla(0,'Space');anda(1);n++}tecla(0,'Space');return v&&n<900?n:-1}
  window.CORRE=bien=>{const m=E.j.motor;if(bien)tecla(1,'Space');const n=hasta(()=>{if(bien&&m.Y.largo-m.s.s<2.3)tecla(0,'Space');return m.s.fase!=='corre'},700);tecla(0,'Space');return [m.s.gano,n]}
  window.METE=k=>{const R=S.rincones[k],q=R.yo.en||R.busca;ponte(q.x,q.z,0);anda(2);const e=vivos().find(e=>Math.hypot(e.x-q.x,e.z-q.z)<.01&&/^(Apretarse|¿Está|Esconderse)/.test(dicho(e)));e?.usa();return pa()==='dentro'}
  // Aguanta como aguantaría cualquiera: aprieta cuando le entra la risa y suelta cuando se le pasa o le falta el aire.
  window.AGUANTA=(n,f=()=>false)=>{let a=false;for(let i=0;i<n&&pa()==='dentro'&&!f();i++){const s=E.j.motor.s;if(!a&&s.risa>.45&&s.aire>.3){tecla(1,'Space');a=true}else if(a&&(s.risa<.08||s.aire<.1)){tecla(0,'Space');a=false}anda(1)}if(a)tecla(0,'Space')}
  window.YA=()=>{const q=E.j.quien;if(q.est==='cuenta'){q.t=15.3;q.n=10}anda(70)}
  window.VIENE=()=>{YA();const q=E.j.quien;if(q.est!=='inspecciona'){q.sospecha=.7;q.est='mira';q.t=99;q.dura=0}AGUANTA(900,()=>{q.sospecha=Math.max(q.sospecha,.65);return q.est==='inspecciona'});return q.est}
  // La segunda ronda sin jugar la primera.
  window.SEGUNDA=(f,para=0)=>{LISTA();E.j.primera=E.j.gente[para];E.j.fuerza=f||null;E.cambio();hasta(()=>pa()==='corre',200);anda(4);return pa()}
  // Lo que no puede quedar por ahí cuando se acaba o se deja.
  window.mudos=()=>K.events.filter(e=>e.type==='ride'&&e.permite).length;window.mudos0=mudos()
  const DE_PASO=/^(Figurante|Contacto|Chanclas|Crema|Perro|Correa|Sombra de|Suelta|Ferri|Bañistas|Bicho|Tr[ií]o|Pareja|Gaviota|Gorri)/
  // Quien espera en su puesto, con las manos en los ojos o «escondido» a la vista, no es un resto: es el reclamo.
  window.reclamo=b=>Object.values(ESC).some(q=>{const r=V.por[q.plan];return !r.activa&&V.dueno.get(b.i)===q.plan&&(r.plan.de===b.i&&q.espera.s.k>0||q.S.finge?.i===b.i&&q.espera.s.finge)})
  window.restos=()=>{const m=[];if(K.activo)m.push('motor');if(V.tope!=null)m.push('cámara lenta');if(K.motion.encargo)m.push('encargo al cuerpo');if(document.body.classList.contains('enJuego'))m.push('la capa')
   if(!K.player.root.visible)m.push('no se la ve');if(!document.querySelector('.jEscondite').hidden)m.push('capa abierta');if(document.querySelector('.jEscondite .ruidoDicho,.jEscondite .numeroCuenta'))m.push('letreros')
   for(const b of K.gente){if(b.orden&&!b.orden.ruta&&!(b.orden.espera>0&&b.orden.espera!==true)&&!V.dueno.has(b.i))m.push(K.nombres[b.i]+' con orden');if(S.gente.includes(b.i)&&(b.pose.postura||b.pose.silla||b.pose.encargo&&!reclamo(b)||b.orden?.conduce))m.push(K.nombres[b.i]+' en postura')}
   if(mudos()!==mudos0)m.push('juegos mudos');if(vivos().some(e=>/Esconderse|Apretarse|está libre|Contar/.test(dicho(e))))m.push('sitios');const q=S.base.mochila;if(M.choca({x:q.x,y:0,z:q.z},M.suelo(q.x,q.z)+.1,.02))m.push('mochila en el suelo')
   return m}
  window.cosas=()=>K.scene.children.filter(o=>!DE_PASO.test(o.name||o.type)).length
 })

 for(const [sitio,id] of Object.entries(PLAN)){
  if(pide&&pide!==sitio)continue
  await ev(([s,id])=>{PON(s,id);V.V.planes={};K.partida.vivo=V.V;V.cargar();const B=E.S.base;ponte(B.x+1,B.z+1,0);anda(20);window.fov0=K.camera.fov;window.cosas0=cosas()},[sitio,id])
  const rincones=await ev(()=>Object.keys(S.rincones)),n=await ev(()=>S.gente.length)

  // ---- Se llega andando a cada rincón, y desde cada rincón a la base.
  const caminos=await ev(()=>Object.entries(S.rincones).flatMap(([k,R])=>[R.busca,R.yo.en||R.busca].map(q=>{const y=M.suelo(q.x,q.z),d=M.camino({x:q.x,y,z:q.z},[[S.base.x,S.base.z]]);return d?.length||M.recto(q.x,q.z,S.base.x,S.base.z)?null:k})).filter(Boolean));assert(caminos.length<3,sitio+': no hay camino desde '+caminos)

  // ---- De lejos se ve a qué se juega: quien lo propone cuenta contra la pared; si te acercas, se vuelve y suelta la postura.
  const reclama=await ev(()=>{const q=E.espera.s,B=S.base,b=M.vecino(L.plan.de),a=d=>ponte(B.x-Math.sin(B.g)*d,B.z-Math.cos(B.g)*d,B.g);a(9);const n=hasta(()=>q.f==='cuenta'&&q.k>.9&&!!b.pose.encargo,1500);a(3.2);return [n>=0,hasta(()=>q.f==='llama'&&!b.pose.encargo,90)>=0]});assert.deepEqual(reclama,[true,true],sitio+': quien lo propone no cuenta contra la pared, o no se vuelve')

  // ---- Paras tú, con los dedos de verdad.
  await ev(()=>{LISTA();const B=S.base;ponte(B.x+2.4*Math.sin(B.g+Math.PI),B.z+2.4*Math.cos(B.g+Math.PI),B.g)});assert.equal(await ev(()=>hasta(()=>E.j.gente.filter(o=>{const [x,z]=S.base.corro(E.j.gente.indexOf(o));return M.dist(M.vecino(o.i).p,{x,z})<1}).length>=4,700)>=0),true,sitio+': no se hace el corro')
  const cuenta=await ev(()=>S.base.cuenta);await usa(cuenta);assert.equal(await fase(),'cuenta')
  assert(await ev(()=>hasta(()=>E.j.motor.s.n>=3,200))>=0,sitio+': no cuenta');await foto(sitio+'-1-cuenta')
  await baja('Space');await anda(10);assert(await ev(()=>E.j.motor.s.mira>.6),sitio+': no se mira entre los dedos');await foto(sitio+'-2-entre-dedos');await anda(28);await sube('Space')
  assert(await ev(()=>E.j.motor.s.pillo>0),sitio+': mirar sale gratis')
  assert(await ev(()=>hasta(()=>pa()==='busca'))>=0,sitio+': la cuenta no acaba')
  const donde=await ev(()=>E.j.gente.map(o=>[o.rincon,o.sitio&&M.dist(M.vecino(o.i).p,o.r)<.9]));assert.equal(new Set(donde.map(d=>d[0])).size,n,sitio+': comparten rincón '+donde);assert(donde.every(d=>d[1]),sitio+': alguien no ha llegado '+JSON.stringify(donde))
  // Primero, donde no hay nadie: también pasa algo, y se sigue buscando.
  const vacio=rincones.find(k=>!donde.some(d=>d[0]===k));if(vacio){assert(await ev(k=>HALLA(k),vacio)>0,sitio+': rincón vacío '+vacio);assert.equal(await ev(()=>pa()+E.j.gente.filter(o=>o.visto).length),'busca0')}
  // Uno, a mano; los demás, de corrido.
  const primero=donde[0][0];await usa(await ev(k=>S.rincones[k].busca.texto,primero));assert.equal(await fase(),'hallazgo')
  for(let i=0;i<40&&await fase()==='hallazgo';i++){await baja('Space');await anda(17);if(i===1)await foto(sitio+'-3-hallazgo');await sube('Space');await anda(7)}
  assert.equal(await ev(()=>E.j.gente.filter(o=>o.visto).length),1,sitio+': '+primero+' no se deja encontrar')
  const resto=donde.slice(1).map(d=>d[0]);for(const k of resto.slice(0,-1))assert(await ev(k=>{anda(30);return HALLA(k)},k)>0,sitio+': no se encuentra a quien está en '+k)
  // Quien queda sale corriendo: mantener y soltar al final gana.
  await ev(k=>{anda(30);HALLA(k)},resto.at(-1));assert.equal(await fase(),'carrera');await baja('Space');await ev(()=>hasta(()=>E.j.motor.Y.largo-E.j.motor.s.s<3.2||E.j.motor.s.fase!=='corre',500));await foto(sitio+'-4-carrera');await ev(()=>hasta(()=>E.j.motor.Y.largo-E.j.motor.s.s<2.25||E.j.motor.s.fase!=='corre',90));await sube('Space')
  assert(await ev(()=>hasta(()=>E.j.motor.s.fase!=='corre',200))>=0);assert.equal(await ev(()=>E.j.motor.s.gano),true,sitio+': corriendo bien se pierde')

  // ---- Te escondes tú.
  assert(await ev(()=>hasta(()=>pa()==='corre',400))>=0,sitio+': no se cambian los papeles');await anda(45);const mio=rincones.find(k=>k!==primero)
  // Si el rincón está libre, se entra con la tecla (o el botón); si ya hay alguien, se le pide sitio.
  const letrero=await ev(k=>{const R=S.rincones[k],q=R.yo.en||R.busca,e=vivos().find(e=>Math.hypot(e.x-q.x,e.z-q.z)<.01&&/^(Esconderse|Apretarse)/.test(dicho(e)));return e?dicho(e):null},mio)
  if(letrero)await usa(letrero)
  if(await fase()!=='dentro')assert(await ev(L=>L.some(k=>METE(k)),rincones),sitio+': no hay quien se esconda')
  await anda(50);await foto(sitio+'-5-escondida');await baja('Space');await anda(12);assert(await ev(()=>E.j.motor.s.calla>.8),sitio+': no se tapa la boca');await foto(sitio+'-6-boca');await sube('Space')
  await baja('KeyW');await anda(12);assert(await ev(()=>E.j.motor.s.asoma>.8),sitio+': no se asoma');await foto(sitio+'-7-asomada');await sube('KeyW')
  // Quien para busca de verdad, y la ronda no se eterniza.
  const dura=await ev(()=>{YA();const a=E.j.quien.rato;let v=0,t=0;const q=E.j.quien;while(pa()==='dentro'&&t++<4200){if(q.est==='inspecciona'&&!q.vi){v++;q.vi=true}else if(q.est!=='inspecciona')q.vi=false;AGUANTA(1)}return [pa(),v,+(t/30).toFixed(0),E.j.rendida]});assert(dura[0]==='carrera2'&&dura[1]>0&&dura[2]<130,sitio+': la búsqueda '+dura)
  await baja('Space');await ev(()=>hasta(()=>E.j.motor.Y.largo-E.j.motor.s.s<2.25||E.j.motor.s.fase!=='corre',500));await sube('Space');await ev(()=>hasta(()=>E.j.motor.s.fase!=='corre',200));const g2=await ev(()=>E.j.motor.s.gano)
  assert(await ev(()=>hasta(()=>L.e.estado===2,400))>=0,sitio+': la ronda no acaba');await anda(10);await foto(sitio+'-8-fin')
  const fin=await ev(()=>[L.e.n,L.e.datos.palos||0,L.e.datos.ultimo,L.e.marca]);assert(fin[0]===n+1&&fin[1]===(g2?1:0)&&rincones.includes(fin[2])&&fin[3]>0,sitio+': al acabar '+fin)
  await ev(()=>{for(let i=0;i<60&&V.fiesta.activa;i++){tecla(1,'Space');tecla(0,'Space');anda(14)}hasta(()=>!V.fiesta.activa,300);anda(60)});assert.deepEqual(await ev(()=>restos()),[],sitio+': al acabar queda algo')
  // ---- Y se repite desde la propia base, sin buscar en el cuaderno.
  assert(await ev(()=>{const B=S.base;ponte(B.x-Math.sin(B.g)*1.2,B.z-Math.cos(B.g)*1.2,B.g);const n=hasta(()=>!!(hay('¡Otra ronda')||hay('Otra vez')),1500),e=hay('¡Otra ronda');if(e){e.usa();anda(4)}const va=n>=0&&(!e||L.activa);if(L.activa)V.dejar(L);anda(30);return va}),sitio+': no se puede repetir desde la base')
  console.log(sitio,'· los dos papeles; me buscan',dura[2]+' s y miran',dura[1],'veces en mi rincón; carrera final',g2?'ganada':'perdida')

  // ---- Todos los rincones, por los dos lados.
  const fallos=await ev(()=>{const m=[];for(const k of Object.keys(S.rincones)){
    const f=REPARTO(null);const quien=Object.entries(f).find(([,v])=>v===k)?.[0];if(quien==null){const falta=Object.keys(S.rincones).find(q=>q!==k&&!S.rincones[q].solo);Object.assign(f,{},REPARTO(falta))}
    LISTA();CUENTA(f);if(E.j.gente.some(o=>o.rincon===k)){if(HALLA(k)<0)m.push('no sale '+k);if(!E.j.gente.find(o=>o.rincon===k)?.visto)m.push('sigue escondido '+k)}
    const g={...f};const para=S.gente.findIndex(i=>g[i]===k),i=para<0?0:para;delete g[S.gente[i]];if(Object.values(g).includes(k))m.push('mal reparto '+k)
    SEGUNDA(g,i);if(!METE(k)){m.push('no se entra en '+k+' ('+todos()+')');continue}if(VIENE()!=='inspecciona')m.push('no miran en '+k);else{AGUANTA(400,()=>E.j.quien.est!=='inspecciona');if(pa()!=='dentro')m.push('aguantando se pierde en '+k)}
    if(pa()==='dentro'){VIENE();anda(20);E.j.quien.descubre();if(!(hasta(()=>pa()==='carrera2',120)>=0))m.push('pillada sin carrera en '+k);else{const [g,n]=CORRE(false);if(g!==false||n<0)m.push('sin correr no se pierde en '+k)}}}
   return m});assert.deepEqual(fallos,[],sitio+': '+fallos.join(' · '))

  // ---- Dejarlo a medias en cualquier momento: con la tecla de salir, desde el cuaderno o cargando partida.
  const FASES=['corro','cuenta','busca','hallazgo','carrera','cambio','corre','dentro','pillada','carrera2','fiesta'],colgado=await ev(FASES=>{
   const m=[],lleva={corro(){LISTA();anda(25)},cuenta(){LISTA();E.j.fuerza=null;hay(S.base.cuenta).usa();anda(90);tecla(1,'Space');anda(8)},busca(){LISTA();CUENTA();anda(10)},hallazgo(){lleva.busca();VE(E.j.gente[0].rincon);anda(26);tecla(1,'Space');anda(5)},
    carrera(){lleva.busca();for(const o of [...E.j.gente]){HALLA(o.rincon);anda(8)}anda(12)},cambio(){LISTA();E.j.primera=E.j.gente[0];E.cambio();anda(40)},corre(){SEGUNDA(null,1);anda(30)},dentro(){SEGUNDA(null,2);Object.keys(S.rincones).some(k=>METE(k));anda(50);tecla(1,'KeyW');anda(6)},
    pillada(){lleva.dentro();tecla(0,'KeyW');VIENE();E.j.quien.descubre();anda(8)},carrera2(){lleva.pillada();hasta(()=>pa()==='carrera2',100);anda(12)},fiesta(){lleva.carrera2();CORRE(true);hasta(()=>pa()==='fiesta',120);anda(10)}}
   for(const f of FASES)for(const como of ['escape','dejar','cargar']){
    lleva[f]();const era=pa(),motor=!!K.activo
    if(como==='escape'){tecla(1,'Escape');tecla(0,'Escape');suelta();anda(4);if(document.body.dataset.panel){tecla(1,'Escape');tecla(0,'Escape');anda(4)}if(motor&&K.activo&&E.j.motor===K.activo.motor&&!['cambio','corre','fiesta'].includes(pa())&&pa()===era&&f!=='carrera')m.push(f+': Escape no saca');if(!L.activa&&f!=='fiesta')m.push(f+': Escape cierra el plan');if(K.activo)K.soltar();anda(20);V.dejar(L)}
    else if(como==='dejar')V.dejar(L);else{K.partida.vivo=JSON.parse(JSON.stringify(V.V));V.cargar()}
    suelta();if(V.fiesta.activa){for(let i=0;i<60&&V.fiesta.activa;i++){tecla(1,'Space');tecla(0,'Space');anda(14)}anda(240)}anda(50);const r=restos();if(r.length)m.push(f+' ('+era+') con '+como+': '+r.join(', '));if(Math.abs(K.camera.fov-fov0)>8)m.push(f+' con '+como+': la lente en '+K.camera.fov.toFixed(1))} // bajo techo la del paseo abre un poco
   if(cosas()-cosas0>25)m.push('quedan '+(cosas()-cosas0)+' cosas de más');return m},FASES);assert.deepEqual(colgado,[],sitio+' · '+colgado.join('\n'))

  // ---- Una partida guardada por otra versión, o tocada a mano, no rompe nada.
  await ev(id=>{for(const datos of [{palos:'muchos',ultimo:'cocina'},{palos:-4,ultimo:7},{palos:1e9},null]){V.V.planes[id]={estado:2,n:99,datos};K.partida.vivo=JSON.parse(JSON.stringify(V.V));V.cargar();anda(5);SEGUNDA(null,0);Object.keys(S.rincones).some(k=>METE(k));YA();AGUANTA(120);V.dejar(L);anda(20)}},id)
  const malas=await ev(()=>{const m=[...malas];malas.clear();return m});assert.deepEqual(malas,[],sitio+': la cámara se mete en lo macizo · '+malas.slice(0,8).join(' · '))
  console.log(sitio,'·',rincones.length,'rincones por los dos lados y',FASES.length,'momentos para dejarlo, limpios')
 }
 // ---- Con las animaciones reducidas, ni temblores ni cámara lenta.
 await ev(()=>{K.prefs.quieto=true;SEGUNDA(null,0);Object.keys(S.rincones).some(k=>METE(k));YA();E.j.motor.corre('sale');const m=CORRE(true);if(V.tope!=null)throw Error('cámara lenta con animaciones reducidas');V.dejar(L);K.prefs.quieto=false;anda(20);return m})
 console.log('Escondite',movil?'con el dedo':'con teclas','·',((Date.now()-t0)/1000).toFixed(0)+' s')
},movil?{width:390,height:844,touch:true,semilla:20050712}:{semilla:20050712})
