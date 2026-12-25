// La cocina de Tito, pieza a pieza. Todo en los ejes del puesto (taller.js): x por la fachada, z hacia el paseo.
import * as T from 'three'
import {taller,materialTaller,EJE,BOCA} from './taller.js'
import {pieza} from './vista-masa.js'
const {PI,sin,cos,min,max,abs,sqrt}=Math,H=PI/2,TAU=2*PI
export const MESA=1.072,CAJON=.33
// Los sitios de trabajo: la tabla de quien pide, el rincón donde amasa él y las tres pizzas del cristal.
export const TABLA=[-.04,MESA+.020,-.055],MARMOL=[-.70,MESA,-.56],PILA=[-.78,MESA,.03],PIE=[-.04,CAJON,.445],VITRINA=[[.60,1.262,-.475],[1.04,1.262,-.475],[1.48,1.262,-.475]],INCLINA=.44,REPISA=[[1.34,1.735,-.10],[1.34,1.975,-.10]]
const acero='#c3c8c7',hueso='#f4eddc',cal='#efe4cf',barro='#a85f3f',roble='#a9713c',hierro='#203a3d',tinto='#7a241d',verde='#4d7a34',negro='#26292c'
export function crearCocina(){
 const grupo=new T.Group();grupo.name='Puesto de pizzas';EJE.decompose(grupo.position,grupo.quaternion,grupo.scale)
 // «Gordo»: lo que se distingue desde el paseo. «Fino»: lo que solo se aprecia de cerca.
 const pila=[new T.Matrix4()],G=taller(11,pila),F=taller(23,pila)
 // ── Mostrador y mármol ──
 G.caja('#f3f1ea',.967,MESA-.006,.036,4.2,.012,.512,{b:.004,liso:.62,varia:0,sombra:.05});G.caja('#eceae2',-.36,MESA-.024,-.52,1.40,.048,.60,{b:.008,liso:.66,varia:0})
 F.papel('marmol',-.70,MESA+.0012,-.51,.70,.56,{rx:-H,liso:.60});for(const x of [-1.03,.31])G.caja('#bfc4c3',x,.67,-.52,.03,.76,.56,{liso:.55})
 // Cubetas de acero con lo de cada noche.
 F.caja(acero,-.045,MESA+.004,-.435,.62,.012,.165,{b:.004,liso:.7});const cub=[['#a82314','#8c1a0e'],['#f6ecd0','#e2d2a4'],['#e8867c','#c9635c'],['#e9d6b2','#b99a6c']]
 cub.forEach(([c,b],i)=>{const x=-.27+i*.15;F.caja('#8f9695',x,MESA+.009,-.435,.134,.006,.142,{b:.003,liso:.75});F.bola(c,x,MESA+.006,-.435,.060,.020,.064,{bajo:b,n:14,m:8,liso:i?.3:.75});if(i)for(let k=0;k<13;k++){const a=k*2.4,r=.012*sqrt(k)*1.05;i===1?F.caja(k%3?'#fbf3da':'#efe0b4',x+r*cos(a),MESA+.026-r*.16,-.435+r*sin(a),.026,.004,.005,{r:a*3,b:.001,rz:.2*sin(k)}):i===2?F.caja(k%2?'#f3a59b':'#e07f78',x+r*cos(a),MESA+.026-r*.16,-.435+r*sin(a),.020,.004,.016,{r:a*3,b:.0015,rz:.3*sin(k*2)}):F.cil(k%2?'#f0e2c4':'#d9bd90',x+r*cos(a),MESA+.026-r*.16,-.435+r*sin(a),.011,.004,{n:9,rx:.3*sin(k*3)})}else F.curva('#c93a20',Array.from({length:9},(_,k)=>[x+.006*k*cos(k*.9)*.8,MESA+.0265-.0008*k,-.435+.006*k*sin(k*.9)*.8]),.0030,{t:26,liso:.7})})
 // Bajo el trapo a cuadros, la tanda de la noche: bolas de masa que suben.
 F.caja('#ffffff',-.955,MESA+.012,-.70,.15,.024,.20,{foto:'madera',corte:[0,0,.6,.4]})
 // ── La tabla de quien pide ──
 F.cil('#ffffff',TABLA[0],MESA+.010,TABLA[2],.232,.018,{n:36,foto:'madera',corte:[0,.1,1,.5],liso:.3});F.caja('#ffffff',TABLA[0]-.262,MESA+.010,TABLA[2]+.02,.09,.017,.052,{foto:'madera',corte:[0,0,.4,.2],b:.008,r:.08})
 // ── La vitrina: tres pizzas de verdad, tumbadas hacia quien mira ──
 const v0=.36,v1=1.71,vm=(v0+v1)/2,vw=v1-v0
 G.caja('#b6bcbb',vm,MESA+.035,-.50,vw,.07,.54,{b:.01,liso:.66,varia:0});G.caja('#e9e4d6',vm,MESA+.073,-.50,vw-.05,.008,.50,{liso:.4,varia:0})
 for(const [x] of VITRINA){F.en(x,1.233,-.470,{rx:INCLINA},()=>{F.cil('#d9d2c0',0,-.006,0,.225,.012,{n:30,liso:.55});F.cil(acero,0,.001,0,.217,.006,{n:30,liso:.72})});F.caja('#8f9695',x,1.20,-.60,.20,.20,.02,{liso:.5})}
 for(const x of [v0+.012,v1-.012]){G.caja('#d6dad8',x,1.29,-.76,.022,.43,.022,{liso:.7});G.caja('#d6dad8',x,1.205,-.245,.022,.26,.022,{liso:.7,rx:-.22});F.caja('#d6dad8',x,1.415,-.545,.018,.018,.45,{liso:.7,rx:.34})}
 G.caja('#d6dad8',vm,1.337,-.279,vw,.018,.018,{liso:.7});G.caja('#d6dad8',vm,1.493,-.757,vw,.020,.020,{liso:.7});F.caja('#fff0c0',vm,1.478,-.735,vw-.10,.012,.022,{liso:1.9,varia:0,sombra:0});F.caja('#d6dad8',vm,MESA+.078,-.236,vw,.022,.020,{liso:.7})
 for(let i=0;i<3;i++){const [x]=VITRINA[i];F.en(x+.10,MESA+.077,-.262,{rx:-.26,r:.10-.1*i},()=>{F.papel('precio'+i,0,.055,.004,.145,.0725,{liso:.25});F.caja('#e8dcc0',0,.055,.0015,.149,.0765,.003,{b:.001});F.tubo('#caa56a',[0,.02,0],[0,-.01,.0],.003)})}
 // ── El horno: boca de ladrillo, frente de trencadís, la ballena de guardiana ──
 const [bx,,]=BOCA,bz=-1.72
 G.caja(cal,bx,.62,-2.30,1.36,.74,1.20,{b:.02});G.caja('#cfc4ae',bx,1.075,-2.26,1.42,.17,1.24,{b:.012,foto:'ladrillo',corte:[0,0,1,.36]});G.caja('#ded8cb',bx,1.166,-1.655,.86,.034,.24,{b:.008,liso:.35})
 {const s=new T.Shape(),w=.66,y0=1.16,y1=1.74;s.moveTo(-w,y0);s.lineTo(-w,y1);s.bezierCurveTo(-w,2.05,-.34,2.17,0,2.17);s.bezierCurveTo(.34,2.17,w,2.05,w,y1);s.lineTo(w,y0);s.lineTo(.30,y0);s.lineTo(.30,1.30);s.absarc(0,1.30,.30,0,PI,false);s.lineTo(-.30,y0);s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:.13,bevelEnabled:true,bevelThickness:.014,bevelSize:.014,bevelSegments:2,curveSegments:14}),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+.68)/1.36,(p.getY(i)-1.14)/1.06);G.poner(g,'#ffffff',bx,0,bz-.13,1,1,1,{foto:'trencadis',liso:.72,varia:0,sombra:.10});g.dispose()}
 G.poner(new T.SphereGeometry(1,20,6,0,TAU,0,.92),'#fffaf0',bx,1.24,-2.44,.64,.90,.64,{foto:'trencadis',liso:.6,varia:0})
 for(let k=0;k<13;k++){const a=PI*(k+.5)/13,r=.352;G.en(bx+r*cos(a),1.30+r*sin(a),bz+.012,{rz:a-H},()=>G.caja(['#ffe2d2','#f0c8b4','#ffeedd','#e2b49e'][k*7%4],0,0,0,.074,.098,.060,{b:.007,varia:.12,foto:'ladrillo',corte:[.02,.04,.2,.08]}))}
 for(const s of [-1,1])for(let k=0;k<2;k++)G.caja(['#ffe2d2','#e8bfa9'][k],bx+s*.352,1.198+k*.066,bz+.012,.098,.060,.060,{b:.007,varia:.12,foto:'ladrillo',corte:[.27,.04,.2,.08]})
 // Dentro: bóveda de ladrillo refractario, solera gastada y la leña ardiendo al fondo a la izquierda.
 {const g=new T.CylinderGeometry(1,1,1,18,5,true,0,PI);g.rotateX(H);g.rotateZ(H);const p=g.attributes.position;G.poner(g,'#d9a98a',bx,1.27,-2.27,.36,.34,1.02,{foto:'ladrillo',corte:[0,0,1,1],sombra:0,varia:0,color:(x,y,z,c)=>c.set('#b98a70').multiplyScalar(.30+.55*max(0,z+.5))});g.dispose()}
 G.poner(new T.CircleGeometry(1,18,0,PI),'#3a201a',bx,1.27,-2.77,.36,.34,1,{sombra:0});G.caja('#3a201a',bx,1.22,-2.775,.74,.12,.02,{sombra:0});G.caja('#6d5546',bx,1.183,-2.24,.74,.016,1.06,{foto:'ladrillo',corte:[0,.5,1,.5],varia:0,sombra:0});for(const s of [-1,1])G.caja('#7a5a48',bx+s*.355,1.235,-2.27,.02,.10,1.0,{foto:'ladrillo',corte:[0,.3,1,.12],varia:0})
 for(let k=0;k<5;k++)F.tubo(['#4a3226','#5f4130','#3b2a22'][k%3],[bx-.27+.035*k,1.215+.030*(k%2),-2.62+.02*k],[bx-.07+.03*k,1.225+.036*((k+1)%3),-2.42-.05*k],.026,{n:8,r1:.021,sombra:.5})
 F.papel('caja',bx,1.86,bz+.017,.20,.20,{liso:.7,corte:[.18,.17,.64,.62]});F.poner(new T.TorusGeometry(.108,.008,6,28),'#2f7f97',bx,1.86,bz+.017,1,1,1,{liso:.7})
 G.cil('#5e6664',bx,2.52,-2.36,.105,.94,{n:16,liso:.5});for(const y of [2.18,2.62])F.cil('#8b9391',bx,y,-2.36,.113,.03,{n:16,liso:.6})
 // ── A la izquierda del horno: harina, tomate, la amasadora ──
 G.caja('#d8d4c9',-.60,.62,-2.42,.98,.66,1.0,{b:.012,liso:.4});G.caja('#efece4',-.60,.965,-2.40,1.02,.034,1.06,{b:.006,liso:.55});for(const x of [-.85,-.36])F.caja('#c8c4b8',x,.62,-1.915,.44,.54,.012,{b:.004,liso:.45})
 for(const [x,z,r,k] of [[-.90,-2.36,.16,1],[-.72,-2.58,-.10,.95]])G.en(x,.982,z,{r,k},()=>{const g=new T.SphereGeometry(1,16,12),p=g.attributes.position,q=(v,e)=>Math.sign(v)*abs(v)**e;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);p.setXYZ(i,q(X,.42)*.155*(1-.10*Y),.225+q(Y,.55)*.225,q(Z,.42)*.088*(1+.12*sin(Y*5)))}g.computeVertexNormals();G.poner(g,'#eadfc8',0,0,0,1,1,1,{sombra:.2});g.dispose();F.papel('saco',0,.225,.0965,.25,.31,{liso:.12});G.caja('#e6dac0',0,.462,0,.20,.030,.05,{b:.01});F.curva('#b8875a',[[-.10,.455,.03],[0,.462,.036],[.10,.455,.03]],.004)})
 const lata=(x,y,z,f,r=0,k=1)=>{F.cil('#c9cdca',x,y+.075*k,z,.0525*k,.15*k,{n:16,liso:.75,abierto:false});F.cil('#ffffff',x,y+.075*k,z,.0535*k,.112*k,{n:16,abierto:true,foto:f,r,liso:.45,varia:.03})}
 for(const [x,y] of [[0,0],[.115,0],[.23,0],[.058,.152],[.172,.152],[.115,.304]])lata(-.455+x,.982,-2.62,'lata',2.1+x*9+y*4)
 // La amasadora, con el gancho a medio bajar y una masa dentro.
 G.en(-.30,.982,-2.24,{r:-.35},()=>{G.caja('#c0392b',0,.02,0,.17,.04,.26,{b:.018,liso:.7});G.caja('#c0392b',0,.15,-.09,.09,.24,.08,{b:.03,liso:.7});G.caja('#cf4736',0,.285,.005,.11,.10,.27,{b:.045,liso:.72});F.torno('#cfd4d3',[[.0,.045],[.055,.047],[.088,.085],[.098,.15],[.102,.154],[.095,.15]],0,0,.045,{n:20,liso:.8});F.bola('#eedcb8',0,.125,.045,.078,.034,.078);F.tubo('#d6dad8',[0,.24,.045],[0,.13,.045],.010,{liso:.8});F.cil('#e8c65a',.058,.285,.06,.012,.01,{rz:H})})
 // ── Las baldas de la pared: conservas, aceite que pica, la radio ──
 for(const [y,x,w] of [[1.60,-.58,.98],[1.99,-.58,.98],[1.52,1.52,.62]]){G.caja('#ffffff',x,y,-2.90,w,.030,.24,{foto:'madera',corte:[.1,.1,.8,.2],b:.006});for(const s of [-1,1])F.caja(hierro,x+s*(w/2-.10),y-.065,-2.955,.018,.10,.10,{b:.004})}
 for(let i=0;i<4;i++)lata(-.98+i*.118,2.005,-2.90,i%2?'lata2':'lata',i*1.7,.95);for(const [i,c,t] of [[0,'#7d8f3a','aceite'],[1,'#8a5a1e','aceite'],[2,'#a93a20','aceite']]){const x=-.42+i*.105;F.torno(c,[[0,0],[.034,0],[.036,.02],[.036,.13],[.030,.16],[.011,.19],[.010,.235],[.013,.24]],x,2.005,-2.90,{n:12,liso:.85,varia:.1});F.papel(t,x,2.085,-2.862,.055,.062,{liso:.3});F.cil('#c99b5f',x,2.253,-2.90,.010,.026,{n:8})}
 G.en(-.86,1.615,-2.89,{r:.22},()=>{G.caja('#c94a35',0,.075,0,.25,.15,.08,{b:.018,liso:.55});F.papel('radio',0,.075,.0412,.236,.140,{liso:.5});F.tubo('#cfd4d3',[.10,.14,-.02],[.19,.36,-.05],.0028,{liso:.8});F.curva('#7a2a1e',[[-.09,.15,0],[-.08,.185,0],[.08,.185,0],[.09,.15,0]],.006)})
 for(let i=0;i<4;i++){const x=-.62+i*.105,c=['#5f7d35','#c93f22','#d9a03c','#6d4a2e'][i];F.torno('#e6efe8',[[0,0],[.040,0],[.043,.02],[.043,.095],[.036,.112]],x,1.615,-2.89,{n:12,liso:.85});F.cil(c,x,1.615+.052,-2.89,.0435,.075,{n:12,liso:.6});F.cil(['#c3372a','#e8c65a'][i%2],x,1.735,-2.89,.040,.020,{n:12,liso:.4})}
 for(let i=0;i<8;i++){const y=1.537+i*.046;G.caja('#ffffff',1.50+.012*sin(i*2.3),y+.022,-2.80+.010*cos(i*3.1),.42,.042,.42,{r:.07*sin(i*1.7),foto:'canto',b:.003,varia:.06})}F.papel('caja',1.507,1.537+8*.046+.0015,-2.80,.41,.41,{rx:-H,r:.05})
 // ── Colgando de la viga: ajos, guindillas y un salchichón ──
 G.caja('#8a5a34',-.55,2.445,-1.86,1.02,.075,.075,{b:.012,foto:'madera',corte:[0,.6,.4,.3]});
 const ristra=(x,n,c,r,paso)=>{F.tubo('#c9a86a',[x,2.42,-1.86],[x,2.40-n*paso,-1.86],.005);for(let i=0;i<n;i++){const y=2.37-i*paso;for(let k=0;k<3;k++){const a=k*2.1+i*1.1+x*7,g=c==='ajo';if(g){F.torno(k%2?'#f3ead8':'#e9dcc4',[[0,-r],[r*.7,-r*.8],[r,-.1*r],[r*.72,r*.6],[r*.22,r*1.05],[r*.16,r*1.7]],x+r*1.05*cos(a),y,-1.86+r*1.05*sin(a),{n:9,rx:.5*sin(a),rz:-.5*cos(a),liso:.25})}else F.en(x+r*.6*cos(a),y,-1.86+r*.6*sin(a),{r:-a,rz:-.5},()=>F.torno(k%2?'#c22a18':'#9d1d12',[[0,-r*3.2],[r*.35,-r*2.2],[r*.62,-r*.6],[r*.50,r*.1],[0,r*.28]],0,0,0,{n:7,liso:.8}))}}}
 ristra(-.99,7,'ajo',.034,.062);ristra(-.80,8,'guindilla',.024,.048);ristra(-.22,6,'ajo',.033,.062);F.en(-.60,2.40,-1.86,{},()=>{F.tubo('#e6d8b8',[0,.02,0],[0,-.05,0],.004);F.torno('#8a3a2c',[[0,-.40],[.022,-.385],[.031,-.33],[.032,-.12],[.024,-.07],[0,-.055]],0,0,0,{n:12,liso:.35});for(let k=0;k<4;k++)F.cil('#efe2c4',0,-.12-.07*k,0,.0330,.004,{n:12})})
 // ── Paredes: el reloj parado a la hora de comer y el calendario con los días tachados ──
 F.en(-.02,2.36,-2.99,{},()=>{F.papel('reloj',0,0,.022,.26,.26,{});F.poner(new T.TorusGeometry(.128,.014,8,28),'#c3372a',0,0,.014,1,1,1,{liso:.6})})
 F.en(-1.082,1.80,-.62,{r:H},()=>{F.papel('calendario',0,0,.004,.29,.40,{liso:.2});F.tubo('#8a8f8d',[0,.21,.004],[0,.20,.004],.006)});F.en(-1.082,1.44,-.86,{r:H,rz:.06},()=>F.papel('postal',0,0,.003,.18,.124,{liso:.4}));F.en(-1.082,1.42,-.50,{r:H,rz:-.05},()=>F.papel('aviso',0,0,.003,.16,.20,{}))
 // La pala de repuesto y la escoba, detrás.
 F.en(-1.045,1.02,-2.02,{rx:-.05,rz:-.03},()=>{F.tubo('#b98148',[0,0,0],[0,1.28,0],.013);F.cil('#c3c8c7',0,1.44,0,.17,.008,{rx:H,n:22,liso:.6})})
 // ── Encima del mostrador, al alcance de la mano ──
 F.en(.57,MESA,.16,{},()=>{F.torno('#8a1f16',[[0,0],[.052,0],[.054,.010],[.046,.016]],0,0,0,{n:20,liso:.6});F.bola('#e6c25a',0,.018,0,.043,.032,.043,{n:18,m:10,liso:.92});F.cil('#fff3d0',0,.054,0,.007,.016,{n:8,liso:.8})})
 F.en(.76,MESA,.14,{r:.12},()=>{F.caja('#c9cecc',0,.055,0,.13,.11,.10,{b:.012,liso:.75});F.caja('#fffdf4',0,.055,.0515,.095,.050,.004,{b:.001});F.poner(new T.PlaneGeometry(1,1,4,3),'#fffdf4',.004,.045,.078,.09,.06,1,{rx:-.5,sombra:.1})})
 F.en(1.0,MESA,.13,{r:-.15},()=>{F.torno('#dff0ec',[[0,0],[.045,0],[.049,.012],[.049,.115],[.045,.125]],0,0,0,{n:16,liso:.92});F.papel('propina',0,.062,.0505,.088,.034,{});for(let i=0;i<14;i++)F.cil(i%3?'#d9a441':'#cfd2cf',.022*cos(i*2.4)*(i%4)/3,.010+.0046*i,.022*sin(i*2.4)*(i%4)/3,.0115,.0022,{n:10,rx:.3*sin(i*5),rz:.3*cos(i*3),liso:.7})})
 // Un tiesto de albahaca, que es la que echa.
 const hojita=new T.SphereGeometry(1,6,4);F.en(.355,MESA,.175,{},()=>{F.torno(barro,[[0,0],[.040,0],[.054,.074],[.060,.076],[.060,.092],[.052,.092],[.050,.082]],0,0,0,{n:16});F.cil('#3b2a20',0,.080,0,.050,.004,{n:14});for(let i=0;i<64;i++){const a=i*2.4,r=.006+.0088*sqrt(i),y=.112+.085*(1-(r/.078)**2)+.014*sin(i*3);F.en(r*cos(a),y,r*sin(a),{r:-a,rz:.25+.55*sin(i*1.7)},()=>F.poner(hojita,['#4f9a3a','#6bb04a','#3f8431','#7fbe58'][i%4],.010,0,0,.0155,.0040,.0100,{sombra:.35,varia:.2}))}for(let i=0;i<5;i++)F.tubo('#5f8a3c',[0,.08,0],[.03*cos(i*1.3),.15,.03*sin(i*1.3)],.0022)})
 // Orégano y guindilla molida, con sus tapas de agujeros.
 for(const [x,c,t] of [[-.42,'#6d7d3a','#d6dad8'],[-.365,'#b5351c','#d6dad8']]){F.torno('#e4eee6',[[0,0],[.019,0],[.021,.01],[.021,.062],[.018,.070]],x,MESA,.205,{n:10,liso:.9});F.cil(c,x,MESA+.026,.205,.0195,.044,{n:10});F.cil(t,x,MESA+.077,.205,.020,.016,{n:10,liso:.8})}
 // La repisa de los recuerdos: aquí se quedan los panes que hace la gente.
 for(const [x,y,z] of REPISA){G.caja('#ffffff',x,y-.012,z,.72,.020,.135,{foto:'madera',corte:[.1,.5,.8,.12],b:.004});F.caja('#7b4a28',x,y+.012,z+.062,.72,.010,.008,{b:.002})}for(const s of [-1,1])F.tubo('#c9a86a',[1.34+s*.33,1.72,-.10],[1.34+s*.33,2.40,-.10],.004)
 // ── El cajón para los que no llegan ──
 G.en(PIE[0],.076,.470,{r:.03},()=>{for(const y of [.030,.105,.180])for(const s of [-1,1]){G.caja('#ffffff',0,y+.02,s*.158,.46,.058,.018,{foto:'madera',corte:[.1*(y*20%3),.2,.3,.6],gira:true,b:.004,varia:.1});G.caja('#ffffff',s*.221,y+.02,0,.018,.058,.30,{foto:'madera',corte:[.3,.2,.3,.6],gira:true,b:.004,varia:.1})}for(let i=0;i<4;i++)G.caja('#ffffff',0,.244,-.129+i*.086,.47,.020,.078,{foto:'madera',corte:[.2*i,.1,.2,.8],gira:true,b:.005,varia:.12});for(const a of [-1,1])for(const b of [-1,1])G.caja('#8a5a34',a*.20,.115,b*.138,.03,.23,.03,{b:.004});F.papel('canto',0,.128,.1685,.30,.05,{color_:'#e8d2a6'})})
 // Alfombra roja de feria, pisada de todo el verano; servilletas que se escapan y harina que se ha caído.
 G.caja('#ffffff',.90,.0785,1.42,3.96,.007,1.52,{foto:'alfombra',b:.002,varia:0,sombra:0,liso:.05});F.poner(new T.PlaneGeometry(1,1,3,3),'#fffaf0',1.72,.089,.72,.12,.12,1,{rx:-H+.05,rz:.6});F.poner(new T.PlaneGeometry(1,1,3,3),'#f3ead8',-.72,.089,1.66,.11,.11,1,{rx:-H,rz:1.9})
 // ── Los marcos de la ventana y el cristal de luz de encima ──
 for(const x of [-1.045,1.735])G.caja('#dfe2de',x,1.73,.02,.045,1.32,.05,{liso:.6,b:.006,varia:0});G.caja('#dfe2de',.345,2.372,.02,2.78,.04,.05,{liso:.6,b:.006,varia:0})
 G.papel('luz',-.385,2.763,.122,1.36,.585,{liso:1.42});for(const x of [-1.075,.305])G.caja(hierro,x,2.764,.128,.035,.60,.05,{b:.006});for(const x of [-.615,-.155])G.caja('#c8cbc4',x,2.764,.128,.016,.585,.02,{liso:.5})
 // La carta, con su foco encima.
 G.papel('carta',2.392,1.728,.004,1.10,1.30,{liso:.3});G.caja('#7b4a28',2.392,1.728,-.018,1.16,1.36,.034,{b:.008});for(const x of [-.17,.21])F.tubo('#8a8f8d',[x,2.36,.052],[x,2.325,.052],.004)
 // La pared del fondo, clara: contra ella se recorta él, y es lo que se ve amarillo desde el paseo.
 for(let i=0;i<7;i++)for(let j=0;j<4;j++)G.papel('azulejo',-1.10+.595*(i+.5),1.17+.335*(j+.5),-3.012,.595,.335,{liso:.72,sombra:0});G.caja('#2f6f8f',.98,2.525,-3.008,4.16,.030,.016,{b:.004,liso:.6});G.caja('#c98a35',.98,1.165,-3.006,4.16,.026,.020,{b:.004,liso:.6})
 // La barra de los cacharros en la pared de la izquierda, con el trapo.
 F.tubo('#c9cecc',[-1.03,2.02,-2.0],[-1.03,2.02,-1.02],.009,{liso:.8});for(const z of [-1.95,-1.06])F.tubo('#8a8f8d',[-1.09,2.02,z],[-1.03,2.02,z],.008);
 const cuelga=(z,l,fn)=>F.en(-1.03,2.012,z,{rx:.04*sin(z*31)},()=>{F.tubo('#d6dad8',[0,0,0],[0,-l,0],.0055,{liso:.8});fn(-l)})
 cuelga(-1.14,.30,y=>F.torno('#cfd4d3',[[0,0],[.030,.004],[.048,.022],[.050,.044]],.040,y-.010,0,{n:14,liso:.8,rz:.0}));cuelga(-1.28,.28,y=>{F.cil('#cfd4d3',.010,y-.045,0,.050,.006,{rz:H,n:16,liso:.8});for(let k=0;k<6;k++)F.cil('#3a3f40',.0135,y-.045+.022*sin(k),.022*cos(k),.0045,.003,{rz:H,n:6})});cuelga(-1.70,.26,y=>{F.caja('#cfd4d3',0,y-.07,0,.004,.15,.075,{b:.001,liso:.8})});cuelga(-1.86,.10,y=>{F.torno('#33393b',[[0,0],[.10,.004],[.116,.030],[.118,.030],[.104,0]],.010,y-.10,0,{n:20,rz:-H,liso:.5})})
 F.en(-1.018,2.015,-1.49,{r:H},()=>{const g=new T.PlaneGeometry(1,1,6,8),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.018*sin(p.getX(i)*13)*(.6-p.getY(i))+.012);g.computeVertexNormals();F.poner(g,'#ffffff',0,-.17,0,.22,.34,1,{foto:'trapo',sombra:.12});g.dispose()})
 const mat=materialTaller(),gordo=G.malla('Puesto de pizzas · obra',mat),fino=F.malla('Puesto de pizzas · detalles',mat);gordo.receiveShadow=fino.receiveShadow=true;gordo.castShadow=false
 // Las bolas de masa bajo el trapo (con el material de la masa, para que sean la misma).
 // ── Cristales: casi nada de color y un par de brillos cruzados ──
 const V=[],VC=[],VI=[],hoja=(a,b,c,d,al)=>{const j=V.length/3;V.push(...a,...b,...c,...d);for(let i=0;i<4;i++)VC.push(...al[i]);VI.push(j,j+1,j+2,j,j+2,j+3)},vi=[.80,.92,.90,.10],br=[1,1,1,.26],na=[1,1,1,0],y0=MESA+.085,y1=1.335,z0=-.238,z1=-.284,mez=(a,b,f)=>a+(b-a)*f
 hoja([v0,y0,z0],[v1,y0,z0],[v1,y1,z1],[v0,y1,z1],[vi,vi,vi,vi]);for(const [a,w] of [[.12,.16],[.33,.05],[.74,.11]]){const x=mez(v0,v1,a);hoja([x,y0,z0+.002],[x+w*vw,y0,z0+.002],[x+w*vw+.10,y1,z1+.002],[x+.10,y1,z1+.002],[na,na,br,br])}
 hoja([v0,y1+.012,z1],[v1,y1+.012,z1],[v1,1.50,-.755],[v0,1.50,-.755],[vi,vi,[.8,.92,.9,.16],[.8,.92,.9,.16]]);for(const [a,w] of [[.20,.10],[.60,.16]]){const x=mez(v0,v1,a);hoja([x,y1+.014,z1],[x+w*vw,y1+.014,z1],[x+w*vw-.12,1.502,-.755],[x-.12,1.502,-.755],[br,br,na,na])}
 for(const x of [v0,v1])hoja([x,y0,z0],[x,y1,z1],[x,1.50,-.755],[x,y0,-.755],[vi,vi,vi,vi])
 const vg=new T.BufferGeometry();vg.setAttribute('position',new T.Float32BufferAttribute(V,3));vg.setAttribute('color',new T.Float32BufferAttribute(VC,4));vg.setIndex(VI);const vidrio=new T.Mesh(vg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));vidrio.name='Puesto de pizzas · cristal';vidrio.renderOrder=6
 grupo.add(gordo,fino,vidrio)
 return {grupo,gordo,fino,vidrio,mat}}
