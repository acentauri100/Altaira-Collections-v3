const collection=$('collection'),shortCache=new WeakMap(),perPage=20;
let pageIndex=0,pickIndex=-1,onlyFav=false,sortAZ=false;
function nextName(n) {
 const base=(n.trim()||'Motif baru').slice(0,65);let name=base,k=2;
 while(library.some(m=>m.name.toLowerCase()===name.toLowerCase()))name=base+' '+k++;
 return name;
}
function readCatalog(entries){
 if(!Array.isArray(entries))throw Error('Katalog tidak valid.');
 return entries.map(m=>{
  if(typeof m.name!=='string')throw Error('Nama motif tidak valid.');
  validatePaths(m.paths);
  return {name:m.name.slice(0,100),paths:m.paths,...(m.weave?{weave:validateWeave(m.weave)}:{}),tag:String(m.tag||'Pribadi').slice(0,48),code:/^U[a-z0-9-]{3,60}$/i.test(m.code)?m.code:'U'+uid()};
 })
}
function validStars(list){return Array.isArray(list)?list.filter(x=>typeof x==='string'&&/^(M\d{2,3}|U[a-z0-9-]{3,60})$/i.test(x)):[]}
function mergeCatalog(items,stars){
 let count=0;
 for(let m of items){
  const prev=library.find(o=>(o.name===m.name||o.code===m.code)&&JSON.stringify(o.paths)===JSON.stringify(m.paths)&&JSON.stringify(o.weave)===JSON.stringify(m.weave));
  if(prev){if(stars.includes(m.code))favorites.add(prev.code);continue}
  const old=m.code;
  if(library.some(o=>o.code===m.code))m.code='U'+uid();
  if(stars.includes(old))favorites.add(m.code);
  m.name=nextName(m.name);library.push(m);count++
 }
 for(let code of stars)if(code.startsWith('M'))favorites.add(code);
 return count
}
function catField(def='Pribadi'){
 return field('Kategori','<select name="tag">'+['Pribadi','Dari gambar','Kombinasi',...catalogGroups.map(g=>g.label)].map(v=>'<option '+(def===v?'selected':'')+'>'+escapeText(v)+'</option>').join('')+'</select>');
}
function saveCustom(name,tag,ps,weave=null){
 name=nextName(name);const b=bounds(ps);
 library.unshift({name,tag,...(weave?{weave:{...clone(weave),name}}:{}),code:'U'+uid(),paths:transform(clone(ps),p=>sub(p,b.center))});
 showSource('mine');autosave();notify(name+' disimpan di Milik saya.');
}
function mergeFile(){
 const input=$('picker');input.value='';input.accept='.json';input.onchange=async()=>{
  const f=input.files[0];if(!f)return;
  try{
   if(f.size>24000000)throw Error('Katalog lebih dari 24 MB.');
   const data=JSON.parse(await f.text());
   if(!['altaira-1','altaira-catalog-1'].includes(data.format))throw Error('Gunakan berkas katalog atau proyek Altaira.');
   const n=mergeCatalog(readCatalog(data.catalog),validStars(data.favorites));
   showSource('mine');autosave();notify(n+' motif baru digabungkan. Lembar aktif tidak diubah.')
  }catch(e){notify(e instanceof SyntaxError?'Berkas JSON tidak terbaca.':e.message)}
 };input.click();
}
function sourceList(){return tab==='mine'?library:builtin}
function groupOptions(){
 let all=sourceList(),cats=[...new Set(all.map(m=>m.cat||m.tag||'Pribadi'))];
 if(tab==='original')cats=catalogGroups.map(g=>g.label);
 else cats.sort((a,b)=>a.localeCompare(b,'id'));
 return '<option value="">Semua kategori</option>'+cats.map(t=>'<option value="'+escapeText(t)+'">'+escapeText(t)+' ('+all.filter(m=>(m.cat||m.tag)===t).length+')</option>').join('');
}
function showSource(t){
 tab=t;onlyFav=false;$('query').value='';$('filter').innerHTML=groupOptions();
 if(collection.open){$('bigQuery').value='';$('bigFilter').innerHTML=groupOptions()}
 resetCards();
}
function findItems(){
 let q=$('query').value.toLowerCase().trim().replace(/^(?:alt[- ]?)?m0*(\d+)$/,'m$1'),cat=$('filter').value;
 let found=[];sourceList().forEach((m,i)=>{
  let label=m.cat||m.tag||'Pribadi',g=catalogGroups[m.group];
  if(onlyFav&&!favorites.has(m.code)||cat&&label!==cat)return;
  let src=[m.name,label,m.code,m.file||'',g?.keys||''].join(' ').toLowerCase();
  if(/^m\d+$/.test(q)?Number(q.slice(1))!==Number(m.code.slice(1)):!q.split(/\s+/).every(s=>src.includes(s)))return;
  found.push(i);
 });
 if(sortAZ)found.sort((i,j)=>sourceList()[i].name.localeCompare(sourceList()[j].name,'id'));
 return found
}
function resetCards(){pageIndex=0;pickIndex=-1;$('catalogScroll').scrollTop=0;catalogUI()}
function thumbOf(m){
 if(!shortCache.has(m)){
  let svg=thumb(m.paths,m.angle||0);
  if(m.weave)svg=svg.replace('class="sample"','class="sample" style="background:'+m.weave.colors[0]+'"');
  shortCache.set(m,svg)
 }
 return shortCache.get(m)
}
function renderCards(items,big=false){
 return items.map(i=>{
  const m=sourceList()[i],name=escapeText(m.name),saved=favorites.has(m.code);
  return '<div class="card '+(big&&pickIndex===i?'picked':'')+'"><button class="tile" draggable="'+(!big)+'" data-a="'+(big?'inspectItem':'place')+'" data-index="'+i+'" title="'+(big?'Lihat ':'Klik atau seret ')+name+'">'+thumbOf(m)+'<span class="clip">'+name+'</span></button>'+
   btn('heart','Heart',saved?'Lepas favorit':'Tandai favorit','class="heart '+(saved?'saved':'')+'" data-index="'+i+'"')+
   (tab==='mine'&&!big?btn('removeMotif','Trash2','Hapus dari katalog','class="kill" data-index="'+i+'"'):'')+
   (big?'<small>'+(tab==='mine'?escapeText(m.tag):m.code)+'</small>':'')+'</div>'
 }).join('')||'<div class="empty">'+(onlyFav?'Belum ada favorit yang cocok. Klik ikon hati pada motif untuk menandainya.':tab==='mine'&&!library.length?'Pilih objek lalu gunakan Simpan ke katalog, atau buka Gambar ke Motif.':'Tidak ada motif yang cocok. Ubah kata kunci atau kategori.')+'</div>'
}
function pager(n){
 if(!n)return '';
 let first=pageIndex*perPage;
 return btn('prevCat','ChevronLeft','Sebelumnya',first===0?'disabled':'')+'<span>'+(first+1)+'–'+Math.min(n,first+perPage)+' dari '+n+'</span>'+btn('nextCat','ChevronRight','Berikutnya',first+perPage>=n?'disabled':'');
}
function catalogUI(){
 for(let [k,v,n] of [['original','Bawaan',builtin.length],['mine','Milik saya',library.length]]){
  $(k).classList.toggle('on',tab===k);$(k).innerHTML=v+'<span class="badge">'+n+'</span>'
 }
 const found=findItems();pageIndex=clamp(pageIndex,0,Math.max(0,Math.ceil(found.length/perPage)-1));
 const items=found.slice(pageIndex*perPage,(pageIndex+1)*perPage);
 if(!items.includes(pickIndex))pickIndex=items[0]??-1;
 document.querySelectorAll('[data-a="faves"]').forEach(el=>{el.classList.toggle('on',onlyFav);el.setAttribute('aria-pressed',onlyFav)});
 $('cards').innerHTML=renderCards(items);
 $('pages').innerHTML=pager(found.length);
 if(collection.open){
  $('sourceTab').value=tab;
  $('bigCards').innerHTML=renderCards(items,true);
  $('pageWide').innerHTML=pager(found.length);
  $('wideFavorite').classList.toggle('on',onlyFav);
  showItem()
 }
}
function showItem(){
 const m=sourceList()[pickIndex],p=$('itemView');
 if(!m){p.innerHTML='<div class="empty">Pilih motif untuk melihat detail.</div>';return}
 let b=bounds(m.paths),c=[...new Set(m.paths.flatMap(z=>[z.f,z.s]).filter(s=>s!=='none'))];
 p.innerHTML='<div class="artLarge">'+thumbOf(m)+'</div><div class="eyebrow">'+(m.cat?m.code+' &nbsp; / &nbsp; '+escapeText(m.cat):'MILIK SAYA &nbsp; / &nbsp; '+escapeText(m.tag))+'</div><h2>'+escapeText(m.name)+'</h2><p class="minor">'+(b.w/10).toFixed(2)+' × '+(b.h/10).toFixed(2)+' cm · '+m.paths.length+' jalur vektor</p>'+
 '<div class="chips">'+c.slice(0,14).map(t=>'<span style="background:'+t+'" title="'+t+'"></span>').join('')+'</div>'+
 (m.group===5?'<p class="minor">Tafsiran dekoratif rasi, tanpa skala posisi bintang.</p>':'')+
 (m.weave?'<button data-a="restoreWeave" class="tint full">'+icon('Blocks')+'Sunting pola</button>':'')+
 '<button data-a="takeItem" class="primary full">'+icon('Plus')+'Tambah ke lembar</button>'+
 '<button data-a="swapItem" class="tint full" '+(selected().length!==1?'disabled':'')+' title="Pilih satu objek di kanvas untuk mengganti motifnya">'+icon('ArrowLeftRight')+'Ganti objek terpilih</button>'+
 '<button data-a="svgItem" class="full">'+icon('Download')+'Unduh motif SVG</button>'+
 '<button data-a="colorsItem" class="full">'+icon('Palette')+'Acuan warna</button>'+
 (tab==='mine'?'<button data-a="editItem" class="full">'+icon('Pencil')+'Nama dan kategori</button>':'');
}
function browse(){
 collection.innerHTML='<div class="dialogHead"><h2>Jelajahi katalog</h2><span class="spacer"></span>'+btn('closeCatalog','X','Tutup')+'</div>'+
 '<div class="filters"><select id="sourceTab"><option value="original">Bawaan</option><option value="mine">Milik saya</option></select>'+
 '<label class="search">'+icon('Search')+'<input type="search" id="bigQuery" placeholder="Cari nama, kode atau tema"></label><select id="bigFilter">'+groupOptions()+'</select>'+
 '<button data-a="faves" id="wideFavorite">'+icon('Heart')+'Favorit</button><select id="sort"><option value="0">Urutan awal</option><option value="1">Nama A–Z</option></select></div>'+
 '<div class="catalogBody"><div class="bigList"><div id="bigCards" class="scroll"></div><div id="pageWide"></div></div><div id="itemView" class="scroll"></div></div>';
 $('bigQuery').value=$('query').value;$('bigFilter').value=$('filter').value;$('sort').value=sortAZ?'1':'0';
 $('sourceTab').onchange=e=>showSource(e.target.value);
 $('bigQuery').oninput=e=>{$('query').value=e.target.value;resetCards()};
 $('bigFilter').onchange=e=>{$('filter').value=e.target.value;resetCards()};
 $('sort').onchange=e=>{sortAZ=e.target.value==='1';resetCards()};
 collection.showModal();catalogUI()
}
function catalogAction(k,el){
 const data=sourceList(),m=data[pickIndex];
 switch(k){
  case 'browse':browse();break;
  case 'closeCatalog':collection.close();break;
  case 'saveCollection':download('Katalog_Altaira.json',JSON.stringify({format:'altaira-catalog-1',catalog:library,favorites:[...favorites]}),'application/json');notify('Katalog pribadi dan favorit diunduh.');break;
  case 'loadCollection':mergeFile();break;
  case 'faves':onlyFav=!onlyFav;resetCards();break;
  case 'heart':{
   const code=data[el.dataset.index].code;
   if(favorites.has(code))favorites.delete(code);else favorites.add(code);
   autosave();catalogUI();break
  }
  case 'removeMotif':{
   let i=+el.dataset.index,target=library[i];
   ask('Hapus '+target.name+'?', '<p>Salinan di lembar kerja tetap ada.</p>','Hapus',()=>{
    favorites.delete(target.code);library.splice(i,1);showSource('mine');autosave()
   });break
  }
  case 'prevCat':case 'nextCat':pageIndex+=k==='prevCat'?-1:1;pickIndex=-1;catalogUI();$('catalogScroll').scrollTop=0;if(collection.open)$('bigCards').scrollTop=0;break;
  case 'inspectItem':pickIndex=+el.dataset.index;collection.querySelectorAll('.card').forEach(card=>card.classList.toggle('picked',card===el.closest('.card')));showItem();break;
  case 'restoreWeave':collection.close();openLoom({...m.weave,name:m.name});break;
  case 'takeItem':collection.close();addMotif(m);break;
  case 'editItem':{
   let old=pickIndex;
   ask('Atur motif',textField('Nama motif',m.name)+catField(m.tag),'Simpan',d=>{
    m.name=d.name.trim();m.tag=d.tag;showSource('mine');pickIndex=old;pageIndex=Math.floor(findItems().indexOf(old)/perPage);catalogUI();autosave();
   });break
  }
  case 'swapItem':{
   if(selected().length!==1||!m)break;
   let o=selected()[0],b=bounds(o.paths),ps=clone(m.paths),c=bounds(ps);
   transform(ps,spin(c.center,m.angle||0));c=bounds(ps);
   let scale=Math.min(b.w&&c.w?b.w/c.w:Infinity,b.h&&c.h?b.h/c.h:Infinity);
   if(!isFinite(scale))scale=1;
   checkpoint();cancelWork();activeTool='select';o.paths=transform(ps,p=>plus(b.center,mul(sub(p,c.center),scale)),scale);o.name=m.name;
   collection.close();refresh();notify('Posisi tengah dipertahankan.');break
  }
  case 'colorsItem':colorCard(m);break;
  case 'svgItem':downloadMotif(m);break;
  default:return false;
 }
 return true;
}

function downloadMotif(m){
   let b=bounds(m.paths),gap=Math.max(1,...m.paths.map(p=>p.w)),w=round(b.w+2*gap),h=round(b.h+2*gap);
   let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="'+[round(b.x-gap),round(b.y-gap),w,h].join(' ')+'" stroke-linecap="round" stroke-linejoin="round"><title>'+escapeText(m.name)+'</title>'+m.paths.map(svgPath).join('')+'</svg>';
   download(m.name.replace(/[^a-z0-9_-]+/gi,'_')+'.svg',svg,'image/svg+xml');
}
