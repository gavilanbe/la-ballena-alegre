// ¡Hola, vecinos!: los idiomas del camping. Se aprende uno saludando a alguien que lo habla, y desde
// entonces se le saluda en el suyo. Quién habla qué está en gente/holas.js: ahí se añade otro idioma.
import {HOLAS,idioma} from '../gente/holas.js'
import {figurante} from '../gente/figurantes.js'
import {COLOR as C,cielo,suelo,sol,pino,nube,caravana} from '../fondos.js'
import {monigote} from '../monigotes.js'
import {rotulo,anchoRotulo} from '../letras.js'
const {min,hypot}=Math
const TONOS=['#f7c948','#ef7a5a','#f39a3c','#7ba6dc','#ef9ab6','#7cc8c2','#9bca68','#bd97d6','#f4b69e'],tono=k=>TONOS[Object.keys(HOLAS).indexOf(k)%TONOS.length]
// Un bocadillo con su palabra: (x,y) el centro, (tx,ty) a dónde apunta.
const globo=(d,k,x,y,a,h,tx,ty)=>{
 const r=h*.42,l=x-a/2,q=x+a/2,s=y-h/2,b=y+h/2,m=l+a*(tx<x?.34:.66),t=HOLAS[k].di
 d.forma(`M${l+r} ${s}L${q-r} ${s}Q${q} ${s} ${q} ${s+r}L${q} ${b-r}Q${q} ${b} ${q-r} ${b}L${m+4.4} ${b}L${tx} ${ty}L${m-4.4} ${b}L${l+r} ${b}Q${l} ${b} ${l} ${b-r}L${l} ${s+r}Q${l} ${s} ${l+r} ${s}Z`,tono(k),{ang:.1,junta:3.2})
 const e=min((a-9)/anchoRotulo(t),h*.040);rotulo(d,t,{x,y:y+7.4*e,k:e,g:1.7+.5*e})
}
const quien=(k,n=0)=>figurante(HOLAS[k].quienes[n%HOLAS[k].quienes.length],n)
export default {
 id:'holas',titulo:'¡Hola, vecinos!',donde:'Por todo el camping',picto:'saludar',semilla:37,sobres:3,gesto:'reverencia',
 piezas:Object.keys(HOLAS),nombre:k=>HOLAS[k].nombre,di:k=>HOLAS[k].di,pista:()=>'Saluda a quien te cruces',
 icono(d,k){monigote(d,quien(k),{x:27,y:95,h:64,cara:'risa',md:[37,-84],mi:[-22,-40]});globo(d,k,32,14.4,58,23,27,35)},
 // El más a mano de los que lo hablan y no va de paso.
 busca(M,k){const p=M.K.p,L=M.gentio.plazas.filter(q=>q.id&&q.toca&&idioma(q.id)===k);return L.map(q=>[hypot(q.x-p.x,q.z-p.z),q]).filter(([d])=>d>3).sort((a,b)=>a[0]-b[0])[0]?.[1]??null},
 insignia(d){globo(d,'nl',25,20,40,24,20,38);globo(d,'it',39,45,42,24,46,63)},
 dibujo(d){
  cielo(d,C.cielo,.62);sol(d,30,30,13);nube(d,292,24,.8);pino(d,18,196,126);caravana(d,266,150,1.05);suelo(d,C.hierba,.62)
  const G=[['nl',58,214,92,58,112,54],['de',112,206,104,116,70,60],['fr',212,206,104,206,72,56],['en',264,216,92,266,112,60]]
  for(const [k,x,y,h] of G)monigote(d,quien(k),{x,y,h,cara:'risa',md:x<160?[24,-34]:[32,-86],mi:x<160?[-32,-86]:[-24,-34]})
  monigote(d,'yo',{x:162,y:226,h:120,cara:'risa',mi:[-38,-88],md:[38,-88]})
  for(const [k,x,y,h,bx,by,a] of G)globo(d,k,bx,by,a,26,x,y-h*1.02)
  globo(d,'es',162,30,62,30,162,96)},
 musica:{aire:'swing',ritmo:138,acordes:'C Am F G7',timbre:'ukelele',melodia:'G5 .5, E5 .5, G5 1, A5 .5, G5 .5, E5 1, F5 .5, A5 .5, C6 1, D6 .5, B5 .5, C6 2'}
}
