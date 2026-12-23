const fabricBox=$('fabricBox');
function clothScreen(s,grid,marks){
 // Repeat one tile in the preview to keep large fabrics responsive at high zoom.
 const {f,W,H,pad,w,h,iw,ih,ax,ay,tw,th}=s;
 const m=s.places[0].m.slice(0,4);
 m.push(f.angle===90||f.angle===180?tw:0,f.angle===180||f.angle===270?th:0);
 const tile='<pattern id="cpUnit" patternUnits="userSpaceOnUse" x="'+ax+'" y="'+ay+'" width="'+tw+'" height="'+th+'" viewBox="0 0 '+tw+' '+th+'"><use href="#formU" transform="matrix('+m.join(' ')+')"/></pattern>';
 const use=o=>'<use href="#form'+o.key+'" transform="matrix('+o.m.join(' ')+')"/>';
 const body=clothDefs(s)+'<defs>'+tile+'</defs><rect width="'+W+'" height="'+H+'" fill="'+(s.frame?s.bandColor:s.base)+'"/><rect '+clothRect(s.bodyBox)+' fill="'+s.base+'"/><rect '+clothRect(s.bodyBox)+' fill="url(#cpUnit)"/>'+s.places.filter(o=>o.key!=='U').map(use).join('');
 let lines='';
 if(grid){
  const l=pad+(f.edges[3]?f.width:0),t=pad+(f.edges[0]?f.width:0);
  let d='';
  for(let i=0;i<=s.cols;i++){let x=ax+i*tw;if(x>=l-.001&&x<=l+iw+.001)d+='M'+x+' '+t+'v'+ih}
  for(let i=0;i<=s.rows;i++){let y=ay+i*th;if(y>=t-.001&&y<=t+ih+.001)d+='M'+l+' '+y+'h'+iw}
  lines+='<path d="'+d+'" fill="none" stroke="'+(luminance(s.base)>150?'#172E3A':'#FFFFFF')+'" stroke-width="1.2" opacity=".83" vector-effect="non-scaling-stroke" stroke-dasharray="5 4"/>'
 }
 if(marks){
  const guide=(i,c,dash)=>'<rect '+clothRect([i,i,W-2*i,H-2*i])+' fill="none" stroke="'+c+'" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-dasharray="'+dash+'"/>';
  lines+=guide(f.bleed,'#FF6869','none');
  if(f.hem)lines+=guide(pad,'#FFB829','5 4');
  if(f.safe)lines+=guide(pad+f.safe,'#28E7CD','7 3')
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" stroke-linecap="round" stroke-linejoin="round">'+body+lines+'</svg>'
}
const clothDraft=new WeakMap();
function fabricStudio(recipe){
 if(pen)finishPen(false);
 let f=clone(clothDraft.get(D)||D.fabric||fabricDefault());
 if(recipe)f.recipe=clone(recipe);
 let src=null,scene=null,z=1,grid=false,marks=false,timer,controller=null,busy=false,dragging=null,panX=0,panY=0;
 const initial=JSON.stringify(f);
 const id=k=>$('cf'+k),fmt=s=>escapeText(s);
 const select=(k,items)=>'<select id="cf'+k+'">'+items.map(([v,s])=>'<option value="'+fmt(v)+'">'+fmt(s)+'</option>').join('')+'</select>';
 const field=(label,el)=>'<label class="cfField">'+label+el+'</label>';
 const num=(k,label,low,high,unit='cm',step=.1)=>field(label,'<span class="cfUnit"><input id="cf'+k+'" type="number" min="'+low+'" max="'+high+'" step="'+step+'" required><small>'+unit+'</small></span>');
 const pair=(...cells)=>'<div class="cfPair">'+cells.join('')+'</div>';
 const heading=(ic,title)=>'<h3>'+icon(ic)+title+'</h3>';
 const sources=[['active','Lembar aktif · '+D.name],...weaveExamples.map(([v],i)=>['ex'+i,v]),...library.flatMap((m,i)=>m.weave?[['own'+i,'Milik saya · '+m.name]]:[])];
 if(f.recipe)sources.splice(1,0,['saved','Susunan · '+f.recipe.name]);
 const original=clone(f.recipe);
 const presets=clothSizes.map(([label,w,h],i)=>[i,label+' · '+w+' × '+h+' cm']);
 const sides=['Atas','Kanan','Bawah','Kiri'];
 const buttons=(cmd,ic,txt)=>'<button data-job="'+cmd+'">'+icon(ic)+txt+'</button>';
 const sizes=[72,150,200,300,600];
 fabricBox.innerHTML='<div class="cfHead"><div class="cfBrand">'+icon('Ruler')+'<h2>Kain &amp; Cetak</h2></div><span id="cfTitle" class="clip"></span><span class="spacer"></span><button id="cfPhoto" class="tint">'+icon('Image')+'Foto Produk</button><button id="cfMock" class="primary">'+icon('Shirt')+'Lihat 3D</button><button id="cfSave" class="tint">'+icon('Save')+'Simpan proyek</button><button id="cfClose" title="Tutup" aria-label="Tutup">'+icon('X')+'</button></div>'+
 '<div class="cfMain"><section id="cfLeft" class="cfSide scroll"><div>'+heading('Layers','Pola dan kain')+
 field('Sumber pola',select('Source',sources))+field('Ukuran jadi',select('Preset',[...presets,['custom','Ukuran khusus']]))+
 pair(num('W','Lebar',5,500,'cm',.01),num('H','Panjang',5,500,'cm',.01))+
 '<button id="cfSwap" class="full">'+icon('ArrowLeftRight')+'Tukar lebar dan panjang</button></div>'+
 '<div>'+heading('Grid2X2','Pengulangan')+
 field('Penyesuaian ubin',select('Mode',[['actual','Ukuran asli × skala'],['wide','Pas lebar bidang'],['tall','Pas panjang bidang']]))+
 pair(num('Scale','Skala',10,500,'%',1),field('Putaran',select('Angle',[0,90,180,270].map(k=>[k,k+'°']))))+
 field('Posisi awal',select('Anchor',[['center','Tengah'],['start','Kiri atas']]))+
 pair(num('X','Geser X',-500,500),num('Y','Geser Y',-500,500))+
 '<div class="cfHint" id="cfActual"></div></div>'+
 '<div>'+heading('Scissors','Tambahan tiap sisi')+
 pair(num('Hem','Kelim',0,200,'mm'),num('Bleed','Bleed',0,50,'mm'))+
 '<p class="cfHint">Kelim menambah bidang potong. Bleed berada di luar garis potong.</p></div></section>'+
 '<section class="cfCenter"><div class="cfTools"><button id="cfGrid">'+icon('Grid3X3')+'Ubin</button><button id="cfGuides">'+icon('Scan')+'Panduan</button><span class="spacer"></span>'+
 '<div class="cfZoom"><button id="cfMinus" title="Perkecil">'+icon('Minus')+'</button><button id="cfFit" title="Paskan kain">Pas</button><button id="cfPlus" title="Perbesar">'+icon('Plus')+'</button></div></div>'+
 '<div id="cfStage"><div id="cfPiece"></div><div id="cfError" hidden></div></div>'+
 '<div class="cfLegend" id="cfLegend" hidden><span>Potong</span><span>Jadi</span><span>Aman</span></div>'+
 '<div class="cfMetrics">'+[['Area','Bidang tengah'],['Count','Ubin utuh'],['PrintSize','Ukuran cetak']].map(([k,label])=>'<div><small>'+label+'</small><strong id="cf'+k+'"></strong></div>').join('')+'</div>'+
 '<div class="cfQC"><button id="cfCheck">'+icon('ListChecks')+'Periksa cetak</button><span id="cfMessage" role="status"></span></div></section>'+
 '<section class="cfSide scroll" id="cfRight"><div>'+heading('Frame','Pinggiran kain')+
 '<div class="cfEdges">'+sides.map((side,i)=>'<label><input id="cfSide'+i+'" type="checkbox">'+side+'</label>').join('')+'</div>'+
 '<div class="cfPair"><button id="cfAll" class="tint">Semua sisi</button><button id="cfNone">Tanpa bingkai</button></div>'+
 '<fieldset id="cfBands"><div id="cfBandArt"></div>'+
 field('Motif pinggiran',select('Band',[...trimMotifs.map(m=>[m.code,m.code+' · '+m.name]),['plain','Polos']]))+
 pair(num('Width','Lebar',.5,50),field('Sudut',select('Corner',[['none','Polos'],...clothCorners.map(c=>[c,byCode.get(c).name])])))+
 '<div class="cfInk"><label><input id="cfTone" type="checkbox">Warna latar khusus</label><input type="color" id="cfInk" aria-label="Latar pinggiran"></div></fieldset></div>'+
 '<div>'+heading('Printer','Persiapan cetak')+
 pair(num('Safe','Batas aman',0,200,'mm'),field('Resolusi',select('Dpi',sizes.map(d=>[d,d+' ppi']))))+
 '<p id="cfRaster" class="cfHint"></p><div id="cfPalette"></div><p class="cfHint">Acuan warna RGB. Periksa sampel cetak pada kain tujuan.</p></div></section></div>'+
 '<div class="cfFoot">'+buttons('sample','ScanLine','Sampel 1:1')+buttons('card','Palette','Acuan warna')+
 '<span class="spacer"></span>'+select('Format',[['pdf','PDF vektor'],['svg','SVG vektor'],['png','PNG'],['tiff','TIFF']])+'<button id="cfExport" class="tint">'+icon('Download')+'Ekspor</button>'+
 '<button data-job="zip" class="primary" title="PDF, SVG, sampel PDF, kartu warna dan spesifikasi">'+icon('Package')+'Paket cetak ZIP</button></div>'+
 '<div id="cfBusy" hidden><div><h3 id="cfProgress">Menyiapkan berkas…</h3><progress max="100" id="cfBar"></progress><button id="cfCancel">Batalkan ekspor</button></div></div>';
 const values={W:['w',10],H:['h',10],Width:['width',10],Hem:['hem',1],Bleed:['bleed',1],Safe:['safe',1],Scale:['scale',1],X:['x',10],Y:['y',10]};
 const selects={Mode:'mode',Anchor:'anchor',Angle:'angle',Band:'band',Corner:'corner',Dpi:'dpi'};
 id('Source').value=f.recipe?'saved':'active';
 function sidesUI(){
  f.edges.forEach((val,i)=>id('Side'+i).checked=val);
  const off=!f.edges.some(Boolean);
  id('Bands').disabled=off;id('Ink').disabled=f.tone!=='manual';
  id('Corner').disabled=!f.edges.some((v,i)=>v&&f.edges[(i+1)%4]);
  id('All').classList.toggle('on',f.edges.every(Boolean));id('None').classList.toggle('on',off);
  id('BandArt').style.background=f.tone==='manual'?f.ink:(src?.bg==='none'?'#fff':src?.bg||'#10233b');
  id('BandArt').innerHTML=f.band==='plain'?'':scene?.forms.B?thumb(scene.forms.B.ps):thumbOf(byCode.get(f.band))
 }
 function sync(){
  for(const [k,[prop,mul]] of Object.entries(values))id(k).value=round(f[prop]/mul);
  for(const [k,prop] of Object.entries(selects))id(k).value=f[prop];
  id('Tone').checked=f.tone==='manual';id('Ink').value=f.ink;
  const index=clothSizes.findIndex(([,w,h])=>w*10===f.w&&h*10===f.h);
  id('Preset').value=index<0?'custom':index;sidesUI()
 }
 function resetZoom(){panX=panY=0;z=1}
 function position(){
  if(!scene)return;
  const stage=id('Stage'),piece=id('Piece');
  const k=Math.max(.01,Math.min((stage.clientWidth-42)/scene.W,(stage.clientHeight-30)/scene.H))*z;
  const ww=scene.W*k,hh=scene.H*k;
  panX=clamp(panX,-ww*.475,ww*.475);panY=clamp(panY,-hh*.475,hh*.475);
  Object.assign(piece.style,{width:ww+'px',height:hh+'px',left:(stage.clientWidth-ww)/2+panX+'px',top:(stage.clientHeight-hh)/2+panY+'px'});
  id('Fit').textContent=z===1?'Pas':round(z)+'×';
  id('Minus').disabled=z<=1;id('Plus').disabled=z>=16;
  stage.style.cursor=z>1?'grab':'default'
 }
 function lock(value){
  fabricBox.querySelectorAll('[data-job],#cfExport,#cfSave,#cfPhoto,#cfMock,#cfCheck').forEach(el=>el.disabled=value)
 }
 function update(){
  clearTimeout(timer);scene=null;
  try{
   for(const [k,[prop,m]] of Object.entries(values)){
    const el=id(k);
    if(!el.matches(':disabled')){
     if(!el.checkValidity())throw Error('Periksa kolom bertanda merah. Gunakan nilai sesuai batas dan satuan.');
     f[prop]=round(+el.value*m)
    }
   }
   if(!src)src=fabricSource(f,D);
   const s=fabricScene(f,src);
   id('Piece').innerHTML=clothScreen(s,grid,marks);
   id('Title').textContent=src.name+'   /   '+dimText(s.w,s.h);
   id('Actual').textContent='Ubin '+dimText(s.tw,s.th)+' · skala '+(s.sc*100).toLocaleString('id-ID',{maximumFractionDigits:2})+'%';
   id('Area').textContent=dimText(s.iw,s.ih);
   id('Count').textContent=s.nx+' × '+s.ny+' = '+s.nx*s.ny;
   id('PrintSize').textContent=dimText(s.W,s.H);
   id('Raster').textContent=s.pw.toLocaleString('id-ID')+' × '+s.ph.toLocaleString('id-ID')+' piksel · '+(s.pw*s.ph/1e6).toFixed(1)+' MP';
   id('Palette').innerHTML=s.colors.slice(0,12).map(c=>'<i title="'+c+'" style="background:'+c+'"></i>').join('')+(s.colors.length>12?'<small>+'+(s.colors.length-12)+'</small>':'');
   id('Message').textContent=s.notes.length?s.notes[0]:'Garis panduan tidak ikut dicetak.';
   id('Check').classList.toggle('flag',!!s.notes.length);
   id('Error').hidden=true;scene=s;position();clothDraft.set(D,clone(f));
   id('Legend').hidden=!marks;
   for(const [i,v] of [true,f.hem,f.safe].entries())id('Legend').children[i].hidden=!v;
   sidesUI()
  }catch(err){
   id('Error').hidden=false;id('Error').textContent=err.message;
   id('Piece').replaceChildren();
   for(let k of ['Area','Count','PrintSize','Actual','Raster','Message','Title'])id(k).textContent='–'
  }
  lock(!scene)
 }
 const queue=()=>{clearTimeout(timer);lock(true);timer=setTimeout(update,85)};
 for(const k of Object.keys(values))id(k).oninput=()=>{
  if(k==='W'||k==='H')id('Preset').value='custom';queue()
 };
 for(const [k,prop] of Object.entries(selects))id(k).onchange=e=>{
  f[prop]=typeof f[prop]==='number'?+e.target.value:e.target.value;update()
 };
 id('Source').onchange=e=>{
  const v=e.target.value;
  f.recipe=v==='active'?null:v==='saved'?clone(original):v.startsWith('ex')?weaveDefault(+v.slice(2)):clone(library[+v.slice(3)].weave);
  if(v.startsWith('own'))f.recipe.name=library[+v.slice(3)].name;
  src=null;resetZoom();update()
 };
 id('Preset').onchange=e=>{
  if(e.target.value==='custom'){id('W').focus();id('W').select();return}
  fabricPreset(f,+e.target.value);sync();resetZoom();update()
 };
 id('Swap').onclick=()=>{[f.w,f.h]=[f.h,f.w];sync();resetZoom();update()};
 id('Tone').onchange=e=>{f.tone=e.target.checked?'manual':'auto';sidesUI();update()};
 id('Ink').oninput=e=>{f.ink=e.target.value.toUpperCase();queue()};
 sides.forEach((_,i)=>id('Side'+i).onchange=e=>{f.edges[i]=e.target.checked;sidesUI();update()});
 for(const k of ['All','None'])id(k).onclick=()=>{f.edges.fill(k==='All');sidesUI();update()};
 id('Grid').onclick=()=>{grid=!grid;id('Grid').classList.toggle('on',grid);update()};
 id('Guides').onclick=()=>{marks=!marks;id('Guides').classList.toggle('on',marks);update()};
 id('Plus').onclick=()=>{z=Math.min(16,z*2);panX*=2;panY*=2;position()};
 id('Minus').onclick=()=>{z=Math.max(1,z/2);panX/=2;panY/=2;if(z===1)resetZoom();position()};
 id('Fit').onclick=()=>{resetZoom();position()};
 id('Stage').onpointerdown=e=>{if(z>1){dragging=[e.clientX-panX,e.clientY-panY];id('Stage').setPointerCapture(e.pointerId)}};
 id('Stage').onpointermove=e=>{if(dragging){panX=e.clientX-dragging[0];panY=e.clientY-dragging[1];position()}};
 id('Stage').onpointerup=id('Stage').onpointercancel=()=>dragging=null;
 id('Check').onclick=()=>{
  if(!scene)return;
  const s=scene,notes=s.notes.length?s.notes:['Tidak ada peringatan otomatis. Periksa sambungan dan warna sampel secara visual.'];
  ask('Pemeriksaan cetak','<p><b>'+fmt(src.name)+'</b></p><div class="cfDetails">'+[
   ['Jadi',dimText(s.w,s.h)],['Potong',dimText(s.w+2*f.hem,s.h+2*f.hem)],['Cetak',dimText(s.W,s.H)],
   ['Ubin utuh',s.nx*s.ny+' dari '+s.cols*s.rows+' posisi'],['Garis tertipis',isFinite(s.minLine)?s.minLine.toFixed(3)+' mm':'Tanpa garis'],
   ['Sampel 1:1',dimText(Math.min(s.w,200),Math.min(s.h,200))],['Warna',s.colors.length+' warna RGB'],['Raster',s.pw+' × '+s.ph+' px']].map(a=>'<span>'+a[0]+'</span><b>'+a[1]+'</b>').join('')+'</div><p>'+notes.map(fmt).join('<br>')+'</p><p>Cetak PDF pada 100%. Sampel diambil dari tengah kain. Sesuaikan tinta dan profil ICC bersama percetakan.</p>','Kembali')
 };
 function remember(){
  if(!scene)return;
  if(JSON.stringify(D.fabric)!==JSON.stringify(f)){checkpoint();D.fabric=clone(f);toolUI();autosave()}
 }
 id('Photo').onclick=()=>{if(scene){remember();fabricBox.close();productStudio(true)}};
 id('Mock').onclick=()=>{if(scene){remember();fabricBox.close();openDress(true)}};
 id('Save').onclick=()=>{if(!scene)return;remember();saveProject();id('Message').textContent='Proyek diunduh. Buka kembali dengan Berkas → Buka proyek.'};
 async function run(kind){
  if(!scene||busy)return;
  busy=true;controller=new AbortController();
  id('Bar').removeAttribute('value');id('Progress').textContent='Menyiapkan berkas…';id('Busy').hidden=false;
  id('Cancel').hidden=!['png','tiff'].includes(kind);
  for(const el of fabricBox.children)if(el!==id('Busy'))el.inert=true;
  await new Promise(r=>setTimeout(r,55));
  try{
   await pressExport(scene,kind,n=>{id('Bar').value=n;id('Progress').textContent='Mengolah gambar · '+n+'%'},controller.signal);
   id('Message').textContent=kind==='zip'?'Paket berisi PDF, SVG, sampel, acuan warna, dan spesifikasi.':'Berkas siap diunduh.'
  }catch(e){id('Message').textContent=e.message}
  finally{for(const el of fabricBox.children)el.inert=false;busy=false;id('Busy').hidden=true}
 }
 id('Cancel').onclick=()=>controller?.abort();
 id('Export').onclick=()=>run(id('Format').value);
 fabricBox.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>run(b.dataset.job));
 id('Close').onclick=()=>fabricBox.close();
 fabricBox.oncancel=e=>{if(busy)e.preventDefault()};
 const observer=new ResizeObserver(position);
 fabricBox.onclose=()=>{
  clearTimeout(timer);observer.disconnect();
  if(scene&&(recipe||JSON.stringify(f)!==initial))remember();
  fabricBox.replaceChildren()
 };
 fabricBox.showModal();sync();update();observer.observe(id('Stage'))
}
