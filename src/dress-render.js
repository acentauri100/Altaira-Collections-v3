// Texture coordinates in cm. A separate transform is available on every sewn panel.
function dressSettings(){
 return {scale:100,x:0,y:0,angle:0,paint:'auto',color:'#182C40'}
}
function dressDefault(){
 return {model:'short',source:'active',recipe:null,parts:{all:dressSettings()},yaw:-14,tilt:6,zoom:1,backdrop:'studio',trim:'#152A40'}
}
function validateDress(l){
 const valid=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b,hex=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
 const test=s=>s&&valid(s.scale,10,400)&&valid(s.angle,-180,180)&&valid(s.x,-500,500)&&valid(s.y,-500,500)&&hex(s.color)&&['auto','cloth','solid'].includes(s.paint);
 if(!l||!attireList.some(([k])=>k===l.model)||!['active','fabric','recipe'].includes(l.source)||
    !['studio','white','dark','transparent'].includes(l.backdrop)||!hex(l.trim)||!valid(l.zoom,.5,3)||!valid(l.yaw,-360,360)||!valid(l.tilt,-65,65)||
    !l.parts||!test(l.parts.all)||!Object.entries(l.parts).every(([k,v])=>(k==='all'||Object.hasOwn(sectionNames,k))&&test(v)))throw Error('Pengaturan mockup 3D tidak valid.');
 if(l.source==='recipe'||l.recipe!=null)validateWeave(l.recipe);
 return l
}
function dressCanvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function dressTexture(l,doc){
 const whole=l.source==='fabric';
 if(whole&&!doc.fabric)throw Error('Buka Kain & Cetak untuk menyiapkan kain.');
 const f=whole?clone(doc.fabric):fabricDefault();
 if(!whole)f.recipe=l.source==='recipe'?l.recipe:null;
 f.bleed=f.hem=0;
 const src=fabricSource(f,doc),s=whole?fabricScene(f,src):{W:src.w,H:src.h,base:src.bg==='none'?'#FFFFFF':src.bg,forms:{U:src},bodyBox:[0,0,src.w,src.h],places:[{key:'U',y1:0,y2:src.h,m:[1,0,0,1,0,0]}]};
 const px=(whole?2560:1536)/Math.max(s.W,s.H);
 const w=s.pw=Math.max(2,Math.round(s.W*px)),h=s.ph=Math.max(2,Math.round(s.H*px));
 const data=stripPainter(s)(0,h),canvas=dressCanvas(w,h);
 canvas.getContext('2d').putImageData(new ImageData(data,w,h),0,0);
 const levels=[{w,h,data}];let last=canvas;
 while(last.width>12&&last.height>12){
  const a=Math.ceil(last.width/2),b=Math.ceil(last.height/2),c=dressCanvas(a,b),g=c.getContext('2d');
  g.drawImage(last,0,0,a,b);levels.push({w:a,h:b,data:g.getImageData(0,0,a,b).data});last=c
 }
 return {canvas,levels,w:s.W/10,h:s.H/10,name:src.name,whole}
}
function dressMaterial(p,l,tex){
 const s=l.parts[p.part]||l.parts.all;
 const inks={dark:'#38271D',brass:'#DDB276',metal:'#9C9386',linen:'#FAF1DD',mannequin:'#E2C9B3',thread:'#AA9873',trim:l.trim};
 const rgb=!p.part?inks[p.finish]:s.paint==='solid'?s.color:s.paint==='cloth'?null:inks[p.finish];
 const a=s.angle*Math.PI/180,cos=Math.cos(a)*100/s.scale,sin=Math.sin(a)*100/s.scale;
 // The fabric source includes the border. Align each pattern piece to the centre of the cloth.
 let x0=0,y0=0;
 if(tex.whole&&p.origin){[x0,y0]=p.origin}
 else if(tex.whole){
  let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity;
  for(const pt of p.points){x1=Math.min(x1,pt[3]);x2=Math.max(x2,pt[3]);y1=Math.min(y1,pt[4]);y2=Math.max(y2,pt[4])}
  x0=(x1+x2)/2;y0=(y1+y2)/2
 }
 return {rgb:rgb||null,uv:(x,y)=>{
  x-=x0+s.x;y-=y0+s.y;
  return [.5+(x*cos+y*sin)/tex.w,.5+(y*cos-x*sin)/tex.h]
 }}
}
// A depth buffer and per-pixel barycentric interpolation keep the same 3D
// surfaces visible even on PCs with no hardware WebGL acceleration.
function drawDress(target,model,tex,l,w,h){
 target.width=w;target.height=h;
 const g=target.getContext('2d',{willReadFrequently:true}),rad=Math.PI/180;
 const usable=target.id==='drView'?h*Math.max(.45,1-120/Math.max(1,target.clientHeight)):h;
 const scale=Math.min(w*.875,h*.875,usable)*l.zoom/model.scale;
 const sn=Math.sin(l.yaw*rad),cs=Math.cos(l.yaw*rad),up=Math.sin(l.tilt*rad),cp=Math.cos(l.tilt*rad);
 const cx=w*.5,cy=h*.493;
 if(l.backdrop!=='transparent'){
  const dark=l.backdrop==='dark',white=l.backdrop==='white';
  const bg=g.createRadialGradient(w*.35,h*.23,.01,w*.5,h*.52,.75*Math.max(w,h));
  bg.addColorStop(0,dark?'#3e505d':white?'#fff':'#fffdf7');bg.addColorStop(1,dark?'#101923':white?'#fff':'#d7d8d5');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  if(!white){
   g.save();g.translate(cx,cy+model.height*scale*.508+h*.02);
   g.scale((Math.abs(cs)*model.span*.34+model.depth*.28)*scale,Math.max(5,h*.038));
   const sh=g.createRadialGradient(0,0,0,0,0,1);
   sh.addColorStop(0,'rgba(10,15,22,.24)');sh.addColorStop(1,'rgba(10,15,22,0)');
   g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore()
  }
 }
 const image=g.getImageData(0,0,w,h),pixels=image.data,zbuf=new Float32Array(w*h);zbuf.fill(-Infinity);
 const {min,max,ceil,floor,abs}=Math;
 const pick=target.id==='drView'?new Uint8Array(w*h):null;target.dressPick=pick;let pieceId=0;
 for(const piece of model.pieces){
  pieceId++;
  const {points,triangles}=piece,{rgb,uv}=dressMaterial(piece,l,tex);
  const ink=rgb?swatchValues(rgb).rgb:null;
  const vt=new Float32Array(points.length*7);
  let k=0;
  for(const p of points){
   const x=p[0],y=p[1]-model.center,z=p[2];
   const Z=z*cs-x*sn,nZ=p[8]*cs-p[6]*sn;
   const nz=nZ*cp-p[7]*up,nx=p[6]*cs+p[8]*sn,ny=p[7]*cp+nZ*up;
   const dot=(-.46*nx-.5*ny+.73*nz)*(nz<0?-1:1);
   const rim=1-abs(nz),shine=piece.finish==='brass'||piece.finish==='metal';
   const coord=uv(p[3],p[4]);
   vt[k++]=cx+(x*cs+z*sn)*scale;vt[k++]=cy+(y*cp+Z*up)*scale;vt[k++]=Z*cp-y*up;
   vt[k++]=coord[0];vt[k++]=coord[1];
   vt[k++]=(.45+.54*max(0,dot)+.16*abs(nz)+.06*max(0,nx))*p[5];
   vt[k++]=(shine?94:10)*max(0,dot)**(shine?10:6)+16*rim**3
  }
  for(let i=0;i<triangles.length;i+=3){
   let a=triangles[i]*7,b=triangles[i+1]*7,c=triangles[i+2]*7;
   let x0=vt[a],x1=vt[b],x2=vt[c],y0=vt[a+1],y1=vt[b+1],y2=vt[c+1];
   let L=max(0,ceil(min(x0,x1,x2))),R=min(w-1,floor(max(x0,x1,x2))),T=max(0,ceil(min(y0,y1,y2))),B=min(h-1,floor(max(y0,y1,y2)));
   if(L>R||T>B)continue;
   const det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
   if(abs(det)<1e-7)continue;
   const dx=(y2-y0)/det,dy=(x0-x2)/det,ex=(y0-y1)/det,ey=(x1-x0)/det;
   const du=vt[b+3]-vt[a+3],dv=vt[b+4]-vt[a+4],eu=vt[c+3]-vt[a+3],ev=vt[c+4]-vt[a+4];
   let level=0;
   if(!ink){
    const px=max(abs(du*dx+eu*ex)*tex.canvas.width,abs(du*dy+eu*ey)*tex.canvas.width,abs(dv*dx+ev*ex)*tex.canvas.height,abs(dv*dy+ev*ey)*tex.canvas.height);
    level=clamp(floor(Math.log2(max(.01,px))-.22),0,tex.levels.length-1)
   }
   const m=tex.levels[level],tw=m.w,th=m.h,data=m.data;
   for(let y=T;y<=B;y++){
    let s=(L-x0)*dx+(y-y0)*dy,t=(L-x0)*ex+(y-y0)*ey;
    for(let x=L;x<=R;x++,s+=dx,t+=ex){
     const r=1-s-t;
     if(s<-.000001||t<-.000001||r<-.000001)continue;
     const index=y*w+x,z=vt[a+2]*r+vt[b+2]*s+vt[c+2]*t;
     if(z<zbuf[index])continue;
     zbuf[index]=z;if(pick)pick[index]=pieceId;
     const shade=vt[a+5]*r+vt[b+5]*s+vt[c+5]*t;
     const light=vt[a+6]*r+vt[b+6]*s+vt[c+6]*t;
     const j=index*4;
     if(ink){
      for(let d=0;d<3;d++)pixels[j+d]=ink[d]*shade+light
     }else{
      let u=vt[a+3]+du*s+eu*t,v=vt[a+4]+dv*s+ev*t;
      u=(u-floor(u))*tw-.5;v=(v-floor(v))*th-.5;
      const a0=floor(u),b0=floor(v),fu=u-a0,fv=v-b0;
      const U=a0<0?tw-1:a0,V=b0<0?th-1:b0;
      const A=(V*tw+U)*4,deltaX=U===tw-1?4-4*tw:4,deltaY=V===th-1?4*tw*(1-th):tw*4;
      for(let d=0;d<3;d++){
       const q=A+d;
       const above=data[q]*(1-fu)+data[q+deltaX]*fu,below=data[q+deltaY]*(1-fu)+data[q+deltaX+deltaY]*fu;
       pixels[j+d]=(above*(1-fv)+below*fv)*shade+light
      }
     }
     pixels[j+3]=255
    }
   }
  }
 }
 g.putImageData(image,0,0);return target
}
