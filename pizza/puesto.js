// El puesto entero: monta la cocina, el horno, las pizzas y a Tito, y decide qué se dibuja según lo lejos que estés.
import * as T from 'three'
import {crearCocina,VITRINA,INCLINA} from './cocina.js'
import {crearHorno} from './horno.js'
import {crearPizzas} from './pizzas.js'
import {reparte,encimaDe,geometrias,materialIngrediente,crearSueltos} from './ingredientes.js'
import {vapor} from '../tacto.js'
import {LUZ,aLocal} from './taller.js'
import {crearPizzero} from './pizzero.js'
import {crearPanes} from './panes.js'
const {max,abs,hypot,exp}=Math
let suyo=null
export const elPuesto=()=>suyo
export function crearPuesto(scene){
 const {grupo,gordo,fino,vidrio}=crearCocina(),horno=crearHorno(),pizzas=crearPizzas(6);grupo.add(horno.malla,pizzas.malla);scene.add(grupo)
 // Las tres del cristal: grandes, recién hechas y cada una de su padre y de su madre.
 const [mia,suya,v0,v1,v2,otra]=pizzas.L,vitrina=[v0,v1,v2]
 vitrina.forEach((p,i)=>Object.assign(p,{ve:true,x:VITRINA[i][0],y:VITRINA[i][1]-.022,z:VITRINA[i][2],rx:INCLINA,giro:0,rz:0,k:1.02,hecho:[1.0,.92,1.06][i],salsa:1,queso:[.90,1,.94][i],sabor:i,semilla:[2.3,7.9,13.4][i]}))
 // Lo de encima de cada una cuelga de su matriz: si Tito te la enseña, se levanta entera. Lo del gajo que da a la calle, al final, para poder despacharlo.
 const encima=vitrina.map((p,i)=>{p.frente=1;const L=p.piezas=reparte(i,p);L.sort((a,b)=>(a.gajo===1)-(b.gajo===1));const m=new T.Mesh(encimaDe(L),materialIngrediente());m.name='Puesto de pizzas · vitrina '+i;m.matrixAutoUpdate=false;let n=0;for(const o of L)if(o.gajo!==1){const g=geometrias()[o.tipo];n+=(g.index||g.attributes.position).count};p.sinFrente=n;grupo.add(m);return m})
 // Lo que lleva encima la porción que sale del cristal: las mismas piezas, colgadas de su gajo.
 const frentes=encima.map(m=>{const a=m.geometry,g=new T.BufferGeometry();g.index=a.index;for(const k in a.attributes)g.setAttribute(k,a.attributes[k]);return g}),frente=new T.Mesh(frentes[0],materialIngrediente());frente.name='Puesto de pizzas · porción';frente.matrixAutoUpdate=false;frente.frustumCulled=false;frente.visible=false;grupo.add(frente)
 for(const v of vitrina)Object.assign(v,{y0:v.y,z0:v.z,alza:0,sube:0})
 for(const p of [mia,suya,otra])p.ve=false;pizzas.pinta()
 const sueltos=crearSueltos(null,null,grupo,64),humo=vapor({radio:.13,alto:.46,n:7,talla:.085}),humo2=vapor({radio:.13,alto:.46,n:7,talla:.085});humo.malla.visible=humo2.malla.visible=false;grupo.add(humo.malla,humo2.malla)
 const panes=crearPanes(grupo),o=suyo={panes,grupo,gordo,fino,vidrio,horno,pizzas,mia,suya,otra,vitrina,encima,sueltos,cerca:false,
  tick(t,dt,p,camera){
   const [lx,,lz]=aLocal(camera.position.x,0,camera.position.z),d=hypot(max(0,abs(lx-.7)-2),max(0,lz));o.lejos=d;const ve=d<62&&lz>-6;grupo.visible=ve;o.cerca=ve&&d<24;if(!ve)return
   gordo.visible=true;fino.visible=d<20;vidrio.visible=d<30;horno.malla.visible=d<40;panes.ve(d);pizzas.malla.visible=d<34;horno.avanza(dt)
   for(let i=0;i<3;i++){const v=vitrina[i],m=encima[i];v.alza+=((v.sube||0)-v.alza)*(1-exp(-10*dt));v.y=v.y0+.045*v.alza;v.z=v.z0+.03*v.alza;v.rx=INCLINA+.16*v.alza;m.visible=d<16;if(!v.gajos[1].ve&&!v.toma&&(v.falta=(v.falta||0)+dt)>22&&(d>9||v.falta>70)){v.falta=0;pizzas.entera(v)}m.geometry.setDrawRange(0,v.gajos[1].ve&&!v.toma?Infinity:v.sinFrente)}
   tito.tick(t,dt,p,camera,d);pizzas.pinta();frente.visible=false;for(let i=0;i<3;i++){const v=vitrina[i];if(v.toma&&v.gajos[1].ve){frente.visible=true;frente.geometry=frentes[i];frentes[i].setDrawRange(v.sinFrente,Infinity);frente.matrix.copy(v.gajos[1].m);frente.matrixWorldNeedsUpdate=true}}for(let i=0;i<3;i++)encima[i].matrix.copy(vitrina[i].m),encima[i].matrixWorldNeedsUpdate=true
   // Humean la que sale del horno y, un poco, las del cristal.
   const q=suya.ve&&suya.hecho>.6&&suya.z>-1.9?suya:null;humo.malla.visible=d<14&&!!q;if(q){humo.malla.position.set(q.x,q.y+.03,q.z);humo.avanza(dt,.85)}const e=o.pan?.ve?o.pan:mia,r=e.ve&&e.hecho>.6&&e.z>-1.9&&e.z<-.02?e:null;humo2.malla.visible=d<14&&!!r;if(r){humo2.malla.position.set(r.x,r.y+.03,r.z);humo2.avanza(dt,.85*(1-.5*(o.tapa||0)))}
   sueltos.pinta()}}
 const tito=o.tito=crearPizzero(o)
 return o}
