// Dibujos a lápiz y ceras, como los de un cuaderno de verano.
// Un dibujo es una función que recibe una «mano» y va trazando; de ahí sale una lista de
// contornos (siempre a la vista) y otra de ceras (el color, que puede ir apareciendo).
const {PI,sin,cos,min,max,abs,hypot,floor,ceil,round}=Math
export const azarDe=s=>{s=(s*7919+104729)>>>0;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
export const TINTA='#34365a'

// ── De un trazado SVG (M L H V Q C Z en absoluto) a listas de puntos ──
export function puntos(d,fino=3.2){
 const t=d.match(/[MLHVQCZ]|-?\d*\.?\d+(?:e-?\d+)?/g)||[],r=[];let i=0,k='M',a=null,x=0,y=0
 const n=()=>+t[i++],curva=(f,largo)=>{const q=max(2,ceil(largo/fino));for(let j=1;j<=q;j++)a.p.push(f(j/q))}
 while(i<t.length){
  if(/[A-Z]/.test(t[i]))k=t[i++]
  if(k==='M'){x=n();y=n();a={p:[[x,y]],z:false};r.push(a);k='L'}
  else if(k==='Z'){a.z=true;if(i<t.length&&!/[A-Z]/.test(t[i]))i++}
  else if(k==='L'||k==='H'||k==='V'){const x0=x,y0=y;if(k!=='V')x=n();if(k!=='H')y=n();const X=x,Y=y;curva(u=>[x0+(X-x0)*u,y0+(Y-y0)*u],hypot(X-x0,Y-y0)*.55)}
  else if(k==='Q'){const x0=x,y0=y,a1=n(),b1=n();x=n();y=n();const X=x,Y=y;curva(u=>{const v=1-u;return [v*v*x0+2*v*u*a1+u*u*X,v*v*y0+2*v*u*b1+u*u*Y]},hypot(a1-x0,b1-y0)+hypot(X-a1,Y-b1))}
  else if(k==='C'){const x0=x,y0=y,a1=n(),b1=n(),a2=n(),b2=n();x=n();y=n();const X=x,Y=y;curva(u=>{const v=1-u;return [v*v*v*x0+3*v*v*u*a1+3*v*u*u*a2+u*u*u*X,v*v*v*y0+3*v*v*u*b1+3*v*u*u*b2+u*u*u*Y]},hypot(a1-x0,b1-y0)+hypot(a2-a1,b2-b1)+hypot(X-a2,Y-b2))}
 }
 return r
}
const elipse=(x,y,a,b=a,g=0)=>{const n=max(14,ceil((a+b)*.8)),c=cos(g),s=sin(g);return [{z:true,p:Array.from({length:n},(_,i)=>{const t=i/n*2*PI,u=a*cos(t),v=b*sin(t);return [x+u*c-v*s,y+u*s+v*c]})}]}

// ── Garabatear por dentro de una forma: un zigzag que no levanta la cera ──
function zigzag(formas,ang,junta,az){
 const c=cos(ang),s=sin(ang),L=formas.map(f=>f.p.map(([x,y])=>[x*c+y*s,y*c-x*s]));let a=1e9,b=-1e9
 for(const l of L)for(const q of l){a=min(a,q[1]);b=max(b,q[1])}
 const vivas=[],todas=[]
 for(let y=a+junta*.45;y<b;y+=junta*(.86+.28*az())){
  const xs=[];for(const l of L)for(let i=0;i<l.length;i++){const p=l[i],q=l[(i+1)%l.length];if(p[1]<y!==q[1]<y)xs.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))}
  xs.sort((p,q)=>p-q);const usadas=new Set()
  for(let i=0;i+1<xs.length;i+=2){
   const x0=xs[i],x1=xs[i+1];if(x1-x0<1.2)continue
   let h=vivas.find(v=>!usadas.has(v)&&v.y>y-junta*1.7&&v.x0<x1&&v.x1>x0);if(!h){h={l:[],d:1};vivas.push(h);todas.push(h)}
   usadas.add(h);h.y=y;h.x0=x0;h.x1=x1;const o=()=>(az()*3-1.1)*min(1,(x1-x0)/14),p=x0-o(),q=x1+o();h.d>0?h.l.push([p,y],[q,y+junta*.3]):h.l.push([q,y],[p,y+junta*.3]);h.d=-h.d}
 }
 return todas.filter(h=>h.l.length>1).map(h=>h.l.map(([x,y])=>[x*c-y*s,y*c+x*s]))
}
// El pulso: un vaivén lento y pequeño a lo largo del trazo.
const pulso=(az,amp)=>{const f=[az()*9,az()*9,az()*9,az()*9];return i=>[amp*(sin(i*.31+f[0])+.6*sin(i*.83+f[1])),amp*(sin(i*.27+f[2])+.6*sin(i*.91+f[3]))]}
const largoDe=p=>{let l=0;for(let i=1;i<p.length;i++)l+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l}

