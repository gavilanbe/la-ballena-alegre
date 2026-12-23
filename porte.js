// El porte de cada vecino: cómo pisa, cómo carga el peso, qué hace con las manos
// cuando no hace nada y cómo saluda. Son solo datos; extras.js los pone en marcha.
// paso: largo de la zancada · rebote, cadera, torso, brazos: cuánto se mueve cada cosa
// codo: flexión de reposo · abre: separación de los brazos · ancho y puntas: los pies
// cuelga: cuánto descansa en una pierna · libre: qué hace la otra · brinca: ganas de ir a saltitos
const base={tipo:'paseo',paso:1,rebote:1,cadera:1,torso:1,brazos:1,codo:0,abre:0,ancho:0,puntas:.10,alza:1,inclina:0,hombros:0,cabeza:1,cuelga:1,libre:'talon',energia:1,corre:0,brinca:0,
 ladea:0,saludo:'amplio',charla:'serena',reposo:null,gestos:['visera','rasca','jarra']}
const p=o=>({...base,...o})
export const PORTES=[
 /* Pau   */p({tipo:'ligero',paso:.98,rebote:1.45,torso:1.2,brazos:1.35,abre:.03,puntas:.04,alza:1.35,inclina:-.02,energia:1.4,brinca:.6,cuelga:.8,saludo:'doble',charla:'nina',gestos:['botes','piedra','mosquito','rasca','puntillas','jarras','tararea']}),
 /* Noa   */p({tipo:'curioso',rebote:1.12,cadera:1.35,torso:1.1,brazos:.92,cuelga:1.15,ladea:.03,saludo:'amplio',charla:'amplia',reposo:'tirantes',gestos:['tirantes','tararea','mochila','visera','cuello']}),
 /* Dani  */p({paso:.95,rebote:.85,cadera:.75,torso:1.15,brazos:.85,abre:.05,ancho:.016,puntas:.24,inclina:-.035,cuelga:.7,libre:'plano',saludo:'corto',charla:'amplia',reposo:'jarra',gestos:['barba','jarra','barriga','sudor','chancla','mosquito']}),
 /* Àlex  */p({tipo:'cuidado',paso:1.06,rebote:1.15,cadera:.8,torso:.9,brazos:1.1,puntas:.13,inclina:.045,cuelga:.9,saludo:'corto',charla:'timida',gestos:['gafas','reloj','visera','rasca']}),
 /* Iris  */p({tipo:'ligero',paso:.95,rebote:1.5,torso:1.1,brazos:1.2,puntas:.02,alza:1.3,energia:1.4,brinca:1,cuelga:.9,ladea:.04,saludo:'doble',charla:'nina',reposo:'atras',gestos:['gira','atras','botes','mosquito','puntillas','pelo']}),
 /* Martí */p({tipo:'curioso',paso:1.04,torso:1.3,brazos:1.15,abre:.05,ancho:.02,puntas:.17,cuelga:.35,libre:'plano',inclina:-.02,saludo:'corto',charla:'amplia',reposo:'cruza',gestos:['cruza','hombros','jarras','visera','reloj','cuello']}),
 /* Laia  */p({cadera:1.3,brazos:.9,puntas:.04,ancho:-.012,cuelga:1.2,ladea:.05,charla:'serena',gestos:['pelo','jarra','delante','visera','abanica']}),
 /* Pol   */p({tipo:'curioso',rebote:1.4,torso:1.25,brazos:1.4,abre:.04,puntas:.10,alza:1.3,energia:1.5,brinca:.5,cuelga:.6,saludo:'doble',charla:'nina',gestos:['botes','jarras','piedra','senala','tararea','cuello']}),
 /* Nora  */p({tipo:'chanclas',paso:.93,rebote:.8,cadera:1.1,brazos:.85,puntas:.12,cuelga:1.05,ladea:-.04,saludo:'corto',charla:'timida',gestos:['visera','gafas','pelo','suspira']}),
 /* Jan   */p({tipo:'cuidado',rebote:1.3,torso:1.1,brazos:1.1,puntas:.08,alza:1.2,energia:1.3,brinca:.3,cuelga:.9,saludo:'doble',charla:'nina',gestos:['tararea','rasca','puntillas','cuello']}),
 /* Núria */p({tipo:'ligero',paso:1.05,rebote:1.05,cadera:1.05,torso:1.05,brazos:1,puntas:.05,energia:1.35,corre:1,cuelga:.8,saludo:'corto',charla:'amplia',gestos:['trota','estira','reloj','sudor','hombros','cuadriceps']}),
 /* Mireia*/p({tipo:'chanclas',cadera:1.5,torso:1.05,brazos:.95,puntas:.02,ancho:-.018,cuelga:1.3,ladea:.05,saludo:'dedos',charla:'amplia',reposo:'jarra',gestos:['abanica','jarra','pelo','gafas','cuello']}),
 /* Leo   */p({tipo:'chanclas',paso:.94,rebote:.9,cadera:.7,torso:1.25,brazos:.9,abre:.08,ancho:.028,puntas:.28,inclina:-.05,cuelga:.55,libre:'plano',saludo:'amplio',charla:'amplia',reposo:'jarra',gestos:['barriga','barba','jarra','sudor','risa']}),
 /* Cesc  */p({tipo:'ligero',rebote:1.4,torso:1.15,brazos:1.25,puntas:-.02,alza:1.3,energia:1.35,brinca:.7,cuelga:.8,saludo:'doble',charla:'nina',gestos:['piedra','puntillas','rasca','botes','mosquito','cuello']}),
 /* Ada   */p({tipo:'curioso',cadera:1.2,brazos:.95,puntas:.03,ancho:-.01,cuelga:1.1,ladea:-.05,saludo:'dedos',charla:'serena',reposo:'delante',gestos:['delante','reloj','tararea','visera','manos','jarra']}),
 /* Biel  */p({paso:.84,rebote:.55,cadera:.55,torso:.7,brazos:.55,codo:.12,puntas:.26,alza:.72,inclina:.115,hombros:-.008,cabeza:.7,energia:.7,cuelga:.5,libre:'plano',saludo:'sombrero',charla:'mayor',reposo:'atras',gestos:['atras','bigote','gafas','visera','suspira']}),
 /* Alba  */p({tipo:'curioso',paso:.82,rebote:.6,cadera:.8,torso:.75,brazos:.6,codo:.18,puntas:.14,alza:.75,inclina:.10,hombros:-.006,cabeza:.7,energia:.75,cuelga:.6,libre:'plano',saludo:'dedos',charla:'mayor',reposo:'delante',gestos:['delante','gafas','reloj','abanica','manos','suspira']}),
 /* Teo   */p({}),/* Nil */p({}),/* Elsa */p({}),
 /* Aina  */p({tipo:'chanclas',cadera:1.25,brazos:1,puntas:.05,cuelga:1.15,ladea:.06,saludo:'amplio',charla:'serena',gestos:['pelo','delante','tararea','abanica','visera']}),
 /* Ferran*/p({tipo:'chanclas',paso:.82,rebote:.6,cadera:.55,torso:.8,brazos:.6,codo:.14,abre:.05,ancho:.014,puntas:.30,alza:.7,inclina:.09,hombros:-.006,cabeza:.7,energia:.7,cuelga:.45,libre:'plano',saludo:'sombrero',charla:'mayor',reposo:'atras',gestos:['atras','barba','gafas','jarras','suspira']}),
 /* Ona   */p({tipo:'ligero',paso:.9,rebote:1.55,torso:1.15,brazos:1.25,abre:.05,puntas:-.03,alza:1.4,energia:1.5,brinca:.9,cuelga:.8,ladea:.05,saludo:'doble',charla:'nina',gestos:['cuenta','gira','botes','senala','mosquito','puntillas']}),
 /* Roc   */p({tipo:'cuidado',paso:1.02,rebote:.45,cadera:.8,torso:.6,brazos:.4,puntas:.16,inclina:-.03,cabeza:.7,cuelga:.3,libre:'plano',saludo:'cabeza',charla:'serena',gestos:['cuello','suspira']})
]
export const PUESTOS={
 conduce:p({cuelga:0,charla:'amplia',gestos:[]}),
 servir:p({cuelga:.5,libre:'plano',charla:'mayor',saludo:'amplio',reposo:'delante',gestos:['delante','manos','reloj','bigote','suspira']}),
 caja:p({cuelga:.8,charla:'serena',saludo:'dedos',gestos:['pelo','cuello','suspira']}),
 barra:p({cuelga:1.1,charla:'amplia',gestos:['pelo','sudor','cuello','tararea']}),
 pizzeria:p({cuelga:.5,libre:'plano',charla:'amplia',gestos:['sudor','cuello','tararea']})
}
export const porte=(i,puesto)=>puesto?PUESTOS[puesto===true?'servir':puesto]:PORTES[((i%24)+24)%24]
