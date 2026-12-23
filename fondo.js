import * as T from 'three'

// Al abrir un panel, el camping se queda quieto y desenfocado detrás. Se hace una
// sola vez en la tarjeta gráfica: el desenfoque de CSS lo repetía en cada imagen.
const vertice='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
export function crearFondo(renderer){
 let toma=null
 const a=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthBuffer:false}),b=a.clone()
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),escena=new T.Scene(),plano=new T.Mesh(new T.PlaneGeometry(2,2));escena.add(plano);plano.frustumCulled=false
 const base={vertexShader:vertice,depthTest:false,depthWrite:false}
 const suave=new T.ShaderMaterial({...base,uniforms:{t:{value:null},d:{value:new T.Vector2()}},fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 d;
 vec3 q(vec2 p){return min(texture2D(t,p).rgb,vec3(1.));}
 void main(){vec3 c=q(u)*.2270;c+=(q(u+d*1.385)+q(u-d*1.385))*.3162;c+=(q(u+d*3.231)+q(u-d*3.231))*.0703;gl_FragColor=vec4(c,1.);}`})
 const final=new T.ShaderMaterial({...base,uniforms:{t:{value:null},k:{value:1},f:{value:1}},fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float k,f;
 void main(){vec2 z=(u-.5)*(1.-.035*k)+.5;vec3 c=pow(texture2D(t,z).rgb,vec3(2.2));
  float gris=dot(c,vec3(.3,.59,.11));
  c=mix(c,mix(vec3(gris),c,.86)*vec3(.40,.49,.64),k);
  vec2 o=(u-.5)*vec2(f,1.);c*=1.-.42*k*smoothstep(.28,.95,length(o));
  gl_FragColor=vec4(pow(c,vec3(.45455)),1.);
 }`})
 const pase=(material,destino)=>{plano.material=material;renderer.setRenderTarget(destino);renderer.render(escena,cam)}
 let hay=false;const lado=new T.Vector2()
 return {
  get hay(){return hay},
  preparar(){for(const m of [suave,final]){plano.material=m;renderer.setRenderTarget(m===final?null:a);renderer.compile(escena,cam)}renderer.setRenderTarget(null)},
  capturar(scene,camera){
   const w=Math.round(Math.min(512,Math.max(256,innerWidth*.34))),h=Math.max(8,Math.round(w/camera.aspect))
   for(const r of [a,b])r.setSize(w,h)
   if(toma?.image.width!==w||toma.image.height!==h){toma?.dispose();toma=new T.FramebufferTexture(w,h);toma.minFilter=toma.magFilter=T.LinearFilter}
   // Se dibuja pequeño en una esquina de la propia pantalla y de ahí se copia. En un lienzo aparte, la
   // tarjeta tenía que rehacer todos los materiales del camping: medio segundo congelado en el primer panel.
   const q=renderer.getPixelRatio();renderer.getSize(lado);renderer.setRenderTarget(null)
   renderer.setViewport(0,0,w/q,h/q);renderer.setScissor(0,0,w/q,h/q);renderer.setScissorTest(true)
   renderer.render(scene,camera);renderer.copyFramebufferToTexture(toma)
   renderer.setScissorTest(false);renderer.setViewport(0,0,lado.x,lado.y)
   let de=toma
   for(let i=0;i<3;i++){
    const paso=1+i*.8
    suave.uniforms.t.value=de.texture||de;suave.uniforms.d.value.set(paso/w,0);pase(suave,a)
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
