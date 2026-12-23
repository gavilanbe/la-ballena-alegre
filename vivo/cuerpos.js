// Bolas y botes con peso: chocan, se apilan, ruedan y se caen. No sabe nada del juego.
// Una bola puede llevar `frena` (lo que la para el suelo al rodar, en m/s²) y `entre` (cuánto rebota con otra);
// `cuesta(x,z,v)` escribe en v hacia dónde tira el terreno.
import * as T from 'three'
const {hypot,min,max,abs,sqrt,exp,cos,sin,PI,sign}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const a1=V(),a2=V(),a3=V(),a4=V(),a5=V(),n1=V(),rel=V(),ra=V(),rb=V(),imp=V(),pt=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),EJE=V(0,1,0)
export function crearCuerpos({g=9.8,suelo=()=>0,cajas=[],choque=()=>{},cuesta}={}){
 const lista=[],ANILLO=Array.from({length:12},(_,i)=>[cos(i*PI/6),sin(i*PI/6)])
 function base(o){return Object.assign({p:V(),q:new T.Quaternion(),v:V(),w:V(),im:1/o.m,duerme:false,calma:0,sonado:-1,rebota:.32,roza:.42,t:0},o)}
 const bola=o=>{const b=base({tipo:'bola',...o});b.ii=[2.5/(o.m*o.r*o.r),2.5/(o.m*o.r*o.r),2.5/(o.m*o.r*o.r)];lista.push(b);return b}
 const bote=o=>{const b=base({tipo:'bote',...o}),L=2*o.h,x=o.m*(3*o.r*o.r+L*L)/12;b.ii=[1/x,1/(.5*o.m*o.r*o.r),1/x];lista.push(b);return b}
 const gira=(b,v,sale)=>{q1.copy(b.q).conjugate();sale.copy(v).applyQuaternion(q1);sale.set(sale.x*b.ii[0],sale.y*b.ii[1],sale.z*b.ii[2]).applyQuaternion(b.q);return sale}
 const velEn=(b,r,s)=>s.crossVectors(b.w,r).add(b.v)
 function despierta(b){if(!b.duerme)return;b.duerme=false;b.calma=0;for(const o of lista)if(o.duerme&&o.p.y>b.p.y-.02&&o.p.distanceToSquared(b.p)<.09)despierta(o)}
 function empuja(b,J,r,s){b.v.addScaledVector(J,s*b.im);a5.crossVectors(r,J).multiplyScalar(s);b.w.add(gira(b,a5,a4))}
 // Contacto de `a` con `b` (o con algo fijo si b es null). La normal va hacia `a`.
 function toca(a,b,n,q,hondo){
  if(b&&b.duerme&&!a.duerme){if(a.v.lengthSq()+a.w.lengthSq()*.004>.012)despierta(b)}
  else if(b&&a.duerme&&!b.duerme){if(b.v.lengthSq()+b.w.lengthSq()*.004<=.012)return;despierta(a)}
  ra.subVectors(q,a.p);velEn(a,ra,rel);const fb=b&&!b.duerme;if(b){rb.subVectors(q,b.p);if(fb)rel.sub(velEn(b,rb,a1))}
  const vn=rel.dot(n),k=(o,r)=>{a2.crossVectors(r,n);gira(o,a2,a3);a2.crossVectors(a3,r);return o.im+a2.dot(n)},den=k(a,ra)+(fb?k(b,rb):0)
  if(vn<0){
   const e=vn<-.45?b?min(a.entre??a.rebota,b.entre??b.rebota):a.rebota:0,j=-(1+e)*vn/den;imp.copy(n).multiplyScalar(j);empuja(a,imp,ra,1);if(fb)empuja(b,imp,rb,-1)
   rel.addScaledVector(n,-vn);const vt=rel.length();if(vt>1e-4){imp.copy(rel).multiplyScalar(-min(a.roza*j,vt/(den*1.6))/vt);empuja(a,imp,ra,1);if(fb)empuja(b,imp,rb,-1)}
   if(vn<-.55)choque(a,b,-vn,q)}
  const c=max(0,hondo-.0012)*.42;if(c){const s=fb?.5:1;a.p.addScaledVector(n,c*s);if(fb)b.p.addScaledVector(n,-c*s)}
 }
 const enCaja=(c,p,s)=>{const x=p.x-c.x,z=p.z-c.z,C=cos(c.a),S=sin(c.a);return s.set(x*C-z*S,p.y-c.y,x*S+z*C)},deCaja=(c,v)=>{const {x,z}=v,C=cos(c.a),S=sin(c.a);v.x=x*C+z*S;v.z=z*C-x*S;return v}
 const tira=V()
 function conMundo(b,paso){
  const h=suelo(b.p.x,b.p.z)
  if(b.tipo==='bola'){
   if(b.p.y-b.r<h){toca(b,null,n1.set(0,1,0),pt.set(b.p.x,h,b.p.z),h-b.p.y+b.r)
    if(b.frena){const v=hypot(b.v.x,b.v.z);if(cuesta&&v>.12){cuesta(b.p.x,b.p.z,tira);b.v.x+=tira.x*paso;b.v.z+=tira.z*paso}const k=v>1e-5?max(0,1-b.frena*paso/v):0;b.v.x*=k;b.v.z*=k;b.w.multiplyScalar(k)}}
   for(const c of cajas){enCaja(c,b.p,a1);const x=max(-c.w,min(c.w,a1.x)),y=max(-c.h,min(c.h,a1.y)),z=max(-c.d,min(c.d,a1.z)),d=hypot(a1.x-x,a1.y-y,a1.z-z);if(d<b.r&&d>1e-5){n1.set((a1.x-x)/d,(a1.y-y)/d,(a1.z-z)/d);deCaja(c,n1);pt.copy(b.p).addScaledVector(n1,-b.r);toca(b,null,n1,pt,b.r-d)}}
   return}
  const bajo=b.p.y-hypot(b.r,b.h);for(const [c,s] of ANILLO)for(const e of [-1,1]){
   pt.set(c*b.r,e*b.h,s*b.r).applyQuaternion(b.q).add(b.p)
   if(bajo<h&&pt.y<h){toca(b,null,n1.set(0,1,0),pt,h-pt.y);b.w.multiplyScalar(.9992)}
   for(const c of cajas){enCaja(c,pt,a1);const px=c.w-abs(a1.x),py=c.h-abs(a1.y),pz=c.d-abs(a1.z);if(px>0&&py>0&&pz>0){if(py<=px&&py<=pz||a1.y>c.h-.025)n1.set(0,sign(a1.y)||1,0);else if(px<pz)n1.set(sign(a1.x),0,0);else n1.set(0,0,sign(a1.z));deCaja(c,n1);toca(b,null,n1,pt,n1.y?py:min(px,pz))}}
  }
 }
 function par(a,b){
  if(a.duerme&&b.duerme)return;if(a.p.distanceToSquared(b.p)>.12)return
  if(a.tipo==='bola'&&b.tipo==='bola'){n1.subVectors(a.p,b.p);const d=n1.length();if(d<a.r+b.r&&d>1e-5){n1.divideScalar(d);pt.copy(b.p).addScaledVector(n1,b.r);toca(a,b,n1,pt,a.r+b.r-d)}return}
  if(a.tipo==='bola'||b.tipo==='bola'){
   const s=a.tipo==='bola'?a:b,c=s===a?b:a;q2.copy(c.q).conjugate();a1.subVectors(s.p,c.p).applyQuaternion(q2);const R=hypot(a1.x,a1.z),k=R>c.r?c.r/R:1,y=max(-c.h,min(c.h,a1.y));n1.set(a1.x*(1-k),a1.y-y,a1.z*(1-k));const d=n1.length()
   if(d<s.r){if(d<1e-5)n1.set(a1.x||.01,0,a1.z).normalize();else n1.divideScalar(d);n1.applyQuaternion(c.q);pt.copy(s.p).addScaledVector(n1,-min(s.r,d));if(c.duerme)despierta(c);toca(s,c,n1,pt,s.r-d)}return}
  const ea=a4.copy(EJE).applyQuaternion(a.q),eb=a5.copy(EJE).applyQuaternion(b.q),dx=a.p.x-b.p.x,dz=a.p.z-b.p.z,dy=a.p.y-b.p.y,d=hypot(dx,dz)
  if(abs(ea.y)>.93&&abs(eb.y)>.93){
   const lado=a.r+b.r-d,alto=a.h+b.h-abs(dy);if(lado<=0||alto<=0)return
   if(alto<.034&&lado>.004){const s=dy>0?1:-1;toca(a,b,n1.set(0,s,0),pt.set((a.p.x+b.p.x)/2,a.p.y-s*a.h,(a.p.z+b.p.z)/2),alto)}
   else toca(a,b,n1.set(dx/(d||1),0,dz/(d||1)),pt.set((a.p.x+b.p.x)/2,(max(a.p.y-a.h,b.p.y-b.h)+min(a.p.y+a.h,b.p.y+b.h))/2,(a.p.z+b.p.z)/2),lado)
   return}
  // Dos cápsulas: los puntos más próximos de sus ejes
  const la=a.h-a.r*.35,lb=b.h-b.r*.35,B=ea.dot(eb),w=a1.subVectors(a.p,b.p),D=ea.dot(w),E=eb.dot(w),den=1-B*B;let s=den>1e-4?(B*E-D)/den:0;s=max(-la,min(la,s));let u=max(-lb,min(lb,B*s+E));s=max(-la,min(la,B*u-D))
  a2.copy(a.p).addScaledVector(ea,s);a3.copy(b.p).addScaledVector(eb,u);n1.subVectors(a2,a3);const L=n1.length(),R=a.r+b.r;if(L<R&&L>1e-5){n1.divideScalar(L);pt.copy(a3).addScaledVector(n1,b.r);toca(a,b,n1,pt,R-L)}
 }
 return {lista,bola,bote,despierta,quitar(b){const i=lista.indexOf(b);if(i>=0)lista.splice(i,1)},
  get quietos(){return lista.every(b=>b.duerme)},
  paso(dt){const n=max(1,Math.ceil(dt/.0042)),h=dt/n
   for(let k=0;k<n;k++){
    for(const b of lista){if(b.duerme)continue;b.t+=h;b.v.y-=g*h;b.p.addScaledVector(b.v,h);const w=b.w.length();if(w>45)b.w.multiplyScalar(45/w);if(w>1e-5){q1.setFromAxisAngle(a1.copy(b.w).divideScalar(w),min(w,45)*h);b.q.premultiply(q1).normalize()}b.v.multiplyScalar(exp(-.10*h));b.w.multiplyScalar(exp(-.7*h))}
    for(let i=0;i<lista.length;i++)for(let j=i+1;j<lista.length;j++)par(lista[i],lista[j])
    for(const b of lista)if(!b.duerme)conMundo(b,h)
   }
   for(const b of lista){if(b.duerme)continue;const e=b.v.lengthSq()+b.w.lengthSq()*.003;b.calma=e<.006?b.calma+dt:0;if(b.calma>.32){b.duerme=true;b.v.set(0,0,0);b.w.set(0,0,0)}}
  }}
}
