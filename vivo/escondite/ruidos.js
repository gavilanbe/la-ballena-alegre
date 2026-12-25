// Lo que suena jugando al escondite. Cada ficha: cuánto dura, a qué volumen y cómo se hace (herramientas de efectos.js).
const {exp,min,max,sin,PI}=Math
const S=(dura,vol,hace)=>({dura,vol,hace})
// Una vocal cantada o gritada: armónicos con la boca puesta en dos sitios. `de` y `a`: la nota al empezar y al acabar.
const BOCA={a:[820,1350],e:[480,2050],i:[320,2500],o:[500,920],u:[340,760],m:[260,1100]}
const vocal=(k,t,v,de,a,dur,g=1,p=0,{ataque=.012,cola=1.7,vib=.008,hz=7,aire=.10}={})=>{const [f1,f2]=BOCA[v],m=(de+a)/2;for(let h=1;h<10;h++){const F=m*h,q=exp(-(((F-f1)/210)**2))+.55*exp(-(((F-f2)/330)**2))+.10/h;if(q>.045&&F<5200)k.tono(t,de*h,a*h,dur,.34*q*g,p,ataque,cola,1,vib,hz)}k.aire(t,f2,f2*.8,dur*.8,aire*g,p,2,ataque,2)}
const nota=(k,t,f,v,p=0,d=.52)=>{k.tono(t,f,f,d,.62*v,p,.0022,6);k.tono(t,3.93*f,3.92*f,.12,.18*v,-p,.0012,8);k.aire(t,900,360,.03,.2*v,p,1.6,.0008,6)}
const ja=(k,t,f,g,p=0)=>{k.aire(t,1500,1000,.05,.30*g,p,2.2,.006,3);vocal(k,t+.012,'a',f*1.12,f*.86,.085,g,p,{cola:2.4,aire:.2})}
export const RUIDOS_ESCONDITE={
 'esc:pinza':S(.22,.17,k=>{k.madera(0,k.r(1500,1800),.55);k.pestillo(.002,.40);k.tono(.004,k.r(2300,2700),2100,.07,.16,0,.0008,6);k.aire(0,2600,1300,.02,.4,0,1.3,.0006,6)}),
 'esc:tiron':S(.42,.13,k=>{k.aire(0,520,1700,.20,.7,0,.9,.03,2.6);k.aire(.10,1500,700,.24,.35,.1,1,.03,3);k.granos(.02,.16,10,2400,.18)}),
 'esc:sabana':S(.78,.17,k=>{k.aire(0,1500,380,.34,.75,-.1,.8,.02,2.6);k.aire(.20,700,260,.40,.55,.1,.9,.05,2.8);k.golpe(.30,92,.28,0,1.3);k.granos(.05,.4,14,2100,.12)}),
 'esc:roza':S(.40,.08,k=>{k.aire(0,900,1500,.20,.6,0,1.1,.05,2);k.aire(.14,1300,800,.22,.4,.1,1.2,.04,2.4)}),
 // Pisadas de quien busca: goma sobre baldosa mojada con el eco del cuarto, y las de fuera.
 'esc:paso':S(.42,.19,k=>{const p=k.r(-.1,.1);k.golpe(0,k.r(128,150),.62,p,.8);k.aire(.001,k.r(1500,1900),700,.032,.55,p,1.1,.0009,6);k.aire(.030,2600,1900,.040,.16,-p,2.2,.004,4);for(const [t,g] of [[.072,.20],[.128,.12],[.21,.06]]){k.golpe(t,150,g,-p,.8);k.aire(t,1300,620,.03,g*.9,-p,1.2,.002,5)}}),
 'esc:tierra':S(.30,.15,k=>{k.golpe(0,k.r(104,122),.52,0,.9);k.granos(.004,.13,14,k.r(1500,2100),.42);k.aire(0,1100,480,.07,.40,0,1,.002,5)}),
 'esc:pisa':S(.30,.15,k=>{k.golpe(0,k.r(104,122),.52,0,.9);k.granos(.004,.13,14,k.r(1500,2100),.42);k.aire(0,1100,480,.07,.40,0,1,.002,5)}),
 // Cada suelo suena a lo suyo: la arena se hunde y cruje, la losa contesta seca y la baldosa mojada chapotea.
 'esc:arena':S(.34,.19,k=>{k.golpe(0,k.r(74,88),.42,0,1.2);k.aire(0,620,340,.13,.75,0,.8,.016,2.4);k.granos(.004,.20,34,k.r(2300,2900),.46);k.aire(.07,1700,900,.10,.22,0,1,.03,3)}),
 'esc:losa':S(.24,.17,k=>{k.golpe(0,k.r(152,176),.52,0,.6);k.madera(.0005,k.r(380,430),.16);k.aire(.0005,k.r(1700,2100),820,.026,.55,0,1.2,.0008,6);k.aire(.022,900,600,.03,.16,0,1.4,.003,4)}),
 'esc:mojado':S(.52,.20,k=>{const p=k.r(-.1,.1);k.golpe(0,k.r(120,140),.50,p,.8);k.aire(.001,2600,1100,.085,.62,p,.9,.004,3);k.gotas(.012,.16,7,k.r(1500,1900),.42,.2);k.aire(.05,1500,2700,.07,.22,-p,1.6,.02,3);for(const [t,g] of [[.080,.16],[.15,.09]]){k.golpe(t,150,g,-p,.8);k.aire(t,1900,900,.04,g*1.2,-p,1.1,.003,4)}}),
 'esc:latido':S(.44,.22,k=>{k.tono(0,74,44,.13,.95,0,.006,5,4);k.aire(0,190,90,.05,.25,0,1.2,.004,5);k.tono(.155,62,40,.15,.62,0,.006,5,4)}),
 // La risa que no sale: aire por la nariz con la boca cerrada.
 'esc:aguanta':S(.52,.12,k=>{const f=k.r(300,360);for(let i=0;i<3;i++){const t=.004+i*.135;k.aire(t,1700,900,.075,.60,0,2.6,.010,3);vocal(k,t,'m',f*1.12,f*.92,.080,.62*(1-.15*i),0,{aire:.25})}}),
 'esc:tapa':S(.24,.13,k=>{k.aire(0,900,1900,.10,.5,0,1.2,.03,2.4);k.aire(.085,1000,520,.05,.62,0,1.4,.001,6);k.tono(.085,240,170,.06,.30,0,.002,6)}),
 // Se escapa: primero los mofletes y luego todo lo demás.
 'esc:revienta':S(1.5,.21,k=>{k.aire(0,520,900,.20,.95,0,2.2,.006,1.6,52);k.aire(.015,2400,1800,.17,.45,0,1.1,.01,2);k.tono(0,150,210,.17,.38,0,.01,1.6,1,.08,46);const f=k.r(400,450);for(let i=0;i<7;i++)ja(k,.22+i*.150*(1+.02*i),f*(1.18-.05*i),.95-.09*i,i%2?.08:-.08)}),
 'esc:boquea':S(.62,.15,k=>{k.aire(0,600,2300,.30,1,0,1.5,.06,1.6);vocal(k,.02,'a',330,460,.22,.32,0,{ataque:.06,aire:.5});k.aire(.36,1700,700,.22,.5,0,1.2,.03,2.4)}),
 'esc:uf':S(.55,.10,k=>{k.aire(0,1500,480,.46,1,0,1.2,.05,1.8);vocal(k,.02,'u',260,190,.26,.25,0,{ataque:.05,aire:.4})}),
 'esc:tripa':S(1.05,.15,k=>{let t=0;for(let i=0;i<11;i++){const f=k.r(70,128)*(1+.5*sin(i*.9));k.tono(t,f*.8,f*1.5,.085,.55*k.r(.5,1),k.r(-.1,.1),.012,2.4,2,.10,24);k.aire(t,320,560,.05,.20,0,2.4,.01,3);t+=k.r(.055,.105)}k.tono(t,150,420,.10,.32,0,.02,2.6,2,.06,30)}),
 // La mosca va y viene; el lado lo pone quien la oye.
 'esc:mosca':S(1.15,.045,k=>{for(const [t,a,b,d,g] of [[0,182,206,.42,.55],[.38,210,172,.36,.9],[.72,176,236,.38,.6]])for(let h=1;h<9;h++)k.tono(t,a*h,b*h,d,.34*g/(1+.55*h),0,.08,1,1,.020,19)}),
 'esc:posa':S(.06,.04,k=>{k.aire(0,3600,2400,.014,.5,0,1.8,.0005,7);k.aire(.030,3200,2400,.010,.3,0,1.8,.0005,7)}),
 // Dos nudillos en una puerta hueca, y lo que contesta una señora que no es una señora.
 'esc:toctoc':S(.62,.24,k=>{for(const [t,g] of [[0,1],[.165,.85],[.33,.95]]){k.golpe(t,186,.62*g,0,.8);k.madera(t,330,.62*g);k.aire(t,1900,800,.018,.5*g,0,1.2,.0006,6);k.golpe(t+.075,190,.13*g,.1,.8)}}),
 'esc:ocupado':S(1.05,.17,k=>{vocal(k,.01,'o',520,560,.17,.85,0,{vib:.022});k.aire(.195,2300,1500,.018,.55,0,1.6,.001,6);vocal(k,.215,'u',600,640,.17,.80,0,{vib:.022});k.golpe(.405,200,.24,0,.5);vocal(k,.420,'a',760,690,.29,1.05,0,{vib:.030,hz:7.5});k.golpe(.715,170,.18,0,.5);vocal(k,.730,'o',600,430,.27,.75,0,{vib:.030})}),
 'esc:miau':S(1.0,.16,k=>{vocal(k,0,'m',430,560,.12,.5,0,{aire:.1});vocal(k,.08,'i',560,770,.20,.8,0,{ataque:.03,cola:.9});vocal(k,.24,'a',780,690,.28,1,0,{ataque:.03,cola:1,vib:.02});vocal(k,.47,'u',680,420,.38,.7,0,{ataque:.03,cola:1.8,vib:.025})}),
 'esc:zuecos':S(.36,.12,k=>{for(const t of [0,.19]){k.tono(t,520,900,.055,.30,0,.006,3,2,.05,33);k.aire(t,1700,2500,.05,.35,0,2,.01,3);k.golpe(t+.050,230,.26,0,.5)}}),
 'esc:portazo':S(.85,.26,k=>{k.pestillo(0,.7);k.tono(.02,360,520,.16,.10,.1,.03,2,2,.07,29);k.golpe(.10,96,.95,0,1.4);k.madera(.102,210,.7);k.aire(.10,1300,340,.14,.75,0,.9,.001,5);k.golpe(.23,120,.30,-.2,1.2);k.golpe(.37,120,.14,.2,1.2);k.metal(.11,900,.12,.14)}),
 'esc:bisagra':S(.55,.07,k=>{k.tono(0,300,470,.24,.42,0,.05,1.4,3,.09,23);k.tono(.20,470,380,.26,.32,.1,.05,1.6,3,.08,27);k.aire(0,1200,1900,.34,.18,0,2.4,.08,2)}),
 // El cubo de plástico: roce, hueco y tapa que da la vuelta sobre su canto.
 'esc:cubo':S(.45,.17,k=>{k.aire(0,700,1250,.17,.55,0,1.6,.03,2.4,64);k.tono(.13,168,150,.16,.55,0,.003,4,3);k.madera(.13,260,.24);k.aire(.13,900,420,.06,.4,0,1.1,.001,5)}),
 'esc:tapaCae':S(1.0,.20,k=>{let t=0;for(let i=0;i<9;i++){const g=.95*(.80**i);k.tono(t,205+8*i,176+8*i,.10,.62*g,i%2?.12:-.12,.0016,5,3);k.madera(t,300,.34*g);k.aire(t,1300,640,.03,.42*g,0,1.2,.0007,6);t+=.20*(.82**i)}}),
 'esc:coscorron':S(.50,.25,k=>{k.golpe(0,134,.95,0,1.1);k.madera(.001,245,.75);k.loza(.002,610,.34,.05);k.tono(.004,392,370,.30,.16,0,.003,4)}),
 // Palmada en la chapa del tobogán: retumba y vibra.
 'esc:chapa':S(1.05,.27,k=>{k.golpe(0,88,1,0,1.5);for(const [f,g,d] of [[117,.55,.70],[196,.42,.55],[283,.30,.42],[431,.20,.30],[667,.12,.2]])k.tono(.002,f*1.03,f,d,g,f%2?.1:-.1,.003,4,3,.012,9);k.aire(0,1500,420,.09,.60,0,.9,.0008,5);k.metal(.003,740,.10,.2)}),
 'esc:barras':S(.62,.19,k=>{for(let i=0;i<7;i++){const t=i*.068*k.r(.8,1.2);k.metal(t,k.r(520,940),.30*k.r(.6,1),.10,i%2?.25:-.25);k.golpe(t,170,.24,0,.6);k.aire(t,2100,1200,.02,.2,0,1.4,.0008,6)}}),
 'esc:bu':S(.55,.24,k=>{k.golpe(0,150,.5,0,.7);vocal(k,.012,'u',300,215,.42,1.35,0,{ataque:.008,cola:1.5,vib:.03,hz:9,aire:.25})}),
 'esc:susto':S(.62,.19,k=>{vocal(k,0,'a',620,930,.13,.9,0,{ataque:.008,cola:.8});vocal(k,.12,'a',930,560,.40,1,0,{ataque:.004,cola:1.7,vib:.035,hz:11})}),
 'esc:ay':S(.42,.20,k=>{vocal(k,0,'a',560,640,.12,1,0,{ataque:.008,cola:.9});vocal(k,.105,'i',640,480,.24,.85,0,{ataque:.01,cola:1.8})}),
 'esc:fantasma':S(1.4,.17,k=>{vocal(k,0,'u',250,430,.55,.85,-.2,{ataque:.12,cola:.7,vib:.03,hz:5.5,aire:.4});vocal(k,.50,'u',430,230,.80,.9,.2,{ataque:.06,cola:1.3,vib:.035,hz:5.5,aire:.4})}),
 // Cosquillas: la risa sube cada vez más.
 'esc:cosquillas':S(.92,.17,k=>{const f=k.r(500,560);for(let i=0;i<8;i++)ja(k,.004+i*.104,f*(1+.035*i),.55+.05*i,i%2?.1:-.1)}),
 'esc:hojas':S(.52,.16,k=>{k.granos(0,.40,58,3300,.42);k.aire(0,2600,1700,.34,.55,0,.8,.04,2.4);k.madera(.06,820,.14);k.madera(.17,1010,.10)}),
 'esc:estalla':S(.95,.23,k=>{k.aire(0,3400,900,.24,1.1,0,.7,.003,3);k.granos(.01,.75,90,3100,.45);k.golpe(0,210,.42,0,.8);k.granos(.32,.5,26,2300,.22)}),
 // La base: ladrillo y cal, con el soportal contestando; y la farola, que es un tubo.
 'esc:muro':S(.75,.33,k=>{k.golpe(0,118,1,0,1.2);k.aire(0,1500,620,.055,1,0,1.1,.0008,6);k.aire(.001,3400,2200,.03,.4,.1,1,.0008,6);k.granos(.01,.24,22,2600,.24);for(const [t,g] of [[.085,.26],[.165,.14],[.27,.07]]){k.golpe(t,130,g,k.r(-.4,.4),1);k.aire(t,1300,520,.04,g,k.r(-.4,.4),1.2,.002,5)}}),
 'esc:farola':S(1.6,.28,k=>{k.golpe(0,120,.8,0,1);k.aire(0,1700,700,.03,.7,0,1.1,.0008,6);for(const [f,g,d] of [[208,.62,1.3],[411,.34,.95],[689,.26,.7],[1043,.16,.5],[1490,.09,.32]]){k.tono(.001,f*1.004,f,d,g,.12,.002,3.2,1,.003,5);k.tono(.002,f*1.011,f*1.007,d*.8,g*.4,-.12,.002,3.6,1)}}),
 // Se salva todo el mundo: cuatro notas que suben a la carrera y el corro que salta.
 'esc:salva':S(1.9,.21,k=>{[[0,523],[.105,659],[.21,784],[.315,1047]].forEach(([t,f],i)=>nota(k,t,f,.8,i%2?.12:-.12));for(const f of [523,659,784,1047])nota(k,.47,f,.52,f%3?.2:-.2,.9);for(const [f,p] of [[330,-.35],[415,.3],[494,-.1],[560,.4]]){vocal(k,.50+k.r(0,.02),'e',f*.92,f*1.12,.26,.42,p,{cola:1});vocal(k,.80+k.r(0,.02),'e',f*1.16,f*.98,.52,.40,p,{cola:1.6})}}),
 // Lo que se grita al llegar, sílaba a sílaba: «¡Por-mí-y-por-to-dos-mis-com-pa-ñe-ros!», cantado como se canta en un patio.
 'esc:pormi':S(2.15,.24,k=>{[[0,'o',1,.10,.8],[.125,'i',1.5,.20,1.1],[.345,'i',1.26,.08,.7],[.445,'o',1.26,.10,.8],[.570,'o',1.5,.12,1],[.700,'o',1.33,.10,.8],[.830,'i',1.26,.09,.8],[.945,'o',1.26,.10,.8],[1.065,'a',1.33,.11,.9],[1.195,'e',1.78,.24,1.2],[1.450,'o',1.5,.42,1.1]].forEach(([t,v,f,d,g],i)=>{if(![1,2,9].includes(i))k.aire(t,[0,0,0,0,2600][i]||1500,700,.018,.5,0,1.3,.0008,6);if(i===1||i===9)vocal(k,t-.03,'m',430*f,440*f,.05,.4);vocal(k,t,v,430*f,430*f*(i===10?.90:1.03),d*1.35,g,0,{ataque:.008,cola:1.3,vib:i>8?.022:.006,hz:7});if(i===5||i===6||i===10)k.aire(t+d,5200,4300,.05,.26,0,1.6,.01,3)})}),
 'esc:porti':S(.90,.22,k=>{k.aire(0,1500,700,.018,.5,0,1.3,.0008,6);vocal(k,0,'o',430,450,.13,.8,0,{ataque:.008,cola:1.2});k.aire(.150,1700,800,.018,.5,0,1.3,.0008,6);vocal(k,.155,'a',640,760,.20,1.1,0,{ataque:.008,cola:1});vocal(k,.330,'i',740,520,.36,1,0,{ataque:.012,cola:1.5,vib:.022})}),
 // La risa que se le escapa a quien está escondido: con la mano en la boca, por la nariz, y un gallito al final.
 'esc:ahogada':S(.80,.13,k=>{const f=k.r(420,520);for(let i=0;i<4;i++){const t=.004+i*.120;k.aire(t,2100,1200,.055,.55,0,2.4,.006,3);vocal(k,t+.006,'m',f*(1.05+.06*i),f*(.94+.06*i),.075,.7*(1-.1*i),0,{aire:.22})}k.aire(.49,900,1900,.10,.5,0,1.6,.03,2);vocal(k,.50,'i',f*1.7,f*1.25,.16,.42,0,{ataque:.02,cola:1.5})}),
 'esc:pillado':S(.95,.17,k=>{[[0,523],[.15,494],[.30,466],[.47,349]].forEach(([t,f],i)=>{nota(k,t,f,i===3?.9:.62,0,i===3?.7:.3)});k.tono(.47,176,120,.32,.30,0,.01,2.6,3,.03,7)}),
 // Pistas falsas y sitios vacíos.
 'esc:nada':S(.34,.10,k=>{nota(k,0,392,.5,0,.2);nota(k,.12,330,.45,0,.25)}),
 'esc:ojo':S(.55,.13,k=>{k.tono(0,1568,1568,.10,.32,-.15,.002,6);k.tono(.085,2093,2093,.34,.40,.15,.002,5);k.tono(.085,4186,4186,.12,.08,0,.001,7)}),
 'esc:chorro':S(1.5,.075,k=>{k.aire(0,2100,2300,1.45,.62,0,.9,.18,.35);k.aire(0,760,820,1.45,.40,.1,1.4,.18,.35);k.gotas(.05,1.3,26,1500,.30,.2)}),
 'esc:llave':S(.40,.12,k=>{k.tono(0,880,1240,.14,.20,0,.02,2,2,.05,31);k.metal(.10,1500,.10,.08);k.aire(0,2400,900,.24,.5,0,1.1,.01,2.6);k.gotas(.24,.10,2,1400,.4,0)})
}
