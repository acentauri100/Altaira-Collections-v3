# Altaira Collection · Studio Batik

Fase V, versi 5.1.0. Editor vektor berbahasa Indonesia untuk menggambar motif, menyusun pola batik berulang, menyiapkan kain untuk percetakan, dan meninjau motif pada 24 model 3D. Aplikasi, generator motif, 300 motif bawaan, dan seluruh ekspor berjalan di peramban PC secara offline.

## Cara membuka

Ekstrak ZIP, lalu klik dua kali **index.html** dengan Google Chrome atau Microsoft Edge versi desktop. Tidak perlu memasang paket, membuat akun, menyambung ke internet, atau menjalankan server. Salinan HTML tunggal berisi seluruh fungsi yang sama. Gunakan satu lokasi dan profil peramban tetap untuk pekerjaan sehari-hari.

Di Windows, **Start-Altaira.bat** membuka HTML lokal di peramban bawaan. Untuk alamat lokal tetap, jalankan `python server_lokal.py` dengan Python 3.9+ dari folder aplikasi. Buka [Studio lokal](http://127.0.0.1:8080/) selama program aktif. Server hanya menyajikan halaman aplikasi di komputer ini. Tekan Ctrl+C untuk menutupnya. Berkas HTML dan alamat lokal menggunakan tempat penyimpanan peramban yang berbeda. Gunakan **Simpan proyek** saat berpindah.

## Foto Produk

Tekan **U** atau klik **Foto Produk** untuk membuka studio foto. Untuk langsung memuat tata letak kain termasuk bingkai, masuk ke **Kain & Cetak** dan pilih **Foto Produk**. Lembar aktif, susunan yang disimpan, contoh pola dan gambar unggahan tersedia sebagai sumber desain.

1. Pilih satu dari 24 template. Klik **Foto awal** untuk membandingkan dengan produk putih. Thumbnail di kiri menampilkan gambar dasar. Tanda centang menentukan produk yang masuk ke ZIP.
2. Pilih **Batik berulang** untuk menutup kain, **Satu gambar** untuk motif tunggal, atau **Warna polos**. Unggah desain PNG transparan jika motif tunggal tidak memerlukan latar persegi. Anda juga dapat menyeret gambar desain dari komputer ke panel tengah.
3. Seret pada gambar untuk menggeser motif. Skala dan geseran bersifat visual. Angka X dan Y menyatakan persentase bidang foto. Atur arah dan sesuaikan cahaya, bayangan, serta pengaruh lipatan. Pada model yang didukung, pilih aksen atau lengan polos lalu tentukan warnanya. Area kerah, manset, dan detail lainnya disesuaikan per template.
4. Untuk memakai foto sendiri, unggah JPG, WebP atau PNG. Pilih **Ikuti transparansi PNG** bila produk sudah terpisah dari latar. Pada foto kain putih berlatar gelap, pilih **Kain terang** dan sesuaikan ambang. Untuk foto kompleks, pilih **Tandai manual** lalu beri sapuan **Tambah** pada bidang kain. **Hapus** mengembalikan tampilan foto asli. Gunakan ikon tangan untuk kembali menggeser motif. Lepas centang pada **Lihat area yang diberi motif** untuk memeriksa hasil. Periksa area tangan, wajah, dan latar pada foto orang. Tinggi foto dalam cm mengatur kepadatan pola. Latar asli tetap terlihat jika foto sumber tidak memiliki transparansi.
5. Ekspor gambar yang aktif lewat PNG atau JPG. Pilihan 1080, 1500, dan 2048 piksel berlaku untuk sisi persegi gambar. Untuk menghasilkan beberapa PNG sekaligus, centang produk yang diperlukan dan pilih ZIP. Setelan yang sama dipakai untuk seluruh pilihan. Tampilan foto awal dan warna penanda masker tidak ikut diekspor.
6. Klik **Simpan proyek** untuk menyimpan satu konfigurasi foto beserta motif, satu desain unggahan dan satu foto unggahan jika ada. File proyek berisi katalog pribadi dan gambar unggahan. Pilih JPG atau PNG untuk membagikan hasil saja. Cadangkan setiap versi sebagai proyek terpisah jika ingin mencoba beberapa foto. Foto berukuran besar dapat melebihi kapasitas penyimpanan otomatis peramban.

### Sumber dan batas penggunaan

Konsep produk putih, warna dasar, lapisan desain, cahaya, bayangan, serta ekspor beberapa model terinspirasi oleh [Custom Mockup Generator karya Raj Srikar](https://github.com/Raj-Srikar/Custom-Mockup-Generator). Implementasi Altaira ditulis untuk Canvas lokal. Seluruh template putih dibuat dengan AI untuk paket ini. Berkas sumber di folder **produk/** berisi enam lembar, masing-masing dengan empat template. Tidak ada koneksi ke Photopea, impor PSD, atau pengunggahan foto ke layanan eksternal.

Foto Produk adalah visualisasi statis. Ukuran ekspor menyatakan resolusi akhir. Foto dasar dan detail lipatan berasal dari potongan gambar dengan lebar sekitar 627 piksel. Periksa batas motif pada bagian kecil dan jahitan. Untuk sudut pandang lain, gunakan **Mockup 3D**. Bentuk, posisi dan pilihan model pada kedua mode dapat berbeda. Tombol pindah ke 3D memakai padanan model dan sumber pola untuk desain vektor yang didukung. Tampilan 3D memiliki pengaturan sendiri. Gunakan **Kain & Cetak** untuk ukuran cetak sebenarnya.

## Mockup 3D

1. Tekan **J** atau pilih **Mockup 3D**. Pilih **Lembar aktif** untuk memakai hasil suntingan terbaru. Pilih **Kain & Cetak** untuk memakai tata letak kain jadi yang telah diatur. Pilihan lain meliputi enam contoh dan susunan yang tersimpan di katalog. Dari dialog **Kain & Cetak**, tombol **Lihat 3D** langsung memuat kain saat ini.
2. Pilih model di sebelah kiri. Seret untuk memutar dan memiringkan. Gulir untuk memperbesar. Tombol **360°** memutar tampilan otomatis. Pilih Depan, Serong, Samping, atau Belakang untuk membandingkan sisi yang berbeda.
3. Klik bagian pada gambar atau pilih **Bagian model**. Ubah skala, putaran, dan geseran dalam cm. Pilih **Motif & aksen** untuk detail kontras, **Motif penuh** agar motif ikut menutup aksen, atau **Warna polos**. Warna aksen dapat diganti dari panel kanan. Klik **Atur ulang** untuk mengembalikan bagian tersebut ke pengaturan umum. **Samakan semua** menyalin pengaturan bagian terpilih ke seluruh model dan menghapus pengaturan khusus sebelumnya.
4. Setiap proyek menyimpan satu tampilan 3D. Saat berganti model, bagian yang namanya sama memakai pengaturan yang sama. Gunakan **Simpan proyek** untuk membuat berkas terpisah sebelum mengganti desain. Perubahan di panel 3D hanya memengaruhi pratinjau dan ekspor 3D. Untuk mencetak, ubah desain asli lewat kanvas dan **Kain & Cetak**.
5. Unduh **PNG** untuk gambar persegi termasuk pilihan transparan. **JPG** menggunakan latar putih jika transparan dipilih. Keduanya 2048 × 2048 px. **Model GLB** menyertakan geometri dan tekstur yang digunakan, dalam koordinat meter. Pencahayaan mengikuti penampil 3D. **Paket 3D ZIP** memuat GLB, keterangan, dan PNG depan, samping, belakang, serta sudut aktif. File proyek disimpan terpisah agar katalog pribadi tidak ikut dibagikan dengan paket pratinjau.

Untuk berlatih, buka **Berkas → Buka proyek** dan pilih salah satu berkas di **contoh/mockup/**. Buka **Mockup 3D**. Pada contoh kemeja Cakra Saturnus, motif lengan kiri berputar 47° dengan skala 135%. Pada contoh hijab Pendar Andromeda, lihat hubungan sumber kain 115 × 115 cm dengan posisi motif di kerudung.

### Batas pratinjau

Model dibuat secara parametrik untuk memperkirakan tampilan pola. Posisi motif dapat berubah pada jahitan, lekukan, dan lipatan. Mode kain mengambil tekstur dari bagian tengah kain jadi tanpa kelim dan bleed, lalu mengulangnya bila melewati tepi. Geser untuk memeriksa pinggiran. Skala material dalam cm adalah pendekatan visual. Ukuran tubuh, konsumsi kain, simulasi fisik bahan, dan pola potong penjahit perlu ditentukan terpisah. Gunakan berkas produksi dari **Kain & Cetak** dan periksa sampel nyata sebelum produksi.

## Kain dan cetak

Klik **Kain & Cetak** di bagian atas atau tekan **K** dari kanvas. Dari **Susun Pola**, gunakan **Ke kain** untuk mencoba susunan tanpa mengganti lembar aktif. Di dalam dialog kain, pilih **Sumber pola** untuk berganti antara lembar aktif, contoh, dan kombinasi yang tersimpan. Bila sumbernya berupa susunan, pengaturan kain menyimpan salinan susunan tersebut. Pilih **Lembar aktif** jika ingin memakai perubahan manual terbaru pada kanvas.

1. Pilih ukuran jadi atau isi ukuran khusus 5–500 cm. Lebar adalah arah mendatar dan panjang adalah arah tegak. **Tukar lebar dan panjang** mengubah orientasi bidang. **Putaran** mengubah arah motif di dalamnya.
2. Atur skala, posisi awal dan pergeseran. **Ukuran asli × skala** mempertahankan ukuran ubin pada 100%. **Pas lebar bidang** atau **Pas panjang bidang** menyesuaikan skala secara proporsional ke jumlah ubin bulat terdekat pada satu arah. Geseran tambahan bisa memotong ubin di tepi. Angka **Ubin utuh** mengecualikan ubin yang terpotong.
3. Pilih sisi bingkai, lebar, salah satu dari 20 motif pinggiran atau warna polos, dan motif sudut. Bingkai masuk dalam ukuran jadi. Motif pinggiran dibagi merata sepanjang tiap sisi. Sudut digunakan hanya di pertemuan dua sisi aktif.
4. Isi tambahan kelim, bleed, dan batas aman dalam **mm per sisi** sesuai kebutuhan percetakan. Kelim dan bleed awalnya 0 mm. Ukuran potong adalah ukuran jadi ditambah dua kali kelim pada setiap dimensi. Ukuran cetak adalah ukuran potong ditambah dua kali bleed. Di sisi berbingkai, bagian tambahan memakai warna latar bingkai. Di sisi terbuka, pola diteruskan. Batas aman adalah panduan di dalam ukuran jadi dan tidak mengubah gambar.
5. Klik **Ubin** dan **Panduan** untuk menampilkan garis bantu. Perbesar dengan **+**, geser pratinjau, lalu klik angka pembesaran untuk kembali. Garis panduan tidak ikut dicetak. Periksa sambungan, arah motif, batas potong, dan jarak motif penting dari tepi.
6. Buka **Periksa cetak**. Angka garis tertipis dihitung dari tebal goresan yang ditentukan pada jalur. Pemeriksaan ini tidak mengukur lebar bidang isi, celah, atau kemampuan mesin tertentu. Peringatan garis di bawah 0,2 mm hanyalah pengingat untuk menguji bahan. Perubahan ukuran karena susut kain perlu dikonfirmasi terpisah.
7. Klik **Simpan proyek** untuk mengunduh cadangan lengkap. Saat membuka kembali proyek dari **Berkas → Buka proyek**, tekan **K** untuk melihat kainnya. Menutup dialog dengan pengaturan valid juga mempertahankan perubahan pada lembar aktif. Simpan proyek sebelum mengganti lembar.

### Hasil ekspor

| Pilihan | Isi dan cara penggunaan |
| --- | --- |
| PDF vektor | Satu halaman skala 1:1. Ukuran halaman mencakup tambahan cetak dan TrimBox menunjukkan ukuran potong. Gunakan 100% tanpa penyesuaian otomatis. |
| SVG vektor | Bidang berukuran fisik dalam mm. Pengulangan memakai referensi vektor dan pemotongan. Untuk menyunting di Altaira, buka proyek JSON. |
| PNG atau TIFF | Gambar RGB dengan ukuran piksel dan metadata resolusi. Pilihan 72, 150, 200, 300, dan 600 ppi. TIFF dikompresi tanpa kehilangan data. Latar transparan pada lembar diisi putih pada keluaran kain. |
| Sampel 1:1 | PDF cuplikan tengah kain maksimal 20 × 20 cm. Jika ukuran jadi lebih kecil, potongan mengikuti dimensi yang tersedia. |
| Acuan warna | SVG terpisah berisi warna, HEX, RGB dan estimasi CMYK tanpa profil ICC. Periksa tampilan warna lewat sampel fisik. |
| Paket cetak ZIP | Kain.pdf, Kain.svg, Sampel_1banding1.pdf, Acuan_Warna.svg dan Spesifikasi.txt. PNG, TIFF, serta proyek pribadi diunduh terpisah. |

Resolusi hanya berlaku untuk raster. Pembulatan piksel mengikuti ukuran cetak dan ppi. Batas aplikasi untuk raster adalah 500 megapiksel dan lebar maksimum 30.000 piksel. Turunkan ppi atau pilih PDF vektor bila ukuran terlalu besar. Untuk komposisi yang sangat padat, naikkan skala ubin atau sederhanakan isi ubin.

### Ukuran awal

| Jenis | Lebar × panjang dalam cm |
| --- | --- |
| Kain batik | 120 × 240, 115 × 200, 115 × 250 |
| Kemeja | 150 × 200, 150 × 250 |
| Hijab | 115 × 115, 130 × 130 |
| Pashmina dan scarf | 75 × 200, 90 × 90 |
| Sarung dan selendang | 110 × 220, 55 × 200 |
| Sampel | 30 × 30 |

Ukuran tersebut adalah contoh yang dapat diubah. Di **contoh/produksi/** tersedia dua proyek mandiri. **Cakra Saturnus** memakai 72 ubin pada kain 120 × 240 cm. **Pendar Andromeda** memakai 25 ubin pada hijab 115 × 115 cm dengan bingkai 7,5 cm di keempat sisi. Buka **Proyek.altaira.json** dari aplikasi atau lihat isi subfolder **Cetak/**. Untuk hasil kain, pilih salah satu master Kain.pdf atau Kain.svg. Proyek dan panduan tidak perlu dikirim ke percetakan.

## Susun Pola dalam lima langkah

1. Klik **Susun Pola** di atas kanvas atau tekan **W**. Buka menu **Contoh pola** untuk mencoba salah satu dari enam pola. Contoh awal memakai ubin 20 × 20 cm. Satu ubin adalah satu bidang yang diulang ke kiri, kanan, atas, dan bawah.
2. Klik **Motif utama**, **Pendamping**, **Penghubung**, atau **Isen-isen**, lalu **Ganti motif**. Pilih dari katalog bawaan, favorit, koleksi pribadi, atau objek pada lembar aktif. Untuk memakai gambar nebula, buat dan simpan motif dari gambar terlebih dahulu. Di pemilih motif, pilih **Milik saya**.
3. Sesuaikan **Ukuran**, **Sudut**, **Geser X**, dan **Geser Y**. Ukuran dihitung dari sisi terpendek sel sebelum rotasi. Geser pratinjau untuk memindahkan semua salinan unsur aktif. Ikon mata menyembunyikan unsur tambahan. Coba **Kerapatan isen** dari renggang sampai penuh.
4. Pilih tata letak dan ubah lebar serta tinggi ubin dalam cm. Pilih satu dari enam palet, sunting kotak warna atau ketik enam digit HEX. **Pakai warna asli motif** mempertahankan warna sumber sambil tetap mengizinkan perubahan latar. **Variasi** mempertahankan motif utama lalu mencoba pola, palet, dan unsur tambahan lain.
5. Bandingkan tampilan **1 × 1**, **3 × 3** dan **5 × 5**. Nyalakan **Garis ubin** untuk menilai sambungan. Kotak pratinjau dan garis bantu tidak ikut diekspor. Periksa tabrakan antarunsur secara visual karena perubahan ukuran dan posisi bebas dapat membuat motif bertumpuk.

| Tata letak | Susunan dalam satu ubin | Contoh |
| --- | --- | --- |
| Ceplok | Pusat tunggal dengan penghubung pada tepi | Pendar Andromeda |
| Bata | Baris kedua bergeser setengah sel | Taman Nebula |
| Geser turun | Kolom kedua turun setengah sel | Rasi Pesisir |
| Cermin | Empat sel yang saling mencerminkan | Kawung Gerhana |
| Lereng | Arah diagonal dengan sudut bergantian | Lintasan Komet |
| Orbit | Delapan pendamping mengelilingi pusat | Orbit Saturnus |

### Simpan, terapkan, atau ekspor

- **Simpan kombinasi** menambahkan entri pada **Milik saya → Kombinasi**. Motif sumber tetap utuh. Klik entri untuk menambah gabungan objek tanpa latar. Untuk memulihkan ubin lengkap dengan latar dan semua pengaturan, buka **Berkas → Jelajahi katalog → Milik saya**, pilih kombinasi lalu **Sunting pola**. Simpan ulang untuk membuat versi terpisah.
- **Terapkan ke lembar** mengganti isi kanvas dan membuat setiap motif dapat disunting. Simpan pekerjaan lama dengan Ctrl+S sebelum mengganti lembar. Ctrl+Z membatalkan penerapan selama sesi ini. Pengubahan manual pada kanvas tersimpan di proyek. Jika membuka Susun Pola kembali, pengaturan pembuat pola berasal dari susunan awal sebelum penyuntingan manual. Menerapkan ulang akan mengganti hasil manual.
- **SVG satu ubin** menyimpan ukuran fisik dari pengaturan Susun Pola tanpa garis bantu. **Unduh acuan warna** menyimpan kartu warna terpisah. Setelah mengedit di kanvas, gunakan **Ekspor SVG** dan **Berkas → Acuan warna lembar** agar hasil mencakup perubahan terakhir.
- Tekan **Ctrl+S** dari kanvas untuk mengunduh proyek lengkap dan katalog. Gunakan berkas proyek untuk melanjutkan penyuntingan. SVG ditujukan untuk menyalurkan gambar ke aplikasi vektor atau pencetakan. Simpan cadangan sebelum menutup, terutama untuk susunan yang banyak titiknya.

Dalam paket ZIP, buka **contoh/pola/** untuk enam SVG ukuran 20 × 20 cm dan enam kartu warna. Buka **Berkas → Gabung katalog** dan pilih **Kombinasi_Altaira.json** bila ingin menaruh keenam kombinasi di katalog pribadi sekaligus. Seluruh contoh juga tersedia di menu **Contoh pola** dalam aplikasi.

## Membuat motif dari foto

1. Klik **Gambar ke Motif** di atas katalog. Coba simulasi galaksi spiral yang tersedia atau klik **Pilih gambar** dan buka foto dari PC. Anda juga dapat menyeret satu berkas JPG, PNG, atau WebP ke jendela. Gunakan gambar hingga 25 MB dan 50 megapiksel.
2. Pilih gaya sesuai hasil yang Anda inginkan. Bandingkan gambar sumber di kiri dengan motif vektor di kanan.

| Gaya | Hasil dan pengaturan |
| --- | --- |
| Ornamen batik | Kontur berlapis dengan palet Angkasa, Sogan, Nila, atau Lembayung. Atur kerapatan cecek hingga 0 untuk meniadakannya. Isen kembang bintang dapat dimatikan. Jika aktif, letaknya mengikuti bagian terang yang cukup lapang. |
| Bidang warna | Mengambil hingga enam warna dari gambar. Cocok untuk mempertahankan warna nebula. |
| Siluet | Membentuk satu bidang warna. Cocok untuk membuat pola dasar dan menelusuri sketsa. |

3. Mulai dengan **Batas latar** 19%. Turunkan bila kabut nebula menghilang, atau naikkan bila terlalu banyak langit gelap ikut terbawa. Pada 0%, semua piksel yang cukup legap ikut dihitung. Untuk tinta hitam di atas kertas putih, centang **Objek gelap di latar terang**. Turunkan **Detail kontur** untuk mengurangi jumlah titik.
4. Beri nama dan tentukan sisi terpanjang motif dalam cm. Ukuran ini dihitung dari bentuk, di luar tebal garis. Tombol **Latar** hanya mengubah latar pratinjau. Arahkan penunjuk ke bulatan warna untuk melihat kode HEX.
5. Klik **Simpan ke katalog** untuk menyimpan di **Milik saya → Dari gambar**. Klik motif yang tersimpan untuk menambahkannya ke lembar. Gunakan **Tambah ke lembar** bila ingin langsung menyunting tanpa membuat entri katalog. Motif yang terlalu besar akan diperkecil agar muat.
6. Pilih motif dan tekan **Ctrl+Shift+G** untuk memisahkan jalur warna. Satu jalur dapat berisi beberapa kontur. Gunakan **N** untuk merapikan lengkungan. Untuk membuat variasi, pilih semua bagian yang diinginkan lalu simpan lagi ke katalog dengan nama baru.

Gambar diproses di perangkat. Katalog menyimpan bentuk dan warna vektor. Foto sumber tidak disertakan. Simpan gambar asli jika ingin mengolahnya lagi dari awal. Detail kecil, bintang redup, dan gradasi dapat hilang saat gambar disederhanakan.

## Contoh galaksi, ukuran, dan warna

Folder **contoh/** memuat **Pusaran_Galaksi.svg** beserta **Pusaran_Galaksi_Acuan_Warna.svg**. Contoh ini dibuat dari simulasi spiral bawaan. Sisi terpanjang motif 8 cm, dengan lima warna dan 13 jalur yang dapat disunting.

- **Unduh SVG** menyimpan motif mandiri dengan tepi minimal 1 mm untuk melindungi garis luar. Impor kembali berkas motif ke editor melalui **Berkas → Impor SVG**.
- **Acuan warna** mengunduh lembar terpisah berisi pratinjau, ukuran, sampel, penggunaan warna, HEX, RGB, dan perkiraan CMYK tanpa profil ICC. Tombol ini tersedia di generator dan tampilan katalog lengkap. Untuk semua lapisan yang ditampilkan beserta latar, pilih **Berkas → Acuan warna lembar**.
- **Ekspor SVG** memakai ukuran halaman yang telah ditentukan. Periksa skala 100%, ketebalan garis, diameter cecek, sambungan, serta warna pada sampel kain dan tinta yang dipilih sebelum produksi.

## Katalog dan perpindahan dari Fase I sampai IV

Buka **Berkas → Jelajahi katalog** atau klik ikon perluas di samping judul katalog. Cari lewat nama, tema, atau kode seperti **M01**. Tandai favorit dengan ikon hati. Pilih satu objek pada lembar sebelum menjelajah untuk menggantinya dengan motif lain di posisi pusat yang sama. Di **Milik saya**, buka **Nama dan kategori** untuk mengatur koleksi sendiri.

Katalog berisi 300 rancangan vektor, termasuk variasi dalam keluarga motif yang sama. Bentuk rasi bersifat dekoratif. Daftar lengkap ada di **koleksi/Indeks.csv**.

| Kategori | Jumlah | Kategori | Jumlah |
| --- | ---: | --- | ---: |
| Matahari dan bintang | 30 | Rasi bintang | 30 |
| Bulan dan fase | 25 | Instrumen falak | 20 |
| Planet dan satelit | 40 | Ornamen batik | 40 |
| Galaksi dan nebula | 25 | Isen-isen | 50 |
| Komet dan asteroid | 20 | Pinggiran kain | 20 |

Untuk pindah dari Fase I, II, III, atau IV, buka versi lama dan unduh proyek dengan **Ctrl+S**. Di Fase V, pilih **Berkas → Buka proyek** untuk memuat lembar lama dan motifnya. Pilih **Berkas → Gabung katalog** untuk mengambil motif pribadi saja tanpa mengganti lembar aktif. **Berkas → Unduh katalog pribadi** menyimpan motif sendiri dan tanda favorit ke berkas JSON. Simpan cadangan sebelum berpindah perangkat.

## Menggambar di lembar kerja

1. Saat pertama dibuka, editor menampilkan Cakra Saturnus. Tekan **T** untuk melihat tumpuan dan **G** untuk kisi. Tekan **R** untuk melihat sambungan 3 × 3, lalu tekan lagi untuk kembali.
2. Buka **Berkas → Lembar baru**. Misalnya, pilih 20 × 20 cm dan latar putih. Gunakan **Tumpuan pola** di sisi kanan. Untuk menambahkan tumpuan sendiri, gunakan **A**. Geser titik untuk memindahkannya atau klik dua kali untuk menghapusnya. Magnet mengikuti kisi atau tumpuan yang terlihat. Tahan Alt untuk melepas lekatan sementara.
3. Pilih **Pena Bézier (P)**. Buat sebuah kelopak dengan empat titik. Klik sisi kiri, tarik titik atas ke kanan, klik sisi kanan, lalu tarik titik bawah ke kiri. Klik titik awal untuk menutup bentuk. Untuk kurva terbuka, tekan Enter.
4. Tekan **N**, pilih jalur dan geser salah satu titik. Tarik tuas untuk memperbaiki lengkungan, atau tahan Alt untuk menggerakkan satu tuas saja. Klik dua kali pada garis untuk menambah titik. Pilih tombol **Haluskan titik** untuk memberi tuas pada titik sudut.
5. Tekan **V** dan pilih kelopak. Klik warna pada palet untuk isian atau Shift+klik untuk garis. Di **Properti objek**, atur posisi pusat X dan Y serta lebar dan tinggi dalam cm. Ketebalan garis menggunakan mm. Putar dengan menarik titik di atas kotak seleksi atau melalui tombol Putar.
6. Klik **Simpan ke katalog**, beri nama, lalu buka **Milik saya**. Seret motif itu ke titik tumpu lembar berikutnya. Setiap penempatan berupa salinan mandiri. Pilih beberapa objek dengan Shift+klik untuk menyimpan satu komposisi sebagai motif baru.
7. Klik **Simpan** atau **Ctrl+S** untuk mengunduh proyek beserta katalog pribadi. Gunakan **Berkas → Buka proyek** untuk memulihkannya. Gunakan **Ekspor SVG** untuk gambar cetak.

## Alat dan pintasan

| Tombol | Fungsi |
| --- | --- |
| V, N | Pemilihan objek dan pengubahan titik |
| P, B, L | Pena Bézier, pensil bebas, garis |
| F, E, S, C | Persegi panjang, elips, bintang, cecek |
| Shift sambil menggambar | Buat persegi, lingkaran atau garis dengan sudut terbatas |
| A, T, G, M | Titik bebas, tumpuan, kisi, magnet |
| W | Buka Susun Pola |
| K | Buka Kain & Cetak |
| U | Buka Foto Produk |
| J | Buka Mockup 3D |
| H atau tahan Spasi | Geser kanvas |
| Gulir, 0 | Perbesar di lokasi penunjuk, atau paskan halaman |
| Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+D | Pilih semua yang terbuka, salin, tempel, duplikasi |
| Ctrl+G, Ctrl+Shift+G | Kelompokkan pilihan, pisahkan menjadi jalur individual |
| Panah, Shift+panah | Geser 0,5 mm atau 5 mm |
| Ctrl+Z, Ctrl+Y | Urungkan atau ulangi perubahan pada lembar |
| Ctrl+S, Ctrl+O | Unduh dan buka proyek |
| Esc, ? | Akhiri alat aktif atau buka panduan |

Pada layar sempit, gunakan ikon panel kiri dan kanan. Gulir panel Properti untuk melihat seluruh kontrol. Sentuhkan penunjuk ke ikon untuk membaca nama perintah.

## Menyusun motif

- Pilih objek melalui panel Lapisan bila bentuknya kecil atau tertutupi. Buka kunci lapisan Sulur dan isen untuk menyunting contoh. Kunci kembali bila sudah selesai.
- Tekan Esc untuk kembali ke lembar. Ubah **Simetri gambar** menjadi cermin atau radial 4, 6, 8, atau 12 arah sebelum menggambar. Salinan mengitari pusat lembar dan dapat diedit terpisah setelah gambar selesai.
- Pilih dua bentuk tertutup, masing-masing satu jalur, untuk **Satukan**, **Potong**, atau **Irisan**. Pada operasi potong, bentuk atas melubangi bentuk di bawahnya. Hasil memakai warna bentuk bawah. Kurva yang menjalani operasi ini diubah menjadi rangkaian garis vektor dengan toleransi sekitar 0,025 mm. Bentuk yang bertumpuk rumit atau memotong dirinya sendiri perlu disederhanakan. Simpan salinan sebelum mengoperasikannya.
- Untuk mengubah warna pada seluruh kelompok, klik kotak warna dalam **Warna motif**. Untuk mengubah satu detail, klik ganda pada jalurnya dan gunakan **Isian** atau **Garis**.
- **Ulang 3×3** menampilkan sembilan salinan dari isi halaman yang sama. **Sambung tepi otomatis** adalah tombol dua panah di samping Susun Pola. Jika aktif, objek yang melewati batas tampil juga di sisi seberangnya dan ikut diekspor. Hindari menggandakan objek tepi secara manual saat fitur ini aktif. Pada proyek lama yang telah memiliki salinan di tepi, biarkan fitur ini nonaktif.

## Data, ekspor, dan batas versi ini

- Editor menyimpan satu lembar aktif dan katalog pribadi di penyimpanan peramban bila tersedia. Pindah lokasi HTML, berpindah profil, membersihkan data situs atau memakai mode privat dapat membuat data lokal tidak tersedia. Jika kapasitas peramban terlampaui, gunakan Ctrl+S. Simpan salinan proyek terpisah untuk setiap revisi penting. Riwayat undo berlaku selama sesi.
- Berkas **.altaira.json** menyimpan proyek dan katalog. Membuka berkas tersebut menggabungkan motif pribadi dengan katalog setempat. Simetri aktif, pembesaran dan visibilitas panduan adalah pengaturan tampilan sesi.
- Berkas **.svg** hasil ekspor memakai ukuran halaman dalam mm. Hanya lapisan yang tampak dan latar yang disertakan. Kisi, tumpuan dan penanda pilihan tidak ikut dicetak. Gunakan area halaman pada skala 100% untuk uji cetak. Periksa sampel fisik pada bahan yang dipilih sebelum produksi. Warna digital sRGB belum dikalibrasi terhadap tinta atau bahan.
- Impor mendukung SVG geometris sederhana berupa jalur M, L, H, V, C, S, Q, Z, lingkaran, elips, garis, persegi, poligon, grup dan transformasi dasar dengan warna datar. Untuk akurasi, ubah teks, busur, gaya eksternal, efek, mask dan simbol menjadi jalur polos dahulu. Gunakan file proyek untuk membuka ulang lapisan, posisi dan skala. Impor motif menyesuaikan bentuk yang melebihi lembar.
- Fase V memuat pembuat bentuk 3D, pemetaan motif, penampil perangkat lunak, dan eksportir GLB mandiri di **src/dress-*.js**. Semua model dibangun secara lokal.

## Kode sumber

- **index.html** adalah hasil rakitan yang dapat dijalankan langsung.
- **src/** memuat logika editor, tata letak, dan ikon. **motif/** memuat delapan SVG dan satu berkas sulur untuk contoh.
- **koleksi/** memuat 292 SVG tambahan, indeks, dan skrip pembuat koleksi. Perintah opsional `python -B koleksi/assemble.py` menggambar ulang SVG tersebut. Cadangkan perubahan manual sebelum menjalankannya.
- Untuk merakit ulang, jalankan `python build.py` dengan Python 3.9 atau lebih baru di direktori proyek. Proses perakitan hanya memakai pustaka standar.
- Untuk uji pengembang, sediakan Node.js, Playwright dan Chrome. Jalankan `node tests/offline.cjs`, `node tests/catalog.cjs`, `node tests/weave.cjs`, `node tests/fabric.cjs` dan `node tests/dress.cjs`. Variabel lingkungan `CHROME_PATH` dapat diarahkan ke Chrome atau Edge. Profil sementara dipakai untuk pengujian. Aplikasi sehari-hari tidak memerlukan alat pengembang ini.
- Ikon menggunakan Lucide. Teks lisensi disertakan di **LICENSE-Lucide.txt** dan di dalam HTML.

Pengembang dapat menjalankan `node tests/products.cjs` dengan Node.js, @napi-rs/canvas dan xml-js. Pengujian ini memeriksa hasil gambar serta fungsi kontrol dengan simulasi elemen tampilan.
