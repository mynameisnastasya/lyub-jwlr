// Faceted colour controls. A table, crown, girdle and alternating pavilion facets.
const hues = {
  rose:['Розовый','6e1845','d4537d','f996ac','ffdee0','fffafa'],
  sky:['Голубой','002b58','0d79b7','54b9e9','b4efff','faffff'],
  leaf:['Зелёный','002d27','006644','25af7b','8dedd2','fbffee'],
  sun:['Жёлтый','9e4608','eca61c','f8d355','fff495','fffff8'],
  wine:['Гранатовый','480017','960536','e22c4f','fa7881','fff2ee'],
  ice:['Прозрачный','4d4650','87848e','c5c5ce','e3e7f2','ffffff']
};
function cutStone(el,key) {
 const ctx=el.getContext('2d');
 const W=el.width=el.height=230;
 ctx.translate(W/2,W/2);ctx.scale(1.04,1.04);
 const tau=2*Math.PI;
 let seed=13+Object.keys(hues).indexOf(key)*7;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const color=(f)=>{const q=Math.max(0,Math.min(f,.999))*4, a=Math.floor(q)+1,x=q%1;
 const hex=hues[key];return 'rgb('+[0,2,4].map(i=>Math.round(parseInt(hex[a].slice(i,i+2),16)*(1-x)+parseInt(hex[a+1].slice(i,i+2),16)*x)).join(',')+')'};
 const point=(t,k=1)=>{
  let a=Math.sin(t),b=-Math.cos(t),x=a*98,y=b*98;
  if(key==='rose') { x=100*a**3;y=-5.8*(13*Math.cos(t)-5*Math.cos(t*2)-2*Math.cos(3*t)-Math.cos(4*t))-13; }
  if(key==='sky'){x=a*(.82+.28*b)*98;y=b*98}
  if(key==='leaf'){const z=Math.min(.72/Math.abs(a||.0001),.96/Math.abs(b||.0001),1.473/(Math.abs(a)+Math.abs(b)));x=100*a*z;y=100*b*z}
  if(key==='wine'){x=75*a*(1-.68*b*b);y=b*104}
  if(key==='sun'){const f=1/Math.pow(Math.pow(a,6)+Math.pow(b,6),1/6);x=81*a*f;y=85*b*f}
  return [x*k,y*k];
 };
 const path=(pts)=>{ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);ctx.closePath()};
 const outline=Array.from({length:160},(_,i)=>point(tau*i/160));
 path(outline);ctx.fillStyle=color(.48);ctx.fill();ctx.clip();
 const facet=(pts,d,v,e=.18)=>{
  path(pts);const g=ctx.createLinearGradient(...pts[0],...pts[pts.length-1]);g.addColorStop(0,color(d));g.addColorStop(1,color(v));
  ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.15;ctx.strokeStyle='rgba(255,255,255,'+e+')';ctx.stroke()
 };
 const N=key==='rose'?40:32;
 const ring=(f,n,step=0)=>Array.from({length:n},(_,i)=>point((i+step)*tau/n,f));
 const randomLight=()=>Math.min(1,.02+rnd()**1.19);
 const points=ring(.998,N),mids=ring(.8,N,.5),tab=ring(.58,N/2);
 for(let i=0;i<N;i++){
   const a=points[i],b=points[(i+1)%N],m=mids[i],prev=mids[(i+N-1)%N],q=i>>1,r=tab[q],s=tab[(q+1)%(N/2)];
   facet([a,b,m],randomLight(),(i%3===0?1:.26)+rnd()*.3,.55);
   facet([m,a,prev],i%2===0?.82:.29,randomLight(),.29);
   if(!(i%2)){
    facet([prev,r,m],randomLight(),.22+rnd()*.75,.45);
    facet([r,m,mids[(i+1)%N],s],randomLight(),randomLight(),.37)
   }
 }
 const center=[-5,3],pavilion=ring(.44,N/2,.5),core=ring(.23,N/2,.07);
 for(let i=0;i<N/2;i++){
   const j=(i+1)%(N/2),k=(i+N/2-1)%(N/2),u=tab[i],v=tab[j],a=pavilion[i],b=core[i];
   facet([u,a,v],.13+rnd()*.52,randomLight());
   facet([pavilion[k],u,b],randomLight(),rnd()*.78);
   facet([u,b,a],randomLight(),randomLight());
   facet([b,a,core[j]],randomLight(),.55+.4*rnd());
   facet([b,core[j],center],i%2===0?.8:.25,randomLight());
 }
 path(tab);ctx.fillStyle='rgba(250,249,255,.095)';ctx.fill();ctx.strokeStyle='#ffffffb5';ctx.lineWidth=1.5;ctx.stroke();
 const shine=ctx.createLinearGradient(-75,-94,65,80);
 [.1,.29,.31,.57,.7,.88].forEach((x,i)=>shine.addColorStop(x,'rgba(255,255,255,'+[.04,.34,0,0,.13,0][i]+')'));ctx.fillStyle=shine;ctx.fillRect(-115,-115,230,230);
 for(const [x,y,r] of [[-49,-54,30],[31,53,15],[52,-29,10],[-35,22,8]]){
  const flare=ctx.createRadialGradient(x,y,0,x,y,r);flare.addColorStop(0,'#fff');flare.addColorStop(.28,'#ffffffbd');flare.addColorStop(1,'#ffffff00');
  ctx.fillStyle=flare;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
}

