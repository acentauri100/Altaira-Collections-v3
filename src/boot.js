function action(k,el){
 if(catalogAction(k,el))return;
 if(k==='product')return productStudio();
 if(k==='dress')return openDress();
 if(k==='fabric')return fabricStudio();
 if(k==='loom')return openLoom();
 if(k==='wrap'){
  checkpoint();D.wrap=!D.wrap;refresh();
  if($('wrapBtn').classList.contains('overlimit'))notify('Objek terlalu besar. Perkecil objek atau besarkan ubin sebelum mengekspor.');
  else notify(D.wrap?'Sambung tepi aktif. Periksa hasil dengan R.':'Sambung tepi dinonaktifkan.');
  return
 }
 if(k==='photo')return photoStudio();
 let a=selected(),b=a.length?selBox():null;
 if(k.startsWith('tool-'))return switchTool(k.slice(5));
 if(k.startsWith('none-')){let id=k.slice(5);if(id==='bg'){checkpoint();D.bg='none';refresh()}else applyPaint(id,'none');return}
 if(['soft','corner','deleteNode','closePath'].includes(k))return nodeAction(k);
 if(['group','split','unite','minusShape','intersection'].includes(k))return combine(k);
 if(['up','down'].includes(k))return reorder(k==='up'?1:-1);
 if(['centerX','centerY'].includes(k))return align(k);
 if(['layer','visible','lock'].includes(k)){
  let id=el.closest('[data-id]').dataset.id,o=D.objects.find(t=>t.id===id);
  if(k==='layer'){
   if(o.lock||o.hidden)return notify('Tampilkan dan buka kunci lapisan untuk menyunting.');
   if(pen)finishPen(false);if(repeat)toggleRepeat(false);activeTool='select';
   choose(shiftLayer?(sel.includes(id)?sel.filter(s=>s!==id):[...sel,id]):[id]);
  }else{checkpoint();if(k==='lock')o.lock=!o.lock;else o.hidden=!o.hidden;refresh()}
  return
 }
 const commands={
 sheetColors,files:()=>{$('dropdown').hidden=!$('dropdown').hidden},help,save:saveProject,export:exportDoc,new:()=>setup(true),setup:()=>setup(false),open:()=>pickFile(false),import:()=>pickFile(true),sample:loadExample,
 undo:()=>undo(),redo:()=>undo(true),dismiss:()=>modal.close(),
 original:()=>showSource('original'),mine:()=>showSource('mine'),
 place:()=>addMotif((tab==='original'?builtin:library)[el.dataset.index]),catalogSave:saveMotif,
 grid:()=>{grid=!grid;paintGuides();toolUI()},guides:()=>{guides=!guides;if(!guides&&activeTool==='anchor')switchTool('select');paintGuides();toolUI()},
 snap:()=>{snap=!snap;toolUI();notify(snap?'Magnet aktif. Tampilkan kisi atau tumpuan untuk melekatkan titik.':'Magnet dinonaktifkan.')},
 repeat:()=>toggleRepeat(),clearAnchors:()=>{checkpoint();D.anchors=[];refresh()},
 toggleL:()=>$('catalog').classList.toggle('open'),toggleR:()=>$('inspect').classList.toggle('open'),
 plus:()=>zoomAt(1.25),minus:()=>zoomAt(.8),reset:()=>{zoom=1;pan=[0,0];position()},fit:()=>action('reset'),
 rename:()=>ask('Nama proyek',textField('Nama proyek',D.name),'Simpan',data=>{checkpoint();D.name=data.name.trim();toolUI()}),
 rotate:()=>{if(b)ask('Putar pilihan',field('Sudut searah jarum jam (°)','<input type="number" name="angle" step="any" value="45" min="-3600" max="3600" required>'),'Putar',d=>change(spin(b.center,Number(d.angle))))},
 flipX:()=>b&&change(scaleAt(b.center,-1,1)),flipY:()=>b&&change(scaleAt(b.center,1,-1)),
 clear:()=>{cancelWork();activeTool='select';choose([])},dup:()=>duplicate(),delete:erase,
 finish:()=>finishPen(false),finishClose:()=>finishPen(true),cancel:()=>{cancelWork();refresh()}
 };
 commands[k]?.()
}
let shiftLayer=false;
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-a]'),k=el?.dataset.a;
 if(k!=='files')$('dropdown').hidden=true;
 if(el){shiftLayer=e.shiftKey;action(k,el)}
});
document.addEventListener('pointerdown',e=>{
 for(let k of ['catalog','inspect'])if(!$(k).contains(e.target)&&!e.target.closest('[data-a^="toggle"]')&&!modal.open)$(k).classList.remove('open')
});
document.addEventListener('keydown',e=>{
 if(modal.open||$('collection').open||$('photoDlg').open||loom.open||loomPicker.open||fabricBox.open||dressBox.open||productBox.open)return;
 if(e.target.matches('input,select,textarea')){if(e.key==='Enter'||e.key==='Escape')e.target.blur();return}
 if(e.key===' '&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;
 let key=e.key.toLowerCase(),ctrl=e.ctrlKey||e.metaKey;
 if(key==='escape'){
  $('dropdown').hidden=true;
  if(repeat)return toggleRepeat(false);
  if(drag?.changed){let old=historyBack.pop();if(old)D=JSON.parse(old);drag=null}
  cancelWork();activeTool='select';sel=[];refresh();return
 }
 if(drag)return;
 if(ctrl){
  let cmds={s:'save',o:'open',z:e.shiftKey?'redo':'undo',y:'redo',d:'dup',g:e.shiftKey?'split':'group'};
  if(Object.hasOwn(cmds,key)){e.preventDefault();action(cmds[key]);return}
  if(key==='a'){e.preventDefault();if(repeat)toggleRepeat(false);switchTool('select');choose(D.objects.filter(o=>!o.hidden&&!o.lock).map(o=>o.id))}
  else if(key==='c'&&sel.length){e.preventDefault();copied=clone(selected());notify('Pilihan disalin.')}
  else if(key==='v'&&copied){e.preventDefault();duplicate(copied)}
  return
 }
 if(e.altKey)return;
 if(key===' '){holdSpace=true;e.preventDefault();canvas.style.cursor='grab';return}
 if(key==='enter'&&pen){e.preventDefault();return finishPen(false)}
 if(key==='delete'||key==='backspace'){e.preventDefault();if(pen)undo();else erase();return}
 if(key.startsWith('arrow')&&sel.length){
  e.preventDefault();let d=(e.shiftKey?5:.5)*(['arrowleft','arrowup'].includes(key)?-1:1);
  change(p=>plus(p,key==='arrowleft'||key==='arrowright'?[d,0]:[0,d]));return
 }
 let t=Object.keys(tools).find(k=>tools[k][2].toLowerCase()===key);
 if(t){e.preventDefault();switchTool(t);return}
 let shortcut={u:'product',j:'dress',k:'fabric',w:'loom',r:'repeat',g:'grid',t:'guides',m:'snap','?':'help','0':'fit','+':'plus','=':'plus','-':'minus'}[key];
 if(shortcut){e.preventDefault();action(shortcut)}
});
document.addEventListener('keyup',e=>{if(e.key===' '){holdSpace=false;toolUI()}});
$('query').oninput=()=>resetCards();$('filter').onchange=()=>resetCards();$('props').onchange=e=>applyInput(e.target);
$('cards').ondragstart=e=>{let card=e.target.closest('.tile');if(!card)return;e.dataTransfer.setData('application/altaira',tab+':'+card.dataset.index);e.dataTransfer.effectAllowed='copy'};
canvas.ondragover=e=>{if(e.dataTransfer.types.includes('application/altaira'))e.preventDefault()};
canvas.ondrop=e=>{
 e.preventDefault();let data=e.dataTransfer.getData('application/altaira');if(!data)return;
 let [list,id]=data.split(':'),p=coord(e,true);if(repeat||p[0]<0||p[1]<0||p[0]>D.w||p[1]>D.h)p=[D.w/2,D.h/2];
 addMotif((list==='original'?builtin:library)[id],p);
};
canvas.onpointerdown=pointerDown;canvas.onpointermove=pointerMove;canvas.onpointerup=pointerUp;
canvas.addEventListener('pointercancel',()=>{cancelWork();refresh()});canvas.ondblclick=dbl;
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-clamp(e.deltaY,-250,250)*.0015),e)},{passive:false});
canvas.oncontextmenu=e=>{e.preventDefault();if(pen)finishPen(false)};
window.addEventListener('pagehide',autosave);
function startup(){
 document.querySelectorAll('[data-i]').forEach(el=>{el.innerHTML=icon(el.dataset.i);if(el.title)el.setAttribute('aria-label',el.title)});
 $('emblem').innerHTML=Array.from({length:8},(_,i)=>'<g transform="rotate('+i*45+')"><path d="M0 -5 Q-10 -12 0 -29 Q10 -12 0 -5Z" fill="none" stroke="#eec47a" stroke-width="1.7"/><path d="M0 -8 Q-4 -13 0 -21 Q4 -13 0 -8" fill="#eec47a"/></g>').join('');
 $('toolbox').innerHTML=Object.entries(tools).map(([k,[ic,n,l]])=>(['pen','line','anchor','hand'].includes(k)?'<hr>':'')+btn('tool-'+k,ic,n+' ('+l+')')).join('');
 $('dropdown').innerHTML=[['new','FilePlus2','Lembar baru',''],['sample','Orbit','Contoh Saturnus',''],['open','FolderOpen','Buka proyek','Ctrl+O'],['save','Save','Unduh proyek','Ctrl+S'],['product','Image','Foto Produk','U'],['dress','Shirt','Mockup 3D','J'],['fabric','Ruler','Kain & Cetak','K'],['loom','Blocks','Susun Pola','W'],['photo','ImagePlus','Gambar ke Motif',''],['browse','Expand','Jelajahi katalog',''],['import','FolderInput','Impor SVG',''],['saveCollection','FolderDown','Unduh katalog pribadi',''],['loadCollection','FolderUp','Gabung katalog',''],['setup','Settings2','Pengaturan lembar',''],['export','Download','Ekspor SVG',''],['sheetColors','Palette','Acuan warna lembar',''],['help','BookOpen','Panduan','?']].map(([id,ic,n,k])=>'<button data-a="'+id+'">'+icon(ic)+n+'<span class="key">'+k+'</span></button>').join('');
 $('swatches').innerHTML=['none','#FFFFFF','#10233B','#D7A454','#237D7B','#F5E6C4','#BE593D','#762F37','#C79385','#75628B','#4F75AB','#82B7BF','#7A9252','#211D1B'].map(c=>'<button class="swatch '+(c==='none'?'blank':'')+'" data-color="'+c+'" style="background:'+c+'" title="'+(c==='none'?'Tanpa warna':c)+' • Shift untuk garis"></button>').join('');
 $('swatches').onclick=e=>{let c=e.target.dataset.color;if(c)applyPaint(e.shiftKey?'s':'f',c)};
 try{let saved=localStorage.getItem(localKey)||localStorage.getItem('altaira.studio.v5')||localStorage.getItem('altaira.studio.v4')||localStorage.getItem('altaira.studio.v3')||localStorage.getItem('altaira.studio.v2')||localStorage.getItem('altaira.studio.v1');if(saved){let data=readBundle(saved);D=data.doc;library=data.catalog;favorites=new Set(data.stars)}}catch{protectStorage=true;notify('Penyimpanan lokal tidak terbaca. Gunakan cadangan proyek.')}
 D=D||seedDoc();$('filter').innerHTML=groupOptions();catalogUI();refresh(true);autosave();
 new ResizeObserver(position).observe(canvas)
}
startup();
