"""Generate 292 new motifs and index them alongside the eight original masters."""
from pathlib import Path
import json, csv
from langit import sun,moon,planet,galaxy,comet
from falak import constellation,falak
from ragam import ornament,isen,trim
from bentuk import Pen
folder=Path(__file__).resolve().parent
groups=[
('Matahari & bintang',30,sun,'surya mentari matahari bintang sinar cahaya korona lintang','''Surya Teratai|Surya Seruni|Surya Enam Daun|Surya Jala|Surya Semburat
Api Fajar|Nyala Pusaran|Nyala Mahkota|Pijar Lima|Obor Surya
Bintang Fajar|Bintang Panca|Bintang Enam|Bintang Delapan|Roda Lintang
Sinar Melati|Cincin Tujuh|Lingkar Pijar|Roda Lima|Kelopak Cahaya
Korona Delapan|Korona Dua Belas|Korona Enam|Korona Sepuluh|Korona Panjang
Lintang Utara|Lintang Seroja|Lintang Senja|Lintang Gemilang'''),
('Bulan & fase',25,moon,'bulan sabit fase lunar hilal purnama','''Sabit Mentari|Sabit Dini|Sabit Rebah|Sabit Selatan|Sabit Mahkota|Sabit Timur
Bulan Tumbuh|Bulan Redup|Bulan Tirus|Bulan Separuh|Bulan Susut|Bulan Tua
Tiga Hilal|Empat Hilal|Lima Hilal|Enam Hilal|Tujuh Hilal|Delapan Hilal
Rembulan Mekar|Bulan Tangkai|Bulan Wangi|Rembulan Soga|Sabit Bersemi|Rembulan Awan'''),
('Planet & satelit',40,planet,'planet satelit tata surya dunia orbit eksoplanet','''Merkurius|Kawah Bulan|Mars Berbatu|Io Berpendar|Batu Ganimede
Saturnus Landai|Uranus Cincin|Gelang Neptunus|Gelang Awan|Saturnus Senja
Dua Pengiring|Tiga Pengiring|Orbit Galilea|Orbit Lima|Orbit Enam
Bumi Khatulistiwa|Benua Fajar|Samudra Biru|Pesisir Mars|Benua Senja
Globe Tropis|Globe Meridian|Garis Bumi|Globe Senja|Garis Kutub
Tri Satelit|Sekar Orbit|Planet Bermahkota|Satelit Mekar|Tujuh Pengawal
Bumi dan Bulan|Mars dan Phobos|Jupiter dan Io|Neptunus dan Triton|Pluto dan Charon
Sabuk Jupiter|Awan Venus|Badai Raksasa|Planet Lembayung'''),
('Galaksi & nebula',25,galaxy,'nebula galaksi spiral pusaran kabut kosmik bima sakti','''Spiral Kembar|Spiral Tiga Lengan|Pusaran Empat|Pusaran Lima|Pusaran Enam|Spiral Delapan
Galaksi Cakram|Cakram Fajar|Galaksi Tepian|Galaksi Lensa|Cakram Biru|Cakram Senja
Nebula Seruni|Nebula Berlapis|Nebula Mekar|Nebula Gelombang|Nebula Karang|Nebula Sekar
Nebula Sayap|Nebula Pita|Nebula Kupu|Nebula Jam Pasir|Nebula Layang|Nebula Kembar'''),
('Komet & asteroid',20,comet,'komet asteroid meteor meteorit batuan ekor','''Komet Fajar|Komet Ganda|Ekor Terbelah|Ekor Lintang|Komet Jingga
Hujan Meteor|Luncur Api|Meteor Timur|Tiga Lintasan|Pijar Serentak
Sabuk Asteroid|Awan Batuan|Gugus Enam|Debu Pengorbit|Gugus Delapan
Komet Melengkung|Ekor Sapu|Komet Buluh|Ekor Perak'''),
('Rasi bintang',30,constellation,'rasi bintang konstelasi gugus peta langit imajinatif','''Orion|Biduk|Salib Selatan|Skorpio|Kursi Kasiopeia
Mahkota Utara|Burung Bangau|Lira|Singa Langit|Elang Terbang
Rusa Malam|Piala Langit|Sayap Timur|Rasi Pancing|Sayap Layang
Layar Selatan|Ikan Kembar|Naga Laut|Perahu Bintang|Kuda Laut
Panah Langit|Rasi Perisai|Kupu Langit|Bukit Kembar|Timbangan
Kura Langit|Rasi Anggrek|Gunung Bintang|Burung Merak'''),
('Instrumen falak',20,falak,'instrumen astronomi falak alat pengamatan langit','''Astrolab Rete|Astrolab Sekar|Astrolab Lintang|Kompas Delapan|Kompas Dua Belas
Bola Meridian|Jam Bintang|Kompas Kiblat|Rubu Mujayyab|Kuadran Sudut
Kuadran Bidik|Teleskop Refraktor|Teleskop Pencari|Antena Radio|Jam Matahari
Kubah Observatorium|Bola Armiler|Jam Pasir|Piringan Transit|Teropong Binokular'''),
('Ornamen batik',40,ornament,'ornamen batik hias ceplok flora sekar','''Kawung Empat|Kawung Lima|Kawung Enam|Kawung Delapan|Kawung Sepuluh|Kawung Mekar
Ceplok Intan|Ceplok Panca|Ceplok Madya|Ceplok Surya|Ceplok Sari|Ceplok Kencana
Teratai Empat|Teratai Daun|Melati Bulan|Seruni Langit|Seruni Sore|Padma Mekar
Sulur Kiri|Sulur Tumbuh|Sulur Kanan|Sulur Melati|Sulur Jati|Sulur Teduh
Sekar Tanjung|Sekar Ukel|Sekar Candra|Sekar Gulung|Sekar Delapan|Sekar Ikal
Lereng Daun|Lereng Pucuk|Lereng Intan|Lereng Jati|Lereng Padi|Lereng Ikal
Kuncup Ukel|Kuncup Kembar'''),
('Isen-isen',50,isen,'isen isian pengisi detail cecek titik garis','''Cecek Rapat|Cecek Belah|Cecek Berselang|Cecek Kelopak|Cecek Silang
Cecek Enam|Cecek Pitu|Cecek Delapan|Cecek Sepuluh|Cecek Roda
Sawut Lurus|Sawut Sirip|Sawut Ombak|Sawut Kipas|Cecek Sawut
Ukel Mini|Bintang Titik|Mata Air|Intan Titik|Lintas Cecek
Sisik Polos|Sisik Melik|Sisik Ganda|Sisik Sirip|Sisik Bintang
Pancar Lima|Pancar Enam|Pancar Tujuh|Pancar Delapan|Pancar Sembilan
Pucuk Empat|Daun Mata|Pucuk Intan|Daun Ranting|Daun Sari
Pusaran Cecek|Putar Kecil|Putar Rapat|Pilin Cahaya|Pilin Panjang
Gigi Garis|Biji Padi|Sawut Miring|Titik Silang|Intan Kecil
Ukel Tiga|Ukel Empat|Ukel Lima|Ukel Enam|Ukel Tujuh'''),
('Pinggiran kain',20,trim,'tepi pinggiran bingkai border pita garis lis','''Tumpal Daun|Tumpal Padi|Tumpal Intan|Tumpal Sirip|Tumpal Sari
Pita Bintang|Pita Ukel|Pita Surya|Pita Gelung|Pita Sinar
Lis Sekar|Lis Soga|Lis Intan|Lis Matahari|Lis Lintang
Sulur Ombak|Ombak Daun|Ombak Intan|Sulur Air|Ombak Tunas''')]
def generate():
    rows=[]
    def add(i,n,g,file):
        rows.append(dict(code='M'+str(i).zfill(2),name=n,cat=groups[g][0],file=file.stem,group=g))
    for i,(file,g) in enumerate(zip(sorted((folder.parent/'motif').glob('ALT-*.svg')),[2,7,7,1,0,4,5,3]),1):
        add(i,file.stem.split('_',1)[1].replace('_',' '),g,file)
    for g,(label,count,fn,keys,names) in enumerate(groups):
        group=folder/('%02d_'%(g+1)+label.replace(' & ','_').replace(' ','_'))
        group.mkdir(exist_ok=True)
        for j,name in enumerate(names.replace('\n','|').split('|')):
            i=len(rows)+1
            code='ALT-M'+str(i).zfill(2)
            p=Pen();fn(p,j)
            box=[(80,80),(80,80),(84,84),(84,84),(96,84),(80,80),(84,84),(80,80),(36,36),(98,34)][g]
            s=p.svg(code+' '+name,box)
            file=group/(code+'_'+name.replace(' ','_')+'.svg')
            file.write_text(s,encoding='utf-8')
            add(i,name,g,file)
        assert sum(v['group']==g for v in rows)==count,(g,count)
    assert len(rows)==len(set(a['name'] for a in rows))==300
    (folder/'daftar.json').write_text(json.dumps(dict(rows=rows,groups=[dict(label=g[0],count=g[1],keys=g[3]) for g in groups]),ensure_ascii=False,indent=1),encoding='utf-8')
    with open(folder/'Indeks.csv','w',encoding='utf-8-sig',newline='') as stream:
        w=csv.writer(stream);w.writerow(['Kode','Nama','Kategori','SVG'])
        for m in rows:w.writerow([m['code'],m['name'],m['cat'],m['file']+'.svg'])
    print('Motif:',len(rows))
if __name__=='__main__':generate()
