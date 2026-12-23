// Los dos ratos del agua. Lo que pasa está en mar/: aquí solo se elige a quién se tiene a la vista y se les deja jugar.
import {OFICIOS} from '../gente/oficios.js'
const {hypot}=Math
// Los sitios de un oficio, de cerca a lejos; y quién los ocupa ahora mismo y se ve.
const plazas=(M,id)=>{const {K}=M;return M.gentio.plazas.filter(q=>q.oficio===id).map(q=>[q,hypot(q.x-K.p.x,q.z-K.p.z)]).sort((a,b)=>a[1]-b[1])}
const cerca=(M,id,r)=>{const o=M.gentio.vivos.filter(o=>o.f===OFICIOS[id]&&o.d<r&&M.enPantalla(o.p.x,o.p.z,.4)).sort((a,b)=>a.d-b.d)[0];return o?{gente:[],donde:{x:o.p.x,z:o.p.z},o}:null}
const ficha=(id,oficio,o)=>({id,oficio,peso:.9,cada:240,lejos:34,discreto:true,hora:'dia',agua:true,...o,
 // Donde ya haya alguien; si no, donde pueda llegar mientras no se mira.
 donde(M){const L=plazas(M,oficio),q=(L.find(([q])=>q.o)||L.find(([q,d])=>d>40||!M.enPantalla(q.x,q.z,.6))||L[0])?.[0];return q&&{x:q.x,z:q.z}},
 busca:M=>cerca(M,oficio,24),empieza(){},
 tick(dt,M,s){if(M.K.activo?.motor?.dos||s.o.s?.v>=0)return true;return !s.vivido&&!s.o.fuera&&s.t<60},acaba(){}})
const gota=(d,x,y,k,c='#bfe9f8')=>d.forma(`M${x} ${y-9*k}Q${x+7*k} ${y} ${x+5.500*k} ${y+4*k}Q${x} ${y+9*k} ${x-5.500*k} ${y+4*k}Q${x-7*k} ${y} ${x} ${y-9*k}Z`,c)
export const guerra=ficha('guerra','salpica',{nombre:'Guerra de agua',pista:'Con quien se salpica en la orilla',
 icono(d){d.forma('M4 46Q12 40 19 46T34 46T49 46T60 44L60 59L4 59Z','#3fb6d8');d.forma('M10 42Q11 31 20 27Q21 34 29 36Q24 41 25 45Q17 47 10 42Z','#8fdcf5');gota(d,30,22,1);gota(d,42,30,.85);gota(d,40,12,.8);gota(d,53,19,.9);d.linea('M12 20L17 24M22 11L25 17',{g:2.4})}})
export const volcar=ficha('volcar','flotando',{nombre:'¡Al agua!',pista:'Nadando hasta una colchoneta',
 icono(d){d.forma('M4 48Q12 42 19 48T34 48T49 48T60 46L60 60L4 60Z','#3fb6d8');d.forma('M8 37L42 14Q47 12 50 16Q52 20 48 23L14 46Q9 48 7 44Q5 40 8 37Z','#ff6f5e').raya('M15 41L46 20','#fff4e0',{g:3.4});d.linea('M50 32Q59 28 57 18M53 21L57 17L61 22',{g:2.6});gota(d,18,20,.8);gota(d,30,10,.7)}})
