// Los andares de Anahí, en radianes y metros. La pelvis cede sobre el pie que recibe
// el peso, el pecho le responde al revés y la cabeza llega un poco tarde. Aquí solo hay
// curvas; personaje.js las suma a sus articulaciones y resuelve las piernas.
const {sin,cos,min,max,exp,PI,abs,sign}=Math
const lim=(v,a=0,b=1)=>max(a,min(b,v)),rampa=x=>{const t=lim(x);return t*t*(3-2*t)},mez=(a,b,t)=>a+(b-a)*t
export function crearAndares(){
 // Lado que carga al esperar, cuánto falta para cambiar y cuánto pesa la pose. E: el aire de cada carácter.
 let lado=1,peso=0,pesoV=0,cambio=4,espera=0,cuenta=0,E=null
 const c={baja:0,lado:0,px:0,py:0,pz:0,tx:0,ty:0,tz:0,sube:0,hx:0,hy:0,hz:0,hombro:0,estira:0,espera:0,peso:0,talonLibre:0,
  despega:0,cima:0,cae:0,hondo:0}
 const pierna={muslo:0,rodilla:0,abre:0,tobillo:0,puntas:0},brazo={x:0,y:0,z:0,codo:0,dentro:0,muneca:0}
 function reset(){peso=pesoV=espera=0;cambio=4}
 // fase: 0 al posar el talón derecho y PI al posar el izquierdo.
 function cuerpo(dt,o){
  const {fase,run,paso,activo:w,vuelo,plan,vy,brinca,choque,rebote,libre,quieta,apoyo,alivio=1}=o,f2=2*fase,k=paso.paso,q=w*libre
  // ── El ciclo ──────────────────────────────────────────────────────────────
  const hondo=cos(f2-.49-.62*run)
  c.hondo=hondo
  c.baja=mez(.491-.030*k-.006*paso.blando-.009*paso.baja-.005*paso.sube-(.012+.014*k)*hondo,.485-.046*hondo-.005*paso.blando-.008*paso.baja,run)
  c.lado=-(.019+.007*k-.010*run)*w*sin(fase+.4*run+.025)
  c.pz=-(.034+.052*k-.008*run)*q*sin(fase+.20+.30*run)
  c.py=(.080+.068*k+.040*run)*w*cos(fase+.526*run-.091)
  c.px=q*(.088*run+(.012+.010*k+.014*run)*cos(f2-1.05-.5*run))
  c.tx=w*(.030+.215*run+.018*paso.blando+.049*paso.sube-.016*paso.baja+(.016+.012*k+.020*run)*cos(f2-.95-.62*run))
  c.ty=-(.150+.132*k+.120*run)*w*cos(fase+.526*run-.30)
  c.tz=-1.42*c.pz
  c.sube=-w*(.003+.003*k+.006*run)*cos(f2-1.20-.62*run)
  c.hx=w*(.012+.010*k+.020*run)*cos(f2-2.0-.62*run)
  c.hy=(.066+.066*k+.028*run)*w*cos(fase+.526*run-.44)
  c.hz=.48*c.pz+.016*w*sin(fase-.5)
  c.hombro=-w*(.002+.003*k+.010*run)*cos(f2-1.75-.62*run)
  c.estira=-w*(.008*k+.022*run)*cos(f2-.75-.62*run)
  // ── El aire de cada cual: mueve el tronco, nunca los pies ─────────────────
  E=o.estilo||null
  if(E){
   const a=w*(1-.55*run),v=E.rebote-1,amp=mez(.012+.014*k,.046,run),g=1+(E.cadera-1)*a,h=1+(E.torso-1)*a,z=1+(E.cabeza-1)*a
   // Nunca más alto que el paso normal: si no, el pie de apoyo patina.
   c.baja-=a*amp*(v*hondo+max(0,v))
   c.lado*=g;c.pz*=g;c.tz*=g;c.py*=1+(g-1)*.5;c.ty*=h;c.hy*=h;c.hx*=z;c.hz*=z
   c.tx+=E.inclina*(.55+.45*w)*libre;c.hx-=(E.inclina*.75-E.cabizbaja*(1-.2*w))*libre;c.hombro+=E.hombros*libre
  }
  // ── En el aire: salir estirada, encogerse en lo alto y buscar el suelo ─────
  const j=vuelo*(1-plan)
  c.despega=j*rampa((vy-5.1)/2.4);c.cima=brinca*j*exp(-(((vy-.4)/3.1)**2));c.cae=j*max(1-brinca,rampa((-vy-.9)/4.6))
  c.estira+=.105*c.despega-.045*c.cima+.030*c.cae-.130*choque+.055*rebote
  c.tx+=-.13*c.despega+.15*c.cima-.09*c.cae;c.sube+=.022*c.despega+.012*c.cae
  c.hx+=-.12*c.despega+.02*c.cima+.21*c.cae;c.hombro+=.024*c.cima+.032*c.cae+.012*c.despega
  // ── Esperar: el peso en una pierna, la otra suelta, y cambiar sin prisa ────
  espera+=((quieta?1:0)-espera)*(1-exp(-dt*(quieta?2.6:13)))
  if(!quieta){cambio=1.1;lado=apoyo||lado}
  else if((cambio-=dt)<0){cuenta++;lado=-lado;cambio=4.6+2.3*sin(cuenta*2.4)+1.4*cos(cuenta*5.1)}
  const meta=lado*(1-.10*sin(cuenta*3.3));pesoV+=((meta-peso)*17-pesoV*7.6)*dt;peso=lim(peso+pesoV*dt,-1.15,1.15)
  // Con un gesto de por medio, el peso se queda donde lo pida el gesto.
  c.espera=espera*libre;c.peso=peso;const e=c.espera*alivio
  c.lado+=.044*peso*e;c.pz+=.120*peso*e;c.tz-=.186*peso*e;c.py-=.075*peso*e;c.ty+=.110*peso*e;c.hz+=.088*peso*e;c.px+=.024*e;c.tx-=.034*e
  return c
 }
 // Pose de la pierna en el aire. s: -1 derecha, 1 izquierda; lleva: carrera al saltar.
 function piernaAire(s,lleva){
  const d=c.despega,a=c.cima,b=c.cae,delante=s<0,T=max(.001,d+a+b)
  const M=(x,y,z)=>(x*d+y*a+z*b)/T
  pierna.muslo=M(delante?-.10-.55*lleva:.16+.30*lleva,delante?-.98-.36*lleva:mez(-.52,.40,lleva),delante?-.46:-.10-.05*lleva)
  pierna.rodilla=M(delante?.16+.80*lleva:.08,delante?1.30+.10*lleva:mez(1.42,1.10,lleva),delante?.62:.44)
  pierna.abre=s*M(.03,.13,.10)
  pierna.tobillo=M(delante?.70:.86,.30,-.05)
  pierna.puntas=M(.10,.12,0)
  return pierna
 }
 // Los brazos van con la pierna contraria. El codo se cierra delante y la muñeca llega al final.
 function brazoPaso(s,u,run,paso,amplitud){
  const g=2*PI*u+.62*run,ida=cos(g-.235),k=paso.paso,w=c.w
  const vaiven=mez(.32+.25*k,.98,run),flex=mez(.30+.05*k,1.46,run),juego=mez(.10+.13*k,.36,run)
  brazo.x=amplitud*w*(ida*vaiven*(s<0?.96:1.04)+mez(.02,.20,run)+.046*paso.sube*ida)
  brazo.y=-s*w*(.10+.05*k+.16*run)
  brazo.z=s*w*(-.020+.040*ida*(1+.7*run)+.095*run)
  brazo.codo=-w*(flex-.159-juego*cos(g-.72)+.034*s)
  brazo.dentro=-s*w*.10*run
  brazo.muneca=w*(.06+.12*k-.05*run)*cos(g-1.25)
  if(E){const f=1+(E.brazos-1)*(1-.6*run);brazo.x*=f;brazo.z+=s*w*E.abre*(1-run);brazo.muneca*=f}
  return brazo
 }
 // En el aire los brazos tiran hacia arriba, se abren en lo alto y aletean al bajar.
 function brazoAire(s,lleva,t){
  const d=c.despega,a=c.cima,b=c.cae,T=max(.001,d+a+b),M=(x,y,z)=>(x*d+y*a+z*b)/T,contra=s<0?1:-1
  // Sin carrera, los dos arriba en uve. Con carrera, uno por delante y otro por detrás.
  brazo.x=M(mez(-2.05,-1.10+contra*.95,lleva),mez(-.42,-.62+contra*.80,lleva),-.24+contra*.16*lleva)
  brazo.y=-s*.18*lleva*(d+a)/T
  brazo.z=s*(M(.62,mez(2.24,1.24,lleva),2.36)+.13*b*sin(t*21+s))
  brazo.codo=M(-.45,mez(-.34,-.60,lleva),-.40)+.16*b*sin(t*21+s-.8)
  brazo.dentro=-s*M(.10,.22,.10)
  brazo.muneca=M(.20,-.10,-.34)
  return brazo
 }
 return {cuerpo:(dt,o)=>{c.w=o.activo;return cuerpo(dt,o)},piernaAire,brazoPaso,brazoAire,reset}
}
