// La siesta: una hamaca vacía que se mece sola. Lo que pasa dentro está en hamacas/siesta.js; aquí solo
// se elige la que tienes a la vista y se la deja llamar.
const {sin,cos,max,sign}=Math
// Se ve si se ve el costado que da a quien mira: ella misma tapa su centro.
const alLado=(M,h)=>{const {p}=M.K,lx=cos(h.g),lz=-sin(h.g),s=sign((p.x-h.x)*lx+(p.z-h.z)*lz)||1;return M.seVe(h.x+lx*s*.7,h.z+lz*s*.7,.8,.2)}
export default {
 id:'siesta',nombre:'La siesta',pista:'En una hamaca vacía, a la sombra',peso:.8,cada:260,lejos:30,discreto:true,
 icono(d){d.forma('M6 7L13 6L15 58L5 58Z','#a9703f').forma('M51 6L58 7L59 58L49 58Z','#a9703f').linea('M14 18L20 25M50 18L44 25',{g:2.4});d.forma('M18 23Q21 47 32 47Q43 47 46 23Q40 36 32 36Q24 36 18 23Z','#f2a03d').raya('M23 35Q26 44 32 44Q38 44 41 35','#fff1d6',{g:3.4});d.linea('M25 13H33L25 21H33',{g:2.8}).linea('M36 5H41L36 10H41',{g:2.2})},
 donde(M){const h=M.hamacas.libre();return h&&{x:h.x,z:h.z}},
 busca(M,{pedido}){const h=M.hamacas.libre(17);return h&&h.tejida&&M.hamacas.dist(h)>(pedido?.8:2.4)&&M.enPantalla(h.x,h.z)&&alLado(M,h)?{gente:[],donde:{x:h.x,z:h.z},h}:null},
 empieza(M,s){s.soplo=.4},
 // Un vaivén de vez en cuando, como si alguien acabara de bajarse.
 tick(dt,M,s){const {h}=s;if(h.mia)return true;if(h.o||s.vivido)return false;if((s.soplo-=dt)<0){s.soplo=3.4;h.vf+=(sin(s.t)<0?-1:1)*.55;if(M.hamacas.dist(h)<12)M.sonar('soga',{x:h.x,z:h.z,fuerza:max(.4,1-M.hamacas.dist(h)/12)})}return s.t<60},
 acaba(){}
}
