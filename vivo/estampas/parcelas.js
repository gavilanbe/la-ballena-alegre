// Las parcelas: en cada caravana, una escena distinta según la hora. Las sillas, la mesa y la cocina
// son las que ya tiene cada una; lo que pide sitio (tender, barrer, la colchoneta) solo sale donde cabe.
import {roads} from '../../model.js'
import {caravanas,puntoParcela} from '../../acampada.js'
import {PAREJAS,CRIOS} from '../gente/holas.js'
const {hypot,PI,max,min,abs}=Math
// Metros desde el borde de la calle más cercana: negativo si se está dentro.
const TRAMOS=[];for(const r of roads)for(let k=1;k<r.p.length;k++)TRAMOS.push([...r.p[k-1],...r.p[k],r.w/2])
export function aLaCalle(x,z){let d=1e9;for(const [a,b,c,e,w] of TRAMOS){if(min(a,c)-x>d+9||x-max(a,c)>d+9||min(b,e)-z>d+9||z-max(b,e)>d+9)continue;const ux=c-a,uz=e-b,t=max(0,min(1,((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz||1)));d=min(d,hypot(x-a-ux*t,z-b-uz*t)-w)}return d}
const ABUELOS=['avi','avia','opa','oma'],MAYORES=['manolo','pepi','helga','dieter','mari','john','nadia','toni','rosa'],TODOS=['marc','sonia','gael','irene','kees','anke','awa',...MAYORES]
// Quien cocina, barre, tiende… y a la vez el resto de la casa, sentado.
const DIA=[['nadie',10],['cafe',13],['cartas',10],['charla',10],['siesta',10],['fresco',8],['barre',12],['tiende',10],['cocina',12],['infla',7],['coches',7]]
const TARDE=[['nadie',12],['cena',30],['guitarra',14],['cartas',12],['charla',14],['cocina',12],['fresco',6]]
const NOCHE=[['nadie',46],['guitarra',18],['charla',26],['duerme',10]]
const elige=(L,u)=>{let s=0;for(const [,w] of L)s+=w;u*=s;for(const [n,w] of L)if((u-=w)<=0)return n;return L[0][0]}

export default {
 id:'parcelas',lugar:'calle',
 sitios(M,azar){
  const L=[]
  for(const b of caravanas){
   if(b.modo===3||[227.1,227.34,219.43,257.13].includes(b.x)||b.i===72)continue
   const n=b.i+3000,A=b.asientos,az=k=>azar(n,k),uno=(D,k)=>D[az(k)*D.length|0]
   const pon=(u,v,h,oficio,o={})=>{const [x,z]=puntoParcela(b,u,v);const s={x,z,a:h-b.a,oficio,...o};L.push(s);return s}
   const silla=(k,oficio,o)=>A[k]&&pon(A[k].x,A[k].z,A[k].a,oficio,{asiento:true,...o})
   // ¿Hay suelo libre ahí delante, sin pisar la calle?
   const cabe=(P,r)=>P.every(([u,v])=>{const [x,z]=puntoParcela(b,u,v);return aLaCalle(x,z)>r*.6&&M.claro(x,z,r)})
   const crio=(k,hora,otro)=>{const s=az(k)<.5?-1:1;if(-b.termo*s>0&&b.ref.termo)return;pon(s*1.95,2.45,s*.25,'coches',{quien:CRIOS[(n*3+(otro||0))%CRIOS.length],hora})}
   for(const [hora,T,k0] of [['dia',DIA,1],['tarde',TARDE,20],['noche',NOCHE,40]]){
    const que=elige(T,az(k0)),[p,q]=PAREJAS[(n*3+k0+(az(k0+1)*4|0))%PAREJAS.length],g='parcela'+n+hora,dos=A.length>1&&b.mesa
    if(que==='nadie')continue
    if(que==='cafe'){silla(0,'cafe',{quien:p,hora});if(az(k0+2)<.7)silla(1,'prensa',{quien:q,hora})}
    else if(['cartas','charla','cena','guitarra'].includes(que)){
     if(!dos){silla(0,que==='guitarra'?'toca':'prensa',{quien:uno(TODOS,k0+3),hora});continue}
     const de=que==='guitarra'?['toca','palmea']:[que,que];silla(0,de[0],{quien:p,hora,grupo:g,jefe:true});silla(1,de[1],{quien:q,hora,grupo:g})}
    else if(que==='siesta'||que==='duerme'){silla(0,'cabezada',{quien:uno(ABUELOS.concat('manolo','dieter'),k0+3),hora});if(que==='siesta'&&az(k0+2)<.6)silla(1,'teje',{quien:uno(['avia','oma','pepi','mari'],k0+4),hora})}
    else if(que==='fresco'){silla(0,'abanica',{quien:uno(['pepi','avia','helga','rosa','mari','toni'],k0+3),hora});if(hora==='dia')crio(k0+5,hora)}
    else if(que==='cocina'){if(!b.ref.termo){silla(0,'cafe',{quien:p,hora});continue}pon(-b.termo,2.12,PI,'cocina',{quien:p,hora});if(az(k0+2)<.6)silla(-b.termo>0?0:1,az(k0+6)<.5?'cafe':'prensa',{quien:q,hora})}
    else if(que==='coches'){crio(k0+5,hora);if(az(k0+2)<.55)silla(0,'prensa',{quien:p,hora})}
    else{
     // Lo que se hace delante del toldo, si hay sitio; y si no, un café.
     let hecho=false;for(const v of [4.1,4.7,5.4]){for(const u of [0,-1.2,1.2]){
      if(que==='barre'&&cabe([[u-1.1,v],[u-.3,v],[u+.5,v],[u+1.1,v]],.45)){pon(u-1.1,v,PI/2,'barre',{quien:uno(TODOS,k0+3),hora});hecho=true}
      else if(que==='tiende'&&cabe([[u-1.1,v],[u,v],[u+1.1,v]],.72)){pon(u,v-.35,0,'tiende',{quien:uno(TODOS,k0+3),hora});hecho=true}
      else if(que==='infla'&&cabe([[u-.6,v+.3],[u+.6,v+.3]],.70)){pon(u,v-.55,0,'infla',{quien:uno(TODOS,k0+3),hora});hecho=true}
      if(hecho)break}if(hecho)break}
     if(!hecho)silla(0,'cafe',{quien:p,hora});else if(az(k0+2)<.45)silla(0,az(k0+6)<.5?'prensa':'cafe',{quien:q,hora})}
   }
  }
  return L
 }
}