const claro=(c,k)=>{if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1),16),f=v=>max(0,min(255,round(k>0?v+(255-v)*k:v*(1+k))));return '#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}
export function dibujar(hacer,{w=320,h=240,semilla=1,tiembla=.5}={}){
 const az=azarDe(semilla),ops=[]
 const formas=d=>typeof d==='string'?puntos(d):d
 const cera=(p,c,g,a)=>({p,g,c:claro(c,(az()-.5)*.11),a,L:largoDe(p)})
 const mano={w,h,az,
  linea(d,{g=1.75,c=TINTA,a=.9,t=tiembla}={}){
   const L=[];for(const f of formas(d)){const u=pulso(az,t),p=f.p.map(([x,y],i)=>{const [a,b]=u(i);return [x+a,y+b]});if(f.z){p.push([p[0][0]+az()*1.2,p[0][1]+az()*1.2]);if(p.length>4)p.push([p[1][0]+az()*.8,p[1][1]+az()*.8])}L.push({p,g,c,a,f:az()*9})}ops.push({lineas:L});return mano},
  // Solo color: garabateado por dentro, tapando lo de detrás si `tapa`
  cera(d,c,{ang=-.62+az()*.5,junta=3.5,g=junta*1.5,a=.80,tapa=false,base=.5}={}){const f=formas(d);ops.push({tapa:tapa?f:null,base:{f,c,a:base},ceras:zigzag(f,ang,junta,az).map(p=>cera(p,c,g,a))});return mano},
  forma(d,c,o={}){const f=formas(d);if(c)mano.cera(f,c,{tapa:true,...o});else if(o.tapa!==false)ops.push({tapa:f});if(o.linea!==false)mano.linea(f,o.linea);return mano},
  raya(d,c,{g=5,a=.88}={}){const L=[];for(const f of formas(d)){const u=pulso(az,tiembla*.8),p=f.p.map(([x,y],i)=>{const [q,r]=u(i);return [x+q,y+r]});if(f.z)p.push(p[0]);L.push(cera(p,c,g,a))}ops.push({ceras:L});return mano},
  ovalo(x,y,a,b,c,o={}){return mano.forma(elipse(x,y,a,b,o.gira||0),c,o)},
  punto(x,y,r,c=TINTA){ops.push({punto:[x,y,r],c});return mano},
  // Dibujar en otro sitio y a otro tamaño
  en(x,y,k,f,espejo=1){const n=ops.length;f(mano);const T=q=>[x+q[0]*k*espejo,y+q[1]*k],e=k**.8
   for(const o of ops.slice(n)){if(o.hecho)continue
    const F=new Set;for(const l of [o.tapa,o.base?.f])if(l&&!F.has(l)){F.add(l);for(const f of l)f.p=f.p.map(T)}
    for(const s of [...(o.lineas||[]),...(o.ceras||[])]){s.p=s.p.map(T);if(s.L)s.L*=k;s.g*=s.L?k:e}
    if(o.punto){[o.punto[0],o.punto[1]]=T(o.punto);o.punto[2]*=k}}
   return mano}
 }
 hacer(mano);const ceras=ops.flatMap(o=>o.ceras||[]);let largo=0;for(const s of ceras)largo+=s.L
 return {w,h,ops,ceras,largo,semilla}
}

// Los trazos de un dibujo convertidos en n puntos repartidos por igual: para hacerlo con luces, piedras…
export function enPuntos(hacer,n,{w=64,h=64,semilla=1}={}){
 const L=dibujar(hacer,{w,h,semilla,tiembla:0}).ops.flatMap(o=>(o.lineas||[]).map(l=>l.p)).filter(p=>p.length>1),T=L.map(largoDe),S=T.reduce((a,b)=>a+b,0),r=[]
 for(let k=0;k<n;k++){let d=(k+.5)/n*S,i=0;while(d>T[i]&&i<T.length-1)d-=T[i++];const p=L[i];let j=1;for(;j<p.length;j++){const s=hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]);if(d<=s||j===p.length-1){const u=s?min(1,d/s):0;r.push([p[j-1][0]+(p[j][0]-p[j-1][0])*u,p[j-1][1]+(p[j][1]-p[j-1][1])*u]);break}d-=s}}
 return r}

