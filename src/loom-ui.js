const loom=$('loom'),loomPicker=$('loomPicker'),drafts=new WeakMap();
function loomChip(m){
 return '<span class="loomChip">'+thumbOf(m)+'</span>'
}
function pickWeaveSource(slot,chooseSource){
 const panel=loomPicker;
 panel.innerHTML='<div class="dialogHead"><h2>Pilih '+patternRoles[slot].toLowerCase()+'</h2><span class="spacer"></span><button id="pickClose" aria-label="Tutup">'+icon('X')+'</button></div>'+
 '<div class="filters"><select id="pickFrom" aria-label="Sumber"><option value="all">Semua motif</option><option value="fav">Favorit</option><option value="mine">Milik saya</option><option value="sheet">Lembar aktif</option></select>'+
 '<label class="search">'+icon('Search')+'<input id="pickSearch" placeholder="Nama atau kode" type="search"></label><select id="pickCat" aria-label="Kategori"></select></div>'+
 '<div class="scroll" id="pickGrid"></div><div class="loomNav"><button id="pickPrev" title="Sebelumnya">'+icon('ChevronLeft')+'</button><span id="pickCount"></span><button id="pickNext" title="Berikutnya">'+icon('ChevronRight')+'</button></div>';
 let page=0,found=[],limit=24;
 const sheet=D.objects.filter(o=>!o.hidden).slice().reverse();
 if(selected().length>1)sheet.unshift({name:'Gabungan pilihan',paths:pathsOf()});
 const candidates=()=>({fav:[...builtin,...library].filter(m=>favorites.has(m.code)),mine:library,sheet,all:[...builtin,...library]})[$('pickFrom').value];
 function categories(){
  $('pickCat').innerHTML='<option value="">Semua kategori</option>'+[...new Set(candidates().map(m=>m.cat||m.tag).filter(Boolean))].map(c=>'<option>'+escapeText(c)+'</option>').join('');
  $('pickCat').disabled=$('pickFrom').value==='sheet'
 }
 function show(reset=true){
  if(reset)page=0;
  const query=$('pickSearch').value.trim().toLowerCase().split(/\s+/),cat=$('pickCat').value;
  found=candidates().filter(m=>(!cat||cat===(m.cat||m.tag))&&query.every(s=>[m.name,m.code,m.tag,m.cat,catalogGroups[m.group]?.keys].join(' ').toLowerCase().includes(s)));
  $('pickGrid').innerHTML=found.slice(page*limit,page*limit+limit).map((m,i)=>'<button data-pick="'+(i+page*limit)+'" title="'+escapeText(m.name)+'">'+thumbOf(m)+'<span class="clip">'+escapeText(m.name)+'</span><small>'+escapeText(m.cat?m.code:m.tag||'Lembar aktif')+'</small></button>').join('')||'<div class="empty">Belum ada motif yang sesuai. Coba kategori atau sumber lain.</div>';
  $('pickGrid').scrollTop=0;
  $('pickPrev').disabled=!page;$('pickNext').disabled=limit*(page+1)>=found.length;
  $('pickCount').textContent=(found.length?page*limit+1:0)+'–'+Math.min(found.length,(page+1)*limit)+' dari '+found.length;
 }
 $('pickPrev').onclick=()=>{page--;show(false)};$('pickNext').onclick=()=>{page++;show(false)};
 $('pickClose').onclick=()=>panel.close();
 $('pickFrom').onchange=()=>{categories();show()};
 $('pickSearch').oninput=()=>show();$('pickCat').onchange=()=>show();
 $('pickGrid').onclick=e=>{
  const b=e.target.closest('button[data-pick]');if(b){chooseSource(found[+b.dataset.pick]);panel.close()}
 };
 panel.onclose=()=>panel.replaceChildren();
 categories();if(slot===3)$('pickCat').value=catalogGroups[8].label;
 show();panel.showModal()
}
function layoutIcon(code){
 const coords={
  ceplok:[[6,6],[18,6],[6,18],[18,18]],bata:[[5,5],[17,5],[11,12],[5,19],[17,19]],
  turun:[[5,5],[5,17],[12,11],[19,5],[19,17]],cermin:[[6,6],[18,6],[6,18],[18,18]],
  lereng:[[5,5],[12,12],[19,19],[5,19],[19,5]],orbit:[[12,12],[12,3],[21,12],[12,21],[3,12]]
 }[code];
 return '<svg viewBox="0 0 24 24" fill="currentColor">'+coords.map(([x,y],i)=>code==='cermin'?'<path d="M0 0H-8V-8Z" transform="translate('+x+' '+y+') rotate('+[180,270,90,0][i]+') translate(4 4)"/>':'<path d="M0 -4L3.5 0L0 4L-3.5 0Z" transform="translate('+x+' '+y+') scale('+(code==='orbit'&&i!==0?.64:1)+')"/>').join('')+'</svg>'
}
function openLoom(saved=null){
 if(pen)finishPen(false);
 const current=selected(),draft=drafts.get(D);
 let q=clone(saved||draft||D.weave||weaveDefault());
 if(!saved&&!draft&&!D.weave&&current.length){
  q.roles[0].source=weaveSource({name:current.length===1?current[0].name:'Gabungan pilihan',paths:pathsOf()});
  q.roles[0].rotation=0;q.name='Pola '+q.roles[0].source.name.slice(0,54)
 }
 let active=0,view=3,lines=false,plan=null,moving=null,delayed=null,lastNotice=0;
 const control=(id,label,min,max,unit)=>'<label class="loomRange">'+label+'<output id="lr'+id+'"></output><input data-prop="'+id+'" id="lp'+id+'" type="range" min="'+min+'" max="'+max+'" data-suffix="'+unit+'"></label>';
 const dim=(id,label)=>'<label>'+label+'<span><input type="number" id="'+id+'" value="20" min="1" max="500" step=".01" required>cm</span></label>';
 const selector=(obj)=>Object.keys(obj).map(k=>'<option>'+escapeText(k)+'</option>').join('');
 loom.innerHTML='<div class="loomHead"><div class="loomTitle">'+icon('PanelsTopLeft')+'<h2>Susun Pola</h2></div><input id="lpName" aria-label="Nama pola" maxlength="64"><span class="spacer"></span>'+
 '<select id="lpSample" aria-label="Contoh pola"><option value="">Contoh pola</option>'+weaveExamples.map(([name],j)=>'<option value="'+j+'">'+name+'</option>').join('')+'</select>'+
 '<button id="lpIdea" class="tint">'+icon('Shuffle')+'Variasi</button><button id="lpExit" title="Tutup" aria-label="Tutup">'+icon('X')+'</button></div>'+
 '<div class="loomGrid"><section id="lpLeft" class="scroll"><div class="lpSection"><h3>Unsur pola</h3><div id="lpSlots"></div><button id="lpChange" class="tint full">'+icon('ArrowLeftRight')+'Ganti motif</button></div>'+
 '<div class="lpSection"><div class="lpCaption"><h3 id="lpRole"></h3><button id="lpReset" title="Atur ulang posisi, ukuran, dan sudut">'+icon('RotateCcw')+'</button></div>'+
 control('size','Ukuran',2,105,'%')+control('rotation','Sudut',-180,180,'°')+control('x','Geser X',-50,50,'%')+control('y','Geser Y',-50,50,'%')+
 '<label class="lpCheck"><input id="lpFlip" type="checkbox">Cermin horizontal</label></div></section>'+
 '<section class="lpCenter"><div class="lpTools"><div id="lpViews">'+[1,3,5].map(n=>'<button data-view="'+n+'">'+n+' × '+n+'</button>').join('')+'</div>'+
 '<span class="spacer"></span><button id="lpBorder">'+icon('Grid2X2')+'Garis ubin</button></div>'+
 '<div class="lpStage"><div id="lpArt"></div><div id="lpWarning" hidden></div></div>'+
 '<div id="lpSummary"></div><div id="lpTip">Seret pratinjau untuk menggeser unsur aktif. Persentase mengikuti ukuran sel.</div></section>'+
 '<section id="lpRight" class="scroll"><div class="lpSection"><h3>Susunan berulang</h3><div class="lpLayouts">'+Object.entries(layouts).map(([k,v])=>'<button data-layout="'+k+'">'+layoutIcon(k)+v+'</button>').join('')+'</div>'+
 '<div class="lpDims">'+dim('lpW','Lebar ubin')+dim('lpH','Tinggi ubin')+'</div>'+
 '<label class="lpDensity">Kerapatan isen<select id="lpDensity"><option value="1">Renggang</option><option value="2">Sedang</option><option value="3">Rapat</option><option value="4">Penuh</option></select></label></div>'+
 '<div class="lpSection"><h3>Palet warna</h3><select id="lpPalette" aria-label="Palet warna">'+selector(palettes)+'<option value="" disabled>Racikan sendiri</option></select>'+
 '<div id="lpSwatches">'+weaveSwatches.map((s,i)=>'<div class="lpSwatch"><input data-colorid="'+i+'" aria-label="Warna '+s+'" type="color"><span>'+s+'</span><input data-hex="'+i+'" aria-label="HEX '+s+'" type="text" maxlength="7"></div>').join('')+'</div>'+
 '<label class="lpCheck"><input type="checkbox" id="lpOriginal">Pakai warna asli motif</label><button id="lpColors" class="full">'+icon('Palette')+'Unduh acuan warna</button></div></section></div>'+
 '<div class="lpFoot"><button id="lpSvg">'+icon('Download')+'SVG satu ubin</button><span role="status" id="lpStatus"></span><span class="spacer"></span><button id="lpSave" class="tint">'+icon('BookmarkPlus')+'Simpan kombinasi</button><button id="lpFabric" class="tint">'+icon('Ruler')+'Ke kain</button><button id="lpApply" class="primary">'+icon('Check')+'Terapkan ke lembar</button></div>';
 const actions=['lpSvg','lpSave','lpApply','lpColors','lpFabric'].map($);
 function message(text){
  clearTimeout(lastNotice);$('lpStatus').textContent=text;
  lastNotice=setTimeout(()=>{if($('lpStatus'))$('lpStatus').textContent=''},5000)
 }
 function valid(){
  return $('lpH').checkValidity()&&$('lpW').checkValidity()&&$('lpName').value.trim()&&![...loom.querySelectorAll('[data-hex]')].some(e=>!e.disabled&&!/^#?[a-f0-9]{6}$/i.test(e.value))
 }
 function update(){
  clearTimeout(delayed);delayed=null;plan=null;
  try{
   if(!valid())throw Error('Periksa nama, warna HEX, dan ukuran ubin (1 sampai 500 cm).');
   plan=arrangement(q);
   const output=weaveArt(q,plan,view,lines);
   const el=$('lpArt');
   el.innerHTML=output;el.style.aspectRatio=q.w+'/'+q.h;
   const stage=el.parentElement;
   el.style.width=Math.max(1,Math.min(stage.clientWidth-32,(stage.clientHeight-32)*q.w/q.h))+'px';
   $('lpSummary').textContent='Ubin '+round(q.w/10)+' × '+round(q.h/10)+' cm   ·   '+plan.stamps.length+' objek   ·   Tampilan '+round(q.w*view/10)+' × '+round(q.h*view/10)+' cm';
   $('lpWarning').hidden=true;
  }catch(e){plan=null;$('lpWarning').textContent=e.message;$('lpWarning').hidden=false;$('lpSummary').textContent='Sesuaikan pengaturan untuk melanjutkan.'}
  actions.forEach(b=>b.disabled=!plan);
  if(plan)drafts.set(D,q)
 }
 function queue(){
  clearTimeout(delayed);actions.forEach(b=>b.disabled=true);delayed=setTimeout(update,38)
 }
 function setControls(){
  const r=q.roles[active];
  $('lpSlots').innerHTML=q.roles.map((s,i)=>{
   const m=getSource(s);
   return '<div class="lpSlot '+(active===i?'isActive ':'')+(s.on?'':'isOff')+'"><button data-slot="'+i+'" title="'+escapeText(m.name)+'">'+loomChip(m)+'<span class="lpMeta"><small>'+patternRoles[i]+'</small><span class="clip">'+escapeText(m.name)+'</span></span></button>'+
   (i?'<button data-switch="'+i+'" aria-pressed="'+s.on+'" title="'+(s.on?'Sembunyikan':'Tampilkan')+' '+patternRoles[i]+'">'+icon(s.on?'Eye':'EyeOff')+'</button>':'')+'</div>'
  }).join('');
  $('lpRole').textContent=patternRoles[active];$('lpFlip').checked=r.flip;
  loom.querySelectorAll('[data-prop]').forEach(el=>{
   const k=el.dataset.prop;el.value=r[k];$('lr'+k).value=r[k]+el.dataset.suffix
  });
  $('lpDensity').disabled=!q.roles[3].on;
 }
 function layoutUI(){
  loom.querySelectorAll('[data-layout]').forEach(b=>b.classList.toggle('on',q.layout===b.dataset.layout));
  loom.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',view===+b.dataset.view));
  $('lpBorder').classList.toggle('on',lines)
 }
 function colors(){
  $('lpPalette').value=Object.keys(palettes).find(k=>palettes[k].join()===q.colors.join())||'';
  $('lpOriginal').checked=q.original;
  q.colors.forEach((c,i)=>{
   for(let sel of ['data-colorid','data-hex']){
    const e=loom.querySelector('['+sel+'="'+i+'"]');e.value=c;e.disabled=q.original&&i>0;e.classList.remove('badHex')
   }
  })
 }
 function reset(){
  $('lpName').value=q.name;$('lpW').value=round(q.w/10);$('lpH').value=round(q.h/10);$('lpDensity').value=q.density;
  setControls();layoutUI();colors();update()
 }
 function close(){loom.close()}
 $('lpExit').onclick=close;
 $('lpSample').onchange=e=>{
  if(e.target.value==='')return;
  q=weaveDefault(+e.target.value);e.target.value='';active=0;reset();message('Contoh dimuat di pratinjau.')
 };
 $('lpIdea').onclick=()=>{
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const groups=[[0,1,2,3,4,5,6],[1,3,7],[0,7],[8]];
  q.roles.forEach((r,i)=>{if(i&&r.on)r.source=pick(builtin.filter(m=>groups[i].includes(m.group)&&m.code!==r.source)).code});
  q.colors=[...pick(Object.values(palettes).filter(p=>p.join()!==q.colors.join()))];q.original=false;
  q.layout=pick(Object.keys(layouts).filter(k=>k!==q.layout));q.name=('Variasi '+getSource(q.roles[0]).name).slice(0,64);reset();message('Motif utama dipertahankan.')
 };
 $('lpSlots').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.switch!==undefined){const r=q.roles[+b.dataset.switch];r.on=!r.on;update()}
  else active=+b.dataset.slot;
  setControls()
 };
 $('lpChange').onclick=()=>pickWeaveSource(active,m=>{
  const r=q.roles[active];r.source=weaveSource(m);r.on=true;setControls();update()
 });
 $('lpName').oninput=e=>{q.name=e.target.value.trim();queue()};
 $('lpReset').onclick=()=>{const r=q.roles[active];Object.assign(r,{x:0,y:0,flip:false,rotation:0,size:[46,25,24,9][active]});setControls();update()};
 $('lpFlip').onchange=e=>{q.roles[active].flip=e.target.checked;update()};
 $('lpOriginal').onchange=e=>{q.original=e.target.checked;colors();update()};
 $('lpPalette').onchange=e=>{q.colors=[...palettes[e.target.value]];q.original=false;colors();update()};
 $('lpDensity').onchange=e=>{q.density=+e.target.value;update()};
 $('lpBorder').onclick=()=>{lines=!lines;layoutUI();update()};
 loom.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{q.layout=b.dataset.layout;layoutUI();update()});
 loom.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=+b.dataset.view;layoutUI();update()});
 for(const k of ['W','H'])$('lp'+k).oninput=e=>{if(e.target.checkValidity())q[k.toLowerCase()]=round(+e.target.value*10);queue()};
 loom.querySelectorAll('[data-prop]').forEach(el=>el.oninput=()=>{
  const k=el.dataset.prop;q.roles[active][k]=+el.value;$('lr'+k).value=el.value+el.dataset.suffix;queue()
 });
 $('lpSwatches').oninput=e=>{
  const t=e.target,i=Number(t.dataset.colorid??t.dataset.hex),val='#'+t.value.replace(/^#/,'').toUpperCase();
  if(/^#[0-9A-F]{6}$/.test(val)){
   q.colors[i]=val;t.classList.remove('badHex');$('lpPalette').value='';
   loom.querySelector('['+(t.type==='color'?'data-hex':'data-colorid')+'="'+i+'"]').value=val
  }else t.classList.add('badHex');
  queue()
 };
 const art=$('lpArt');
 art.onpointerdown=e=>{
  if(e.button!==0)return;
  const b=art.getBoundingClientRect(),r=q.roles[active],count=['ceplok','orbit'].includes(q.layout)?1:2;
  moving={x:e.clientX,y:e.clientY,dx:r.x,dy:r.y,w:b.width/(view*count),h:b.height/(view*count)};
  art.setPointerCapture(e.pointerId)
 };
 art.onpointermove=e=>{
  if(!moving)return;
  const r=q.roles[active];
  r.x=clamp(Math.round(moving.dx+100*(e.clientX-moving.x)/moving.w),-50,50);
  r.y=clamp(Math.round(moving.dy+100*(e.clientY-moving.y)/moving.h),-50,50);
  for(const k of ['x','y']){$('lp'+k).value=r[k];$('lr'+k).value=r[k]+'%'}
  if(!delayed)delayed=setTimeout(()=>{delayed=null;update()},25)
 };
 art.onpointercancel=art.onpointerup=()=>{moving=null;update()};
 function make(){
  if(!plan||!valid())throw Error('Pengaturan belum lengkap.');
  const doc=weaveDocument(q,plan);
  if(JSON.stringify(doc).length>14000000)throw Error('Susunan terlalu besar. Sederhanakan isen atau pilih Ceplok.');
  return doc
 }
 function perform(action){
  try{action(make())}catch(e){message(e.message)}
 }
 $('lpSvg').onclick=()=>perform(doc=>download(q.name.replace(/[^a-z0-9_-]+/gi,'_')+'_Ubin.svg',tileSVG(doc),'image/svg+xml'));
 $('lpColors').onclick=()=>perform(doc=>colorCard({...doc,paths:wrappedColors(doc)}));
 $('lpSave').onclick=()=>perform(doc=>{
  saveCustom(q.name,'Kombinasi',doc.objects.flatMap(o=>o.paths),q);
  message('Tersimpan di Milik saya · '+library[0].name)
 });
 $('lpFabric').onclick=()=>{if(plan&&valid()){close();fabricStudio(q)}};
 $('lpApply').onclick=()=>perform(doc=>{
  function apply(){
   cancelWork();checkpoint();D=doc;sel=[];zoom=1;pan=[0,0];repeat=guides=grid=false;activeTool='select';sym='none';
   close();refresh(true);autosave();notify('Pola diterapkan. Tekan R untuk memeriksa sambungan.')
  }
  if(D.objects.length)ask('Terapkan pola baru?','<p>Isi lembar aktif akan diganti. Tekan Ctrl+Z untuk mengembalikan lembar sebelumnya. Katalog tetap tersimpan.</p><p>Jika ada perubahan manual setelah menyusun pola, simpan proyek lama sebelum menggantinya.</p>','Terapkan',apply);
  else apply()
 });
 const observer=new ResizeObserver(()=>{if(loom.open)update()});
 loom.onclose=()=>{observer.disconnect();clearTimeout(lastNotice);clearTimeout(delayed);loom.replaceChildren()};
 loom.showModal();reset();observer.observe(art.parentElement)
}
