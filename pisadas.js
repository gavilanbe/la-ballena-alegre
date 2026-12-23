import {cota} from './relieve.js'
import {frente} from "./brisa.js"
import * as T from 'three'
import {esTierraN5} from './n5.js'
import {firme,dist,forest,poolOutline,vans,cabins,buildings,tents} from './model.js'
import {floorAt,coast} from './fisica.js'
import {enArena} from './parques.js'
import {OLA,GRANDE,altura} from './oleaje.js'
import {hierbaEn} from './prado.js'

const {PI,sin,cos,abs,min,max,sqrt,floor,atan2}=Math, tau=2*PI
const clip=x=>max(0,min(1,x))
const smooth=x=>x*x*(3-2*x)
const DRY=1,PINE=2,SAND=3,WET=4,LITTER=5,STRAW=6
// Consultar solo las líneas y las copas cercanas al apoyo. El firme más alto
// es el que realmente se ve en un cruce (tierra, losa o aglomerado).
function terreno(){
  const roads=new Map(),trees=new Map(),covers=new Map()
  function index(map,a,b,u,v,q){
    for(let i=floor(a/10);i<=floor(u/10);i++)for(let j=floor(b/10);j<=floor(v/10);j++){
      const k=i+j*1024
      if(!map.has(k))map.set(k,[])
      map.get(k).push(q)
    }
  }
  for(const f of firme){
    const [a,b,r]=f
    index(roads,min(a[0],b[0])-r,min(a[1],b[1])-r,max(a[0],b[0])+r,max(a[1],b[1])+r,f)
  }
  for(const [x,z,r] of forest){
    if(r<1.6)continue
    let d=r+2.25
    index(trees,x-d,z-d,x+d,z+d,[x,z,d*d])
  }
  function block(x,z,w,d,a=0){
    const m=Math.hypot(w,d)*.51
    index(covers,x-m,z-m,x+m,z+m,[x,z,w*.5,d*.5,cos(a),sin(a)])
  }
  for(const b of buildings)block(...b)
  for(const b of tents)block(...b)
  for(const b of cabins)block(...b)
  for(const [x,z,a] of vans)block(x,z,6.17,6.12,a)
  // El pavimento de estos espacios se dibuja encima del suelo original.
  for(const b of [[140.6,186,7,28,.09],[142,209,7.7,15.4],[110.65,184.56,11.06,8.48,-.118],[203,196,89,51],[244,209,29,39],[245,248,27,34],[188,158,24,16],[141,292,26,18,-.11],[241,362,22,12],[215,386,11,34],[270,387,29,16],[580,327,23,21],[587,347,16,16],[172,421,9,10],[312.9,390.6,9,10,-.43]])block(...b)
  return (x,z)=>{
    const y=floorAt(x,z)-cota(x,z)
    if(esTierraN5(x,z))return DRY
    if(enArena(x,z))return SAND
    if(z>457){
      if(y>-.038||x<43||x>621||z>510&&abs(x-159.55)<5.35)return 0
      if(z<472&&min(abs(x-153),abs(x-220),abs(x-289),abs(x-387),abs(x-457),abs(x-547))<1.18)return 0
      const d=z-coast(x)
      return d>-.57?WET:SAND
    }
    if(z>455||z<0||y>.0755||y<-.048)return 0
    const k=floor(x/10)+floor(z/10)*1024
    let a=covers.get(k)
    if(a)for(let i=0;i<a.length;i++){
      const q=a[i],dx=x-q[0],dz=z-q[1]
      if(abs(dx*q[4]+dz*q[5])<q[2]&&abs(dz*q[4]-dx*q[5])<q[3])return 0
    }
    let h=0
    a=roads.get(k)
    if(a)for(let i=0;i<a.length;i++){
      let f=a[i]
      if(f[3]>h&&dist(x,z,f[0],f[1])<f[2]+.03)h=f[3]
    }
    if(h>.054)return 0
    if(!h&&hierbaEn(x,z)>.22)return STRAW
    a=trees.get(k)
    if(a&&x>30&&x<563&&z>149&&z<354)for(let i=0;i<a.length;i++){
      let v=a[i],dx=x-v[0],dz=z-v[1]
      // En pasos de firme incierto se mueve la pinaza, sin inventar polvo.
      if(dx*dx+dz*dz<v[2]&&(h||y<=.014))return h===.043?LITTER:PINE
    }
    return h===.053?DRY:0
  }
}

