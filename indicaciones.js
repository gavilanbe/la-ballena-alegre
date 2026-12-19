// Señalización junto al ensanche. Dibujo vectorial propio a partir de la foto 189.
export function indicaciones(c,reverso=false){
 const ink='#0e1a2c',white='#fffeee'
 function dot(x,y,r,fill=ink){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
 function line(d,w=0,t=ink){let p=new Path2D(d);if(w){c.strokeStyle=t;c.lineWidth=w;c.stroke(p)}else{c.fillStyle=t;c.fill(p)}}
 function ring(x,y,r,w=3){dot(x,y,r);dot(x,y,r-w,white)}
 function arrow(k){c.translate(50,50);c.scale(reverso?-k:k,1);line('M-42 -16H-8L-14 -34H12L42 0L12 34H-14L-8 16H-42Z')}
 function cup(){
  line('M8 48H37V63Q37 68 32 68H12Q8 68 8 64Z M2 71H45L42 75H5Z')
  line('M36 49C48 46 48 62 36 62',3)
  line('M52 31H88L81 75H60Z M70 35Q68 15 54 19Q43 21 43 34H58M54 19L57 34 M47 23L57 34M65 23L57 34M43 32L57 34',1.8)
  line('M60 48L70 43L74 53L64 58Z M71 59L80 60L79 69L70 68Z')
 }
 function waves(x,y){for(let i=0;i<3;i++){c.save();c.translate(x,y+i*6);line('M0 0q4 -4 8 0t8 0t8 0t8 0',3);c.restore()}}
 const icons=[
 ()=>arrow(-1),()=>{ring(39,66,21,4);dot(40,29,6);line('M39 33L42 56H63L74 75L83 71M42 46H57',4)},
 ()=>{ring(50,50,21,1.3);line('M50 43L57 47L54 56H46L43 47Z M45 31L55 31L53 36H47Z M32 42L38 44V51L30 53Z M68 42L62 44V51L70 53Z M35 63L42 62L46 70L39 68Z M65 63L58 62L54 70L61 68Z');line('M50 45V33M43 48L35 47M55 48L65 47M47 54L41 64M53 54L59 64',1.2)},
 cup,()=>{dot(34,32,6);line('M22 72L36 58V44L50 28H68M35 44L51 58H64M52 66L63 77M68 64L87 83',5);line('M35 44L51 58L35 59Z');line('M22 72L10 61M10 61C-4 64 -3 42 8 48Q15 53 10 61',1.6)},
 ()=>arrow(1),()=>{dot(50,44,6);line('M37 78V60Q37 54 42 54H58Q63 54 63 60V78M46 57V96M54 57V96',5);waves(1,77);waves(67,77)},cup,
 ()=>{line('M9 78H92L87 85H13Z M14 76C5 32 51 35 65 51L78 45L85 51Q84 62 73 66L69 76Z');line('M34 42C22 23 43 21 30 4M43 42C31 23 52 21 39 4M54 42C48 30 70 21 57 4',2.2);line('M36 76Q34 55 65 55L79 46',2,white)},
 ()=>{line('M4 5H96V53H4ZM4 84H96V94H4Z M56 65H79V85H56Z');line('M29 43V26Q50 20 73 25V43Z',0,white);dot(52,42,7);dot(52,42,3,white);line('M34 29H43V34H34Z M50 29H67V34H50Z');line('M67 39V71',3)},
 ()=>arrow(1),()=>{c.fillStyle=ink;c.font='bold 14px Arial';c.fillText('JACUZZI',14,17);ring(50,62,28,1.2);dot(43,51,4);line('M37 79L46 59L54 75L63 68L73 72',5);waves(27,69);waves(45,69)},
 ()=>{line('M29 26Q33 18 51 18H65L62 11H44L46 7H66L70 26Z');line('M35 43H65V89H35Z',2);ring(50,61,11,1.5);dot(50,61,7)},
 ()=>{ring(51,51,31,3);dot(51,51,19);line('M17 35V83M83 25V83',5);line('M10 20V39H24V20M14 20V39M19 20V39',2.4)},
 ()=>{line('M7 67L91 53 M44 82L47 63H55L58 82Z',4);ring(51,62,6,3);dot(18,49,4);dot(78,36,4);line('M11 68L17 56L24 63L31 57L38 74M89 57L79 43L72 52L63 48L58 63',4)}
 ]
 c.lineJoin='round';c.lineCap='round'
 for(let i=0;i<15;i++){
 c.save();c.translate((i%5)*202+13,Math.floor(i/5)*205+11);c.fillStyle=white;c.fillRect(0,0,190,189);c.scale(1.89,1.89);icons[i]();c.restore()
 }
 for(let y of [207,412]){c.fillStyle='#885b10';c.fillRect(0,y,1024,3)}
}
