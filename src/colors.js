// A separate colour card. The print artwork itself contains no text or sample patches.
function swatchValues(hex){
 const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16));
 const max=Math.max(...rgb);
 const cmyk=rgb.map(v=>max?Math.round((max-v)*100/max):0);
 cmyk.push(Math.round(100*(1-max/255)));
 return {rgb,cmyk}
}
function colorCard({name,paths,bg='none',w,h},preview=null){
 const rows=new Map();
 function record(hex,usage){
  if(!hex||hex==='none')return;
  const key=hex.toUpperCase();
  if(!rows.has(key))rows.set(key,new Set());
  rows.get(key).add(usage)
 }
 record(bg,'Latar');
 if(preview?.band)record(preview.band,'Tepi');
 for(const p of paths){record(p.f,'Isi');if(p.w>0)record(p.s,'Garis')}
 if(!rows.size){notify('Belum ada warna yang bisa dicatat.');return}
 const sheet=w!=null,box=sheet?{x:0,y:0,w,h}:bounds(paths);
 const hh=114+rows.size*19,bot=hh-26;
 const label=(x,y,s,size=3.4,fill='#142F46',bold=400)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+bold+'" fill="'+fill+'">'+escapeText(s)+'</text>';
 const size=n=>(n/10).toLocaleString('id-ID',{maximumFractionDigits:3});
 const codes=Array.from(rows).map(([hex,uses],j)=>{
  const y=65+19*j,{rgb,cmyk}=swatchValues(hex);
  return '<g><rect x="12" y="'+(y+2)+'" width="25" height="14" rx="1.7" fill="'+hex+'" stroke="#40576B" stroke-opacity=".24" stroke-width=".2"/>'+
   label(43,y+9,hex,4.2,'#102338',700)+label(43,y+14,[...uses].join(' + '),2.9,'#566A78')+
   label(93,y+11,rgb.join(' / '),3.8)+label(143,y+11,cmyk.join(' / '),3.8)+
   '<path d="M12 '+(y+18.5)+'h186" stroke="#D8E0E3" stroke-width=".25"/></g>'
 }).join('');
 const gap=sheet?0:Math.max(box.w*.05,box.h*.05,1,...paths.map(p=>p.w));
 const view=[box.x-gap,box.y-gap,Math.max(.001,box.w+2*gap),Math.max(.001,box.h+2*gap)].join(' ');
 const title=Array.from(name.replace(/[\x00-\x1f]/g,' ')),heading=title.length>31?title.slice(0,30).join('')+'…':title.join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="210mm" height="'+hh+'mm" viewBox="0 0 210 '+hh+'" font-family="Arial, sans-serif">'+
 '<title>Acuan warna Altaira · '+escapeText(title.join(''))+'</title><rect width="210" height="'+hh+'" fill="#FFFFFF"/>'+
 '<rect width="210" height="48" fill="#102338"/><path d="M12 15H40" stroke="#E6B86D" stroke-width=".5"/>'+
 label(12,11,'A L T A I R A    /    A C U A N   W A R N A',3.1,'#EFC77F',600)+
 label(12,28,heading,Math.min(7,154/Math.max(1,Array.from(heading).length)),'#FFFFFF',600)+
 label(12,38,(sheet?'Lembar':'Motif')+'   '+size(box.w)+' × '+size(box.h)+' cm     ·     '+rows.size+' warna     ·     sRGB',3.8,'#D4E5E8')+
 '<svg x="153" y="4" width="45" height="40" viewBox="'+view+'" overflow="hidden" stroke-linecap="round" stroke-linejoin="round">'+
 (preview?preview.art:(sheet?'<rect width="'+box.w+'" height="'+box.h+'" fill="'+bg+'"/>':'')+paths.map(svgPath).join(''))+'</svg>'+
 [[12,'SAMPEL'],[43,'HEX  /  PEMAKAIAN'],[93,'R  /  G  /  B'],[143,'C  /  M  /  Y  /  K   (%)']].map(([x,s])=>label(x,60,s,3.1,'#17736C',700)).join('')+
 '<path d="M12 64h186" stroke="#87B7AF" stroke-width=".4"/>'+codes+
 label(12,bot+3,'CATATAN CETAK',3.1,'#17736C',700)+
 label(12,bot+10,'CMYK adalah perkiraan matematis tanpa profil ICC. Cocokkan warna pada bahan dan tinta yang akan digunakan.',3.25)+
 label(12,bot+16,'Gambar kecil hanya untuk identifikasi. Gunakan berkas SVG motif atau lembar kerja untuk cetak skala asli.',3.25)+
 '</svg>';
 if(preview)return svg;
 download((name.replace(/[^a-z0-9_-]+/gi,'_').slice(0,70)||'Altaira')+'_Acuan_Warna.svg',svg,'image/svg+xml');
}
function sheetColors(){
 if(pen)finishPen(false);
 try{colorCard({name:D.name,paths:wrappedColors(D),bg:D.bg,w:D.w,h:D.h})}catch(e){notify(e.message)}
}
