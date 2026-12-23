// Import only geometric SVG elements. Never copy source markup into the live document.
const $=id=>document.getElementById(id),raw=JSON.parse($('assets').textContent),
 escapeText=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 simpleColor=c=>/^#[a-f0-9]{6}$/i.test(c)||c==='none',
 validColor=c=>{if(!c||c==='none'||c==='transparent')return 'none';if(/^#[a-f0-9]{3}$/i.test(c))c='#'+c.slice(1).split('').map(a=>a+a).join('');if(!simpleColor(c)){if(!/^[a-z]+$|^rgb\([0-9., %]+\)$/i.test(c)||!CSS.supports('color',c))throw Error('Gunakan warna datar pada SVG.');let tmp=document.createElement('canvas').getContext('2d');tmp.fillStyle=c;c=tmp.fillStyle;if(!simpleColor(c))throw Error('Warna SVG tidak dikenali.')}return c.toUpperCase()},
 numbers=/[+-]?(?:\d*\.?\d+)(?:e[-+]?\d+)?/ig;
function parseD(d){
 const ts=d.match(/[a-z]|[+-]?(?:\d*\.?\d+)(?:e[-+]?\d+)?/ig)||[];
 const paths=[];let w=0,cmd='',a=null,p=[0,0],prev='';
 function num(){let n=Number(ts[w++]);if(!isFinite(n))throw Error('Koordinat jalur SVG tidak valid.');return n}
 while(w<ts.length){
  if(/^[a-z]$/i.test(ts[w]))cmd=ts[w++];
  let C=cmd.toUpperCase(),r=cmd!==C,base=r?p:[0,0],pair=()=>plus(base,[num(),num()]);
  if(C==='M'){p=pair();a=[pt(...p)];paths.push({a,z:false});cmd=r?'l':'L'}
  else if(!a)throw Error('Jalur harus diawali M.');
  else if(C==='Z'){
   if(a.length>1&&dist(a[0],a.at(-1))<1e-6){handle(a[0],2,inc(a.pop()))}
   paths.at(-1).z=true;p=xy(a[0]);cmd='';
  }else if(['C','S','Q'].includes(C)){
   let h=C==='S'?(['S','C'].includes(prev)?sub(mul(p,2),inc(a.at(-1))):p):pair(),k=C==='Q'?null:pair(),q=pair();
   if(C==='Q'){k=mid(q,h,2/3);h=mid(p,h,2/3)}
   handle(a.at(-1),4,h);a.push([...q,...k,...q]);p=q;
  }else if(['L','H','V'].includes(C)){
   p=C==='L'?pair():C==='H'?[base[0]+num(),p[1]]:[p[0],base[1]+num()];a.push(pt(...p));
  }else throw Error('Perintah SVG '+C+' belum didukung. Ubah busur menjadi kurva Bézier.');
  prev=C;
 }
 return paths.filter(p=>p.a.length>1)
}
function importGeometry(xml,physical=false){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Gunakan SVG sederhana tanpa DTD.');
 const doc=new DOMParser().parseFromString(xml,'image/svg+xml'),root=doc.documentElement;
 if(root.localName!=='svg'||doc.querySelector('parsererror'))throw Error('Berkas SVG tidak valid.');
 let paths=[],count=0;
 function walk(el,matrix,old){
  const tag=el.localName;if(['defs','title','desc','metadata','namedview','sodipodi:namedview'].includes(tag))return;
  let style={...old};
  for(let k of ['fill','stroke','stroke-width','display','visibility']){
   let v=el.style?.getPropertyValue(k)||el.getAttribute(k);if(v)style[k]=v;
  }
  if(style.display==='none'||style.visibility==='hidden')return;
  let m=matrix,tx=el.getAttribute('transform')||'';
  for(let t of tx.matchAll(/([a-z]+)\s*\(([^)]*)\)/gi)){
   let a=(t[2].match(numbers)||[]).map(Number);
   switch(t[1]){
    case 'translate':m=m.translate(a[0],a[1]||0);break;
    case 'scale':m=m.scale(a[0],a[1]??a[0]);break;
    case 'rotate':m=m.translate(a[1]||0,a[2]||0).rotate(a[0]).translate(-a[1]||0,-a[2]||0);break;
    case 'matrix':m=m.multiply(new DOMMatrix(a));break;
    case 'skewX':m=m.skewX(a[0]);break;
    case 'skewY':m=m.skewY(a[0]);break;
    default:throw Error('Transformasi SVG belum didukung.')
   }
  }
  if(tag==='svg'||tag==='g'){for(const child of el.children)walk(child,m,style);return}
  let n=k=>parseFloat(el.getAttribute(k)||'0'),parts=[],a=[],z=true;
  if(tag==='ellipse'||tag==='circle')a=ellipse(n('cx'),n('cy'),n('rx')||n('r'),n('ry')||n('r'));
  else if(tag==='rect'){let x=n('x'),y=n('y'),w=n('width'),h=n('height');a=[pt(x,y),pt(x+w,y),pt(x+w,y+h),pt(x,y+h)]}
  else if(tag==='line'){a=[pt(n('x1'),n('y1')),pt(n('x2'),n('y2'))];z=false}
  else if(tag==='polygon'||tag==='polyline'){z=tag==='polygon';let ar=(el.getAttribute('points').match(numbers)||[]).map(Number);for(let j=0;j<ar.length;j+=2)a.push(pt(ar[j],ar[j+1]))}
  else if(tag==='path')parts=parseD(el.getAttribute('d')||'');
  else throw Error('SVG memuat '+tag+'. Ubah menjadi jalur vektor polos dahulu.');
  if(a.length)parts.push({a,z});
  if(!parts.length)return;
  let path={parts,f:validColor(style.fill),s:validColor(style.stroke),w:parseFloat(style['stroke-width'])};
  count+=parts.reduce((n,q)=>n+q.a.length,0);
  if(count>30000)throw Error('Maksimum 30.000 titik untuk satu impor.');
  transform([path],([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f],Math.sqrt(Math.abs(m.a*m.d-m.c*m.b)));
  paths.push(path);
 }
 let m=new DOMMatrix();
 if(physical){
  const v=(root.getAttribute('viewBox')?.match(numbers)||[]).map(Number);
  function physicalLength(a,def){let p=root.getAttribute(a);if(!p)return def*25.4/96;return parseFloat(p)*(/mm$/i.test(p)?1:/cm$/i.test(p)?10:/in$/i.test(p)?25.4:25.4/96)}
  if(v.length===4)m=m.scale(physicalLength('width',v[2])/v[2],physicalLength('height',v[3])/v[3]).translate(-v[0],-v[1]);
  else m=m.scale(25.4/96);
 }
 walk(root,m,{fill:'#000000',stroke:'none','stroke-width':'1'});
 if(!paths.length)throw Error('SVG tidak berisi jalur vektor.');
 return paths;
}
function svgPath(p,i=0){
 return '<path data-p="'+i+'" fill="'+p.f+'" fill-rule="evenodd" stroke="'+p.s+'" stroke-width="'+round(p.w)+'" d="'+pathD(p)+'"/>';
}
function thumb(paths,r=0){
 let {x,y,w,h,center:[cx,cy]}=bounds(paths),gap=Math.max(1.5,Math.max(w,h)*.11);
 return '<svg class="sample" xmlns="http://www.w3.org/2000/svg" viewBox="'+[x-gap,y-gap,w+2*gap,h+2*gap].join(' ')+'" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate('+r+' '+cx+' '+cy+')">'+paths.map(svgPath).join('')+'</g></svg>';
}
const catalogGroups=raw.directory.groups;
const builtin=raw.directory.rows.map((m,i)=>{
 let parsed;
 return {...m,angle:[-22,0,0,25,0,-20,0,-15][i]||0,
  get paths(){return parsed??=importGeometry(raw[m.file])}
 };
});
function fixed(id,name,paths,lock=false){return {id,name,paths,lock,hidden:false}}
function seedDoc(){
 const objects=[fixed('lace','Sulur dan isen',importGeometry(raw.Isen),true)];
 function add(j,x,y,d=0){let m=builtin[j];objects.push(fixed('seed'+objects.length,m.name,transform(clone(m.paths),p=>plus(spin([0,0],d)(p),[x,y]))))}
 for(let [x,y] of [[0,0],[200,0],[0,200],[200,200]])add(1,x,y);
 for(let [x,y] of [[0,100],[100,0],[200,100],[100,200]])add(2,x,y);
 [[50,50],[150,50],[150,150],[50,150]].forEach(([x,y],j)=>add(3,x,y,25+90*j));
 add(0,100,100,-22);
 return {name:'Cakra Saturnus',w:200,h:200,bg:'#10233B',step:10,base:'ceplok',anchors:[],objects};
}
