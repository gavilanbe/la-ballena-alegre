// Lo que hay por la casa del loco: el suelo de cascote, la escalera que se mete en lo oscuro y los trastos
// que hacen pensar que ahí vive alguien. Lo quieto va con la obra; lo que se mueve, suelto (`crearSueltos`).
import * as T from 'three'
const {PI,sin,cos,min,max,abs,floor,ceil,hypot,atan2,sqrt}=Math
// Papel pintado de un solo tono: la chapa gris de la lámina, teñida.
const pinta=(c,k=1.5)=>{const q=new T.Color(c);return [q.r*k,q.g*k,q.b*k]}
let mallaVerde=null
export function trastear({E,K,D,Q,HOJA,verja,agujero,escalera,pino,velador,PLANTA,TH,ALTA,GR,dist,ondas,r,az,dentroDe}){
 const H=HOJA,n=PLANTA.length
 // ── La planta por dentro: qué cae en el suelo y qué se queda contra la pared ──
 const lados=PLANTA.map((a,i)=>{const b=PLANTA[(i+1)%n],L=dist(a,b),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,g=i===9?-.12:GR-.03;return {x:a[0]-nx*g,z:a[1]-nz*g,nx,nz}})
 const falta=(x,z)=>{let m=-9,q=null;for(const l of lados){const d=(x-l.x)*l.nx+(z-l.z)*l.nz;if(d>m){m=d;q=l}}return [m,q]}
 const mete=(x,z)=>{for(let k=0;k<4;k++){const [d,l]=falta(x,z);if(d<=0)break;x-=l.nx*d;z-=l.nz*d}return [x,z]}
 const MONTES=[[.95,.5,.95,.15],[-5,3.8,1.1,.22],[4.6,-2.9,1.2,.26],[.9,3.3,.7,.09],[-5.1,-3,.7,.15]]
 const alto=(x,z)=>{let y=.034+.022*ondas(x*2.1,z*2.3,1)+.012*ondas(x*6,z*5,3);for(const [a,b,R,h] of MONTES){const d=hypot(x-a,z-b)/R;if(d<1)y+=h*(1-d*d)**2}return y}
 D.pieza();{const p=.36
  for(let x=-5.6;x<5.7;x+=p)for(let z=-3.7;z<4.5;z+=p){const V=[[x,z+p],[x+p,z+p],[x+p,z],[x,z]].map(([a,b])=>mete(a,b));const A=abs((V[0][0]-V[2][0])*(V[1][1]-V[3][1])-(V[1][0]-V[3][0])*(V[0][1]-V[2][1]))/2;if(A<.002||falta(x+p/2,z+p/2)[0]>p*.75)continue
   const q=H.suelo,i=floor(x*1.7+90)%2,uv=([a,b])=>{let u=((a+40)%q.m+q.m)%q.m,v=((b+40)%q.mh+q.mh)%q.mh;return [u,v]},c=uv([x+p/2,z+p/2]);const w=.86+.3*ondas(x*1.1,z*1.3,5)
   D.cara(V.map(([a,b])=>[a,alto(a,b),b]),V.map(([a,b])=>{const u=max(.01,min(q.m-.01,c[0]+(a-x-p/2)))/q.m,v=max(.01,min(q.mh-.01,c[1]+(b-z-p/2)))/q.mh;return [(q.x+u*q.w)/2048,1-(q.y+v*q.h)/2048]}),[w,w*.97,w*.92],[0,1,0])}}
 // ── El techo: tablas de encofrar, viguetas y el roto por donde entra el sol ──
 D.pieza();{const p=.48,hx=[agujero.x-1.12,agujero.x+1.12],hz=[agujero.z-1.10,agujero.z+1.10],ex=[-5.35,-3.05],ez=[escalera.z0-.12,escalera.z1+.12],xs=[],zs=[]
  for(let x=-5.6;x<5.8;x+=p)xs.push(x);for(let z=-3.6;z<4.5;z+=p)zs.push(z);for(const e of [...hx,...ex])xs.push(e);for(const e of [...hz,...ez])zs.push(e);xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b)
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){const a=xs[i-1],b=xs[i],c=zs[j-1],d=zs[j];if(b-a<.02||d-c<.02)continue;const mx=(a+b)/2,mz=(c+d)/2;if(mx>hx[0]&&mx<hx[1]&&mz>hz[0]&&mz<hz[1]||mx>ex[0]&&mx<ex[1]&&mz>ez[0]&&mz<ez[1]||falta(mx,mz)[0]>.25)continue
   const V=[[a,c],[b,c],[b,d],[a,d]].map(q=>mete(...q)),t=D.trapo(H.horm,b-a,d-c);D.cara(V.map(([x,z])=>[x,TH-.012,z]),V.map(([x,z])=>t(max(0,min(b-a,x-a)),max(0,min(d-c,z-c)))),.78+.2*ondas(mx,mz,8),[0,-1,0])}
  // El borde mordido del agujero, con sus hierros cruzados y doblados.
  const m=36,B=[],R=[];for(let i=0;i<=m;i++){const t=i/m*2*PI,k=1/(1+.13*sin(t*3+.6)+.09*sin(t*7+2));B.push([agujero.x+cos(t)*agujero.a*k,agujero.z+sin(t)*agujero.b*k]);const u=cos(t),v=sin(t),e=1/max(abs(u)/1.12,abs(v)/1.10);R.push([agujero.x+u*e,agujero.z+v*e])}
  for(let i=0;i<m;i++){const [a,b,c,d]=[B[i],B[i+1],R[i+1],R[i]],t=D.trapo(H.horm,.3,.3);D.cara([[a[0],TH-.012,a[1]],[b[0],TH-.012,b[1]],[c[0],TH-.012,c[1]],[d[0],TH-.012,d[1]]],[t(0,0),t(.12,0),t(.12,.25),t(0,.25)],.9,[0,-1,0]);const e=.035*sin(i*2.7),f=.035*sin(i*2.7+2.7)
   D.cara([[b[0],TH-.012,b[1]],[a[0],TH-.012,a[1]],[a[0]+(R[i][0]-a[0])*(.10+e),ALTA,a[1]+(R[i][1]-a[1])*(.10+e)],[b[0]+(R[i+1][0]-b[0])*(.10+f),ALTA,b[1]+(R[i+1][1]-b[1])*(.10+f)]],[t(0,.2),t(.12,.2),t(.12,0),t(0,0)],1.25)}
  D.pieza();for(const [x,z0,z1,b] of [[agujero.x-.62,-.95,.95,-.03],[agujero.x-.30,-.95,.10,-.42],[agujero.x+.02,-.95,-.30,-.30]]){const c=agujero.z;D.tubo([[x,TH+.1,c+z0],[x+.02,TH+.09+b*.25,c+(z0+z1)/2],[x+.06,TH+.1+b,c+z1]],.0075,H.oxido,.9,{lados:4,tapas:false})}for(const [z,x1,b] of [[agujero.z-.55,.95,-.02],[agujero.z-.18,.12,-.28],[agujero.z+.62,-.25,-.36]])D.tubo([[agujero.x-.96,TH+.115,z],[agujero.x+(x1-.96)/2,TH+.10+b*.3,z+.02],[agujero.x+x1,TH+.11+b,z]],.0065,H.oxido,.9,{lados:4,tapas:false})
  // El tronco del pino, visto con la luz de dentro. Por encima de la losa sigue siendo el del pinar.
  D.pieza();{const L=14,q=H.corteza,G=pino,m=G.length;const P=(i,j)=>{const [x,y,z,R]=G[i],a=j/L*2*PI,k=1+.05*sin(j*2.4+i*1.3)+(i?0:.16*max(0,sin(j*1.35)));return [[x+cos(a)*R*k,y,z+sin(a)*R*k],[cos(a),.05,sin(a)]]};for(let i=1;i<m;i++)for(let j=0;j<L;j++){const A=[[i-1,j+1],[i-1,j],[i,j],[i,j+1]].map(e=>P(...e)),b=D.P.length/3;A.forEach(([p,n],k)=>{const u=((j+(k===0||k===3?1:0))%7)/7*(q.m-.02)+.01;D.punto(p,n,[(q.x+u/q.m*q.w)/2048,1-(q.y+(1-p[1]/3.2)*q.h)/2048],1.05-.12*(1-min(1,p[1]*2)))});D.ix.push(b,b+1,b+2,b,b+2,b+3)}}
  for(let x=-5.1;x<5.5;x+=.62){if(x>hx[0]-.05&&x<hx[1]+.05||x>ex[0]&&x<ex[1])continue;let a=-3.3,b=4.1;while(b>a&&falta(x,b)[0]>-.05)b-=.15;while(a<b&&falta(x,a)[0]>-.05)a+=.15;if(b-a<.6)continue;D.pieza();const N=ceil((b-a)/.7);for(let k=0;k<N;k++){const z=a+(b-a)*k/N,l=(b-a)/N,y=TH-.07,w=.055;D.plano([x-w,y,z],[2*w,0,0],[0,0,l],H.horm,.8);D.plano([x-w,y,z],[0,0,l],[0,.06,0],H.horm,.7);D.plano([x+w,y,z+l],[0,0,-l],[0,.06,0],H.horm,.7)}}}
 // Pilares de en medio y la jácena que los ata.
 for(const [x,z,g] of [[-2.9,.35,.04],[.05,.3,-.02],[3.35,-.95,.05]]){D.pieza();D.en(x,0,z,g,()=>{const w=.27,h=TH/7;for(let k=0;k<7;k++){const e=k===2?.03:0;for(const [p,A] of [[[-w/2,k*h,w/2],[w,0,0]],[[w/2,k*h,-w/2],[-w,0,0]],[[w/2,k*h,w/2],[0,0,-w]],[[-w/2,k*h,-w/2],[0,0,w]]])D.plano(p,A,[0,h,0],H.horm,1-e)}})}
 D.pieza();for(let k=0;k<13;k++){const x=-4.7+k*.66,a=x<-3.1?1:1;if(x>4||x+.66>agujero.x-.85&&x<agujero.x+.95)continue;D.plano([x,TH-.27,.18],[.66,0,0],[0,0,.27],H.horm,.8*a);D.plano([x+.66,TH-.27,.18],[-.66,0,0],[0,.26,0],H.horm,.9);D.plano([x,TH-.27,.45],[.66,0,0],[0,.26,0],H.horm,.8)}
 // ── La escalera, sin barandilla, hacia un cuarto que no se ve ──
 {const e=escalera,y0=.05,S=(x)=>max(y0-.02,(e.x0-x)/e.paso*e.alza-.17);D.pieza()
  for(let i=0;i<e.n;i++){const a=e.x0-i*e.paso,b=a-e.paso,y=y0+(i+1)*e.alza,g=e.z1-e.z0,k=.95+.12*ondas(i,1,2);if(y>TH+.95)break
   D.plano([a,y-e.alza,e.z1],[0,0,-g],[0,e.alza,0],H.horm,k*.95,{nx:3});D.plano([b,y,e.z1],[a-b,0,0],[0,0,-g],H.horm,k*1.12,{ny:3})
   const cz=(z,s)=>{const P=[[a,S(a),z],[b,S(b),z],[b,y,z],[a,y,z]],t=D.trapo(H.horm,e.paso,.6),uv=P.map(p=>t(a-p[0],max(0,min(.6,y-p[1]))));s?D.cara(P,uv,k):D.cara([P[1],P[0],P[3],P[2]],[uv[1],uv[0],uv[3],uv[2]],k*.8)};cz(e.z0,true);cz(e.z1,false)
   if(S(b)>y0)D.plano([b,S(b),e.z0],[a-b,S(a)-S(b),0],[0,0,g],H.horm,.6)}
  // El hueco de arriba no lleva a ningún sitio que se vea.
  const x0=-5.35,x1=-3.05,z0=e.z0-.12,z1=e.z1+.12,y=TH-.012,h=1.5;D.pieza();for(const [p,A] of [[[x1,y,z0],[x0-x1,0,0]],[[x0,y,z1],[x1-x0,0,0]],[[x0,y,z0],[0,0,z1-z0]],[[x1,y,z1],[0,0,z0-z1]]])D.plano(p,A.map(v=>v),[0,h,0],H.negro,[.5,.5,.5]);D.plano([x0,y+h,z0],[x1-x0,0,0],[0,0,z1-z0],H.negro,.4)}
 // ── El tabique que se quedó a la mitad ──
 D.pieza();{const S=[];let x=0;while(x<1.5){S.push([x,.045+.0+.19*floor(3+3.6*sin(1.1+x*1.5)+az()*1.6)]);x+=.27}D.muro({a:[-3.6,-.95],b:[-5.1,-.95],y0:.02,q:H.gero,u0:.4,alto:S,grosor:.12,paso:.4,filas:.4,tinte:()=>.95,dorso:()=>.9,cantoTinte:.85,testas:[true,true]})}
 // ── Cascote: ladrillos enteros y a medias, debajo del agujero y por los rincones ──
 for(let i=0;i<58;i++){const [a,b,R]=i<26?[.85,.35,1.15]:i<38?[4.4,-2.7,.9]:i<47?[-4.8,3.7,.6]:[r(-4,3.4),r(-2.6,3),.4],t=r(0,6.3),d=R*sqrt(az()),x=a+cos(t)*d,z=b+sin(t)*d;if(falta(x,z)[0]>-.15||hypot(x-1.38,z-1.1)<.5)continue;D.pieza();const m=az(),l=m<.4?.24:m<.8?.13:.07;D.caja(x,alto(x,z)+.022+(i<26?r(0,.05):0),z,l,.05,.115*r(.7,1),i%3?H.gero:H.horm,[1.15,1.02,.92],{a:r(0,3),vuelca:r(-.3,.3),ladea:r(-.25,.25),sin:'y'})}
 // ── El catre: somier de muelles, un colchón a medio enrollar y la manta puesta. ¿Quién la ha doblado? ──
 D.pieza();D.en(-4.28,0,-1.98,.05,()=>{const y=.34,L=1.86,W=.80,F=[.95,.80,.66];for(const [a,b] of [[[-L/2,y,-W/2],[L/2,y,-W/2]],[[-L/2,y,W/2],[L/2,y,W/2]],[[-L/2,y,-W/2],[-L/2,y,W/2]],[[L/2,y,-W/2],[L/2,y,W/2]]])D.tubo([a,b],.017,H.oxido,F,{lados:5})
  for(const x of [-L/2,L/2])for(const z of [-W/2,W/2])D.tubo([[x,.03,z],[x,x<0?.92:.62,z]],.018,H.oxido,F,{lados:5});for(const x of [-L/2,L/2]){const h=x<0?.90:.60;D.tubo([[x,h,-W/2],[x,h+.03,0],[x,h,W/2]],.015,H.oxido,F,{lados:5});for(let i=1;i<5;i++)D.tubo([[x,y,-W/2+i*W/5],[x,h,-W/2+i*W/5]],.007,H.oxido,F,{lados:4,tapas:false})}
  D.pieza();for(let i=1;i<10;i++){const x=-L/2+i*L/10;D.tubo([[x,y,-W/2],[x+.02,y-.05,0],[x,y,W/2]],.0042,H.oxido,1,{lados:3,tapas:false})}for(let i=1;i<6;i++){const z=-W/2+i*W/6;D.tubo([[-L/2,y,z],[-L/4,y-.03,z],[0,y-.05,z],[L/4,y-.03,z],[L/2,y,z]],.0042,H.oxido,1,{lados:3,tapas:false})}
  // Colchón de rayas, con la forma de alguien.
  D.pieza();const cx=-L/2+.03,cw=1.22;D.plano([cx,y+.09,W/2-.03],[cw,0,0],[0,0,-W+.06],H.lona,.95,{nx:7,ny:4,alabea:(p,s,t)=>[p[0],p[1]-.045*sin(PI*s)*sin(PI*t)+.012*sin(s*19)*sin(t*8),p[2]]});D.plano([cx,y-.01,W/2-.03],[cw,0,0],[0,.10,0],H.lona,.7,{nx:7});D.plano([cx+cw,y-.01,-W/2+.03],[-cw,0,0],[0,.10,0],H.lona,.7,{nx:7});D.plano([cx+cw,y-.01,W/2-.03],[0,0,-W+.06],[0,.10,0],H.lona,.6,{nx:3})
  D.pieza();D.plano([cx+.42,y+.125,W/2+.03],[.84,0,0],[0,0,-W-.05],H.manta,1.1,{nx:8,ny:5,alabea:(p,s,t)=>[p[0]+.03*sin(t*5),p[1]-.035*sin(PI*s)*sin(PI*t)+.022*sin(s*13+t*3)*sin(t*7)-(t<.05||t>.95?.03:0),p[2]]});D.plano([cx+.42,y-.12,W/2+.035],[.84,0,0],[0,.215,0],H.manta,.85,{nx:8,ny:2,alabea:(p,s,t)=>[p[0],p[1]-.05*sin(s*9)*(1-t),p[2]+.022*sin(s*14)*(1-t)]})
  D.caja(cx+.17,y+.125,0,.26,.09,.52,H.lona,1.12,{ladea:.12,sin:'y'})})
 // La caja que hace de mesilla, al pie del pilar de en medio: una vela, una taza y las gafas de alguien.
 D.en(velador.x+2.98,alto(velador.x,velador.z)-.045,velador.z+2.44,0,()=>{
  D.pieza();D.caja(-2.98,.20,-2.44,.40,.33,.30,H.tabla,1.05,{a:.22,sin:'y'});D.pieza();D.tubo([[-3.06,.365,-2.47],[-3.06,.455,-2.47]],[.026,.022],H.chapa,[1.25,1.16,.94],{lados:8});D.tubo([[-3.06,.455,-2.47],[-3.057,.468,-2.468]],.0024,H.negro,1,{lados:3});D.tubo([[-3.06,.362,-2.47],[-3.06,.370,-2.47]],[.058,.066],H.chapa,[.95,.86,.7],{lados:10})
  D.tubo([[-2.88,.365,-2.38],[-2.88,.44,-2.38]],[.031,.036],H.chapa,pinta('#a8352c',1.9),{lados:9,tapas:false});D.tubo([[-2.853,.42,-2.36],[-2.832,.412,-2.345],[-2.838,.385,-2.35],[-2.855,.382,-2.362]],.0045,H.chapa,pinta('#a8352c',1.9),{lados:4})
  for(const s of [0,1])D.tubo(Array.from({length:9},(_,i)=>{const t=i/8*2*PI;return [-2.95+s*.05+cos(t)*.021,.372,-2.53+sin(t)*.019]}),.0022,H.negro,1.5,{lados:3,tapas:false})})
 // ── Botes de pintura: tres en pie y uno que se fue de lado hace veinte años ──
 const bote=(x,z,y,h,R,c,g=0)=>{D.pieza();D.en(x,alto(x,z)+y+h/2,z,g,()=>{D.tubo([[0,-h/2,0],[0,h/2,0]],R,H.chapa,[.85,.83,.80],{lados:12,tapas:false});D.tubo([[0,-h*.32,0],[0,h*.30,0]],R*1.012,H.chapa,pinta(c,1.35),{lados:12,tapas:false});for(const e of [-h/2+.006,h/2-.006])D.tubo([[0,e-.005,0],[0,e+.005,0]],R*1.05,H.chapa,.8,{lados:12,tapas:false});D.tubo([[0,h/2-.012,0],[0,h/2-.010,0]],R*.97,H.chapa,pinta(c,1.1),{lados:12});D.tubo([[-R,h*.3,0],[-R*1.12,-h*.1,R*.3],[0,-h*.24,R*1.2],[R*1.12,-h*.1,R*.3],[R,h*.3,0]],.0032,H.oxido,1.2,{lados:3})},g?1.45:0,g?.3:0)}
 bote(.42,-.16,0,.24,.085,'#4c7f8d');bote(.62,.02,0,.24,.085,'#c8b13c');bote(.47,-.10,.245,.20,.075,'#b0432f');bote(1.02,-1.02,.0,.24,.085,'#7f9a4a',1.1)
 // ── La tumbona, puesta justo donde da el único rayo de sol ──
 D.pieza();D.en(2.30,alto(2.3,1.8)-.02,1.80,.62,()=>{const F=[1.35,1.35,1.38],w=.27,P=[[-.86,.62],[-.34,.29],[.42,.28],[.92,.27]],t=(a,b,R=.0125)=>D.tubo([a,b],R,H.chapa,F,{lados:5});for(const z of [-w,w]){for(let i=1;i<4;i++)t([P[i-1][0],P[i-1][1],z],[P[i][0],P[i][1],z]);t([-.32,.28,z],[-.42,.02,z]);t([.46,.28,z],[.58,.02,z])}for(const [x,y] of [P[0],P[3],[-.42,.02],[.58,.02]])t([x,y,-w],[x,y,w])
  for(let i=1;i<4;i++){const a=P[i-1],b=P[i];D.plano([a[0],a[1]-.004,w],[b[0]-a[0],b[1]-a[1],0],[0,0,-2*w],H.lona,1.15,{nx:4,ny:3,gira:true,alabea:(p,s,u)=>[p[0],p[1]-.05*sin(PI*u)*(.6+.4*sin(PI*s)),p[2]]});D.plano([a[0],a[1]-.006,-w],[b[0]-a[0],b[1]-a[1],0],[0,0,2*w],H.lona,.7,{nx:4,ny:3,gira:true,alabea:(p,s,u)=>[p[0],p[1]-.05*sin(PI*u)*(.6+.4*sin(PI*s)),p[2]]})}})
 D.pieza();D.caja(3.16,alto(3.16,1.2)+.13,1.12,.30,.25,.24,H.carton,1.1,{a:.5,sin:'y'})
 // ── Lo pintado por dentro ──
 const calca=(q,p,A,B,c,o)=>o.plano(p,A,B,q,c,{uv:(s,t)=>[(q.x+2+s/hypot(...A)*(q.w-4))/2048,1-(q.y+2+t/hypot(...B)*(q.h-4))/2048],nx:4,ny:3})
 {const b=(i,s,y,f=GR+.006)=>dentroDe(i,s,y,f),dir=i=>{const a=PLANTA[i],c=PLANTA[(i+1)%n],L=dist(a,c);return [(c[0]-a[0])/L,0,(c[1]-a[1])/L]},pega=(q,i,s,y,w,h,k=1)=>{const d=dir(i);Q.pieza();calca(q,b(i,s,y),d.map(e=>-e*w),[0,h,0],k,Q)}
  pega(H.hola,3,2.42,.42,1.42,1.0,1);pega(H.nadie,11,3.55,1.05,1.9,.72,1);pega(H.cara,1,1.5,.28,.62,.62,1);pega(H.suma,5,2.6,.55,.62,.8,.9);pega(H.mancha,3,1.2,1.0,.8,1.2,.8);pega(H.grieta,11,6.3,1.2,.5,1.3,1)}
 // Sombra de contacto bajo cada trasto, que en lo oscuro es lo que los asienta.
 for(const [x,z,a,b,g] of [[-4.28,-1.98,1.12,.62,.05],[velador.x,velador.z,.40,.36,.2],[2.30,1.80,1.05,.42,.62],[.5,-.08,.34,.30,0],[1.02,-1.02,.24,.20,0],[3.16,1.12,.27,.25,.5],[-2.9,.35,.36,.36,0],[.05,.3,.36,.36,0],[3.35,-.95,.36,.36,0],[-4.35,-.95,.86,.24,0]]){const q=H.sombra,c=cos(g),t=sin(g),y=alto(x,z)+.012;Q.pieza();calca(q,[x-a*c+b*t,y,z+a*t+b*c],[2*a*c,0,-2*a*t],[-2*b*t,0,-2*b*c],1,Q)}
 // ── Por fuera: lo de delante ──
 // Marco, tirador y escalón de la puerta condenada.
 {const p=(s,y,f)=>dentroDe(2,s,y,-f),g=atan2(PLANTA[3][1]-PLANTA[2][1],PLANTA[3][0]-PLANTA[2][0]),c=(s,y,f,w,h,d,q,k)=>{const [x,,z]=p(s,y,f);E.pieza();E.caja(x,y,z,w,h,d,q,k,{a:g,sin:'z'})},rojo=pinta('#5a221e',1.7);c(.155,1.10,.03,.055,2.2,.09,H.chapa,rojo);c(.515,1.10,.02,.035,2.2,.07,H.chapa,rojo);c(.335,2.20,.03,.41,.06,.09,H.chapa,rojo);c(.335,2.33,.075,.62,.055,.18,H.horm,1.05);c(.36,.07,.20,.62,.14,.42,H.horm,.95)
  const [x,,z]=p(.47,1.06,.035),[x2,,z2]=p(.47,1.06,.075);E.pieza();E.tubo([[x,1.12,z],[x2,1.12,z2],[x2,1.0,z2],[x,1.0,z]],.007,H.oxido,1.1,{lados:5})}
 // El respiradero de la losa: pie blanco, cuerpo verde y su gorro.
 E.pieza();{const x=-2.0,z=5.02;E.tubo([[x,ALTA-.01,z],[x,ALTA+.12,z]],[.085,.075],H.chapa,[1.4,1.38,1.3],{lados:10});E.tubo([[x,ALTA+.12,z],[x,ALTA+.40,z]],[.055,.145],H.chapa,pinta('#2f6a55',1.7),{lados:10,tapas:false});E.tubo([[x,ALTA+.40,z],[x,ALTA+.49,z]],[.135,.15],H.chapa,[1.15,1.15,1.1],{lados:10});E.tubo([[x,ALTA+.49,z],[x,ALTA+.515,z],[x,ALTA+.575,z]],[.235,.225,.05],H.chapa,[1.55,1.53,1.46],{lados:12})}
 // El tablero viejo que alguien dejó apoyado al lado de la furgoneta: marco blanco, morado arriba y verde abajo.
 E.pieza();E.en(-6.05,.0,4.45,-.32,()=>{const t=pinta;E.caja(0,.74,0,1.0,1.42,.035,H.chapa,t('#b7b2ac',1.4),{});E.caja(0,1.02,.02,.80,.66,.02,H.chapa,t('#6d4d88',1.6),{sin:'z'});E.caja(0,.38,.02,.80,.52,.02,H.chapa,t('#2f7a5b',1.6),{sin:'z'});for(const x of [-.47,.47])E.caja(x,.74,.012,.07,1.46,.06,H.chapa,[1.5,1.48,1.42],{sin:'z'});E.caja(0,1.44,.012,1.0,.07,.06,H.chapa,[1.5,1.48,1.42],{sin:'z'})},-.17,.03)
 // Hierbas secas y cascote en el canto de la losa; matojos y ladrillos al pie de las paredes.
 const mata=(x,y,z,R,h,k,cs)=>{E.pieza();const q=H.chapa,u=[(q.x+60)/2048,1-(q.y+50)/2048];for(let i=0;i<k;i++){const a=r(0,6.3),d=R*.4*az(),l=h*r(.5,1.1),b=r(0,6.3),t=r(.25,.8)*R,g=r(.004,.009),c=pinta(cs[floor(az()*cs.length)],1.5),X=x+cos(a)*d,Z=z+sin(a)*d,px=cos(b+1.57)*g,pz=sin(b+1.57)*g,A=[X-px,y,Z-pz],B=[X+px,y,Z+pz],C=[X+px*.7+cos(b)*t*.4,y+l*.6,Z+pz*.7+sin(b)*t*.4],D2=[X-px*.7+cos(b)*t*.4,y+l*.6,Z-pz*.7+sin(b)*t*.4],F=[X+cos(b)*t,y+l,Z+sin(b)*t],k2=c.map(e=>e*.55);E.cara([A,B,C,D2],[u,u,u,u],[k2,k2,c,c],[0,.8,.6]);E.cara([D2,C,F,F],[u,u,u,u],[c,c,c,c],[0,.8,.6]);E.cara([B,A,D2,C],[u,u,u,u],[k2,k2,c,c],[0,.8,-.6]);E.cara([C,D2,F,F],[u,u,u,u],[c,c,c,c],[0,.8,-.6])}}
 const SECO=['#b08d4a','#c09a55','#947436','#a8883f'],VERDE=['#66793a','#7a8a45','#55692f','#8b944d']
 for(const [x,z] of [[-3.2,4.72],[-5.3,4.5],[.9,4.08],[2.9,2.9],[4.6,.6],[5.9,-2.2],[-6.2,1.2],[1.4,-4.6],[-3.1,-4.7]])mata(x,ALTA-.005,z,r(.10,.2),r(.14,.34),9,SECO)
 for(const [x,z] of [[-.4,4.12],[.7,3.95],[2.5,3.05],[4.0,1.25],[4.9,-.15],[5.75,-1.7],[5.75,-3.2],[4.9,-3.62],[2.9,-3.66],[-3.9,-3.62],[-5.68,-2.6],[-5.7,.9],[-5.68,2.6]])mata(x,0,z,r(.10,.22),r(.16,.42),11,az()<.6?VERDE:SECO)
 for(let i=0;i<30;i++){const S=i%5,[x0,z0,R]=[[4.55,-3.98,.42],[4.0,-4.05,.5],[-4.4,-4.0,.55],[3.6,2.3,.5],[-5.9,-1.2,.35]][S],x=x0+r(-R,R),z=z0+r(-R*.45,R*.45);E.pieza();E.caja(x,.03+(S<2?.052*floor(r(0,3)):0),z,.24,.052,.115,H.mahon,[1.05,1,.94],{a:r(-.4,.4)+(S<2?0:r(0,3)),vuelca:S<2?0:r(-.2,.2),sin:'y'})}
 // Un bidón oxidado contra la pared de atrás.
 E.pieza();E.en(-4.85,0,-3.95,.3,()=>{E.tubo([[0,.01,0],[0,.29,0],[0,.30,0],[0,.31,0],[0,.57,0],[0,.58,0],[0,.59,0],[0,.86,0]],[.283,.283,.294,.283,.283,.294,.283,.283],H.oxido,[.95,.82,.72],{lados:16,tapas:false});E.tubo([[0,.865,0],[0,.852,0]],[.29,.29],H.oxido,.9,{lados:16,tapas:false});E.tubo([[0,.80,0],[0,.802,0]],.275,H.negro,.8,{lados:14})})
 // ── La verja: lo que no se mueve ──
 const F=[1,.97,.93],v=verja,tb=(a,b,R,l=7)=>E.tubo([a,b],R,H.oxido,F,{lados:l})
 for(const x of [...v.bisagras,v.x0+.03,v.x1-.03]){E.pieza();tb([x,0,v.z],[x,TH,v.z],.032,8)}
 for(const [a,b] of [[v.x0,v.bisagras[0]],[v.bisagras[1],v.x1]]){E.pieza();for(const y of [.10,1.02,v.alto])tb([a,y,v.z],[b,y,v.z],.019,6);const m=ceil((b-a)/.112);E.pieza();for(let i=1;i<m;i++){const x=a+(b-a)*i/m,e=r(-.012,.012),q=az()<.16?r(-.05,.05):0;E.tubo([[x,.05,v.z],[x+e*.4,.8,v.z+q*.5],[x+e,1.5,v.z+q],[x+e*.3,v.alto+.13,v.z],[x+e*.3,v.alto+.17,v.z]],[.008,.008,.008,.0085,.001],H.oxido,F,{lados:5,tapas:false})}}
 // Dos hilos de espino, flojos, entre la verja y la losa.
 for(const [y,s] of [[2.40,.05],[2.53,.08]]){E.pieza();const m=26,p=i=>[v.x0+(v.x1-v.x0)*i/m,y-s*sin(PI*(i%13)/13),v.z+.03*sin(i*1.9)];E.tubo(Array.from({length:m+1},(_,i)=>p(i)),.0032,H.oxido,1.1,{lados:4,tapas:false});for(let i=1;i<m;i+=1){const [x,yy,z]=p(i);for(const e of [.7,-.7])E.tubo([[x-.012,yy-.022*e,z-.014],[x+.012,yy+.022*e,z+.014]],[.0022,.0005],H.oxido,1.2,{lados:3,tapas:false})}}
 // ── Pintadas y churretes de fuera ──
 {const pega=(q,i,s,y,w,h,k=1,f=-.006)=>{const a=PLANTA[i],c=PLANTA[(i+1)%n],L=dist(a,c),d=[(c[0]-a[0])/L,0,(c[1]-a[1])/L];K.pieza();calca(q,dentroDe(i,s,y,f),d.map(e=>e*w),[0,h,0],k,K)}
  pega(H.rotulo,8,.36,1.40,2.62,.86,1);pega(H.cara,10,.75,.75,.72,.72,.9);pega(H.nadie,10,.42,1.62,1.35,.5,.75)
  for(const [i,s,w,h] of [[0,.1,.7,1.7],[1,.2,.9,1.5],[8,1.9,.9,1.6],[10,1.2,.9,1.9],[11,1.4,1.1,1.8],[11,5.9,1.0,1.9]])pega(H.mancha,i,s,TH-h,w,h,.85)
  for(const [i,s,y,w,h] of [[3,2.35,ALTA+.9,.20,1.5],[5,2.9,ALTA+.1,.22,1.2],[11,3.3,.4,.34,2.1]])pega(H.grieta,i,s,y,w,h,1)
  for(const [i,s,y,w,h] of [[3,.55,ALTA+.2,.9,1.30],[4,.9,ALTA+.7,.8,1.5],[5,1.2,ALTA+.2,1.5,1.7],[9,3.6,ALTA+.1,1.1,1.2]])pega(H.mancha,i,s,y,w,h,1)
  K.pieza();calca(H.garabato,[-3.78,ALTA+.34,3.385],[.92,0,.01],[0,1.02,0],1,K)}
 // Unas hierbas pálidas al pie del tronco, donde llega el sol del roto.
 for(const [x,z] of [[.92,1.42],[1.72,.78],[1.05,.72],[1.9,1.5]]){D.pieza();const y=alto(x,z),u=[(H.chapa.x+60)/2048,1-(H.chapa.y+50)/2048];for(let i=0;i<9;i++){const b=r(0,6.3),h=r(.10,.26),t=r(.03,.11),g=.005,c=pinta(i%3?'#8d9a55':'#b0a868',1.4),X=x+r(-.07,.07),Z=z+r(-.07,.07),px=cos(b+1.57)*g,pz=sin(b+1.57)*g;for(const s of [1,-1])D.cara([[X-px*s,y,Z-pz*s],[X+px*s,y,Z+pz*s],[X+cos(b)*t,y+h,Z+sin(b)*t],[X+cos(b)*t,y+h,Z+sin(b)*t]],[u,u,u,u],c,[0,.9,.3])}}
 // ── La malla verde del corral de atrás: tela que hace bolsas entre poste y poste, con sus ojales y su alambre ──
 {const n=12*10,V=[],U=[],I=[],C=[],ley=x=>{const j=x/2.35+6,f=j-floor(j);return {j,f}}
  for(let i=0;i<=n;i++){const x=-14.1+28.2*i/n,{f}=ley(x),panza=sin(PI*f);for(let k=0;k<=5;k++){const v=k/5,y=.075+1.755*v-(v>.9?.075*panza+.012*sin(i*2.7):0)+(k?0:.035*sin(i*1.9)),z=-.012-.115*panza*sin(PI*min(1,v*1.02))*(.6+.4*sin(x*.9+1))-.016*abs(sin(x*7.3+v*3))*panza;V.push(x,y,z);U.push(x*.5,v*.88);const t=.80+.20*v+.10*sin(x*2.3+v*4)-.16*(1-panza)**6;C.push(t,t,t)}}
  for(let i=0;i<n;i++)for(let k=0;k<5;k++){const a=i*6+k;I.push(a,a+6,a+7,a,a+7,a+1)}
  const cv=document.createElement('canvas');cv.width=512;cv.height=448;const g=cv.getContext('2d');g.fillStyle='#1f5a49';g.fillRect(0,0,512,448);let e=991;const az=()=>((e=Math.imul(e,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<70;i++){const x=az()*512,w=6+az()*40,q=g.createLinearGradient(x,0,x+w,0),c=az()<.5?'13,46,38':'62,132,108';q.addColorStop(0,`rgba(${c},0)`);q.addColorStop(.5,`rgba(${c},.34)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x,0,w,448)}
  g.globalAlpha=.32;g.strokeStyle='#123c31';g.lineWidth=1;for(let i=0;i<512;i+=4){g.beginPath();g.moveTo(i+.5,0);g.lineTo(i+.5,448);g.stroke()}for(let j=0;j<448;j+=4){g.beginPath();g.moveTo(0,j+.5);g.lineTo(512,j+.5);g.stroke()}g.globalAlpha=1
  g.fillStyle='#174537';g.fillRect(0,0,512,14);g.fillStyle='#c8c4ae';for(let i=16;i<512;i+=48){g.beginPath();g.arc(i,7,3.2,0,7);g.fill()}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(V,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setAttribute('color',new T.Float32BufferAttribute(C,3));q.setIndex(I);q.computeVertexNormals()
  const m=new T.Mesh(q,new T.MeshLambertMaterial({map:t,vertexColors:true,side:T.DoubleSide}));m.name='La malla verde del corral';m.position.set(111.35,0,173.87);m.rotation.y=.044;m.receiveShadow=true;m.updateMatrix();m.matrixAutoUpdate=false;mallaVerde=m}
 return {alto,falta,mallaVerde}
}
