const icon=k=>'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>';
const btn=(action,k,label,extra='')=>'<button type="button" data-a="'+action+'" title="'+escapeText(label)+'" aria-label="'+escapeText(label)+'" '+extra+'>'+icon(k)+'</button>';
const field=(label,content)=>'<label class="field">'+label+content+'</label>';
const numBox=(id,label,val,unit='',step=.1,min=-9999,max=9999)=>'<label class="unitbox" title="'+label+'">'+label+'<input type="number" aria-label="'+label+'" data-k="'+id+'" value="'+round(val)+'" step="'+step+'" min="'+min+'" max="'+max+'">'+unit+'</label>';
const options=(k,a,s)=>'<select data-k="'+k+'" aria-label="'+k+'">'+Object.entries(a).map(([v,t])=>'<option value="'+v+'" '+(String(s)===v?'selected':'')+'>'+t+'</option>').join('')+'</select>';
const colorBox=(id,c,label,off=false)=>'<div class="colorbox" title="'+label+'"><input type="color" data-k="'+id+'" aria-label="'+label+'" class="'+(c==='none'?'blank':'')+'" value="'+(c==='none'?'#ffffff':c)+'"><input type="text" aria-label="Kode '+label+'" data-k="'+id+'" maxlength="7" value="'+(c==='none'?'Kosong':c)+'">'+(off?btn('none-'+id,'Ban','Tanpa '+label):'')+'</div>';
const row=(...a)=>'<div class="row">'+a.join('')+'</div>',sec=(s,html)=>'<div class="sub">'+(s?'<h3>'+s+'</h3>':'')+html+'</div>';
const bases={ceplok:'Ceplok • 4 sudut',kotak:'Kisi persegi',diagonal:'Belah ketupat',kawung:'Kawung',hex:'Heksagonal',radial:'Radial • 8 arah',orbit:'Orbit',bebas:'Tumpuan bebas'},symOpts={none:'Tanpa simetri',mirrorX:'Cermin kiri dan kanan',mirrorY:'Cermin atas dan bawah',4:'Radial 4 arah',6:'Radial 6 arah',8:'Radial 8 arah',12:'Radial 12 arah'};
function propsUI(){
 let objs=selected(),b=objs.length?selBox():null,key=$('props').dataset.mode,mode=objs.length?'edit':isDrawing()?'drawing':'sheet';
 let a='<div class="sidehead"><h2>'+(mode==='sheet'?'Lembar kerja':mode==='edit'?'Properti objek':'Gaya gambar')+'</h2>'+(mode==='sheet'?btn('setup','Settings2','Pengaturan lembar'):btn('clear','X','Batal pilih'))+'</div>';
 if(activeTool==='node')mode='node';
 if(mode==='sheet'){
  a+=sec('',row(field('Lebar',numBox('docW','',D.w/10,'cm',.1,1,500)),field('Tinggi',numBox('docH','',D.h/10,'cm',.1,1,500)))+field('Warna latar',colorBox('bg',D.bg,'latar',true)));
  a+=sec('Tumpuan pola',row(options('base',bases,D.base))+row(field('Jarak kisi',numBox('step','',D.step/10,'cm',.1,.1,100)),field('Titik bebas','<button data-a="tool-anchor" class="tint">'+icon('Plus')+' Titik ('+D.anchors.length+')</button>'))+(D.anchors.length?'<button data-a="clearAnchors" class="full">Hapus titik bebas</button>':''));
 }else{
  if(b){
   a+=sec('', '<div class="title clip">'+escapeText(objs.length===1?objs[0].name:objs.length+' objek dipilih')+'</div>'+
    row(numBox('x','X',b.center[0]/10,'cm'),numBox('y','Y',b.center[1]/10,'cm'))+row(numBox('w','L',b.w/10,'cm',.1,0),numBox('h','T',b.h/10,'cm',.1,0))+
    '<div class="minor" style="margin-top:5px">X dan Y menunjukkan titik tengah.</div>'+
    '<div class="seg" style="margin-top:8px">'+btn('dup','Copy','Duplikasi (Ctrl+D)')+btn('flipX','FlipHorizontal2','Cermin horizontal')+btn('flipY','FlipVertical2','Cermin vertikal')+btn('rotate','RotateCw','Putar sesuai sudut')+btn('centerX','AlignCenterHorizontal','Tengah horizontal')+btn('centerY','AlignCenterVertical','Tengah vertikal')+'</div>');
  }
  let path=(activeTool==='node'&&targetPath())||pathsOf().at(-1)||paint;
  let colors=[...new Set(pathsOf().flatMap(p=>[p.f,p.s]).filter(c=>c!=='none'))];
  if(b&&activeTool!=='node'&&pathsOf().length>1){
   a+=sec('Warna motif','<div class="token">'+colors.slice(0,16).map(c=>'<label title="Ganti '+c+' pada pilihan"><input type="color" class="chip" data-k="replace" data-from="'+c+'" value="'+c+'"></label>').join('')+'</div><p class="minor" style="margin-top:7px">Klik warna untuk menggantinya di objek terpilih.</p>');
  }else{
   a+=sec('',row(field('Isian',colorBox('f',path.f,'isian',true)))+row(field('Garis',colorBox('s',path.s,'garis',true)))+row(field('Tebal garis',numBox('stroke','',path.w,'mm',.1,.01,50)),...(activeTool==='star'?[field('Sudut',numBox('starCount','',starCount,'',1,3,36))]:[])));
  }
  if(objs.length>0&&activeTool!=='node')a+=sec('Operasi bentuk','<div class="seg">'+btn('group','Group','Kelompokkan (Ctrl+G)',objs.length<2?'disabled':'')+btn('split','Ungroup','Pisahkan semua bagian (Ctrl+Shift+G)',objs.length===1&&objs[0].paths.length>1?'':'disabled')+['unite','minusShape','intersection'].map((s,i)=>btn(s,['SquaresUnite','SquaresSubtract','SquaresIntersect'][i],['Satukan','Potong objek bawah dengan objek atas','Ambil irisan'][i],objs.length===2?'':'disabled')).join('')+'</div>');
  if(activeTool==='node'&&targetPath()){let nodeTools=sec('Titik dan jalur','<div class="seg">'+btn('soft','Spline','Haluskan titik',knot?'':'disabled')+btn('corner','Triangle','Titik sudut',knot?'':'disabled')+btn('deleteNode','Minus','Hapus titik',knot?'':'disabled')+btn('closePath','VectorSquare','Tutup atau buka jalur')+'</div>');
    a=a.replace('<div class="sub">',nodeTools+'<div class="sub">');
  }
 }
 if(isDrawing()||mode==='sheet')a+=sec('Simetri gambar',row(options('sym',symOpts,sym))+(sym!=='none'?'<p class="minor">Berlaku pada gambar baru terhadap pusat lembar.</p>':''));
 let scroll=$('props').scrollTop;$('props').innerHTML=a;$('props').dataset.mode=mode;$('props').scrollTop=key===mode?scroll:0;
}
function layerUI(){
 $('nLayers').textContent=D.objects.length;
 $('stack').innerHTML=D.objects.slice().reverse().map(o=>'<div class="layer '+(sel.includes(o.id)?'on':'')+'" data-id="'+o.id+'">'+btn('visible',o.hidden?'EyeOff':'Eye',o.hidden?'Tampilkan':'Sembunyikan')+'<button type="button" class="name" data-a="layer" title="'+escapeText(o.name)+'">'+icon(o.paths.length>1?'Layers2':'Spline')+'<span class="clip">'+escapeText(o.name)+'</span></button>'+btn('lock',o.lock?'LockKeyhole':'LockKeyholeOpen',o.lock?'Buka kunci':'Kunci')+'</div>').join('')||'<div class="empty">Gambar atau tambahkan motif untuk membuat lapisan.</div>';
}
function toolUI(){
 $('title').textContent=D.name;document.title=D.name+' • Altaira';
 $('size').innerHTML=round(D.w/10)+' × '+round(D.h/10)+' cm '+icon('ChevronDown');
 document.querySelectorAll('[data-a^="tool-"]').forEach(b=>b.classList.toggle('on',b.dataset.a==='tool-'+activeTool));
 for(let [k,v] of Object.entries({grid,guides,snap,repeat,wrap:!!D.wrap}))document.querySelector('[data-a="'+k+'"]').classList.toggle('on',v);
 for(let [k,state] of Object.entries({undo:!historyBack.length&&!pen,redo:!future.length,up:!sel.length,down:!sel.length,delete:!sel.length,catalogSave:!sel.length}))document.querySelector('[data-a="'+k+'"]').disabled=state;
 $('wrapBtn').setAttribute('aria-pressed',!!D.wrap);
 $('wrapBtn').title=$('wrapBtn').classList.contains('overlimit')?'Objek terlalu besar untuk disambung':'Sambung tepi otomatis '+(D.wrap?'(aktif)':'(nonaktif)');
 $('studio').classList.toggle('pen-active',!!pen);
 $('hint').textContent=repeat?'Pratinjau 3 × 3  •  Tekan R atau Esc untuk menyunting kembali.':tools[activeTool][1]+'   ·   '+tools[activeTool][3];
 $('drawbar').hidden=!pen;
 $('drawbar').innerHTML=pen?'<button data-a="finish">Akhiri ↵</button><button class="tint" data-a="finishClose">Tutup kurva</button>'+btn('cancel','X','Batalkan pena'):'';
 canvas.style.cursor=repeat||activeTool==='hand'||holdSpace?'grab':activeTool==='select'?'default':'crosshair';
 let focus=pathsOf().at(-1)||paint;
 for(let el of document.querySelectorAll('.swatch'))el.classList.toggle('active',el.dataset.color===focus.f);
}
function applyInput(el){
 let key=el.dataset.k,v=el.value;
 if(!key)return;
 if(el.type==='number'){
  if(v===''||!isFinite(+v))return propsUI();v=clamp(Number(v),Number(el.min),Number(el.max));
 }
 if(el.type==='text'||el.type==='color'){
  if(v[0]!=='#')v='#'+v;v=v.toUpperCase();
  if(!simpleColor(v)){propsUI();return notify('Masukkan enam digit HEX.')}
 }
 if(key==='sym'){sym=v;propsUI();return}
 if(key==='starCount'){starCount=Math.round(v);propsUI();return}
 if(key==='f'||key==='s'||key==='stroke')return applyPaint(key==='stroke'?'w':key,v);
 if(['x','y','w','h'].includes(key)){
  let b=selBox(),p=b.center,x=key==='x',w=key==='w';
  if(x||key==='y')return change(q=>plus(q,x?[v*10-p[0],0]:[0,v*10-p[1]]));
  if(!b[key]||v<=0)return propsUI();
  let k=v*10/b[key];return change(scaleAt(p,w?k:1,w?1:k))
 }
 checkpoint();
 if(key==='replace')for(let p of pathsOf()){for(let k of ['f','s'])if(p[k].toUpperCase()===el.dataset.from.toUpperCase())p[k]=v}
 else if(key==='base'){D.base=v;guides=true}
 else if(key==='step'){D.step=v*10;grid=true}
 else if(key==='docW'||key==='docH'){D[key==='docW'?'w':'h']=v*10;zoom=1;pan=[0,0]}
 else if(key==='bg')D.bg=v;
 refresh(true)
}
