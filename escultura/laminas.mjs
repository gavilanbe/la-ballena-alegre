// Telas, cintas y viseras: una superficie media f(u,v) con su grosor y el canto redondo.
import {min,max,hypot,lim} from './sdf.mjs'
const uni=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)}
export const cruz3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pe=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const lamina=(f,{nu=24,nv=8,g=.006,aro=false,hacia=p=>[p[0],.3,p[2]]}={})=>{
 const F=[],U=[],V=[],N=[],n1=aro?nu:nu+1
 for(let i=0;i<n1;i++){F.push([]);for(let j=0;j<=nv;j++)F[i].push(f(i/nu,j/nv))}
 const re=(a,b)=>a.map((v,e)=>v-b[e])
 for(let i=0;i<n1;i++){U.push([]);V.push([]);N.push([]);for(let j=0;j<=nv;j++){
  const u=re(F[aro?(i+1)%nu:min(nu,i+1)][j],F[aro?(i+nu-1)%nu:max(0,i-1)][j]),v=re(F[i][min(nv,j+1)],F[i][max(0,j-1)]),n=cruz3(v,u);U[i].push(uni(u));V[i].push(uni(v));N[i].push(hypot(...n)>1e-9?uni(n):null)}}
 for(let i=0;i<n1;i++)for(let j=0;j<=nv;j++)if(!N[i][j]){let q=null;for(let d=1;d<=nu&&!q;d++)q=N[i+d]?.[j]||N[i-d]?.[j]||N[i][j+d]||N[i][j-d];N[i][j]=q}
 {const i=n1>>1,j=nv>>1;if(pe(N[i][j],hacia(F[i][j]))<0)for(const l of N)for(let e=0;e<l.length;e++)l[e]=l[e].map(v=>-v)}
 const m={p:[],n:[],i:[],d:[]},filas=[],fila=(i,k,ex)=>{const l=[],mete=(p,v)=>{l.push(m.p.length/3);m.p.push(...p.map((x,e)=>x+ex*U[i][v<0?0:v>nv?nv:v][e]));m.d.push(lim(v/nv),i/nu,0)}
  for(let j=0;j<=nv;j++)mete(F[i][j].map((x,e)=>x+N[i][j][e]*k*g/2),j);mete(F[i][nv].map((x,e)=>x+V[i][nv][e]*k*g/2),nv)
  for(let j=nv;j>=0;j--)mete(F[i][j].map((x,e)=>x-N[i][j][e]*k*g/2),j);mete(F[i][0].map((x,e)=>x-V[i][0][e]*k*g/2),0);filas.push(l)}
 if(!aro)fila(0,.04,-g/2);for(let i=0;i<n1;i++)fila(i,1,0);if(!aro)fila(nu,.04,g/2)
 const Q=i=>m.p.slice(i*3,i*3+3),M=2*nv+4,tri=(a,b,c)=>m.i.push(a,b,c)
 for(let i=0;i<filas.length-(aro?0:1);i++){const A=filas[i],Z=filas[(i+1)%filas.length];for(let j=0;j<M;j++){const k=(j+1)%M;tri(A[j],Z[j],A[k]);tri(A[k],Z[j],Z[k])}}
 {const i=(filas.length>>1)-1,j=nv>>1,A=filas[i],Z=filas[i+1],n=cruz3(re(Q(Z[j]),Q(A[j])),re(Q(A[j+1]),Q(A[j])));if(pe(n,N[min(n1-1,max(0,aro?i:i-1))][j])<0)for(let t=0;t<m.i.length;t+=3)[m.i[t+1],m.i[t+2]]=[m.i[t+2],m.i[t+1]]}
 const S=new Float64Array(m.p.length);for(let t=0;t<m.i.length;t+=3){const [a,b,c]=[m.i[t],m.i[t+1],m.i[t+2]],n=cruz3(re(Q(b),Q(a)),re(Q(c),Q(a)));for(const v of [a,b,c])for(let e=0;e<3;e++)S[v*3+e]+=n[e]}
 for(let v=0;v<S.length;v+=3)m.n.push(...uni([S[v],S[v+1],S[v+2]]));return m
}
