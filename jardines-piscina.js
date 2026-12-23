import {jardinerasAgua,hojaAgua,setoAgua,palmeraAgua} from './recinto.js'
import {VERDES} from './macizos.js'
// Lo que crece dentro de la valla de la piscina, puesto donde lo enseña el vuelo de 2005: las tres islas de tierra
// de la solera, el pitósporo que se ha comido la valla por el sur y por levante, y la caseta con el tejado plantado
// que asoma detrás de la grande en la foto de la web.
const {sin,cos,atan2,hypot,PI,round,abs}=Math
const cal='#f6f1e4',sombra='#e3dccb',tierra='#8b6d49',verde='#2f6d5b',acero='#aeb8b6',madera='#a97f55'
export function jardinesPiscina({v,b,bar,obj,face,poly,post,disc,finish,palm,jardin,wall}){
 const caja=(x,z,a)=>(u,y,r,w,h,d,c,pitch=0,roll=0)=>b(x+u*cos(a)-r*sin(a),y,z+u*sin(a)+r*cos(a),w,h,d,c,a,pitch,roll)
 // ── Las islas ── Bordillo bajo de la misma piedra que la solera y tierra abombada, con hierba y palmas.
 for(const j of jardinerasAgua){
  const F=hojaAgua(j,1,40),D=hojaAgua(j,.93,40),n=F.length,[X,Z,l,w,g]=j
  for(let i=0;i<n;i++){
   const [x,z]=F[i],[u,r]=F[(i+1)%n],[p,q]=D[i],[P,Q]=D[(i+1)%n],t=i%2?'#d8c3a1':'#cfb893',h=.205
   face(t,v(x,.13,z),v(x,h,z),v(u,h,r),v(u,.13,r));face(i%2?'#e4d2b2':'#dcc8a5',v(x,h,z),v(p,h,q),v(P,h,Q),v(u,h,r));face('#b79f7c',v(p,.16,q),v(p,h,q),v(P,h,Q),v(P,.16,Q))
  }
  poly(hojaAgua(j,.94,40),'#7f9d49',.168)
  // Por anillos se reparte lo menudo: lantana y matas claras en el corro, lirios entre medias.
  for(let i=0,m=round(l*3.4);i<m;i++){
   const t=(i+.5)*2*PI/m+.2*sin(i*3+X),k=.66+.10*sin(i*2.3),u=l*k*cos(t),s=w*k*sin(t),x=X+u*cos(g)-s*sin(g),z=Z+u*sin(g)+s*cos(g)
   if(i%3===2)jardin.yuca(x,.16,z,.34+.05*sin(i*3),{lirio:true,h:.52+.10*sin(i*5)})
   else jardin.mata(x,z,.62+.14*sin(i*1.7),.30+.08*cos(i*2.1),VERDES.claro[i%3],{y:.14,a:i*2.1,...(i%3===0?{flores:21,petalos:['#f0812a','#ffae35','#ffd65a'],flor:.80}:{})})
  }
  wall(X+l*.42*cos(g),Z+l*.42*sin(g),l*.95,w*1.5,g,.34);wall(X-l*.42*cos(g),Z-l*.42*sin(g),l*.95,w*1.5,g,.34)
 }
 finish('islas de la solera')
 // ── El seto ── Dos hileras a tresbolillo para que tenga cuerpo sin estirar la hoja, y por arriba las matas que se
 // escapan de la poda. Tapa la valla, así que por dentro no se ve más que verde.
 const S=setoAgua,tonos=['#4f7034','#5a7a3a','#476831','#53743a','#4b6f37']
 for(const [lado,h0,paso] of [[-.44,1.42,0],[.46,1.58,.7]]){
  let resto=paso,antes=null
  for(let i=0;i<S.length-1;i++){
   const [x,z]=S[i],[u,r]=S[i+1],L=hypot(u-x,r-z),a=atan2(r-z,u-x)
   for(;resto<L;resto+=1.34){
    // Por fuera queda el lado de la calle: a la derecha según se anda hacia levante.
    const p=[x+resto*cos(a)-lado*sin(a),z+resto*sin(a)+lado*cos(a)]
    if(antes){const k=round(p[0]*3+p[1]);jardin.seto(...antes,p[0]+.10*cos(a),p[1]+.10*sin(a),h0+.13*sin(p[0]*.83+p[1]*.6)+.08*sin(p[0]*2.3+p[1]*1.7),1.16,{y:.0,tonos:[tonos[abs(k)%5]]})}
    antes=p
   }
   resto-=L
  }
 }
 for(let i=0,k=0;i<S.length-1;i++){
  const [x,z]=S[i],[u,r]=S[i+1],L=hypot(u-x,r-z),a=atan2(r-z,u-x);wall((x+u)/2,(z+r)/2,L+.3,1.7,a,1.5)
  for(let t=.4;t<L;t+=1.9,k++){const e=.55*sin(k*2.4),X=x+t*cos(a)-e*sin(a),Z=z+t*sin(a)+e*cos(a);jardin.mata(X,Z,1.15+.35*sin(k*1.7),1.52+.24*sin(k*1.31+1),tonos[k%5],{y:.02,a:k*1.9})}
 }
 // Al pie de la palmera grande de la calle (model.js), hierba sin segar.
 for(let j=0;j<9;j++){const a=j*2.4,d=.42+.2*((j*3)%5)/4;jardin.hierba(palmeraAgua[0]+cos(a)*d,palmeraAgua[1]+sin(a)*d,.22+.12*((j*5)%7)/6,{y:-.03})}
 wall(...palmeraAgua,.62,.62,0,3.4)
 // ── La caseta ── La depuradora y, por la ventana del lado de la grande, el puesto de socorro. Tejado con romero y
 // uña de gato que cuelga del pretil.
 const [cx,cz,ca]=[286.25,441.45,-.08],q=caja(cx,cz,ca),P=(u,y,r)=>v(cx+u*cos(ca)-r*sin(ca),y,cz+u*sin(ca)+r*cos(ca)),W=3.56,D=3.94,H=2.36
 q(0,H/2+.06,0,W,H-.10,D,cal);q(0,.21,0,W+.07,.22,D+.07,'#b9ad98')
 for(const s of [-1,1]){q(s*(W/2-.02),H+.15,0,.17,.34,D+.12,'#fffaf0');q(0,H+.15,s*(D/2-.02),W+.12,.34,.17,'#fffaf0')}
 q(0,H+.10,0,W-.1,.12,D-.1,tierra)
 // Chorretones que ha dejado el riego del tejado.
 for(let i=0;i<9;i++){const u=-1.6+.4*i+.1*sin(i*4);q(u,H-.22-.10*(i%3),D/2+.004,.05+.03*(i%2),.36+.14*(i%3),.006,'#d9cfb8')}
 for(let i=0;i<7;i++){const u=-1.5+.5*i;q(u,H-.2-.08*(i%3),-D/2-.004,.05+.03*(i%2),.32+.12*(i%3),.006,'#d9cfb8')}
 for(let i=0;i<13;i++){const u=-1.35+.9*(i%4)+.18*sin(i*3),r=-1.5+.98*(i>>2)+.2*sin(i*5),p=P(u,0,r);jardin.mata(p.x,p.z,.86+.2*sin(i*2.7),.44+.20*sin(i*1.9),['#6f8f5a','#7f9b5c','#5f8048','#8a9f55'][i%4],{y:H+.12,a:i*2.2,...(i%5===1?{flores:14,petalos:['#c98ad0','#e3a8dc','#b76fc4'],flor:.5}:{})})}
 for(const [u,r,k] of [[-.9,-.9,.62],[.95,.7,.74],[.2,1.2,.55]]){const p=P(u,0,r);jardin.yuca(p.x,H+.14,p.z,k)}
 for(const [u,r,w,h] of [[-1.1,D/2+.05,1.1,.62],[1.2,D/2+.05,.8,.46],[W/2+.05,-.7,.9,.55],[-W/2-.05,.9,1.0,.58],[-W/2-.05,-1.2,.7,.40]]){const p=P(u,0,r);jardin.mata(p.x,p.z,w*.62,h,'#7c9a4c',{y:H+.30-h,a:u*3,flores:9,petalos:['#e85fa0','#f58bbd'],flor:.62})}
 // Puerta de lamas de la depuradora, al norte, con su foco.
 q(-.85,1.09,-D/2-.03,.98,2.02,.05,'#ded5c2');q(-.85,1.07,-D/2-.055,.84,1.92,.05,verde)
 for(let i=0;i<17;i++)q(-.85,.24+i*.103,-D/2-.085,.70,.052,.03,i%2?'#3a7c69':'#347462',.42)
 q(-.53,1.02,-D/2-.10,.045,.15,.05,acero);q(-.85,2.30,-D/2-.10,.24,.11,.18,'#dcd6c6');q(-.85,2.245,-D/2-.11,.19,.02,.13,'#fff6cf')
 // Ventanilla del puesto de socorro: contraventana levantada, repisa, botiquín y la banderola con la cruz verde.
 const f=-D/2,w=.74
 q(w,1.44,f-.02,1.32,.86,.06,'#ded5c2');q(w,1.44,f-.035,1.16,.72,.05,'#29423f');q(w,1.44,f-.03,.05,.76,.075,cal)
 q(w,1.02,f-.17,1.46,.055,.36,madera);for(const s of [-1,1])bar(P(w+s*.6,.84,f-.02),P(w+s*.6,1.0,f-.31),.032,'#8a6543')
 q(w,2.03,f-.33,1.38,.045,.72,verde,-.42);for(const s of [-1,1])bar(P(w+s*.62,1.55,f-.03),P(w+s*.62,1.90,f-.60),.022,acero)
 q(w+.42,1.15,f-.17,.30,.21,.20,'#fffdf6');q(w+.42,1.15,f-.275,.04,.13,.008,'#2f9a5c');q(w+.42,1.15,f-.275,.13,.04,.008,'#2f9a5c')
 q(w-.40,1.09,f-.17,.11,.09,.11,'#e5573d');q(w-.10,1.075,f-.17,.18,.06,.13,'#3f8fb0')
 bar(P(W/2-.06,2.12,f-.02),P(W/2-.06,2.12,f-.72),.03,acero);q(W/2-.06,1.80,f-.42,.045,.54,.54,'#fffdf6')
 for(const s of [-1,1]){q(W/2-.06+s*.026,1.80,f-.42,.008,.38,.12,'#2f9a5c');q(W/2-.06+s*.026,1.80,f-.42,.008,.12,.38,'#2f9a5c')}
 // Aro de salvamento y manguera enrollada en la pared de levante, y el tubo del agua.
 for(let i=0;i<16;i++){const t=i*PI/8,T=(i+1)*PI/8;bar(P(W/2+.08,1.52+.27*sin(t),.95+.27*cos(t)),P(W/2+.08,1.52+.27*sin(T),.95+.27*cos(T)),.105,i%4<1?cal:'#e5573d')}
 for(let k=0;k<3;k++)for(let i=0;i<14;i++){const t=i*PI/7,T=(i+1)*PI/7,R=.17+.045*k;bar(P(W/2+.07+.03*k,.92+R*sin(t),-.75+R*cos(t)),P(W/2+.07+.03*k,.92+R*sin(T),-.75+R*cos(T)),.03,'#3d8f63')}
 post(P(W/2+.06,0,-1.45).x,P(W/2+.06,0,-1.45).z,.13,1.9,.07,'#c9c2b0')
 wall(cx,cz,W+.16,D+.16,ca,2.75)
 finish('caseta de la depuradora')
 // ── El jardín de la caseta ── Murete blanco para sentarse, con quiebros, y dentro tierra con arbustos.
 const M=[[284.35,439.55],[284.4,438.55],[283.35,438.5],[283.3,438.72],[280.25,438.95],[280.35,439.75],[280.95,440.85],[280.9,442.35],[280.35,442.75],[280.35,443.55],[284.3,443.6]]
 for(let i=1;i<M.length;i++){
  const [x,z]=M[i-1],[u,r]=M[i],L=hypot(u-x,r-z),a=atan2(r-z,u-x),m=caja((x+u)/2,(z+r)/2,a)
  m(0,.36,0,L+.2,.48,.20,cal);m(0,.625,0,L+.26,.07,.28,'#fffaf0');m(0,.16,0,L+.22,.08,.22,sombra);wall((x+u)/2,(z+r)/2,L+.2,.28,a,.66)
 }
 poly(M,tierra,.46)
 for(const [x,z,w,h] of [[281.7,439.9,1.5,1.05],[283.3,439.6,1.1,.74],[281.9,441.6,1.0,.62],[283.5,441.2,1.2,.86],[281.6,442.9,1.3,.80],[283.1,442.8,1.5,.98]])jardin.arbusto(x,z,w,h,.42,['#5d8342','#6b9148','#527a3c','#789c50'])
 for(const [x,z,k] of [[282.6,440.6,.72],[281.2,442.0,.5],[284.0,442.2,.6]])jardin.yuca(x,.44,z,k)
 for(let i=0;i<10;i++){const x=280.95+.34*i,z=438.98+.05*sin(i*4);jardin.mata(x,z+.24,.46,.26,'#8fae58',{y:.44,a:i,flores:8,petalos:['#e85fa0','#f58bbd','#fff3f8'],flor:.5})}
 wall(282.4,441.2,3.5,4.3,0,.62)
 finish('jardín de la caseta')
 // Entre la caseta y el seto, arbustos sueltos hasta la solera.
 for(const [x,z,w,h] of [[289.1,440.0,1.5,1.05],[290.0,441.6,1.8,1.25],[289.3,443.4,1.9,1.35],[290.9,443.4,1.7,1.2],[284.0,444.55,1.6,1.2],[281.9,444.5,1.4,1.1],[286.4,444.5,1.7,1.25]]){jardin.arbusto(x,z,w,h,.1,['#4f7034','#5f8040','#6b8a45','#567839']);wall(x,z,w*.7,w*.7,0,h)}
 // Tumbonas recogidas junto al murete, unas encima de otras.
 for(const [x,z,a,n] of [[279.1,439.8,1.52,5],[279.05,441.9,1.60,3]]){
  const t=caja(x,z,a)
  for(let i=0;i<n;i++){const y=.30+i*.135,o=.02*sin(i*3+x);t(0,y,o,.70,.05,1.86,i%2?'#fbf6e8':'#f2ecd9');for(const s of [-1,1])t(s*.35,y+.03,o,.055,.085,1.9,'#fffaf0');for(let k=0;k<7;k++)t(0,y+.028,o-.78+k*.26,.62,.012,.16,'#e4dcc6')}
  for(const s of [-1,1])for(const r of [-.72,.72])t(s*.31,.21,r,.06,.16,.06,'#fffaf0')
  wall(x,z,.8,1.95,a,.30+n*.135)
 }
 finish('tumbonas apiladas')
}
