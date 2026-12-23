// Binary writing uses native browser APIs only. All artwork remains in RGB.
const octets=s=>new TextEncoder().encode(s);
function joinBytes(parts){
 let out=new Uint8Array(parts.reduce((n,b)=>n+b.byteLength,0)),pos=0;
 for(const p of parts){out.set(p,pos);pos+=p.byteLength}
 return out
}
const cTable=Uint32Array.from({length:256},(_,i)=>{
 let c=i;for(let k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);return c>>>0
});
function crc32(data){
 let c=0xFFFFFFFF;
 for(let i=0;i<data.length;i++)c=cTable[(c^data[i])&255]^(c>>>8);
 return (c^0xFFFFFFFF)>>>0
}
function little(fields){
 const b=new Uint8Array(fields.reduce((n,[k])=>n+k,0)),v=new DataView(b.buffer);
 let j=0;for(const [k,n] of fields){if(k===2)v.setUint16(j,n,true);else v.setUint32(j,n,true);j+=k}return b
}
const big32=n=>new Uint8Array([n>>>24,n>>>16,n>>>8,n&255]);
async function compressBytes(bytes,format='deflate'){
 const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream(format));
 return new Uint8Array(await new Response(stream).arrayBuffer())
}
async function makeZip(entries){
 const at=[],end=[];
 let offset=0;
 for(let [name,data] of entries){
  const key=octets(name),b=typeof data==='string'?octets(data):data;
  let coded=b,method=0;
  if(b.length>128&&!name.endsWith('.pdf')&&!name.endsWith('.png')&&typeof CompressionStream==='function'){
   const z=await compressBytes(b);coded=z.subarray(2,z.length-4);method=8
  }
  const shared=little([[2,20],[2,0x800],[2,method],[2,0],[2,33],[4,crc32(b)],[4,coded.length],[4,b.length],[2,key.length],[2,0]]);
  at.push(little([[4,0x04034b50]]),shared,key,coded);
  end.push(little([[4,0x02014b50],[2,20]]),shared,little([[2,0],[2,0],[2,0],[4,0],[4,offset]]),key);
  offset+=30+key.length+coded.length
 }
 return new Blob([...at,...end,little([[4,0x06054b50],[2,0],[2,0],[2,entries.length],[2,entries.length],[4,end.reduce((n,b)=>n+b.length,0)],[4,offset],[2,0]])],{type:'application/zip'})
}
const pdfNum=v=>String(fabricRound(v)),pdfList=values=>values.map(pdfNum).join(' ');
function pdfColor(hex){return pdfList(swatchValues(hex).rgb.map(n=>n/255))}
function pressPath(p){
 const fill=p.f!=='none',stroke=p.s!=='none'&&p.w>0;
 if(!fill&&!stroke)return '';
 const cmd=[];
 if(fill)cmd.push(pdfColor(p.f)+' rg');
 if(stroke)cmd.push(pdfColor(p.s)+' RG',pdfNum(p.w)+' w');
 for(let {a,z} of p.parts){
  cmd.push(pdfList(xy(a[0]))+' m');
  for(let i=0;i<a.length-(z?0:1);i++){
   const u=a[i],v=a[(i+1)%a.length];
   if(u[4]===u[0]&&u[5]===u[1]&&v[2]===v[0]&&v[3]===v[1])cmd.push(pdfList(xy(v))+' l');
   else cmd.push(pdfList([...out(u),...inc(v),...xy(v)])+' c')
  }
  if(z)cmd.push('h')
 }
 cmd.push(fill?(stroke?'B*':'f*'):'S');
 return cmd.join('\n')
}
// Form XObjects let a long cloth reuse its vector paths without flattening the image.
async function pressPDF(s,proof=false){
 const factor=72/25.4,W=proof?Math.min(s.w,200):s.W,H=proof?Math.min(s.h,200):s.H;
 const dx=(s.W-W)/2,dy=(s.H-H)/2,bleed=proof?0:s.f.bleed;
 const objs=[null,null,null];
 const stream=async(text,extra='')=>{
  let b=octets(text),filter='';
  if(typeof CompressionStream==='function'){b=await compressBytes(b);filter=' /Filter /FlateDecode'}
  return [octets('<< '+extra+' /Length '+b.length+filter+' >>\nstream\n'),b,octets('\nendstream')]
 };
 const refs=[];
 for(const [key,form] of Object.entries(s.forms)){
  const body='1 J 1 j\n'+form.ps.map(pressPath).join('\n');
  const id=objs.push(await stream(body,'/Type /XObject /Subtype /Form /FormType 1 /BBox [0 0 '+pdfList([form.w,form.h])+'] /Resources << >>'));
  refs.push('/'+key+' '+id+' 0 R')
 }
 const cmd=[pdfList([factor,0,0,-factor,-dx*factor,(H+dy)*factor])+' cm',pdfColor(s.frame?s.bandColor:s.base)+' rg 0 0 '+pdfList([s.W,s.H])+' re f',
  'q '+pdfList(s.bodyBox)+' re W n',pdfColor(s.base)+' rg '+pdfList(s.bodyBox)+' re f'];
 let inside=true;
 for(const p of s.places){
  if(inside&&p.key!=='U'){cmd.push('Q');inside=false}
  if(proof&&(p.y1>dy+H||p.y2<dy))continue;
  cmd.push('q '+pdfList(p.m)+' cm /'+p.key+' Do Q')
 }
 if(inside)cmd.push('Q');
 const contents=objs.push(await stream(cmd.join('\n')));
 const media='[0 0 '+pdfList([W*factor,H*factor])+']',trim='['+pdfList([bleed,bleed,W-bleed,H-bleed].map(n=>n*factor))+']';
 objs[0]=[octets('<< /Type /Catalog /Pages 2 0 R >>')];
 objs[1]=[octets('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')];
 objs[2]=[octets('<< /Type /Page /Parent 2 0 R /MediaBox '+media+' /TrimBox '+trim+' /BleedBox '+media+' /Resources << /XObject << '+refs.join(' ')+' >> >> /Contents '+contents+' 0 R >>')];
 const chunks=[octets('%PDF-1.6\n%'),new Uint8Array([210,211,212,213,10])],entries=['0000000000 65535 f \n'];
 let pos=chunks[0].length+5;
 for(const [i,obj] of objs.entries()){
  entries.push(String(pos).padStart(10,'0')+' 00000 n \n');
  for(let part of [octets((i+1)+' 0 obj\n'),...obj,octets('\nendobj\n')]){chunks.push(part);pos+=part.length}
 }
 chunks.push(octets('xref\n0 '+entries.length+'\n'+entries.join('')+'trailer\n<< /Size '+entries.length+' /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF\n'));
 return joinBytes(chunks)
}
function pngChunk(name,data){
 const pair=joinBytes([octets(name),data]);return [big32(data.length),pair,big32(crc32(pair))]
}
// Little-endian RGB TIFF with zlib-compressed strips and physical inch resolution.
function tiffImage(w,h,ppi,step,blocks){
 const n=blocks.length,tagCount=14,bitOffset=8+2+12*tagCount+4,res=bitOffset+6,offList=res+8,lenList=offList+4*n;
 let start=lenList+4*n;
 const offsets=blocks.map(b=>{const offset=start;start+=b.length;return offset});
 const entries=[[256,4,1,w],[257,4,1,h],[258,3,3,bitOffset],[259,3,1,8],[262,3,1,2],
  [273,4,n,n===1?offsets[0]:offList],[274,3,1,1],[277,3,1,3],[278,4,1,step],[279,4,n,n===1?blocks[0].length:lenList],
  [282,5,1,res],[283,5,1,res],[284,3,1,1],[296,3,1,2]];
 const head=little([[2,0x4949],[2,42],[4,8],[2,tagCount],
  ...entries.flatMap(([tag,t,count,value])=>[[2,tag],[2,t],[4,count],[4,value]]),
  [4,0],[2,8],[2,8],[2,8],[4,ppi],[4,1],...offsets.map(v=>[4,v]),...blocks.map(v=>[4,v.length])]);
 return new Blob([head,...blocks],{type:'image/tiff'})
}
function stripPainter(s){
 const c=document.createElement('canvas'),ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});
 const paths={};for(const [id,form] of Object.entries(s.forms))paths[id]=form.ps.map(p=>[new Path2D(pathD(p)),p]);
 const clip=a=>{ctx.beginPath();ctx.rect(...a);ctx.clip()};
 const draw=(j,n)=>{
  const sx=s.pw/s.W,sy=s.ph/s.H;
  if(c.width!==s.pw)c.width=s.pw;if(c.height!==n)c.height=n;
  ctx.setTransform(sx,0,0,sy,0,-j);ctx.lineCap=ctx.lineJoin='round';
  ctx.fillStyle=s.frame?s.bandColor:s.base;ctx.fillRect(0,0,s.W,s.H);
  ctx.save();clip(s.bodyBox);ctx.fillStyle=s.base;ctx.fillRect(...s.bodyBox);
  let inside=true;
  for(const o of s.places){
   if(inside&&o.key!=='U'){ctx.restore();inside=false}
   if(o.y1*sy>j+n+1||o.y2*sy<j-1)continue;
   const form=s.forms[o.key];
   ctx.save();ctx.transform(...o.m);clip([0,0,form.w,form.h]);
   for(const [geometry,p] of paths[o.key]){
    if(p.f!=='none'){ctx.fillStyle=p.f;ctx.fill(geometry,'evenodd')}
    if(p.s!=='none'&&p.w){ctx.strokeStyle=p.s;ctx.lineWidth=p.w;ctx.stroke(geometry)}
   }
   ctx.restore()
  }
  if(inside)ctx.restore();
  return ctx.getImageData(0,0,s.pw,n).data
 };
 return draw
}
async function pressRaster(s,kind,progress,abort){
 if(!s.rasterOK)throw Error('Ukuran raster melebihi batas. Turunkan ppi atau gunakan PDF vektor.');
 if(typeof CompressionStream!=='function')throw Error('Buka aplikasi di Chrome atau Edge terbaru untuk ekspor raster.');
 const {pw:w,ph:h}=s,png=kind==='png',step=Math.min(h,Math.max(32,Math.floor(3100000/w))),blocks=[],draw=stripPainter(s);
 let writer,done;
 if(png){
  const stream=new CompressionStream('deflate');writer=stream.writable.getWriter();
  done=stream.readable.pipeTo(new WritableStream({write(chunk){blocks.push(...pngChunk('IDAT',chunk))}}));
 }
 try{
  for(let y=0;y<h;y+=step){
   if(abort?.aborted)throw Error('Ekspor dibatalkan.');
   const rows=Math.min(step,h-y),data=draw(y,rows),rgb=new Uint8Array((3*w+(png?1:0))*rows);
   let at=0,idx=0;
   for(let j=0;j<rows;j++){
    if(png)at++;
    for(let x=0;x<w;x++){rgb[at++]=data[idx++];rgb[at++]=data[idx++];rgb[at++]=data[idx++];idx++}
   }
   if(png)await writer.write(rgb);else blocks.push(await compressBytes(rgb));
   progress(Math.round((y+rows)*100/h));await new Promise(r=>setTimeout(r,0))
  }
 }finally{if(png){await writer.close();await done}}
 if(abort?.aborted)throw Error('Ekspor dibatalkan.');
 if(!png)return tiffImage(w,h,s.f.dpi,step,blocks);
 const unit=big32(Math.round(s.f.dpi/.0254));
 return new Blob([new Uint8Array([137,80,78,71,13,10,26,10]),...pngChunk('IHDR',joinBytes([big32(w),big32(h),new Uint8Array([8,2,0,0,0])])),
  ...pngChunk('sRGB',new Uint8Array([0])),...pngChunk('pHYs',joinBytes([unit,unit,new Uint8Array([1])])),...blocks,...pngChunk('IEND',new Uint8Array())],{type:'image/png'})
}
function productionCard(s){
 return colorCard({name:s.src.name,paths:Object.values(s.forms).flatMap(o=>o.ps),bg:s.base,w:s.W,h:s.H},
  {art:clothArt(s),band:s.frame?s.bandColor:null})
}
async function pressExport(s,kind,progress=()=>{},abort=null){
 const name='Altaira_'+s.src.name.replace(/[^a-zA-Z0-9_-]+/g,'_').slice(0,60)+'_'+cmLabel(s.w)+'x'+cmLabel(s.h)+'cm';
 if(kind==='pdf'||kind==='sample')return download(name+(kind==='sample'?'_Sampel':'_Kain')+'.pdf',await pressPDF(s,kind==='sample'),'application/pdf');
 if(kind==='svg')return download(name+'_Kain.svg',fabricSVG(s),'image/svg+xml');
 if(kind==='card')return download(name+'_Warna.svg',productionCard(s),'image/svg+xml');
 if(kind==='png'||kind==='tiff'){
  const blob=await pressRaster(s,kind,progress,abort);
  return download(name+'_'+s.f.dpi+'ppi.'+(kind==='png'?'png':'tif'),blob,blob.type)
 }
 if(kind==='zip'){
  const zip=await makeZip([['Kain.pdf',await pressPDF(s)],['Kain.svg',fabricSVG(s)],['Sampel_1banding1.pdf',await pressPDF(s,true)],['Acuan_Warna.svg',productionCard(s)],['Spesifikasi.txt',clothInfo(s)]]);
  return download(name+'_Produksi.zip',zip,'application/zip')
 }
}
