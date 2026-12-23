// Fase III. Coordinates use millimetres. Each repeating object exists once in the document.
const patternRoles=['Motif utama','Pendamping','Penghubung','Isen-isen'];
const layouts={ceplok:'Ceplok',bata:'Bata',turun:'Geser turun',cermin:'Cermin',lereng:'Lereng',orbit:'Orbit'};
const palettes={
 'Malam Altaira':['#10233B','#29968C','#DF7853','#EDBA70','#FFEBBF'],
 'Soga klasik':['#39231E','#B65430','#D99B51','#F6DB9D','#FFF3D0'],
 'Laut utara':['#082D38','#1F9994','#779FBA','#E0BC72','#D4F6E8'],
 'Fajar nila':['#272241','#A2639B','#DF7463','#FFC679','#FBE1CB'],
 'Gading pesisir':['#FCF4DD','#21726F','#AF3F36','#513328','#935128'],
 'Biru keraton':['#EBE7D8','#2A5D87','#438A8A','#152D4B','#2B5266']
};
const weaveExamples=[
 ['Pendar Andromeda','ceplok',[105,211,2,237],[48,25,26,8],0,'Malam Altaira'],
 ['Orbit Saturnus','orbit',[1,4,203,247],[43,18,29,8],-22,'Laut utara'],
 ['Kawung Gerhana','cermin',[5,193,214,256],[43,24,21,8],0,'Gading pesisir'],
 ['Lintasan Komet','lereng',[6,202,228,273],[46,24,23,10],-22,'Soga klasik'],
 ['Taman Nebula','bata',[119,212,196,244],[45,24,24,8],0,'Fajar nila'],
 ['Rasi Pesisir','turun',[7,215,207,264],[47,24,25,8],0,'Biru keraton']
];
const weaveSwatches=['Dasar','Utama','Tambahan','Pelengkap','Isen'];
const byCode=new Map(builtin.map(m=>[m.code,m]));
const getSource=r=>typeof r.source==='string'?byCode.get(r.source):r.source;
function weaveDefault(i=0){
 const [name,layout,ids,sizes,angle,palette]=weaveExamples[i];
 return {name,layout,w:200,h:200,colors:[...palettes[palette]],density:2,original:false,
  roles:ids.map((id,k)=>({source:builtin[id-1].code,size:sizes[k],rotation:k===0?angle:0,x:0,y:0,on:true,flip:false}))}
}
// Keep custom geometry with the combination, even if a catalogue entry is deleted later.
function weaveSource(m){
 return byCode.has(m.code)?m.code:{name:m.name.slice(0,100),paths:clone(m.paths)}
}
function validateWeave(q){
 const within=(a,l,h)=>Number.isFinite(a)&&a>=l&&a<=h;
 function fail(){throw Error('Susunan pola tidak valid. Periksa kembali berkas Altaira.')}
 if(!q||typeof q.name!=='string'||!Object.hasOwn(layouts,q.layout)||!within(q.w,10,5000)||!within(q.h,10,5000)||!within(q.density,1,4)||!Number.isInteger(q.density)||typeof q.original!=='boolean'||!Array.isArray(q.colors)||q.colors.length!==5||!q.colors.every(t=>typeof t==='string'&&/^#[0-9a-f]{6}$/i.test(t))||!Array.isArray(q.roles)||q.roles.length!==4)fail();
 for(const r of q.roles){
  if(!r||typeof r.on!=='boolean'||typeof r.flip!=='boolean'||!within(r.size,2,105)||!within(r.rotation,-180,180)||!within(r.x,-50,50)||!within(r.y,-50,50))fail();
  const m=getSource(r);if(!m||typeof m.name!=='string')fail();
  if(typeof r.source!=='string'){
   validatePaths(m.paths);
   if(m.angle!==undefined&&!Number.isFinite(m.angle))fail()
  }
 }
 if(!q.roles[0].on)fail();
 return q
}
function reink(m,q,role){
 if(q.original)return m.paths;
 const pal=q.colors,tones=[1,2,3,4,0],map=new Map([
  ['#10233B',0],['#237D7B',1],['#BE593D',2],['#D7A454',3],['#F5E6C4',4],
  ['#6586B4',1],['#C88084',2],['#83C9B9',1],['#FFFFFF',4],['#000000',0]
 ]);
 const unique=new Set(m.paths.flatMap(p=>[p.f,p.s]).filter(c=>c!=='none'));
 for(const c of unique)if(!map.has(c.toUpperCase()))map.set(c.toUpperCase(),tones[(map.size-10)%tones.length]);
 function color(c,stroke){
  if(c==='none')return c;
  let k=map.get(c.toUpperCase());
  if(unique.size===1)k=[1,2,3,4][role];
  else if(role===3)k=k===0?0:(k===1||k===2?3:4);
  else if(role===1&&[1,2].includes(k))k=3-k;
  else if(stroke&&k===0&&unique.size===2)k=3;
  return pal[k]
 }
 return m.paths.map(p=>({...p,f:color(p.f,false),s:color(p.s,true)}))
}
// Tiling is periodic in both axes. A motif crossing a corner has up to four visible portions.
function shifts(b,w,h){
 const x0=Math.ceil(-b.u/w),x1=Math.floor((w-b.x)/w),y0=Math.ceil(-b.v/h),y1=Math.floor((h-b.y)/h);
 if((x1-x0+1)*(y1-y0+1)>81)return null;
 const points=[];
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)points.push([round(i*w),round(j*h)]);
 return points
}
function tileOffsets(o,doc){
 if(!doc.wrap)return [[0,0]];
 const b=bounds(o.paths),gap=Math.max(0,...o.paths.map(p=>p.s==='none'?0:p.w/2));
 return shifts({x:b.x-gap,y:b.y-gap,u:b.u+gap,v:b.v+gap},doc.w,doc.h)
}
function repeatedBody(doc,editing=false){
 let limited=false;
 const body=doc.objects.filter(o=>!o.hidden).map(o=>{
  const d=o.paths.map(svgPath).join(''),offsets=tileOffsets(o,doc);
  if(!offsets)limited=true;
  const attr=editing?' data-id="'+o.id+'"'+(o.lock?' pointer-events="none"':''):' aria-label="'+escapeText(o.name)+'"';
  return (offsets||[[0,0]]).map(([x,y])=>'<g'+attr+((x||y)?' transform="translate('+x+' '+y+')"':'')+'>'+d+'</g>').join('')
 }).join('\n');
 if(limited&&!editing)throw Error('Objek terlalu besar untuk diulang. Perkecil objek atau besarkan ubin.');
 if(editing)$('wrapBtn').classList.toggle('overlimit',limited);
 return editing?body:body.replace(/ data-p="[0-9]+"/g,'')
}
function wrappedColors(doc){
 return doc.objects.filter(o=>!o.hidden).flatMap(o=>{
  const offsets=tileOffsets(o,doc);
  if(!offsets)throw Error('Objek terlalu besar untuk disambung.');
  return offsets.flatMap(([x,y])=>(x||y)?transform(clone(o.paths),p=>plus(p,[x,y])):o.paths)
 })
}
function tileSVG(doc){
 const {w,h,name,bg}=doc;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+w+' '+h+'" stroke-linecap="round" stroke-linejoin="round" overflow="hidden"><title>'+escapeText(name)+'</title><defs><clipPath id="page"><rect width="'+w+'" height="'+h+'"/></clipPath></defs><rect width="'+w+'" height="'+h+'" fill="'+bg+'"/><g clip-path="url(#page)">'+repeatedBody(doc)+'</g></svg>'
}
function arrangement(q){
 validateWeave(q);
 const {w,h,layout,density}=q,stamps=[],sources=q.roles.map((r,k)=>{
  const m=getSource(r),ps=reink(m,q,k),b=bounds(ps),span=Math.max(b.w,b.h,.01);
  return {name:m.name,ps,b,span,nodes:ps.reduce((s,p)=>s+p.parts.reduce((v,t)=>v+t.a.length,0),0)}
 });
 let points=0,paths=0;
 function stamp(k,cx,cy,dx,dy,angle,width,height,flipX=1,flipY=1){
  const r=q.roles[k];if(!r.on)return;
  const source=sources[k],size=Math.min(width,height)*r.size/100,scale=size/source.span;
  const tx=round(cx+(dx+r.x/100)*width*flipX),ty=round(cy+(dy+r.y/100)*height*flipY);
  const theta=rad(angle+r.rotation),co=Math.cos(theta),si=Math.sin(theta),mx=flipX*scale,my=flipY*scale,f=r.flip?-1:1;
  const a=mx*co*f,b=my*si*f,c=-mx*si,d=my*co;
  const [ox,oy]=source.b.center,mat=[a,b,c,d,tx-a*ox-c*oy,ty-b*ox-d*oy];
  points+=source.nodes;paths+=source.ps.length;
  stamps.push({k,mat,scale,tx,ty,size});
 }
 function cluster(cx,cy,width,height,fx=1,fy=1,bias=0){
  const place=(k,x,y,angle=0)=>stamp(k,cx,cy,x,y,angle+bias,width,height,fx,fy);
  const orbit=layout==='orbit',slope=layout==='lereng';
  const ring=(k,n,r,start,tilt)=>{for(let i=0;i<n;i++){
   const a=i*360/n+start;
   place(k,r*Math.sin(rad(a)),-r*Math.cos(rad(a)),a+tilt)
  }};
  place(0,0,0);
  if(orbit){
   ring(1,8,.352,0,22.5);place(2,-.5,-.5,0);
   ring(3,8,.278,22.5,0);
   if(density>=2)ring(3,8,.468,22.5,0);
   if(density>=3)ring(3,4,.505,45,0);
   if(density===4){place(3,0,-.5);place(3,-.5,0)}
  }else if(slope){
   place(1,-.29,-.29,45);place(1,.29,.29,225);
   place(2,-.25,.25,-45);place(2,.25,-.25,135);
   for(const t of [-1,1]){
    place(3,t*.39,0,45);place(3,0,t*.39,45);
    if(density>=2){place(3,t*.44,t*.18,45);place(3,t*.18,t*.44,45)}
    if(density>=3){place(3,t*.39,-t*.18,45);place(3,t*.18,-t*.39,45)}
   }
   if(density===4)place(3,-.5,-.5,45)
  }else{
   ring(1,4,.39,45,135);
   if(layout==='cermin')ring(2,4,.394,0,0);
   else{place(2,0,-.5,0);place(2,-.5,0,90)}
   ring(3,8,.326,22.5,0);
   if(density>=2)ring(3,8,.488,22.5,0);
   if(density>=3)ring(3,4,.57,45,0);
   if(density===4&&layout!=='cermin')place(3,-.5,-.5,0);
   if(density===4&&layout==='cermin')ring(3,4,.661,45,0);
  }
 }
 if(layout==='ceplok'||layout==='orbit')cluster(w/2,h/2,w,h);
 else for(let y=0;y<2;y++)for(let x=0;x<2;x++){
  let dx=(x+.5+(layout==='bata'&&y===1?.5:0))/2,dy=(y+.5+(layout==='turun'&&x===1?.5:0))/2;
  cluster(dx*w,dy*h,w/2,h/2,layout==='cermin'&&x?-1:1,layout==='cermin'&&y?-1:1,layout==='lereng'&&(x+y)%2?180:0)
 }
 // Draw background details before the main motifs, including at the repeat boundary.
 stamps.sort((a,b)=>b.k-a.k);
 if(points>155000||paths>22000)throw Error('Terlalu banyak detail. Kurangi kerapatan isen, pilih Ceplok, atau gunakan motif lebih sederhana.');
 return {sources,stamps,points,paths}
}
function weaveDocument(q,plan){
 const {w,h}=q;
 const objects=plan.stamps.map(t=>{
  const source=plan.sources[t.k], [a,b,c,d,e,f]=t.mat;
  const ps=transform(clone(source.ps),([x,y])=>[a*x+c*y+e,b*x+d*y+f],t.scale);
  return fixed(uid(),patternRoles[t.k]+' · '+source.name,ps)
 });
 return {w,h,name:q.name,base:'bebas',step:10,anchors:[],bg:q.colors[0],wrap:true,objects,weave:clone(q)}
}
function weaveArt(q,plan,n,borders){
 const {w,h}=q;
 const defs=plan.sources.map((s,i)=>q.roles[i].on?'<g id="loom'+i+'">'+s.ps.map(svgPath).join('')+'</g>':'').join('');
 const art=plan.stamps.map(t=>{
  const pad=t.size*.8+Math.max(0,...plan.sources[t.k].ps.map(p=>p.w*t.scale/2));
  const offsets=shifts({x:t.tx-pad,u:t.tx+pad,y:t.ty-pad,v:t.ty+pad},w,h);
  if(!offsets)throw Error('Kurangi ukuran motif agar dapat diulang.');
  return offsets.map(([x,y])=>'<use href="#loom'+t.k+'" transform="translate('+x+' '+y+') matrix('+t.mat.join(' ')+')"/>').join('')
 }).join('');
 const lines=borders?'<path d="M0 0H'+w+'V'+h+'H0Z" fill="none" stroke="'+(luminance(q.colors[0])>150?'#123C47':'#FFF7DD')+'" stroke-width="'+Math.min(w,h)*n*.004+'" stroke-dasharray="'+Math.min(w,h)*n*.012+'" opacity=".88"/>':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w*n+' '+h*n+'" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="Pratinjau susunan '+n+' kali '+n+'"><defs>'+defs+'<pattern id="weaveRepeat" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'">'+art+lines+'</pattern></defs><rect width="100%" height="100%" fill="'+q.colors[0]+'"/><rect width="100%" height="100%" fill="url(#weaveRepeat)"/></svg>'
}
