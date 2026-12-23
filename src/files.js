function validatePaths(paths){
 if(!Array.isArray(paths)||!paths.length||paths.length>25000)throw Error('Isi motif tidak valid.');
 for(let p of paths){
  if(!simpleColor(p.f)||!simpleColor(p.s)||!Number.isFinite(p.w)||p.w<0||p.w>10000||!Array.isArray(p.parts)||!p.parts.length)throw Error('Properti jalur tidak valid.');
  for(let part of p.parts)if(typeof part.z!=='boolean'||!Array.isArray(part.a)||part.a.length<2||part.a.some(a=>!Array.isArray(a)||a.length!==6||a.some(v=>!Number.isFinite(v)||Math.abs(v)>1e7)))throw Error('Titik jalur tidak valid.')
 }
}
function readBundle(source){
 let {format,doc,catalog,favorites:stars=[]}=JSON.parse(source);
 let point=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite);
 if(format!=='altaira-1'||!doc||!Array.isArray(catalog)||![doc.w,doc.h,doc.step].every(x=>Number.isFinite(x)&&x>=1&&x<=5000)||!simpleColor(doc.bg)||!Object.hasOwn(bases,doc.base)||!Array.isArray(doc.anchors)||!doc.anchors.every(point)||typeof doc.name!=='string'||!Array.isArray(doc.objects))throw Error('Gunakan file proyek Altaira (.json).');
 if(doc.weave)validateWeave(doc.weave);
 if(doc.fabric!=null)validateFabric(doc.fabric);
 if(doc.look!=null)validateDress(doc.look);
 if(doc.product!=null)checkProduct(doc.product);
 if(doc.wrap!=null&&typeof doc.wrap!=='boolean')throw Error('Pengaturan tepi tidak valid.');
 let ids=new Set();
 for(let o of doc.objects){
  if(typeof o.name!=='string'||typeof o.id!=='string'||!/^[a-z0-9_-]+$/i.test(o.id)||ids.has(o.id))throw Error('ID objek tidak valid.');
  ids.add(o.id);validatePaths(o.paths)
 }
 return {doc,catalog:readCatalog(catalog),stars:validStars(stars)}
}
function download(file,data,type){
 let a=document.createElement('a'),href=URL.createObjectURL(new Blob([data],{type}));a.href=href;a.download=file;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),20000);
}
function filename(){return D.name.replace(/[^a-z0-9_-]+/gi,'_').slice(0,75)||'Altaira'}
function saveProject(){if(pen)finishPen(false);autosave();download(filename()+'.altaira.json',JSON.stringify(bundle()),'application/json');notify('Proyek dan katalog diunduh dalam satu berkas.')}
function exportDoc(){
 if(pen)finishPen(false);
 try{
  download(filename()+'_'+round(D.w/10)+'x'+round(D.h/10)+'cm.svg',tileSVG(D),'image/svg+xml');notify('SVG skala 1:1 diunduh tanpa kisi dan tumpuan.')
 }catch(e){notify(e.message)}
}
function ask(title,body,ok,fn){
 modal.innerHTML='<form><h2>'+escapeText(title)+'</h2>'+body+'<div class="mf">'+(fn?'<button type="button" data-a="dismiss">Batal</button>':'')+'<button class="primary" type="submit">'+ok+'</button></div></form>';
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();let data=Object.fromEntries(new FormData(e.target));if(fn&&fn(data)===false)return;modal.close()};
 modal.showModal();let el=modal.querySelector('input');if(el){el.focus();el.select()}
}
const textField=(title,val,fieldName='name')=>field(title,'<input name="'+fieldName+'" maxlength="70" required pattern=".*\\S.*" value="'+escapeText(val)+'">');
function setup(fresh){
 const doc=fresh?{w:200,h:200,bg:'#FFFFFF',name:'Motif baru'}:D;
 let input=(label,k,v)=>field(label,'<input name="'+k+'" type="number" value="'+round(v/10)+'" min="1" max="500" step=".01" required>');
 ask(fresh?'Lembar kerja baru':'Pengaturan lembar',textField('Nama proyek',doc.name)+row(input('Lebar (cm)','w',doc.w),input('Tinggi (cm)','h',doc.h))+
 field('Warna latar','<input name="bg" type="color" value="'+(doc.bg==='none'?'#ffffff':doc.bg)+'" style="padding:2px">')+
 (fresh?'<label style="display:block;margin-top:13px"><input type="checkbox" name="base" checked> Tampilkan tumpuan ceplok</label><p>Proyek sebelumnya akan diganti di penyimpanan lokal. Unduh dahulu jika ingin menyimpan salinannya. Katalog Anda tetap ada.</p>':'<p>Posisi serta ukuran objek tetap saat ukuran lembar berubah.</p>'),fresh?'Buat lembar':'Terapkan',data=>{
  cancelWork();checkpoint();if(fresh){D={objects:[],base:'ceplok',anchors:[],step:10};sel=[];activeTool='select';guides=!!data.base;grid=false;sym='none';repeat=false;Object.assign(paint,defaultPaint)}
  Object.assign(D,{name:data.name.trim(),w:round(data.w*10),h:round(data.h*10),bg:data.bg.toUpperCase()});
  zoom=1;pan=[0,0];refresh(true);autosave()
 })
}
function loadExample(){
 ask('Buka Cakra Saturnus?','<p>Lembar aktif akan diganti dengan contoh. Motif yang telah Anda simpan ke katalog tetap tersedia.</p>','Buka contoh',()=>{
  cancelWork();checkpoint();D=seedDoc();activeTool='select';sel=[];zoom=1;pan=[0,0];repeat=false;guides=grid=false;sym='none';refresh(true);autosave()
 })
}
function saveMotif(){
 if(pen)finishPen(false);
 let ps=pathsOf();if(!ps.length)return notify('Pilih sedikitnya satu objek pada lembar kerja.');
 let name=selected().length===1?selected()[0].name:'Gabungan motif';
 ask('Simpan ke katalog',textField('Nama motif',nextName(name))+catField()+'<p>Simpan bentuk terpilih sebagai motif mandiri. Motif sebelumnya tetap tersedia di katalog.</p>','Simpan motif',d=>{
  saveCustom(d.name,d.tag,ps)
 })
}
function pickFile(importSvg){
 let input=$('picker');input.value='';input.accept=importSvg?'.svg':'.json';
 input.onchange=async()=>{
  let file=input.files[0];if(!file)return;
  try{
   if(file.size>24000000)throw Error('Ukuran file melebihi 24 MB.');
   let data=await file.text();
   if(importSvg){
    let paths=importGeometry(data,true);validatePaths(paths);addMotif({name:file.name.replace(/\.svg$/i,''),paths});return
   }
   let b=readBundle(data);
   ask('Buka proyek?', '<p>'+escapeText(b.doc.name)+' akan menggantikan lembar aktif. Katalog di dalam berkas akan digabungkan dengan katalog lokal.</p>','Buka proyek',()=>{
    cancelWork();checkpoint();D=b.doc;
    mergeCatalog(b.catalog,b.stars);
    sel=[];activeTool='select';repeat=guides=grid=false;zoom=1;pan=[0,0];sym='none';refresh(true);showSource(tab);autosave();
    if(D.product)notify('Foto produk dipulihkan. Tekan U untuk melihatnya.');
    else if(D.fabric)notify('Tata letak kain dipulihkan. Tekan K untuk melihat atau mengekspornya.')
   });
  }catch(err){notify(err instanceof SyntaxError?'Format berkas tidak dikenali.':err.message)}
 };input.click()
}
function help(){
 ask('Panduan singkat','<div class="help">'+[
 ['Berkas','Buat lembar kosong atau buka contoh Cakra Saturnus.'],
 ['V · Pilih','Klik atau seret kotak seleksi. Shift+klik untuk beberapa objek. Tarik sudut untuk mengubah ukuran, Shift untuk meregangkan.'],
 ['P · Pena','Klik untuk titik sudut, klik dan tarik untuk kurva Bézier. Klik titik pertama untuk menutup atau Enter untuk menyelesaikan.'],
 ['N · Titik','Klik jalur lalu geser titik. Klik ganda pada garis untuk menyisipkan titik. Tarik tuas dengan Alt untuk memisah arah.'],
 ['B / L / F / E','Pensil, garis, persegi dan elips. S untuk bintang, C untuk cecek.'],
 ['A · Tumpuan','Tambahkan atau geser titik bebas. Klik dua kali untuk menghapus. T untuk tumpuan, G untuk kisi, M untuk magnet. Alt melepas lekatan.'],
 ['Warna','Klik palet untuk isian, Shift+klik untuk garis. Untuk motif berkelompok gunakan Warna motif di panel properti.'],
 ['Ctrl+G','Kelompokkan. Ctrl+Shift+G memisahkan seluruh bagian. Dua bentuk tertutup dapat disatukan, dipotong atau diiris.'],
 ['Foto Produk (U)','Gunakan template putih atau unggah foto. Geser motif pada kain, atur pencahayaan dan ekspor satu foto atau beberapa produk sekaligus.'],
 ['Mockup 3D (J)','Pilih dari 24 model. Klik bagian model untuk mengatur motifnya. Seret untuk berputar, lalu ekspor PNG, JPG, GLB atau ZIP. Gunakan Simpan proyek agar pengaturan bisa disunting lagi.'],
 ['Kain & Cetak (K)','Tentukan ukuran jadi, pinggiran, kelim, dan bleed. Periksa sampel PDF pada ukuran asli sebelum mencetak.'],
 ['Susun Pola (W)','Pilih unsur di kiri lalu Ganti motif. Atur susunan, isen dan palet. Simpan kombinasi agar dapat disunting lagi dari katalog lengkap.'],
 ['Sambung tepi','Ikon dua panah di samping Susun Pola meneruskan gambar melewati tepi ubin. Tekan R untuk memeriksa sambungan.'],
 ['Gambar ke Motif','Pilih foto lokal. Atur ambang, detail dan warna, lalu tambahkan hasil ke lembar atau simpan ke katalog.'],
 ['Katalog lengkap','Klik ikon perluas di samping judul Katalog motif. Filter kategori, tandai favorit atau unduh satu SVG.'],
 ['Katalog','Tarik motif ke kanvas. Klik Simpan ke katalog untuk membuat salinan dari pilihan.'],
 ['Ctrl+S / O','Unduh proyek beserta katalog atau buka file .altaira.json. Simpan cadangan sebelum memindahkan aplikasi.'],
 ['Navigasi','Gulir untuk zoom. Tahan Spasi sambil menyeret untuk menggeser. 0 untuk pas. R untuk memeriksa pengulangan.'],
 ['Ctrl+Z / Y','Urungkan atau ulangi. Tekan Esc untuk membatalkan alat aktif.']
 ].map(([k,v])=>'<b>'+k+'</b><span>'+v+'</span>').join('')+'</div>','Mengerti')
}
