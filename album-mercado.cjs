// Doce parejas del motor desde vistas-mercado.cjs. No se incluyen fotos personales.
const fs=require('node:fs')
const foto=(k,ed)=>'data:image/jpeg;base64,'+fs.readFileSync('qa/mercado-'+ed+'/'+k+'.jpg','base64')
const font=fs.readFileSync('node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2','base64')
const fotos=[
 ['entrada','Por la puerta principal','El toldo de rayas, los rótulos del pan del día y la alfombrilla de la entrada.'],
 ['tienda','Una vuelta por la tienda','Desde la entrada se distinguen los arcones, la frutería y los carteles de las secciones.'],
 ['pan','Pan recién hecho','Las barras se apoyan de pie al fondo. Bajo las lámparas rojas, una vitrina guarda la bollería.'],
 ['fruta','Melocotones y sandías','Los cajones de listones tienen etiquetas de precio a ambos lados. Puedes acercarte desde cualquiera de los dos pasillos.'],
 ['frescos','Algo frío para la playa','Las neveras tienen tiradores, botellas y briks. Puedes llevarte agua o zumo de naranja.'],
 ['pasillo','Entre las estanterías','Se han separado las bebidas y la despensa. Cada familia de productos tiene envases y etiquetas distintos.'],
 ['polos','Un polo de naranja','El mostrador naranja se ve en la foto 148. Aquí puedes coger un polo directamente. Los arcones permiten añadirlo a la cesta.'],
 ['cajas','Las tres cajas turquesa','La foto 148 sirvió de guía para las cajas en fila, las cestas verdes y los carritos.'],
 ['pago','La caja de Mireia','En la partida puedes poner la compra en la cinta de la caja 2, ver cómo se suma y guardar el tique de julio de 2005.'],
 ['lateral','Al otro lado del cristal','La luz del lateral acristalado llega hasta los expositores de las cajas y el pasillo de los helados.'],
 ['calle','Desde el patio','La entrada trasera se ha orientado hacia el porche. A la derecha de la foto del juego anterior se ve el antiguo acceso, más próximo al control.'],
 ['horario','El horario de verano','La foto 149 guio el rótulo de la entrada secundaria. El montante deja ahora todo el horario a la vista.']
].map(([k,t,d])=>[t,d,foto(k,'antes'),foto(k,'ahora')])
const html=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>El supermercado · La Ballena Alegre</title>
<style>@font-face{font-family:Lilita;src:url(data:font/woff2;base64,${font})}
*{box-sizing:border-box}body{margin:0 auto;background:#fff2d6;color:#153a41;font:16px/1.45 system-ui,sans-serif;max-width:1130px;padding:0 24px 24px}body:before{content:"";display:block;height:16px;background:repeating-linear-gradient(90deg,#107465 0 35px,#fffdf0 35px 70px);border-bottom:3px solid #e8bc78;border-radius:0 0 10px 10px}header,.mandos,.barra{display:flex;align-items:center;gap:12px;justify-content:space-between}header{margin:24px 0 18px}h1,small,a,button,select,b{font:400 19px/1.18 Lilita,sans-serif}h1{font-size:clamp(28px,4vw,47px);margin:2px 0 0}small{font-size:15px;letter-spacing:2px;text-transform:uppercase;color:#b14227}a,button,select{background:#fffcf0;border:2px solid #154449;color:#154449;border-radius:14px;padding:10px 14px;cursor:pointer;text-decoration:none;box-shadow:0 3px #153a41}a{background:#ffcb54;white-space:nowrap}button:hover,select:hover,a:hover{background:#ffde87}button:active,a:active{transform:translateY(2px);box-shadow:none}
figure{margin:0;position:relative;overflow:hidden;aspect-ratio:16/9;border-radius:19px;background:#193e42;isolation:isolate}figure img{display:block;width:100%;position:absolute;inset:0;pointer-events:none}#antes{clip-path:inset(0 calc(100% - var(--x)) 0 0)}#palo{position:absolute;height:100%;left:var(--x);border-left:3px solid white;box-shadow:0 0 8px #0006}#palo:after{content:"↔";position:absolute;top:50%;background:#ffcb54;border:3px solid #fff9dd;padding:5px;border-radius:50%;transform:translate(-53%,-50%);font:bold 23px/1 system-ui}figure input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize}figure:focus-within{outline:4px solid #c95631}figure b{position:absolute;top:13px;border-radius:12px;background:#113b42ec;color:#fff4d5;padding:6px 12px;pointer-events:none}#ant{left:13px}#act{right:13px}.mandos,.barra{margin:16px 0}.mandos select{min-width:0;flex:1;background:#0f7065;color:#fffbef}.mandos button{font-size:22px;min-width:47px}p{margin:0 0 14px}footer{border-top:1px solid #bfaf91;padding-top:14px;font-size:14px;color:#425853}.barra{justify-content:center;flex-wrap:wrap}.barra button{font-size:16px;padding:7px 14px}.barra button[aria-pressed=true]{background:#ffcb54}#nota{font-size:17px}
@media(min-width:950px){main{width:min(100%,max(770px,105vh));margin:auto}}@media(max-width:600px){body{padding:0 11px 20px}header{margin:16px 0}small{font-size:11px;letter-spacing:1px}a,select,figure b{font-size:15px;padding:8px}figure b{font-size:13px;padding:4px 8px}figure{border-radius:11px}.mandos,.barra{gap:7px}.mandos button{padding:7px;min-width:38px}.barra button{font-size:14px;padding:7px}#nota{font-size:15px}}</style>
<main><header><div><small>La Ballena Alegre · Julio de 2005</small><h1>El supermercado</h1></div><a href="Ir al supermercado.html">Ir a jugar →</a></header>
<div class="mandos"><button id="prev" aria-label="Vista anterior">←</button><select id="lista" aria-label="Elegir vista"></select><button id="next" aria-label="Vista siguiente">→</button></div>
<figure id="visor"><img id="ahora" alt=""><img id="antes" alt=""><i id="palo"></i><b id="ant">Antes</b><b id="act">Ahora</b><input type="range" min="0" max="100" step="1" value="36" id="corte" aria-label="Porcentaje de la vista anterior"></figure>
<div class="barra"><button data-c="100">Antes</button><button data-c="50">Comparar</button><button data-c="0">Ahora</button></div>
<p id="nota" aria-live="polite"></p><footer>Arrastra la línea para comparar dos versiones del juego. En las dos vistas del acceso trasero la cámara sigue el desplazamiento de la puerta. Las referencias del archivo orientan la reconstrucción. Los pasillos sin documentar, los productos, los precios y los recados se han recreado para jugar.</footer>
</main><script>
const vistas=${JSON.stringify(fotos)},el=id=>document.getElementById(id),campo=el('lista'),barra=el('corte')
vistas.forEach(([t],i)=>campo.add(new Option((i+1)+' / 12   ·   '+t,i)))
function cambia(i){
 campo.selectedIndex=(i+vistas.length)%vistas.length
 const [t,d,a,b]=vistas[campo.selectedIndex]
 el('antes').src=a;el('ahora').src=b;el('antes').alt=t+' antes';el('ahora').alt=t+' ahora';el('nota').textContent=d
}
function corta(){
 const x=Number(barra.value)
 el('visor').style.setProperty('--x',x+'%');el('palo').hidden=x===0||x===100
 el('ant').hidden=x<16;el('act').hidden=x>84
 document.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.c)===x)))
}
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{barra.value=b.dataset.c;corta()})
campo.onchange=()=>cambia(campo.selectedIndex);barra.oninput=corta
el('prev').onclick=()=>cambia(campo.selectedIndex-1);el('next').onclick=()=>cambia(campo.selectedIndex+1)
onkeydown=e=>{if(e.target===campo||e.target===barra)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight')cambia(campo.selectedIndex+(e.key==='ArrowLeft'?-1:1))}
cambia(0);corta()</script></html>`
fs.writeFileSync('out/El supermercado de La Ballena.html',html)
