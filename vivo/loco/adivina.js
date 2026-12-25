// A qué se parece lo que se ha dibujado en la tierra, visto por alguien de seis años.
const {hypot,atan2,abs,min,max,PI,random,floor}=Math
const vuelta=a=>atan2(Math.sin(a),Math.cos(a)),una=L=>L[floor(random()*L.length)]
// De un trazo ([x,z,x,z…] entre 0 y 1): lo que mide, si se cierra, cuánto da vueltas y cuántos picos tiene.
function mira(t){
 const P=[];let l=0,x0=1,x1=0,z0=1,z1=0;for(let i=0;i<t.length;i+=2){const p=[t[i],t[i+1]];if(P.length)l+=hypot(p[0]-P.at(-1)[0],p[1]-P.at(-1)[1]);P.push(p);x0=min(x0,p[0]);x1=max(x1,p[0]);z0=min(z0,p[1]);z1=max(z1,p[1])}
 // Pasos iguales: así un pico es un pico, tenga los puntos que tenga.
 const Q=[],n=max(2,min(40,floor(l/.018)));for(let k=0,i=1,d=0;k<=n&&P.length>1;k++){const s=l*k/n;while(i<P.length-1&&d+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])<s){d+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);i++}const q=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])||1,f=min(1,(s-d)/q);Q.push([P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f])}
 let gira=0,neto=0,picos=0,antes=0;for(let i=2;i<Q.length;i++){const a=atan2(Q[i-1][0]-Q[i-2][0],Q[i-1][1]-Q[i-2][1]),b=atan2(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]),g=vuelta(b-a);gira+=abs(g);neto+=g;if(abs(g)+abs(antes)*.6>1.05&&abs(g)>.55){picos++;antes=0}else antes=g}
 const cuerda=P.length>1?hypot(P[0][0]-P.at(-1)[0],P[0][1]-P.at(-1)[1]):0
 return {l,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,h:z1-z0,x0,x1,z0,z1,cierra:l>.12&&cuerda<.24*l&&abs(neto)>3.6&&abs(neto)<9,gira:abs(neto)/(2*PI),picos,recto:l>.03&&cuerda>.93*l,punto:l<.03}
}
const dentro=(a,b)=>a.x>b.x0&&a.x<b.x1&&a.z>b.z0&&a.z<b.z1&&a.w<b.w*.8
export function queParece(T){
 const I=T.map(mira),C=I.filter(q=>q.cierra),R=I.filter(q=>q.recto),n=I.length;if(!n)return una(['¿Un gusano?'])
 const g=[...I].sort((a,b)=>b.l-a.l)[0],c=[...C].sort((a,b)=>b.w*b.h-a.w*a.h)[0]
 if(c){const D=I.filter(q=>q!==c&&dentro(q,c)),F=I.filter(q=>q!==c&&!dentro(q,c))
  if(D.length>1&&F.length>1)return una(['¿Soy yo?','¿Es tu hermano?'])
  if(D.length>1)return una(['¿Es tu cara?','¿Una pizza?','¿Un botón?'])
  if(C.length===2&&abs(C[0].z-C[1].z)<.12)return una(['¿Unas gafas?','¿Una bici?'])
  if(F.filter(q=>q.recto).length>4)return una(['¿El sol?','¿Una araña?'])
  if(F.length===1)return una(['¿Un chupachups?','¿Un globo?','¿Una raqueta?'])
  if(F.length>1)return una(['¿Un perro?','¿Una vaca?','¿Un señor con gorro?'])
  if(D.length===1)return una(['¿Un huevo frito?','¿Un ojo?'])
  return c.picos===3?una(['¿Un trozo de pizza?','¿Una tienda?']):c.picos===4||c.picos===5?una(['¿Una tele?','¿La piscina?']):una(['¿Una patata?','¿Un huevo?','¿La luna?'])}
 if(g.gira>1.35)return una(['¿Un caracol?','¿Una ensaimada?'])
 if(g.picos>=4)return una(['¿Montañas?','¿Una corona?','¿Un serrucho?'])
 if(R.length===2&&n===2)return una(['¿Una equis?','¿Aquí hay un tesoro?'])
 if(R.length>4)return una(['¿Un puercoespín?','¿Una valla?','¿Pelos?'])
 if(R.length===1&&n===1)return una(['¿Una raya?','¿Un fideo?'])
 if(n===1)return una(['¿Una serpiente?','¿El mar?','¿Un fideo?'])
 return una(['¿Un mapa del tesoro?','¿Un pulpo?','¿Un dragón?'])
}
