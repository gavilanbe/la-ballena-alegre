import {solana} from './solana.js'
import {duchasAgua} from './recinto.js'
import {solarium} from './acabados.js'
import {escalonar} from './detalle.js'
import * as T from 'three'
import {poolOutline,slide,border,formas} from './model.js'
import {macizo,LANTANA} from './macizos.js'

// Complejo acuático. Posiciones del vuelo de julio, acabados según el folleto
// de 2004, la antigua web de La Ballena y las imágenes 97, 107, 176–182.
// Se mantienen sin alterar los contornos y las cotas del agua de ambiente.js.
const {PI:pi,cos,sin,abs,max,min,hypot,floor,atan2}=Math
const TAU=pi*2, deck=.155
const clamp=(n,lo,hi)=>max(lo,min(hi,n))
const rise=(3.8-deck)/16
const landing=deck+10*rise
const ramp=z=>deck+clamp((438.8-z)/7.6,0,1)*.706
export function sueloPiscina(x,z) {
  if(z<425.1||z>440.4||x<291.5||x>322.6)return null
  if(x>=296.49&&x<=298.228&&z>=432.16&&z<=437.62){
    const i=clamp(1+floor((437.62-z)/.364),1,10)
    return deck+i*rise
  }
  if(x>=295.16&&x<296.49&&z>=432.16&&z<=433.98)
    return landing+rise*clamp(1+floor((296.49-x)/(.266)),1,5)
  if(x>=292.03&&x<295.16&&z>=431.675&&z<=434.78)return 3.8
  if(abs(x-320)<.898&&z>=429.5&&z<=439.03)return ramp(z)
  if(hypot(x-320,z-428.25)<1.821)return .861
  return null
}

