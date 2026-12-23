// Bailar al compás: los pasos de la conga y los bailes sueltos de una verbena.
// Todo sale del tiempo de la música (β, en golpes de ocho en ocho), así nadie va por libre.
const {sin,cos,min,max,abs,PI,exp}=Math
const sua=u=>(u=u<0?0:u>1?1:u)*u*(3-2*u),mez=(a,b,f)=>a+(b-a)*f,tramo=(t,a,b,c,d)=>sua((t-a)/(b-a))*(1-sua((t-c)/(d-c)))
// Seis pasitos y patada con un pie; seis pasitos y patada con el otro. En qué golpe apoya cada pie:
const APOYA=[[.5,1.5,2.5,4,5,6,7.5],[0,1,2,3.5,4.5,5.5,6.5]]
// Al dar la patada la fila casi se para, y en los pasitos lo recupera: avanza a tirones, como las de verdad.
export const empuje=b=>{b=((b%4)+4)%4;return 1.24-1.06*tramo(b,2.62,2.95,3.30,3.72)}
export const patada=b=>{b=((b%8)+8)%8;const q=b%4;return {g:tramo(q,2.62,2.98,3.18,3.50),s:b<4?1:-1}}
export const pies=()=>({s:[0,0],z0:[0,0],en:[0,0]})
// `s`: lo que lleva andado por su camino. Los pies se quedan clavados donde pisan hasta que los levanta.
export function pisar(o,b,s,v,tiempo){
 b=((b%8)+8)%8;const L=[],lead=min(.20,.31*v*tiempo)
 for(let q=0;q<2;q++){
  const A=APOYA[q];let i=6;while(i>=0&&A[i]>b)i--
  const a=i<0?A[6]-8:A[i],c=i===6?A[0]+8:A[i+1],largo=c-a>1.2,w=largo?.95:.42,t0=c-w,lado=q?1:-1
  if(b<t0){if(!o.en[q]){o.en[q]=1;o.s[q]=s+lead}const z=max(-.24,min(.24,o.s[q]-s));o.z0[q]=z;L.push({z,punta:max(0,-z-.05)*1.6})}
  else{o.en[q]=0;const u=(b-t0)/w,z=mez(o.z0[q],lead,sua(u));if(largo){const g=tramo(u,.02,.40,.56,.96);L.push({z:mez(z,.30,g),y:.02*sin(PI*u)+.185*g,x:lado*.05*g,punta:.18*g-.1*sin(PI*u)*(1-g),gira:lado*.18*g})}else L.push({z,y:.058*sin(PI*u),punta:.30*sin(PI*u)*(1-u)})}
 }
 return L
}
// El cuerpo que acompaña a esos pasos. `w`: cuánto se nota; `papel`: 'guia' (con maracas) o 'fila'.
export function conga(b,w=1,{fase=0}={}){
 const {g,s}=patada(b),q=b*PI,bote=.5-.5*cos(2*q),lado=sin(q+fase)
 return {agacha:w*(.055+.060*bote*(1-g)+.05*g),inclina:w*(.05+.02*bote-.17*g),ladea:w*(.060*lado*(1-g)+s*.13*g),lado:w*(.020*lado*(1-g)-s*.030*g),cadera:w*(-.12*lado*(1-g)+s*.20*g),giro:w*(.07*lado*(1-g)-s*.10*g),nuca:w*(-.04-.10*g),tuerce:w*(-.05*lado+s*.16*g),
  cara:{contenta:w*(1+.5*g),ceja:w*(.3+.5*g),risa:w*(.85*g),cierra:w*.35*g},g,s,bote}
}
// Las maracas de quien va delante: una y otra, y arriba las dos con la patada.
export function maracas(b,c,e=1){return q=>{const m=abs(sin(PI*(b+(q>0?.25:0))*2)),k=c.g;return {k:1,x:e*q*(mez(.215,.30,k)),y:e*(mez(.80+.075*m,1.17,k)),z:e*(mez(.27-.02*m,.10,k)),rx:mez(-1.05-.35*m,-2.2,k),rz:-q*mez(1.25,1.45,k),forma:'barra',fuera:mez(.55,.95,k),alza:mez(-.6,.15,k),frente:-.4}}}
// Las manos en los hombros de quien va delante. `d`: ese punto visto por quien se agarra.
export const agarrado=(d,c)=>q=>({k:d.k,x:d.x+q*d.a,y:d.y+.012*c.bote,z:d.z,rx:-.35,ry:0,rz:q*-.25,forma:'abierta',fuera:.62,alza:-.35,frente:-.5})
// Bailes sueltos, para quien está de pie. `n` elige cuál; `e` es la talla.
export const BAILES=[
 // De un pie a otro, con palmas a contratiempo.
 (b,e,f)=>{const q=(b+f)*PI,l=sin(q),p=abs(cos((b+f)*PI));return {agacha:.05+.05*abs(cos(q)),ladea:.08*l,lado:.035*l,cadera:-.12*l,giro:.06*l,tuerce:-.07*l,cara:{contenta:1,ceja:.3},pies:[{y:.045*max(0,l),x:-.02},{y:.045*max(0,-l),x:.02}],mano:s=>({k:.95,x:e*s*(.030+.12*p),y:e*(.86+.02*p),z:e*.29,rx:-1.15,rz:s*-1.25,forma:'abierta',fuera:.7,alza:-.5})}},
 // Los brazos arriba, de lado a lado.
 (b,e,f)=>{const q=(b+f)*PI/2,l=sin(q),k=abs(cos((b+f)*PI));return {agacha:.04+.05*k,ladea:.10*l,lado:.045*l,cadera:-.16*l,giro:.10*l,tuerce:-.10*l,nuca:-.10,cara:{contenta:1.2,ceja:.5,risa:.25*k},pies:[{y:.05*max(0,sin(2*q))},{y:.05*max(0,-sin(2*q))}],mano:s=>({k:1,x:e*(s*.21+.09*l),y:e*(1.13-.03*k+.03*s*l),z:e*.05,rx:-2.7,rz:s*-.3,forma:'abierta',fuera:1,alza:.25,frente:-.2})}},
 // El twist: puños a los lados, talones que giran.
 (b,e,f)=>{const q=(b+f)*2*PI/2,l=sin(q),h=.5+.5*sin((b+f)*PI/4);return {agacha:.12+.16*h,ladea:.05*l,cadera:.26*l,giro:-.24*l,lado:.02*l,inclina:.08+.06*h,tuerce:.06*l,cara:{contenta:1,aprieta:.25,ceja:.2},pies:[{gira:.30*l},{gira:.30*l}],mano:s=>({k:1,x:e*(s*.225-.03*l),y:e*(.80+.05*s*l),z:e*(.20-.10*s*l),rx:-.7,rz:s*.35,forma:'barra',fuera:.8,alza:-.5})}},
 // Con las manos en la cintura y la cabeza que sigue el ritmo.
 (b,e,f)=>{const q=(b+f)*PI,l=sin(q),k=abs(cos(q));return {agacha:.03+.05*k,ladea:.05*l,cadera:-.18*l,lado:.03*l,tuerce:.10*l,nuca:.05*k,cara:{contenta:.8},pies:[{punta:.5*max(0,l)},{punta:.5*max(0,-l)}],mano:s=>({k:1,x:e*s*.17,y:e*.665,z:e*.045,rx:-.3,rz:s*1.1,forma:'reposo',fuera:1,alza:-.3,frente:-.6})}}
]
// La música por capas: cada vuelta se encarga justo antes de que haga falta.
export function crearCompas(M,{capas,tiempo,vuelta,vez}){
 const o={t0:0,prox:0,n:0,suena:0,vol:1,on:false}
 return {o,get b(){return (M.t-o.t0)/tiempo},
  empieza(retraso=.05){o.t0=o.prox=M.t+retraso;o.n=0;o.on=true},para(){o.on=false},
  // `cuantas` capas suenan; se nota en la siguiente vuelta. `mas`: lo que haya que decirle al sonido (pan…).
  avanza(cuantas,vol=1,mas){if(!o.on)return;while(o.prox<M.t+.12){const d=max(0,o.prox-M.t);for(let i=0;i<min(cuantas,capas.length);i++){const id=vez?.(i,o.n)||capas[i];if(vol>0)M.sonar(id,{delay:d,fuerza:vol*(cuantas>2&&i>1?1.5:cuantas>1&&i?1.15:1),...mas})}o.prox+=vuelta;o.n++}}}
}
