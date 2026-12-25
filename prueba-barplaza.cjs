// El bar de la plaza, de punta a punta y con mandos de verdad: suben las persianas, se pide de todo, se dan vueltas en
// el taburete, se echa una partida, se hace el rincón y se sale a medias de cada cosa. Al irse no puede quedar nada.
const fs=require('node:fs'),tactil=process.argv.includes('--tactil'),ancho=tactil?390:1280,fotos=process.argv.includes('--fotos')
if(fotos)fs.mkdirSync('qa/barplaza',{recursive:true})
require('./banco-prueba.cjs')(async({p,start,ev,assert})=>{
 const t0=Date.now(),dice=(...q)=>console.log(((Date.now()-t0)/1000).toFixed(0).padStart(3)+' s',...q)
 await start()
 // Una partida de antes de que hubiera bar: sin su clave, está cerrado.
 await ev(()=>{test.stop();test.audio.activar(false);test.prefs.trato=true;delete test.partida.barPlaza;test.vivo.M.local.limpiar();test.start(13);test.sim(6,1/30)})
 const foto=async n=>{if(!fotos)return;await ev(()=>test.step(1,1/30));await p.waitForTimeout(150);await p.screenshot({path:'qa/barplaza/'+ancho+'-'+n+'.jpg',quality:92})}
 const cdp=tactil?await p.context().newCDPSession(p):null
 // ── Lo que hace falta dentro de la página: un jugador que solo sabe apretar y soltar ──
 await ev(tactil=>{
  const K=test.vivo.K,X=window.X=test.vivo.M.local,B=X.barra,D=X.domino,Q=X.rincon,capa=()=>document.querySelector('.jugando:not([hidden])')
  const tecla=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c,key:c,bubbles:true,cancelable:true})),bajas=new Map(),BOTON={KeyS:'.sopla',ArrowLeft:'.limon',ArrowRight:'.fresa'}
  const dedo=(el,t,x,y)=>el.dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',isPrimary:true,button:0,buttons:t==='pointerup'?0:1,clientX:x,clientY:y,bubbles:true,cancelable:true}))
  const M=window.mandos={
   baja(c,x,y){if(bajas.has(c))return;if(!tactil){bajas.set(c,1);tecla('keydown',c);return}const el=BOTON[c]?document.querySelector('.barUI '+BOTON[c]):capa();if(!el||el.hidden)return;const r=el.getBoundingClientRect();x??=r.x+r.width/2;y??=r.y+r.height*.62;bajas.set(c,[el,x,y]);dedo(el,'pointerdown',x,y)},
   sube(c){const q=bajas.get(c);if(!q)return;bajas.delete(c);if(!tactil)tecla('keyup',c);else dedo(q[0],'pointerup',q[1],q[2])},
   suelta(){for(const c of [...bajas.keys()])M.sube(c)},hay:c=>bajas.has(c),
   sal(){M.suelta();if(tactil)capa()?.querySelector('.volverAca').click();else{tecla('keydown','Escape');tecla('keyup','Escape')}}}
  const vai=t=>{const f=(t/.95)%2;return f<1?f:2-f}
  let t=0,clave='',f0=0,ya=false,a0=0,pedia='',dado=0
  // Un fotograma de juego. `aj` son las torpezas: llegar tarde al vaso, soplar de más, no soplar… y la prisa, que es aguantar.
  window.pilota=(aj={})=>{const dt=1/30;t+=dt
   const s=B.s
   if(s){const m=s.modo,k=m?m.n+(m.fase||''):'';if(k!==clave){M.suelta();clave=k;f0=t;ya=false}if(!m){if(aj.prisa&&s.fase==='sirve'&&!s.boton)M.baja('Space');return}
    const h=t-f0,F=m.fase||'',V=B.vj.vasos
    switch(m.n){
     case 'vuelo':F==='viene'&&!aj.tarde&&V.horchata.g.position.z>B.v0-.20?M.baja('Space'):M.sube('Space');break
     case 'pajita':{const n=V[s.id].liq.nivel;if(!aj.pinchazo&&(n<.55&&!ya||M.hay('KeyS'))){if(!ya){M.sube('Space');M.baja('KeyS');ya=t+(aj.sopla??1.2)}else if(t>ya)M.sube('KeyS')}else if(aj.pinchazo||h%2.2<1.05)M.baja('Space');else M.sube('Space');break}
     case 'palancas':{const n=V.granizado.liq.nivel,k=B.vj.monte.userData.k||0;if(n<.5)M.baja('ArrowLeft');else if(!m.hecho&&(n<1||k<(aj.derrama?2:.6))){M.sube('ArrowLeft');M.baja('ArrowRight')}else M.suelta();break}
     case 'licua':if(B.asomada)M.baja('Space');break
     case 'trago':h%2<1.35?M.baja('Space'):M.sube('Space');break
     case 'punto':if(h*.42>(aj.punto||.88))M.baja('Space');break
     case 'bocados':F==='lista'&&h>.2?M.baja('Space'):M.sube('Space');break
     case 'bravas':if(F==='plato'&&h>.2)M.baja('Space');else if(F==='boca'){if(aj.quema?h>.2:h>1.5){if(!ya){M.sube('Space');ya=h}else if(h>ya+.12&&!M.hay('Space'))M.baja('Space');else if(h>ya+.2)M.sube('Space')}else if(!aj.quema)M.baja('Space')}else M.sube('Space');break
     default:if(F==='hueso'||F==='bola'){if(!M.hay('Space')){if(h>.3){M.baja('Space');a0=t}}else{const a=t-a0;if(vai(a+dt)>=m.justo()+(aj.falla||0)&&a>.12)M.sube('Space')}}else if((F==='plato'||F==='quieto'||F==='cuatro')&&h>.3)M.baja('Space');else M.sube('Space')}
    return}
   const d=D.s
   if(d){const m=d.modo||(d.fase==='juega'&&d.mov<2.7?'mezcla':'');if(m!==clave){clave=m;f0=t}const h=t-f0
    if(m==='elige'){if(h>.35)M.baja('Space',...(tactil?enFicha(aj.ficha):[]))}else if(m==='alza'){if(h>(aj.alza??.7))M.sube('Space')}else if(m==='mezcla'){if(h>.4)M.baja('Space')}else M.sube('Space')
    return}
   if(Q.s){const g=document.querySelector('.jugando:not([hidden]) .ensena'),pide=g&&!g.hidden&&!g.classList.contains('adios')?g.dataset.q:''
    if(!M.hay('Space')&&pide){M.baja('Space');pedia=pide;dado=t}else if(M.hay('Space')&&(pedia==='manten'?aj.hasta?Q.s.f>aj.hasta||t-dado>9:t-dado>(aj.manten??1.6):t-dado>.1))M.sube('Space')}}
  // Dónde está en la pantalla la ficha que se quiere coger.
  const enFicha=j=>{const s=D.s,L=X.mesa.S.manos[2],f=L[j??s.j]||L[s.j],v=X.W([f.u,f.y,f.v]).project(K.camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}
  // Pedir de la carta. Con el dedo se toca el plato donde está dibujado, que para eso está: tiene que caber en la
  // pantalla y no quedar debajo de ningún botón. Con teclas basta con tenerlo señalado.
  // Si hay gol en la tele, todos miran allí un momento: se espera a que vuelvan.
  window.pide=(id,n=20,dt=1/30)=>{const s=B.s;s.i=B.COSAS.findIndex(o=>o.id===id);mandos.suelta();test.sim(n,dt);for(let i=0;s.gol>0&&i<200;i++)test.sim(s.gol>dt?1:n,dt);if(!tactil){M.baja('Space');M.sube('Space')}
   else{const v=X.W(B.COSAS[s.i].q).project(K.camera),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight,el=document.elementFromPoint(x,y);if(!(v.z<1&&x>12&&x<innerWidth-12&&y>12&&y<innerHeight-12))return id+' no se ve: '+[x|0,y|0];if(el?.closest('button'))return id+' está debajo de un botón';M.baja('Space',x,y);M.sube('Space')}
   return s.fase==='sirve'?'':id+' no se pide: '+s.fase}
  // Juega hasta que se cumpla algo. Apunta por qué fases ha ido pasando.
  window.fase=()=>{const s=B.s;return s?s.fase+':'+(s.modo?s.modo.n+'/'+(s.modo.fase||''):''):D.s?D.s.fase+':'+(D.s.modo||''):Q.s?Q.s.fase:''}
  window.juega=(hasta,seg=60,aj)=>{const vistas=[];let n=0;while(n<seg*30){if(hasta())break;pilota(aj);test.sim(1,1/30);n++;const k=fase();if(k&&!vistas.some(q=>q[0]===k))vistas.push([k,n])}return {s:+(n/30).toFixed(1),bien:!!hasta(),vistas}}
  // Todo lo que se ve dentro del local y en quien juega: para comparar antes y después.
  const PASAJERO=/bigote|mosca|motas|vaho|humo|niebla|gorri|bicho|conchi$|ramon ?$/i
  const visto=()=>{const r=new Set(),ve=(o,n)=>{if(!o.visible)return;const q=n+'/'+(o.name||o.type);if(PASAJERO.test(q))return;if(o.isMesh||o.isPoints)r.add(q);for(const c of o.children)ve(c,q)};ve(X.cosas.I,'');ve(test.player.root,'yo');return r}
  const cuenta=()=>{let n=0;X.cosas.I.traverse(()=>n++);test.player.root.traverse(()=>n++);return n+100*K.scene.children.filter(o=>/Mochila/.test(o.name)).length}
  window.apunta=()=>{window.antes={v:visto(),n:cuenta(),fov:test.camera.fov,capas:document.querySelectorAll('.jugando').length}}
  // Lo que ha quedado por medio, si es que ha quedado algo.
  window.queda=(sueltos=0)=>{const q=[],g=test.get(),P={x:g.p[0],y:g.p[1],z:g.p[2]},v=visto()
   if(K.activo||g.active)q.push('sigue activo '+g.active);if(capa()||document.body.classList.contains('enJuego'))q.push('sigue la capa del juego')
   for(const n of ['mudo','ocupa','juegan'])if(X[n])q.push('X.'+n);if(X.ritmo!==1)q.push('ritmo '+X.ritmo);for(const n of ['servir','servir-b','fichas','rincon','abrir'])if(X.guion.hay(n))q.push('guion '+n)
   for(const n of v)if(!antes.v.has(n))q.push('se ve '+n);const m=cuenta();if(m>antes.n+sueltos)q.push('objetos de más: '+(m-antes.n))
   if(Math.abs(test.camera.fov-antes.fov)>9)q.push('fov '+test.camera.fov.toFixed(1));if(Math.abs(P.y-test.floorAt(P.x,P.z))>.03)q.push('flota a '+(P.y-test.floorAt(P.x,P.z)).toFixed(3));if(test.resolve({...P},P.y))q.push('dentro de algo en '+X.uv.map(n=>n.toFixed(2)))
   if(K.motion.encargo||X.yoCuerpo.H.some(h=>h.K))q.push('las manos siguen mandadas');if(!X.gente.todos.every(o=>Number.isFinite(o.u+o.v)))q.push('alguien se ha perdido')
   return q}
  // El vaho del arcón se deshace despacio: se le da tiempo, pero se tiene que ir.
  window.posado=n=>{for(let i=0;i<50&&queda(n).some(q=>/\/(Frío|Vapor)$/.test(q));i++)test.sim(2,1/30);return queda(n)}
  // A un sitio del local, mirando hacia donde se diga.
  window.ponte=(u,v,g)=>{const [x,z]=X.enBar(u,v);test.pose(x,z,X.rumboBar(g),.06);test.sim(8,1/30)}
 },tactil)
 const nada=async(que,sueltos)=>{const q=await ev(n=>{test.sim(45,1/30);return posado(n)},sueltos||0);assert.deepEqual(q,[],que+': queda algo por medio')}
 const actuar=async()=>{if(tactil){await ev(()=>test.step(1,1/30));const b=await p.locator('#act').boundingBox();assert(b,'No sale el botón de hacer');await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)}else await p.keyboard.press('e')}
 const salir=async()=>{if(tactil)await p.locator('.jugando:not([hidden]) .volverAca').tap();else await p.keyboard.press('Escape')}
 const andar=async(si)=>{if(tactil)await ev(si=>test.setKeys(si?{KeyW:true}:{}),si);else await p.keyboard[si?'down':'up']('w')}

 // ── Cerrado. Nadie entra, y al acercarse sube el telón ──
 const cerrado=await ev(()=>{ponte(-17.4,1.2,Math.PI/2);const [x,z]=X.enBar(-9.3,1.65),muro=!!test.resolve({x,z},.13);return {ab:X.abierto,a:X.B.a,muro,puerta:test.events.filter(e=>e.puerta?.nombre==='El bar de la plaza').some(e=>e.permite(test.player.root.position)),familia:test.vivo.M.gentio.vivos.some(o=>o.q.grupo==='terrazaBar')}})
 assert.deepEqual(cerrado,{ab:false,a:0,muro:true,puerta:false,familia:false},'Cerrado de verdad: sin puerta, sin hueco y sin terraza')
 await ev(()=>apunta());await andar(true);await ev(()=>{let n=0;while(!X.abrir.activa&&n++<150)test.sim(1,1/30)});await andar(false)
 assert(await ev(()=>X.abrir.activa),'La escena empieza sola al acercarse andando')
 // Ayudar a subir, con la mano de verdad la primera vez.
 await ev(()=>{let n=0;while(!X.abrir.s?.pide&&n++<600)test.sim(1,1/30)});await foto('abrir')
 if(tactil)await p.touchscreen.tap(ancho/2,520);else await p.keyboard.press('Space')
 assert(await ev(()=>X.abrir.s.dado),'Un toque es un empujón')
 const abre=await ev(()=>{let n=0;const L=new Set();while(X.abrir.activa&&n++<1500){if(X.abrir.s?.pide&&!X.abrir.s.dado){mandos.baja('Space');mandos.sube('Space')}test.sim(1,1/30);for(const q of X.cosas.P)L.add(q.ab>.95)}return {s:+(n/30).toFixed(1),a:test.partida.barPlaza.a,ab:X.abierto,sube:X.cosas.P.every(q=>q.ab===1),uv:X.uv.map(n=>+n.toFixed(1)),muro:!!test.resolve({x:X.enBar(-9.3,1.65)[0],z:X.enBar(-9.3,1.65)[1]},.13)}})
 dice('Abre',JSON.stringify(abre));assert(!await ev(()=>X.abrir.activa)&&abre.a===1&&abre.ab&&abre.sube&&!abre.muro,'Queda abierto y guardado');assert(abre.uv[0]>-9,'Y quien juega, dentro')
 await foto('abierto');await ev(()=>{test.sim(60,1/30);antes.v=new Set([...antes.v]);X.cosas.I.visible=true})
 // Marcharse a medias, en cualquier momento, también lo deja abierto; y otra partida vuelve a estar como diga.
 const medias=await ev(()=>{const r=[];for(const s of [.4,4,9,12,14.5,18,21,24]){X.limpiar();test.partida.barPlaza={a:0,n:0,v:0,d:0};test.start(13);test.sim(4,1/30);ponte(-14.9,1.2,Math.PI/2);let n=0;while(!X.abrir.activa&&n++<60)test.sim(1,1/30);if(!X.abrir.activa){r.push([s,'no empieza']);continue}test.sim(Math.round(s*30),1/30);mandos.sal();test.sim(40,1/30);const q=queda().filter(x=>!x.startsWith('se ve'));if(X.abrir.activa||!X.abierto||X.B.a!==1||X.cosas.P.some(p=>p.ab<1)||X.cosas.tab.some(t=>Math.abs(t.vuelco)>.01||t.du))q.push('a medio abrir');if(q.length)r.push([s,...q])}return r})
 assert.deepEqual(medias,[],'Se salga cuando se salga, abierto y recogido');dice('A medias, bien')

 // ── Entra y sale andando ──
 const paseo=await ev(()=>{const r=[],va=(u,v,g,n)=>{ponte(u,v,g);test.setKeys({KeyW:true});test.sim(n,1/30);test.setKeys({});test.sim(4,1/30);return X.uv.map(n=>+n.toFixed(2))};for(const v of [-1.7,1.6,4.8])r.push(va(-11,v,Math.PI/2,45));r.push(va(-7.4,1.6,-Math.PI/2,60));r.push(va(-5.6,-1.2,Math.PI/2,40));return r})
 dice('Andando',JSON.stringify(paseo));assert(paseo.slice(0,3).every(q=>q[0]>-9),'Se entra por los tres huecos');assert(paseo[3][0]<-9.7,'Y se sale');assert(paseo[4][0]<-3.6,'La barra para')

 // ── La barra: todo lo que se pide, entero y a medias ──
 await ev(()=>{test.start(13);test.sim(4,1/30);X.limpiar();ponte(-4.9,1.15,Math.PI/2);test.sim(50,1/30);apunta()})
 assert.match(await ev(()=>JSON.stringify([test.proxima()?.label,test.proxima()?.texto])),/taburete/,'El taburete se ofrece');await actuar()
 assert(await ev(()=>{let n=0;while(X.barra.s?.fase!=='elige'&&n++<150)test.sim(1,1/30);test.sim(15,1/30);return X.barra.s?.fase==='elige'}),'Se sube al taburete')
 await foto('barra')
 // Señalar con las flechas (o con los botones de los lados) y pedir de un toque.
 const i0=await ev(()=>X.barra.s.i);if(tactil)await p.locator('.barUI .der').tap();else await p.keyboard.press('ArrowRight');assert.equal(await ev(()=>{test.sim(4,1/30);return X.barra.s.i}),(i0+1)%7,'De lado se cambia de idea')
 const CARTA=['horchata','granizado','bikini','batido','bravas','aceitunas','papel'],fases={}
 for(const id of CARTA){
  const r=await ev(id=>{const B=X.barra,n0=X.B.n,mal=pide(id);if(mal)return {mal};const r=juega(()=>B.s?.fase==='elige',70);return {...r,mas:X.B.n-n0,ultimo:X.B.p}},id)
  assert(r.bien,id+' no se acaba: '+JSON.stringify(r));if(id!=='papel')assert(r.mas===1&&r.ultimo===id,id+' no se apunta');fases[id]=r.vistas;dice(id,r.s+' s,',r.vistas.map(q=>q[0].replace('sirve:','')).filter(Boolean).join(' '))}
 // Las torpezas también tienen final: nadie se queda sin merienda.
 for(const [id,aj] of [['horchata',{tarde:true,sopla:4}],['granizado',{derrama:true,pinchazo:true}],['bikini',{punto:1.35}],['bravas',{quema:true}],['aceitunas',{falla:.35}],['papel',{falla:-.4}]]){
  const r=await ev(([id,aj])=>{const B=X.barra,mal=pide(id);if(mal)return {mal};return juega(()=>B.s?.fase==='elige',80,aj)},[id,aj]);assert(r.bien,id+' con torpeza no se acaba: '+JSON.stringify([aj,r]))}
 dice('Torpezas, bien')
 await salir();await nada('La barra',3)
 // Salir en mitad de cada fase: un poco después de que empiece.
 let salidas=0
 for(const id of CARTA){
  const q=await ev(([id,F])=>{const r=[],B=X.barra;for(const f of F){ponte(-4.9,1.15,Math.PI/2);B.entra();let k=0;while(B.s?.fase!=='elige'&&k++<150)test.sim(1,1/30);const mal=pide(id);if(mal){r.push([id,f,mal]);continue}if(!juega(()=>fase()===f,40,{prisa:true}).bien)r.push([id,f,'no se llega']);for(let i=0;i<4;i++){pilota({prisa:true});test.sim(1,1/30)}mandos.sal();test.sim(40,1/30);const q=queda(3);if(q.length)r.push([id,f,...q])}return r},[id,fases[id].map(q=>q[0]).filter(q=>q!=='elige:')]);salidas+=fases[id].length-1;assert.deepEqual(q,[],'Al dejarlo a medias queda algo')}
 dice(salidas+' salidas a medias, bien')

 // ── El taburete, a dar vueltas ──
 const giro=await ev(()=>{ponte(-4.9,1.15,Math.PI/2);const B=X.barra;X.B.v=0;B.entra();let k=0;while(B.s?.fase!=='elige'&&k++<150)test.sim(1,1/30);test.sim(20,1/30);if(document.querySelector('.barUI .der')){dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',key:'ArrowRight',bubbles:true}));test.sim(190,1/30);dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight',key:'ArrowRight',bubbles:true}))}const w=Math.abs(B.s.w);let mareo=0,piz=false;for(let i=0;i<1100&&(B.s.giro||B.s.mareo>0||B.s.pizarra>0||i<30);i++){test.sim(1,1/30);mareo=Math.max(mareo,B.s.mareo);piz||=B.s.pizarra>0}return {w,mareo,piz,v:X.B.v,fase:B.s.fase,giro:B.s.giro}})
 dice('Vueltas',JSON.stringify(giro));assert(giro.w>6&&giro.mareo>.9&&giro.piz&&giro.v>=8&&giro.fase==='elige'&&!giro.giro,'Gira, marea y se apunta el récord');await salir();await nada('El taburete',3)

 // ── El dominó: una partida entera, y levantarse a medias ──
 await ev(()=>{ponte(-8.3,5,Math.PI/2);test.sim(30,1/30);apunta()});await actuar()
 const partida=await ev(()=>{const d=X.B.d,r=juega(()=>X.B.d>d,90);const fin=juega(()=>X.domino.s?.modo==='elige',30);return {...r,otra:fin.bien,d:X.B.d-d}})
 dice('Dominó',partida.s+' s,',partida.vistas.map(q=>q[0]).join(' '));assert(partida.bien&&partida.d===1&&partida.otra,'Se gana y se reparte otra');await foto('domino');await salir();await nada('El dominó')
 // Con la que no casa: la prueba, no pega, y vuelve a la mano.
 const mala=await ev(()=>{const D=X.domino,ve=n=>{ponte(-8.3,5,Math.PI/2);test.sim(n,1/30)};ve(10);const e=test.proxima();if(!e)return 'no se ofrece';test.runAction?0:0;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e',bubbles:true}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE',key:'e',bubbles:true}));let puestas=0;const r=juega(()=>{if(D.s?.modo!=='elige'||X.mesa.S.puntas[0]<0)return false;const L=X.mesa.S.manos[2],j=L.findIndex(f=>!X.mesa.jugadas(2).some(q=>q[0]===f));if(j<0)return false;D.s.j=j;return true},60);if(!r.bien)return r;const n=X.mesa.S.manos[2].length;test.sim(6,1/30);if(D.s.modo!=='elige')return 'ya no elige';const tecla=t=>dispatchEvent(new KeyboardEvent(t,{code:'Space',key:' ',bubbles:true}));mandos.suelta();tecla('keydown');const no=D.s.modo;tecla('keyup');test.sim(40,1/30);return [no,D.s.modo,X.mesa.S.manos[2].length===n]})
 dice('La que no casa',JSON.stringify(mala));assert.deepEqual(mala,['no','elige',true]);await ev(()=>mandos.sal());await nada('El dominó')
 const d2=await ev(F=>{const r=[];for(const n of F){ponte(-8.3,5,Math.PI/2);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e',bubbles:true}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE',key:'e',bubbles:true}));for(let i=0;i<n;i++){pilota();test.sim(1,1/30)}const f=X.domino.s?.modo||X.domino.s?.fase;mandos.sal();test.sim(45,1/30);const q=queda();if(q.length)r.push([f,n,...q])}return r},[12,40,...partida.vistas.map(q=>q[1]+5)]);assert.deepEqual(d2,[],'Al levantarse a medias queda algo');dice('Se levanta cuando quiere')

 // ── El rincón: el chicle, el arcón y las patatas ──
 const RATOS={chicle:[-7.9,3],arcon:[-7.6,-3.4],patatas:[-6,-3.9]}
 for(const [id,[u,v]] of Object.entries(RATOS)){
  await ev(([u,v])=>{X.limpiar();ponte(u,v,-Math.PI/2);test.sim(60,1/30);apunta()},[u,v]);await actuar();assert.equal(await ev(()=>{test.sim(2,1/30);return X.rincon.s?.r.id}),id,'Se ofrece '+id)
  const r=await ev(id=>juega(()=>!X.rincon.s,90,id==='chicle'?{hasta:.9}:{}),id);dice(id,r.s+' s');assert(r.bien,id+' no se acaba solo');await nada(id)
  const q=await ev(([id,u,v,T])=>{const r=[];for(let s=.5;s<T;s+=T/9){if(id==='patatas'){X.rincon.limpia()}ponte(u,v,-Math.PI/2);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e',bubbles:true}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE',key:'e',bubbles:true}));test.sim(1,1/30);if(!X.rincon.s){r.push([s,'no se ofrece']);continue}for(let i=0;i<s*30&&X.rincon.s;i++){pilota(id==='chicle'?{hasta:s%2>1?2:.9}:{});test.sim(1,1/30)}if(X.rincon.s)mandos.sal();test.sim(50,1/30);const q=posado();if(q.length)r.push([id,+s.toFixed(1),...q])}return r},[id,u,v,r.s]);assert.deepEqual(q,[],'Al dejar '+id+' a medias queda algo')}
 dice('El rincón, bien')

 // ── La terraza: las cuatro sillas, la familia y el gorrión ──
 const terraza=await ev(()=>{test.sun(.12);test.start(13);test.sim(4,1/30);X.limpiar();ponte(-17.4,1.2,Math.PI/2);test.sim(40,1/30);const fam=test.vivo.M.gentio.vivos.filter(o=>o.q.grupo==='terrazaBar').length,L=test.events.filter(e=>e.terraza!=null),r=[];for(const e of L){let puesto=false;for(const [du,dv] of [[-.7,0],[.7,0],[0,.7],[0,-.7]]){const x=e.x+du,z=e.z+dv,y=test.floorAt(x,z);if(test.resolve({x,z},y))continue;test.pose(x,z,0,.06);test.sim(4,1/30);const q=test.opciones().find(o=>o===e||o.terraza===e.terraza&&o.silla===e.silla);if(!q)continue;puesto=true;test.act(q);test.sim(90,1/30);r.push([e.terraza,e.silla,test.get().active,+(test.get().p[1]-.122).toFixed(2)]);break}if(!puesto)r.push([e.terraza,e.silla,'no se llega'])
   test.resetActions();test.sim(20,1/30)}return {fam,r}})
 dice('Terraza',JSON.stringify(terraza));assert.equal(terraza.fam,4,'La familia, al completo');assert(terraza.r.length===4&&terraza.r.every(q=>q[2]==='seat'),'Se sienta en las cuatro')

 // ── De lejos no cuesta, y de noche o con otra partida todo está en su sitio ──
 const lejos=await ev(()=>{const [x,z]=X.enBar(-70,0);test.pose(x,z,0,.06);test.sim(20,1/30);const I=X.cosas.I.visible;X.limpiar();test.partida.barPlaza='roto';test.start(47);test.sim(20,1/30);const roto=[X.B.a,X.abierto];X.limpiar();test.partida.barPlaza={a:1,n:3,p:'horchata',v:12,d:2,x:9};const [x1,z1]=X.enBar(-11,1.6);test.pose(x1,z1,X.rumboBar(Math.PI/2),.06);test.sim(20,1/30);return {I,roto,abre:X.abrir.activa,ab:X.abierto}})
 dice('Lejos y otras partidas',JSON.stringify(lejos));assert(!lejos.I,'A setenta metros el interior ni se dibuja');assert(!lejos.abre&&lejos.ab,'Con el bar ya abierto no se repite la escena')

 // ── Sin sacudidas, y a tirones: con el movimiento reducido y con fotogramas largos o cortos también se acaba ──
 const raro=await ev(()=>{const r=[],B=X.barra,sim=test.sim;for(const [n,dt,quieto] of [['quieto',1/30,true],['largo',.1,false],['corto',.008,false]]){test.prefs.quieto=quieto;ponte(-4.9,1.15,Math.PI/2);B.entra();let t=0;const pasa=(f,s)=>{let i=0;while(!f()&&i++<s/dt){const m=B.s?.modo;if(m?.n==='vuelo')m.fase==='viene'&&B.vj.vasos.horchata.g.position.z>B.v0-.3?mandos.baja('Space'):mandos.sube('Space');else if(m){const v=(i*dt)%2;v<1.05?mandos.baja('Space'):mandos.sube('Space')}else mandos.suelta();sim(1,dt)}return f()};if(!pasa(()=>B.s?.fase==='elige',6)){r.push([n,'no sube']);continue}const mal=pide(B.COSAS[2].id,Math.ceil(.7/dt),dt);if(mal)r.push([n,mal]);if(!pasa(()=>B.s?.fase==='elige',60))r.push([n,'no acaba',B.s?.modo?.n]);mandos.sal();sim(Math.ceil(1.5/dt),dt)}test.prefs.quieto=false;return r})
 assert.deepEqual(raro,[],'Con otros ritmos se atasca')
 dice('Todo en orden')
},{width:ancho,height:tactil?844:750,touch:tactil,semilla:2005})
