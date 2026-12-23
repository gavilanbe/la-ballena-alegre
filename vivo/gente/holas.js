// Cómo se saluda en cada casa. `quienes` son los tipos del reparto que hablan así; `hola`, lo que contestan.
// Añadir un idioma es otra línea (y sale una pieza más en la colección «¡Hola, vecinos!»).
export const HOLAS={
 ca:{nombre:'Català',hola:['Bon dia!','Ei, què tal?','Hola, hola!'],quienes:['avi','avia','marc','toni','nico']},
 es:{nombre:'Castellano',hola:['¡Buenas!','¡Hola, hola!','¿Qué pasa, artista?'],quienes:['manolo','pepi','carla']},
 nl:{nombre:'Nederlands',hola:['Hoi!','Goedemorgen!','Hé, hallo!'],quienes:['kees','anke','lotte']},
 de:{nombre:'Deutsch',hola:['Hallo!','Guten Tag!','Na, alles klar?'],quienes:['helga','dieter']},
 fr:{nombre:'Français',hola:['Bonjour !','Salut !','Coucou !'],quienes:['gael','awa','sami']},
 en:{nombre:'English',hola:['Hello there!','Morning!','Lovely day, eh?'],quienes:['john','rosa','mila']},
 it:{nombre:'Italiano',hola:['Ciao!','Buongiorno!','Ehilà!'],quienes:['mari','nadia','bruno']},
 eu:{nombre:'Euskara',hola:['Kaixo!','Egun on!','Aupa!'],quienes:['irene','sonia','teo']},
 da:{nombre:'Dansk',hola:['Hej!','Goddag!','Hejsa!'],quienes:['opa','oma']}
}
// Quién ha venido con quién: van juntos en la toalla, en la mesa y por la calle.
export const PAREJAS=[['kees','anke'],['manolo','pepi'],['helga','dieter'],['irene','sonia'],['gael','awa'],['avi','avia'],['rosa','john'],['opa','oma'],['mari','nadia'],['marc','toni']]
export const CRIOS=['lotte','carla','teo','sami','nico','mila','bruno']
const DE={};for(const l in HOLAS)for(const id of HOLAS[l].quienes)DE[id]=l
export const idioma=id=>DE[id]||'es'
