// Se acabó: la bandeja vuelve a las manos, cruza la sala y entra en su guía del carro. Clonc.
import {rica,obrador,azar,suave,mez} from './formas.js'
import {espera,durante} from './mando.js'
import {agarra} from './linea.js'
import {bodegon} from './gente.js'
import {camina,crearPaso,ruta,lado,fuera,atras,LEJOS,ALTO} from './andar.js'
import {SUELO,SILLAS,CARRO} from './medidas.js'
const {sin,cos,hypot,atan2,PI,random,min}=Math,vuelta=a=>atan2(sin(a),cos(a)),elige=L=>L[random()*L.length|0],DELANTE=3.36
// Las guías del carro: qué altura y qué lado. Las de abajo ya vienen ocupadas; la tuya entra arriba, un día a cada lado.
const YA=[[[0,-1],[0,1],[1,-1]],[[0,1],[1,1],[1,-1],[0,-1]],[[0,-1],[1,1],[2,-1]]],VAN=[[3,-1],[3,1]],guia=([k,c])=>[CARRO.x,CARRO.alturas[k],CARRO.z+c*.415]
export function crearCarro(raiz){let malla=null,hay='';return {
 // `n`, la visita. `tuya`: lo que queda en los platos de la que se acaba de meter, para que siga ahí al soltarla.
 pon(n,tuya=null){const k=n+(tuya?'+':'');if(k===hay)return;hay=k;malla?.removeFromParent();malla?.geometry.dispose();const o=obrador(),az=azar(909),una=(s,que)=>{const [x,y,z]=guia(s);o.en(x,y,z,PI/2,o=>bodegon(o,az,que,{come:.16}))};[...YA[n%3].filter(([k,c])=>!(k===2&&c===VAN[n%2][1])),...n>0?[VAN[(n-1)%2]]:[]].forEach((s,i)=>una(s,[[2,5],[7,4],[0,5],[6,4]][i%4]));if(tuya)una(VAN[n%2],tuya);malla=o.malla('Bandejas del carro',rica);raiz.add(malla)},lejos(s){if(malla)malla.visible=!s},hueco:n=>guia(VAN[n%2])}}

export function*recoger(q){
 const {B,G,M,mando:m,carro}=q,y=m.yo,R=B.grupo,s=q.elegida??0,S=SILLAS[s],[x0,z0]=lado(s),gT=atan2(R.position.x-x0,R.position.z-z0);q.cosas=[]
 m.pon(x0,z0,gT);const vista=(k,c)=>q.plano([y.x+sin(y.g)*.17,SUELO+1.30,y.z+cos(y.g)*.17],[y.x+sin(y.g)*1.1,SUELO+.70,y.z+cos(y.g)*1.1],{fov:64,k,corte:c,vmax:99});vista(9,true);agarra(q,.03);yield*espera(.16)
 // Arriba con ella: ahora pesa menos.
 q.suena('tintineo');const a=R.position.clone(),r0=R.rotation.y,L=ruta(y,[DELANTE,CARRO.z]),g1=gT+vuelta(atan2(L[0][0]-y.x,L[0][1]-y.z)-gT),r1=r0+vuelta(g1-r0);yield*durante(.50+.22*min(1,Math.abs(r1-r0)/PI),u=>{const k=suave(u);y.g=mez(gT,g1,k);R.position.set(mez(a.x,y.x+sin(y.g)*LEJOS,k),mez(a.y,ALTO,suave(min(1,u*1.4)))+.04*sin(PI*k),mez(a.z,y.z+cos(y.g)*LEJOS,k));R.rotation.set(-.04*sin(PI*k),mez(r0,r1,k),0,'YXZ');vista(12)});R.rotation.y=y.g
 if(q.paso){q.paso.pega=.3;q.paso.v=q.paso.peligro=0;q.paso.volado=false;q.paso.gracia=.5}let avisa=0
 const n=q.V.n,[hx,hy,hz]=carro.hueco(n),llega=auto=>hypot(y.x-DELANTE,y.z-CARRO.z)<(auto?.6:.62)?true:null
 const paso=q.paso||=crearPaso(q);paso.ligera=1.32;yield*camina(q,{cosas:()=>[{x:CARRO.x,y:1.0,z:CARRO.z,r:.5,carro:true}],ruta:()=>ruta(y,[DELANTE,CARRO.z]),llega,pasa(p){if(llega(false)&&!q.aprieta&&Math.abs(p.v)<.5)return null;avisa-=.016;if(fuera(q)){if(avisa<0){avisa=3.5;G.montse.dice(M,elige(['¡El carro está ahí, a la derecha!','¡Eh! ¡La bandeja, al carro!']),{dur:2})}return atras(q,p)}}})
 // Se cuadra con su guía, se asoma y, de un empujón, adentro.
 const g0=y.g,p0=R.position.clone(),x1=y.x,z1=y.z,rr=R.rotation.y,ojo=()=>q.plano([y.x+(innerWidth<innerHeight?.30:.10),1.62,y.z-.05],[hx-.1,mez(hy,1.0,.35),hz],{fov:62,k:7,vmax:9,atras:0,sube:-.12,abre:-10});yield*durante(.42,(u,dt)=>{const k=suave(u);y.g=g0+vuelta(PI/2-g0)*k;y.x=mez(x1,DELANTE-.02,k);y.z=mez(z1,hz,k);R.position.set(mez(p0.x,CARRO.x-.56,k),mez(p0.y,hy+.018,k),mez(p0.z,hz,k));R.rotation.set(0,rr+vuelta(PI/2-rr)*k,0,'YXZ');if(dt)q.K.anda(.7,dt);ojo()})
 agarra(q,-.19);yield*espera(.10);q.suena('carro');const x2=R.position.x;yield*durante(.30,u=>{const k=u*u*(2.2-1.2*u);R.position.x=mez(x2,hx,k);R.position.y=hy+.018*(1-min(1,u*4));m.cuerpo.inclina=.12*suave(u);y.x=DELANTE-.02+.36*suave(u);ojo()});q.tiembla(1.1);B.golpe(1.4);yield*durante(.20,u=>{R.position.x=hx-.016*sin(PI*u)*(1-u)});m.suelta()
 // Las manos se sacuden: hecho.
 yield*durante(.24,u=>{m.cuerpo.inclina=.12*(1-u)});const o=[0,1].map(i=>({f:'abierta',toma:true,rx:-1.55,ry:0,rz:0,v:18,x:0,y:0,z:0}));let f=0;for(const i of [0,1])m.mano(i,()=>{o[i].x=y.x+.40+(i?1:-1)*.030*sin(f*24);o[i].y=1.17+(i?1:-1)*.020*cos(f*24);o[i].z=y.z+(i?-1:1)*(.020+.006*sin(f*12));return o[i]});q.suena('servilleta',{fuerza:.8,tono:1.2})
 q.V.n++;q.V.visto=q.hoy;q.K.save?.();q.hecho=true;G.montse.dice(M,q.comido===false?elige(['¿Y te dejas eso? Bueno, mañana más.','¡Qué poquito comes, criatura!']):elige(['¡Así da gusto! ¡Hasta mañana, guapa!','¡Así da gusto! Todos igual que tú, ¿eh?']),{dur:2.2});q.suena('reconoce')
 yield*durante(.62,(u,dt)=>{f+=dt||0});m.suelta();yield*espera(.5);q.fin=true}
