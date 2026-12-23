// Contoh sintetis dihasilkan dari dua lengan spiral, tanpa aset jaringan.
function spiralExample(){
 const c=document.createElement('canvas');c.width=c.height=640;
 const ctx=c.getContext('2d'),field=ctx.createImageData(c.width,c.height);
 let seed=2873;
 const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 for(let y=0;y<640;y++)for(let x=0;x<640;x++){
  const a=(x-320)/320,b=(y-320)/320,u=.86*a-.51*b,v=(.51*a+.86*b)*1.27;
  const r=Math.hypot(u,v),t=Math.atan2(v,u),angle=2*t+11*Math.log(1+r*1.3);
  const core=1.18*Math.exp(-r*r*24),fuzz=rnd()*.3+.8+.1*Math.cos(x/6+y/7)+.09*Math.sin(y/12-x/7);
  const arm=(.78+.11*Math.sin(11*t+13*r))*Math.pow(.5+.5*Math.cos(angle+.11*Math.sin(8*t+2*r)),4)*Math.max(0,1-r**2.1);
  const wisp=.37*Math.pow(.5+.5*Math.cos(angle-1.35),9)*Math.max(0,1-r);
  const d=(arm+wisp)*fuzz,halo=.25*Math.exp(-r*r*5),i=(y*640+x)*4;
  field.data[i]=6+255*(core+halo+d*(.43+.25*Math.sin(angle-r*8)));
  field.data[i+1]=16+255*(core*.86+halo*.67+d*.72);
  field.data[i+2]=37+255*(core*.57+halo*.9+d*1.23);
  field.data[i+3]=255;
 }
 ctx.putImageData(field,0,0);
 for(let i=0;i<510;i++){
  const x=rnd()*640,y=rnd()*640,r=.35+rnd()**4*2.1;
  ctx.fillStyle='rgba(255,250,226,'+(.18+rnd()*.78)+')';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 return c;
}
const photoDlg=$('photoDlg');
function photoStudio(){
 if(pen)finishPen(false);
 const slider=(id,text,min,max,val)=>'<label class="traceSlide">'+text+'<output id="'+id+'Value"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+val+'"></label>';
 photoDlg.innerHTML='<div class="dialogHead"><h2>Gambar ke Motif</h2><small class="localNote">'+icon('ShieldCheck')+'Diproses di PC Anda</small><span class="spacer"></span><button id="traceClose" title="Tutup">'+icon('X')+'</button></div>'+
 '<div class="traceGrid"><div class="traceMain">'+
 '<div class="traceBar"><button class="tint" id="traceChoose">'+icon('ImagePlus')+'Pilih gambar</button><input type="file" id="traceFile" accept="image/jpeg,image/png,image/webp" hidden><span class="minor">atau seret JPG, PNG, WebP ke sini</span><span class="spacer"></span><button id="traceExample">'+icon('Orbit')+'Contoh galaksi</button></div>'+
 '<div class="tracePair"><div><div class="traceLabel">Sumber <span id="tracePixels"></span></div><div id="traceBefore" class="tracePane"></div></div>'+
 '<div><div class="traceLabel">Motif vektor <button id="traceBg" title="Ganti latar pratinjau">'+icon('Contrast')+'Latar</button></div><div id="traceAfter" class="tracePane"></div></div></div>'+
 '<div class="traceMeta"><span id="traceInfo" role="status"></span><span class="spacer"></span><div class="chips" id="traceColors"></div></div>'+
 '<div class="traceTip" id="traceTip"></div></div>'+
 '<section id="traceSettings" class="scroll">'+
 '<label>Nama motif<input type="text" id="traceName" maxlength="65"></label>'+
 '<label>Gaya motif<select id="traceMode"><option value="batik">Ornamen batik</option><option value="color">Bidang warna</option><option value="solid">Siluet</option></select></label>'+
 '<label>Palet<select id="tracePalette"><option value="angkasa">Angkasa</option><option value="sogan">Sogan</option><option value="nila">Nila</option><option value="lembayung">Lembayung</option></select></label>'+
 slider('traceCount','Bidang warna maks.',2,6,4)+slider('traceThreshold','Batas latar',0,95,19)+
 '<label class="traceCheck"><input type="checkbox" id="traceInvert">Objek gelap di latar terang</label>'+
 slider('traceDetail','Detail kontur',1,5,3)+slider('traceDensity','Kerapatan cecek',0,5,3)+
 '<label class="traceCheck"><input type="checkbox" id="traceStar" checked>Isen kembang bintang</label>'+
 '<label class="traceNumber">Sisi terpanjang (cm)<input id="traceCm" type="number" min="1" max="200" step=".1" value="8"></label>'+
 '<p class="minor">Latar pratinjau tidak ikut dicetak. Periksa ketebalan garis sebelum produksi.</p></section></div>'+
 '<div class="traceFoot"><button id="traceSVG" disabled>'+icon('Download')+'Unduh SVG</button><button id="traceColorsFile" disabled>'+icon('Palette')+'Acuan warna</button><span class="spacer"></span>'+
 '<button id="traceSave" class="tint" disabled>'+icon('BookmarkPlus')+'Simpan ke katalog</button><button id="tracePlace" class="primary" disabled>'+icon('Plus')+'Tambah ke lembar</button></div>';
 const here=id=>photoDlg.querySelector('#trace'+id),number=id=>Number(here(id).value),outputs=['SVG','ColorsFile','Place','Save'].map(here);
 let source=null,obj=null,timer,url='',generation=0,loading=false;
 const disable=()=>{obj=null;outputs.forEach(b=>b.disabled=true)};
 const clearURL=()=>{if(url)URL.revokeObjectURL(url);url=''};
 function error(text){
  disable();here('After').textContent='';here('Info').textContent=text;here('Info').classList.add('warning');here('Colors').textContent=''
 }
 function refreshPreview(){
  clearTimeout(timer);disable();
  const mode=here('Mode').value;
  for(const id of ['Count','Threshold','Detail','Density'])here(id+'Value').value=number(id)+(id==='Threshold'?'%':'');
  here('Palette').parentElement.hidden=mode==='color';here('Density').parentElement.hidden=mode!=='batik';here('Count').parentElement.hidden=mode==='solid';
  here('Tip').textContent=({batik:'Kontur terang membentuk lapisan warna dan isen cecek. Turunkan batas latar untuk menangkap kabut tipis. Atur cecek ke 0 untuk menghilangkannya.',color:'Warna diambil dari gambar. Gunakan batas latar 0% untuk menyertakan seluruh bidang gambar yang tidak transparan.',solid:'Satu warna mengikuti bentuk utama. Naikkan batas latar untuk membuang bagian redup. Centang opsi objek gelap untuk sketsa di kertas putih.'})[mode];
  here('Star').parentElement.hidden=mode!=='batik';
  if(loading||!source)return;
  here('Info').classList.remove('warning');here('Info').textContent='Mengolah kontur…';
  timer=setTimeout(()=>{
   if(!photoDlg.open||!source)return;
   try{
    const cm=number('Cm');if(cm<1||cm>200||!here('Cm').checkValidity())throw Error('Isi ukuran 1 sampai 200 cm, dengan satu angka desimal.');
    const {paths,nodes,skipped}=vectorize(source,{mode,cm,threshold:number('Threshold'),detail:number('Detail'),count:number('Count'),density:number('Density'),invert:here('Invert').checked,palette:here('Palette').value,star:here('Star').checked});
    if(skipped)here('Tip').textContent='Ruang untuk kembang bintang terlalu sempit. Turunkan batas latar untuk memperluas bidang motif.';
    const b=bounds(paths),inksUsed=[...new Set(paths.flatMap(p=>[p.f,p.s]).filter(c=>c!=='none'))];
    here('After').innerHTML=thumb(paths);
    here('Info').textContent=(b.w/10).toFixed(2)+' × '+(b.h/10).toFixed(2)+' cm  ·  '+paths.length+' jalur  ·  '+nodes.toLocaleString('id-ID')+' titik';
    here('Colors').innerHTML=inksUsed.map(c=>'<span style="background:'+c+'" title="'+c+'"></span>').join('');
    obj={paths};outputs.forEach(b=>b.disabled=false);
   }catch(e){error(e.message)}
  },90);
 }
 function show(src,name,example=false){
  loading=false;source=src;here('Before').replaceChildren(src);
  here('Pixels').textContent=example?'Simulasi spiral':src.naturalWidth+' × '+src.naturalHeight+' px';
  here('Name').value=name.slice(0,65);refreshPreview()
 }
 function example(){
  ++generation;clearURL();show(spiralExample(),'Pusaran Galaksi',true)
 }
 async function choose(file){
  if(!file)return;
  const id=++generation;clearTimeout(timer);disable();clearURL();loading=true;source=null;
  here('Before').replaceChildren();here('Pixels').textContent='';here('After').replaceChildren();here('Info').textContent='Membaca gambar…';
  try{
   if(file.size>25*1024**2)throw Error('Ukuran maksimum 25 MB. Gunakan versi gambar yang lebih kecil.');
   const h=new Uint8Array(await file.slice(0,12).arrayBuffer());
   if(generation!==id)return;
   if(!(h[0]===255&&h[1]===216&&h[2]===255||h[0]===137&&h[1]===80&&h[2]===78&&h[3]===71||String.fromCharCode(...h).match(/^RIFF[\s\S]{4}WEBP$/)))throw Error('Gunakan gambar JPG, PNG, atau WebP.');
   const img=new Image();img.alt='Gambar sumber';img.src=url=URL.createObjectURL(file);await img.decode();
   if(generation!==id)return;
   if(img.naturalWidth*img.naturalHeight>50000000)throw Error('Pilih gambar beresolusi maksimal 50 megapiksel.');
   show(img,file.name.replace(/\.[^.]+$/,'')||'Motif langit')
  }catch(e){if(generation===id){loading=false;clearURL();error(e instanceof DOMException?'Gambar gagal dibaca. Periksa berkas dan coba lagi.':e.message)}}
 }
 here('Choose').onclick=()=>here('File').click();here('File').onchange=e=>{choose(e.target.files[0]);e.target.value=''};
 here('Example').onclick=example;here('Close').onclick=()=>photoDlg.close();
 here('Settings').oninput=e=>{if(e.target!==here('Name'))refreshPreview()};
 here('Bg').onclick=()=>here('After').classList.toggle('bright');
 photoDlg.ondragover=e=>{e.preventDefault();photoDlg.classList.add('dragover')};
 photoDlg.ondragleave=e=>{if(!photoDlg.contains(e.relatedTarget))photoDlg.classList.remove('dragover')};
 photoDlg.ondrop=e=>{e.preventDefault();photoDlg.classList.remove('dragover');choose(e.dataTransfer.files[0])};
 const current=()=>({name:here('Name').value.trim()||'Motif langit',paths:obj.paths});
 here('ColorsFile').onclick=()=>{if(obj)colorCard(current())};
 here('SVG').onclick=()=>{if(obj)downloadMotif(current())};
 here('Place').onclick=()=>{if(obj){addMotif(current());photoDlg.close()}};
 here('Save').onclick=()=>{if(obj){saveCustom(current().name,'Dari gambar',obj.paths);photoDlg.close()}};
 photoDlg.onclose=()=>{
  ++generation;clearTimeout(timer);clearURL();obj=source=null;photoDlg.replaceChildren();photoDlg.classList.remove('dragover');
  photoDlg.ondrop=photoDlg.ondragover=photoDlg.ondragleave=photoDlg.onclose=null;
 };
 photoDlg.showModal();example()
}