// Una sola lámina de transparencias. La huella tiene arco medial, puntera,
// tacos, surcos en espiga y una arista clara en el lado levantado de la arena.
function atlas(){
  const cv=document.createElement('canvas'),c=cv.getContext('2d')
  cv.width=512;cv.height=256
  const sole=new Path2D('M57 16 C81 11 109 31 113 69 C117 99 104 119 103 145 C102 170 113 184 104 213 Q95 240 65 239 Q28 240 25 212 C21 193 35 169 32 148 C28 120 12 105 13 74 C14 42 26 21 57 16Z')
  c.save()
  c.shadowBlur=6;c.shadowOffsetY=3;c.shadowColor='#81532d99';c.fillStyle='#b78454';c.fill(sole)
  c.shadowBlur=0;c.shadowColor='transparent'
  c.lineWidth=7;c.strokeStyle='#ffebba';c.stroke(sole)
  c.clip(sole)
  let g=c.createLinearGradient(0,0,49,222);g.addColorStop(0,'#705135');g.addColorStop(.64,'#b98e62');g.addColorStop(1,'#886345')
  c.fillStyle=g;c.fillRect(0,0,128,256)
  c.lineWidth=8;c.strokeStyle='#624730';c.stroke(sole)
  c.strokeStyle='#e2b987';c.lineWidth=6;c.lineCap='round'
  for(let i=0;i<7;i++){
    let y=i*16+19
    c.beginPath();c.moveTo(20,y);c.lineTo(59,y+13);c.lineTo(107,y-1);c.stroke()
  }
  c.beginPath();c.moveTo(50,22);c.lineTo(65,118);c.stroke()
  c.beginPath();c.ellipse(69,145,23,17,.14,0,tau);c.stroke()
  for(let y=172;y<=219;y+=15)for(let x=28;x<108;x+=19){
    c.beginPath();c.moveTo(x,y);c.lineTo(x+10,y-4);c.stroke()
  }
  for(let i=0;i<320;i++)c.clearRect((i*71)%116,(i*i*73.87)%246,1+i%3,2)
  c.restore()
  // El polvo gana volumen por expansión y deriva, sin la silueta de un plano.
  c.save();c.translate(192,64)
  for(let i=0;i<8;i++){
    const x=i?cos(i*2.39)*25:0,y=i?sin(i*2.39)*20:0
    let g=c.createRadialGradient(x,y,0,x,y,i?32:55)
    g.addColorStop(0,'rgba(255,255,255,.82)');g.addColorStop(.54,'rgba(255,255,255,.47)');g.addColorStop(1,'rgba(255,255,255,0)')
    c.fillStyle=g;c.fillRect(-64,-64,128,128)
  }
  c.restore()
  const fill=(d,k)=>{c.fillStyle=k;c.fill(new Path2D(d))}
  fill('M151 202 L163 158 L205 145 L236 178 L215 221 L172 231 Z','#fff')
  fill('M151 202 L189 181 L236 178 L215 221 L172 231 Z','#ded4bf')
  fill('M271 63 Q305 34 370 65 Q311 89 271 63 Z','#fff')
  fill('M271 63 Q311 60 370 65 Q311 89 271 63Z','#deca99')
  fill('M270 195 Q310 185 369 191 Q313 199 270 195Z','#fff')
  fill('M447 12 C456 29 485 51 483 77 C480 121 414 121 414 78 Q415 54 447 12 Z','#9cdeed')
  fill('M447 12 C455 31 475 50 473 71 C471 101 415 105 415 73 Q415 54 447 12Z','#edfdfd')
  fill('M435 45 Q459 27 449 55 Q432 82 425 67 Q425 58 435 45Z','#fff')
  fill('M448 137 Q455 185 493 194 Q455 196 448 244 Q441 199 400 194 Q441 184 448 137Z','#fff')
  const tex=new T.CanvasTexture(cv)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}

// Máscara de las orillas de los vasos. Impide que las ondas suban al bordillo.
function vasos(){
  const cv=document.createElement('canvas'),c=cv.getContext('2d')
  cv.width=1024;cv.height=384
  c.scale(10,10);c.translate(-236,-409)
  c.fillStyle='#fff'
  c.beginPath()
  for(let i=0;i<poolOutline.length;i++)c.lineTo(poolOutline[i][0],poolOutline[i][1])
  c.closePath();c.fill()
  c.beginPath();c.arc(296,421.6,7.15,0,tau);c.fill()
  for(let [x,z,w,d] of [[263.25,421.55,25,12.4],[242,420.5,6.6,6.75]]){
    c.save();c.translate(x,z);c.rotate(-.062);c.fillRect(.04-w/2,.04-d/2,w-.08,d-.08);c.restore()
  }
  const tex=new T.CanvasTexture(cv);tex.flipY=false
  return tex
}

