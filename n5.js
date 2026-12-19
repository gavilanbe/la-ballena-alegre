import data from './data.json'
// La cámara, la placa, el mapa y la colisión comparten esta referencia.
export const N5=data.places.find(p=>p.id===20)
export function esTierraN5(x,z){
 return x>=226&&x<240.2+.15*(z-246)&&Math.abs(z-(250+(x-226)/18))<1.88
}

// El origen de cada señal es el eje del poste. La altura y la longitud son estimaciones.
// El larguero apunta hacia +u en el marco local, también al mirar la cara posterior.
export const placaN5={x:N5.x,z:N5.z,angulo:N5.angulo,alto:1.04,largo:.528,ancho:.136,talon:.122,pie:.066}
export const placaD={x:300.25,z:378.456,angulo:-.094,alto:1.035,largo:.382,ancho:.1,talon:.077,pie:.054}
export function centroPlaca({x,z,angulo,largo,talon}){
 const u=largo/2-talon
 return {x:x+Math.cos(angulo)*u,z:z+Math.sin(angulo)*u}
}

// La secuencia y los dos extremos proceden del recuerdo del campista.
// Los códigos se aplican al acceso y a sus parcelas, no a toda la polilínea
// del vuelo. Por ejemplo T18 también continúa, doblando, detrás del bar.
export const callesN=[
 ['N5','T52',placaN5,[242.52,251.47],'Junto a la fuente'],
 ['N4','T14',{...placaN5,x:242.82,z:262.12,angulo:-2.42},[244.84,260.68],'La transversal de los aseos'],
 ['N3','T15',{...placaN5,x:244.78,z:278.91,angulo:-2.31},[246.88,277.38],'En la curva de la avenida'],
 ['N2','T16',{...placaN5,x:261.48,z:310.88,angulo:-2.22},[263.47,309.39],'Antes del bar de Poniente'],
 ['N1','T18',{...placaN5,x:206.54,z:380.68,angulo:-2.34},[208.18,379.01],'Frente al tobogán azul']
].map(([codigo,via,placa,visita,lugar])=>({codigo,via,placa,visita,lugar}))
export const calleDeVia=via=>callesN.find(c=>c.via===via)?.codigo


// En el atlas y en el plano exterior, el vértice señala el poste.
// Se separan las dos etiquetas más cercanas cuando se aleja el plano.
export function rotularCalles(c,proyectar,w,h,fuente,activa){
 const zonas=[]
 c.save();c.font=fuente;c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=1.6;c.lineJoin='round';c.setLineDash([])
 let anterior=-100
 for(const calle of callesN){
  const [u,v]=proyectar(calle.placa.x,calle.placa.z)
  if(u<0||u>w||v<0||v>h)continue
  const x=Math.min(w-19,u+28),y=Math.max(13,anterior+27,v)
  anterior=y
  const activaAqui=activa===calle
  c.strokeStyle='#fff9e3';c.fillStyle=activaAqui?'#c74925':'#14599b'
  c.beginPath();c.moveTo(u,v);c.lineTo(x-16,y);c.stroke()
  c.beginPath();c.arc(u,v,2.4,0,Math.PI*2);c.fill();c.stroke()
  c.beginPath();c.moveTo(x-23,y);c.lineTo(x-13,y-10.8);c.lineTo(x+15,y-10.8)
  c.lineTo(x+15,y+10.8);c.lineTo(x-13,y+10.8);c.closePath();c.fill();c.stroke()
  c.fillStyle='#fff9e3';c.fillText(calle.codigo,x+1,y+.5)
  zonas.push({x,y,calle})
 }
 c.restore()
 return zonas
}
export function tablillaEn(zonas,x,y){
 return zonas.find(a=>x>=a.x-23&&x<=a.x+16&&Math.abs(y-a.y)<=12)?.calle
}
export function tramoConNombre(id,x,z){
 if(id==='T18'&&(z<376||x>207))return
 if(x<155||id==='T15'&&x<168)return
 return calleDeVia(id)
}


// La referencia de zona mantiene su ficha histórica. El nombre corto
// cambia al pisar el camino de una calle o al entrar en sus parcelas.
const ejes=callesN.map(c=>[c,data.roads.find(r=>r.id===c.via).p])
export function calleEn(x,z,lotes){
 if(x<151||x>266||z<235||z>393)return
 for(const [calle,p] of ejes){
  const {placa,via,codigo}=calle
  if(Math.hypot(x-placa.x,z-placa.z)<3.42)return codigo
  if(x>placa.x+1.5||!tramoConNombre(via,x,z))continue
  for(let i=1;i<p.length;i++){
   const [u,v]=p[i-1],[r,s]=p[i]
   if(x<Math.min(u,r)||x>Math.max(u,r)||r===u)continue
   if(Math.abs(z-v-(s-v)*(x-u)/(r-u))<2.8)return codigo
  }
 }
 return lotes()
}
