// Penelusuran kontur offline. Warna latar transparan tidak masuk ke klaster.
const inks={
 angkasa:['#1D526B','#248789','#52B2AB','#D28C51','#F2C477','#FFF0C6'],
 sogan:['#542D25','#8F4429','#BD713A','#DF9747','#EAC880','#FFF3CF'],
 nila:['#193B70','#275F98','#4084B8','#76ACD9','#A7D7DA','#F4FCFF'],
 lembayung:['#593661','#974570','#CF6471','#E89177','#FFD786','#FFF1CE']
};
function sampleImage(source,detail,invert){
 const edge=[108,166,224,288,352][detail-1],sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
 const k=Math.min(edge/Math.max(sw,sh),Math.max(1,96/Math.max(sw,sh)));
 const w=Math.max(1,Math.round(sw*k)),h=Math.max(1,Math.round(sh*k)),n=w*h;
 const buf=document.createElement('canvas');buf.width=w;buf.height=h;
 const ctx=buf.getContext('2d',{willReadFrequently:true});
 ctx.imageSmoothingQuality='high';ctx.drawImage(source,0,0,w,h);
 const pixels=ctx.getImageData(0,0,w,h).data,light=new Float32Array(n),rgb=new Uint8Array(n*3),sorted=[];
 for(let i=0;i<n;i++){
  if(pixels[4*i+3]<80){light[i]=-1;continue}
  let a=0,r=0,g=0,b=0;
  for(let y=Math.max(0,Math.floor(i/w)-1);y<=Math.min(h-1,Math.floor(i/w)+1);y++)
   for(let x=Math.max(0,i%w-1);x<=Math.min(w-1,i%w+1);x++){
    const p=4*(y*w+x),weight=pixels[p+3]*(4*i===p?4:1);
    a+=weight;r+=weight*pixels[p];g+=weight*pixels[p+1];b+=weight*pixels[p+2]
   }
  rgb[3*i]=r/=a;rgb[3*i+1]=g/=a;rgb[3*i+2]=b/=a;
  const v=(.24*r+.49*g+.27*b)*.65+Math.max(r,g,b)*.35;
  light[i]=invert?255-v:v;sorted.push(light[i])
 }
 if(!sorted.length)throw Error('Semua piksel transparan. Pilih gambar lain.');
 sorted.sort((a,b)=>a-b);
 const hi=sorted[Math.floor((sorted.length-1)*.997)]||sorted.at(-1)||255;
 for(let i=0;i<n;i++)if(light[i]>=0)light[i]=Math.min(1,light[i]/hi);
 return {light,rgb,w,h};
}
// Grid vertices have directed edges with the filled cell on the right.
// Choosing right first keeps diagonally touching islands as separate contours.
function traceMask(w,h,mask,detail){
 const stride=w+1,step=[1,stride,-1,-stride],edge=new Uint8Array(stride*(h+1));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let i=y*w+x;if(!mask[i])continue;
  const a=i+y;
  if(!y||!mask[i-w])edge[a]|=1;
  if(x===w-1||!mask[i+1])edge[a+1]|=2;
  if(y===h-1||!mask[i+w])edge[a+1+stride]|=4;
  if(!x||!mask[i-1])edge[a+stride]|=8;
 }
 const parts=[],min=[13,11,9,7,5][detail-1],tol=[1.42,1.28,1.12,.96,.84][detail-1];
 for(let start=0;start<edge.length;start++)while(edge[start]){
  let a=start,d=0,poly=[],area=0;
  while(!(edge[a]&(1<<d)))d++;
  do{
   const x=a%stride,y=(a-x)/stride;
   edge[a]&=~(1<<d);let b=a+step[d];
   area+=d===0?-y:d===1?x:d===2?y:-x;
   let nd=(d+1)%4;
   if(!(edge[b]&(1<<nd)))nd=edge[b]&(1<<d)?d:(d+3)%4;
   if(a===start||poly.at(-1)[2]!==d)poly.push([x,y,d]);
   a=b;d=nd;
  }while(a!==start);
  if(Math.abs(area)<2*min||poly.length<3)continue;
  let pts=simplify([...poly,poly[0]],tol).slice(0,-1).map(xy);
  if(pts.length<3)continue;
  pts=pts.map((p,i)=>{
   if(p[0]===0||p[0]===w||p[1]===0||p[1]===h)return p;
   const d=sub(mid(pts[(i+pts.length-1)%pts.length],pts[(i+1)%pts.length]),p);
   return plus(p,mul(d,Math.min(.36,1.3/(len(d)||1))))
  });
  const knots=pts.map((p,i)=>{
   const l=pts[(i+pts.length-1)%pts.length],r=pts[(i+1)%pts.length],t=sub(r,l);
   const dl=dist(p,l),dr=dist(p,r);
   // Keep corners on the photograph's original rectangular boundary square.
   if((p[0]===0||p[0]===w||p[1]===0||p[1]===h)||len(t)<.65*Math.max(dl,dr))return pt(...p);
   const m=mul(t,Math.min(.155,.33*Math.min(dl,dr)/len(t)));
   return [...p,...sub(p,m),...plus(p,m)]
  });
  parts.push({a:knots,z:true});
 }
 return parts;
}
// Deterministic weighted RGB clustering. The largest cluster fills the silhouette
// below all other colours so that curved joins cannot leave white cracks.
function colourClusters(rgb,ids,k){
 const centers=[],labels=new Uint8Array(rgb.length/3),size=new Array(k);
 const color=i=>[rgb[3*i],rgb[3*i+1],rgb[3*i+2]];
 const diff=(i,c)=>(rgb[i*3]-c[0])**2+(rgb[i*3+1]-c[1])**2+(rgb[i*3+2]-c[2])**2;
 centers.push(color(ids[0]));
 while(centers.length<k){
  let max=0,best;
  for(const i of ids){let d=Infinity;for(let c of centers)d=Math.min(d,diff(i,c));if(d>max){best=i;max=d}}
  if(max<4)break;centers.push(color(best))
 }
 for(let pass=0;pass<7;pass++){
  const sum=centers.map(()=>[0,0,0]);size.fill(0);
  for(let i of ids){
   let d=Infinity,j=0;
   for(let u=0;u<centers.length;u++){let v=diff(i,centers[u]);if(v<d){d=v;j=u}}
   labels[i]=j;size[j]++;for(let u=0;u<3;u++)sum[j][u]+=rgb[3*i+u]
  }
  for(let j=0;j<centers.length;j++)if(size[j])centers[j]=sum[j].map(v=>v/size[j])
 }
 const colors=centers.map(c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('').toUpperCase());
 return {labels,colors,order:centers.map((_,i)=>i).sort((a,b)=>size[b]-size[a])}
}
// Cecek follow the contour normals. Check the mask so the points stay inside.
function dottedContour(parts,mask,w,h,density){
 let dots=[],gap=Math.max(w,h)/(15+density*7),r=gap*.135;
 const test=([x,y])=>x>=0&&x<w&&y>=0&&y<h&&mask[Math.floor(y)*w+Math.floor(x)];
 for(const part of parts){
  let rest=gap*.5;
  edges(part,(a,b)=>{
   const v=sub(b,a),l=len(v);if(!l)return;
   const normal=mul([-v[1],v[0]],1/l);
   while(rest<l&&dots.length<360){
    const p=plus(bez(a,b,rest/l).point,mul(normal,r*2.8));
    if(test(p)&&test(plus(p,mul(normal,r)))&&test(sub(p,mul(normal,r)))&&!dots.some(o=>dist(p,o)<gap*.72))dots.push(p);
    rest+=gap;
   }
   rest-=l;
  });
  if(dots.length>=360)break
 }
 return dots.map(([x,y])=>({a:ellipse(x,y,r,r),z:true}))
}
// Distance to the exterior estimates how much space is available for the isen.
function starIsen(mask,light,w,h,pal,layer){
 const margin=new Uint16Array(mask.length);
 for(let i=0;i<mask.length;i++)if(mask[i]){
  margin[i]=i<w||i%w===0?1:1+Math.min(margin[i-1],margin[i-w])
 }
 let best=0,j=0;
 for(let i=mask.length-1;i>=0;i--)if(mask[i]){
  margin[i]=Math.min(margin[i],i>=mask.length-w||i%w===w-1?1:1+Math.min(margin[i+1],margin[i+w]));
  let score=margin[i]*(.38+light[i]**2);
  if(score>best){best=score;j=i}
 }
 const x=j%w+.5,y=Math.floor(j/w)+.5,R=Math.min(Math.max(w,h)*.128,margin[j]*.62);
 if(R<Math.max(w,h)*.042)return false;
 const ring=r=>[{a:ellipse(x,y,R*r,R*r),z:true}],petals=[],dots=[],spokes=[],star=[];
 function polar(t,r){return [x+Math.sin(t)*R*r,y-Math.cos(t)*R*r]}
 layer(ring(.86),pal[0],pal[4],R*.035);
 layer(ring(.78),'none',pal[5],R*.016);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,b=a+Math.PI/8,p=polar(a,.18),q=polar(a,i%2?.86:1);
  petals.push({a:[[...p,...polar(a+.73,.39),...polar(a-.73,.39)],[...q,...polar(a-.21,.74),...polar(a+.21,.74)]],z:true});
  star.push(pt(...polar(a,.52)),pt(...polar(b,.19)));
  spokes.push({a:[pt(...polar(a,.47)),pt(...polar(a,.71))],z:false});
  for(let [t,r,s] of [[b,.656,.043],[a,.585,.049],[b,.50,.027]])dots.push({a:ellipse(...polar(t,r),s*R,s*R),z:true});
 }
 layer(petals,pal[2],pal[4],R*.027);layer(spokes,'none',pal[0],R*.044);
 layer([{a:star,z:true}],pal[4],pal[0],R*.018);
 layer(dots,pal[5]);layer(ring(.18),pal[0],pal[5],R*.026);layer(ring(.086),pal[4]);
 return true
}
function vectorize(source,opt){
 const {mode,count,threshold,detail,invert,palette,density,cm}=opt;
 const {light,rgb,w,h}=sampleImage(source,detail,invert),ids=[],mask=new Uint8Array(w*h);
 for(let i=0;i<light.length;i++)if(light[i]>=threshold/100){mask[i]=1;ids.push(i)}
 const base=traceMask(w,h,mask,detail);
 if(!base.length)throw Error('Objek belum terlihat. Turunkan batas latar, balik terang dan gelap, atau naikkan detail.');
 const result=[],pal=inks[palette],outline=pal[4],line=Math.max(w,h)*.0033;
 let skipped=false;
 const layer=(parts,f,s='none',width=0)=>{if(parts.length)result.push({parts,f,s,w:width})};
 if(mode==='color'){
  const {labels,colors,order}=colourClusters(rgb,ids,count);
  for(let [j,id] of order.entries())layer(j===0?base:traceMask(w,h,mask.map((v,i)=>v&&labels[i]===id?1:0),detail),colors[id]);
 }else if(mode==='solid')layer(base,pal[4]);
 else{
  const values=ids.map(i=>light[i]).sort((a,b)=>a-b);
  let prev=values[0];
  layer(base,pal[0],outline,line);
  for(let j=1;j<count;j++){
   let cut=values[Math.floor((values.length-1)*(1-(1-j/count)**1.42))];
   if(cut-prev<.008)continue;
   prev=cut;
   layer(traceMask(w,h,mask.map((v,i)=>v&&light[i]>=cut?1:0),detail),pal[Math.round(j*5/(count-1))],outline,line*.66)
  }
  if(density)layer(dottedContour(base,mask,w,h,density),pal[5]);
  if(opt.star)skipped=!starIsen(mask,light,w,h,pal,layer);
 }
 const nodes=result.reduce((n,p)=>n+p.parts.reduce((s,t)=>s+t.a.length,0),0);
 if(nodes>12500)throw Error('Terlalu banyak titik. Turunkan detail atau jumlah warna.');
 const b=bounds(result),s=cm*10/Math.max(b.w,b.h);
 transform(result,p=>mul(sub(p,b.center),s),s);validatePaths(result);
 return {paths:result,nodes,skipped};
}
