import * as T from 'three'
import {shoreline,poolOutline} from './model.js'

const {PI,sin,cos}=Math, tau=2*PI
const attr=(a,n=3)=>new T.Float32BufferAttribute(a,n)
function geom(p,colors){
 const g=new T.BufferGeometry().setAttribute('position',attr(p))
 if(colors)g.setAttribute('color',attr(colors))
 return g
}
function generator(seed){
 return (a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const palette=`
 uniform float dusk;
 uniform vec3 haze;
 uniform vec3 sun;
 vec3 srgb(vec3 x){return mix(x/12.92,pow(max((x+.055)/1.055,vec3(0.)),vec3(2.4)),step(.04045,x));}
 vec3 sky(vec3 d){
  float y=max(d.y,0.);
  float a=1.-clamp(dot(d,sun),0.,1.);
  vec3 low=mix(vec3(.528,.858,.956),vec3(1.,.711,.498),dusk);
  vec3 top=mix(vec3(.047,.399,.745),vec3(.185,.284,.606),dusk);
  vec3 c=mix(low,top,pow(y,.84));
  float banda=1.-smoothstep(.0,.347,abs(y-.271));
  c=mix(c,vec3(.939,.506,.483),banda*dusk*.32);
  c+=vec3(.071,.061,.038)*pow(1.-a,4.)*dusk;
  c=mix(haze,srgb(c),1.-exp(-y*6.4));
  c+=mix(vec3(.19,.142,.08),vec3(.415,.155,.052),dusk)*exp(-a*4.)*smoothstep(.0,.118,y);
  c+=vec3(.54,.42,.21)*exp(-a*84.)+vec3(.87,.75,.49)*exp(-a*1100.);
  return mix(c,vec3(1.,1.,.94),1.-smoothstep(.00047,.00057,a));
 }
`
const output=`
 #include <colorspace_fragment>
`
// Una única lista de índices, residente en la GPU. Agrupar tramos vecinos
// cuesta menos que subir un nuevo índice en cada giro de la cámara.
export function recortador(mesh,tramos,indices){
 const g=mesh.geometry
 if(indices)g.setIndex(indices)
 mesh.material=[mesh.material]
 mesh.frustumCulled=false
 const ranges=tramos.map(()=>({start:0,count:0,materialIndex:0}))
 return (frustum,cam,maxDepth=Infinity,radio=Infinity)=>{
  let n=0,last=null
  const mv=cam.matrixWorldInverse.elements
  for(let i=0;i<tramos.length;i++){
   const tramo=tramos[i],b=tramo.caja
   if(!frustum.intersectsBox(b))continue
   if(radio!==Infinity&&b.distanceToPoint(cam.position)>radio)continue
   if(maxDepth!==Infinity){
    const x=mv[2]>0?b.max.x:b.min.x,y=mv[6]>0?b.max.y:b.min.y,z=mv[10]>0?b.max.z:b.min.z
    if(-(mv[2]*x+mv[6]*y+mv[10]*z+mv[14])>maxDepth)continue
   }
   if(!last||tramo.inicio-(last.start+last.count)>2400){
    last=ranges[n]
    last.start=tramo.inicio
    g.groups[n++]=last
   }
   last.count=tramo.fin-last.start
  }
  g.groups.length=n
  mesh.visible=!!n
 }
}
function caja(x,y,z,X,Y,Z){return new T.Box3(new T.Vector3(x,y,z),new T.Vector3(X,Y,Z))}
function cielo(scene,uniforms){
 const dome=new T.Mesh(new T.SphereGeometry(805,14,9),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,
  vertexShader:`
   varying vec3 vDir;
   void main(){
    vDir=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:palette+`
   varying vec3 vDir;
   void main(){
    vec3 d=normalize(vDir);
    vec3 col=sky(d);
    // Perfil lejano al oeste, a través de la calima. Altura y cumbres estimadas.
    if(d.y<.103 && d.y>0. && d.z<.24){
     float land=(1.-smoothstep(-.04,.24,d.z));
     float b=atan(d.x,-d.z)*1.61;
     float ridge=.037+.012*sin(6.7*b)+.006*sin(23.1*b)+.004*sin(47.*b)+.0015*sin(93.7*b);
     ridge*=land*(.5+.66*smoothstep(-.65,1.,-d.x));
     float front=.017+.006*sin(11.*b)+.0027*sin(32.*b)+.001*sin(129.*b);
     float fade=(.27+.73*smoothstep(.0,.009,d.y))*(.46+.54*smoothstep(-.86,.41,sin(2.2*b)+.52*cos(7.7*b+d.y*21.)));
     front*=.21+.87*smoothstep(-.95,.27,cos(b*2.7+.23)-.33*sin(b*8.6));
     col=mix(col,haze*vec3(.49,.61,.759),.52*fade*(1.-smoothstep(ridge-.0016,ridge+.0016,d.y)));
     col=mix(col,haze*vec3(.347,.516,.58),.48*fade*(1.-smoothstep(front*land-.001,front*land+.001,d.y)));
    }
    gl_FragColor=vec4(col,1.);
    ${output}
   }`
 }))
 dome.name='Cielo de julio'
 dome.frustumCulled=false
 dome.renderOrder=999
 scene.add(dome)
 // Bancos de cúmulos en dos estratos, achatados en la base.
 const rand=generator(3726),ico=new T.IcosahedronGeometry(1,1).attributes.position
 const layers=[]
 for(let k=0;k<2;k++){
  const p=[],light=[],pulso=[],tramos=[]
  const n=k?11:21
  for(let i=0;i<n;i++){
   const inicio=p.length/3
   const a=tau*(i+rand(-.31,.31))/n+.18+(k ? .32 : 0)
   const x=sin(a),z=cos(a),R=k?320:505
   const y=R*(k?rand(.24,.91):rand(.027,.229))
   const w=R*(k?rand(.08,.247):rand(.036,.168)),h=w*rand(.27,.75)
   const grupo=(i+2*k)%5,lado=i%3===0?-1:1
   // El eje de la torre cae a 0.21 rad al abrir la portada.
   if(z>.68&&y/R>.11&&Math.abs(Math.atan2(x,z)-.21)<.156+w/R*1.57)continue
   const altura=[.51,1.16,.83,.47,1.36][grupo]*h
   let jP=0
   function puff(offset,r,ry,rz,base,depth){
    const ang=rand(-.2,.2),s=cos(ang),u=sin(ang)
    const v=jP++>0&&jP<5?rand(.07,.17)*w:0, fase=rand(0,tau)
    for(let j=0;j<ico.count;j++){
     let px=ico.getX(j),py=ico.getY(j),pz=ico.getZ(j)
     const side=offset+(s*px-u*pz)*r
     const rad=R+depth+(u*px+s*pz)*rz
     const dy=Math.max(-altura*.164+(base+py*ry)*.15+.04*offset,base+py*ry)
     const mag=v*Math.max(.0,Math.min(1,.51+py))
     pulso.push(z*mag,-x*mag,fase)
     p.push(x*rad+z*side,y+dy,z*rad-x*side)
     light.push(dy/altura,py,k?.98:.78)
    }
   }
   function lobe(pos,radio,elev,base=0){
    puff(pos*lado*w,radio*w,altura*elev,w*radio*.86,altura*base,w*rand(-.18,.12))
   }
   if(grupo===0){
    lobe(-.19,.87,.31);lobe(.34,.45,.53);lobe(.06,.32,.71);lobe(.71,.32,.36)
    lobe(1.11,.16,.28,.08);lobe(-1.22,.19,.16,-.05);lobe(-1.48,.06,.11)
   }else if(grupo===3){
    lobe(-.44,.32,.59);lobe(-.26,.19,.94,.06);lobe(-.18,.25,.64)
    lobe(.41,.19,.45,-.08);lobe(.67,.14,.33);lobe(.93,.081,.17)
   }else{
    lobe(.02,.85,.25)
    lobe(.32,.44,.91,.061);lobe(-.06,.32,.62,.055)
    if(grupo===2){lobe(-.74,.34,1.22,.05);lobe(-.42,.39,.45);lobe(-1.03,.22,.59)}
    if(grupo===4){lobe(.56,.31,.89,.34);lobe(.77,.27,.54,.11)}
    for(let j=-3;j<=3;j++)lobe(j*.297+rand(-.07,.07),rand(.18,.36),rand(.17,.43)*(1.36-.19*Math.abs(j)),rand(-.115,.11))
   }
   const limites=new T.Box3().setFromArray(p.slice(inicio*3)).expandByScalar(.18*w)
   tramos.push({inicio,fin:p.length/3,caja:limites})
  }
  const geo=geom(p).setAttribute('aLight',attr(light)).setAttribute('aPulso',attr(pulso))
  const clouds=new T.Mesh(geo,new T.ShaderMaterial({
   uniforms,vertexShader:`
    varying vec3 vDir,vLight;
    attribute vec3 aLight,aPulso;uniform float clockS;
    void main(){
     vec3 pos=position;
     pos.xz+=aPulso.xy*sin(clockS*.117+aPulso.z);
     pos.y+=length(aPulso.xy)*.47*sin(clockS*.091+aPulso.z);
     vDir=mat3(modelMatrix)*pos;
     vLight=aLight;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
    }`,
   fragmentShader:palette+`
    varying vec3 vDir,vLight;
    void main(){
     vec3 d=normalize(vDir);
     vec3 norm=normalize(cross(dFdx(vDir),dFdy(vDir)));
     float oro=smoothstep(-.31,.84,dot(norm,sun));
     float l=.15+vLight.x*.59+vLight.y*.16+oro*.44;
     vec3 base=mix(vec3(.54,.724,.884),vec3(.507,.399,.543),dusk);
     vec3 lit=mix(vec3(1.,1.,.991),vec3(1.,.845,.626),dusk);
     vec3 c=mix(base,lit,smoothstep(.04,.81,l));
     c+=oro*mix(vec3(.096,.042,-.031),vec3(.186,.021,-.078),dusk);
     float contrast=(.49+.51*smoothstep(.008,.248,d.y))*vLight.z;
     gl_FragColor=vec4(mix(sky(d),c,contrast),1.);
     ${output}
    }`
  }))
  clouds.renderOrder=980+k
  clouds.name='Cúmulos'
  clouds.frustumCulled=false
  scene.add(clouds)
  const filtrar=recortador(clouds,tramos)
  layers.push({clouds,filtrar,rate:k?.0022:.00076})
 }
 const local=new T.Matrix4(),volumen=new T.Frustum()
 return (t,cam,projectionView)=>{
  dome.position.copy(cam.position)
  for(const capa of layers){
   const g=capa.clouds
   g.position.copy(cam.position);g.rotation.y=t*capa.rate;g.updateMatrix()
   local.multiplyMatrices(projectionView,g.matrix)
   volumen.setFromProjectionMatrix(local)
   capa.filtrar(volumen,cam)
  }
 }
}

// Textura periódica de ruido y de cáusticas. Se calcula una sola vez.
function ondas(){
 const rand=generator(724),N=256,M=16
 const points=Array.from({length:M*M},()=>[rand(.16,.84),rand(.16,.84)])
 const data=new Uint8Array(N*N*4)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=i*M/N,z=j*M/N
  let d1=9,d2=9
  for(let v=Math.floor(z)-1;v<=Math.floor(z)+1;v++)
   for(let u=Math.floor(x)-1;u<=Math.floor(x)+1;u++){
    const p=points[(v+M)%M*M+(u+M)%M]
    const d=(p[0]+u-x)**2+(p[1]+v-z)**2
    if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d
   }
  const k=4*(j*N+i)
  data[k]=rand(0,256);data[k+1]=rand(0,256)
  data[k+2]=255*Math.exp(-10*(Math.sqrt(d2)-Math.sqrt(d1)))
  data[k+3]=255*Math.min(1,Math.sqrt(d1))
 }
 const t=new T.DataTexture(data,N,N)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}

function agua(scene,uniforms){
 const p=[],uv=[]
 const costa=[[-1000,532],[-65,532],...shoreline,[700,531],[1650,531]]
 const depths=[-4.1,-3.4,-2.5,-1.7,-1,-.38,0]
 for(let d=.46;d<32;d+=.46+.031*d)depths.push(d)
 for(let d=33;d<240;d*=1.108)depths.push(d)
 depths.push(285,421,620,960,1260)
 let prev=0
 for(let k=1;k<costa.length;k++){
  const [x0,z0]=costa[k-1],[x1,z1]=costa[k],n=Math.ceil((x1-x0)/(k===1||k===costa.length-1?36:1.75))
  for(let j=k===1?0:1;j<=n;j++){
   const x=x0+(x1-x0)*j/n,z=z0+(z1-z0)*j/n
   for(let r=0;r<depths.length;r++){
    const d=depths[r]
    p.push(x,-.07,z+d);uv.push(x,d)

   }
   prev++
  }
 }
 const mat=(pool)=>new T.ShaderMaterial({
  uniforms,defines:pool?{PISCINA:1}:{},
  vertexShader:`
   varying vec3 vPos;
   varying vec2 coord;
   varying float depth;
   uniform float clockS;
   void main(){
    vPos=position;
    coord=uv;
    #ifndef PISCINA
     float d=coord.y;
     float x=position.x;
     float f=clockS*1.51;
     float h=.056*sin(d*.97+f+.48*sin(x*.45))+ .033*sin(x*.81+d*1.56+f*1.32)+.067*sin(d*.43+x*.21+f*.79);
     vPos.y+=.045*(1.-smoothstep(0.,2.7,d))+smoothstep(.35,6.,d)*h;
    #endif
    vec4 eye=modelViewMatrix*vec4(vPos,1.);
    depth=-eye.z;
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:palette+`
   uniform sampler2D noiseMap;
   uniform float clockS;
   varying vec3 vPos;
   varying vec2 coord;
   varying float depth;
   vec2 noise2(vec2 p){return texture2D(noiseMap,p/256.).rg-.5;}
   void main(){
    vec2 p=vPos.xz;
    float t=clockS;
    vec3 dir=normalize(vPos-cameraPosition);
    float len=length(vPos-cameraPosition);
    #ifndef PISCINA
     // A partir del último plano de niebla las ondas siguen en el vértice,
     // pero su color es exactamente el de la bruma.
     float fog=max(smoothstep(62.,210.,len)*.55,smoothstep(155.,570.,len));
     fog=max(fog,smoothstep(64.,154.,vPos.z-coord.y-cameraPosition.z));
     if(fog>=1.){
      gl_FragColor=vec4(haze,smoothstep(-4.1,-2.62,coord.y));
      ${output}
      return;
     }
    #endif
    float edge=pow(1.-clamp(abs(dir.y),0.,1.),4.);
    vec2 swell=noise2(p*vec2(.43,1.3)+vec2(.11,.58)*t);
    vec2 wave=noise2(p*vec2(1.33,4.6)+vec2(-.34,.83)*t+swell*.68);
    vec2 tiny=noise2(p*vec2(4.,17.)+vec2(.43,1.27)*t+wave*.81);
    vec2 n=swell*.49+wave*.65+tiny*.56;
    float flake=smoothstep(.27,.53,n.y+.155*n.x);
    float flare=pow(max(0.,dot(normalize(dir.xz),normalize(sun.xz))),8.);
    float caustic=texture2D(noiseMap,p*.129+wave*.016+swell*.028+.009*t).b;
    float alpha=1.;
    vec3 c;
    #ifdef PISCINA
     // Losas azules vistas a través de la onda, con distinta profundidad en
     // chapoteo, vaso de calles, piscina libre e hidromasaje.
     float radioSpa=length(p-vec2(309.,440.34));
     bool spa=radioSpa<2.22,peques=length(p-vec2(242.,420.5))<4.96;
     vec2 local=coord.y<20.?coord:p;
     vec2 ond=wave*.044+swell*.081+tiny*.017;
     float fondo=coord.y<20.?min(12.5-abs(coord.x),6.2-abs(coord.y)):spa?2.16-radioSpa:
       peques?3.34-max(abs(p.x-242.),abs(p.y-420.5)):abs(7.2-length(p-vec2(296.,421.6)));
     local+=ond*(peques?.65:1.0);
     vec2 losa=local*5.;
     vec2 linea=abs(fract(losa+.5)-.5);
     float juntas=(1.-smoothstep(.008,.028+.5*fwidth(losa.x),min(linea.x,linea.y)))*(1.-smoothstep(3.,16.,len));
     vec3 profundo=mix(vec3(.064,.55,.781),vec3(.017,.352,.666),smoothstep(.05,3.8,fondo));
     vec3 cielo=vec3(.435,.804,.92);
     if(spa||peques)profundo=mix(profundo,vec3(.058,.54,.606),.61);
     c=profundo*(.976-.128*juntas+.102*n.x+.087*swell.y);
     // La lámina está despejada en las vistas de julio (178 y 182).
     float ripple=texture2D(noiseMap,p*.099-wave*.017+vec2(t*.012,-.018*t)).b;
     float rayos=smoothstep(.43,.88,caustic*.76+ripple*.66);
     c+=vec3(.222,.329,.285)*(rayos*.72+caustic*.21);
     c=mix(c,cielo,clamp(.055+edge*(.66+n.x*.64)+.083*swell.y,.0,.83));
     c+=vec3(.277,.284,.227)*smoothstep(.12,.48,n.y-.21*tiny.x)*smoothstep(.31,.52,n.x);
     if(spa){
      float reguero=sin(21.*radioSpa+3.1*t+n.x*5.);
      c+=vec3(.11,.18,.16)*smoothstep(.35,.91,reguero)*smoothstep(.2,1.92,radioSpa);
     }
     c=mix(c,c*vec3(1.,.823,.885)+vec3(.126,.012,.02),dusk);
    #else
     float d=coord.y;
     float shallow=1.-smoothstep(-1.,6.,d+.52*swell.x);
     float murk=d>=67.?1.:smoothstep(8.,64.,d+2.6*swell.x+1.23*sin(.86*d+.68*t+.43*sin(p.x*.24)));
     c=mix(vec3(.047,.734,.749),vec3(.048,.421,.674),murk);
     c=mix(c,vec3(.551,.883,.805),shallow);
     c+=vec3(.15,.128,.126)*(n.x+.49*sin(.98*d+1.49*t+swell.x));
     c+=vec3(.235,.164,.142)*caustic*(1.-smoothstep(2.,11.,d));
     c=mix(c,vec3(.392,.796,.941),edge*(.23+.24*n.x));
     c=mix(c,c*vec3(.855,.696,.826)+vec3(.115,.045,.099),dusk);
     c+=vec3(1.,.58,.26)*dusk*flare*(.09+.16*edge+.24*wave.x);
     // El peso de la espuma llega suavemente a cero a 21 m.
     if(abs(p.x-159.55)<9.&&p.y<577.){
      float poza=abs(length(vec2(p.x-159.55,max(0.,p.y-570.)))-5.29)+.67*swell.x+.58*wave.y;
      float orla=(1.-smoothstep(.04,1.73,poza))*smoothstep(-.49,.18,wave.y+caustic+.22*sin(t*1.5+p.y*2.));
      c=mix(c,vec3(.917,.983,.94),orla*.91);
     }
     if(d<21.){
     float phase=1.29*t+.36*sin(p.x*1.1)+.52*sin(p.x*.22)+.87*sin(p.x*.074);
     float tide=sin(phase);
     float shore=d+1.24+.92*tide+.37*swell.x+.21*wave.y;
     float crest=d+.44*sin(p.x*.56)+.85*sin(p.x*.20)+.68*swell.x+.38*wave.x+.23*tiny.x;
     float roll=mod(crest+1.65*t,7.1);
     float line=abs(roll-3.55);
     float breakage=smoothstep(-.21,.36,swell.y+.51*wave.x+.26*sin(p.x*.59+.37*t));
     float foam=breakage*(1.-smoothstep(.098,.58,line))*(1.-smoothstep(1.,21.,d));
     foam=max(foam,1.-smoothstep(.38,.57,shore-.64*swell.y-.33*wave.y));
     foam=max(foam,(1.-smoothstep(.08,1.6,shore))*smoothstep(-.24,.23,n.y+caustic-.08));
     c=mix(c,mix(vec3(.988,1.,.957),vec3(1.,.904,.788),dusk),foam*.92);
     if(shore<0.){
      float antes=shore+.92*(max(sin(phase-.65),sin(phase-1.42))-tide);
      float barniz=smoothstep(-.37,.04,antes)*smoothstep(-2.,-.05,shore);
      float damp=smoothstep(-3.,-.4,max(shore,antes-.48));
      c=mix(vec3(.953,.854,.671),vec3(.746,.602,.427),damp);
      c=mix(c,vec3(.684,.798,.839),barniz*(.18+.53*edge));
      c=mix(c,c*vec3(1.,.854,.779),dusk);
      alpha=smoothstep(-4.1,-2.62,d);
      c+=.04*wave.x;
      c=mix(c,vec3(1.,.995,.913),smoothstep(-.10,.0,shore));
      flake=0.;
     }
     }
    #endif
    c+=flake*mix(vec3(.679,.74,.622),vec3(.881,.511,.327),dusk)*(.85+.5*flare);
    vec3 color=srgb(c);
    #ifdef PISCINA
     color=mix(color,haze,smoothstep(68.,185.,depth));
    #else
     color=mix(color,haze,fog);
    #endif
    gl_FragColor=vec4(color,alpha);
    ${output}
   }`
 })
 // Los bloques comparten vértices, normales de onda y tiempo. Solo la
 // estrecha franja que se funde con la arena necesita mezcla alfa. El resto
 // escribe profundidad antes de las nubes y el cielo, evitando pintarlos detrás.
 const positions=attr(p),coords=attr(uv,2),D=depths.length
 function banda(inicio,fin,mezcla){
  const indices=[],tramos=[]
  for(let i=0;i<prev-1;){
   const j=Math.min(i+(p[(i+1)*D*3]-p[i*D*3]>7?6:23),prev-1)
   let low=Infinity,high=-Infinity
   for(let c=i;c<=j;c++){
    const costa=p[c*D*3+2]-depths[0]
    low=Math.min(low,costa);high=Math.max(high,costa)
   }
   for(let u=inicio;u<fin;){
    const v=Math.min(u+12,fin)
    const b=caja(p[i*D*3],-.26,low+depths[u],p[j*D*3],.16,high+depths[v])
    const offset=indices.length
    for(let c=i;c<j;c++)for(let r=u;r<v;r++){
     const a=c*D+r
     indices.push(a,a+1,a+D,a+D,a+1,a+D+1)
    }
    tramos.push({inicio:offset,fin:indices.length,caja:b})
    u=v
   }
   i=j
  }
  const g=new T.BufferGeometry().setAttribute('position',positions).setAttribute('uv',coords)
  const mesh=new T.Mesh(g,mat(false))
  mesh.name='Mediterráneo'
  mesh.material.transparent=mezcla
  mesh.renderOrder=mezcla?-25:960
  scene.add(mesh)
  return {mesh,filtrar:recortador(mesh,tramos,indices)}
 }
 const bandas=[banda(2,D-1,false),banda(0,2,true)]
 const pos=[],param=[],faces=[]
 function vaso(outline,y,lanes=false){
  const pts=outline.map(([x,z])=>new T.Vector2(x,z))
  const base=pos.length/3
  for(let [x,z] of outline){
   pos.push(x,y,z)
   const dx=x-263.25,dz=z-421.55
   if(lanes)param.push(dx*cos(.062)-dz*sin(.062),dz*cos(.062)+dx*sin(.062))
   else param.push(0,100)
  }
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(pts,[]))faces.push(base+c,base+b,base+a)
 }
 for(const [x,z,w,d] of [[263.25,421.55,25,12.4],[242,420.5,6.6,6.75]]){
  vaso([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*cos(.062)+j*d*sin(.062))/2,z+(j*d*cos(.062)-i*w*sin(.062))/2]),.18,w===25)
 }
 vaso(Array.from({length:36},(_,i)=>[309+2.163*cos(tau*i/36),440.34+2.163*sin(tau*i/36)]),.183)
 vaso(poolOutline,.174)
 vaso(Array.from({length:20},(_,i)=>[296+7.2*cos(tau*i/20),421.6+7.2*sin(tau*i/20)]),.18)
 const pool=new T.Mesh(geom(pos).setAttribute('uv',attr(param,2)).setIndex(faces),mat(true))
 pool.material.polygonOffset=true
 pool.material.polygonOffsetUnits=-2
 pool.material.polygonOffsetFactor=-1
 pool.name='Reflejos en los vasos'
 scene.add(pool)
 pool.geometry.computeBoundingBox()
 return (cam,frustum)=>{
  pool.visible=frustum.intersectsBox(pool.geometry.boundingBox)
  for(const b of bandas){
   if(cam.position.z>370&&(!scene.fog||scene.fog.far>130||cam.position.z>392))b.filtrar(frustum,cam)
   else b.mesh.visible=false
  }
 }
}

