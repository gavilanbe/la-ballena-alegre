// Lo que rodeaba el camping, calcado del vuelo del 3 de julio de 2005 (ICGC,
// 7 píxeles por metro): la autovía con su mediana, la gasolinera, los karts, la
// tierra batida, el camino de poniente y la balsa de la playa. Todo queda fuera
// del recinto. Las alturas de los edificios son estimadas.
const {PI,sin,cos,hypot,atan2,max,min,round,floor}=Math
// Eje de la mediana.
export const autovia=[[-70,174],[-6,157.8],[28.7,147],[76.4,132.8],[123.7,116.7],[165.3,101.1],[213.9,81.1],[256,61.7],[296.7,40.6],[337.8,15.6],[380,-11],[424,-39],[495,-85],[560,-124]]
export const caminoNorte=[[13,168],[24,163],[44,155.6],[88,154.4],[138,152],[167,151.3],[213,149.5]]
export const caminoOeste=[[13,168],[13.4,190],[13.2,216],[13,259],[10.5,296],[-4.6,313],[-30,329]]
const gasolinera=[[213,134],[219,120],[228,108],[250,95],[285,72],[307,57],[318,55],[323,70],[336,88],[346,104],[344,118],[331,128],[300,135],[262,133],[240,129],[232,136],[219,140]]
// Lo que se toca: [x,z,ancho,fondo,giro,alto,redondo]
export const choques=[]
export function rodear({area,frame,slab,box,obj,poly,line,post,arbol,coche,cars}){
 const r=(()=>{let s=4711;return (a=0,b=1)=>a+(b-a)*((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})()
 const firme='#8b8986',arena='#cfc0a2',blanco='#f1efe6',seco='#a39a63'
 const curva=(p,cerrada)=>{const o=[],n=p.length,q=i=>cerrada?p[(i+n)%n]:p[max(0,min(n-1,i))];for(let i=0;i<(cerrada?n:n-1);i++)for(let k=0;k<6;k++){const t=k/6,[a,b,c,d]=[q(i-1),q(i),q(i+1),q(i+2)],f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}if(cerrada)o.push(o[0]);else o.push(p[n-1]);return o}
 // Por encima de .086 el suelo conserva su color; entre .073 y .086 es asfalto.
 const A=.079,S=.089
 area('Autovía · 2005')
 line(autovia,31,'#b3a97c',A-.012);line(autovia,24.6,firme,A)
 for(let i=1;i<autovia.length;i++){
  const [x,z]=autovia[i-1],[u,v]=autovia[i],L=hypot(u-x,v-z)
  choques.push([(x+u)/2,(z+v)/2,L,2.5,atan2(v-z,u-x),.6])
  frame(x,z,atan2(v-z,u-x),()=>{
   box(L/2,.17,0,L+.5,.34,2.5,'#cdc3a8');for(const s of [-1,1])box(L/2,.38,s*.98,L+.4,.42,.18,'#d9d4c6')
   for(const s of [-1,1]){slab(L/2,s*1.75,L+.4,.2,blanco,S+.004);slab(L/2,s*9,L+.4,.18,blanco,S+.004);for(let k=4;k<L;k+=11)slab(k,s*5.35,4.2,.17,blanco,S+.004)}
   for(let k=14;k<L;k+=43){post(k,0,0,9.4,.17,'#9aa19f');for(const s of [-1,1])box(k,9.35,s*1.3,.12,.1,2.6,'#9aa19f')}
   for(const s of [-1,1])for(let k=2;k<L;k+=4){post(k,s*12.6,0,.62,.09,'#8d9492');box(k,.6,s*12.5,4.05,.27,.06,'#c4c9c6')}
  })
 }
 // Pórtico de señales y pasarela, a la altura del desvío
 frame(333,18.5,1.03,()=>{for(const s of [-1,1])post(s*14.4,0,0,7.3,.42,'#a4aaa8');box(0,7.2,0,29.6,.5,.62,'#b7bcb9');box(0,6.4,0,29.6,.12,.3,'#a4aaa8');for(const [x,w] of [[-8.8,6.4],[-2,5],[6.6,7.4]]){box(x,8.3,.42,w,2.5,.12,'#1f5fae');box(x,8.3,.36,w+.25,2.72,.1,blanco)}})
 area('Gasolinera y vía de servicio')
 poly(gasolinera,firme,A);line([[321,40],[316,52],[288,69],[262,85],[232,102],[222,116],[214,133]],6.6,firme,A-.001)
 line([[196,109],[205,113],[213,123],[218,137]],5.4,firme,A-.002);line([[219,133],[223,143],[226,156]],15,firme,A-.003)
 for(const p of [[[320,83],[325,80],[327,86],[324,91],[320,89]],[[318,106],[333,103],[339,111],[337,118],[322,121],[308,118]],[[284,131],[298,124],[326,125],[328,128],[300,135]]])poly(p,seco,S+.001)
 choques.push([300.5,95.8,11.4,12.6,-.55,4.2])
 frame(300.5,95.8,-.55,()=>{box(0,2.1,0,11.4,4.2,12.6,'#54504d');box(0,4.25,0,11.8,.3,13,'#7c7a73');box(0,1.7,6.36,9.6,2.4,.1,'#8fb2ba');for(let i=-2;i<=2;i++)box(i*2.1,1.7,6.43,.1,2.5,.06,blanco)})
 // Naves, aparcamientos y huertas al otro lado
 area('Al otro lado de la autovía')
 poly([[64,63.5],[113,71],[112,90],[63,87]],'#a9a59d',S);poly([[50,88],[63,87],[112,91],[111,99],[56,117],[50,108]],'#4d4a49',S)
 for(let i=0;i<13;i++){slab(68+i*3.1,71+i*.42,.14,3.4,'#e6bf3a',S+.004,.55);slab(67+i*3.1,83+i*.4,.14,3.8,'#e6bf3a',S+.004,-.5);slab(68+i*2.7,92+i*.3,.14,3.6,'#e6bf3a',S+.004,.5);slab(60+i*3.9,113.6-i*1.25,.14,3.6,'#e6bf3a',S+.004,.1)}
 const nave=(x,z,w,d,a,h,muro,techo)=>choques.push([x,z,w,d,a,h])&&frame(x,z,a,()=>{box(0,h/2,0,w,h,d,muro);box(0,h+.12,0,w+.6,.26,d+.6,techo);const n=floor(w/3);for(let i=0;i<n;i++)box((i+.5-n/2)*w/n,h*.52,d/2+.04,w/n*.55,h*.3,.08,'#6f8c94')})
 nave(33,68,32,12.4,.03,4.6,'#d9d5c8','#a9b0b4');nave(56.5,69,7.5,15,.06,5.8,'#b9673f','#8c5a40');nave(56.4,81,12,12,.04,3.8,'#cfc6b2','#9a9084')
 nave(73,33,17,15,0,5,'#e2dcc6','#dccf9f');nave(90.5,32,10.6,24,0,5.4,'#c98a5c','#b3603c')
 poly([[101,29],[137,37],[146,56],[134,66],[101,53]],arena,S-.001)
 poly([[145,27],[180,17],[214,12],[221,37],[235,48],[262,39],[300,20],[318,3],[322,9],[290,34],[256,52],[232,57],[200,64],[176,80],[150,75],[142,55]],arena,S)
 for(let i=0;i<7;i++)slab(41+i*3.2,38+i*2.6,1.1,29,'#6f5a40',S-.003,-.12)
 area('Karts')
 poly([[156,-79],[230,-79],[232,-30],[214,-15],[176,-16],[166,-40]],'#73894a',S-.006)
 const pista=(p,w,cerrada,tonos)=>{const c=curva(p,cerrada);line(c,w,'#8d8b89',S)
  for(const s of [-1,1]){let resto=0,n=0;for(let i=1;i<c.length;i++){const [x,z]=c[i-1],[u,v]=c[i],L=hypot(u-x,v-z),nx=-(v-z)/L,nz=(u-x)/L;slab((x+u)/2+nx*s*(w/2-.35),(z+v)/2+nz*s*(w/2-.35),L+.06,.2,blanco,S+.004,atan2(v-z,u-x));for(let k=resto;k<L;k+=1.5){const t=k/L;obj('round',x+(u-x)*t+nx*s*(w/2+.45),.22,z+(v-z)*t+nz*s*(w/2+.45),.86,.42,.86,tonos[floor(n++/4)%tonos.length]);resto=k+1.5-L}}}}
 pista([[213,-79],[222,-66],[226.5,-52],[225,-38],[217,-27.5],[203,-22],[188,-21.5],[178,-27],[173.5,-40],[172.5,-53],[177.5,-62],[186,-64.5],[193.5,-60],[196,-49],[197.5,-38],[205.5,-33.5],[214.5,-39],[215.5,-51],[206.5,-62],[197,-70],[180,-71.5],[163,-73.5],[152,-82]],6.6,false,['#f4f1e8','#2d5fb4','#f4f1e8','#d84a2c'])
 poly([[222,20],[240,4],[258,-3],[270,-15],[284,-18],[296,-6],[295,8],[270,25],[238,42],[224,36]],'#989590',S-.006)
 poly([[229,16],[252,17],[254,22],[238,32],[230,30]],'#73894a',S-.002);poly([[262,-1],[272,-8],[278,-1],[272,6],[263,7]],'#73894a',S-.002)
 pista([[225.5,17.7],[237.8,7.7],[252,4.3],[261,-3.4],[268.9,-11.2],[282,-14.5],[291,-6.8],[292,3.2],[285.5,12],[271,20],[255.5,30],[237.8,37.7],[227.8,33.2],[224,24.3]],7.4,true,['#f4f1e8','#e6bf3a','#3f7f58'])
 frame(269,19,1.15,()=>{for(const s of [-1,1])post(s*5.2,0,0,4,.3,'#c9402c');box(0,4.1,0,11,.7,.5,'#c9402c');box(0,4.1,.3,7.6,.5,.06,blanco)})
 for(const [x,z] of [[204.5,-44.5],[195.5,-30],[236.5,23],[270.5,1]]){post(x,z,0,9.5,.16,'#a4aaa8');box(x,9.5,z,1.6,.3,.5,'#e8e6dc')}
 // Restaurante, camas elásticas, tiovivo, sillas y piscina
 poly([[232,-57],[238,-62],[256,-52],[251,-42]],'#b6c0cc',S);nave(237,-66,17,9,.42,3.9,'#3f5fb0','#c97b58');nave(248,-60,12,6,.42,3.4,'#e6d8bd','#c97b58')
 for(let i=0;i<12;i++){const x=240+(i%4)*3.2+floor(i/4)*1.6,z=-56+(i%4)*1.7+floor(i/4)*3;post(x,z,.09,.72,.1,'#22292c');obj('round',x,.8,z,1.05,.05,1.05,'#22292c')}
 frame(268,-51,.42,()=>{box(0,.25,0,12.6,.5,17,'#5f8f7a');for(let i=0;i<4;i++){box(-4.2+i*2.8,.8,0,2,.08,14.4,'#1d2023');box(-2.8+i*2.8,.84,0,.6,.14,14.8,'#e6c13f')}for(const z of [-3.6,0,3.6])box(0,.86,z,11.2,.14,.5,'#2d4fa0')})
 obj('cap',256.5,4.1,-25,8.4,1.7,8.4,'#f1ead2');for(let i=0;i<8;i++)box(256.5+cos(i*PI/4)*2.5,4.0,-25+sin(i*PI/4)*2.5,3.6,.12,1.1,'#33509f',i*PI/4,0,-.38);for(let i=0;i<8;i++)post(256.5+cos(i*PI/4)*3.4,-25+sin(i*PI/4)*3.4,.1,3.3,.1,blanco)
 for(const [x,z,c] of [[258,-37,'#2d4fa0'],[264,-37,'#d84a5c'],[261,-31,'#e6bf3a'],[266,-32,'#2f7f80']]){box(x,1,z,2.6,2,2.6,c,.5);post(x,z,2,1.3,.12,blanco)}
 poly([[242,-31],[249,-37],[253,-33],[247,-24]],'#5f7a38',S)
 poly([[188,-18],[207,-18],[208,-7],[187,-7]],'#d9cba8',S-.001);poly(Array.from({length:22},(_,i)=>{const a=i/22*2*PI,c=cos(a),s=sin(a);return [197.5+8.4*Math.sign(c)*Math.abs(c)**.6,-12.6+4.7*Math.sign(s)*Math.abs(s)**.6]}),'#3a97cf',S+.002)
 // Tierra batida
 const giro=.36
 frame(316,-51,giro,()=>{slab(0,0,72,44,'#b0603a',S-.001);for(let i=0;i<2;i++)for(let j=0;j<4;j++){const x=-26.5+j*17.6,z=-10.6+i*21.2;for(const [w,d,u,v] of [[10.97,.09,0,-9.6],[10.97,.09,0,9.6],[8.23,.07,0,-5.2],[8.23,.07,0,5.2],[.09,19.2,-5.48,0],[.09,19.2,5.48,0],[.07,19.2,-4.1,0],[.07,19.2,4.1,0],[.07,10.4,0,0]])slab(x+u,z+v,w,d,blanco,S+.004);box(x,.55,z,12.2,.85,.06,'#33403a');for(const s of [-1,1])post(x+s*6.1,z,0,1.1,.12,'#2f5a48')}
  for(const s of [-1,1]){for(let k=-36;k<=36;k+=6)post(k,s*22,0,3.6,.09,'#2f6a52');box(0,1.8,s*22,72,3.5,.04,'#3f7258')}
  box(-37.4,1.7,2,3.4,3.4,38,'#6c6a66');box(4,1.5,24.6,58,3,3.6,'#77736d')})
 // Camino de tierra del norte y de poniente, y el estanque de la playa
 area('Caminos de fuera')
 poly([[140,122],[176,108],[196,104],[212,124],[206,141],[182,146],[142,148]],'#8fa455',S-.004)
 line(caminoNorte,6.8,arena,S);line([[138,152],[167,151.3],[213,149.5]],9.6,arena,S-.001);line(caminoOeste,6.2,arena,S);line([[2,166],[13,168]],11,arena,S-.001)
 line([[390,-6],[362,30],[342,46],[322,57]],4.6,arena,S);line([[352,38],[366,48],[366,72],[356,86]],3.6,arena,S-.001)
 poly([[-60,384],[-1,385],[14,402],[21,420],[10,436],[-60,442]],'#cbbd9c',S)
 // La balsa: un brazo de agua quieta, con la arena mojada alrededor.
 const eje=curva([[-60,493.5],[-36,493],[-19,492.8],[0,489.6],[16,489.8],[31,494.5],[43,501.5],[52,507.5],[60,513]],false),ancho=t=>(t<.12?10.5:10.5-1.6*sin(t*9))*Math.sqrt(max(0,1-t**7))
 const orilla=k=>{const u=[],v=[];eje.forEach(([x,z],i)=>{const [a,b]=eje[max(0,i-1)],[c,d]=eje[min(eje.length-1,i+1)],L=hypot(c-a,d-b),t=i/(eje.length-1),w=ancho(t)/2+k*(1+.22*sin(i*1.7));u.push([x-(d-b)/L*w,z+(c-a)/L*w]);v.unshift([x+(d-b)/L*w,z-(c-a)/L*w])});return [...u,...v]}
 poly(orilla(2.1),'#dcbc88',S-.003);poly(orilla(.8),'#b99a6b',S-.001);poly(orilla(0),'#54786c',S+.001);poly(orilla(-1.5),'#3f6259',S+.003)
 // El vecino de poniente: cubierta verde y toldo de rayas
 nave(-12.5,253,14.6,26,0,3.6,'#dcd6c6','#8fb096');frame(1.4,258.5,0,()=>{for(let i=0;i<14;i++)box(0,3.1+.02*(i%2),-9+i*1.38,11.4,.08,1.38,i%2?'#3f5d74':'#eceadf');for(const x of [-5.4,5.4])for(const z of [-9,0,9])post(x,z,0,3.1,.12,blanco)})
 // Pinos al borde de la autovía
 area('Pinos de fuera')
 const pino=(x,z,R,h)=>arbol('pino'+(R>5?0:floor(r()*3)+1),x,z,r(0,6.2),h,R*2,'#6b5142',['#4f7a3c','#4c7a45','#527c3f'][floor(r()*3)])
 for(const [x,z,R] of [[14,103,5.4],[22,112,5.6],[31,103,5.2],[40,113,5.6],[49,121,5.4],[16,125,5.2],[27,124,5.4],[38,124,5],[13,115,4.6],[44,99,4.8],[24,136,4.6],[55,118,4.6],
  [117,74,5.4],[126,72,5.6],[135,76,5.4],[117,86,5],[128,86,5],[140,83,4.2],[69,33,5],[63,48,4.6],[78,50,5],[88,52,4.6],[107,57,4.6],[117,60,4.6],[104,23,4.8],[116,24,5],[129,24,4.8],
  [22,158,5],[31,155,5],[42,149,5.6],[53,146,5.6],[62,147,5.4],[115,133,5.6],[129,142,5.8],[126,134,4.6],[177,113,5.4],[333,66,6.6],[337,76,5.6],[326,72,5],[218,24,6.2],[331,42,3.4],[230,-68,4.6],[250,-74,5],[265,-70,5.4],[244,-12,4.8],[241,-19,4.4]])pino(x,z,R,r(8.6,11.6))
 // Coches: la fila del camino, la entrada y los aparcamientos
 const tonos=['#e9e8e2','#c94a34','#2f4d86','#23282c','#aab2b6','#f0efe9','#8c2f2a','#4b5a66'],huella=(x,z)=>cars.every(c=>hypot(c[0]-x,c[1]-z)>3.1)
 const C=(x,z,a)=>{if(huella(x,z)){coche(cars,x,z,a,tonos[floor(r()*8)],false,floor(r()*5));cars.at(-1).base=S;cars.at(-1).ruedas=0}}
 for(const [x,z] of [[159.2,148.4],[164.2,148.3],[169.2,148],[175,147.8],[180.8,147.6],[186.4,147.4]])C(x,z,-.03);for(const [x,z] of [[151.5,154.1],[157,154],[162.2,153.8],[173.2,153.6]])C(x,z,-.03)
 for(const [x,z] of [[224.7,140.2],[226.3,144.4],[227.8,149],[229.3,153.3],[230.2,139.8],[231.8,144.7],[233,149]])C(x,z,1.22);for(const [x,z] of [[209.4,126.7],[211.7,131.7],[214,136]])C(x,z,1.05)
 for(const [x,z,a] of [[144,29,.6],[145.5,38.8,0],[147,43,0],[145.5,52,.1],[163.5,55,1.6],[183.4,34,1.6],[191.5,33.4,1.6],[181,42.2,-.3],[189,50,1.5],[196,48,1.6],[198.7,47,1.6],[202.8,57,.9],[196.8,60,1],[113,32.8,1.6],[122,34.6,1.5],[125,34.2,1.6],[130,35.8,1.6],[105,50,0],[299,4.6,0],[301.5,8.6,0],[302,11.6,0],[298.6,14,.1]])C(x,z,a)
 for(let j=0;j<4;j++)for(let i=0;i<8;i++)if((i*3+j*5)%7)C(-46+i*5.6+j*1.5,390+j*11,1.15)
 // Junto al campo grande: tres pistas de piedrecilla, la explanada y el toldo.
 area('Pistas y explanada del norte')
 line([[500,-15],[503,3],[507,24],[511,45],[516.5,72],[520.5,89],[523,101]],3.6,'#96938d',S)
 for(const [x,z,w,d] of [[523.6,27.6,12.4,15.4],[526.8,45.2,12.6,15.6],[530.2,60.2,12.6,14]]){frame(x,z,-.16,()=>{slab(0,0,w,d,'#aaa49b',S);for(const s of [-1,1]){box(0,.1,s*d/2,w,.2,.16,'#c9c2b0');box(s*w/2,.1,0,.16,.2,d,'#c9c2b0')}for(let i=0;i<14;i++)slab(r(-w/2+1,w/2-1),r(-d/2+1,d/2-1),r(.5,2.4),r(.1,.4),'#9d978e',S+.002,r(0,3));for(const [u,v] of [[-1,.6],[.2,-3],[1.4,3.2]])obj('round',u,.14,v,.09,.09,.09,'#e9e6dc')})}
 poly([[528,71],[539,68.5],[541.5,80],[540,97],[531,99],[526,95],[531,86]],'#c3b9a6',S)
 frame(554,81.6,-.16,()=>{box(0,2.75,0,17.6,.16,5.6,'#eee6bd');box(0,2.5,2.76,17.6,.4,.06,'#e0d6a8');for(const x of [-8.4,0,8.4])for(const z of [-2.5,2.5]){post(x,z,0,2.7,.11,'#8d9492');choques.push([554+x*cos(.16)+z*sin(.16),81.6-x*sin(.16)+z*cos(.16),.14,.14,0,2.7,true])}for(let i=-2;i<3;i++)box(i*3,.74,0,1.9,.07,.8,'#e8e4d6')})
 // Los dos sombrajos verdes entre las calles de Levante
 area('Sombrajos verdes')
 for(const [z,k] of [[318.4,0],[322.7,1]])frame(460.7,z,.045,()=>{
  for(let i=0;i<22;i++)for(const s of [-1,1])box((i-10.5)*1.56,3.34+.012*(i%2),s*1.05,1.56,.05,2.16,i%2?'#8fbd96':'#9cc8a2',0,s*.2)
  box(0,3.57,0,34.4,.08,.2,'#7ba884');for(const s of [-1,1])box(0,3.02,s*2.06,34.4,.12,.07,'#6d7f74')
  for(let i=0;i<8;i++)for(const s of [-1,1]){const u=-17+i*4.857,v=s*2.02;post(u,v,0,3.06,.08,'#7d8a83');choques.push([460.7+u*cos(.045)-v*sin(.045),z+u*sin(.045)+v*cos(.045),.12,.12,0,3,true])}
 })
 return {huella}
}
