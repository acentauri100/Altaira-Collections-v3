// All pointer positions are converted from the visible page to millimetres.
function drawing(start,p,e){
 let [x,y]=start,[u,v]=p,dx=u-x,dy=v-y,r=dist(start,p),make=(a,z=true)=>shape(a,z,z?paint.f:'none',!z&&paint.s==='none'?paint.f:paint.s,paint.w);
 if(e.shiftKey&&['ellipse','rect'].includes(activeTool)){
  let side=Math.max(Math.abs(dx),Math.abs(dy));dx=Math.sign(dx||1)*side;dy=Math.sign(dy||1)*side;u=x+dx;v=y+dy;
 }
 switch(activeTool){
  case 'rect':return make([pt(x,y),pt(u,y),pt(u,v),pt(x,v)]);
  case 'ellipse':return make(ellipse(x+dx/2,y+dy/2,Math.abs(dx/2),Math.abs(dy/2)));
  case 'dot':{let a=r*ratio<3?1.25:r;return make(ellipse(x,y,a,a))}
  case 'line':{
   if(e.shiftKey){let a=Math.round(Math.atan2(dy,dx)*4/Math.PI)*Math.PI/4;u=x+r*Math.cos(a);v=y+r*Math.sin(a)}
   return make([pt(x,y),pt(u,v)],false)
  }
  case 'star':return make(Array.from({length:starCount*2},(_,i)=>{let a=i*Math.PI/starCount+Math.atan2(dy,dx),k=i%2?.45:1;return pt(x+k*r*Math.cos(a),y+k*r*Math.sin(a))}));
  case 'pencil':{
   if(dist(drag.ps.at(-1),p)*ratio>1.5)drag.ps.push(p);
   let close=drag.ps.length>5&&dist(start,p)*ratio<8,ps=simplify(drag.ps,.9/ratio);
   if(close&&ps.length>3)ps.pop();return make(smooth(ps),close)
  }
 }
}
function startChange(d){
 if(!d.changed){checkpoint();d.changed=true}
}
function pointerDown(e){
 if(e.button>1||drag||modal.open)return;
 if(e.target.closest('button'))return;
 canvas.focus({preventScroll:true});e.preventDefault();
 let p=coord(e),q=coord(e,true),t=e.target,hit=t.closest('[data-id]')?.dataset.id,k=t.dataset.knob;
 canvas.setPointerCapture(e.pointerId);
 const state=(type,params={})=>drag={type,start:p,raw:[e.clientX,e.clientY],...params};
 if(e.button===1||activeTool==='hand'||holdSpace||repeat){state('hand',{pan});canvas.style.cursor='grabbing';return}
 if(activeTool==='anchor'){
  if(t.dataset.anchor!==undefined){let i=Number(t.dataset.anchor);state('anchor',{i,oldAnchor:D.anchors[i]})}
  else if(q[0]>=0&&q[1]>=0&&q[0]<=D.w&&q[1]<=D.h){
   checkpoint();D.anchors.push(q);refresh()
  }
  return
 }
 if(activeTool==='pen'){
  if(pen?.length>=3&&dist(p,pen[0])*ratio<10){finishPen(true);return}
  if(!pen){choose([]);pen=[]}
  if(pen.length&&dist(p,pen.at(-1))*ratio<2){finishPen(false);return}
  pen.push(pt(...q));movePoint=null;state('pen',{start:q});selectionHUD();toolUI();return
 }
 if(isDrawing()){
  choose([]);state('draw',{start:q,ps:[q],drawing:true});return
 }
 if(activeTool==='node'){
  if(k==='curve')return;
  if(k==='point'||k==='ctrl'){
   if(k==='point'){let [i,j]=t.dataset.ij.split('-').map(Number);knot={i,j}}
   state(k,{oldNode:clone(targetPath()),h:Number(t.dataset.h)});selectionHUD();propsUI();return
  }
  if(hit){choose([hit]);nodePath=Number(t.dataset.p||0);knot=null;selectionHUD();propsUI();return}
  choose([]);return;
 }
 if(k==='scale'||k==='rotate'){
  let b=selBox(),i=Number(t.dataset.i),origin=[[b.u,b.v],[b.x,b.v],[b.x,b.y],[b.u,b.y]][i];
  state(k,{b,origin,original:selected().map(o=>[o,o.paths])});return
 }
 if(hit){
  if(e.shiftKey){choose(sel.includes(hit)?sel.filter(x=>x!==hit):[...sel,hit]);if(!sel.includes(hit))return}
  else if(!sel.includes(hit))choose([hit]);
  state('move',{b:selBox(),original:selected().map(o=>[o,o.paths])})
 }else{
  if(!e.shiftKey)choose([]);
  state('box',{initial:[...sel]})
 }
}
function pointerMove(e){
 let p=coord(e),d=drag;let [x,y]=p;
 $('coords').textContent='X '+(x/10).toFixed(2)+'   Y '+(y/10).toFixed(2)+' cm';
 if(!d){
  if(pen){movePoint=coord(e,true);selectionHUD()}
  return;
 }
 let q=coord(e,true,d.i),v=sub(p,d.start);
 if(d.type==='hand'){pan=plus(d.pan,sub([e.clientX,e.clientY],d.raw));position();return}
 if(d.type==='pen'){
  let a=pen.at(-1);if(len(v)*ratio>=2){handle(a,4,p);handle(a,2,sub(mul(a,2),p))}selectionHUD();return;
 }
 if(d.type==='draw'){d.shape=drawing(d.start,d.ps?.length&&activeTool==='pencil'?p:q,e);selectionHUD();return}
 if(d.type==='box'){d.box=bounds([shape([pt(...d.start),pt(...p)],false)]);selectionHUD();return}
 if(!d.changed&&len(v)*ratio<2)return;
 startChange(d);
 if(d.type==='anchor'){
  D.anchors[d.i]=[clamp(q[0],0,D.w),clamp(q[1],0,D.h)];paintGuides();return
 }
 if(d.type==='point'||d.type==='ctrl'){
  let {i,j}=knot,t=targetPath().parts[j].a[i],o=d.oldNode.parts[j].a[i];
  if(d.type==='point'){for(let h of [0,2,4])handle(t,h,plus(o.slice(h,h+2),sub(q,o)))}
  else{handle(t,d.h,p);if(!e.altKey)handle(t,6-d.h,sub(mul(t,2),p))}
  drawChanged(selected()[0]);selectionHUD();return
 }
 let {b,origin}=d,k=1,fn;
 if(d.type==='move'){
  if(e.shiftKey)v=Math.abs(v[0])>Math.abs(v[1])?[v[0],0]:[0,v[1]];
  let aim=plus(b.center,v);
  if(snap&&!e.altKey){
   let candidates=[[D.w/2,D.h/2],...anchors],best=8/ratio,match=null;
   for(let a of candidates){let gap=dist(aim,a);if(gap<best){match=a;best=gap}}
   if(match)v=sub(match,b.center);
   else if(grid){let a=aim.map(t=>Math.round(t/D.step)*D.step);if(dist(a,aim)*ratio<9)v=sub(a,b.center)}
  }
  fn=p=>plus(p,v)
 }else if(d.type==='scale'){
  let a=sub(d.start,origin),b=sub(q,origin);
  k=clamp((a[0]*b[0]+a[1]*b[1])/(len(a)**2||1),.012,100);
  if(e.shiftKey)fn=scaleAt(origin,a[0]?b[0]/a[0]:1,a[1]?b[1]/a[1]:1);else fn=scaleAt(origin,k)
 }else{
  let angle=t=>Math.atan2(t[1]-b.center[1],t[0]-b.center[0]),theta=(angle(p)-angle(d.start))*180/Math.PI;
  fn=spin(b.center,e.shiftKey?Math.round(theta/15)*15:theta)
 }
 for(let [o,ps] of d.original){o.paths=transform(clone(ps),fn,k);drawChanged(o)}
 selectionHUD()
}
function drawChanged(o){let el=art.querySelector('[data-id="'+o.id+'"]');if(el)el.innerHTML=o.paths.map(svgPath).join('')}
function pointerUp(e){
 let d=drag;if(!d)return;
 if(d.type==='draw'){
  let end=coord(e,activeTool!=='pencil'),path=d.shape||drawing(d.start,end,e);drag=null;
  if(!path||activeTool!=='dot'&&Math.max(bounds([path]).w,bounds([path]).h)*ratio<2){selectionHUD();return}
  newShape(path,tools[activeTool][1])
 }else if(d.type==='box'&&d.box){
  let {x,y,u,v}=d.box,ids=D.objects.filter(o=>{if(o.hidden||o.lock)return false;let b=bounds(o.paths);return b.center[0]>=x&&b.center[0]<=u&&b.center[1]>=y&&b.center[1]<=v}).map(o=>o.id);
  drag=null;choose([...new Set([...d.initial,...ids])]);
 }else{
  drag=null;if(d.changed){autosave();refresh()}else {selectionHUD();toolUI()}
 }
}
function insertNode(p){
 let path=targetPath(),best=10/ratio,res;
 if(!path)return;
 path.parts.forEach((part,j)=>edges(part,(a,b,i)=>{
  let steps=32,t0=0,near=Infinity;
  for(let k=0;k<=steps;k++){let d=dist(p,bez(a,b,k/steps).point);if(d<near){near=d;t0=k/steps}}
  let l=Math.max(0,t0-1/steps),h=Math.min(1,t0+1/steps);
  for(let k=0;k<23;k++){let u=(l*2+h)/3,v=(l+2*h)/3;if(dist(p,bez(a,b,u).point)<dist(p,bez(a,b,v).point))h=v;else l=u}
  let t=(l+h)/2,hit=bez(a,b,t),dd=dist(p,hit.point);if(dd<best&&t>.001&&t<.999){res={a,b,i,j,hit};best=dd}
 }));
 if(!res)return;
 let {a,b,i,j,hit}=res;checkpoint();handle(a,4,hit.a);handle(b,2,hit.cc);
 path.parts[j].a.splice(i+1,0,[...hit.point,...hit.u,...hit.v]);knot={j,i:i+1};refresh();
}
function dbl(e){
 let t=document.elementFromPoint(e.clientX,e.clientY)||e.target;
 if(activeTool==='anchor'&&t.dataset.anchor!==undefined){checkpoint();D.anchors.splice(+t.dataset.anchor,1);refresh();return}
 if(activeTool==='node'&&!['point','ctrl'].includes(t.dataset.knob))return insertNode(coord(e));
 let id=t.closest('[data-id]')?.dataset.id;
 if(activeTool==='select'&&id){activeTool='node';nodePath=Number(t.dataset.p||0);sel=[id];knot=null;refresh()}
}
function nodeAction(k){
 let path=targetPath();if(!path)return;
 if(k==='deleteNode')return erase();
 if(k==='closePath'){let p=path.parts[knot?.j||0];if(p.a.length<3&&!p.z)return notify('Perlu tiga titik untuk menutup jalur.');checkpoint();p.z=!p.z;refresh();return}
 if(!knot)return;
 checkpoint();let {j,i}=knot,a=path.parts[j].a,p=a[i],last=a.length;
 if(k==='soft'){
  let prev=a[i-1]||(path.parts[j].z?a.at(-1):p),next=a[i+1]||(path.parts[j].z?a[0]:p),d=mul(sub(next,prev),1/6);
  handle(p,2,sub(p,d));handle(p,4,plus(p,d))
 }else a[i]=pt(...xy(p));
 refresh()
}