export function crearAmbiente(scene){
 const uniforms={
  dusk:{value:0},clockS:{value:0},haze:{value:new T.Color('#c4e6df')},
  sun:{value:new T.Vector3(-45,70,-38).normalize()},noiseMap:{value:ondas()}
 }
 const birds=gaviotas(scene,uniforms)
 const projectionView=new T.Matrix4(),frustum=new T.Frustum()
 const sky=cielo(scene,uniforms),mar=agua(scene,uniforms),sails=veleros(scene,uniforms),arena=playa(scene,uniforms)
 return {update(t,dt,camera,tarde=0){
  uniforms.clockS.value=t
  uniforms.dusk.value=tarde
  uniforms.sun.value.set(-45,70-48*tarde,-38).normalize()
  if(scene.fog)uniforms.haze.value.copy(scene.fog.color)
  camera.updateWorldMatrix(true,false)
  projectionView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(projectionView)
  sky(t,camera,projectionView);mar(camera,frustum);birds(camera,frustum);sails(camera,frustum);arena(camera)
 }}
}

// Lista de triángulos con color en vértices para agrupar la utilería.
function figuras(){
 const p=[],c=[],col=new T.Color()
 function tri(color,a,b,d){
  col.set(color)
  for(const v of [a,b,d]){
   p.push(v[0],v[1],v[2]);c.push(col.r,col.g,col.b)
  }
 }
 function quad(color,a,b,d,e){tri(color,a,b,d);tri(color,a,d,e)}
 function box(color,x,y,z,w,h,d){
  let a=[]
  for(let i=0;i<8;i++)a.push([x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*h,z+(i&4?.5:-.5)*d])
  for(const [i,j,k,l] of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[0,1,5,4],[2,6,7,3]])quad(color,a[i],a[j],a[k],a[l])
 }
 return {tri,quad,box,p,c,geometry(){return geom(p,c)}}
}

