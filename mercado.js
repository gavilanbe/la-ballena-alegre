// Colisiones del súper. Lo que se ve está en colmado.js; aquí solo el bulto de
// cada mueble, del que dependen los recorridos de la compra.
export function equiparMercado({hit}){
 hit(-.889,-3.491,7.098,.966,1.923);hit(-.889,-.732,7.098,.966,1.923)
 hit(-9.105-1.515,.341,.62,8.072,1.923)
 for(let j=0;j<4;j++)hit(-9.691+j*2.164,6.1,2.126,.80,2.24)
 hit(-5.389,-6.459,8.785,.92,2.3)
 hit(-6.827,-4.798,5.263,.791,1.40);hit(-3.62,-4.86,.74,.70,2.1)
 hit(-6.13,1.93,2.02,1.01,1.07)
 hit(-.917,2.325,7.2,1.146,1.005)
 hit(8.29,5.98,3.78,.60,2.4)
 hit(.472,6.105,4.413,.716,1.7)
 for(let j=0;j<3;j++)hit(7.936,-2.613+j*2.176,3.411,.87,1.074)
 for(let i=0;i<2;i++)hit(6.441+i*.554,-4.795,.486,.417,.71)
 // La torre de latas, la mesa de la báscula, los carros y las cestas de la puerta.
 hit(3.30,-.73,.84,.84,1.2);hit(-7.72,1.56,.74,.62,1.0);hit(10.52,3.92,.62,1.9,1.0);hit(5.92,6.24,.54,.66,1.0)
 // La ballenita mecánica, delante de los azulejos, con su caja de monedas.
 hit(6.95,8.02,.78,1.34,1.05);hit(6.55,8.42,.18,.18,1.3)
 // Quien compra y quien repone.
 for(const [x,z] of [[1.92,.12],[1.02,-2.42],[2.86,3.10],[3.42,3.34],[9.42,.60],[-8.75,-3.95]])hit(x,z,.36,.36,1.4)
}
