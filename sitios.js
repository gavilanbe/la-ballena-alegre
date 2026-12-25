// Qué pictograma lleva cada sitio, en el plano, en su ficha y en las listas.
export const pictoSitio={
 1:'entrar',2:'recepcion',3:'super',4:'tienda',5:'wc',6:'pino',7:'restaurante',8:'piscina',9:'bungalo',10:'bungalo',11:'bar',12:'balon',13:'playa',14:'gasolina',
 15:'wc',16:'wc',17:'wc',18:'tenis',19:'torre',20:'fuente',21:'ducha',22:'baile',23:'parque',24:'sombrilla',25:'lavadora',26:'fuente',27:'disco',28:'bungalo',29:'columpio',
 30:'wc',31:'tobogan',32:'mar',33:'comer',34:'espigon',35:'bungalo',36:'bar',37:'futbolin',38:'telefono',39:'sentarse',40:'lavacoches',41:'pizza',42:'almacen',43:'info',44:'bungalo',45:'caravana',46:'petanca',47:'bar'
}

// Desde dónde se retrata cada sitio cuando no basta con su primera vista
const encuadres={
 15:[[287,3.8,263],[294,2,252],54],18:[[376.36,2.1,155.28],[364.38,.96,140.41],51],46:[[392.38,2.72,157.85],[382.95,1.14,146.04],48],
 24:[[246,2.4,397.2],[256,1,406],54],26:[[302,1.3,396.6],[300,.8,398],54],41:[[236.05,1.53,220.33],[243,1.69,220.92],43],
 44:[[306,2,374],[309,1.6,384],50],45:[[545,2.1,373],[538,1.6,373],56],47:[[222.4,2.3,376.2],[234.5,1.75,374],50]
}
export function encuadre(id,vistas,sitio,suelo){
 if(encuadres[id])return encuadres[id]
 const v=id===20?vistas.filter(v=>v[0]===20)[1]:vistas.find(v=>v[0]===id)
 if(v)return v.slice(2,5)
 const {eye:[x,z],target:[a,b]}=sitio,y=suelo(x,z)
 return [[x,y+1.58,z],[a,y+1.33,b],44]
}
