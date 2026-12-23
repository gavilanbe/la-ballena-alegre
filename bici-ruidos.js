// Los ruidos sueltos de la bici, cada uno en su ficha: cuánto dura, a qué volumen y cómo se hace con el sintetizador.
// Los que duran mientras se rueda (goma, cadena, derrape, viento) están en bici-sonido.js. Añadir uno es añadir una línea.
const {min,max,sin,PI}=Math
// Carraca del piñón: tics que se separan o se juntan.
const piñon=(k,t,dura,de,a,v,p=0)=>{let u=0;while(u<dura){const f=u/dura,s=de+(a-de)*f;k.aire(t+u,2900,1700,.007,v*(1-.55*f)*k.r(.7,1.1),p,2.2,.0006,7);k.tono(t+u,2480*k.r(.96,1.04),2300,.010,v*.35*(1-.5*f),p,.0006,8);u+=s}}
// Todo lo que va suelto en una bici con cesta: cadena, guardabarros y timbre temblando.
const cacharreo=(k,t,v,p=0)=>{k.granos(t+.006,.13,9,2050,.24*v,p);k.metal(t+.012,k.r(690,780),.10*v,.17,p);k.tono(t+.020,1183,1183,.24,.050*v,-p,.002,6);k.tono(t+.026,2171,2171,.15,.028*v,p,.002,7);k.madera(t+.018,k.r(330,380),.10*v,p)}
const muelleo=(k,t,f,v)=>k.tono(t,f*1.22,f,.13,v,0,.004,5.4,2,.035,31)
export const RUIDOS_BICI={
 'bici:salta':{dura:.34,vol:.17,hace(k){k.aire(0,260,980,.11,.42,0,1.1,.012,4.4);k.tono(.004,168,322,.10,.30,0,.006,5,1);muelleo(k,.03,395,.10);k.aire(.055,1500,2600,.09,.13,.1,1.2,.02,4)}},
 'bici:cae':{dura:.44,vol:.25,hace(k){k.golpe(0,112,.62,0,1.35);k.aire(0,360,150,.12,.50,0,1.2,.0016,5.4);k.aire(.003,1300,520,.05,.24,0,.9,.001,6);cacharreo(k,.004,1);muelleo(k,.035,300,.13)}},
 'bici:caeTierra':{dura:.46,vol:.25,hace(k){k.golpe(0,96,.48,0,1.4);k.aire(0,540,190,.17,.60,0,.8,.002,5);k.granos(.002,.22,26,1250,.34);cacharreo(k,.012,.55)}},
 'bici:caeBlando':{dura:.44,vol:.23,hace(k){k.tono(0,130,72,.12,.42,0,.003,6,4);k.aire(0,760,260,.21,.52,0,.7,.004,4.6);k.granos(.004,.24,20,2300,.20);cacharreo(k,.016,.4)}},
 'bici:pata':{dura:.36,vol:.15,hace(k){k.tono(0,520,760,.05,.10,0,.004,5,1,.06,42);k.pestillo(.045,.62);k.metal(.050,1240,.16,.16);k.golpe(.058,190,.20)}},
 'bici:roce':{dura:.36,vol:.13,hace(k){k.aire(0,900,620,.09,.24,0,1.3,.01,4);cacharreo(k,.01,.85)}},
 'bici:golpe':{dura:.46,vol:.21,hace(k){k.golpe(0,146,.52,0,1.1);k.metal(.003,560,.20,.22);cacharreo(k,.008,1.1)}},
 'bici:choca':{dura:.66,vol:.27,hace(k){k.golpe(0,120,.74,0,1.5);k.madera(.002,205,.30);k.metal(.004,352,.13,.17,-.1);cacharreo(k,.010,1.1);k.aire(.002,2300,700,.16,.42,0,.8,.001,5.4);k.granos(.010,.26,22,1500,.34);k.tono(.012,1183,1181,.26,.050,.12,.002,6);k.tono(.016,2171,2168,.16,.030,0,.002,6);cacharreo(k,.13,.6,.1)}},
 'bici:caida':{dura:1.42,vol:.25,hace(k){
  k.golpe(0,104,.66,-.05,1.5);k.metal(.004,430,.26,.34,-.1);cacharreo(k,.006,1.4,-.1);k.madera(.020,240,.34,.12)
  k.golpe(.115,150,.34,.1);k.metal(.118,610,.15,.22,.1);cacharreo(k,.120,.9,.12);k.golpe(.215,172,.17);cacharreo(k,.218,.45)
  k.aire(.001,2600,760,.20,.46,0,.7,.001,5);k.granos(.012,.34,30,1350,.36);k.aire(.117,2000,640,.14,.30,.1,.8,.001,5.4);k.tono(.016,1183,1181,.34,.055,.16,.002,5);k.tono(.13,2171,2168,.2,.022,0,.002,6)
  piñon(k,.26,1.02,.021,.088,.22,.12)}},   // la rueda de arriba se queda girando sola
 'bici:arranca':{dura:.40,vol:.14,hace(k){k.aire(0,380,1250,.24,.40,0,1.05,.03,3.6);k.metal(.004,980,.09,.09);k.pestillo(.010,.26);k.aire(.02,840,620,.07,.22,0,1.5,.004,5,58)}},
 'bici:tiron':{dura:.70,vol:.20,hace(k){k.granos(0,.09,14,980,.42);k.aire(0,1100,520,.09,.46,0,.8,.002,4.6);k.aire(.02,380,1900,.26,.66,-.15,.62,.07,2.4);k.aire(.16,1700,420,.44,.40,.2,.6,.06,3.2)}},
 'bici:viene':{dura:.52,vol:.13,hace(k){for(let i=0;i<17;i++){const t=.024*i*(1-.010*i),v=.12+.36*(i/17);k.aire(t,2800,1700,.008,v*k.r(.7,1.1),.3-.3*i/17,2.1,.0006,7)}k.aire(0,300,700,.40,.24,.2,1,.18,3)}},
 // Un silbido con los dedos no: el de llamar a un perro, redondo y con el final hacia arriba.
 'bici:silbido':{dura:.66,vol:.13,hace(k){k.tono(0,1180,1480,.15,.50,0,.022,1.6,1,.006,6);k.aire(0,1300,1500,.15,.10,0,8,.03,2);k.tono(.19,1420,1960,.32,.52,0,.030,1.9,2,.008,6);k.aire(.19,1500,1980,.30,.10,0,8,.03,2)}},
 'bici:chispa':{dura:.30,vol:.12,hace(k){k.tono(0,1318,1318,.24,.30,-.1,.002,6);k.tono(.055,1976,1976,.22,.24,.1,.002,6)}},
 'bici:cromo':{dura:.20,vol:.10,hace(k){for(let i=0;i<4;i++)k.aire(i*.030,1900,1200,.012,.5*k.r(.8,1.1),0,1.8,.0008,6)}}
}
