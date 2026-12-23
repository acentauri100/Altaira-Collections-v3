// Layout and production share one scene. All physical coordinates are millimetres.
const clothSizes=[
 ['Kain batik',120,240,0],['Kain batik',115,200,0],['Kain batik',115,250,0],
 ['Kemeja',150,200,0],['Kemeja',150,250,0],['Hijab',115,115,7.5],
 ['Hijab syar’i',130,130,5],['Pashmina',75,200,5],['Scarf',90,90,5],
 ['Sarung',110,220,5],['Selendang',55,200,5],['Sampel',30,30,0]
];
const trimMotifs=builtin.filter(m=>m.group===9);
const clothCorners=['M02','M03','M05','M105','M193','M202','M207','M220'];
const fabricRound=n=>Math.round(n*1e6)/1e6;
const cmLabel=mm=>+(mm/10).toFixed(3)+'';
const dimText=(x,y)=>cmLabel(x)+' × '+cmLabel(y)+' cm';
function fabricDefault(){
 return {w:1200,h:2400,hem:0,bleed:0,safe:10,angle:0,scale:100,mode:'actual',x:0,y:0,anchor:'center',width:75,edges:[false,false,false,false],band:'M286',corner:'M02',ink:'#10233B',tone:'auto',dpi:150,recipe:null}
}
function validateFabric(f){
 const range=(a,b,c)=>Number.isFinite(a)&&a>=b&&a<=c;
 const ok=f&&[f.w,f.h].every(n=>range(n,50,5000))&&range(f.width,5,500)&&[f.safe,f.hem].every(n=>range(n,0,200))&&range(f.bleed,0,50)&&range(f.scale,10,500)&&[f.x,f.y].every(n=>range(n,-5000,5000))&&
 [0,90,180,270].includes(f.angle)&&[72,150,200,300,600].includes(f.dpi)&&['center','start'].includes(f.anchor)&&['actual','wide','tall'].includes(f.mode)&&['auto','manual'].includes(f.tone)&&typeof f.ink==='string'&&/^#[a-f0-9]{6}$/i.test(f.ink)&&
 Array.isArray(f.edges)&&f.edges.length===4&&f.edges.every(e=>typeof e==='boolean')&&
 (f.band==='plain'||trimMotifs.some(m=>m.code===f.band))&&[...clothCorners,'none'].includes(f.corner);
 if(!ok)throw Error('Periksa ukuran kain, skala, dan satuan yang diisi.');
 if(f.recipe!=null)validateWeave(f.recipe);
 return f
}
function fabricPreset(f,i){
 const [,w,h,b]=clothSizes[i];f.w=w*10;f.h=h*10;f.edges=Array(4).fill(!!b);f.width=b?b*10:75;
 f.x=f.y=0;f.anchor='center';f.mode='actual';f.scale=100;f.angle=0
}
function fabricSource(f,doc){
 const src=f.recipe?weaveDocument(f.recipe,arrangement(f.recipe)):doc;
 const ps=wrappedColors(src);
 if(!ps.some(p=>p.f!=='none'||(p.s!=='none'&&p.w>0)))throw Error('Lembar aktif belum memiliki motif yang terlihat. Pilih contoh pola atau tampilkan lapisan.');
 return {w:src.w,h:src.h,name:src.name,ps,bg:src.bg,colors:src.weave?.colors||null,wrap:src.wrap,starter:src.objects.some(o=>o.id==='lace')}
}
// Build a local form and position it with affine matrices. The same transforms
// are passed to SVG, PDF and the strip renderer, including the four corner turns.
function fabricScene(f,src){
 validateFabric(f);
 const {w,h,edges,width,bleed,hem,safe}=f;
 const pad=round(bleed+hem),W=round(w+2*pad),H=round(h+2*pad),[top,right,bottom,left]=edges.map(x=>x?width:0);
 const iw=round(w-left-right),ih=round(h-top-bottom);
 if(iw<5||ih<5)throw Error('Bingkai menutupi bidang motif. Kurangi lebar pinggiran.');
 if(2*safe>=Math.min(w,h))throw Error('Batas aman terlalu lebar untuk ukuran jadi.');
 const frame=edges.some(Boolean),base=src.bg==='none'?'#FFFFFF':src.bg;
 const bandColor=f.tone==='manual'?f.ink:base;
 const palette=[...(src.colors||(src.starter?['#10233B','#237D7B','#BE593D','#D7A454','#F5E6C4']:palettes['Malam Altaira']))];palette[0]=bandColor;
 const turn=f.angle%180!==0;
 const aw=turn?src.h:src.w,ah=turn?src.w:src.h;
 let sc=f.scale/100;
 if(f.mode!=='actual'){
  const target=f.mode==='wide'?iw/aw:ih/ah;
  sc=target/Math.max(1,Math.round(target/sc))
 }
 const tw=aw*sc,th=ah*sc;
 if(tw<2||th<2||sc>100)throw Error('Ukuran ubin tidak sesuai. Atur skala atau pilih Ukuran asli.');
 const center=f.anchor==='center';
 function origin(length,tile,delta){
  const frac=length/tile-Math.floor(length/tile+1e-8);
  const shift=(center&&frac>1e-8?(frac-1)*tile*.5:0)+delta;
  return shift-Math.ceil(shift/tile-1e-8)*tile
 }
 const ox=origin(iw,tw,f.x),oy=origin(ih,th,f.y);
 const cols=Math.ceil((iw-ox)/tw-1e-8),rows=Math.ceil((ih-oy)/th-1e-8);
 const whole=(l,t,start)=>Math.max(0,Math.floor((l-start)/t+1e-8)-(start<-.0001?1:0));
 const nx=whole(iw,tw,ox),ny=whole(ih,th,oy);
 const bodyBox=[left?left+pad:0,top?top+pad:0,iw+(left?0:pad)+(right?0:pad),ih+(top?0:pad)+(bottom?0:pad)];
 const ax=pad+left+ox,ay=pad+top+oy;
 const fromX=Math.floor((bodyBox[0]-ax)/tw+1e-8),fromY=Math.floor((bodyBox[1]-ay)/th+1e-8);
 const toX=Math.ceil((bodyBox[0]+bodyBox[2]-ax)/tw-1e-8),toY=Math.ceil((bodyBox[1]+bodyBox[3]-ay)/th-1e-8);
 const count=(toX-fromX)*(toY-fromY);
 if(count>12000||count*src.ps.length>4500000)throw Error('Terlalu banyak pengulangan. Besarkan skala ubin atau sederhanakan motif untuk mengekspor.');
 const forms={U:{w:src.w,h:src.h,ps:src.ps}},places=[],colors=new Set([base]);
 const add=(key,a,b,c,d,e,g)=>{
  const form=forms[key],x=e+(a*form.w+c*form.h)/2,y=g+(b*form.w+d*form.h)/2;
  const half=(Math.abs(b*form.w)+Math.abs(d*form.h))/2;
  places.push({key,m:[a,b,c,d,e,g].map(v=>Math.round(v*1e9)/1e9),y1:y-half,y2:y+half});
 };
 for(let j=fromY;j<toY;j++)for(let i=fromX;i<toX;i++){
  const x=ax+i*tw,y=ay+j*th;
  if(!f.angle)add('U',sc,0,0,sc,x,y);
  else if(f.angle===90)add('U',0,sc,-sc,0,x+tw,y);
  else if(f.angle===180)add('U',-sc,0,0,-sc,x+tw,y+th);
  else add('U',0,-sc,sc,0,x,y+th)
 }
 const repeats=[0,0,0,0];
 if(frame){
  colors.add(bandColor);
  if(f.band!=='plain'){
   const strip=reink(byCode.get(f.band),{colors:palette},0);
   forms.B={w:96,h:34,ps:transform(clone(strip),p=>plus(p,[48,17]))};
   const k=width/34;
   for(let i=0;i<4;i++)if(edges[i]){
    const length=i%2?ih:iw,n=Math.max(1,Math.round(length/(96*k))),unit=length/n,r=unit/96;
    repeats[i]=n;
    for(let j=0;j<n;j++){
     let t=j*unit;
     if(!i)add('B',r,0,0,k,pad+left+t,pad);
     if(i===1)add('B',0,r,-k,0,pad+w,pad+top+t);
     if(i===2)add('B',-r,0,0,-k,pad+w-right-t,pad+h);
     if(i===3)add('B',0,-r,k,0,pad,pad+h-bottom-t)
    }
   }
  }
  if(f.corner!=='none'&&edges.some((x,i)=>x&&edges[(i+3)%4])){
   const cp=reink(byCode.get(f.corner),{colors:palette},0),b=bounds(cp);
   forms.C={w:100,h:100,ps:transform(clone(cp),p=>plus([50,50],mul(sub(p,b.center),82/Math.max(b.w,b.h))),82/Math.max(b.w,b.h))};
   const k=width/100;
   if(left&&top)add('C',k,0,0,k,pad,pad);
   if(right&&top)add('C',0,k,-k,0,pad+w,pad);
   if(right&&bottom)add('C',-k,0,0,-k,pad+w,pad+h);
   if(left&&bottom)add('C',0,-k,k,0,pad,pad+h)
  }
 }
 let minLine=Infinity;
 for(const [key,form] of Object.entries(forms)){
  const factor=Math.min(...places.filter(e=>e.key===key).map(({m})=>Math.min(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]))));
  for(const p of form.ps){
   if(p.f!=='none')colors.add(p.f.toUpperCase());
   if(p.s!=='none'&&p.w){colors.add(p.s.toUpperCase());minLine=Math.min(minLine,p.w*factor)}
  }
 }
 const pw=Math.round(W*f.dpi/25.4),ph=Math.round(H*f.dpi/25.4);
 const rasterOK=pw*ph<=500e6&&pw<=30000;
 const notes=[];
 if(src.bg==='none')notes.push('Latar transparan diisi putih untuk produksi.');
 if(!src.wrap&&!src.starter)notes.push('Sambung tepi tidak aktif. Periksa pertemuan ubin.');
 if(nx!==cols||ny!==rows)notes.push('Ada potongan motif di batas bidang tengah.');
 if(minLine<.2)notes.push('Garis tertipis di bawah 0,2 mm. Uji di kain.');
 if(!rasterOK)notes.push('PNG dan TIFF terlalu besar. Turunkan ppi atau gunakan PDF.');
 return {f,src,W,H,w,h,pad,iw,ih,bodyBox,tw,th,sc,ax,ay,nx,ny,cols,rows,frame,base,bandColor,forms,places,repeats,colors:[...colors],minLine,pw,ph,rasterOK,notes}
}
function clothDefs(s){
 return '<defs><clipPath id="mainCloth"><rect '+clothRect(s.bodyBox)+'/></clipPath>'+Object.entries(s.forms).map(([k,o])=>'<clipPath id="trim'+k+'"><rect width="'+o.w+'" height="'+o.h+'"/></clipPath><g id="form'+k+'" clip-path="url(#trim'+k+')">'+o.ps.map(svgPath).join('').replace(/ data-p="\d+"/g,'')+'</g>').join('')+'</defs>'
}
function clothRect(a){return ['x','y','width','height'].map((k,j)=>k+'="'+fabricRound(a[j])+'"').join(' ')}
function clothArt(s){
 const use=o=>'<use xlink:href="#form'+o.key+'" transform="matrix('+o.m.join(' ')+')"/>';
 return clothDefs(s)+'<rect width="'+s.W+'" height="'+s.H+'" fill="'+(s.frame?s.bandColor:s.base)+'"/><g clip-path="url(#mainCloth)"><rect '+clothRect(s.bodyBox)+' fill="'+s.base+'"/>'+s.places.filter(o=>o.key==='U').map(use).join('')+'</g>'+s.places.filter(o=>o.key!=='U').map(use).join('')
}
function fabricSVG(s){
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+s.W+'mm" height="'+s.H+'mm" viewBox="0 0 '+s.W+' '+s.H+'" overflow="hidden" stroke-linecap="round" stroke-linejoin="round"><title>'+escapeText(s.src.name)+'</title>'+clothArt(s)+'</svg>'
}
function clothInfo(s){
 const f=s.f,sideNames=['atas','kanan','bawah','kiri'];
 return ['ALTAIRA COLLECTION   /   SPESIFIKASI CETAK','',s.src.name,
 'Ukuran jadi     '+dimText(s.w,s.h),'Ukuran potong   '+dimText(s.w+2*f.hem,s.h+2*f.hem),'Ukuran cetak    '+dimText(s.W,s.H),
 'Kelim tiap sisi '+f.hem+' mm','Bleed tiap sisi '+f.bleed+' mm','Batas aman      '+f.safe+' mm dari tepi jadi, hanya panduan',
 'Bidang motif    '+dimText(s.iw,s.ih),'Ubin cetak      '+dimText(s.tw,s.th),'Rotasi          '+f.angle+' derajat',
 'Skala ubin      '+round(s.sc*100)+'%','Ubin utuh       '+s.nx+' × '+s.ny+' = '+s.nx*s.ny,'Posisi ubin     '+(f.anchor==='center'?'Tengah':'Kiri atas')+' / X '+f.x+' mm / Y '+f.y+' mm',
 'Pinggiran       '+(s.frame?(f.band==='plain'?'Polos':byCode.get(f.band).name)+' '+cmLabel(f.width)+' cm, '+sideNames.filter((_,j)=>f.edges[j]).join(', '):'Tanpa pinggiran'),
 'Sudut           '+(s.forms.C?byCode.get(f.corner).name:'Tanpa motif sudut'),
 'Raster opsional '+s.pw+' × '+s.ph+' px, '+f.dpi+' ppi',
 'Garis tertipis  '+(isFinite(s.minLine)?s.minLine.toFixed(3)+' mm':'Tanpa garis'),
 '','WARNA RGB    /    Estimasi CMYK (%) tanpa profil ICC',...s.colors.map(c=>{let values=swatchValues(c);return c+'    RGB '+values.rgb.join(' / ')+'    CMYK '+values.cmyk.join(' / ')}),
 '','CATATAN',...s.notes,'Cetak berkas Kain pada skala 100% tanpa penyesuaian otomatis.','Kartu warna dan dokumen ini tidak dicetak sebagai bagian kain.','Uji warna, ukuran, dan detail pada kain tujuan sebelum produksi.','Kompensasi susut kain belum diterapkan.'].join('\r\n')
}
