// Cómo se saluda en cada casa. `quienes` son los tipos del reparto que hablan así; `di`, el saludo que se aprende; `hola`, lo que contestan (`tarde`, cuando ya cae el sol); `charla`, de qué van hablando; `perro`, cómo se presenta al suyo; `suelta`, lo que le dicen al soltarle la correa.
// Añadir un idioma es otra línea (y sale una pieza más en la colección «¡Hola, vecinos!»).
export const HOLAS={
 ca:{nombre:'Català',di:'Bon dia!',tarde:['Bona tarda!','Ei, què tal?','Hola, hola!'],hola:['Bon dia!','Ei, què tal?','Hola, hola!'],charla:[['On són les claus?','A la teva butxaca.'],['Avui toca paella.','Un altre cop?']],perro:n=>`Es diu ${n}!`,suelta:'Au, a jugar!',quienes:['avi','avia','marc','toni','nico']},
 es:{nombre:'Castellano',di:'¡Hola!',tarde:['¡Buenas tardes!','¡Hola, hola!','¿Qué pasa, artista?'],hola:['¡Buenas!','¡Hola, hola!','¿Qué pasa, artista?'],charla:[['¿Has cogido la crema?','La llevabas tú.'],['¿Y el pan?','¿Qué pan?']],perro:n=>`¡Se llama ${n}!`,suelta:'¡Hala, a jugar!',quienes:['manolo','pepi','carla']},
 nl:{nombre:'Nederlands',di:'Hoi!',tarde:['Hoi!','Goedenavond!','Hé, hallo!'],hola:['Hoi!','Goedemorgen!','Hé, hallo!'],charla:[['Heb jij de zonnebrand?','Nee, jij toch?'],['Zullen we een ijsje halen?','Alweer?']],perro:(n,e)=>`${e?'Ze':'Hij'} heet ${n}!`,suelta:'Toe maar, spelen!',quienes:['kees','anke','lotte']},
 de:{nombre:'Deutsch',di:'Hallo!',tarde:['Hallo!','Guten Abend!','Na, alles klar?'],hola:['Hallo!','Guten Tag!','Na, alles klar?'],charla:[['Hast du die Handtücher?','Ich dachte, du!'],['Wie ist das Wasser?','Kalt.']],perro:(n,e)=>`${e?'Sie':'Er'} heißt ${n}!`,suelta:'Na los, geh spielen!',quienes:['helga','dieter']},
 fr:{nombre:'Français',di:'Salut !',tarde:['Bonsoir !','Salut !','Coucou !'],hola:['Bonjour !','Salut !','Coucou !'],charla:[['Tu as pris les serviettes ?','Quelles serviettes ?'],['On mange dehors ce soir ?','Comme hier !']],perro:(n,e)=>`${e?'Elle':'Il'} s'appelle ${n} !`,suelta:'Allez, va jouer !',quienes:['gael','awa','sami']},
 en:{nombre:'English',di:'Hello!',tarde:['Good evening!','Hello there!','Lovely sunset, eh?'],hola:['Hello there!','Morning!','Lovely day, eh?'],charla:[['Did you lock the caravan?','I thought you did.'],['Fancy an ice cream?','Always.']],perro:(n,e)=>`${e?'Her':'His'} name's ${n}!`,suelta:'Off you go!',quienes:['john','rosa','mila']},
 it:{nombre:'Italiano',di:'Ciao!',tarde:['Buonasera!','Ciao!','Ehilà!'],hola:['Ciao!','Buongiorno!','Ehilà!'],charla:[['Hai preso le chiavi?','Certo. Forse.'],['Stasera pizza!','Come ieri!']],perro:n=>`Si chiama ${n}!`,suelta:'Vai, vai a giocare!',quienes:['mari','nadia','bruno']},
 eu:{nombre:'Euskara',di:'Kaixo!',tarde:['Arratsalde on!','Kaixo!','Aupa!'],hola:['Kaixo!','Egun on!','Aupa!'],charla:[['Non dago krema?','Karabanan.'],['A zer beroa!','Uretara!']],perro:n=>`${n} du izena!`,suelta:'Zoaz jolastera!',quienes:['irene','sonia','teo']},
 da:{nombre:'Dansk',di:'Hej!',tarde:['God aften!','Hej!','Hejsa!'],hola:['Hej!','Goddag!','Hejsa!'],charla:[['Har du solcremen med?','Nej, det har du.'],['Skal vi have en is?','Ja!']],perro:(n,e)=>`${e?'Hun':'Han'} hedder ${n}!`,suelta:'Af sted og leg!',quienes:['opa','oma']}
}
// Quién ha venido con quién: van juntos en la toalla, en la mesa y por la calle.
export const PAREJAS=[['kees','anke'],['manolo','pepi'],['helga','dieter'],['irene','sonia'],['gael','awa'],['avi','avia'],['rosa','john'],['opa','oma'],['mari','nadia'],['marc','toni']]
export const CRIOS=['lotte','carla','teo','sami','nico','mila','bruno']
const DE={};for(const l in HOLAS)for(const id of HOLAS[l].quienes)DE[id]=l
export const idioma=id=>DE[id]||'es'
// Lo que se contesta a un saludo, según la hora.
export const holaDe=(l,n=0,atardece=false)=>{const L=atardece&&HOLAS[l].tarde||HOLAS[l].hola;return L[n%L.length]}