// ── Papel y grano ──
let grano,papeles={}
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function elGrano(){
 if(grano)return grano
 const n=192,az=azarDe(77),campo=q=>{const l=Array.from({length:q*q},az);return (x,y)=>{const u=x/n*q,v=y/n*q,i=floor(u),j=floor(v),a=u-i,b=v-j,s=t=>t*t*(3-2*t),g=(p,r)=>l[(p%q)+(r%q)*q];return g(i,j)*(1-s(a))*(1-s(b))+g(i+1,j)*s(a)*(1-s(b))+g(i,j+1)*(1-s(a))*s(b)+g(i+1,j+1)*s(a)*s(b)}},A=campo(96),B=campo(48),C=campo(12)
 grano=lienzo(n,n);const x=grano.getContext('2d'),I=x.createImageData(n,n)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=.52*A(i,j)+.33*B(i,j)+.15*C(i,j);I.data[(j*n+i)*4+3]=255*max(0,min(.40,(v-.545)*3.8+.03))}
 x.putImageData(I,0,0);return grano
}
// Hoja cuadriculada con su margen; `sin` para recortes sin cuadrícula.
export function papel(w,h,{cuadro=15,margen=0,tono='#fffaf0'}={}){
 const k=[w,h,cuadro,margen,tono].join();if(papeles[k])return papeles[k]
 const c=lienzo(w,h),x=c.getContext('2d'),az=azarDe(5);x.fillStyle=tono;x.fillRect(0,0,w,h)
 if(cuadro){x.strokeStyle='#9fc3de';x.globalAlpha=.42;x.lineWidth=1;x.beginPath();for(let i=cuadro*.6;i<w;i+=cuadro){x.moveTo(round(i)+.5,0);x.lineTo(round(i)+.5,h)}for(let j=cuadro*.6;j<h;j+=cuadro){x.moveTo(0,round(j)+.5);x.lineTo(w,round(j)+.5)}x.stroke()}
 if(margen){x.strokeStyle='#e4735f';x.globalAlpha=.55;x.lineWidth=1.6;x.beginPath();x.moveTo(margen,0);x.lineTo(margen,h);x.stroke()}
 x.globalAlpha=.05;x.fillStyle='#5a4a2a';for(let i=0;i<w*h/520;i++)x.fillRect(az()*w,az()*h,1+az()*2,1)
 x.globalAlpha=1;return papeles[k]=c
}

