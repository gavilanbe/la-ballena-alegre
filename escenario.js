// Coordenadas en el plano de la tarima. V negativo mira a la plaza.
const {sin,cos,abs,PI}=Math
export const alpha=1.025
const c=cos(alpha),s=sin(alpha)
export function tabla(u,v){return [221.4+u*c-v*s,405.44+u*s+v*c]}
export function local(x,z){return [(x-221.4)*c+(z-405.44)*s,(z-405.44)*c-(x-221.4)*s]}

// La foto 96 permite situar el murete a la derecha de la caseta vista
// desde el camino. El tramo oculto se estima a partir de la altura de la tarima.
const nivel=.155,desnivel=1.148,n=7,huella=.305,alto=desnivel/n,piso=nivel-desnivel
const caseta={u:-1.518,v:2.796,w:2.98,d:2.892}
const fondo=2.707,pretil=4.425,rellano=1.704,fin=rellano+n*huella,eje=(fondo+pretil)/2
export const bajada={fondo,pretil,rellano,fin,eje,piso,n,huella,alto,puerta:.838,arriba:4.71}
// El vaciado penetra algunos cm bajo cada pared para que no quede una lámina
// de tierra entre la última contrahuella y el pavimento del descansillo.
export const corteEscenario=[
 [p=>(p.x-221.4)*c+(p.z-405.44)*s,-.015,true],
 [p=>(p.x-221.4)*c+(p.z-405.44)*s,fin+.028,false],
 [p=>(p.z-405.44)*c-(p.x-221.4)*s,fondo-.042,true],
 [p=>(p.z-405.44)*c-(p.x-221.4)*s,pretil+.056,false]
]
export function enBajada(x,z){
 if(x<216.8||x>222||z<406.64||z>411.36)return false
 const [u,v]=local(x,z)
 return u>=0&&u<fin&&v>=fondo&&v<=pretil
}
export function sueloEscenario(x,z){
 if(x<213||x>228||z<397||z>414)return null
 const [u,v]=local(x,z),d=abs(u)
 if(v>=fondo&&v<=pretil&&u>=0&&u<fin)
  return piso+alto*Math.max(0,Math.floor((u-rellano)/huella))
 if(d<=4.78&&abs(v)<=2.825)return 1.29
 if(abs(v+1.61)<=.915&&d<6.315)return 1.2-.179*Math.min(5,Math.round((d-4.7)/.29))
 if(u>=-.18&&u<5.35&&v>=2.825&&v<4.88)return nivel
 return null
}
export function montar(add){
 const body=(u,v,w,d,h)=>add(...tabla(u,v),w,d,alpha,h)
 body(caseta.u,caseta.v,caseta.w,caseta.d,4.14)
 body(fin/2,pretil+.105,fin+.19,.21,.616)
 body(-.06,eje,.141,pretil-fondo,.61)
 for(const i of [-1,1]){
  body(0,2.79*i,9.52,.07,1.26)
  body(i*4.74,1.073,.07,3.509,1.25)
  body(i*4.74,-2.678,.07,.29,1.25)
  for(const k of [-1,1]){
   body(i*4.43,k*2.56,.116,.116,5.1)
   for(let j=0;j<6;j++)body(i*(4.7+j*.29),-1.61+k*.897,.293,.052,1.17-.179*j)
  }
 }
}

