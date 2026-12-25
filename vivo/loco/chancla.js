// La chancla que alguien pierde al salir corriendo del reto. La próxima vez que se vuelve está colgada
// de la verja con un cordel, bien puestecita, y con una etiqueta de cartón. Nadie sabe quién ha sido.
import * as T from 'three'
const {sin,cos,PI}=Math
const SUELA='#2f9fb8',PLANTA='#ffe08a',TIRA='#e4553f'
// La letra de la etiqueta, a rotulador, en trazos de 0 a 1.
const LETRAS=[[[[.4,1],[.4,1.02]],[[.45,.72],[.45,.5],[.12,.28],[.3,.02],[.75,.1]]],[[[0,1],[1,1]],[[.5,1],[.48,0]]],[[[.05,1],[.08,.25],[.5,0],[.9,.25],[.95,1]]],[[[0,1],[.5,.5]],[[1,1],[.45,0]]],[[[0,0],[.5,1],[1,0]],[[.22,.38],[.8,.4]]],[[[.15,.8],[.45,1],[.8,.76],[.45,.45],[.45,.3]],[[.45,.02],[.45,.0]]]]
export function crearChancla(K,M,S,mem){
 const suela=(q,f)=>{const s=new T.Shape();s.moveTo(0,-.105*q);s.bezierCurveTo(.040*q,-.105*q,.040*q,-.045*q,.034*q,0);s.bezierCurveTo(.030*q,.045*q,.052*q,.105*q,.004*q,.108*q);s.bezierCurveTo(-.050*q,.108*q,-.040*q,.045*q,-.034*q,0);s.bezierCurveTo(-.040*q,-.045*q,-.040*q,-.105*q,0,-.105*q);return new T.ExtrudeGeometry(s,{depth:f,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1,curveSegments:8}).rotateX(-PI/2)}
 const m=M.prop('La chancla perdida',({sumar,curva})=>{sumar(suela(1,.012),SUELA);sumar(suela(.92,.004),PLANTA,0,.014,0);for(const q of [-1,1])curva(TIRA,.0055,[[0,.016,-.066],[q*.016,.044,-.034],[q*.033,.036,0],[q*.038,.016,.026]])})
 const etiqueta=M.prop('La etiqueta de la chancla',({caja,curva})=>{caja('#c79f5f',0,-.030,0,.088,.040,.0022);curva('#d8cfb6',.0011,[[.030,-.014,-.002],[.018,.012,-.006],[0,.028,-.004]]);LETRAS.forEach((L,i)=>L.forEach(t=>curva('#26304f',.0013,t.map(([x,y])=>[.034-(i*.0118+x*.0088),-.041+y*.021,-.0024]),4)))})
 const cordel=M.prop('El cordel de la chancla',({curva})=>curva('#d8cfb6',.0016,[[.006,-.142,-.026],[.012,-.09,-.030],[.004,-.01,-.026],[0,.016,-.004],[-.004,.004,.018],[-.006,-.02,-.018],[-.013,-.10,-.031],[-.006,-.142,-.026]],5))
 const cuelga=new T.Group();cuelga.name='La chancla colgada';cuelga.position.set(-.837,.805,0);cuelga.add(cordel,etiqueta);etiqueta.position.set(.064,-.084,-.040);etiqueta.rotation.z=-.16;S.hojas[1].add(cuelga);cuelga.visible=false
 m.visible=false;K.scene.add(m)
 return {m,capa(si){for(const o of [m,etiqueta,cordel])o.layers.mask=si?1:0},
  // Se le cae de la mochila, da dos vueltas en el aire y rebota.
  pierde(b){const x=b.p.x,z=b.p.z,a=b.yaw+PI+.5;K.scene.add(m);cuelga.visible=false;m.visible=true;M.anima(.72,u=>{const f=u<.62?.86*(1-(u/.62)**2):.16*sin(PI*(u-.62)/.38);m.position.set(x+sin(a)*(.25+.75*u),M.suelo(x,z)+.014+f,z+cos(a)*(.25+.75*u));m.rotation.set(9*u,2+3*u,4*(1-u),'YXZ')},()=>{m.rotation.set(0,2.3,0);m.position.y=M.suelo(m.position.x,m.position.z)+.012;M.sonar('pasoSuelo',{x:m.position.x,z:m.position.z,fuerza:.5})});mem.c=1;mem.guarda()},
  cuelga(){mem.c=Math.max(2,mem.c);cuelga.add(m);m.position.set(0,-.168,-.012);m.rotation.set(-PI/2+.07,0,PI+.08,'ZYX');m.visible=cuelga.visible=true},
  guarda(){m.visible=cuelga.visible=false}}
}
