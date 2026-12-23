import * as T from 'three'

// Una sola imagen para el espejo visible más próximo. Cámara detrás del
// azogue, con el propio vidrio como ventana de proyección. Solo se dibuja el
// trozo de espejo que entra en el encuadre, así de cerca sigue nítido.
// No se vuelve a dibujar el camping ni se actualizan sus mapas de sombra.
export const GOTAS=16
export function espejosDeAseo(escena){
 const lista=[],ojo=new T.PerspectiveCamera(),sala=new T.Scene(),invitados=[]
 // Por los huecos del fondo se ve el pinar a contraluz, desenfocado.
 const fondo=document.createElement('canvas')
 fondo.width=512;fondo.height=192
 const ctx=fondo.getContext('2d'),g=ctx.createLinearGradient(0,0,0,192)
 for(const [u,color] of [[0,'#8fc4d8'],[.38,'#dff0e4'],[.46,'#b9cb86'],[.52,'#e9d7a6'],[1,'#c4a675']])g.addColorStop(u,color)
 ctx.fillStyle=g;ctx.fillRect(0,0,512,192);ctx.filter='blur(3px)'
 for(let j=0;j<34;j++){
  const x=(j*61)%512+6*Math.sin(j),h=92+14*Math.cos(j*2.35)
  ctx.fillStyle=j%3?'#8a6c4c':'#a98a63';ctx.fillRect(x,0,3+j%3,h)
  ctx.fillStyle=['#5f8c57','#86a558','#6f9a5e','#a3b766'][j%4]
  ctx.beginPath();ctx.ellipse(x,-6+22*Math.sin(j*1.7),40,26,0,0,7);ctx.fill()
  ctx.beginPath();ctx.ellipse(x+30,96+5*Math.sin(j),17,9,0,0,7);ctx.fill()
 }
 const fondoTex=new T.CanvasTexture(fondo)
 fondoTex.colorSpace=T.SRGBColorSpace;sala.background=fondoTex
 const frustum=new T.Frustum(),pv=new T.Matrix4(),v=new T.Vector3(),dir=new T.Vector3()
 const uni={vista:{value:null},recorte:{value:new T.Vector4(0,0,1,1)},medida:{value:new T.Vector2(1,1)},gotas:{value:Array.from({length:GOTAS},()=>new T.Vector4(0,0,0,0))}}
 const cristal=new T.ShaderMaterial({uniforms:uni,
  vertexShader:'varying vec2 vV;void main(){vV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 vV;uniform sampler2D vista;uniform vec4 recorte;uniform vec2 medida;uniform vec4 gotas[${GOTAS}];
   vec3 mira(vec2 m){vec2 u=m/medida;u.x=1.-u.x;u=(u-recorte.xy)/recorte.zw;vec3 c=texture2D(vista,clamp(u,.001,.999)).rgb;return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,step(c,vec3(.04045)));}
   void main(){
    vec2 m=vV*medida,q=m;float luz=0.,agua=0.;
    // Canto biselado de un centímetro: la imagen se desplaza un poco.
    vec2 b=min(m,medida-m);float bisel=smoothstep(.0125,.0095,min(b.x,b.y));
    q+=bisel*.006*(b.x<b.y?vec2(m.x<medida.x*.5?1.:-1.,0.):vec2(0.,m.y<medida.y*.5?1.:-1.));
    for(int i=0;i<${GOTAS};i++){
     vec4 g=gotas[i];if(g.z<=0.)continue;
     vec2 d=(m-g.xy)/g.z;d.y*=d.y>0.?.78:1.08;float r=length(d);
     // Cada gota vuelve la imagen del revés; el rastro apenas la tuerce.
     if(r<1.){q=g.xy-d*g.z*(2.6-1.2*r)*2.4;agua=1.;luz=.42*smoothstep(.42,.08,length(d-vec2(-.34,.40)))+.16*smoothstep(.55,1.,r)*step(d.y,0.)-.24*smoothstep(.6,1.,r)*step(0.,d.y);}
     else if(m.y>g.y&&m.y<g.w&&abs(m.x-g.x)<g.z*.42){float k=(m.x-g.x)/(g.z*.42);q.x-=k*.010;luz+=.05*k;}
    }
    vec3 c=mira(q)*vec3(.925,.972,.945);
    // Azogue viejo: motas y un velo pardo que entra desde los bordes.
    float n=fract(sin(dot(floor(m*420.),vec2(12.9898,78.233)))*43758.5453),o=smoothstep(.085,.0,b.x+b.y+.026*sin(m.x*23.)*sin(m.x*7.+m.y*31.));
    c=mix(c,c*vec3(.70,.63,.50),o*(.18+.34*step(.80,n))*(1.-agua));
    c+=bisel*.045+luz;
    gl_FragColor=linearToOutputTexel(vec4(c,1.));
   }`})
 const anteriores=new T.Vector3(1e5,1e5,1e5),giro=new T.Quaternion()
 let destino,actual,ultimo=-1000,luces
 function registrar(grupo,centro,alto,ancho,h){
  const u=new T.Vector3(Math.cos(centro.a),0,Math.sin(centro.a))
  const n=new T.Vector3(-u.z,0,u.x)
  const p=new T.Vector3(centro.x,centro.base+alto,centro.z)
  const m=new T.Mesh(new T.PlaneGeometry(ancho,h),cristal)
  m.position.copy(p);m.rotation.y=-centro.a;m.visible=false
  m.name='Espejo del aseo '+centro.id
  // Hermano del bloque. No aparece en la escena reflejada.
  grupo.parent.add(m)
  lista.push({m,p,n,u,ancho,h,grupo,esfera:new T.Sphere(p,Math.hypot(ancho,h)*.5)})
 }
 // Trozo del espejo que cae dentro del encuadre, en fracciones [u0,v0,u1,v1].
 function visible({p,u,ancho,h}){
  const N=14,M=5;let u0=1,v0=1,u1=0,v1=0
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const a=i/N,b=j/M;v.copy(p).addScaledVector(u,(a-.5)*ancho);v.y+=(b-.5)*h
   v.applyMatrix4(pv)
   if(Math.abs(v.x)>1.12||Math.abs(v.y)>1.12||v.z>1)continue
   u0=Math.min(u0,a);u1=Math.max(u1,a);v0=Math.min(v0,b);v1=Math.max(v1,b)
  }
  if(u1<=u0&&v1<=v0)return null
  return [Math.max(0,u0-1/N),Math.max(0,v0-1/M),Math.min(1,u1+1/N),Math.min(1,v1+1/M)]
 }
 function dibujar(renderer,camera,anahi,t,ligero=false){
  if(actual)actual.m.visible=false
  let elegido=null,dos=ligero?4.6**2:12.4**2,listo=false
  const c=camera.position
  for(const s of lista){
   const d=s.p.distanceToSquared(c)
   if(d>dos||!s.grupo.visible)continue
   if(!listo){
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    listo=true
   }
   if(!frustum.intersectsSphere(s.esfera)||v.subVectors(c,s.p).dot(s.n)<.05)continue
   if(Math.abs(v.dot(s.u))>s.ancho/2+2.6||Math.abs(c.y-s.p.y)>1.9)continue
   elegido=s;dos=d
  }
  if(!elegido){actual=null;return}
  const {p,n,u,ancho,h,grupo,m}=elegido,cerca=dos<9
  if(elegido===actual&&anahi&&t>=ultimo&&t-ultimo<(ligero?1/24:cerca?0:1/30)&&anteriores.distanceToSquared(c)<.001&&giro.angleTo(camera.quaternion)<.01){
   m.visible=true;return
  }
  const zona=visible(elegido)
  if(!zona){actual=null;return}
  if(destino&&destino.eco!==ligero){destino.dispose();destino=null}
  if(!destino){
   destino=new T.WebGLRenderTarget(ligero?640:1280,ligero?200:400,{samples:ligero?0:4,colorSpace:T.SRGBColorSpace,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
   // Imagen acabada, como la de la pantalla: así el espejo no estrena otra versión de cada material.
   destino.isXRRenderTarget=true;destino.texture.internalFormat='RGBA8';destino.eco=ligero;uni.vista.value=destino.texture
  }
  anteriores.copy(c);giro.copy(camera.quaternion);ultimo=t;actual=elegido
  v.subVectors(c,p)
  const distancia=v.dot(n),lateral=v.dot(u),y=v.y
  ojo.position.copy(c).addScaledVector(n,-2*distancia)
  ojo.lookAt(dir.copy(ojo.position).add(n))
  ojo.near=distancia+.007;ojo.far=distancia+19
  // La cámara mira hacia la sala, así que su derecha es la izquierda del espejo.
  const [u0,v0,u1,v1]=zona,k=ojo.near/distancia,X=a=>(lateral-(a-.5)*ancho)*k,Y=b=>((b-.5)*h-y)*k
  ojo.projectionMatrix.makePerspective(X(u1),X(u0),Y(v1),Y(v0),ojo.near,ojo.far)
  ojo.projectionMatrixInverse.copy(ojo.projectionMatrix).invert()
  uni.recorte.value.set(1-u1,v0,u1-u0,v1-v0);uni.medida.value.set(ancho,h)
  const ant=renderer.getRenderTarget(),sombras=renderer.shadowMap.needsUpdate
  const previa=anahi?.visible,techo=grupo.children.filter(q=>q.name.includes(' · cubierta ')&&!q.visible)
  // Los nodos mantienen su padre original, su transformada y sus esqueletos.
  // El avatar sigue apareciendo cuando la cámara pasa a primera persona.
  // Las luces son las del camping, con su sombra ya calculada.
  luces??=escena.children.filter(q=>q.isLight)
  const hijos=sala.children,nAntes=hijos.length
  try{
   for(const q of techo)q.visible=true
   hijos.push(...luces,grupo)
   if(anahi&&anahi.position.distanceToSquared(p)<85){
    anahi.visible=true;hijos.push(anahi)
   }
   for(const q of invitados)if(q.visible)hijos.push(q)
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(destino)
   renderer.render(sala,ojo)
  }finally{
   renderer.setRenderTarget(ant)
   renderer.shadowMap.needsUpdate=sombras
   hijos.length=nAntes
   if(anahi)anahi.visible=previa
   for(const q of techo)q.visible=false
  }
  m.visible=true
 }
 return {registrar,dibujar,lista,invitados,gotas:uni.gotas.value,actual:()=>actual}
}