// Todo el detalle comparte los lotes de sólidos y la distancia de dibujo del
// escenario. Se dibuja en el mismo sistema local que las colisiones.
export function trasera({frame,box,post,obj}){
 const cal='#f7f3e8',crema='#eee7d5',borde='#d4cebc',piedra='#dfdaca',sombra='#968f82'
 const metal='#686c6c',oscuro='#454641',teja='#a3654e',laton='#bc9560',tinta='#493b32'
 const {u,v,w,d}=caseta
 const frente=v-d/2,pared=v+d/2
 // Caseta de obra encalada que continúa desde la calle hasta el voladizo.
 box(u,2.036,v,w,4.064,d,cal)
 box(u,4.083,v,w+.096,.067,d+.099,'#e1d8c8')
 box(u,4.135,v,w+.123,.043,d+.126,teja)
 box(u,4.063,pared+.028,w+.093,.03,.044,sombra)
 box(u,.137,pared+.013,w,.171,.035,borde)
 for(const lado of [-1,1]){
  box(u+lado*(w/2+.011),.127,v+.69,.022,.189,1.512,borde)
  box(u+lado*(w/2+.011),4.056,v,.037,.026,d+.047,sombra)
 }
 // Persiana enrollable que se ve desde la plaza en la foto 98.
 box(u,2.505,frente-.014,2.351,2.424,.056,oscuro)
 box(u,2.493,frente-.047,2.177,2.326,.036,'#878d89')
 for(let j=0;j<33;j++)box(u,1.362+j*.07,frente-.072,2.174,.048,.036,j%3?'#aab0a9':'#b6b9b2',0,.166)
 for(const lado of [-1,1])box(u+lado*1.122,2.492,frente-.083,.081,2.391,.074,'#838987')
 box(u,1.336,frente-.087,2.249,.071,.061,metal)
 box(u,3.722,frente-.067,2.416,.062,.1,borde)
 function celosia(x,z,a){
  frame(x,z,a,()=>{
   box(0,2.904,.006,.617,.672,.027,sombra)
   box(0,2.899,.022,.536,.585,.011,'#837d68')
   for(let i=0;i<10;i++)box(-.268+i*.0596,2.899,.044,.023,.592,.048,'#fff2ce')
   for(let i=0;i<11;i++)box(0,2.604+i*.059,.044,.549,.021,.05,'#fff2ce')
   for(let k of [-1,1]){
    box(k*.285,2.901,.042,.034,.652,.06,cal)
    box(0,2.901+k*.314,.043,.6,.031,.067,cal)
   }
   box(0,2.538,.044,.694,.063,.17,borde)
   box(0,2.575,.056,.71,.026,.186,teja)
  })
 }
 celosia(u-.061,pared,0)
 celosia(u+w/2,v-.034,-PI/2)
 celosia(u-w/2,v,.5*PI)
 box(u-.036,.86,pared+.018,.526,.42,.032,crema)
 box(u-.036,.86,pared+.039,.435,.354,.022,metal)
 for(let j=0;j<6;j++)box(u-.036,.688+j*.063,pared+.059,.459,.037,.039,cal,0,.24)
 // Zanca de obra y albardilla de dos piezas, con juntas de mortero.
 const ancho=pretil-fondo
 box(1.829,-.268,pretil+.111,4.143,1.599,.221,crema)
 box(1.829,.528,pretil+.11,4.168,.043,.227,sombra)
 for(let i=0;i<6;i++)box(-.265+(i+.5)*.696,.574,pretil+.11,.693,.083,.281,i%3?cal:'#eeeada')
 box(-.104,-.252,eje,.194,1.574,ancho+.017,crema)
 box(-.106,.565,4.36,.222,.098,.242,cal)
 // Cerrar la cara bajo la tarima evita ver el
 // terreno por debajo de la puerta, incluso mirando desde el último peldaño.
 box(fin/2,-.488,fondo-.091,fin+.072,1.273,.187,'#e6decb')
 box(4.589,.095,3.789,1.517,.12,2.182,piedra)
 box(1.914,.09,4.762,3.862,.117,.235,piedra)
 for(let j=0;j<n;j++){
  const y=piso+alto*j,x=rellano+(j+.5)*huella
  box(x,(y+piso-.161)*.5,eje,huella+.002,y-piso+.072,ancho+.018,'#dcd5c6')
  box(x-.012,y-.037,eje,huella+.024,.074,ancho+.023,j%3?cal:'#efece1')
  box(x-huella*.5-.017,y-.034,eje,.027,.063,ancho-.016,'#fffbee')
  for(let k=0;k<2;k++)box(x-huella*.5+.039+.022*k,y+.001,eje,.009,.002,ancho-.073,'#b0ab9d')
  for(let s of [-1,1])box(x,y+.002,eje+s*(ancho/2-.022),huella-.001,.005,.044,borde)
 }
 box(fin+.035,nivel-.084,eje,.09,.171,ancho+.012,crema)
 box(fin+.025,nivel-.024,eje,.101,.048,ancho+.029,cal)
 // Rellano solado, vierteaguas, sumidero de fundición y rodapiés.
 box(rellano*.5,piso-.077,eje,rellano+.04,.139,ancho+.014,sombra)
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)
  box((i+.5)*rellano/5,piso-.009,fondo+(j+.5)*ancho/5,rellano/5-.004,.018,ancho/5-.004,(i+j*2)%3?'#cbc0a9':'#d7c8b3')
 box(.045,piso+.069,eje,.084,.144,ancho,borde)
 box(rellano*.5,piso+.063,pretil-.021,rellano,.135,.048,borde)
 box(1.508,piso+.003,4.21,.239,.009,.235,metal)
 box(1.508,piso+.008,4.21,.212,.008,.201,oscuro)
 for(let k=0;k<7;k++)box(1.508,piso+.017,4.124+k*.029,.213,.013,.012,'#8c8c84')
 // Puerta a la sombra del canto del escenario, con cerco y manilla.
 const x=bajada.puerta,b=fondo+.009,h=2.061
 box(x,piso+h*.5,b,1.359,h,.056,'#443933')
 for(let s of [-1,1])box(x+.634*s,piso+h*.5,b+.044,.089,h,.082,'#886345')
 box(x,piso+h-.038,b+.044,1.343,.094,.084,'#856446')
 box(x,piso+.992,b+.049,1.169,1.952,.041,'#573e2f')
 for(let i=0;i<8;i++){
  const u=x-.503+i*.1437
  box(u,piso+.991,b+.081,.14,1.94,.035,['#82573f','#865d43','#825a41'][i%3])
  box(u-.066,piso+.991,b+.101,.005,1.928,.007,'#a37451')
 }
 box(x,piso+.044,b+.083,1.184,.067,.053,tinta)
 for(let y of [.241,1.047,1.824]){
  box(x-.544,piso+y,b+.115,.139,.065,.028,oscuro)
  post(x-.591,b+.14,piso+y-.053,.106,.039,metal)
 }
 box(x+.449,piso+1.013,b+.111,.091,.224,.022,tinta)
 box(x+.449,piso+1.024,b+.131,.072,.191,.021,laton)
 box(x+.449,piso+1.063,b+.178,.038,.033,.091,laton)
 box(x+.378,piso+1.063,b+.225,.173,.033,.038,'#d9b677')
 box(x+.449,piso+.971,b+.145,.013,.036,.009,oscuro)
 box(x,piso+.026,b+.133,1.345,.052,.247,piedra)
 // Remate de la plataforma, con el goterón corrido y los cantos del enfoscado.
 box(0,1.148,2.764,9.509,.031,.12,borde)
 box(0,1.22,2.833,9.548,.11,.029,cal)
 for(let i=0;i<10;i++)box(-4.301+i*.953,1.223,2.852,.011,.104,.01,borde)
}
