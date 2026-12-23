// Product, print, shape mask, shadows and highlights are evaluated separately.
// The original plate is sampled even when the print layer is replaced.
async function productPattern(s,doc){
 if(s.source!=='print')return dressTexture(s,doc);
 const img=await productImage(s.print);
 const w=img.width,h=img.height;
 if(!w||!h||Math.max(w,h)>2400)throw Error('Ukuran gambar desain tidak didukung.');
 const canvas=dressCanvas(w,h),g=canvas.getContext('2d');g.drawImage(img,0,0);
 return {canvas,levels:[{w,h,data:g.getImageData(0,0,w,h).data}],w:20,h:20*h/w,name:'Gambar saya',whole:false}
}
async function loadProductRaster(s){
 const info=plateInfo(s),own=s.id==='own',img=own?await productImage(s.custom.src):await plateImage(s.id);
 const [x,y,w,h]=own?[0,0,img.width,img.height]:plateCut(s.id);
 if(Math.max(w,h)>1900)throw Error('Ukuran foto terlalu besar.');
 const work=dressCanvas(w,h),g=work.getContext('2d',{willReadFrequently:true});
 g.drawImage(img,x,y,w,h,0,0,w,h);
 const raw=g.getImageData(0,0,w,h).data;
 g.clearRect(0,0,w,h);
 if(!own){
  if(info.arm){g.fillStyle='#00ff00';g.fill(new Path2D(info.arm))}
  if(info.trim){g.fillStyle='#ff0000';g.fill(new Path2D(info.trim))}
 }
 const areas=own?null:g.getImageData(0,0,w,h).data;
 const lum=new Float32Array(w*h);
 for(let i=0,j=0;i<lum.length;i++,j+=4)lum[i]=raw[j]*.27+raw[j+1]*.59+raw[j+2]*.14;
 const low=new Float32Array(w*h),r=Math.max(2,Math.round(h/135));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let num=0,tot=0,j=y*w+x;
  const a=lum[j];
  for(let dy=-r;dy<=r;dy+=r)for(let dx=-r;dx<=r;dx+=r){
   const v=lum[j+dy*w+dx];if(Math.abs(v-a)<63){num++;tot+=v}
  }
  low[j]=tot/num
 }
 return {info,own,raw,areas,lum,low,w,h}
}
function productMask(r,s){
 const {w,h,lum,own,raw,info}=r;
 const c=dressCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
 const result=g.createImageData(w,h),out=result.data;
 const t=s.custom,box=info.hardware;
 for(let i=0,p=3;i<lum.length;i++,p+=4){
  const v=lum[i]; let a;
  if(own){
   const sat=Math.max(raw[p-3],raw[p-2],raw[p-1])-Math.min(raw[p-3],raw[p-2],raw[p-1]);
   a=t.mode==='manual'?0:t.mode==='alpha'?1:t.mode==='white'?clamp((v-sat*.8-t.range+12)/24,0,1):clamp((t.range-v+12)/24,0,1);
   a*=raw[p]/255
  }else{
   a=clamp((v-12)/105,0,1);
   if(v>38&&v<119&&lum[i-1]>28&&lum[i+1]>28&&lum[i-w]>28&&lum[i+w]>28)a=1;
   if(box&&v>12&&i%w>box[0]&&i%w<box[2]&&i/w>box[1]&&i/w<box[3])a=1
  }
  out[p]=255*a
 }
 g.putImageData(result,0,0);
 if(own)for(const line of t.lines)productStroke(g,line);
 return c
}
function productStroke(g,line){
 g.save();g.globalCompositeOperation=line[0]?'source-over':'destination-out';
 g.strokeStyle=g.fillStyle='black';g.lineWidth=line[1];g.lineJoin=g.lineCap='round';
 g.beginPath();g.moveTo(line[2],line[3]);g.lineTo(line[2]+.01,line[3]);
 for(let i=4;i<line.length;i+=2)g.lineTo(line[i],line[i+1]);
 g.stroke();g.restore()
}
function mapProduct(r,s){
 const {w,h,lum,low,raw,areas,own,info}=r,N=w*h,mask=productMask(r,s);
 const data=mask.getContext('2d').getImageData(0,0,w,h).data;
 const H=info.hardware,hi=new Uint32Array(256),alpha=new Uint8ClampedArray(N),region=new Uint8Array(N);
 let top=h,bot=0,left=w,right=0,count=0;
 for(let i=0;i<N;i++){
  let x=i%w,y=Math.floor(i/w),j=i*4;
  alpha[i]=data[j+3];
  if(!alpha[i])continue;
  if(areas){
   region[i]=areas[j]>126?1:areas[j+1]>126?2:0;
   if(H&&x>=H[0]&&x<=H[2]&&y>=H[1]&&y<=H[3]&&lum[i]<123&&Math.abs(x-(H[0]+H[2])*.5)<(info.id==="E1"?17:8))region[i]=3;
   if(info.id==='E0'&&y>145&&y<518&&Math.abs(x-359-Math.sin((y-152)*.008)*6)<4)region[i]=3
  }
  if(alpha[i]>130){hi[Math.round(lum[i])]++;count++;top=Math.min(y,top);bot=Math.max(y,bot);left=Math.min(x,left);right=Math.max(x,right)}
 }
 let mid=0,cum=0;
 for(;mid<255;mid++){cum+=hi[mid];if(cum>=count*.57)break}
 const average=own?clamp(mid,28,236):clamp(mid,196,235),height=own?h:Math.max(bot-top,1);
 const z=height/(own?s.custom.cm:info.cm);
 const dx=new Float32Array(N),dy=new Float32Array(N),r1=Math.max(1,Math.round(height/160));
 for(let i=0;i<N;i++){
  if(!alpha[i])continue;
  const x=i%w,y=Math.floor(i/w),v=low[i],diff=clamp((v-average)/average,-.68,.35);
  const grad=(k)=>{let d=low[i+k]-low[i-k];return Math.abs(d)<85?d:0};
  const dX=grad(r1),dY=grad(w*r1),k=(x-w/2)/height;
  const a=region[i]===2?Math.sign(k):0,robe=['B0','B3','C1','D2'].includes(info.id);
  let curve=own?0:.105*k*Math.abs(k);
  if(robe)curve+=k*.26*(.69-y/h);
  dx[i]=height*(curve+.00034*dX-.023*diff)+a*(y-h*.1)*(info.id==='A0'||info.id==='F0'||info.id==='A2'?-.38:-.14);
  dy[i]=height*(.00026*dY-.029*diff+.054*k*k*(own?0:1))+a*(x-w/2)*.058
 }
 Object.assign(r,{alpha,region,dx,dy,z,average,mask,count,height})
}
function productLayout(r,side){
 const ratio=r.own?.94:.92;
 const k=side*ratio/Math.max(r.w,r.h);
 const w=Math.round(k*r.w),h=Math.round(k*r.h);
 return {x:Math.floor((side-w)*.5),y:Math.floor((side-h)*.5),w,h,k}
}
function productBackdrop(ctx,size,bg){
 if(bg==='transparent')return;
 const colors={paper:['#fcfbf6','#d7d9d6'],warm:['#fff7e8','#ceb399'],dark:['#394453','#121b27'],white:['#fff','#fff']}[bg];
 const a=ctx.createRadialGradient(size*.32,size*.23,0,size*.53,size*.54,size*.73);
 a.addColorStop(0,colors[0]);a.addColorStop(1,colors[1]);ctx.fillStyle=a;ctx.fillRect(0,0,size,size)
}
function renderProduct(c,r,tex,s,side=900,plain=false,maskView=false){
 if(!r.alpha)mapProduct(r,s);
 const {w,h,region,alpha,average,dx,dy,raw,lum,low}=r;
 const {x,y,w:ow,h:oh,k}=productLayout(r,side);
 const result=dressCanvas(ow,oh),ctx=result.getContext('2d'),img=ctx.createImageData(ow,oh),pixels=img.data;
 const single=s.mode==='single',solid=s.mode==='solid',ink=swatchValues(s.ink).rgb,base=swatchValues(s.base).rgb;
 const rad=s.angle*Math.PI/180,cs=Math.cos(rad),sn=Math.sin(rad),fold=s.fold*.01;
 const pn=s.scale/100;
 const width=(single?Math.min(w,h)*.35:r.z*tex.w)*pn,height=width*tex.h/tex.w;
 const ox=w*(.5+s.x/100),oy=h*((single?.413:.5)+s.y/100);
 const down=Math.log2(tex.canvas.width/(k*width));
 const {w:tw,h:th,data:T}=tex.levels[clamp(Math.floor(down),0,tex.levels.length-1)];
 const lamps=s.light*.01,contrast=s.shadow*.01,panel=s.accent==='both'||s.accent==='detail',arms=s.accent==='both'||s.accent==='arms';
 const {min,max,floor}=Math;
 // Interpolate the photographic lighting, displacement and edge mask. Sample
 // the print separately at output resolution so vector detail survives export.
 for(let Y=0;Y<oh;Y++){
  const v=clamp((Y+.5)/k-.5,0,h-1.0001),iy=floor(v),ty=v-iy;
  for(let X=0;X<ow;X++){
   const u=clamp((X+.5)/k-.5,0,w-1.0001),ix=floor(u),tx=u-ix;
   const a=iy*w+ix,b=a+1,d=a+w,e=d+1,i=(tx<.5?0:1)+a+(ty<.5?0:w),j=(Y*ow+X)*4;
   const A=(1-tx)*(1-ty),B=tx*(1-ty),C=(1-tx)*ty,D=tx*ty;
   const m=(alpha[a]*A+alpha[b]*B+alpha[d]*C+alpha[e]*D)/255;
   const reg=region[i];
   if(!m||plain||maskView||reg===3){
    if(r.own||m>0){
     for(let ch=0;ch<3;ch++)pixels[j+ch]=maskView?raw[i*4+ch]*(1-m*.64)+[15,208,176][ch]*m*.64:raw[i*4+ch];
     pixels[j+3]=r.own?raw[i*4+3]:255*m
    }
    continue
   }
   const trim=(panel&&reg===1)||(arms&&reg===2);
   const V=lum[a]*A+lum[b]*B+lum[d]*C+lum[e]*D;
   const mean=low[a]*A+low[b]*B+low[d]*C+low[e]*D;
   const rel=V/average,high=max(0,(rel-.82)*lamps);
   const local=clamp((V-mean)*.51,-14,12);
   const gain=clamp(1+(rel-1)*(rel<1?1.69*contrast:lamps*1.25),.12,1.42);
   const add=high*high*167+max(0,high*.9)*19+local*(lamps+contrast)*.69;
   const du=u-ox+(dx[a]*A+dx[b]*B+dx[d]*C+dx[e]*D)*fold,dv=v-oy+(dy[a]*A+dy[b]*B+dy[d]*C+dy[e]*D)*fold;
   let q=.5+(du*cs+dv*sn)/width,t=.5+(-du*sn+dv*cs)/height;
   const use=!(trim||solid||(single&&(q<0||q>=1||t<0||t>=1)));
   let top=0,right=0,below=0,fu=0,fv=0,opacity=0;
   if(use){
    q=(q-floor(q))*tw;t=(t-floor(t))*th;
    const U=floor(q),W=floor(t);
    fu=q-U;fv=t-W;top=(W*tw+U)*4;right=U===tw-1?4-4*tw:4;below=W===th-1?4*tw*(1-th):tw*4;
    opacity=T[top+3]/255
   }
   for(let ch=0;ch<3;ch++){
    let color=trim?ink[ch]:base[ch];
    if(use){
     const p=top+ch;
     const pic=(T[p]*(1-fu)+T[p+right]*fu)*(1-fv)+(T[p+below]*(1-fu)+T[p+below+right]*fu)*fv;
     color+=(pic-color)*opacity
    }
    let out=color*gain+add;
    if(!r.own&&m<.96)out=color*.79;
    if(!r.own&&reg===1)out+=Math.max(0,rel-.86)*16;
    if(r.own)out=out*m+raw[i*4+ch]*(1-m);
    pixels[j+ch]=out
   }
   pixels[j+3]=r.own?raw[i*4+3]:255*m
  }
 }
 ctx.putImageData(img,0,0);
 c.width=c.height=side;const g=c.getContext('2d');
 productBackdrop(g,side,s.bg);
 if(!['transparent','white'].includes(s.bg)&&!r.own){
  g.shadowColor='rgba(28,19,14,.22)';g.shadowOffsetX=side*.014;g.shadowOffsetY=side*.02;g.shadowBlur=side*.027
 }
 g.drawImage(result,x,y);return c
}
