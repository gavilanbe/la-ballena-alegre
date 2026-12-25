// Lo que pasa seguido, escrito seguido: cada escena es un generador que dice cuánto espera (segundos) o qué
// hace en cada fotograma (una función que devuelve true cuando acaba). Cortarla pasa por su `finally`.
export function crearGuiones(){
 const vivos=new Set()
 // Una escena puede cortarse a sí misma (al terminar, se sale): se remata al soltar el paso que está dando.
 function sigue(g){for(;;){g.anda=true;let r;try{r=g.gen.next()}finally{g.anda=false}if(r.done){vivos.delete(g);g.fin=true;return}if(g.fin){g.gen.return?.();return}const q=r.value;if(typeof q==='number'){g.s=q;if(q>0)return}else if(typeof q==='function'){g.f=q;return}else return}}
 return {
  lanza(gen,clave){if(clave)this.corta(clave,true);const g={gen,clave,s:0,f:null,fin:false};vivos.add(g);sigue(g);return g},
  // `prisa`: cuánto más deprisa va lo de servir (con quien no puede esperar).
  tick(d,prisa=1){for(const g of [...vivos]){const dt=prisa!==1&&g.clave?.startsWith('servir')?d*prisa:d;if(g.fin)continue;if(g.f){if(!g.f(dt))continue;g.f=null}else if((g.s-=dt)>0)continue;sigue(g)}},
  // Con 'servir' se van también 'servir-1', 'servir-2'…, salvo que se pida la clave exacta.
  corta(clave,exacta){for(const g of [...vivos])if(!clave||g.clave===clave||!exacta&&g.clave?.startsWith(clave+'-')){vivos.delete(g);g.fin=true;if(!g.anda)g.gen.return?.()}},
  hay:clave=>[...vivos].some(g=>g.clave===clave),get n(){return vivos.size}}
}
