let anchors=[],docScale=1;
function drawArt(){
 let out=repeatedBody(D,true);
 $('bg').setAttribute('width',D.w);$('bg').setAttribute('height',D.h);$('bg').setAttribute('fill',D.bg);
 if(repeat){
  $('bg').setAttribute('width',3*D.w);$('bg').setAttribute('height',3*D.h);
  let copies='';for(let j=0;j<3;j++)for(let i=0;i<3;i++)copies+='<use href="#unitArt" x="'+i*D.w+'" y="'+j*D.h+'"/>';
  out='<defs><clipPath id="cut"><rect width="'+D.w+'" height="'+D.h+'"/></clipPath><g clip-path="url(#cut)" id="unitArt">'+out+'</g></defs>'+copies;
 }
 art.innerHTML=out;
 paper.style.background=D.bg==='none'?'repeating-conic-gradient(#e3e5e7 0 25%,white 0 50%) 0/16px 16px':'';
}
function rulers(){
 for(let axis=0;axis<2;axis++){
  let k=axis?'top':'left',dim=axis?'width':'height',len=axis?canvas.clientHeight:canvas.clientWidth,o=axis?topY:left,s='';
  let inc=1;for(let i of [1,2,5,10,20,50,100,200,500,1000]){inc=i;if(i*ratio>=6)break}
  for(let i=Math.ceil(-o/(inc*ratio));i<(len-o)/(inc*ratio);i++){
   let x=Math.round(o+i*inc*ratio);
   s+='<i style="'+k+':'+x+'px;'+dim+':'+(i%5?4:8)+'px"></i>';
   if(i%5===0)s+='<span style="'+k+':'+x+'px;'+(axis?'left:2px;transform:translate(-35%,-50%) rotate(-90deg)':'top:1px;transform:translateX(-50%)')+'">'+round(i*inc/10)+'</span>';
  }
  $(axis?'rY':'rX').innerHTML=s;
 }
}
function position(){
 let W=canvas.clientWidth,H=canvas.clientHeight,count=repeat?3:1,w=D.w*count,h=D.h*count;
 docScale=Math.max(.001,Math.min((W-115)/w,(H-85)/h));ratio=docScale*zoom;
 left=(W+56-w*ratio)/2+pan[0];topY=(H-35-h*ratio)/2+pan[1];
 for(let svg of [paper,hud]){
  svg.setAttribute('viewBox',[0,0,w,h].join(' '));Object.assign(svg.style,{left:left+'px',top:topY+'px',width:w*ratio+'px',height:h*ratio+'px'});
 }
 $('zoom').textContent=Math.round(zoom*100)+'%';rulers();paintGuides();selectionHUD();
}
function zoomAt(by,e){
 let z=zoom;zoom=clamp(zoom*by,.2,18);
 if(e){let b=canvas.getBoundingClientRect(),x=e.clientX-b.left-(b.width+56)/2,y=e.clientY-b.top-(b.height-35)/2;
 pan=[x+(pan[0]-x)*zoom/z,y+(pan[1]-y)*zoom/z]}
 else pan=mul(pan,zoom/z);
 position();
}
function refresh(full=false){
 sel=selected().map(o=>o.id);drawArt();propsUI();layerUI();toolUI();if(full)position();else{paintGuides();selectionHUD()}
}
function lineXY(a,b,color,width,dash=''){
 return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="'+width+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
}
function luminance(c){return c==='none'?255:parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5),16)*.11}
function paintGuides(){
 let {w,h,step,base}=D,ox=w/2,oy=h/2,light=luminance(D.bg)>140,col=light?'#0C756D':'#86f5dd',g='',guide='',u=1/ratio;
 anchors=[];if(repeat){$('guide').innerHTML='';return}
 const dot=(x,y)=>{if(x>=-.01&&y>=-.01&&x<=w+.01&&y<=h+.01)anchors.push([x,y])},
 line=(x,y,u,v)=>guide+='M'+x+' '+y+'L'+u+' '+v,
 oval=(x,y,a,b,d=0)=>{g+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" transform="rotate('+d+' '+x+' '+y+')"/>'};
 if(grid){
  let path='',cell=step*Math.max(1,Math.ceil(5/(step*ratio)));
  for(let x=cell;x<w;x+=cell)path+='M'+x+' 0V'+h;
  for(let y=cell;y<h;y+=cell)path+='M0 '+y+'H'+w;
  g+='<path stroke="'+(light?'#425c79':'#d0e5ff')+'" opacity=".42" stroke-width="'+u*.75+'" d="'+path+'"/>';
 }
 if(guides){
  if(base==='ceplok'){
   line(0,0,w,h);line(0,h,w,0);line(0,oy,w,oy);line(ox,0,ox,h);
   for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)if((i+j)%2===0){
    let x=i*w/4,y=j*h/4;dot(x,y);
    if(i===2&&j===2){oval(x,y,.275*w,.069*h,-22);oval(x,y,.15*w,.15*h)}
    else{let k=i%2?.09:i===2||j===2?.12:.23;oval(x,y,k*w,k*h)}
   }
  }else if(base==='radial'||base==='orbit'){
   dot(ox,oy);
   for(let j=1;j<=4;j++){
    let a=w*j/8,b=base==='orbit'?h*j/14:h*j/8,r=base==='orbit'?-22:0;
    oval(ox,oy,a,b,r);for(let i=0;i<8;i++){let p=spin([ox,oy],r)([ox+a*Math.cos(i*Math.PI/4),oy+b*Math.sin(i*Math.PI/4)]);dot(...p);if(j===4)line(ox,oy,...p)}
   }
  }else if(base!=='bebas'){
   let cell=Math.max(step*2,Math.max(w,h)/32),dy=base==='hex'?cell*Math.sqrt(.75):base==='diagonal'?cell/2:cell;
   for(let j=0;j*dy<=h+.01;j++){
    let y=j*dy;
    for(let x=['hex','diagonal'].includes(base)&&j%2?cell/2:0;x<=w+.01;x+=cell){
     dot(x,y);if(base==='kawung')for(let r of [45,-45])oval(x,y,cell*.65,cell*.23,r);
     else if(base==='hex'||base==='diagonal'){line(x,y,x-cell/2,y+dy);line(x,y,x+cell/2,y+dy);if(base==='hex')line(x,y,x+cell,y)}
     else{line(x,y,x+cell,y);line(x,y,x,y+cell)}
    }
   }
  }
  let manual=D.anchors.map(([x,y],i)=>'<circle data-anchor="'+i+'" cx="'+x+'" cy="'+y+'" r="'+5*u+'" fill="#f07e44" stroke="#fff" stroke-width="'+u+'" pointer-events="'+(activeTool==='anchor'?'all':'none')+'"/>').join('');
  g+='<path d="'+guide+'"/>'+anchors.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(2.8*u)+'" fill="'+col+'" stroke="'+(light?'white':'#17344b')+'" stroke-width="'+u+'"/>').join('')+manual;
  anchors.push(...D.anchors);
 }
 $('guide').innerHTML='<g stroke="'+col+'" fill="none" stroke-width="'+u+'" opacity=".86">'+g+'</g>';
}
function coord(e,doSnap=false,exception=-1){
 let r=paper.getBoundingClientRect(),p=[(e.clientX-r.left)/ratio,(e.clientY-r.top)/ratio];
 if(doSnap&&snap&&!e.altKey){
  let best=9/ratio,a=null;
  if(guides)for(let v of anchors){if(v===D.anchors[exception])continue;let d=dist(p,v);if(d<best){a=v;best=d}}
  if(a)return [...a];
  if(grid){let v=p.map(t=>Math.round(t/D.step)*D.step);if(dist(v,p)*ratio<10)return v}
 }
 return p.map(round)
}
function rectHUD(x,y,w,h,color,width,extra=''){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" '+extra+'/>'}
function selectionHUD(){
 let g='',u=1/ratio,c='#18bba1',r=4.4*u;
 const knob=(x,y,kind,white=false,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" data-knob="'+kind+'" stroke="'+(white?c:'#fff')+'" stroke-width="'+1.5*u+'" fill="'+(white?'#fff':c)+'" pointer-events="all" style="cursor:move" '+extra+'/>';
 if(repeat){hud.innerHTML='';return}
 if(activeTool==='node'&&targetPath()){
  let path=targetPath();
  g+='<path d="'+pathD(path)+'" fill="none" stroke="'+c+'" stroke-width="'+u*1.5+'" pointer-events="stroke" data-knob="curve"/>';
  path.parts.forEach((part,j)=>part.a.forEach((p,i)=>{
   let yes=knot&&knot.i===i&&knot.j===j;
   if(yes)for(let n of [2,4]){
    let a=p.slice(n,n+2);
    if(dist(a,p)>.001)g+=lineXY(a,p,c,1.4*u)+knob(...a,'ctrl',true,'data-h="'+n+'"');
   }
   g+=knob(...xy(p),'point',!yes,'data-ij="'+i+'-'+j+'"');
  }))
 }else if(sel.length&&!pen&&!drag?.drawing&&activeTool!=='anchor'&&!isDrawing()){
  let b=selBox(),{x,y,w,h,u:x1,v:y1,center:[cx]}=b;
  g+=rectHUD(x,y,w,h,'#10233b88',u*2.4)+rectHUD(x,y,w,h,c,u*1.3)+lineXY([cx,y],[cx,y-22*u],c,1.2*u)+knob(cx,y-22*u,'rotate');
  [[x,y],[x1,y],[x1,y1],[x,y1]].forEach(([x,y],i)=>g+='<rect data-knob="scale" data-i="'+i+'" x="'+(x-r)+'" y="'+(y-r)+'" width="'+2*r+'" height="'+2*r+'" fill="white" stroke="'+c+'" stroke-width="'+1.5*u+'" pointer-events="all" style="cursor:'+(i%2?'nesw':'nwse')+'-resize"/>')
 }
 if(pen?.length){
  let p=pen.at(-1),ps=pen.slice();if(movePoint&&!drag)ps.push(pt(...movePoint));
  g+='<path d="'+pathD(shape(ps,false))+'" stroke="'+(paint.s==='none'?c:paint.s)+'" stroke-width="'+Math.max(paint.w,u*1.8)+'" fill="none"/>';
  if(dist(out(p),p)>.01)g+=lineXY(inc(p),out(p),c,u)+knob(...inc(p),'tangent',true)+knob(...out(p),'tangent',true);
  pen.forEach((p,i)=>g+=knob(...xy(p),'draft',i!==0));
 }
 if(drag?.shape)g+=svgPath(drag.shape);
 if(drag?.box){let {x,y,w,h}=drag.box;g+=rectHUD(x,y,w,h,c,u*1.4,'stroke-dasharray="'+5*u+' '+3*u+'" style="fill:#30cbad18"')}
 hud.innerHTML=g;
}
