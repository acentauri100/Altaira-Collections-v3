"""Bundle an offline HTML from the checked-in local sources. Python 3.9+."""
import json, pathlib, re, base64
root=pathlib.Path(__file__).resolve().parent
def read(name): return (root/name).read_text(encoding='utf-8')
def js(obj): return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
sources=['geometry','svg','main','interface','canvas','events','files','catalog','colors','raster','trace','weave','loom-ui','fabric','production','fabric-ui','dress-mesh','dress-render','dress-glb','dress-ui','product-templates','product-render','product-ui','boot']
data={k.stem:k.read_text(encoding='utf-8') for k in sorted((root/'motif').glob('*.svg'))}
data['directory']=json.loads(read('koleksi/daftar.json'))
for k in (root/'koleksi').glob('*/*.svg'):
    data[k.stem]=k.read_text(encoding='utf-8')
assert len(data)==302 and all(m['file'] in data for m in data['directory']['rows'])
parts={'STYLE':read('src/style.css'),'ICONS':js(json.loads(read('src/icons.json'))),'SCRIPTS':'\n'.join(read('src/'+f+'.js') for f in sources),'ASSETS':js(data),'LICENSE':read('LICENSE-Lucide.txt').replace('--','- -')}
parts['STYLE']+='\n'+read('src/collection.css')
parts['STYLE']+='\n'+read('src/photo.css')+'\n'+read('src/loom.css')+'\n'+read('src/fabric.css')+'\n'+read('src/dress.css')
parts['PLATES']=js({p.stem:base64.b64encode(p.read_bytes()).decode('ascii') for p in sorted((root/'produk').glob('*.png'))})
parts['STYLE']+='\n'+read('src/product.css')
html=re.sub(r'/\*(\w+)\*/',lambda m:parts[m.group(1)],read('src/template.html'))
(root/'index.html').write_text(html,encoding='utf-8')
print('index.html', (root/'index.html').stat().st_size,'bytes')
