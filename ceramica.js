// Pareja original de bañistas para las placas de seis baldosas.
// Las figuras miran hacia cada paso. Referencias de formato y esmalte
// en el catálogo, 102, 103, 166 y 167.
export function pintarPlacas(c){
 const tinta='#3a302a',pelo='#303638',piel='#f2b969',luz='#ffe09a',azul='#21607b'
 function forma(d,f,trazo=3.6,color=tinta){
  const p=new Path2D(d)
  if(f){c.fillStyle=f;c.fill(p)}
  if(trazo){c.strokeStyle=color;c.lineWidth=trazo;c.stroke(p)}
 }
 function oval(x,y,w,h,f,trazo=0,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=f;c.fill()
  if(trazo){c.strokeStyle=tinta;c.lineWidth=trazo;c.stroke()}
 }
 const linea=(d,n=3.3,col=tinta)=>forma(d,null,n,col)
 function patron(){
  // Pescador de barba corta, jersey de rayas, gorra de lona y botón de latón.
  forma('M40 315Q45 265 96 251L117 227L155 226L164 251Q216 264 220 315Q159 351 40 315Z','#be4836',5)
  forma('M46 293Q123 318 215 295L219 311Q125 335 41 307Z','#ffe8b3',3)
  forma('M88 241Q127 263 169 239L178 260Q137 287 79 258Z',azul,4)
  forma('M173 187Q204 154 212 184Q220 213 180 214L173 219Q142 255 85 231Q52 221 55 178Q22 188 27 166Q31 155 63 148L73 111Q149 76 185 128Z',piel,4)
  forma('M67 154Q88 150 98 174Q98 205 60 196L58 179Q47 185 38 181Q70 177 67 154Z',luz,0)
  forma('M169 144L185 130Q203 130 190 177Q172 169 170 188L161 221Q151 248 116 260Q79 270 61 235Q43 235 44 221Q38 216 45 204Q43 186 61 183L71 190Q118 164 141 201Q169 187 169 144Z','#764234',4)
  forma('M60 196Q86 190 111 206Q82 238 60 211Z','#f0a256',3)
  forma('M60 197Q85 203 112 205Q72 223 60 197Z','#fff3c9',2.4)
  linea('M196 198Q212 174 190 187M94 133Q108 126 116 137M69 137L78 132',4.4)
  oval(75,150,3.8,7.8,pelo);oval(103,149,4.7,8.5,pelo)
  oval(127,168,12,6,'#dd8047',0,-.18)
  linea('M91 240l2 7M111 238l-2 10M127 232l-1 7M151 209l-5 8M66 221l3 7',2.7,'#c17f54')
  forma('M62 105Q28 90 40 69Q51 49 79 52Q134 11 187 55Q220 86 184 121Z','#5d9bb2',4)
  forma('M62 95Q135 73 191 96L186 129Q124 113 64 122Z',azul,4)
  forma('M146 113Q113 147 31 130Q11 124 30 116Q74 99 146 113Z','#334d5d',4)
  linea('M66 69Q98 53 130 51M151 48Q182 59 183 84',3,'#b6d2c4')
  oval(165,108,8,8,'#f3c14a',3);oval(163,105,3,2,'#fff6b0')
 }
 function banista(){
  // Baño de sol, cabello ondulado y flor blanca.
  forma('M40 186Q33 115 56 94Q74 45 124 55Q177 48 195 94Q212 119 197 164Q198 207 218 207Q216 231 192 233Q171 269 105 251Q67 263 50 237Q25 238 29 218Q11 211 40 186Z',pelo,4)
  forma('M46 307Q58 270 101 259L108 212L151 217L154 254Q202 265 217 312Q140 357 46 307Z',piel,4)
  forma('M35 310Q39 278 84 258Q105 311 175 261Q211 272 220 311Q132 358 35 310Z','#da882a',4)
  forma('M80 256Q104 290 173 253L193 264Q187 288 168 284Q151 313 133 294Q111 313 93 289Q68 291 64 268Z','#ffe77d',3.3)
  forma('M80 178Q53 157 47 181Q47 204 79 204Q103 250 163 226Q193 215 192 173Q228 176 219 162Q215 157 194 155Q190 106 151 93Q138 135 82 139Z','#f9c574',4)
  forma('M182 173Q170 171 160 185Q160 209 180 204L187 184Z','#ffda86',0)
  linea('M72 191Q53 172 57 190M126 136Q136 128 145 135M167 130Q176 121 184 132')
  for(const x of [140,178]){
   oval(x,150,4.7,9,pelo,0,-.18)
   linea('M'+x+' 144l5 -7M'+x+' 146l8 -3',2.4)
  }
  oval(117,175,15,7,'#e68851',0,.17)
  forma('M129 186Q150 199 176 186Q148 222 129 186Z','#bb4938',3)
  linea('M70 111Q96 84 118 92M41 210Q53 230 75 218M66 230Q78 241 88 232',3,'#7f7970')
  oval(67,205,8,9,'#b9382d',3)
  oval(66,221,6,9,'#f9d359',2)
  forma('M39 150Q32 109 58 79Q98 27 162 56Q185 65 197 103Q162 67 119 72Q67 75 39 150Z','#1d8385',4)
  for(let j=0;j<5;j++){
   c.save();c.translate(76,84);c.rotate(j*Math.PI*.4)
   oval(0,-17,11.8,16,'#fff2bf',2.8);c.restore()
  }
  oval(76,84,10,10,'#dfa134',3)
  for(let j=0;j<6;j++)oval(66+24*j,303+14*Math.sin(j*.628),4,4,'#ffeabc')
 }
 let seed=722
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let k=0;k<2;k++){
  c.save();c.translate(k*256,0)
  c.beginPath();c.rect(0,0,256,384);c.clip()
  c.lineCap=c.lineJoin='round'
  const esmalte=c.createLinearGradient(22,0,210,376)
  esmalte.addColorStop(0,'#efdc9c');esmalte.addColorStop(.46,'#ffecad');esmalte.addColorStop(1,'#e0c989')
  c.fillStyle=esmalte;c.fillRect(0,0,256,384)
  if(k)banista();else patron()
  c.lineWidth=4;c.strokeStyle='#4b4534';c.strokeRect(2,2,252,380)
  for(let i=0;i<3500;i++)oval(rand()*256,rand()*384,.32+rand()*.83,.24+rand()*.76,rand()<.49?'#502c201e':'#ffedb430')
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
   const x=i*128,y=j*128
   const br=c.createLinearGradient(x,y,x+64,y+129)
   br.addColorStop(0,'#fffdef3e');br.addColorStop(.29,'#fffef114');br.addColorStop(.37,'#fffdec20');br.addColorStop(.55,'#fffff400');br.addColorStop(1,'#542c1710')
   c.fillStyle=br;c.fillRect(x+3,y+3,122,122)
   c.strokeStyle='#35271577';c.lineWidth=1.6;c.strokeRect(x,y,128,128)
   c.strokeStyle='#fff9dc88';c.lineWidth=1.5;c.strokeRect(x+1.6,y+1.6,125,125)
  }
  c.restore()
 }
}
