import {dentroAgua} from './recinto.js'
import {vaso} from './fisica.js'
import {entradas} from './entradas.js'
import {tabla,local,sueloEscenario,alpha,bajada,enBajada} from './escenario.js'
import {sueloPiscina} from './piscina.js'
const {abs,hypot,sin,cos,atan2,PI}=Math
const cubierta=p=>sueloEscenario(p.x,p.z)===1.29
const escalera=p=>sueloPiscina(p.x,p.z)!=null&&p.x<299
export function accesos(spot,extras){
 for(const e of entradas){
  const {x,z,dx,dz,puertaX:u,puertaZ:v}=e
  const dentro=p=>(p.x-u)*(dx-x)+(p.z-v)*(dz-z)>0
  for(const sale of [false,true]){
   let a=sale?[x,z]:[dx,dz]
   spot(u,v,e.bungalo?(sale?2.45:3.75):sale?(e.nombre==='Bar de Poniente'?4.08:3.5):e.grupo.startsWith('wc')?12.4:7.18,(sale?'Salir · ':'Entrar · ')+e.nombre,'door',{
    puerta:e,sale,pin:sale?'leave':'enter',altura:1.75,
    permite:p=>dentro(p)===sale&&abs((p.x-u)*(dz-z)-(p.z-v)*(dx-x))/hypot(dx-x,dz-z)<(e.bungalo?(sale?1.83:1.04):sale?2.54:e.grupo.startsWith('wc')?6.26:3.72),
    rumbo:sale?atan2(x-dx,z-dz):atan2(dx-x,dz-z),
    pasos:()=>[[u,v],a],prio:sale?.38:-.22
   })
  }
 }
 const {fin,arriba,eje,puerta,rellano}=bajada
 const dentroBajada=p=>enBajada(p.x,p.z)
 const vistaBajada={rumbo:-alpha-PI/2-.566,cam:.575,zoom:3.34,trasera:true}
 spot(...tabla(fin,eje),4.61,'Bajar a la puerta','bajarTrasera',{
  ...vistaBajada,pin:'down',altura:.66,prio:-.46,
  permite:p=>{
   const [u,v]=local(p.x,p.z)
   return u>=fin&&v>2.42&&v<6.45&&p.y<.34
  },
  pasos:()=>[tabla(fin+.48,eje),tabla(1.33,eje),tabla(puerta,3.54)]
 })
 spot(...tabla(fin,eje),4.4,'Subir al camino','subirTrasera',{
  ...vistaBajada,pin:'stairs',altura:.67,prio:-.21,permite:dentroBajada,
  pasos:()=>[tabla(fin+.16,eje),tabla(arriba,eje)]
 })
 spot(...tabla(puerta,2.88),2.02,'Llamar a la puerta','nudillos',{
  pin:'enter',altura:1.04,prio:-.87,trasera:true,fx:'nudillos',pose:'nudillos',duration:1.34,
  permite:p=>dentroBajada(p)&&local(p.x,p.z)[0]<rellano+.28,
  pasos:()=>[tabla(puerta,3.259)],rumbo:-alpha-PI/2-.353,cam:.522,zoom:2.44
 })
 for(const s of [-1,1]){
  const centro=tabla(s*6.8,-1.61),arriba=tabla(s*3.48,-1.61)
  spot(...centro,9.3,'Subir al escenario · '+(s>0?'Izq.':'Dcha.'),'stageUp',{
   pin:'stairs',altura:1.06,permite:p=>!cubierta(p)&&!enBajada(p.x,p.z)&&local(p.x,p.z)[1]<3.2&&local(p.x,p.z)[1]>-7.5&&abs(local(p.x,p.z)[0])<9.95&&p.y<1.27,
   pasos:p=>{let [u,v]=local(p.x,p.z)
    let lado=abs(u)>=4.77&&s*u>0&&abs(v+1.61)<.622
    return [...(lado?[]:[centro]),arriba,tabla(1.15*s,-1.34)]
   },rumbo:-alpha,cam:.134,prio:-.08
  })
  spot(...arriba,8.92,'Bajar a la plaza','stageDown',{
   pin:'down',altura:.69,permite:p=>cubierta(p)&&s*local(p.x,p.z)[0]>-.27,
   pasos:()=>[arriba,centro],rumbo:-alpha,cam:.19,prio:.24
  })
 }
 spot(221.42,405.44,6.85,'Bailar en la verbena','dance',{permite:cubierta,stamp:22,fx:'dance',duration:7.41,prio:-.76})
 const r0=[297.359,438.045],r1=[297.359,433.185],r2=[293.56,433.2],r3=[292.55,433.2]
 const cima=p=>escalera(p)&&p.y>=3.79
 function subir(p){
  if(cima(p))return []
  const en=escalera(p)
  return [...(en?[]:[r0]),...(en&&p.x<296.49?[]:[r1]),r2]
 }
 const puede=p=>!cima(p)&&(escalera(p)||p.z>436.55&&p.y>=0)
 spot(...r0,5.76,'Subir y tirarse al agua','subirSlide',{pin:'slide',altura:1.44,permite:puede,pasos:p=>[...subir(p),r3],rumbo:PI+.87,cam:.34,prio:-.32,stamp:31})
 spot(...r1,7.99,'Subir al mirador','mirador',{permite:puede,pasos:subir,rumbo:PI+.87,cam:.34})
 spot(...r2,2.7,'Tirarse por el tobogán','slide',{permite:cima,pasos:()=>[r3],rumbo:-PI/2,cam:.312,duration:3.72,fx:'slide',stamp:31,prio:-.53})
 spot(...r1,5.34,'Bajar por los peldaños','bajarSlide',{permite:escalera,pasos:p=>[...(cima(p)?[r2]:[]),...(p.z>433.99&&p.x>296.49?[]:[r1]),r0],rumbo:.48,cam:.32,prio:.26})
 for(const {x,z,a} of extras.agua.escaleras){
  const lado=f=>[x-sin(a)*f,z+cos(a)*f]
  const destino=vaso(...lado(-.94))
  for(const sale of [false,true]){
   spot(x,z,sale?5.1:7.02,sale?'Salir por la escalerilla':'Entrar por la escalerilla','ladder',{
    pin:sale?'stairs':'down',altura:sale?1.39:1.12,destino,permite:p=>sale===(p.y<-.3)&&p.y<.21&&(sale?vaso(p.x,p.z)===destino:dentroAgua(p.x,p.z)),
    lado,sale,rumbo:-a+(sale?1.95:1.17),cam:.24,
    pasos:p=>hypot(x-p.x,z-p.z)<1.02?[]:[lado(sale?-.94:.94)],duration:2.05,prio:-.26
   })
  }
 }
 for(const u of extras.parks.juegos)spot(u.x,u.z,7.92,u.nombre,'ride',{
  ride:u,duration:u.tiempo,fx:'open',stamp:u.x>500?29:23,
  pin:u.tipo==='tobogan'?'slide':u.tipo==='columpio'?'swing':'star',altura:1.65,
  pasos:p=>hypot(p.x-u.x,p.z-u.z)<(u.radio??.94)*.7?[]:[[u.x,u.z]],prio:-.039
 })
 for(const seat of extras.parks.bancos||[])spot(seat[0],seat[2],1.53,'Sentarse en el banco','seat',{seat})
}
