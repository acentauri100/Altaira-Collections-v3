// Geometry uses millimetres. A knot stores anchor, incoming and outgoing control points.
const round=x=>Math.round(x*10000)/10000, clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),rad=x=>x*Math.PI/180,
  clone=x=>structuredClone(x),pt=(x,y)=>[x,y,x,y,x,y],xy=p=>p.slice(0,2),plus=(p,q)=>[p[0]+q[0],p[1]+q[1]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1]],
  mul=(p,k)=>[p[0]*k,p[1]*k],mid=(p,q,t=.5)=>plus(p,mul(sub(q,p),t)),len=v=>Math.hypot(v[0],v[1]),dist=(a,b)=>len(sub(a,b)),cross=(a,b)=>a[0]*b[1]-a[1]*b[0],
  inc=p=>p.slice(2,4),out=p=>p.slice(4,6),handle=(p,j,v)=>{p[j]=v[0];p[j+1]=v[1]},
  spin=(center,d)=>(p)=>{let [x,y]=sub(p,center),a=rad(d);return plus(center,[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)])},
  scaleAt=(center,k,h=k)=>p=>plus(center,[(p[0]-center[0])*k,(p[1]-center[1])*h]);
function pathD(path){
 return path.parts.map(({a,z})=>{
  if(!a.length)return '';
  let s='M'+round(a[0][0])+' '+round(a[0][1]);
  for(let j=1;j<a.length+(z?1:0);j++){
   let p=a[j-1],q=a[j%a.length];
   if(p[4]!=p[0]||p[5]!=p[1]||q[2]!=q[0]||q[3]!=q[1])s+='C'+[p[4],p[5],q[2],q[3],q[0],q[1]].map(round).join(' ');
   else if(j<a.length)s+='L'+round(q[0])+' '+round(q[1]);
  }
  return s+(z?'Z':'');
 }).join('');
}
function bez(p,q,t){
 const a=mid(p,out(p),t),b=mid(out(p),inc(q),t),cc=mid(inc(q),q,t),u=mid(a,b,t),v=mid(b,cc,t);
 return {a,cc,u,v,point:mid(u,v,t)};
}
function edges(part,fun){let {a,z}=part;for(let i=0;i<a.length-(z?0:1);i++)fun(a[i],a[(i+1)%a.length],i)}
function ellipse(x,y,w,h){
 let k=.552284749831;
 return [[x+w,y,x+w,y-k*h,x+w,y+k*h],[x,y+h,x+k*w,y+h,x-k*w,y+h],[x-w,y,x-w,y+k*h,x-w,y-k*h],[x,y-h,x-k*w,y-h,x+k*w,y-h]];
}
function shape(a,z,f,s,w){return {parts:[{a,z}],f,s,w}}
function transform(paths,fn,sw=1){
 for(let path of paths){
  for(let part of path.parts)for(let p of part.a)for(let j=0;j<6;j+=2){const q=fn([p[j],p[j+1]]);p[j]=round(q[0]);p[j+1]=round(q[1])}
  path.w=round(path.w*Math.abs(sw));
 }
 return paths;
}
function bounds(paths){
 let x=Infinity,y=x,u=-x,v=-y;
 function mark(a){x=Math.min(x,a[0]);y=Math.min(y,a[1]);u=Math.max(u,a[0]);v=Math.max(v,a[1])}
 for(let path of paths)for(let part of path.parts){
  for(let p of part.a)mark(p);
  edges(part,(p,q)=>{
   for(let k=0;k<2;k++){
    let a=p[k],b=p[k+4],c=q[k+2],d=q[k];
    if(Math.min(a,d)<=Math.min(b,c)&&Math.max(a,d)>=Math.max(b,c))continue;
    let A=-a+3*b-3*c+d,B=2*(a-2*b+c),C=b-a,dd=B*B-4*A*C;
    if(dd<0)continue;
    for(let t of Math.abs(A)<1e-10?[-C/B]:[(-B+Math.sqrt(dd))/(2*A),(-B-Math.sqrt(dd))/(2*A)])if(t>0&&t<1)mark(bez(p,q,t).point)
   }
  })
 }
 return {x,y,w:u-x,h:v-y,u,v,center:[(x+u)/2,(y+v)/2]};
}
function pointSegment(p,a,b){
 let v=sub(b,a),d=sub(p,a);
 return dist(p,mid(a,b,clamp((d[0]*v[0]+d[1]*v[1])/(len(v)**2||1),0,1)))
}
function simplify(ps,tol){
 let out=[ps[0]],stack=[[0,ps.length-1]];
 while(stack.length){
  let [lo,hi]=stack.pop(),best=tol,k;
  for(let i=lo+1;i<hi;i++){let d=pointSegment(ps[i],ps[lo],ps[hi]);if(d>best){best=d;k=i}}
  if(k)stack.push([k,hi],[lo,k]);else out.push(ps[hi]);
 }
 return out;
}
function smooth(points){
 return points.map((p,i)=>{let d=mul(sub(points[i+1]||p,points[i-1]||p),1/6);return [...xy(p),...sub(p,d),...plus(p,d)]});
}
// Boolean operations: flatten cubic edges only on the operands, split intersections,
// then trace boundaries with the requested interior consistently on the left.
function flatten({a,z}){
 const pts=[xy(a[0])];
 function curve(p,b,c,q,level){
  if(level>=10||Math.max(pointSegment(b,p,q),pointSegment(c,p,q))<.025){pts.push(xy(q));return}
  let e=mid(p,b),f=mid(b,c),g=mid(c,q),i=mid(e,f),j=mid(f,g),m=mid(i,j);
  curve(p,e,i,m,level+1);curve(m,j,g,q,level+1)
 }
 edges({a,z},(p,q)=>curve(p,out(p),inc(q),q,0));
 if(dist(pts[0],pts.at(-1))<1e-6)pts.pop();
 return pts;
}
function compose(A,B,op){
 let aa=A.parts.map(flatten),bb=B.parts.map(flatten);
 function segments(polys){return polys.flatMap(p=>p.map((a,i)=>({a,b:p[(i+1)%p.length],t:[0,1]}))).filter(s=>dist(s.a,s.b)>1e-6)}
 let left=segments(aa),right=segments(bb);
 if(left.length+right.length>3600)throw Error('Kontur terlalu rumit. Pilih dua bentuk yang lebih sederhana.');
 const extend=(s,t)=>{if(t>1e-8&&t<1-1e-8)s.t.push(t)};
 for(const l of left)for(const r of right){
  let a=sub(l.b,l.a),b=sub(r.b,r.a),d=sub(r.a,l.a),c=cross(a,b);
  if(Math.abs(c)>1e-10){
   let t=cross(d,b)/c,u=cross(d,a)/c;
   if(t>=-1e-8&&t<=1+1e-8&&u>=-1e-8&&u<=1+1e-8){extend(l,t);extend(r,u)}
  }else if(Math.abs(cross(d,a))<1e-9){
   let i=Math.abs(a[0])>Math.abs(a[1])?0:1;
   for(let p of [r.a,r.b])extend(l,(p[i]-l.a[i])/a[i]);
   for(let p of [l.a,l.b])extend(r,(p[i]-r.a[i])/b[i]);
  }
 }
 function inside(p,list){
  let yes=false;
  for(let {a,b} of list)if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1]))yes=!yes;
  return yes
 }
 function test(p){let a=inside(p,left),b=inside(p,right);return op==='unite'?a||b:op==='minusShape'?a&&!b:a&&b}
 let graph=new Map(),key=p=>p.map(round).join(',');
 for(let s of [...left,...right]){
  s.t.sort((a,b)=>a-b);
  for(let i=1;i<s.t.length;i++){
   let a=mid(s.a,s.b,s.t[i-1]),b=mid(s.a,s.b,s.t[i]);
   if(dist(a,b)<1e-6||key(a)===key(b))continue;
   let d=sub(b,a),n=mul([-d[1],d[0]],Math.min(.0001/len(d),.01)),m=mid(a,b),l=test(plus(m,n)),r=test(sub(m,n));
   if(l===r)continue;
   if(!l)[a,b]=[b,a];
   if(!graph.has(key(a)))graph.set(key(a),new Map());
   graph.get(key(a)).set(key(b),b);
  }
 }
 let parts=[];
 while(graph.size){
  let start=graph.keys().next().value,cur=start,points=[];
  do{
   let row=graph.get(cur);
   if(!row)throw Error('Garis potong terlalu rapat. Geser sedikit salah satu bentuk.');
   let [dest,p]=row.entries().next().value;
   points.push(pt(...p.map(round)));row.delete(dest);if(!row.size)graph.delete(cur);cur=dest;
  }while(cur!==start);
  if(points.length>=3)parts.push({a:points,z:true})
 }
 if(!parts.length)throw Error('Hasil kosong. Periksa letak dan urutan kedua bentuk.');
 return {...A,parts};
}