function gaviotas(scene,uniforms){
 const f=figuras(),centers=[],params=[],tramos=[]
 const {tri,quad}=f
 const rand=generator(5423)
 // Los extremos oscuros ayudan a leer la silueta desde la playa.
 for(const [x,z,height,r,count] of [[185,159,26,34,4],[294,411,21,48,3],[339,531,10,34,5],[337,509,18,42,3],[162,521,10,29,5],[235,544,13,39,4],[474,523,12,41,5],[566,513,10,32,3],[96,535,9,38,3],[394,310,25,48,3]]){
  const inicio=f.p.length/3,phase=rand(0,tau)
  for(let i=0;i<count;i++){
   const a=[x+rand(-4,4),height+rand(-2,3),z+rand(-5,5)]
   const settings=[r+rand(-6,6),phase+i*.16,rand(.87,1.3),rand(.12,.17)]
   const before=f.p.length
   for(const s of [-1,1]){
    quad(0xd2d8de,[0,.02,-.11],[.31*s,.136,-.092],[.37*s,.108,.115],[0,0,.101])
    quad(0xc8d3dd,[.31*s,.136,-.092],[.58*s,.129,-.01],[.55*s,.132,.086],[.37*s,.108,.115])
    tri(0x424f60,[.58*s,.129,-.01],[.832*s,.037,.149],[.55*s,.132,.086])
    tri(0xeff4f4,[0,.046,-.25],[.088*s,.009,.057],[0,-.074,.12])
    tri(0xdce7ed,[0,-.074,.12],[.088*s,.009,.057],[0,.01,.222])
    tri(0xe4e9e9,[0,.046,-.25],[0,.01,.222],[.088*s,.009,.057])
    tri(0xbbc5c6,[0,.01,.095],[.117*s,.019,.296],[0,.009,.278])
   }
   tri(0xe89218,[0,.045,-.342],[.052,.046,-.21],[-.052,.046,-.21])
   for(let j=before;j<f.p.length;j+=3){centers.push(...a);params.push(...settings)}
  }
  // Radio de vuelo, separación dentro de la bandada y recorrido máximo de las alas.
  tramos.push({inicio,fin:f.p.length/3,caja:caja(x-r-13,height-6,z-r-13,x+r+13,height+7,z+r+13)})
 }
 const bird=new T.Mesh(f.geometry().setAttribute('origin',attr(centers)).setAttribute('route',attr(params,4)),new T.ShaderMaterial({
  uniforms,vertexColors:true,side:T.DoubleSide,
  vertexShader:`
   attribute vec3 origin;
   attribute vec4 route;
   uniform float clockS;
   varying vec3 vColor;
   varying float depth;
   void main(){
    float phase=route.y;
    float t=clockS;
    float a=phase+t*route.w+.052*sin(t*.48+phase*7.35);
    float span=abs(position.x);
    float beat=mod(t+phase*8.71,7.2+1.93*sin(phase*25.4));
    float flutter=sin(beat*10.47)*smoothstep(.0,.13,beat)*(1.-smoothstep(1.06,1.2,beat));
    vec3 p=position*route.z;
    p.y+=span*(.57*flutter+.068*sin(t*1.5+phase))+p.x*(.23*sin(.7*t+phase*4.)+.195);
    vec3 center=origin+vec3(route.x*cos(a),1.75*sin(t*.4+phase*3.),route.x*sin(a));
    p.xz=mat2(-cos(a),-sin(a),sin(a),-cos(a))*p.xz;
    vec4 eye=viewMatrix*vec4(center+p,1.);
    depth=-eye.z;
    vColor=color;
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:palette+`
   varying vec3 vColor;
   varying float depth;
   void main(){
    if(depth>157.)discard;
    vec3 c=vColor*mix(vec3(.64,.69,.76),vec3(.491,.321,.243),dusk);
    gl_FragColor=vec4(mix(c,haze,smoothstep(56.,170.,depth)),1.);
    ${output}
   }`
 }))
 bird.frustumCulled=false;bird.name='Gaviotas'
 scene.add(bird)
 const filtrar=recortador(bird,tramos)
 return (cam,frustum)=>filtrar(frustum,cam,157.1)
}

function veleros(scene,uniforms){
 const f=figuras(),where=[],aBoat=[],tramos=[]
 const {tri,quad,box}=f
 for(const [x,z,scale,accent,yaw] of [[43,672,.95,0xcb4935,.3],[123,621,.75,0x227fa8,-.25],[192,687,1.2,0xf8a040,.23],[255,648,.88,0xe85a34,-.67],[307,676,1.14,0x0b78a5,.32],[373,630,.92,0xeb4c32,-.24],[448,688,.89,0xe6a13b,-.58],[502,619,.82,0x0a8c94,.25],[588,657,1.03,0xbf3b3b,-.33],[661,596,.67,0x1571ab,.27]]){
  const n=f.p.length
  for(const s of [-1,1]){
   const lower=[[-3.3,-.24,.57*s],[1.76,-.24,.53*s],[3.77,-.195,0]]
   const edge=[[-4.31,.765,.99*s],[1.98,.843,1.14*s],[4.51,1.08,0]]
   for(let j=0;j<2;j++)quad(0x154864,lower[j],lower[j+1],edge[j+1],edge[j])
   quad(0xfff8d8,[-4.23,.47,.912*s],[2,.54,1.053*s],[2,.87,1.165*s],[-4.23,.79,1.012*s])
  }
  box(0xe7dcca,-.42,1.08,0,3.8,.72,1.55)
  box(0x284152,-.3,1.21,0,3.39,.23,1.61)
  box(0xd3c5a5,.32,5.63,0,.115,11.44,.115)

  tri(0xfffcf4,[.62,10.43,0],[.64,1.56,0],[4.25,1.42,.09])
  const a=r=>[.16-.02*r,11-9.08*r,.19*r]
  const b=r=>[.16-4.15*r,11-9.08*r,.17*r]
  for(const [l,h,color] of [[0,.51,0xfff9e9],[.51,.64,accent],[.64,.72,0xfff9e9],[.72,.79,accent],[.79,1,0xfff9e9]]){
   quad(color,b(l),b(h),a(h),a(l))
  }
  tri(0xec4628,[.32,11.37,0],[.32,10.78,0],[-1.45,11.15,.07])
  for(let l of [-1,1])for(let j=0;j<8;j++){
   let k=1.13+j*.28,h=.037+j*.005
   tri(0xd0ece5,[-3.4-j*1.56,h,k*l],[-4.7-j*1.56,h,(k+.31)*l],[-3.7-j*1.56,h,(k+.3-j*.033)*l])
  }
  tramos.push({inicio:n/3,fin:f.p.length/3,caja:caja(x-112,-1,z-29,x+112,15,z+172)})
  for(let j=n;j<f.p.length;j+=3){where.push(x,scale,z);aBoat.push(yaw)}
 }
 const mesh=new T.Mesh(f.geometry().setAttribute('anchor',attr(where)).setAttribute('yaw',attr(aBoat,1)),new T.ShaderMaterial({
  uniforms,vertexColors:true,side:T.DoubleSide,
  vertexShader:`
   attribute vec3 anchor;
   attribute float yaw;
   varying vec3 vColor;
   varying float dist;
   uniform float clockS;
   void main(){
    float t=clockS;
    float ciclo=t*(.009+.002*cos(anchor.x))+anchor.z*.28;
    float fuga=smoothstep(646.,673.,anchor.z);
    float a=.057*sin(t*.071+anchor.z);
    if(fuga>.023)a+=atan(74.*fuga*sin(ciclo),78.*cos(ciclo));
    else a+=yaw+3.14159*smoothstep(-.078,.078,-cos(ciclo));
    vec3 p=position*anchor.y;
    p.x+=p.y*.053*sin(t*1.13+anchor.x);
    p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
    p+=vec3(anchor.x+78.*sin(ciclo),.08*sin(t*1.63+anchor.z)*step(-3.3,position.x),anchor.z+fuga*74.*(1.-cos(ciclo)));
    vColor=color;
    dist=length(cameraPosition-p);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:palette+`
   varying vec3 vColor;
   varying float dist;
   void main(){
    if(dist>274.)discard;
    vec3 rgb=vColor*mix(vec3(1.,.992,.92),vec3(1.,.595,.347),dusk);
    float blend=smoothstep(59.,277.,dist);
    blend=max(blend,1.-smoothstep(396.,467.,cameraPosition.z));
    gl_FragColor=vec4(mix(rgb,haze,blend),1.);
    ${output}
   }`
 }))
 scene.add(mesh);mesh.frustumCulled=false;mesh.name='Veleros'
 const filtrar=recortador(mesh,tramos)
 return (cam,frustum)=>{
  if(cam.position.z>396)filtrar(frustum,cam,Infinity,274.1)
  else mesh.visible=false
 }
}

// Se mantienen libres los seis caminos de bajada y la pista de vóley.
export const sombrillas=[
 [82,508,2],[96,491,0],[104,526,3],[124,516,4],[138,486,3],[146,527,1],[173,494,0],[176,514,4],
 [182,521,0],[189,503,2],[208,501,3],[213,484,0],[227,518,4],[235,524,1],[263,491,3],[276,524,2],
 [281,483,1],[285,509,0],[298,497,2],[304,525,3],[314,518,4],[324,491,3],[329,516,1],[340,526,2],
 [342,481,0],[354,490,1],[353,515,4],[352,531,0],[365,502,3],[370,524,1],[381,498,2],[388,524,0],
 [401,515,4],[423,505,0],[432,521,1],[444,482,3],[450,500,2],[468,528,4],[481,497,3],[497,512,0],
 [512,520,4],[520,484,0],[538,518,1],[557,495,3],[571,516,0],[594,479,4]
]
const parasolColors=[0xf34a32,0x138eaf,0xffac20,0x0fa889,0xee6f5c]
function parasol(rand,index){
 const f=figuras(),{box,quad,tri}=f
 const cream=0xfff8dd,accent=parasolColors[index],wood=0xb87845
 const h=rand(2.28,2.52),r=rand(1.22,1.53),brezo=index===4
 f.h=h
 // Excavación poco profunda y corona de arena compactada por el mástil.
 for(let i=0;i<19;i++){
  const borde=j=>[cos(j*tau/19)*(.211+.031*sin(4*j)),-.061,sin(j*tau/19)*(.198+.024*cos(j*2.35))]
  const aro=j=>[.077*cos(j*tau/19),.021+.009*cos(j*5),.087*sin(j*tau/19)]
  quad([0xe5c997,0xd9b47d,0xe4c38f][i%3],aro(i),aro(i+1),borde(i+1),borde(i))
  tri(0xb79260,[0,-.013,0],aro(i+1),aro(i))
 }
 box(cream,0,1.26,0,.051,.23,.051)
 box(wood,0,.59,0,.055,1.27,.055)
 box(cream,0,(1.33+h)/2,0,.037,h-1.25,.037)
 box(wood,0,h+.016,0,.097,.106,.097)
 box(cream,0,h-.58,0,.123,.093,.123)
 for(let i=0;i<12;i++){
  const color=brezo?(i%2?0xa77b45:0xb78d57):i%2?accent:cream
  const p=(u,R,H)=>[r*R*cos((i+u)*tau/12),h+H,r*R*sin((i+u)*tau/12)]
  const row=u=>{
   const arch=.5-.5*cos(u*tau)
   return [p(u,.61,-.145-.046*arch),p(u,1,-.402-.039*arch),p(u,1.006,-.475-.096*arch)]
  }
  for(let j=0;j<4;j++){
   const [a,b,c]=row(j/4),[d,e,g]=row((j+1)/4)
   tri(color,[0,h,0],d,a)
   quad(color,a,d,e,b)
   if(brezo){
    for(let n=0;n<3;n++){
     let u=(j+n/3)/4,k=i*12+j*3+n
     tri([0xceab68,0x966934,0xb49253,0x9d7648][k%4],p(u,.6,-.143),p(u+.085,.62,-.152),p(u+.042,1.04,-.451+.034*cos(k)))
     tri([0xc2a06b,0x876038,0xd2ab6a,0xae8451][k%4],p(u,.944,-.338),p(u+.086,.944,-.339),p(u+.034,1.024,-.52+.079*sin(k*9)))
    }
   }else{
    quad(color,b,e,g,c)
    quad(i%2?0xffdda9:0xfff6df,c,g,[g[0],g[1]+.018,g[2]],[c[0],c[1]+.018,c[2]])
   }
  }
  const u=p(0,.61,-.16)
  quad(wood,[-.006,h-.57,-.006],[.006,h-.57,.006],u,[u[0],u[1]-.018,u[2]])
  quad(wood,u,p(0,1,-.412),p(0,1,-.437),[u[0],u[1]-.018,u[2]])
 }
 function towel(x,z,shade,striped){
  const k=striped?.89:.81
  box(shade,x,-.047,z,k,.023,1.86)
  for(const s of [-1,1]){
   for(const [w,d] of [[.082,.718],[.031,.804]])box(cream,x,-.032,z+s*d,k,.008,w)
   if(striped)for(let j=0;j<3;j++)box(cream,x,-.03,z+s*(j*.208+.11),k,.007,.092)
   for(let j=0;j<10;j++)box(cream,x+(j-4.5)*.09,-.049,z+s*.949,.028,.008,.057)
  }
 }
 towel(-.646,.71,parasolColors[(index+rand(1,4.99)|0)%5],true)
 if(rand()>.16)towel(.573,.838,accent,false)
 const cx=rand(-1.3,-.48)
 if(rand()>.24){
  const cooler=rand()>.42?0x1678af:0xe54632
  box(cooler,cx,.131,-.681,.581,.388,.397)
  box(cream,cx,.333,-.681,.612,.074,.434)
  box(0xe9e9d8,cx,.441,-.681,.634,.044,.058)
  for(const s of [-1,1]){
   box(cream,cx+s*.309,.333,-.681,.027,.206,.052)
   box(0x69848c,cx+s*.321,.235,-.681,.023,.049,.049)
  }
  box(cream,cx,.27,-.472,.136,.096,.029)
 }
 if(index%2===0){
  // Capazo de palma trenzado, dos asas y una franja de tela cosida.
  const punto=(j,h)=>[.341+(.166+.119*h)*cos(j*tau/14),h,.0-.924+(.092+.076*h)*sin(j*tau/14)]
  for(let j=0;j<14;j++){
   for(let [a,b,c] of [[-.055,.088,0xd69d50],[.088,.119,accent],[.119,.228,0xe9b860],[.228,.255,0xc08643]]){
    quad(c,punto(j,a),punto(j+1,a),punto(j+1,b),punto(j,b))
   }
   tri(0x7d5236,punto(j,.246),punto(j+1,.246),[.341,.123,-.924])
  }
  for(let k of [-1,1])for(let j=0;j<10;j++){
   const asa=(j,r)=>[.341+r*cos(j*PI/10),.244+1.12*r*sin(j*PI/10),-.924+.089*k]
   quad(0xb6773e,asa(j,.106),asa(j+1,.106),asa(j+1,.088),asa(j,.088))
  }
 }else if(index===1){
  for(let j=0;j<16;j++)box(j%5?0xc49052:accent,1.256,-.048,-.82+.109*j,.499,.021,.105)
 }
 if(rand()>.49){
  const x=1.19,z=-.38
  const v=(i,j)=>{
   const a=tau*i/12,b=PI*j/6
   return [x+.239*cos(a)*sin(b),.176+.239*cos(b),z+.239*sin(a)*sin(b)]
  }
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){
   const c=[0xffb400,cream,0xf13921,cream,0x288bcc,cream][i>>1]
   quad(c,v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1))
  }
 }else{
  for(const s of [-1,1]){
   const x=.53+s*.101
   box(0x235b70,x,-.028,-.486,.124,.05,.255)
   box(0xf69431,x,.004,-.433,.127,.057,.063)
  }
 }
 return f
}
function playa(scene,uniforms){
 const rand=generator(9543),m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const toys=[],shells=[]
 for(let tx=20;tx<630;tx+=67){
  const f=figuras(),sand=figuras(),recogida=[]
  for(let [x,z,id] of sombrillas){
   if(x<tx||x>=tx+67)continue
   const parts=parasol(rand,id),a=rand(-.85,.85)
   for(let i=0;i<parts.p.length;i+=3){
    const u=parts.p[i],v=parts.p[i+2]
    const y=parts.p[i+1],h=parts.h
    const A=u*cos(a)-v*sin(a),B=u*sin(a)+v*cos(a)
    f.p.push(x+A,y,z+B)
    const cerrar=id!==4&&(x%4===0||x%7===1)
    let e=1,Y=y
    if(cerrar&&y>h-.672){
     const dist=Math.hypot(u,v)
     e=.103+.031*cos(Math.atan2(v,u)*12.)
     Y=y-.566*dist
     if(dist<.172){e=1;Y=y}
    }else if(cerrar&&y<-.018&&u<-.141&&v>-.281){
     // La toalla se dobla sobre sí misma al final de la tarde.
     recogida.push(x+(-.646+(u+.646)*.67)*cos(a)-(.48+v*.39)*sin(a),-.055+(y+.059)*1.6,z+(-.646+(u+.646)*.67)*sin(a)+(.48+v*.39)*cos(a));continue
    }
    recogida.push(x+A*e,Y,z+B*e)
   }
   f.c.push(...parts.c)
  }
  if(f.p.length){
   const geo=f.geometry();geo.computeVertexNormals()
   geo.morphAttributes.position=[attr(recogida)]
   const mesh=new T.Mesh(geo,m)
   mesh.castShadow=mesh.receiveShadow=true
   mesh.name='Sombrillas y neveras'
   scene.add(mesh);toys.push([tx+33,mesh])
  }
  for(let k=0;k<196;k++){
   const x=rand(tx,tx+67)
   let i=1
   while(i<shoreline.length-1&&shoreline[i][0]<x)i++
   const [u,v]=shoreline[i-1],[X,Z]=shoreline[i]
   const z=v+(x-u)*(Z-v)/(X-u)-rand(5.1,k<121?22:74)
   if(Math.hypot(x-347,z-539)<6||x>609)continue
   const radius=rand(.029,.075)
   const shell=k%6===0
   const key=shell?0xffeed9:[0xd6af7a,0xe3c28e,0xf8e4ae,0xcba475][k%4]
   const angle=rand(0,tau),top=[x,-.06+radius*(shell?.42:.18),z]
   const point=(j,n)=>[x+radius*cos(angle+j*tau/n),-.057,z+radius*.67*sin(angle+j*tau/n)]
   const n=shell?8:4
   for(let j=0;j<n;j++)sand.tri(shell&&j%2?0xe9ba8a:key,top,point(j+1,n),point(j,n))
  }
  const g=sand.geometry();g.computeVertexNormals()
  const mesh=new T.Mesh(g,m)
  mesh.receiveShadow=true;mesh.name='Conchitas y guijarros'
  scene.add(mesh);shells.push([tx+33,mesh])
 }
 return cam=>{
  for(let [x,mesh] of toys){
   mesh.visible=cam.position.z>280&&Math.abs(cam.position.x-x)<222
   const hora=.51+.149*cos(x*217)
   mesh.morphTargetInfluences[0]=T.MathUtils.smoothstep(uniforms.dusk.value,hora,hora+.321)
  }
  for(let [x,mesh] of shells)mesh.visible=cam.position.z>386&&Math.abs(cam.position.x-x)<109
 }
}
