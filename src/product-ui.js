const productBox=$('productBox');
const productRows=[
 ['scale','Skala motif',10,400,'%'],['angle','Putar',-180,180,'°'],['x','Geser X',-150,150,'%'],['y','Geser Y',-150,150,'%'],
 ['light','Cahaya',0,150,'%'],['shadow','Bayangan',0,150,'%'],['fold','Lipatan',0,150,'%']
];
const dressToProduct={short:'A0',long:'A1',slim:'A1',loose:'F0',koko:'A3',kurta:'E3',gamis:'B0',blouse:'B1',tunic:'B2',dress:'B3',kebaya:'C3',pants:'C0',skirt:'C1',sarong:'C2',hijab:'D0',pashmina:'D1',syari:'D2',jacket:'E0',blazer:'E1',cardigan:'E2',tote:'D3',scarf:'F1',tie:'F2',shawl:'F3'};
async function productFile(f,custom){
 if(!f||!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>24000000)throw Error('Pilih foto JPG, PNG atau WebP hingga 24 MB.');
 const url=URL.createObjectURL(f);
 try{
  const im=await productImage(url),side=custom?1344:1680;
  const d=Math.min(1,side/Math.max(im.width,im.height));
  const c=dressCanvas(Math.max(1,Math.round(im.width*d)),Math.max(1,Math.round(im.height*d))),g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(im,0,0,c.width,c.height);
  const bytes=g.getImageData(0,0,c.width,c.height).data;
  let a=0;
  for(let j=3;j<bytes.length;j+=4)if(bytes[j]<225)a++;
  let src=c.toDataURL('image/webp',.95);
  if(src.length>5000000)src=c.toDataURL('image/webp',.82);
  if(src.length>5000000)throw Error('Pilih gambar lebih kecil.');
  return custom?{src,cm:80,mode:a>bytes.length*.002?'alpha':'white',range:155,lines:[]}:src
 }finally{URL.revokeObjectURL(url)}
}
async function productFileOut(s,tex,r,kind,size){
 const config={...s};
 if(config.bg==='transparent'&&kind==='jpg')config.bg='white';
 const c=renderProduct(dressCanvas(1,1),r,tex,config,size);
 const blob=await dressBlob(c,kind==='jpg'?'image/jpeg':'image/png');
 c.width=c.height=1;return blob
}
function productStudio(fromCloth=false,from3D=null){
 if(pen)finishPen(false);
 const s=clone(D.product||defaultProduct()),esc=escapeText;
 if(fromCloth||(!D.product&&D.fabric)){s.source='fabric';s.recipe=null;s.mode='repeat'}
 if(from3D){
  Object.assign(s,{id:dressToProduct[from3D.model]||'A0',source:from3D.source,recipe:clone(from3D.recipe),mode:'repeat',scale:from3D.parts.all.scale,angle:from3D.parts.all.angle,ink:from3D.trim});
 }
 const saved=clone(s.recipe),id=k=>$('pp'+k),q=sel=>productBox.querySelectorAll(sel);
 const opt=arr=>arr.map(([v,label])=>'<option value="'+esc(v)+'">'+esc(label)+'</option>').join('');
 const slider=([k,label,a,b,unit])=>'<label class="ppSlider"><span>'+label+'</span><input id="pp'+k+'" type="range" min="'+a+'" max="'+b+'" aria-label="'+label+'"><input aria-label="'+label+' angka" type="number" min="'+a+'" max="'+b+'" id="pp'+k+'N"><small>'+unit+'</small></label>';
 const button=(k,i,name,cls='')=>'<button class="'+cls+'" id="pp'+k+'">'+icon(i)+name+'</button>';
 const file=(k,name)=>'<button class="ppImport" id="pp'+k+'">'+icon('ImagePlus')+name+'</button><input hidden id="pp'+k+'File" type="file" accept="image/jpeg,image/webp,image/png">';
 const item=p=>'<div class="ppItem" data-ppcard="'+p.id+'"><button data-plate="'+p.id+'"><canvas width="118" height="118"></canvas><span>'+p.name+'</span></button><input aria-label="Pilih '+esc(p.name)+' untuk ZIP" type="checkbox" data-packed="'+p.id+'"></div>';
 const all=productList.map(item).join('')+item({id:'own',name:'Foto saya'});
 productBox.innerHTML='<div class="cfHead"><div class="cfBrand">'+icon('Image')+'<h2>Foto Produk</h2></div><span class="clip" id="ppName"></span><span class="spacer"></span>'+button('Three','Box','Lihat 3D')+button('Save','Save','Simpan proyek','tint')+'<button id="ppClose" aria-label="Tutup">'+icon('X')+'</button></div>'+
 '<div class="ppMain"><div id="ppSide"><div class="ppSidebarHead"><select id="ppGroup" aria-label="Kategori produk">'+opt([['all','Semua produk · 24'],...productSets.map((n,i)=>[''+i,n])])+'</select>'+file('Photo','Unggah foto produk')+'</div>'+
 '<div id="ppList" class="scroll">'+all+'</div><div class="ppQueue"><button id="ppAll">Pilih semua</button><button id="ppNone">Kosongkan</button></div></div>'+
 '<div class="ppStage"><div id="ppBoard"><canvas id="ppView" width="1" height="1" aria-label="Geser motif dengan menyeret pada foto"></canvas></div>'+
 '<div class="ppActions">'+button('Before','Eye','Foto awal')+button('Reset','RotateCcw','Atur ulang')+'<span class="spacer"></span><select id="ppBg" aria-label="Latar">'+opt([['paper','Studio'],['warm','Hangat'],['white','Putih'],['dark','Gelap'],['transparent','Transparan']])+'</select></div></div>'+
 '<div class="scroll" id="ppSetup"><section id="ppMask" hidden><h3>Area kain</h3><select id="ppKey" aria-label="Pemisahan produk">'+opt([['alpha','Ikuti transparansi PNG'],['white','Kain terang'],['dark','Kain gelap'],['manual','Tandai manual']])+'</select>'+
 '<label class="ppMini">Ambang<input type="range" id="ppRange" min="0" max="250"></label><label class="ppMini">Tinggi foto (cm)<input type="number" min="5" max="300" id="ppCM"></label>'+
 '<div class="ppTools"><button data-brush="move" title="Geser motif">'+icon('Hand')+'</button><button data-brush="add">Tambah</button><button data-brush="del">Hapus</button>'+button('Undo','Undo2','')+'</div>'+
 '<label class="ppMini">Kuas<input id="ppBrush" type="range" min="2" max="180" value="36"></label><label class="ppCheck"><input id="ppOverlay" type="checkbox"> Lihat area yang diberi motif</label><p>Gunakan foto kain putih atau PNG transparan. Kuas menandai bidang motif. Pilih tangan untuk menggeser.</p></section>'+
 '<section><h3>Sumber desain</h3><select id="ppSource" aria-label="Sumber desain"></select>'+file('Print','Unggah desain')+
 '<div id="ppTex"><canvas width="96" height="96" id="ppTile"></canvas><div><b id="ppTitle"></b><small id="ppDim"></small></div></div></section>'+
 '<section><h3>Penempatan motif</h3><select id="ppMode" aria-label="Penempatan">'+opt([['repeat','Batik berulang'],['single','Satu gambar'],['solid','Warna polos']])+'</select>'+
 '<div id="ppPosition">'+productRows.slice(0,4).map(slider).join('')+'</div>'+
 '<div class="ppMini" id="ppTrim"><select id="ppAccent" aria-label="Bagian polos">'+opt([['detail','Aksen polos'],['none','Motif penuh'],['arms','Lengan polos'],['both','Aksen & lengan polos']])+'</select><input type="color" id="ppInk" aria-label="Warna aksen"></div>'+
 '<label class="ppMini" id="ppBaseLabel">Warna kain<input type="color" id="ppBase"></label></section>'+
 '<section><h3>Pencahayaan dan bentuk</h3>'+productRows.slice(4).map(slider).join('')+'</section></div></div>'+
 '<div class="ppFoot"><span id="ppMsg" role="status"></span><span class="spacer"></span><select aria-label="Ukuran foto" id="ppSize">'+opt([[2048,'2048 × 2048 px'],[1080,'1080 × 1080 px'],[1500,'1500 × 1500 px']])+'</select>'+button('JPG','Download','JPG','tint')+button('PNG','Download','PNG','tint')+button('ZIP','Package','ZIP','primary')+'</div>';
 const view=id('View'),board=id('Board'),picked=new Set([s.id]);
 let r,tex,frame=0,timer=0,busy=false,plain=false,dr=null,tool='move',current='',selection='';
 const msg=v=>id('Msg').textContent=v;
 const hint=()=>msg('Seret motif untuk menggeser. Centang produk untuk mengunduh beberapa PNG dalam ZIP.');
 function updateSources(){
  const arr=[['active','Lembar aktif · '+D.name],...(D.fabric?[['fabric','Kain & Cetak · '+dimText(D.fabric.w,D.fabric.h)]]:[]),...(s.print?[['print','Gambar saya']]:[]),...(saved?[['recipe','Pola tersimpan · '+saved.name]]:[]),...weaveExamples.map(([n],i)=>['ex'+i,n]),...library.flatMap((m,i)=>m.weave?[['own'+i,'Milik saya · '+m.name]]:[])];
  id('Source').innerHTML=opt(arr);
  if(selection)id('Source').value=selection
 }
 function sync(){
  id('Mode').value=s.mode;id('Accent').value=s.accent;id('Ink').value=s.ink;id('Base').value=s.base;id('Bg').value=s.bg;
  id('BaseLabel').hidden=s.mode==='repeat'&&s.source!=='print';id('Position').hidden=s.mode==='solid';
  const info=plateInfo(s);
  id('Trim').hidden=!info.trim&&!info.arm;id('Ink').disabled=s.accent==='none';
  for(const o of id('Accent').options)o.disabled=(!info.arm&&['arms','both'].includes(o.value))||(!info.trim&&['detail','both'].includes(o.value));
  for(const [k] of productRows)id(k).value=id(k+'N').value=s[k];
  id('Mask').hidden=s.id!=='own';
  if(s.custom){
   id('CM').value=s.custom.cm;id('Key').value=s.custom.mode;id('Range').value=s.custom.range;
   id('Range').disabled=['manual','alpha'].includes(s.custom.mode);id('Undo').disabled=!s.custom.lines.length
  }
  const alt=[...Object.keys(dressToProduct)].some(v=>dressToProduct[v]===s.id);
  id('Three').disabled=!alt||s.source==='print';
  id('Three').title='Opsi 3D memakai bentuk tersendiri dengan sumber motif yang sama';
  for(const b of q('[data-brush]'))b.classList.toggle('on',b.dataset.brush===tool);
  for(const el of q('[data-ppcard]')){
   const k=el.dataset.ppcard,cat=id('Group').value;
   el.hidden=k==='own'?!s.custom:cat!=='all'&&String(productList.find(p=>p.id===k).group)!==cat;
   el.classList.toggle('active',k===s.id)
  }
  for(const el of q('[data-packed]'))el.checked=picked.has(el.dataset.packed);
  id('ZIP').disabled=!picked.size;
  id('ZIP').innerHTML=icon('Package')+'ZIP ('+picked.size+')';
  board.classList.toggle('ppTransparent',s.bg==='transparent');
  view.style.cursor=s.id==='own'&&tool!=='move'?'crosshair':'grab';
  id('Name').textContent=info.name
 }
 function paint(fast=false){
  if(!tex||!r||!productBox.open)return;
  const n=fast?450:Math.min(1250,Math.max(660,Math.round(board.clientHeight*1.75)));
  renderProduct(view,r,tex,s,n,plain,r.own&&id('Overlay').checked)
 }
 function schedule(fast=false){
  cancelAnimationFrame(frame);clearTimeout(timer);frame=requestAnimationFrame(()=>paint(fast));
  if(fast)timer=setTimeout(()=>{if(!dr)paint()},155)
 }
 async function chooseSource(value){
  const config={...s,source:value,recipe:null};
  if(value==='recipe'||value.startsWith('ex')||value.startsWith('own')){
   config.source='recipe';config.recipe=value==='recipe'?clone(saved):value.startsWith('ex')?weaveDefault(+value.slice(2)):clone(library[+value.slice(3)].weave)
  }
  try{
   const next=await productPattern(config,D);
   if(!productBox.open)return;
   tex=next;s.source=config.source;s.recipe=config.recipe;
   selection=value;id('Source').value=value;
   const g=id('Tile').getContext('2d');g.clearRect(0,0,96,96);g.drawImage(tex.canvas,0,0,96,96);
   id('Title').textContent=tex.name;id('Dim').textContent=value==='print'?'Desain unggahan':(tex.whole?'Kain ':'Ubin ')+dimText(tex.w*10,tex.h*10);
   sync();schedule();hint()
  }catch(e){
   if(!tex&&value!=='ex0'){await chooseSource('ex0');msg(e.message+' Contoh pola ditampilkan.')}
   else{id('Source').value=selection;msg(e.message)}
  }
 }
 async function choosePlate(key){
  const token=Symbol();current=token;
  try{
   const next=await loadProductRaster({...s,id:key});
   if(!productBox.open||token!==current)return;
   if(picked.size===1&&picked.has(s.id)){picked.clear();picked.add(key)}
   s.id=key;r=next;mapProduct(r,s);tool='move';id('Overlay').checked=false;
   sync();schedule();
   if(s.id==='own')msg('Pilih cara menandai kain. Bagian di luar area motif tetap mengikuti foto Anda.');
   else hint()
  }catch(e){msg('Foto produk tidak dapat dibuka. '+e.message)}
 }
 async function thumbs(){
  for(const p of productList){
   const img=await plateImage(p.id);if(!productBox.open)return;
   const c=productBox.querySelector('[data-plate="'+p.id+'"] canvas'),g=c.getContext('2d');
   const box=plateCut(p.id),f=112/Math.max(box[2],box[3]);
   g.drawImage(img,...box,(118-box[2]*f)/2,(118-box[3]*f)/2,box[2]*f,box[3]*f)
  }
  if(s.custom){
   const im=await productImage(s.custom.src);if(!productBox.open)return;
   const g=productBox.querySelector('[data-plate="own"] canvas').getContext('2d'),d=114/Math.max(im.width,im.height);
   g.clearRect(0,0,118,118);g.drawImage(im,(118-im.width*d)/2,(118-im.height*d)/2,im.width*d,im.height*d)
  }
 }
 function remember(){
  if(!r||!tex)return;
  checkProduct(s);
  if(JSON.stringify(s)!==JSON.stringify(D.product)){checkpoint();D.product=clone(s);toolUI();autosave()}
 }
 function brushPoint(e){
  const b=view.getBoundingClientRect(),f=productLayout(r,view.width);
  return [clamp(Math.round(((e.clientX-b.left)*view.width/b.width-f.x)/f.k),0,r.w),clamp(Math.round(((e.clientY-b.top)*view.height/b.height-f.y)/f.k),0,r.h)]
 }
 function remap(){
  if(!r?.own)return;
  mapProduct(r,s);sync();schedule(true)
 }
 view.onpointerdown=e=>{
  if(e.button!==0||!r||!tex||busy)return;
  view.setPointerCapture(e.pointerId);
  if(r.own&&tool!=='move'){
   if(s.custom.lines.length>=600){msg('Batas 600 goresan tercapai. Urungkan satu goresan untuk melanjutkan.');return}
   const line=[tool==='add'?1:0,+id('Brush').value,...brushPoint(e)];
   s.custom.lines.push(line);dr={line};remap()
  }else dr={x:e.clientX,y:e.clientY,px:s.x,py:s.y}
 };
 view.onpointermove=e=>{
  if(!dr)return;
  if(dr.line){
   const p=brushPoint(e);if(dr.line.length>=12000)return;
   if(Math.hypot(dr.line.at(-2)-p[0],dr.line.at(-1)-p[1])>1)dr.line.push(...p);
   cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(dr){mapProduct(r,s);paint(true)}})
  }else{
   const b=view.getBoundingClientRect(),dim=productLayout(r,view.width);
   s.x=clamp(Math.round(dr.px+100*(e.clientX-dr.x)*view.width/b.width/dim.w),-150,150);
   s.y=clamp(Math.round(dr.py+100*(e.clientY-dr.y)*view.height/b.height/dim.h),-150,150);
   for(const k of ['x','y'])id(k).value=id(k+'N').value=s[k];
   schedule(true)
  }
 };
 view.onpointerup=view.onpointercancel=()=>{if(dr?.line)remap();dr=null;schedule()};
 for(const b of q('[data-brush]'))b.onclick=()=>{tool=b.dataset.brush;sync()};
 id('Undo').onclick=()=>{s.custom.lines.pop();remap()};
 id('CM').onchange=e=>{s.custom.cm=clamp(+e.target.value||80,5,300);remap()};
 id('Key').onchange=e=>{s.custom.mode=e.target.value;if(e.target.value==='manual'){tool='add';id('Overlay').checked=true}remap()};
 id('Range').oninput=e=>{s.custom.range=+e.target.value;remap()};
 id('Overlay').onchange=()=>schedule();
 id('Source').onchange=e=>chooseSource(e.target.value);
 id('Group').onchange=()=>{sync();id('List').scrollTop=0};
 for(const b of q('[data-plate]'))b.onclick=()=>choosePlate(b.dataset.plate);
 for(const b of q('[data-packed]'))b.onchange=()=>{if(b.checked)picked.add(b.dataset.packed);else picked.delete(b.dataset.packed);sync()};
 id('All').onclick=()=>{for(let card of q('[data-ppcard]'))if(!card.hidden)picked.add(card.dataset.ppcard);sync()};
 id('None').onclick=()=>{picked.clear();sync()};
 for(const key of ['Mode','Accent','Ink','Base','Bg'])id(key).oninput=e=>{s[key.toLowerCase()]=e.target.value;sync();schedule(true)};
 for(const [k,,a,b] of productRows){
  id(k).oninput=e=>{s[k]=+e.target.value;id(k+'N').value=s[k];schedule(true)};
  id(k+'N').onchange=e=>{s[k]=clamp(+e.target.value,a,b);sync();schedule()}
 }
 id('Before').onclick=()=>{plain=!plain;id('Before').classList.toggle('on',plain);id('Before').innerHTML=icon('Eye')+(plain?'Lihat motif':'Foto awal');schedule()};
 id('Reset').onclick=()=>{
  const d=defaultProduct();for(const k of ['x','y','scale','angle','fold','light','shadow','base','ink','accent','bg'])s[k]=d[k];
  s.mode=s.source==='print'?'single':'repeat';plain=false;id('Before').classList.remove('on');id('Before').innerHTML=icon('Eye')+'Foto awal';sync();schedule()
 };
 function lock(v){
  busy=v;for(const el of productBox.children)el.inert=v;
  if(v)productBox.querySelector('.ppFoot').inert=false;
  for(const el of q('.ppFoot button,.ppFoot select'))el.disabled=v;
  if(!v)sync()
 }
 async function take(f,photo){
  if(busy||!f)return;
  lock(true);
  try{
   const cfg=await productFile(f,photo);
   if(photo){
    s.custom=cfg;id('Group').value='all';await choosePlate('own');await thumbs();
    productBox.querySelector('[data-plate="own"]').scrollIntoView({block:'nearest'});id('Setup').scrollTop=0
   }else{
    s.print=cfg;updateSources();s.mode='single';s.x=s.y=s.angle=0;s.scale=100;await chooseSource('print')
   }
  }catch(e){msg(e.message)}
  finally{lock(false)}
 }
 for(const k of ['Photo','Print']){
  id(k).onclick=()=>id(k+'File').click();
  id(k+'File').onchange=e=>{const f=e.target.files[0];e.target.value='';take(f,k==='Photo')}
 }
 board.ondragover=e=>e.preventDefault();
 board.ondrop=e=>{e.preventDefault();take(e.dataTransfer.files[0],false)};
 async function output(kind){
  if(busy||!tex||!r)return;
  const n=+id('Size').value;
  lock(true);
  try{
   remember();msg('Menyiapkan foto…');await new Promise(ok=>setTimeout(ok,40));
   if(kind==='zip'){
    const entries=[];
    for(const k of picked){
     const cfg={...s,id:k},raw=k===s.id?r:await loadProductRaster(cfg);
     msg('Menyiapkan '+(entries.length+1)+' dari '+picked.size+' · '+raw.info.name);
     const file=await productFileOut(cfg,tex,raw,'png',n);
     entries.push([raw.info.name.replace(/\s+/g,'_')+'.png',new Uint8Array(await file.arrayBuffer())]);
     await new Promise(ok=>setTimeout(ok,15))
    }
    download('Altaira_Foto_Produk.zip',await makeZip(entries),'application/zip')
   }else{
    const file=await productFileOut(s,tex,r,kind,n);
    download('Altaira_'+r.info.name.replace(/\s+/g,'_')+'.'+kind,file,file.type)
   }
   msg(kind.toUpperCase()+' siap diunduh.'+(kind==='jpg'&&s.bg==='transparent'?' JPG memakai latar putih.':''))
  }catch(e){msg(e.message)}
  finally{lock(false)}
 }
 for(const k of ['ZIP','JPG','PNG'])id(k).onclick=()=>output(k.toLowerCase());
 id('Save').onclick=()=>{remember();saveProject();msg('File proyek menyertakan foto, desain, dan pengaturan masker.')};
 id('Three').onclick=()=>{
  const key=Object.keys(dressToProduct).find(k=>dressToProduct[k]===s.id);if(!key||s.source==='print')return;
  remember();const look=clone(D.look||dressDefault());
  Object.assign(look,{model:key,source:s.source,recipe:clone(s.recipe),trim:s.ink});
  checkpoint();D.look=look;autosave();productBox.close();openDress()
 };
 id('Close').onclick=()=>productBox.close();productBox.oncancel=e=>{if(busy)e.preventDefault()};
 const ob=new ResizeObserver(()=>{if(productBox.open)schedule()});
 productBox.onclose=()=>{
  ob.disconnect();cancelAnimationFrame(frame);clearTimeout(timer);remember();productBox.replaceChildren();
  productBox.onclose=productBox.oncancel=null;r=null;tex=null
 };
 productBox.showModal();updateSources();sync();lock(true);msg('Memuat template lokal…');
 thumbs().catch(e=>msg(e.message));
 (async()=>{try{await choosePlate(s.id);await chooseSource(s.source);ob.observe(board);
  productBox.querySelector('[data-plate="'+s.id+'"]').scrollIntoView({block:'nearest'})
 }finally{lock(false)}})()
}
