import * as T from 'three'

// Aparcamiento de recepción. Dos motos vistas y cuatro bajo fundas.
// Las carrocerías se construyen por secciones transversales en el sentido de marcha.
export function aparcamiento({shapes,obj,frame,box,cyl,hit}){
 const {sin,cos,PI:pi}=Math
 const goma=0x252731,negro=0x1e2b30,gris=0x48494b,cuero=0x35312f,crema=0xf5ebce,
   acero=0xd4dad6,cromo=0x99a6a4,salmon=0xdb4b3b,azul=0x27729a,oro=0xfeae32
 const forma=(serie,pliegues=false)=>{
  const vs=[],ix=[],N=16
  for(const [i,[x,y,h,r]] of serie.entries()){
   for(let j=0;j<N;j++){
    const a=pi*2*j/N,ca=cos(a),sa=sin(a)
    const frac=v=>Math.sign(v)*Math.abs(v)**.71
    const ond=pliegues?1+.047*cos(i*4.3+j*3+.4):1
    vs.push(x,y+h*frac(ca)*ond,r*frac(sa)*ond)
    const k=i*N+j,z=i*N+(j+1)%N
    if(i>0)ix.push(k-N,z-N,k,z-N,z,k)
   }
  }
  const last=(serie.length-1)*N
  for(let i=1;i<N-1;i++)ix.push(0,i+1,i,last,last+i,last+i+1)
  let f=new T.BufferGeometry()
  f.setAttribute('position',new T.Float32BufferAttribute(vs,3));f.setIndex(ix)
  f.computeVertexNormals()
  return f
 }
 shapes.carenado=forma([[-.24,.551,.078,.115],[-.098,.657,.193,.184],[.128,.704,.237,.266],[.47,.72,.21,.272],[.734,.761,.164,.222],[.89,.78,.073,.11]])
 shapes.asiento=forma([[-.135,.91,.029,.074],[-.092,.94,.062,.141],[.139,.94,.069,.184],[.31,.961,.067,.2],[.54,.997,.07,.224],[.699,.982,.061,.16],[.73,.968,.022,.1]])
 // Cortes transversales con dobladillo de caída variable, dos cumbres
 // sobre los retrovisores y un valle entre el manillar y el asiento.
 function funda(ajuste){
  const pos=[],index=[]
  const cortes=[[-.892,.492,.688,.102],[-.843,.264,.782,.195],[-.743,.218,.988,.258],
   [-.644,.202,1.203,.292],[-.527,.21,1.364,.363],[-.465,.222,1.429,.385],
   [-.403,.23,1.387,.376],[-.227,.254,1.211,.363],[-.079,.243,1.104,.346],
   [.118,.249,1.064,.338],[.281,.258,1.081,.337],[.489,.274,1.125,.328],
   [.654,.321,1.125,.318],[.78,.356,1.071,.287],[.89,.398,.957,.204],[.935,.573,.867,.11]]
  const perfil=[[.19,0],[.57,.026],[.896,.10],[1,.284],[.98,.49],[.932,.7],[.889,.868],[.786,.964],[.614,.993],[.31,1],[0,1]]
  const N=perfil.length*2-1
  const borde=[]
  for(const [i,[x,bajo,cima,r]] of cortes.entries()){
   const t=Math.max(0,1-Math.abs(x+.465)*6.31)
   const m=Math.max(0,1-Math.abs(x-.16)*3)
   const ond=.028*sin(i*2.15+ajuste*3)
   for(let j=0;j<N;j++){
    const [u,h]=perfil[Math.min(j,N-1-j)],s=j<10?-1:1
    const valle=(.077+.137*ajuste)*t*Math.max(0,1-u*1.6)
    const pico=t*.070*Math.exp(-134*(u-.792)**2)
    const pliegue=sin(i*4.29+ajuste+j*.32)*(.023+.022*ajuste)
    const base=bajo+.084*ajuste+.044*sin(i*2.6+ajuste)+.031*sin(j*3.83)
    const y=base+(cima-base)*h+(pico-valle-.073*m*ajuste)*h**4+ond*(1-h)*.75
    const z=(r*u+(pliegue*(1-h)+t*.032*h)*u)*s
    pos.push(x,y,z)
    if(j===2||j===N-3)borde.push([x,y,z+s*.003])
    const k=i*N+j,l=i*N+(j+1)%N
    if(i>0)index.push(k-N,l-N,k,l-N,l,k)
   }
  }
  const last=(cortes.length-1)*N
  for(let i=1;i<N-1;i++)index.push(0,i+1,i,last,last+i,last+i+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
  return {g,borde}
 }
 const perfiles=[.07,.91,.58,.34].map(funda)
 for(let i=0;i<perfiles.length;i++){
  const {g,borde}=perfiles[i]
  shapes['funda'+i]=g
  for(const k of [0,1]){
   const curva=new T.CatmullRomCurve3(borde.filter((_,j)=>j%2===k).map(v=>new T.Vector3(...v)))
   shapes['ribete'+i+k]=new T.TubeGeometry(curva,24,.009,4,false)
  }
 }
 const latiguillo=new T.CatmullRomCurve3([[-.423,1.19,.286],[-.532,1.07,.287],[-.543,.91,.212],[-.493,.71,.123],[-.536,.502,.123],[-.629,.328,.109]].map(v=>new T.Vector3(...v)))
 shapes.latiguillo=new T.TubeGeometry(latiguillo,15,.008,5,false)
 shapes.ruedaMoto=new T.TorusGeometry(.196,.061,7,24)
 shapes.guardabarros=new T.TorusGeometry(.282,.027,6,16,2.38)
 shapes.aroMoto=new T.TorusGeometry(.134,.014,5,16)
 for(let [i,[x,z,a]] of [[238.26,202.3,.32],[238.26,203.87,.32],[238.26,205.44,.32],[238.26,207.01,.32],[239.142,208.539,.21],[239.751,210.015,.554]].entries()){
  frame(x,z,a,()=>{
   const color=i===1?salmon:azul,tapada=i!==1&&i!==2
   hit(.016,0,1.79,tapada?.736:.58,1.485)
   const ovo=(...a)=>obj('bulb',...a)
   for(let u of [-.61,.62]){
    obj('ruedaMoto',u,.337,0,1,1,1,goma)
    cyl(u,.337,0,.129,.054,gris,pi/2)
    cyl(u,.337,0,.043,.19,cromo,pi/2)
    for(let k of [-1,1]){
     obj('aroMoto',u,.337,.043*k,1,1,1,acero)
     for(let j=0;j<5;j++){
      const b=j*pi*.4+.08
      box(u+.081*cos(b),.337+.081*sin(b),k*.039,.118,.027,.014,cromo,0,0,b-.13)
     }
     cyl(u,.337,k*.098,.029,.013,acero,pi/2)
    }
   }
   for(let k of [-1,1])cyl(.136,.264,k*.116,.018,.414,negro,.37*k,.267)
   if(tapada){
    const q=i===0?0:i-2
    obj('funda'+q,0,0,0,1,1,1,[0x879497,0x697b87,0x9ca5a5,0x788385][q])
    for(let k=0;k<2;k++)obj('ribete'+q+k,0,0,0,1,1,1,0x505c60)
    for(let k of [-1,1]){
     box(.137,.597,.341*k,.04,.48,.012,0x495766,.01,.019*k,.064)
     box(.151,.42,.344*k,.065,.037,.019,0x323845)
     box(.354,.723,.332*k,.123,.051,.014,0xc3bb93,0,.085*k)
    }
    return
   }
   obj('latiguillo',0,0,0,1,1,1,goma)
   cyl(-.433,1.182,.216,.009,.165,cromo,-.994,.047)
   cyl(.165,.228,.201,.015,.392,gris,-.668,-.305)
   box(.12,.093,.316,.101,.022,.054,goma,0,0,.129)
   obj('guardabarros',-.61,.337,0,1,1,3.98,color,0,0,.41)
   for(let k of [-1,1]){
    cyl(-.542,.602,k*.094,.024,.547,cromo,0,-.254)
    cyl(-.577,.462,k*.091,.033,.25,acero,0,-.254)
    box(-.12,.468,.165*k,.62,.061,.031,color)
   }
   box(-.211,.468,0,.57,.065,.336,goma)
   for(let j=-3;j<=3;j++)box(-.247,.504,j*.035,.259,.006,.008,gris)
   ovo(-.43,.801,0,.182,.774,.409,color,0,0,.205)
   ovo(-.489,.901,0,.137,.572,.365,color,0,0,.122)
   ovo(-.604,.636,0,.441,.093,.204,color)
   ovo(-.459,1.185,0,.315,.251,.341,color)
   cyl(-.601,1.205,0,.094,.069,acero,0,pi/2)
   cyl(-.641,1.205,0,.077,.022,0xffedb5,0,pi/2)
   cyl(-.435,1.196,0,.019,.631,acero,pi/2)
   for(let k of [-1,1]){
    cyl(-.431,1.196,k*.298,.028,.131,goma,pi/2)
    cyl(-.442,1.299,k*.243,.009,.253,cromo,k*.42,.23)
    ovo(-.467,1.428,k*.308,.064,.109,.154,negro)
    ovo(-.444,1.431,k*.308,.034,.09,.13,0xb7d3dd)
    ovo(-.523,.966,k*.171,.062,.126,.055,oro)
   }
   obj('carenado',0,0,0,1,1,1,color)
   obj('asiento',0,0,0,1,1,1,i===1?cuero:negro)
   for(let k of [-1,1]){
    ovo(.386,.694,k*.243,.632,.247,.118,color)
    for(let j=0;j<3;j++)box(.324+j*.043,.673,k*.3,.014,.078,.009,negro,0,0,-.39)
    box(.57,.752,k*.281,.114,.021,.011,crema)
    box(.269,.967,k*.192,.043,.081,.013,gris,0,0,-.22)
    cyl(.69,.97,k*.188,.011,.274,acero,0,pi*.49)
    ovo(.841,.775,.128*k,.076,.06,.062,oro)
   }
   box(.269,1.018,0,.044,.017,.387,gris)
   ovo(.458,.433,-.125,.625,.234,.184,cromo)
   cyl(.57,.362,.154,.064,.648,gris,0,pi*.489)
   cyl(.57,.378,.186,.046,.53,acero,0,pi*.489)
   cyl(.89,.375,.145,.035,.077,negro,0,pi*.489)
   box(.865,.735,0,.065,.139,.217,gris,0,0,.169)
   box(.911,.789,0,.04,.074,.178,0xc72d21,0,0,.169)
   box(.896,.666,0,.022,.103,.154,crema,0,0,.169)
   if(i===2){
    ovo(.764,1.126,0,.45,.344,.495,negro)
    ovo(.764,1.136,0,.453,.064,.501,0xc8493c)
    box(.987,1.133,0,.014,.042,.086,cromo)
   }
  })
 }
}
