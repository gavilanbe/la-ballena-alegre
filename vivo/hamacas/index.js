// Las hamacas del pinar. Cada una cuelga de dos pinos de verdad: aquí se buscan, se tejen al acercarse y se
// mecen. Dentro hay gente (estampas/hamacas.js) o no hay nadie, y entonces es para ti (siesta.js).
import * as fisica from '../../fisica.js'
import {crearHamaca} from './tela.js'
import {crearSiesta} from './siesta.js'
const {sin,cos,abs,hypot,atan2,exp,max,min,PI}=Math
// El punto medio entre dos pinos con sitio alrededor. Si algún día se mueven los pinos, la que no encaje no sale.
export const SITIOS=[[247.49,235.58],[262.65,249.17],[217.04,170.66],[256.96,188.60],[207.16,189.69],[320.56,204.25],[314,227.38],[325.90,254.41],[362.20,251.25],[396.26,245.29],[267.94,293.55],[319.78,290.43],[250.11,326.33],[317.70,329.58],[199.03,338.78],[157.65,313.09],[153.32,303.10],[176.04,271.47],[391.48,315.57],[388.23,374.96],[280.05,355.52],[305.03,355.74],[225.63,359.74],[214.46,359.55],[427.66,359.92],[451.47,267.67],[382.92,175.61],[123.08,292.51]]
const ALTO=1.32
export function crearHamacas(K,M){
 let lista=null,cerca=null
 function censo(){
  if(lista)return lista;lista=[];const T=M.fauna.troncos()
  for(const [n,[x,z]] of SITIOS.entries()){
   const C=T.filter(t=>hypot(t.x-x,t.z-z)<3.4);let q=null,d0=.55
   for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=M.fauna.eje(C[i],ALTO,{}),b=M.fauna.eje(C[j],ALTO,{}),l=hypot(a.x-b.x,a.z-b.z),d=l-a.r-b.r,e=hypot((a.x+b.x)/2-x,(a.z+b.z)/2-z);if(d>2.6&&d<4.3&&e<d0){d0=e;q=[a,b]}}
   if(!q){if(DEBUG)console.warn('Hamaca sin pinos en',x,z);continue}
   if(n%2)q.reverse();const [a,b]=q,s=M.suelo(x,z);for(const t of q)t.y=s+ALTO+.05*sin(n*2.3+(t===a?0:1.7))
   const h={n,a,b,x,z,y:s,g:atan2(b.x-a.x,b.z-a.z),tejida:null,fi:0,vf:0,peso:0,vp:0,hoyo:0,o:null,mia:false,baja:.40,viento:n*1.7}
   lista.push(h);fisica.add(x,z,.42,max(1.4,hypot(a.x-b.x,a.z-b.z)-1.1),-h.g,s+1.0)}
  return lista}
 const teje=h=>{const m=h.tejida=crearHamaca(h.a,h.b,h.y,h.n);h.x=m.x;h.z=m.z;m.pon(0,0);K.scene.add(m.malla);return m}
 const dist=h=>hypot(K.p.x-h.x,K.p.z-h.z)
 // La tela es un muelle: se hunde al caer encima y tarda en quedarse quieta. Y toda ella, un péndulo.
 function mueve(h,dt){
  const quiere=h.o||h.mia?1:0,n=max(1,Math.ceil(dt*90)),d=dt/n;h.viento+=dt
  const aire=(h.o||h.mia?.006:.020)*sin(h.viento*.83+h.n)*(1+.8*sin(h.viento*.27))
  for(let i=0;i<n;i++){h.vp+=((quiere-h.peso)*110-9*h.vp)*d;h.peso+=h.vp*d;h.vf+=(-(h.fi-aire)*6.6-(h.roza??.30)*h.vf)*d;h.fi+=h.vf*d}
  const p=max(-.10,min(1.35,h.peso));h.tejida.pon(max(0,min(1.12,p)),h.fi,{hoyo:.075*max(0,p)+h.hoyo,en:.18,baja:h.baja,pata:h.pata||0})}
 const sitio=M.sitio({x:0,z:-999,r:1.75,prio:-.35,altura:.95,texto:()=>cerca?.o?'Mecer':'Tumbarse',icono:'hamaca',permite:()=>!!cerca&&!K.activo&&K.enSuelo&&!K.enBici&&!M.absorto,usa(){if(cerca.o)mece(cerca);else tumba(cerca)}})
 // Un empujoncito a quien está dentro.
 function mece(h){
  const {o}=h,g=h.g,l=(K.p.x-h.x)*cos(g)-(K.p.z-h.z)*sin(g);h.vf-=Math.sign(l||1)*.62;h.van=(K.t-(h.ult??-9)<4?h.van||0:0)+1;h.ult=K.t
  M.gesto('yo','empuja',.9);M.sonar('soga',{x:h.x,z:h.z,fuerza:.9});M.golpe(.01);o.f.mecida?.(o,h.van,h,M.gentio.G)}
 function tumba(h,o){if(!h.tejida)teje(h);if(K.activo)K.soltar();h.mia=false;const m=crearSiesta(K,M,h,{...o,al(){const v=M.ratos.va;if(v?.f.id==='siesta')v.vive();else{M.halla('ratos','siesta',{callada:!!M.V.hallado.ratos?.siesta});M.suceso('rato','siesta')}}});K.motor(m,'Hamaca');m.abrir()}
 let espera=0
 return {
  sitios:SITIOS.length,get lista(){return censo()},teje,tumba,mueve,dist,
  // La más a mano sin nadie dentro.
  libre:(r=1e9)=>censo().filter(h=>!h.o&&!h.fija&&dist(h)<r).sort((a,b)=>dist(a)-dist(b))[0]||null,
  tick(dt){
   if(!K.empezada)return;censo();let hay=null,d0=1.7;espera-=dt
   for(const h of lista){const d=dist(h);h.d=d
    if(!h.tejida){if(d<78&&espera<=0){teje(h);espera=.12}continue}
    h.tejida.malla.visible=d<92;if(d>44&&h.quieta)continue
    if(d>44){h.fi=h.vf=0;h.peso=h.o?1:0;h.tejida.pon(h.peso,0,{hoyo:.075*h.peso,en:.18,baja:h.baja});h.quieta=true;continue}
    h.quieta=false;if(!(h.mia==='motor'))mueve(h,dt)
    // Por el costado, no por donde están los pinos.
    if(d<d0&&!h.fija){d0=d;hay=h}
    // La cuerda cruje en cada vaivén.
    if(d<9&&(h.o||h.mia)&&h.fi*h.sg<0&&abs(h.vf)>.12)M.sonar('soga',{x:h.x,z:h.z,fuerza:min(1,abs(h.vf)*1.2),tono:.92+.16*Math.random()});if(abs(h.fi)>.004)h.sg=Math.sign(h.fi)}
   cerca=hay;sitio.x=hay?hay.x:0;sitio.z=hay?hay.z:-999},
  limpiar(){for(const h of lista||[]){h.mia=false;h.hoyo=0;if(!h.o)h.pata=0}}
 }
}
