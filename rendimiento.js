// Adaptación exclusivamente del lienzo 3D. El HUD y el plano conservan su
// resolución. La cámara fotográfica se restaura siempre a máxima definición.
const escalas=[1,.88,.76,.66]
export function controlRitmo(renderer,prefs,resize,label){
 let paso=0,tiempo=0,count=0,lentos=0,bien=0,espera=1.5
 let frames=0,duracion=0,ultimo='',intentos=0,recuperacion=0
 let pico=0
 const ultimos=new Float32Array(360)
 function reiniciar(){
  tiempo=count=lentos=bien=0;espera=1.45
  duracion=frames=0
 }
 function ajustar(n){
  if(paso===n)return
  if(n>paso&&recuperacion>0)intentos=Math.min(3,intentos+1)
  recuperacion=n<paso?6:0
  paso=n;resize();reiniciar()
 }
 function mostrar(){
  label.hidden=!prefs.stats
  if(prefs.stats){label.textContent='Midiendo…';ultimo='';pico=frames=duracion=0}
 }
 function muestra(dt,ajustable){
  if(dt<=0||dt>.35){reiniciar();return}
  if(prefs.stats){
   pico=Math.max(pico,dt*1000)
   if(frames<ultimos.length)ultimos[frames]=dt*1000
   frames++;duracion+=dt
   if(duracion>.83){
    const c=renderer.domElement
    let s=Math.round(frames/duracion)+' FPS · '+c.width+' × '+c.height
    const n=Math.min(frames,ultimos.length)
    const p95=ultimos.subarray(0,n).sort()[Math.ceil(n*.95)-1]
    s+=' · P95 '+p95.toFixed(1).replace('.',',')+' ms'
    s+=' · Pico '+Math.round(pico)+' ms'
    if(ultimo!==s)label.textContent=ultimo=s
    frames=duracion=0
   }
  }
  if(!prefs.adaptive||!ajustable)return
  if(recuperacion>0)recuperacion-=dt
  if(espera>0){espera-=dt;return}
  // Un tirón puntual al visitar una zona nueva apenas pesa en la media.
  tiempo+=Math.min(.052,dt);count++
  if(dt>.0225)lentos++
  if(tiempo<1.6)return
  const fps=count/tiempo,bajos=lentos/count
  tiempo=count=lentos=0
  if(fps<48&&bajos>.16&&paso<escalas.length-1){
   if(renderer.domElement.width*renderer.domElement.height>440000)ajustar(paso+1)
  }else if(fps>56&&bajos<.045&&paso>0){
   // Un escalón que ya falló exige más tiempo estable para volver a probarse.
   if(++bien>=4+intentos*3)ajustar(paso-1)
  }else bien=0
 }
 mostrar()
 return {muestra,mostrar,reiniciar,restaurar(){intentos=recuperacion=0;ajustar(0);reiniciar()},get factor(){return escalas[paso]}}
}
