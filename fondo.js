import * as T from 'three'

// Al abrir un panel, el camping se queda quieto y desenfocado detrás. Se hace una
// sola vez en la tarjeta gráfica: el desenfoque de CSS lo repetía en cada imagen.
const vertice='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
export function crearFondo(renderer){
 const toma=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType}),a=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthBuffer:false}),b=a.clone()
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),escena=new T.Scene(),plano=new T.Mesh(new T.PlaneGeometry(2,2));escena.add(plano);plano.frustumCulled=false
 const base={vertexShader:vertice,depthTest:false,depthWrite:false}
 const suave=new T.ShaderMaterial({...base,uniforms:{t:{value:null},d:{value:new T.Vector2()}},fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 d;
 vec3 q(vec2 p){return min(texture2D(t,p).rgb,vec3(1.));}
 void main(){vec3 c=q(u)*.2270;c+=(q(u+d*1.385)+q(u-d*1.385))*.3162;c+=(q(u+d*3.231)+q(u-d*3.231))*.0703;gl_FragColor=vec4(c,1.);}`})
 const final=new T.ShaderMaterial({...base,uniforms:{t:{value:null},k:{value:1},f:{value:1}},fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float k,f;
 void main(){vec2 z=(u-.5)*(1.-.035*k)+.5;vec3 c=texture2D(t,z).rgb;
  float gris=dot(c,vec3(.3,.59,.11));
  c=mix(c,mix(vec3(gris),c,.86)*vec3(.40,.49,.64),k);
  vec2 o=(u-.5)*vec2(f,1.);c*=1.-.42*k*smoothstep(.28,.95,length(o));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 const pase=(material,destino)=>{plano.material=material;renderer.setRenderTarget(destino);renderer.render(escena,cam)}
 let hay=false
 return {
  get hay(){return hay},
  capturar(scene,camera){
   const w=Math.round(Math.min(512,Math.max(256,innerWidth*.34))),h=Math.max(8,Math.round(w/camera.aspect))
   for(const r of [toma,a,b])r.setSize(w,h)
   renderer.setRenderTarget(toma);renderer.render(scene,camera)
   let de=toma
   for(let i=0;i<3;i++){
    const paso=1+i*.8
    suave.uniforms.t.value=de.texture;suave.uniforms.d.value.set(paso/w,0);pase(suave,a)
    suave.uniforms.t.value=a.texture;suave.uniforms.d.value.set(0,paso/h);pase(suave,b);de=b
   }
   renderer.setRenderTarget(null);hay=true
  },
  pintar(k=1){
   if(!hay)return
   final.uniforms.t.value=b.texture;final.uniforms.k.value=k;final.uniforms.f.value=innerWidth/innerHeight*.6
   pase(final,null)
  }
 }
}