const prepara=x=>{x.lineCap=x.lineJoin='round'}
const contorno=(x,fs)=>{x.beginPath();for(const f of fs){f.p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath()}}
const traza=(x,p,g)=>{x.lineWidth=g;x.beginPath();p.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.stroke()}
const borra=(x,fs)=>{x.save();x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.fillStyle='#000';contorno(x,fs);x.fill('evenodd');x.restore()}
// El color ya terminado, con cada forma tapando a las de detrás.
export function pintado(d,escala){
 const c=lienzo(ceil(d.w*escala),ceil(d.h*escala)),x=c.getContext('2d');prepara(x);x.scale(escala,escala)
 for(const o of d.ops){
  if(o.tapa)borra(x,o.tapa)
  if(o.base){x.globalAlpha=o.base.a;x.fillStyle=o.base.c;contorno(x,o.base.f);x.fill('evenodd')}
  for(const s of o.ceras||[]){x.strokeStyle=s.c;x.globalAlpha=s.a;traza(x,s.p,s.g);x.globalAlpha=.16;x.strokeStyle='#fffbe8';traza(x,s.p.map(([a,b])=>[a-s.g*.2,b-s.g*.16]),s.g*.22)}
 }
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='destination-out';x.fillStyle=x.createPattern(elGrano(),'repeat');x.fillRect(0,0,c.width,c.height)
 return c
}
export function contornear(x,d,{c=null,k=1,escala=1}={}){
 const l=lienzo(ceil(d.w*escala),ceil(d.h*escala)),y=l.getContext('2d');prepara(y);y.scale(escala,escala)
 for(const o of d.ops){
  if(o.tapa)borra(y,o.tapa)
  for(const s of o.lineas||[]){y.strokeStyle=c||s.c;y.globalAlpha=s.a
   // La presión del lápiz cambia: tramos con distinto grosor
   const p=s.p;for(let i=0;i<p.length-1;i+=3){y.lineWidth=s.g*k*(.84+.30*sin(i*.21+s.f)+(i<3||i>p.length-5?-.12:0));y.beginPath();y.moveTo(...p[i]);for(let j=i+1;j<=min(p.length-1,i+3);j++)y.lineTo(...p[j]);y.stroke()}}
  if(o.punto){y.globalAlpha=1;y.fillStyle=c&&!/^#ff[ef]/i.test(o.c)?c:o.c;y.beginPath();y.arc(...o.punto,0,2*PI);y.fill()}
 }
 x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(l,0,0);x.restore();return l
}
// Tres ceras trabajan a la vez, cada una con su parte del dibujo, y van destapando el color.
export function crearColoreado(d,escala=1){
 const hecho=pintado(d,escala),W=hecho.width,H=hecho.height,mascara=lienzo(W,H),x=mascara.getContext('2d'),mezcla=lienzo(W,H),y=mezcla.getContext('2d')
 prepara(x);x.scale(escala,escala);x.strokeStyle='#000'
 const partes=[[],[],[]];let suma=0;for(const s of d.ceras){partes[min(2,floor(suma/d.largo*3))].push(s);suma+=s.L}
 const manos=partes.map(l=>({l,L:l.reduce((a,s)=>a+s.L,0),i:0,va:0,hecho:0,punta:null,c:l[0]?.c}))
 function hasta(u){
  if(u>=1){for(const m of manos){m.i=m.l.length;m.hecho=m.L;m.fin=true}y.globalCompositeOperation='copy';y.drawImage(hecho,0,0);return 1}
  let nuevo=0
  for(const m of manos){
   const meta=m.L*u;while(m.i<m.l.length&&m.hecho<meta-1e-6){const s=m.l[m.i],falta=min(s.L-m.va,meta-m.hecho),q=tramo(s.p,max(0,m.va-.6),m.va+falta);if(q){traza(x,q,s.g*1.7);m.punta=q[q.length-1];m.c=s.c}m.va+=falta;m.hecho+=falta;nuevo+=falta;if(m.va>=s.L-1e-6){m.i++;m.va=0}}
   m.fin=m.i>=m.l.length
  }
  if(nuevo){y.globalCompositeOperation='copy';y.drawImage(hecho,0,0);y.globalCompositeOperation='destination-in';y.drawImage(mascara,0,0)}
  return nuevo
 }
 return {hasta,capa:mezcla,manos}
}
function tramo(p,desde,hasta){
 let l=0,abierto=false;const q=[]
 for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=hypot(b[0]-a[0],b[1]-a[1]);if(d&&l+d>desde&&l<hasta){const u0=max(0,(desde-l)/d),u1=min(1,(hasta-l)/d),e=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];if(!abierto){q.push(e(u0));abierto=true}q.push(e(u1))}l+=d;if(l>=hasta)break}
 return q.length>1?q:null
}
// Una cera de verdad en la punta del trazo.
export function cera(x,px,py,c,k=1,gira=0){
 x.save();x.translate(px,py);x.rotate(.62+gira);x.scale(k,k);x.shadowColor='#0004';x.shadowBlur=7;x.shadowOffsetX=5;x.shadowOffsetY=6
 x.fillStyle=c;x.beginPath();x.moveTo(-1.6,-2);x.lineTo(-6,-15);x.lineTo(-6.6,-72);x.quadraticCurveTo(0,-77,6.6,-72);x.lineTo(6,-15);x.lineTo(1.6,-2);x.quadraticCurveTo(0,1,-1.6,-2);x.fill();x.shadowColor='#0000'
 x.fillStyle='#0003';x.beginPath();x.moveTo(1.6,-2);x.lineTo(6,-15);x.lineTo(6.6,-72);x.lineTo(2.6,-74);x.lineTo(2.2,-15);x.fill()
 x.fillStyle='#fff6';x.fillRect(-4.8,-66,2,48);x.fillStyle='#22203a';x.globalAlpha=.75;x.fillRect(-6.5,-62,13,3);x.fillRect(-6.3,-26,12.6,3);x.globalAlpha=1;x.restore()
}
const hechas=new Map()
// Un dibujo ya terminado (o solo a lápiz) en su lienzo.
export function estampa(d,{escala=1,color=true,cuadro=15,fondo=true,clave=''}={}){
 const k=clave&&[clave,escala,color,cuadro,fondo].join();if(k&&hechas.has(k))return hechas.get(k)
 const c=lienzo(ceil(d.w*escala),ceil(d.h*escala)),x=c.getContext('2d')
 if(fondo)x.drawImage(papel(c.width,c.height,{cuadro:cuadro*escala}),0,0)
 if(color){const q=crearColoreado(d,escala);q.hasta(1);x.globalCompositeOperation=fondo?'multiply':'source-over';x.drawImage(q.capa,0,0);x.globalCompositeOperation='source-over'}
 contornear(x,d,color?{escala}:{c:'#8a90a8',k:.85,escala})
 if(k)hechas.set(k,c);return c
}
