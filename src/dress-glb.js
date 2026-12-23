function dressBlob(canvas,mime){
 return new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(Error('Gagal membuat gambar.')),mime,.965))
}
async function dressGLB(model,tex,look){
 const g={asset:{version:'2.0',generator:'Altaira Studio 5'},scene:0,scenes:[{name:'Altaira Collection',nodes:[]}],nodes:[],meshes:[],materials:[],buffers:[],bufferViews:[],accessors:[]};
 const parts=[],ids=new Map();let offset=0;
 function view(bytes,target){
  const id=g.bufferViews.length,n=bytes.byteLength;
  g.bufferViews.push({buffer:0,byteOffset:offset,byteLength:n,target});
  const pad=(4-n%4)%4;
  parts.push(new Uint8Array(bytes.buffer,bytes.byteOffset,n),new Uint8Array(pad));offset+=n+pad;
  return id
 }
 function accessor(array,dim,pos=false){
  const a={bufferView:view(array,dim===1?34963:34962),componentType:dim===1?5123:5126,count:array.length/dim,type:['','SCALAR','VEC2','VEC3'][dim]};
  if(pos){
   a.min=[Infinity,Infinity,Infinity];a.max=[-Infinity,-Infinity,-Infinity];
   for(let k=0;k<array.length;k++){let j=k%3;a.min[j]=Math.min(a.min[j],array[k]);a.max[j]=Math.max(a.max[j],array[k])}
  }
  return g.accessors.push(a)-1
 }
 function material(rgb,finish){
  const key=(rgb||'pattern')+finish;
  if(ids.has(key))return ids.get(key);
  const metal=['metal','brass'].includes(finish),pbr={metallicFactor:metal?.64:0,roughnessFactor:metal?.33:.88};
  if(rgb)pbr.baseColorFactor=[...swatchValues(rgb).rgb.map(x=>x/255<=.04045?x/3294.6:((x/255+.055)/1.055)**2.4),1];
  else pbr.baseColorTexture={index:0};
  const id=g.materials.push({name:rgb||tex.name,pbrMetallicRoughness:pbr,doubleSided:true})-1;
  ids.set(key,id);return id
 }
 let usesTexture=false;
 for(const p of model.pieces){
  const {uv,rgb}=dressMaterial(p,look,tex);
  const positions=[],normals=[],coords=[],faces=[];
  for(const v of p.points){
   positions.push(v[0]/100,(model.hi-v[1])/100,v[2]/100);
   normals.push(v[6],-v[7],v[8]);coords.push(...uv(v[3],v[4]))
  }
  for(let j=0;j<p.triangles.length;j+=3){
   const a=p.triangles[j],b=p.triangles[j+1],c=p.triangles[j+2];
   faces.push(a,c,b)
  }
  const attr={POSITION:accessor(new Float32Array(positions),3,true),NORMAL:accessor(new Float32Array(normals),3)};
  if(!rgb){usesTexture=true;attr.TEXCOORD_0=accessor(new Float32Array(coords),2)}
  const primitive={attributes:attr,indices:accessor(new Uint16Array(faces),1),material:material(rgb,p.finish)};
  const name=sectionNames[p.part]||p.finish;
  g.scenes[0].nodes.push(g.nodes.length);
  g.nodes.push({name,mesh:g.meshes.length});g.meshes.push({name,primitives:[primitive]})
 }
 if(usesTexture){
  const data=await dressBlob(tex.canvas,'image/png');
  g.images=[{bufferView:view(new Uint8Array(await data.arrayBuffer())),mimeType:'image/png'}];
  g.textures=[{source:0,sampler:0}];g.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}]
 }
 g.buffers.push({byteLength:offset});
 let json=octets(JSON.stringify(g)),space=new Uint8Array((4-json.length%4)%4).fill(32);
 const len=json.length+space.length;
 const header=little([[4,0x46546c67],[4,2],[4,28+len+offset],[4,len],[4,0x4E4F534A]]);
 return new Blob([header,json,space,little([[4,offset],[4,0x004E4942]]),...parts],{type:'model/gltf-binary'})
}
async function dressPhoto(model,tex,l,kind,size=2048){
 const jpg=kind==='jpg',cfg={...l};
 if(cfg.backdrop==='transparent'&&jpg)cfg.backdrop='white';
 const src=drawDress(dressCanvas(1,1),model,tex,cfg,size*1.5,size*1.5);
 const out=dressCanvas(size,size);out.getContext('2d').drawImage(src,0,0,size,size);
 return dressBlob(out,jpg?'image/jpeg':'image/png')
}
async function dressPackage(model,tex,l){
 const entries=[];
 for(const [name,yaw] of [['Depan',0],['Samping',90],['Belakang',180],['Perspektif',l.yaw]]){
  const view=name==='Perspektif'?l:{...l,yaw,tilt:3,zoom:1};
  entries.push([name+'.png',new Uint8Array(await (await dressPhoto(model,tex,view,'png')).arrayBuffer())]);
  await new Promise(r=>setTimeout(r,10))
 }
 entries.push([model.type+'.glb',new Uint8Array(await (await dressGLB(model,tex,l)).arrayBuffer())]);
 entries.push(['Keterangan.txt',['Altaira Collection / Mockup 3D',attireList.find(a=>a[0]===model.type)[1],tex.name,'Sumber '+(tex.whole?'kain':'ubin')+' '+tex.w+' x '+tex.h+' cm','Model visual. Untuk produksi gunakan berkas dari Kain & Cetak.', 'Gunakan Simpan proyek di aplikasi untuk menyimpan desain yang dapat disunting.'].join('\r\n')]);
 return makeZip(entries)
}