// Una llamada para la arena y las partículas, otra para las cintas de agua.
// Geometría intercalada con capacidad fija, sin crear objetos durante el paso.
function batch(scene,name,slots,water,uniforms){
  const stride=11,buf=new Float32Array(slots*4*stride),idx=new Uint16Array(slots*6)
  const data=new T.InterleavedBuffer(buf,stride).setUsage(T.DynamicDrawUsage)
  for(let i=0;i<slots;i++){
    const n=i*6,v=i*4
    idx[n]=v;idx[n+1]=v+1;idx[n+2]=v+2;idx[n+3]=v;idx[n+4]=v+2;idx[n+5]=v+3
  }
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(idx,1))
  for(let [key,size,off] of [['position',3,0],['delta',2,3],['uv',2,5],['ink',4,7]])g.setAttribute(key,new T.InterleavedBufferAttribute(data,size,off))
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    defines:water?{SURF:1}:{},
    vertexShader:`
      attribute vec2 delta;
      attribute vec4 ink;
      uniform float clockS;
      varying vec4 tint;
      varying vec2 coord;
      varying vec2 detail;
      ${OLA}
      void main(){
        vec3 p=position;
        tint=ink;
        #ifdef SURF
          coord=vec2(-1.);
          detail=uv;
          if(p.z>470.){
            float d=delta.x;
            p.y+=-.039+olaMar(p.x,d,clockS);
            tint.a*=smoothstep(-1.25,0.,d);
          }else{
            p.y+=.189;
            coord=(p.xz-vec2(236.,409.))/vec2(102.4,38.4);
          }
        #else
          coord=uv;
        #endif
        vec4 v=modelViewMatrix*vec4(p,1.);
        #ifndef SURF
          v.xy+=delta;
          // Lo que salta hacia la cámara se apaga antes de darle.
          if(delta.x!=0.||delta.y!=0.)tint.a*=smoothstep(.5,1.4,-v.z);
        #endif
        tint.a*=1.-smoothstep(30.,55.,-v.z);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      uniform sampler2D stamp;
      uniform sampler2D pools;
      uniform float warmth,clockS;
      varying vec4 tint;
      varying vec2 coord;
      varying vec2 detail;
      void main(){
        vec4 c=tint;
        #ifdef SURF
          if(coord.x>=0.)c.a*=texture2D(pools,coord).a;
          if(detail.x>3.5){
            // El cerco de quien se baña: dos rizos finos junto al cuerpo. Un disco lleno blanquearía lo que hay bajo el agua.
            vec2 q=detail-vec2(4.5,.5);float d=length(q),g=atan(q.y,q.x),o=.016*sin(g*3.+clockS*1.7)+.011*sin(g*7.-clockS*2.3);
            c.a*=max(smoothstep(.036,.006,abs(d-.350+o)),.55*smoothstep(.028,.004,abs(d-.445-o*.8)))+.07*(1.-smoothstep(.30,.5,d));
          }else if(detail.x>1.){
            float d=distance(detail,vec2(2.5,.5));
            c.a*=(1.-smoothstep(.18,.5,d))*(.76+.24*smoothstep(.03,.19,d));
          }
        #else
          c*=texture2D(stamp,coord);
        #endif
        if(c.a<.004)discard;
        c.rgb*=mix(vec3(1.),vec3(1.,.72,.60),warmth);
        gl_FragColor=c;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(g,mat)
  mesh.frustumCulled=false;mesh.visible=false;mesh.name=name;mesh.renderOrder=water?3:4
  scene.add(mesh)
  const range={start:0,count:0}
  let n=0
  function vertex(x,y,z,dx,dz,u,v,c,a){
    buf[n++]=x;buf[n++]=y;buf[n++]=z;buf[n++]=dx;buf[n++]=dz;buf[n++]=u;buf[n++]=v
    buf[n++]=c.r;buf[n++]=c.g;buf[n++]=c.b;buf[n++]=a
  }
  function flush(){
    mesh.visible=n>0
    if(n){
      range.count=n
      data.updateRanges[0]=range
      data.needsUpdate=true;g.setDrawRange(0,n*6/(stride*4))
    }
    n=0
  }
  return {vertex,flush}
}

let sello=null,orillas=null
// `corro`: para la gente del agua, un juego propio con más ondas y más gotas, y sin huellas.
export function crearPisadas(scene,{corro=false}={}){
  const material=corro?null:terreno()
  const uniforms={clockS:{value:0},olaGrande:GRANDE,warmth:{value:0},stamp:{value:sello||(sello=atlas())},pools:{value:orillas||(orillas=vasos())}}
  const sprites=batch(scene,corro?'Bañistas · gotas':'Rastro · suelas, pinaza y gotas',corro?260:164,false,uniforms)
  const waves=batch(scene,corro?'Bañistas · ondas':'Rastro · ondas y estela',corro?3200:1540,true,uniforms)
  const V=sprites.vertex,W=waves.vertex
  const colors=['#ffffff','#f9e4b7','#d7ad77','#b88955','#a98b4e','#70964e','#ecd4a0','#fffde8','#d8fcff','#83d9e3','#e5c074','#efd79a','#cda963'].map(c=>new T.Color(c))
  const white=colors[0],foam=colors[8]
  const feet=Array.from({length:corro?0:34},()=>({x:0,z:0,a:0,s:1,life:0,max:0}))
  const bits=Array.from({length:corro?250:120},()=>({x:0,y:0,z:0,a:0,turn:0,w:0,h:0,vx:0,vy:0,vz:0,base:0,alpha:0,kind:0,color:white,life:0,max:0}))
  const rings=Array.from({length:corro?36:14},()=>({x:0,z:0,life:0,max:0,r:0,v:0,seed:0,power:0,crest:0}))
  const wake=Array.from({length:corro?0:22},()=>({x:0,z:0,u:0,v:0,life:0,f:0,seed:0}))
  let random=9817
  const rand=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296)
  let previousStroke=null
  let f=0,b=0,r=0,w=0,stroke=0,idle=0,churn=0,drag=0,side=1,lastX=0,lastY=0,lastZ=0,lastVy=0,active=false,wet=false
  const distCoast=(x,z)=>z<470?0:z-coast(x)
  function waterY(x,z,t){
    if(z<470)return .18
    return altura(x,z-coast(x),t)
  }
  function reset(){
    for(let i=0;i<feet.length;i++)feet[i].life=0
    for(let i=0;i<bits.length;i++)bits[i].life=0
    for(let i=0;i<rings.length;i++)rings[i].life=0
    for(let i=0;i<wake.length;i++)wake[i].life=0
    stroke=idle=churn=drag=lastVy=0;side=1;previousStroke=null
    sprites.flush();waves.flush()
  }
  function print(x,z,a,s){
    if(f>0){
      const last=feet[(f-1)%feet.length]
      if(last.life>0&&(last.x-x)**2+(last.z-z)**2<.041)return
    }
    let q=feet[f++%feet.length]
    q.x=x;q.z=z;q.a=a+.042*s;q.s=s
    let d=coast(x)-z
    q.life=q.max=1.92+Math.min(1,d*d*.057)*(8.42+rand()*2.2)
  }
  function tracks(dt,t){
    for(let i=0;i<feet.length;i++){
      const q=feet[i]
      if(q.life<=0||(q.life-=dt)<=0)continue
      const x=q.x,z=q.z,s=sin(q.a),c=cos(q.a),y=-.046
      const d=coast(x)-z
      if(d<3.12&&frente(x,-d,t)>-.071)q.life=min(q.life,.28)
      const opacity=.61*smooth(clip(q.life/(q.max*.47)))
      const u=.097*q.s,v=.17
      const Y=d<4.1?-.019:y
      V(x-c*u-s*v,Y,z+s*u-c*v,0,0,0,0,white,opacity)
      V(x+c*u-s*v,Y,z-s*u-c*v,0,0,.25,0,white,opacity)
      V(x+c*u+s*v,Y,z-s*u+c*v,0,0,.25,1,white,opacity)
      V(x-c*u+s*v,Y,z+s*u+c*v,0,0,0,1,white,opacity)
    }
  }
  // 0 polvo, 1 grano, 2 brizna, 3 aguja de pino, 4 gota, 5 reflejo.
  function particle(k,x,y,z,vx,vy,vz,size,lifetime,color,opacity){
    const q=bits[b++%bits.length]
    q.kind=k;q.x=x;q.y=q.base=y;q.z=z;q.vx=vx;q.vy=vy;q.vz=vz
    q.w=size;q.h=k===2?size*.51:k===3?size*.35:size
    q.a=k===4?(rand()-.5)*1.26:rand()*tau;q.turn=k===4?(rand()-.5)*5:(rand()-.5)*(k===0?2:24)
    q.life=q.max=lifetime;q.alpha=opacity;q.color=colors[color]
  }
  function loose(x,z,a,s,soil,intensity,slide=false,impact=false){
    if(!soil||soil===WET)return
    // En el prado saltan pajitas, y nada de polvo.
    if(soil===STRAW){
      const y=floorAt(x,z)+.05,v=.5+intensity*1.2
      for(let n=impact?10:slide?2:1+floor(intensity*4.4+rand()*.6);n--;){
        const q=impact?rand()*tau:a+PI-.6*s+(rand()-.5)*2.4,w=(.25+rand()*.8)*v
        particle(3,x+.07*sin(q),y+rand()*.06,z+.07*cos(q),sin(q)*w,.5+rand()*.95*v,cos(q)*w,.085+rand()*.075,.42+rand()*.24,11+floor(rand()*2),.95)
      }
      return
    }
    const sand=soil===SAND,pine=soil===PINE
    let y=floorAt(x,z)+.038,v=.73+intensity*1.53
    let n=impact?9+floor(intensity*11):slide?3:2+floor(intensity*4)
    if(soil===LITTER)n=Math.ceil(n*.58)
    for(let j=0;j<n;j++){
      const angle=impact?rand()*tau:a+PI-.46*s+(rand()-.5)*1.71
      let k=soil===LITTER||pine&&rand()<.52?(rand()<.79?3:2):1
      const speed=(.38+rand()*.83)*v
      particle(k,x+.04*sin(angle),y,z+.04*cos(angle),sin(angle)*speed,.34+rand()*.88*v,cos(angle)*speed,
        k===1?.024+rand()*.033:k===3?.148+rand()*.067:.082+rand()*.053,
        .47+rand()*.19,k===1?(sand?rand()<.5?6:2:rand()<.5?3:4):k===3?3:rand()<.46?4:5,.94)
    }
    if(soil===LITTER||!impact&&intensity<.13)return
    for(let j=0;j<(impact?5:1);j++){
      let angle=impact?j*tau/5:a+PI-.42*s
      particle(0,x,y+.032,z,sin(angle)*v*.59,.37+rand()*.33,cos(angle)*v*.59,
        .252+.24*intensity,.28+.18*intensity,sand?1:6,(sand?.57:.55)*(.64+.36*intensity))
    }
  }
  function ripple(x,z,radius,rate,lifetime,power,crest=0){
    const q=rings[r++%rings.length]
    q.x=x;q.z=z;q.r=radius;q.v=rate;q.life=q.max=lifetime;q.power=power;q.crest=crest;q.seed=rand()*tau
  }
  function spray(x,z,t,k,n,heading=0,fan=tau){
    const y=waterY(x,z,t)+.024
    for(let j=0;j<n;j++){
      const a=heading+((j+rand())/n-.5)*fan,s=(.36+rand()*1.54)*(.46+k)
      const u=sin(a),v=cos(a),vy=(.73+rand()*1.67)*(.62+k)
      let size=(.041+.071*rand())*(.72+k*.31)
      const reach=k>.65?.28:.076
      particle(4,x+reach*u,y,z+reach*v,u*s,vy,v*s,size,vy*.20+.018,rand()>.42?0:8,.95)
      if(j%5===1)particle(5,x+.07*u,y+.18,z+.07*v,s*u,vy*.81,s*v,size*1.01,.22,7,.93)
    }
  }
  function particles(dt,t){
    for(let i=0;i<bits.length;i++){
      const q=bits[i],k=q.kind
      if(q.life<=0)continue
      q.life-=dt
      const prev=q.vy
      q.a+=q.turn*dt
      if(k===0){q.vx*=1-dt*3;q.vz*=1-dt*3;q.vy*=1-dt*2}
      else q.vy-=(k===3||k===2?6.6:10)*dt
      q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=(prev+q.vy)*.5*dt
      const x=q.x,z=q.z
      if(q.life<=0||q.y<q.base-.026&&q.vy<0){
        if(k===4&&i%6===0&&abs(q.base-waterY(x,z,t))<.18)ripple(x,z,.035,.54,.35,.425)
        q.life=0;continue
      }
      let f=q.life/q.max
      let zoom=k===0?.34+1.19*(1-f):k===4?.65+f*.27:k===5?sin(f*PI):.67+.33*f
      let alpha=q.alpha*(k===0?4*f*(1-f)*f:k===5?sin(f*PI):clip(f*5))
      let co=cos(q.a),si=sin(q.a),xx=co*q.w*zoom*.5,xy=si*q.w*zoom*.5
      let yx=-si*q.h*zoom*.5,yy=co*q.h*zoom*.5
      const u=(1+(k>>1))*.25,v=k%2?0:.5
      V(x,q.y,z,-xx-yx,-xy-yy,u,v,q.color,alpha)
      V(x,q.y,z,xx-yx,xy-yy,u+.25,v,q.color,alpha)
      V(x,q.y,z,xx+yx,xy+yy,u+.25,v+.5,q.color,alpha)
      V(x,q.y,z,-xx+yx,-xy+yy,u,v+.5,q.color,alpha)
    }
  }
  // Romper la simetría de las ondas sin ruido temporal: cada frente conserva
  // su dibujo mientras aumenta el radio y pierde altura.
  const N=32,cs=new Float32Array(N+1),sn=new Float32Array(N+1)
  for(let i=0;i<=N;i++){cs[i]=cos(i*tau/N);sn[i]=sin(i*tau/N)}
  function waveVertex(x,z,y,c,a){W(x,y,z,distCoast(x,z),0,0,0,c,a)}
  // `u`: 2, una burbuja; 4, el cerco de alguien.
  function froth(x,z,radius,opacity,y=0,u=2){
    const R=radius
    const d=distCoast(x,z)
    W(x-R,y,z-R,d-R,0,u,0,white,opacity)
    W(x+R,y,z-R,d-R,0,u+1,0,white,opacity)
    W(x+R,y,z+R,d+R,0,u+1,1,white,opacity)
    W(x-R,y,z+R,d+R,0,u,1,white,opacity)
  }
  function ringsAt(dt,t){
    for(let i=0;i<rings.length;i++){
      const q=rings[i]
      if(q.life<=0||(q.life-=dt)<=0)continue
      const age=q.max-q.life,k=age/q.max
      const r=q.r+q.v*age*(1-.37*k),a=q.power*(1-k)*(1-k*.27)
      const width=.021+.067*a+.013*k,crest=q.crest*sin(PI*clip(age/.355))
      let ax,az,bx,bz,last,prev
      for(let j=0;j<=N;j++){
        const s=j*tau/N
        const shape=sin(s*4+q.seed)+.5*sin(s*9-q.seed)
        const n=.5+.5*cos(s*5+q.seed+t*2.7)
        const h=crest*(.082+.52*n*n+.105*(1+sin(s*7+q.seed)))
        const strength=a*(.54+.46*n)*(.15+.85*smooth(clip((shape+1.21)*1.6)))
        const l=r*(1+shape*.033),L=l+width*(.58+.59*n)
        const X=q.x+l*cs[j],Z=q.z+l*sn[j]
        const U=q.x+L*cs[j],V=q.z+L*sn[j]
        if(j){
          waveVertex(ax,az,0,foam,last*.28)
          waveVertex(X,Z,0,foam,strength*.28)
          waveVertex(U,V,.003,white,strength)
          waveVertex(bx,bz,.003,white,last)
          if(crest>.018){
            // Dos aristas en la lámina de agua para el labio curvo.
            let px=bx+prev*.14*cs[j-1],pz=bz+prev*.14*sn[j-1]
            let hx=U+h*.14*cs[j],hz=V+h*.14*sn[j]
            const TX=U+h*.51*cs[j],TZ=V+h*.51*sn[j]
            const ht=h*.66,pt=prev*.66
            waveVertex(bx,bz,.004,colors[9],.35*a)
            waveVertex(U,V,.004,colors[9],.35*a)
            waveVertex(hx,hz,ht,foam,.65*a)
            waveVertex(px,pz,pt,foam,.65*a)
            waveVertex(px,pz,pt,foam,.65*a)
            waveVertex(hx,hz,ht,foam,.65*a)
            waveVertex(TX,TZ,h,white,.95*a)
            waveVertex(bx+prev*.51*cs[j-1],bz+prev*.51*sn[j-1],prev,white,.95*a)
            if(j%2)froth(TX,TZ,.035+.037*n,.91*a,h+.012)
          }else if(j%5===0&&q.power>.52&&k<.52){
            froth(X-.062*cs[j],Z-.062*sn[j],.022+.033*n,.72*a)
          }
        }
        ax=X;az=Z;bx=U;bz=V;last=strength;prev=h
      }
    }
  }
  function trail(x,z,u,v,f){
    const q=wake[w++%wake.length];q.seed=rand()*tau
    q.x=x;q.z=z;q.u=u;q.v=v;q.life=1.27;q.f=f
  }
  function trailAt(dt,t){
    for(let i=0;i<wake.length;i++)wake[i].life-=dt
    // Las ondas ya emitidas quedan ancladas en el agua, incluso al girar.
    for(let d=-1;d<=1;d+=2)for(let band=0;band<2;band++){
      let AX,AZ,BX,BZ,last,q0
      for(let i=0;i<wake.length;i++){
        const q=wake[(w+wake.length*2-1-i)%wake.length]
        if(q.life<=0)break
        let k=1-q.life/1.27
        let chop=sin(k*18+t*1.8+d*1.52),jitter=sin(q.seed+1.2*k+d)
        let alpha=(band?.38:.86)*(1-k)*q.f*smooth(clip(k*16))
        alpha*=band?smooth(clip((chop+.39)*1.3)):.69+.26*jitter+.11*chop
        const l=.195+.764*k+.044*chop+.017*jitter-(band?.176:0)
        const width=(band?.163:.084)*(1-k*.68)*(.94+.28*chop-.25*jitter)
        const x=q.x+q.v*d*l,z=q.z-q.u*d*l
        const X=x+q.v*d*width,Z=z-q.u*d*width
        if(i&&q.u*q0.u+q.v*q0.v>.62&&(q.x-q0.x)**2+(q.z-q0.z)**2<.39){
          waveVertex(AX,AZ,.001,foam,.25*last);waveVertex(x,z,.001,foam,.25*alpha)
          waveVertex(X,Z,.002,white,alpha);waveVertex(BX,BZ,.002,white,last)
        }
        if(!band&&k<.78){
          const l=.087+.135*jitter
          froth(X+q.v*d*l,Z-q.u*d*l,.029+.023*(1-jitter),alpha*.73)
          if(k<.52){
            const r=.119*sin(q.seed+t*1.63)
            const x1=q.x+q.v*d*.103+r,z1=q.z-q.u*d*.103-r
            froth(x1,z1,.048+.031*chop,alpha*.64)
            if(k<.34)froth(x1+.056*jitter,z1-.071*chop,.031+.02*jitter,alpha*.75)
          }
        }
        AX=x;AZ=z;BX=X;BZ=Z;last=alpha;q0=q
      }
    }
  }
  function splash(x,z,t,power){
    ripple(x,z,.24,1.51+power*.62,1.04+power*.27,.94,.25+power*.48)
    ripple(x,z,.15,1.15+power*.52,1.43,.67)
    spray(x,z,t,.34+power*.8,13+floor(power*19))
  }
  function ocultar(){
    active=false;wet=false;reset()
  }
  if(corro)return {
    onda:ripple,gotas:spray,chapuzon:splash,altura:waterY,cerco:(x,z,r,a)=>froth(x,z,r,a,0,4),
    avanza(t,dt){uniforms.clockS.value=t;uniforms.warmth.value=scene.fog?clip((.78-scene.fog.color.b)*1.32):0;particles(dt,t);ringsAt(dt,t);waves.flush();sprites.flush()},
    limpia:reset
  }
  function tick(t,dt,p,yaw,state){
    if(state.visible===false){
      if(active)ocultar()
      return
    }
    const x=p.x,z=p.z,y=p.y,swim=!!state.swim,speed=state.speed||0,land=clip(state.land||0),skid=clip(state.skid||0)
    const vx=state.vx||0,vz=state.vz||0,step=state.step
    dt=min(.083,max(0,dt))
    const dx=x-lastX,dz=z-lastZ
    const resetNow=!active||dx*dx+dz*dz>max(2.56,6*speed*speed*dt*dt)||abs(y-lastY)>3
    if(resetNow){reset();active=true;wet=swim}
    if(swim&&state.activa?.type==='slide'&&land>.09){spray(x+.09,z,t,1.2,21,PI*.5,4);ripple(x+.314,z,.32,1.8,1.54,.9)}
    uniforms.clockS.value=t
    uniforms.warmth.value=scene.fog?clip((.78-scene.fog.color.b)*1.32):0
    if(swim){
      if(!wet||land>0){
        splash(x,z,t,max(land,.19,clip(-lastVy/11)))
        idle=.71;churn=.18
      }
      const strength=clip(speed/2.67),dir=speed>.25&&(vx||vz)?atan2(vx,vz):yaw
      const u=sin(dir),v=cos(dir)
      idle-=dt;stroke-=dt;churn-=dt
      if(idle<0){
        ripple(x,z,.246,.576+strength*.38,1.53,.44)
        idle=1.16+rand()*.28
      }
      if(state.nado?.impulso>.5&&churn<=0){
        ripple(x-u*.398,z-v*.398,.16,.86,.54,.79)
        spray(x-u*.424,z-v*.424,t,.716,8,dir+PI,1.676)
        churn=.213
      }
      if(speed>.3){
        let strike=false
        if(state.nado){
          side=state.nado.brazo;strike=!!side
        }else if(Number.isFinite(state.swimPhase)){
          const phase=(state.swimPhase-.29+tau)%tau
          if(previousStroke!=null&&((phase<PI)!==(previousStroke<PI))){
            side=phase<PI?1:-1;strike=true
          }
          previousStroke=phase
        }else if(stroke<=0){
          side=-side;strike=true
          stroke=PI/(2.62+2.78*clip(speed/1.48))
        }
        if(strike){
          const X=state.nado?.x??(x+v*side*.313+u*.391),Z=state.nado?.z??(z-u*side*.313+v*.391)
          ripple(X,Z,.066,.82,.643,.74)
          spray(X,Z,t,.38*strength,3+floor(strength*3),dir+PI-side*.776,1.79)
        }
        if(churn<=0){
          trail(x,z,u,v,strength*(state.nado?.flecha?1-.53*state.nado.flecha:1))
          churn=.066
        }
      }
    }else{
      previousStroke=null
      if(wet&&state.vy>0){spray(x,z,t,.47,8);ripple(x,z,.222,1.3,1,.62)}
      if(state.grounded){
        if(land>.01){
          const soil=material(x,z)
          if(soil===WET)splash(x,z,t,land*.69)
          else if(soil){
            loose(x,z,yaw,1,soil,land,false,true)
            if(soil===SAND)for(let s=-1;s<=1;s+=2){
              const fx=x+cos(yaw)*s*.123,fz=z-sin(yaw)*s*.123
              if(material(fx,fz)===SAND)print(fx,fz,yaw,s)
            }
          }
        }else if(step){
          const soil=material(step.x,step.z)
          const strength=clip(speed/5.75)
          if(soil===WET){
            ripple(step.x,step.z,.052,.83,.68,.77)
            spray(step.x,step.z,t,.28,5,step.angle+PI,3)
          }else if(soil){
            if(soil===SAND)print(step.x,step.z,step.angle,step.side)
            loose(step.x,step.z,step.angle,step.side,soil,strength)
          }
        }
        drag-=dt
        if(skid>.11&&drag<=0&&speed>.29){
          drag=.066
          const a=vx||vz?atan2(vx,vz):yaw
          const X=x-.13*sin(a),Z=z-.13*cos(a),soil=material(X,Z)
          if(soil===WET)spray(X,Z,t,.19,3,a+PI,2.2)
          else if(soil)loose(X,Z,a,rand()>.5?1:-1,soil,skid,true)
        }
      }
    }
    tracks(dt,t);particles(dt,t);ringsAt(dt,t);trailAt(dt,t)
    waves.flush();sprites.flush()
    lastX=x;lastY=y;lastZ=z;lastVy=state.vy||0;wet=swim
  }
  // Las partículas y la marcha consultan el mismo índice de caminos.
  tick.firme=(x,z)=>{
    const tipo=material(x,z)
    if(tipo===SAND)return 'arena'
    if(tipo===WET)return 'mojado'
    if(tipo===DRY||tipo===PINE||tipo===LITTER)return 'tierra'
    return 'duro'
  }
  tick.ocultar=ocultar
  // Agujas que saltan al arrastrar el pie.
  tick.soltar=(x,z,a,k)=>loose(x,z,a+PI,1,PINE,k)
  return tick
}
