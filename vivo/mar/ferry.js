// El ferri de las islas: pasa a lo lejos, de punta a punta del horizonte, y si le tocan la bocina, contesta.
import * as T from 'three'
const {sin,cos,abs,max,PI}=Math,PASA=1080,SALE=-160,LLEGA=820,LEJOS=226
export function crearFerry(K,M){
 let g=null,luces=null,casco=null,antes=0,extra=0,rumbo=1
 function monta(){
  g=new T.Group();g.name='Ferri';const color=new T.Color(),geo=[]
  casco=M.prop('Ferri',({caja,tubo,bola})=>{
   const proa=[[-9.6,0],[-9.6,1.25],[8.6,1.25],[10.2,1.45]]
   caja('#123a6b',-.6,.55,0,18,1.35,2.7);caja('#1c4f8c',8.9,.72,0,1.7,1.02,1.9);caja('#1c4f8c',9.9,.98,0,.9,.55,1.0)
   caja('#fdf8ea',-.4,1.62,0,17.6,.86,2.62);caja('#f0593c',-.4,1.20,0,18.05,.12,2.74);caja('#fdf8ea',-1.0,2.42,0,14.4,.80,2.3);caja('#fdf8ea',-1.6,3.14,0,11.4,.66,2.0);caja('#fffdf4',4.4,3.72,0,2.3,.62,2.1);caja('#2b4a63',5.2,3.80,0,.8,.24,2.16)
   caja('#ffc72b',-4.6,4.12,0,1.5,1.5,1.0);caja('#123a6b',-4.6,4.72,0,1.54,.34,1.04);caja('#ffc72b',-7.0,3.7,0,1.1,1.0,.9);caja('#123a6b',-7.0,4.1,0,1.14,.24,.94)
   tubo('#e9e2cf',.07,[4.2,4.0,0],[4.2,5.7,0]);for(const x of [-6,-3,0,3])caja('#f08a3c',x,2.98,1.05,1.3,.30,.34)
   for(const z of [-1,1])for(let i=0;i<19;i++){caja('#33536e',-8.0+i*.86,1.68,z*1.32,.42,.30,.02);if(i<15)caja('#33536e',-7.6+i*.86,2.46,z*1.16,.42,.28,.02);if(i<11)caja('#33536e',-6.6+i*.86,3.16,z*1.01,.40,.24,.02)}
  },new T.MeshLambertMaterial({vertexColors:true,fog:false,emissive:'#8fb9d6',emissiveIntensity:.34}),false)
  luces=M.prop('Luces del ferri',({caja})=>{for(const z of [-1,1])for(let i=0;i<19;i++){caja('#ffffff',-8.0+i*.86,1.68,z*1.35,.46,.34,.02);if(i<15&&i%4)caja('#ffffff',-7.6+i*.86,2.46,z*1.19,.46,.32,.02);if(i<11&&i%3)caja('#ffffff',-6.6+i*.86,3.16,z*1.04,.44,.28,.02)}},new T.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:0,fog:false,toneMapped:false}),false)
  casco.receiveShadow=false;g.add(casco,luces);g.visible=false;K.scene.add(g)}
 const x=()=>{const u=(K.t+extra)/PASA%2;rumbo=u<1?1:-1;const k=u<1?u:2-u;return SALE+(LLEGA-SALE)*k}
 return {
  get g(){return g},
  // Ponerlo donde se le vea, si no se le está viendo ya: nadie nota que ha dado la vuelta al horizonte.
  acerca(X){if(g?.visible&&M.enPantalla(g.position.x,g.position.z,3))return;const k=(X-SALE)/(LLEGA-SALE);extra=PASA*max(0,k)-K.t%(2*PASA)+2*PASA},
  bocina(f=1){M.sonar('barco',{fuerza:f});if(g)for(let i=0;i<4;i++)M.luego(.12+i*.22,()=>M.motas({x:g.position.x-4.6*rumbo,y:5.1,z:g.position.z},{n:4,color:['#ffffff','#eef4f6'],vel:.8,sube:3.2,cae:0,roza:.6,dur:2.6,tam:.62,crece:3.2,suave:1,ancho:.4,alfa:.9}))},
  tick(dt){
   const ve=K.p.z>388||K.camera.position.z>388;if(!ve){if(g)g.visible=false;return}if(!g)monta()
   g.visible=true;const X=x();g.position.set(X,-.30+.10*sin(K.t*.5),535+LEJOS);g.rotation.set(.006*sin(K.t*.43),rumbo>0?0:PI,.008*sin(K.t*.61))
   if((antes-=dt)<0){antes=.4;const n=K.oscuro||0;casco.material.emissiveIntensity=.36*(1-.9*n)*(1-.35*K.dia);casco.material.emissive.set('#8fb9d6').lerp(new T.Color('#e79a6c'),K.dia*(1-n));casco.material.color.setScalar(1-.45*n);luces.material.opacity=max(n,.55*K.dia);luces.visible=luces.material.opacity>.01}}
 }
}