const ivory='#fff5db',iron='#738387',steel='#aeb8b6',teak='#ac8157',rope='#fff3d4'
const strata=['#96816a','#ac9581','#927e6f','#b9a489','#a08f78','#88786b','#c1ab90','#a18a70']
const chalk=['#e9d9b8','#d8c99e','#d7c9a7','#e8d1a7','#ccb990']
const green=['#698e37','#8ba442','#456730','#74983e','#789e45','#96b453']
export function crearPiscina(scene){
  const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0)
  const walls=[],parts=[],colors=new Map()
  let seed=179
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[floor(a.length*rnd())]
  const wall=(x,z,w,d,a=0,h=1)=>walls.push([x,z,w,d,a,h])
  function fence(a,b,width,h){
    wall((a.x+b.x)*.5,(a.z+b.z)*.5,hypot(a.x-b.x,a.z-b.z),width,atan2(b.z-a.z,b.x-a.x),h)
  }
  // Las superficies, estructuras y jardín se combinan por zonas.
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  solarium(mat,scene)
  let P=[],K=[],I=[],inicios=[]
  const V=new T.Vector3()
  function vertex(x,y,z,c,q=1){
    if(!colors.has(c))colors.set(c,new T.Color(c))
    const col=colors.get(c)
    P.push(x,y,z);K.push(col.r*q,col.g*q,col.b*q)
  }
  function face(c,a,b,d,e){
    inicios.push(I.length)
    const n=P.length/3
    for(const p of [a,b,d])vertex(p.x,p.y,p.z,c)
    I.push(n,n+1,n+2)
    if(e){vertex(e.x,e.y,e.z,c);I.push(n,n+2,n+3)}
  }
  function put(g,c,m=null,shade=0){
    inicios.push(I.length)
    const n=P.length/3, a=g.attributes.position
    for(let i=0;i<a.count;i++){
      V.fromBufferAttribute(a,i)
      if(m)V.applyMatrix4(m)
      vertex(V.x,V.y,V.z,c,shade?1-shade*(.5-a.getY(i)):1)
    }
    if(g.index) for(const j of g.index.array)I.push(n+j)
    else for(let j=0;j<a.count;j++)I.push(n+j)
  }
  function finish(name,shadow=true){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3))
    g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
    escalonar(g,inicios);inicios=[]
    const m=new T.Mesh(g,mat);m.name='Piscinas · '+name
    m.receiveShadow=true;m.castShadow=shadow
    scene.add(m);parts.push(m)
    P=[];K=[];I=[]
  }
  const box=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(.5),globo=new T.SphereGeometry(.5,14,9)
  const cy=new T.CylinderGeometry(.5,.5,1,8), disc=new T.CylinderGeometry(.5,.5,1,20)
  const M=new T.Matrix4(),axis=new T.Quaternion(),euler=new T.Euler()
  function obj(g,x,y,z,w,h,d,c,a=0,pitch=0,roll=0,shade=.18){
    const q=axis.setFromEuler(euler.set(pitch,-a,roll,'YXZ'))
    put(g,c,M.compose(v(x,y,z),q,v(w,h,d)),shade)
  }
  const b=(...args)=>obj(box,...args)
  function bar(a,e,d,c,wide=d,n=6){
    const u=e.clone().sub(a),center=a.clone().lerp(e,.5)
    axis.setFromUnitVectors(up,u.clone().normalize())
    put(new T.CylinderGeometry(wide*.5,d*.5,u.length(),n),c,M.compose(center,axis,v(1,1,1)))
  }
  function post(x,z,y,h,d,c){obj(cy,x,y+h*.5,z,d,h,d,c)}
  function line(a,e,width,h,c) {
    b((a.x+e.x)/2,(a.y+e.y)/2,(a.z+e.z)/2,a.distanceTo(e),h,width,c,atan2(e.z-a.z,e.x-a.x),0,Math.asin((e.y-a.y)/a.distanceTo(e)))
  }
  // Los bolos y las plantas van con el follaje del pinar. Cada pieza gasta los mismos sorteos que la antigua.
  const jardin=macizo(),gasta=n=>{while(n--)rnd()},tinte=new T.Color(),cal=new T.Color('#fff6e6')
  function rock(x,y,z,w,h,d,c=pick(strata)){
    jardin.bolo(x,y,z,w*1.22,h*1.28,d*1.24,rnd()*pi*2,'#'+tinte.set(c).lerp(cal,.62).getHexString());gasta(1)
  }
  function poly(p,c,y){
    put(new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-pi/2).translate(0,y,0),c)
  }
  function ellipse(x,z,rx,rz,y,c,n=26){
    poly(Array.from({length:n},(_,i)=>[x+cos(i*TAU/n)*rx,z+sin(i*TAU/n)*rz]),c,y)
  }

  // Solera continua ocre y praderas recortadas. El chorro del jacuzzi queda
  // a la cota del módulo original y las otras cuatro láminas las dibuja el agua.
  poly(border.slice(0,-1),'#97a95d',.111)
  poly([[225,420],[227,417],[234,415],[252,413],[278,410.46],[281,406],[289,406],
    [292,409],[307,410],[319,412.5],[328,413.1],[330,416.1],[335,418.14],
    [337.4,423.88],[338.08,430.2],[336.1,437],[331.1,440.59],[317.2,441.6],
    [312.52,442],[307.2,442.01],[299,440],[292,440.45],[282,437.1],[277,438.1],
    [272,438.76],[243,439.03],[234,437.6],[227,433.75],[225,430]],'#e4c799',.131)
  ellipse(296,421.6,11.72,11.31,.134,'#e7cc9f')
  ellipse(320,428,15.46,12.584,.134,'#e7cc9f')
  // Juntas de la solera y bordes cerámicos rojizos.
  function walkway(x,z,w,d,a){
    const nx=Math.ceil(w/2.5),nz=Math.ceil(d/2.59)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=((i+.5)/nx-.5)*w,k=((j+.5)/nz-.5)*d
      const x0=x+u*cos(a)-k*sin(a),z0=z+u*sin(a)+k*cos(a)
      if(z0<415.28-(x0-232)*.092)continue
      b(x0,.134,z0,w/nx-.017,.028,d/nz-.017,pick(['#e4c99d','#e4c89d','#e7cda1','#e6cc9e']),a)
    }
  }
  walkway(254.57,424.45,51.15,21.13,-.062)
  function rim(p,thick=.311,tone=0){
    const edge=(x,z,X,Z)=>{
      const L=hypot(X-x,Z-z)
      return [(Z-z)/L,(x-X)/L]
    }
    const n=p.length
    const offsets=p.map(([x,z],i)=>{
      const a=edge(...p[(i+n-1)%n],x,z),e=edge(x,z,...p[(i+1)%n])
      const f=1/max(.32,1+(a[0]*e[0]+a[1]*e[1]))
      return [(a[0]+e[0])*f,(a[1]+e[1])*f]
    })
    const pos=(i,k,y)=>v(p[i][0]+offsets[i][0]*k,y,p[i][1]+offsets[i][1]*k)
    const dark=tone?'#745045':'#91523d'
    for(let i=0;i<n;i++) {
      const j=(i+1)%n,l=hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]), count=Math.max(1,Math.round(l/.669))
      const A=pos(i,-.014,.235),B=pos(j,-.014,.235),C=pos(i,thick,.235),D=pos(j,thick,.235)
      face(dark,A,B,pos(j,-.014,.096),pos(i,-.014,.096))
      face('#96dbd9',pos(i,-.017,.19),pos(j,-.017,.19),pos(j,-.017,.156),pos(i,-.017,.156))
      face('#ae7960',C,D,pos(j,thick,.084),pos(i,thick,.084))
      face('#926453',A,B,D,C)
      for(let k=0;k<count;k++){
        const s=(k+.011)/count,u=(k+.989)/count
        const c=pick(tone?['#b8856a','#b37e62','#be8f71']:['#c58261','#c27f5d','#b97558','#d29570'])
        face(c,A.clone().lerp(B,s).setY(.241),C.clone().lerp(D,s).setY(.241),
          C.clone().lerp(D,u).setY(.241),A.clone().lerp(B,u).setY(.241))
      }
    }
  }
  const points=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*cos(.062)+j*d*sin(.062))/2,z+(j*d*cos(.062)-i*w*sin(.062))/2])
  rim(points(263.25,421.55,25,12.4),.271,1)
  rim(points(242,420.5,6.6,6.75),.249,1)
  rim(Array.from({length:20},(_,i)=>[296+7.2*cos(i*TAU/20),421.6+7.2*sin(i*TAU/20)]))
  rim(poolOutline,.317)
  for(let [x,z,a] of [[252,430.76,.17],[282,418.37,-.41],[236.55,424.86,.42]]){
    b(x,.164,z,.851,.024,1.649,'#288694',a)
    for(let j=-3;j<=3;j++)b(x-.211*j*sin(a),.18,z+.211*j*cos(a),.848,.012,j===0?.146:.06,ivory,a)
    obj(cy,x-.65*sin(a),.231,z+.65*cos(a),.16,.869,.16,'#f18a60',a,0,pi/2)
  }
  finish('pavimento y coronación',false)

  // Pasamanos curvados de las escalerillas, embellecedores y peldaños.
  const escaleras=[]
  function ladder(x,z,a){
    escaleras.push({x,z,a})
    for(let j=0;j<10;j++){
      const u=.41*sin(4.7*j+x),r=.56+j*.158
      const px=x+u*cos(a)-r*sin(a),pz=z+u*sin(a)+r*cos(a)
      ellipse(px,pz,.193+.106*sin(j+x),.157+.045*cos(x-2*j),.151+j*.0006,j<6?'#bcaa88':'#d6bc92',9)
      if(j%2)ellipse(px+.279,pz,.051,.035,.152,'#c7af8e',6)
    }
    const at=(u,y,r)=>v(x+u*cos(a)-r*sin(a),y,z+u*sin(a)+r*cos(a))
    for(const k of [-.305,.305]){
      const root=at(k,.126,.537)
      post(root.x,root.z,.126,.086,.128,steel)
      const curve=new T.CatmullRomCurve3([
        root,at(k,.534,.514),at(k,.809,.38),at(k,.923,.142),at(k,.837,-.106),at(k,.554,-.172),at(k,-.167,-.172)])
      put(new T.TubeGeometry(curve,19,.028,6,false),steel)
      put(new T.TubeGeometry(curve,19,.0058,4,false).translate(.018,.021,.01),'#f8ffed')
      put(new T.TubeGeometry(curve,19,.005,4,false).translate(-.017,-.018,.012),'#6fb3c1')
    }
    for(const y of [.119,-.141])b(x+.166*sin(a),y,z-.166*cos(a),.656,.041,.134,steel,a)
  }
  for(const [x,z,w,d] of [[263.25,421.55,25,12.4],[242,420.5,6.6,6.75]]){
    const a=-.062
    for(const sign of [-1,1]) for(const o of (w<10?[sign]:[-1,1])){
      const u=o*(w*.5-1.18),r=sign*d*.5
      ladder(x+u*cos(a)-r*sin(a),z+u*sin(a)+r*cos(a),a+(sign<0?pi:0))
    }
    for(const k of [-1,1])for(let i=0;i<4;i++){
      const u=k*(w/2+.563),r=d*(i/4-.37)
      obj(disc,x+u*cos(a)-r*sin(a),.157,z+u*sin(a)+r*cos(a),.218,.023,.218,ivory)
    }
  }
  for(const angle of [1.046,4.264,5.668]){
    ladder(296+cos(angle)*7.181,421.6+sin(angle)*7.181,angle-pi/2)
  }
  for(const [x,z,a] of [[315.884,419.561,pi-.464],[327.72,438,0],[309.53,427.066,pi*.635]])ladder(x,z,a)
  ladder(306.84,440.34,pi/2)
  finish('escalerillas')
  // Aparejo de piedra en hiladas, con cantos desiguales sobre un alma retranqueada.
  function ashlar(x,z,L,height,a=0,y0=.107){
    const rows=Math.max(1,Math.round((height-y0)/.409))
    const dy=(height-y0)/rows
    b(x,(height+y0)/2,z,L,height-y0,.145,'#746555',a)
    for(let i=0;i<rows;i++){
      const n=Math.max(1,Math.round(L/.592)+i%2)
      let start=-L/2
      for(let j=0;j<n;j++){
        const end=(j===n-1?L/2:L*((j+1)/n-.5)+.084*(rnd()-.5))
        const s=(start+end)/2
        b(x+s*cos(a),y0+dy*(i+.5),z+s*sin(a),end-start-.018,dy-.015,.207+.043*rnd(),pick(strata),a,.012*(rnd()-.5),.034*(rnd()-.5))
        start=end
      }
    }
  }
  function ropeRail(ends,h=.87,spacing=1.29,diameter=.114){
    let last=null
    for(let k=1;k<ends.length;k++){
      const a=ends[k-1],e=ends[k],n=Math.max(1,Math.round(a.distanceTo(e)/spacing))
      for(let l=k===1?0:1;l<=n;l++){
        const p=a.clone().lerp(e,l/n)
        post(p.x,p.z,p.y-.052,h+.128,diameter,teak)
        post(p.x,p.z,p.y+h-.064,.075,diameter+.026,rope)
        post(p.x,p.z,p.y+.168,.061,diameter+.022,rope)
        if(last){
          bar(v(last.x,last.y+.194,last.z),v(p.x,p.y+h-.044,p.z),.036,rope)
          bar(v(last.x,last.y+h-.044,last.z),v(p.x,p.y+.194,p.z),.036,rope)
          const half=last.clone().lerp(p,.5).add(v(0,h-.039,0))
          bar(v(last.x,last.y+h,last.z),half,.042,rope)
          bar(half,v(p.x,p.y+h,p.z),.042,rope)
        }
        last=p
      }
    }
    for(let k=1;k<ends.length;k++)fence(ends[k-1],ends[k],diameter+.031,Math.max(ends[k-1].y,ends[k].y)+h)
  }
  // Torre del tobogán, escalinata en L y plataforma. La salida queda libre.
  b(293.61,1.885,433.21,3.05,3.718,2.911,'#8e8067')
  for(const z of [431.695,434.716])ashlar(293.586,z,3.074,3.766)
  ashlar(292.087,433.207,3.081,3.763,pi/2)
  ashlar(295.127,433.207,3.081,3.763,pi/2)
  b(293.778,3.738,433.241,2.919,.124,3.229,'#d7c19a')
  for(let i=0;i<9;i++)b(293.749,3.79,431.877+i*.34,2.83,.037,.333,pick(chalk))
  ropeRail([v(292.139,3.8,431.754),v(295.012,3.8,431.754),v(295.055,3.8,432.151)])
  ropeRail([v(292.139,3.8,433.989),v(292.139,3.8,434.67),v(295.077,3.8,434.67),v(295.077,3.8,434.01)])
  wall(292.09,433.198,.135,2.873,0,3.785)
  
  for(let j=0;j<10;j++){
    const z=437.62-(j+.5)*.364,y=deck+(j+1)*rise
    b(297.359,y/2,z,1.743,y,.364,'#867663')
    b(297.359,y-.054,z,1.781,.107,.368,pick(chalk))
    for(const s of [-1,1]) {
      const levels=Math.ceil((j+1)*.52)
      for(let i=0;i<levels;i++)b(297.359+s*.86,(i+.5)*y/levels,z,.148,y/levels-.018,.358,pick(strata))
    }

  }
  b(297.359,landing/2,433.071,1.743,landing,1.825,'#9b876c')
  b(297.359,landing-.064,433.071,1.753,.125,1.827,pick(chalk))
  for(let j=0;j<5;j++){
    const x=296.49-(j+.5)*.266,y=landing+rise*(j+1)
    b(x,y/2,433.07,.27,y,1.829,pick(strata))
    b(x,y-.053,433.07,.28,.105,1.854,pick(chalk))
  }
  ashlar(298.197,433.062,1.867,landing,pi/2)
  ashlar(296.714,432.186,3.151,landing)
  for(const z of [432.198,433.984])ashlar(295.782,z,1.268,landing)
  ropeRail([v(298.188,deck+.213,437.581),v(298.188,landing,434.092),v(298.188,landing,432.175),v(296.54,landing,432.175),v(295.124,3.8,432.175)])
  ropeRail([v(296.537,deck+.213,437.581),v(296.537,landing,434.057),v(295.124,3.8,434.052)])
  // Arco de paso bajo el arranque en el folleto de 2004.
  const gate=290.343
  for(const s of [-1,1]){
    const x=gate+s*1.292
    b(x,s>0?1.748:1.591,433.2,.764,s>0?3.496:3.182,1.351,'#99846e')
    wall(x,433.194,.786,1.478,0,3.546)
    for(const k of [-1,1])ashlar(x,433.2+k*.663,.821,s>0?3.501:3.174)
    ashlar(x-.376*s,433.2,1.427,1.773,pi/2)
  }
  // Dovelas radiales con junta hundida, trasdós y relleno de mampostería.
  for(let i=0;i<13;i++){
    const a=pi*i/13,e=pi*(i+1)/13
    const radius=.887+.012*sin(i*4.07), outer=i===6?1.362:1.266+.034*cos(i*2.081)
    const point=(angle,r,z)=>v(gate+r*cos(angle),1.779+r*sin(angle),433.2+z)
    const color=pick(strata),D=.766+rnd()*.054
    for(let side of [-1,1])face('#776353',point(a,radius,D*side),point(a,outer,D*side),point(a+.009,outer,(D+.007)*side),point(a+.014,radius,(D+.007)*side))
    for(const s of [-1,1]){
      face(color,point(a,radius,D*s),point(a,outer,D*s),point(e,outer,D*s),point(e,radius,D*s))
      const A=point(a,outer,s*.66),E=point(e,outer,s*.66)
      face(pick(strata),A,E,E.clone().setY(3.341+.121*cos(e)),A.clone().setY(3.341+.121*cos(a)))
    }
    face(i%3?'#685749':'#796958',point(a,radius,D),point(e,radius,D),point(e,radius,-D),point(a,radius,-D))
    face(color,point(e,radius,D),point(e,outer,D),point(e,outer,-D),point(e,radius,-D))
    face(color,point(a,radius,D),point(a,outer,D),point(a,outer,-D),point(a,radius,-D))
  }
  b(gate,3.419,433.19,3.212,.233,1.246,'#ad9880',0,0,.105)
  // Sombrilla blanca en lo alto del roquedo.
  function sunshade(x,y,z,r,color){
    post(x,z,y,2.37,.066,'#986f46')
    const point=(i,j)=>{
      const a=i/20*TAU
      return v(x+cos(a)*r*j,y+2.611-.51*j*j-.038*j*(i%2),z+sin(a)*r*j)
    }
    for(let i=0;i<20;i++) {
      const c=i%4<2?color:'#f9edd3'
      face(c,point(i,0),point(i,.48),point(i+1,.48))
      face(c,point(i,.48),point(i,1),point(i+1,1),point(i+1,.48))
      const A=point(i,1),B=point(i+1,1)
      face(c,A,B,B.clone().add(v(0,-.076,0)),A.clone().add(v(0,-.076,0)))
      if(i%2===0)bar(v(x,y+2.34,z),point(i,1),.023,'#b59262')
    }
    post(x,z,y+2.36,.339,.099,ivory)
  }
  sunshade(294.434,3.8,434.28,1.683,'#fffef3')
  wall(294.434,434.28,.116,.116,0,6.51)
  for(const [x,z,r,h] of [[292.85,431.177,1.652,1.56],[293.643,431.087,1.403,.981],[294.648,431.034,1.725,1.328],[291.728,432.084,.815,.98],[288.847,432.405,.847,1.74],[288.321,431.728,1.14,1.27],[288.337,434.076,1.154,1.662],[292.878,435.27,1.154,1.45],[294.346,435.193,1.46,1.137]]){
    rock(x,.24+h*.43,z,r,h,r)
    wall(x,z,r*.684,r*.684,0,h)
  }
  finish('escalera y arco del tobogán')

  // Canal continuo de sección curva sobre la misma spline del recorrido jugable.
  const route=new T.CatmullRomCurve3(slide.map(p=>v(...p)))
  const N=151
  function section(t){
    const p=route.getPointAt(t),axis=route.getTangentAt(t)
    const side=v(-axis.z,0,axis.x).normalize()
    const before=route.getTangentAt(max(0,t-.039)),after=route.getTangentAt(min(1,t+.039))
    const turn=clamp(after.dot(side)-before.dot(side),-1,1)
    function q(x,y){return p.clone().addScaledVector(side,x).add(v(0,y,0))}
    const high=s=>.405+max(-s*turn,0)*.62+.23*max(0,1-t*17)-.214*max(0,1-(1-t)*15)
    return {p,side,q,high}
  }
  const rings=[]
  for(let i=0;i<=N;i++) {
    const {q,high}=section(i/N)
    const L=high(-1),R=high(1)
    let k=P.length/3
    for(const [x,y,c] of [
      [-.593,L,'#50a9d8'],[-.557,L+.026,'#e1f3eb'],[-.518,L,'#def7fa'],
      [-.501,L-.056,'#57c8f2'],[-.489,.174,'#189eda'],[-.397,.084,'#51c7ee'],
      [-.262,.027,'#65daf1'],[0,0,'#4fcde8'],[.262,.027,'#65daf1'],
      [.397,.084,'#51c7ee'],[.489,.174,'#189eda'],[.501,R-.056,'#57c8f2'],
      [.518,R,'#def7fa'],[.557,R+.026,'#e1f3eb'],[.593,R,'#50a9d8'],[.579,.144,'#368fc1'],
      [.481,.009,'#3581af'],[.293,-.064,'#5dadd1'],[0,-.106,'#51a0cb'],[-.293,-.064,'#5dadd1'],
      [-.481,.009,'#3581af'],[-.579,.144,'#368fc1']]){
      const p=q(x,y)
      vertex(p.x,p.y,p.z,c)
    }
    const n=P.length/3-k
    if(i>0)for(let j=0;j<n;j++){
      const a=k+j,b=k+(j+1)%n
      I.push(a,b,b-n,b-n,a-n,a)
    }
    rings.push(k)
  }
  for(const k of [rings[0],rings[N]]){
    const r=i=>v(...P.slice((k+i)*3,(k+i)*3+3))
    const loop=[0,21,21,21,21,20,19,18,17,16,15,15,15,15,14]
    for(let i=0;i<14;i++){
      if(loop[i]===loop[i+1]) face('#70cce3',r(i),r(i+1),r(loop[i]))
      else if(i===0) face('#70cce3',r(i),r(i+1),r(loop[i+1]))
      else if(i===13) face('#70cce3',r(i),r(i+1),r(loop[i]))
      else face('#70cce3',r(i),r(i+1),r(loop[i+1]),r(loop[i]))
    }
  }
  // Mantener consecutivos los anillos del canal. El agua tiene sus propios índices.
  for(let i=1;i<=N;i++){
    const {q}=section(i/N),prev=section((i-1)/N)
    face(i%5?'#a3ebf5':'#b0effb',prev.q(-.16,.019),prev.q(.16,.019),q(.16,.019),q(-.16,.019))
  }
  // Aros de unión, soportes y cartelas de la curva.
  for(let i=1;i<=13;i++){
    const t=i/14,{p,q,high}=section(t)
    for(let s of [-1,1])bar(q(.585*s,.12),q(.593*s,high(s)-.02),.023,'#4392bd')
    if(i===4||i===6||i===8||i===10){
      post(p.x,p.z,.131,p.y-.228,.162,'#777e73')
      for(let s of [-1,1])bar(q(0,-.644),q(.442*s,-.053),.069,'#9ca5a1')
      const h=i===4?2.54:i===6?1.88:1.168
      rock(p.x,.27+h*.389,p.z,1.41,h,1.452)
      wall(p.x,p.z,1.103,.998,0,p.y)
    }
  }
  for(let j=87;j<126;j+=6){
    const a=section(j/151),b=section((j+6)/151)
    fence(a.p,b.p,1.03,a.p.y+.387)
  }
  finish('canal azul')
  // Pasarela de la piscina de formas libres y pequeña isleta de rocas.
  for(let i=0;i<34;i++){
    const z=429.77+i*.274,y=ramp(z)
    b(320,y-.064,z,1.763,.137,.269,pick(chalk),0,z<438.8&&z>431.2?.091:0)
  }
  for(const s of [-1,1]){
    const x=320+s*.852
    const points=[]
    for(let i=0;i<=6;i++){
      const z=430.04+i*1.436
      points.push(v(x,ramp(z),z))
      if(i<6)line(v(x,ramp(z)-.154,z),v(x,ramp(z+1.436)-.154,z+1.436),.144,.247,teak)
      post(x,z,.101,ramp(z)-.055,.15,teak)
    }
    ropeRail(points,.823,1.5,.161)
  }
  obj(disc,320,.47,428.249,3.54,.764,3.54,'#b29b7a')
  obj(disc,320,.818,428.249,3.61,.086,3.61,'#ebd3a6')
  const rail=[]
  for(let j=0;j<=7;j++){
    const a=pi*.671+j*pi*1.658/7
    rail.push(v(320+cos(a)*1.631,.855,428.249+sin(a)*1.631))
  }
  ropeRail(rail,.817,1.5,.144)
  for(let j=0;j<26;j++){
    const a=pi*.676+j*pi*1.65/25,r=1.935+.136*sin(j*3.94)
    const x=320+r*cos(a),z=428.249+r*sin(a),h=.73+.46*rnd()
    rock(x,.243+h*.363,z,.845,h,.867,pick(chalk))
  }
  finish('pasarela e isleta')

  // `H`, hasta el cogollo; `L`, el largo de la hoja. Especies según la foto 101.
  let palmas=0
  function palm(x,y,z,H,L,clase='joven'){
    const n=palmas++,rad=Math.min(.276,.106+.072*H)
    gasta(53)
    jardin.palma({x,y,z,n,a:n*2.1+x,clase,alto:clase==='palmito'?0:H,s:clase==='joven'?L/2.35:clase==='abanico'?L/1.36:H*1.12,gordo:clase==='joven'?1.18:.96})
    // Hierba alta alrededor del pie.
    if(y<.3)for(let j=0;j<7;j++){const a=j*2.4+n,d=.34+.16*((j*3)%5)/4;jardin.hierba(x+cos(a)*d,z+sin(a)*d,.20+.11*((j*5)%7)/6,{y:y-.02})}
    wall(x,z,rad*1.78,rad*1.78,0,y+H)
  }
  function yucca(x,y,z,r){gasta(38);jardin.yuca(x,y,z,r*.80,{h:r*.94})}
  // Lantana: una mata abierta con ramilletes naranjas y amarillos.
  function flowers(x,y,z,n){
    gasta(n*5)
    const m=Math.max(1,Math.round(n/6))
    for(let j=0;j<m;j++){const u=(j+.5)/m-.5;jardin.mata(x+u*.95,z+.16*sin(j*2.7+x),.86,.62+.10*sin(j*3+z),['#6f8f3f','#64853a','#7b9a45'][j%3],{y:y-.05,flores:20,petalos:LANTANA,flor:.72})}
  }
  poly([[316.364,410.84],[325.813,409.16],[326.003,413.481],[323.06,414.37],[317.011,413.19]],'#e4c799',.14)
  const bank=[[325.528,409.16],[343.191,410.73],[342.07,415.1],[339.97,417.17],[335.8,417.257],[331.04,416.813],[328.61,416.145],[326.813,415.236],[325.169,414.082],[324.66,412.113],[324.731,410.273]]
  poly(bank,'#96a656',.154)
  for(let i=2;i<bank.length;i++)line(v(bank[i-1][0],.159,bank[i-1][1]),v(bank[i][0],.159,bank[i][1]),.081,.067,'#d7c39e')
  for(let j=0;j<226;j++){
    const x=325.89+rnd()*14.1,z=410.032+rnd()*4.32
    const l=.053+.071*rnd()
    face(pick(green),v(x,.153,z),v(x+.05,.153,z+.04),v(x+.026,.157+l,z+.025))
  }
  for(let i=0;i<35;i++){
    const x=313.38+i*.915,z=443.88-Math.max(0,x-337)*.94
    pick(green)
    // Pitosporos de la foto 101: un frente espeso, más alto por unos sitios que por otros.
    const tono=['#4f7034','#5a7a3a','#476831','#53743a'][(i*5)%4],u=i+1<35?x+.915:x+.8,w=443.88-Math.max(0,u-337)*.94
    if(i%2===0)jardin.seto(x-.3,z,u+.9,w,1.16+.20*sin(i*.83),1.30,{y:.02,tonos:[tono]})
    if(i%3===1)jardin.mata(x,z+.16*sin(i*2.3),1.75+.35*sin(i*1.7),1.42+.22*sin(i*1.31),tono,{y:.02,a:i*1.9})
  }
  // Rodal de hierba con el borde irregular que deja la solera.
  function cesped(x,z,rx,rz){
    const borde=(q,k)=>k*(1+.055*sin(q*3+x)+.04*sin(q*7+z)),aro=(k,n=40)=>Array.from({length:n},(_,i)=>{const q=i*TAU/n;return [x+cos(q)*rx*borde(q,k),z+sin(q)*rz*borde(q,k)]})
    poly(aro(1),'#93a75a',.153)
    for(let i=0,n=Math.round((rx+rz)*21);i<n;i++){const q=i*TAU/n+.03*sin(i*7),k=.965+.05*sin(i*3.7);jardin.hierba(x+cos(q)*rx*borde(q,k),z+sin(q)*rz*borde(q,k),.062+.045*((i*5)%7)/6,{y:.146,c:['#a3bf62','#b1cb6e','#98b459'][i%3]})}
  }
  // Palmeras bajas del jardín de la foto 101.
  for(let [x,z,r,d] of [[321.702,415.022,2.423,1.244],[332.4,437.073,1.86,1.326],[337.68,425.35,1.524,3.208],[308.3,417,1.91,1.713],[278.63,412.505,1.362,1.524],[284.04,432.44,2.769,1.77]]){
    cesped(x,z,r,d)
  }
  for(const params of [[320.941,.152,415.02,1.02,1.83],[322.141,.152,415.144,.69,1.39,'abanico'],
    [332.32,.137,437.058,1.644,2.145],[333.127,.137,436.62,.889,1.317,'abanico'],
    [336.97,.116,424.741,1.382,2.177],[337.67,.116,426.698,.977,1.237,'abanico'],
    [307.85,.165,416.703,1.088,1.514,'abanico'],[308.826,.165,417.3,.642,.96,'palmito'],
    [278.3,.156,412.393,1.317,1.691],[308.44,.124,442.876,1.683,1.967],
    [221.245,.124,432.71,1.726,2.511],[245.82,.124,440.429,.991,1.665,'abanico'],
    [341.14,.122,435.974,1.482,1.952],[320.87,.824,426.666,.651,1.293,'palmito']]){
    palm(...params)
  }
  for(const [x,y,z,s] of [[318.169,.59,427.535,.924],[319.259,.596,426.476,.863],[321.757,.668,429.697,.763],[321.896,.632,427.658,.7],[317.938,.49,428.35,.719],
    [288.843,.137,430.483,1.652],[292.828,.16,430.059,1.243],[295.113,.163,430.153,.8],[287.881,.173,433.039,1.65],
    [286.767,.156,424.032,1.092],[287.421,.156,423.943,.943],[288.109,.156,423.681,.867],[283.336,.146,427.475,1.558],[284.958,.157,431.859,1.183]])yucca(x,y,z,s)
  for(const [x,z] of [[285.84,429.777],[287.415,429.387],[285.841,427.02],[288.126,430.249],[293.932,430.209],[284.365,428.264],[285.817,424.147]])flowers(x,.158,z,13)
  for(const [x,z,r,h] of [[284.316,427.666,1.299,.918],[285.179,428.494,1.412,1.11],[285.451,427.85,1.391,.765],[287.36,430.017,1.22,1.267],[286.17,429.63,1.1,.894],[283.114,425.573,1.556,1.242],[283.889,426.42,1.312,1.545],[286.139,423.319,1.286,1.131],[287.927,423.252,1.013,.765],[287.192,422.556,.68,.783],[283.13,424.713,.851,1.14],[283.86,423.887,.794,.81]]){
    rock(x,.17+h*.46,z,r,h,r*.88)
    wall(x,z,r*.648,r*.69,0,h)
  }
  for(const [x,z,r,h] of [[298.273,432.19,.816,.693],[298.166,431.514,.659,.573],[298.736,433.128,.523,.46],[294.914,435.032,.982,.723]]) {
    rock(x,.334,z,r,h,r)
    yucca(x+.27,.199,z+.266,r+.18)
  }
  flowers(298.54,.199,431.183,8)
  flowers(295.317,.173,435.251,12)
  // Volumen bajo con franja horizontal y plantas en cubierta, visible
  // detrás del tobogán en el folleto. No se le asigna un uso concreto.
  b(284.79,1.217,436.205,3.226,2.248,2.893,'#e1cfb5')
  b(284.79,2.385,436.205,3.597,.195,3.081,'#e5d7c1')
  b(284.79,2.476,436.205,3.231,.081,2.685,'#8e7554')
  b(284.72,1.033,434.736,1.111,1.927,.091,'#765d4a')
  b(284.72,1.346,434.663,1.288,.237,.128,ivory)
  for(const s of [-1,1]) {
    b(284.723+s*.624,1.052,434.719,.096,2.011,.124,ivory)
    b(284.79,1.866,436.21+s*1.442,3.219,.27,.078,'#c8af97')
  }
  for(let j=0;j<4;j++)yucca(283.614+j*.78,2.481,435.461,.551+.561*rnd())
  wall(284.79,436.205,3.25,2.94,0,2.57)
  // Los dos paneles de madera clara del rellano.
  b(298.302,1.494,432.963,.127,.502,.698,teak)
  for(const k of [-1,1]) b(298.369,1.52,432.966+k*.124,.029,.333,.077,ivory,0,k*.73)
  finish('palmeras, yucas y rocas')

  // Boyas de separación. Ducha metálica, farolas globulares y papeleras de aro.
  const buoyA=v(289.046,.224,423.038),buoyB=v(302.781,.224,423.391)
  bar(buoyA,buoyB,.018,ivory)
  for(let j=0;j<19;j++){
    const u=buoyA.clone().lerp(buoyB,j/18)
    obj(globo,u.x,.224,u.z,.158,.172,.158,j%3===1?'#e2574a':ivory)
  }
  for(const [x,z] of [[340,439.51],[331.54,442.27],[321.75,442.67],[312.427,443.343],[304.68,442.762],[290.448,443.107],[273.331,442.02],[253.233,441.961],[229.35,442.673],[345.489,422.784],[330.917,410.778],[263.43,411.653]]){
    post(x,z,.111,3.047,.069,iron)
    obj(disc,x,3.175,z,.177,.184,.174,steel)
    obj(globo,x,3.383,z,.42,.42,.42,'#f3f2e2')
    wall(x,z,.086,.086,0,3.452)
  }

  for(const [x,z] of [[325.396,411.785],[343.8,426.939],[336.392,440.25],[281.265,411.534],[230.855,424.491],[230.61,442.072],[275.625,431.842]]){
    post(x+.172,z,.122,.779,.045,steel)
    obj(new T.CylinderGeometry(.164,.164,.613,9),x,.477,z,1,1,1,'#167561',.06,0,.056)
    obj(disc,x,.819,z,.382,.054,.382,'#1a6957')
    obj(new T.CylinderGeometry(.088,.184,.068,12),x,.874,z,1,1,1,steel)
    b(x,.943,z,.093,.027,.03,iron)
    for(let j=0;j<5;j++){
      const a=j*TAU/5,p=(t,y,r)=>v(x+r*cos(t),y,z+r*sin(t))
      face('#186150',p(a-.26,.791,.164),p(a+.26,.794,.164),p(a-.49,.165,.196))
    }
    wall(x,z,.366,.366,0,1.07)
  }
  for(const [x,z,a] of duchasAgua){
    b(x,.154,z,.936,.034,1.476,'#d0b468',a)
    b(x,.167,z,.791,.032,1.325,'#deccab',a)
    post(x,z,.155,2.066,.055,steel)
    b(x,.187,z+.392,.15,.043,.15,iron)
    for(const s of [-1,1]){
      bar(v(x,2.105,z),v(x+.134*s,2.226,z),.038,steel)
      obj(cy,x+s*.146,2.199,z,.127,.067,.124,iron,0,0,s*.619)
    }
    b(x,.174,z+.178,.105,.021,.081,iron)
    b(x,.173,z+.195,.119,.022,.104,steel)
    wall(x,z,.109,.109,0,2.597)
  }
  finish('duchas de pie, papeleras y luminarias')
  const recinto=solana(scene,{v,b,cy,disc,post,bar,obj,face,finish,palm,flowers,cesped,jardin,wall})
  jardin.plantar(scene,formas,'Jardines de la piscina')
  // Sólo las gotas de la salida y el agua que desciende por el canal.
  // El agua de los vasos se renderiza una única vez, en ambiente.js.
  const strokes=new T.BufferGeometry(),nTraces=35,nFoam=64
  const lines=new T.BufferAttribute(new Float32Array(6*(nTraces+nFoam)),3).setUsage(T.DynamicDrawUsage)
  strokes.setAttribute('position',lines)
  const spray=new T.LineSegments(strokes,new T.LineBasicMaterial({color:'#e4fffd',transparent:true,opacity:.807,depthWrite:false}))
  spray.name='Agua del tobogán'
  spray.frustumCulled=false
  scene.add(spray)
  const lookup=Array.from({length:201},(_,i)=>section(i/200))
  function update(t,dt,camera,p){
    if(camera?.position) {
      recinto.tick(t,camera)
      for(const m of parts)m.visible=m.geometry.boundingSphere.center.distanceTo(camera.position)<m.geometry.boundingSphere.radius+197
      spray.visible=Math.hypot(camera.position.x-289,camera.position.z-425)<74
    }
    if(!spray.visible)return
    for(let i=0;i<nTraces;i++){
      const progress=(t*.217+i*.6193)%1
      for(let k=0;k<2;k++){
        const f=clamp(progress+.0047*k,0,.99997)*200,m=floor(f),a=lookup[m],d=lookup[m+1]
        const off=.259*sin(i*3.79)
        V.copy(a.p).lerp(d.p,f-m).addScaledVector(a.side,off)
        lines.setXYZ(i*2+k,V.x,V.y+.021+.41*off*off,V.z)
      }
    }
    for(let i=0;i<nFoam;i++) {
      const t0=(t*2.56+i*.371)%1
      for(let k=0;k<2;k++){
        const u=Math.min(1,t0+k*.12),rise=.184+.11*sin(i*4.9)
        const x=289.963+u*(.87+.34*sin(i*.36)),z=422+(.263+.31*u)*sin(i*3.558)
        lines.setXYZ((nTraces+i)*2+k,x,.315+rise*u-(rise+.115)*u*u,z)
      }
    }
    lines.needsUpdate=true
  }
  return {walls,update,escaleras,...recinto}
}
