// Lo que se cuenta de un sitio va delante; cómo se ha reconstruido, en su desplegable.
const APROXIMADO=/aproxim|orientativ|estima|interpret|sugiere|hipótesis|representativ|reconstru|se (ha|han|resume|deduce) |\bno (consta|se conoce|se ha)\b/i
const PROCEDENCIA=/\b(foto|fotos|fotografía|vuelos?|croquis|campista|panel \d+|plano (mural|del)|planta original|vista antigua|en la \d+)\b/i
export function contarSitio(texto){
 const frases=(texto.match(/[^.!?]+[.!?]+[»)]?/g)||[texto]).map(f=>f.trim())
 let sitio=frases.filter(f=>!APROXIMADO.test(f)&&!PROCEDENCIA.test(f))
 if(!sitio.length)sitio=frases.filter(f=>!APROXIMADO.test(f))
 if(sitio.join(' ').length<40)sitio=frases
 return [sitio.join(' '),frases.filter(f=>!sitio.includes(f)).join(' ')]
}
