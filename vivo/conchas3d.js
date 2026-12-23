// Las conchas, en tres dimensiones. Cada una es una superficie: f(u,v) → [x,y,z,color].
import * as T from 'three'
const {sin,cos,abs,PI,pow,max,min,exp,sqrt}=Math,c1=new T.Color(),c2=new T.Color()
const mezcla=(a,b,k)=>'#'+c1.set(a).lerp(c2.set(b),max(0,min(1,k))).getHexString(T.SRGBColorSpace)
export function superficie(nu,nv,f,cierra=false){
 const P=[],C=[],I=[],q=new T.Color();for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [x,y,z,c]=f(i/nu,j/nv);P.push(x,y,z);q.set(c);C.push(q.r,q.g,q.b)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals()
 if(cierra){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;for(const k of ['X','Y','Z']){const m=(n['get'+k](a)+n['get'+k](b))/2;n['set'+k](a,m);n['set'+k](b,m)}}}
 return g}
const abanico=(R,alto,nervios,hondo,abre,tonos)=>()=>superficie(56,16,(u,v)=>{const a=(u-.5)*2*abre,n=cos(u*nervios*2*PI),r=R*v*(1+.035*n*v)*(1-.10*pow(abs(u-.5)*2,3)),h=alto*sin(PI*min(.93,.08+.86*v))*(1-.30*pow(abs(u-.5)*2,2))+hondo*n*v,k=.5+.5*sin(v*19+u*2);return [sin(a)*r,h+.004,cos(a)*r-R*.45,mezcla(mezcla(tonos[0],tonos[1],k),tonos[2],.5*(1-n)*v*.7)]})
const HACE={
 vieira:abanico(.105,.030,12,.0042,1.28,['#f0906c','#f9c4a4','#fff1e2']),
 berberecho:abanico(.082,.040,17,.0028,1.62,['#f3dcb0','#e2b678','#fff8e8']),
 lapa:()=>superficie(48,12,(u,v)=>{const a=u*2*PI,n=cos(u*15*2*PI),r=.056*v*(1+.07*n*v)*(1+.16*cos(a)*cos(a));return [sin(a)*r,.046*(1-pow(v,1.25))+.002,cos(a)*r+.008*(1-v),mezcla(mezcla('#8b97ad','#d9dde2',.5+.5*n),'#5e6a80',v<.18?.8:.25*sin(v*22)**2)]},true),
 navaja:()=>superficie(14,34,(u,v)=>{const a=(u-.5)*PI*1.06,t=(v-.5)*2,w=.019*pow(max(0,1-pow(abs(t),9)),.5),k=.5+.5*sin(v*60);return [sin(a)*w,cos(a)*w*.62+.003,t*.088+.010*cos(t*1.5),mezcla('#8a6038','#e9d3a6',.55*k+.4*abs(sin(a)))]}),
 // Siete vueltas que crecen, y en la última la boca se abre como un labio rosado.
 caracola:()=>superficie(20,190,(u,v)=>{const w=min(1,v/.93),boca=max(0,(v-.93)/.07),g=(w*5.4+boca*.10)*2*PI,k=pow(w,1.6),R=.0015+.0315*k,q=boca<.55?1+.42*sin(boca/.55*PI/2):1.42*(1-(boca-.55)/.45),r=(.0022+.0275*k)*(1+.07*cos(g*4)*(1-boca))*max(.02,q),a=u*2*PI,y=.118*(1-pow(w,2.05))+.027*k*.92;
  return [cos(g)*(R+cos(a)*r),max(.001,y+sin(a)*r*(1+.25*boca)),sin(g)*(R+cos(a)*r),boca>.30?mezcla('#ffd9c6','#e8876f',min(1,(boca-.30)/.6)):mezcla(mezcla('#dd8f6e','#fbe6cd',.5+.5*sin(a*1+.6)),'#b9694c',.55*pow(max(0,cos(g*2.5+a*.4)),6)+.12*pow(max(0,sin(v*150)),2))]}),
 // Brazos gordos y tumbados, con el lomo punteado.
 estrella:()=>superficie(110,12,(u,v)=>{const a=u*2*PI,p=pow(.5+.5*cos(5*a),1.25),R=.034+.058*p,r=R*v,ancho=pow(max(0,cos(5*a)*.5+.5),2.2),h=.026*pow(max(0,1-v*v),.62)*(.62+.38*ancho)+.001,pun=((u*110|0)%5===0&&(v*12|0)%2===0)||(ancho>.93&&(v*12|0)%2===1);return [sin(a)*r,h+(pun?.0022:0),cos(a)*r,pun?'#ffe3c4':mezcla(mezcla('#ec6f42','#f79a63',ancho),'#c9502f',pow(v,5)*.7)]},true),
 erizoMar:()=>superficie(60,22,(u,v)=>{const a=u*2*PI,f=v*PI,pun=pow(max(0,cos(5*a)),6),fila=(v*22|0)%2;return [sin(a)*sin(f)*.050,.031+cos(f)*.030-(v<.06||v>.94?.004:0),cos(a)*sin(f)*.050,mezcla(mezcla('#b58ac6','#e6cdee',.5+.5*cos(10*a)),'#fff6ff',pun>.35&&fila?.75:cos(20*a)>.75&&fila?.45:0)]},true),
 cristal:()=>{const g=superficie(20,12,(u,v)=>{const a=u*2*PI,f=v*PI,r=.040*(1+.20*cos(3*a+.6)+.06*sin(5*a));return [sin(a)*pow(sin(f),.6)*r,.013+cos(f)*.013,cos(a)*pow(sin(f),.6)*r,mezcla('#3fae94','#c9f4e4',.4+.4*sin(a*2+f))]},true);return g}
}
export const TIPOS_CONCHA=Object.keys(HACE)
const hechas={};let mat,vidrio
export const materialConcha=t=>t==='cristal'?(vidrio||=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,transparent:true,opacity:.86,clearcoat:.3})):(mat||=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,side:T.DoubleSide}))
export function concha3D(tipo,escala=1){const m=new T.Mesh(hechas[tipo]||=HACE[tipo](),materialConcha(tipo));m.scale.setScalar(escala);m.castShadow=true;m.receiveShadow=true;m.name='Concha '+tipo;return m}
