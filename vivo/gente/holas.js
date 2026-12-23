// Cómo se saluda en cada casa. `quienes` son los tipos del reparto que hablan así; `hola`, lo que contestan; `charla`, de qué van hablando; `perro`, cómo se presenta al suyo.
// Añadir un idioma es otra línea (y sale una pieza más en la colección «¡Hola, vecinos!»).
export const HOLAS={
 ca:{nombre:'Català',hola:['Bon dia!','Ei, què tal?','Hola, hola!'],charla:[['On són les claus?','A la teva butxaca.'],['Avui toca paella.','Un altre cop?']],perro:n=>`Es diu ${n}!`,quienes:['avi','avia','marc','toni','nico']},
 es:{nombre:'Castellano',hola:['¡Buenas!','¡Hola, hola!','¿Qué pasa, artista?'],charla:[['¿Has cogido la crema?','La llevabas tú.'],['¿Y el pan?','¿Qué pan?']],perro:n=>`¡Se llama ${n}!`,quienes:['manolo','pepi','carla']},
 nl:{nombre:'Nederlands',hola:['Hoi!','Goedemorgen!','Hé, hallo!'],charla:[['Heb jij de zonnebrand?','Nee, jij toch?'],['Zullen we een ijsje halen?','Alweer?']],perro:(n,e)=>`${e?'Ze':'Hij'} heet ${n}!`,quienes:['kees','anke','lotte']},
 de:{nombre:'Deutsch',hola:['Hallo!','Guten Tag!','Na, alles klar?'],charla:[['Hast du die Handtücher?','Ich dachte, du!'],['Wie ist das Wasser?','Kalt.']],perro:(n,e)=>`${e?'Sie':'Er'} heißt ${n}!`,quienes:['helga','dieter']},
 fr:{nombre:'Français',hola:['Bonjour !','Salut !','Coucou !'],charla:[['Tu as pris les serviettes ?','Quelles serviettes ?'],['On mange dehors ce soir ?','Comme hier !']],perro:(n,e)=>`${e?'Elle':'Il'} s'appelle ${n} !`,quienes:['gael','awa','sami']},
 en:{nombre:'English',hola:['Hello there!','Morning!','Lovely day, eh?'],charla:[['Did you lock the caravan?','I thought you did.'],['Fancy an ice cream?','Always.']],perro:(n,e)=>`${e?'Her':'His'} name's ${n}!`,quienes:['john','rosa','mila']},
 it:{nombre:'Italiano',hola:['Ciao!','Buongiorno!','Ehilà!'],charla:[['Hai preso le chiavi?','Certo. Forse.'],['Stasera pizza!','Come ieri!']],perro:n=>`Si chiama ${n}!`,quienes:['mari','nadia','bruno']},
 eu:{nombre:'Euskara',hola:['Kaixo!','Egun on!','Aupa!'],charla:[['Non dago krema?','Karabanan.'],['A zer beroa!','Uretara!']],perro:n=>`${n} du izena!`,quienes:['irene','sonia','teo']},
 da:{nombre:'Dansk',hola:['Hej!','Goddag!','Hejsa!'],charla:[['Har du solcremen med?','Nej, det har du.'],['Skal vi have en is?','Ja!']],perro:(n,e)=>`${e?'Hun':'Han'} hedder ${n}!`,quienes:['opa','oma']}
}
// Quién ha venido con quién: van juntos en la toalla, en la mesa y por la calle.
export const PAREJAS=[['kees','anke'],['manolo','pepi'],['helga','dieter'],['irene','sonia'],['gael','awa'],['avi','avia'],['rosa','john'],['opa','oma'],['mari','nadia'],['marc','toni']]
export const CRIOS=['lotte','carla','teo','sami','nico','mila','bruno']
const DE={};for(const l in HOLAS)for(const id of HOLAS[l].quienes)DE[id]=l
export const idioma=id=>DE[id]||'es'
