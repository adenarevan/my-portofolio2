# Kurasi berita dan peninjauan AdSense

## Arah yang dipilih pemilik

Tetap berita umum, dengan kurasi dan nilai tambah editorial sebelum terbit. Memperbaiki slug, metadata dan halaman identitas membantu struktur situs, tetapi tidak membuktikan mutu atau orisinalitas isi.

## Pembaruan produksi, 14 Desember 2026

Sebelum penyuntingan, arsip berisi 44 berita dan satu halaman kebijakan privasi. Sebanyak 19 berita tanpa penanda bot tidak memiliki tautan rujukan di isi atau daftar sumber. Ke-25 berita berbantuan bot memiliki tautan ke sumber. Pemeriksaan tidak mencakup statistik pengunjung kembali atau keputusan peninjau AdSense.

Empat belas artikel diperbarui langsung pada dokumen asal di Firestore. URL dan tanggal terbit pertama dipertahankan. Rujukan di bawah menunjukkan jenis pekerjaan pada kelompok artikel tersebut.

| Artikel | Yang berubah bagi pembaca |
| --- | --- |
| CPNS, haji reguler, BSU, dan Perlinsos | Pembaca dapat membedakan pembuatan akun dari pendaftaran, kuota nasional dari kelayakan pribadi, upah acuan dari status penerima, serta waktu proses dari waktu pencairan. Tanggal akun SSCASN berubah dari 14 menjadi 17 November sesuai keterangan BKN. [BKN](https://www.bkn.go.id/pemerintah-matangkan-kesiapan-seleksi-casn-2026-2027-prof-zudan-portal-bkn-sudah-dibuka-dan-pppk-bisa-ikut-daftar-cpns/) · [Kemenhaj](https://haji.go.id/berita/pelunasan-haji-reguler-capai-7197percent-kemenhaj-jemaah-yang-baru-istithaah-bisa-ikuti-tahap-ii-1796980953666) · [Kemnaker](https://jdih.kemnaker.go.id/peraturan/detail/3130/peraturan-menteri-ketenagakerjaan-nomor-18-tahun-2026) |
| Tiket kereta, mudik gratis, dan puncak arus Nataru | Artikel kereta menjelaskan selisih 5.114 kursi di sumber awal dan memberi contoh pencarian rute. Artikel mudik menggunakan pembaruan kuota dari Kemenhub dengan satuan orang dan sepeda motor terpisah. Proyeksi arus pergi dan pulang diberi tanggal dan satuan. [Data kursi Daop 1](https://www.antaranews.com/berita/5901083/107-ribu-tiket-ka-tambahan-dari-jakarta-periode-nataru-masih-tersedia) · [Kemenhub](https://kemenhub.go.id/post/read/menhub-dudy-kembali-ajak-masyarakat-manfaatkan-program-mudik-gratis-nataru-2026-2027) |
| Cuaca dan Gunung Awu | Laporan mencantumkan periode dan wilayah prakiraan serta tempat memeriksa arahan terbaru. [BMKG](https://www.bmkg.go.id/data/cap) · [BNPB](https://www.bnpb.go.id/berita/status-gunung-awu-naik-ke-level-siaga-bnpb-minta-pemda-perkuat-kesiapsiagaan) |
| Kurs rupiah, BBM, dan pabrik baterai | Perhitungan memakai angka dengan tanggal acuan. Artikel kurs membandingkan selisih Rp26 antara dua seri pada 3 Desember. Artikel energi membedakan harga yang diumumkan, akhir masa kebijakan, kapasitas pabrik, dan target ekspansi. [JISDOR](https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/Default.aspx) · [ESDM](https://www.esdm.go.id/id/media-center/arsip-berita/resmikan-pabrik-baterai-di-karawang-presiden-prabowo-pabrik-sudah-berdiri-produk-sudah-ada) |
| Sidang MPR dan Warren Buffett | Berita MPR memuat hasil serta dokumen pelantikan. Artikel Berkshire memisahkan tanggal keputusan dewan, tanggal efektif pergantian CEO, dan pergantian ketua dewan. [Sekretariat Negara](https://www.setneg.go.id/baca/index/presiden_prabowo_hadiri_pelantikan_andi_amran_sulaiman_sebagai_wapres_sisa_masa_jabatan_2024_2029) · [Berkshire Hathaway](https://www.berkshirehathaway.com/news/dec0126.pdf) |

### Catatan pengujian arsip

Setelah 14 revisi dan penarikan sembilan berita, uji HTML pada domain produksi mencapai 36 dokumen blog dalam empat halaman, termasuk kebijakan privasi. Setiap artikel yang direvisi menampilkan tautan rujukan yang diperiksa di HTML awal. Kesembilan URL draf memberikan HTTP 404 dan keluar dari sitemap. Pengukuran itu dilakukan sebelum studi kasus berikut diterbitkan. [Studi kasus dan cara mengulang pengujian](https://www.myadenarevan.site/blog/menguji-arsip-blog-tanpa-javascript-dari-sitemap-ke-artikel-terakhir)

Setelah penambahan studi kasus, terdapat 37 dokumen publik, termasuk kebijakan privasi. Daftar filter diselaraskan dengan 14 topik yang memiliki tulisan terbit.

### Artikel yang dikembalikan ke draf

Isi dan riwayat terbit tersimpan pada dokumen asal. Editor dapat memperbarui dan menerbitkan kembali artikel pada URL yang sama.

| Slug | Alasan penyuntingan |
| --- | --- |
| `mpr-ri-gelar-sidang-paripurna-pemilihan-wakil-presiden-baru-hari-ini` | Agenda 11 Desember masih berjudul “hari ini”. Hasil dan dokumen sudah tersedia di artikel sidang yang diperbarui. |
| `prakiraan-cuaca-indonesia-hari-ini-waspada-potensi-hujan-lebat` | Prakiraan harian berlaku pada 7 Desember. Judul masih menampilkan peringatan “hari ini”. |
| `banjir-bandang-bener-meriah-jalur-bireuen-takengon-lumpuh` | Arahan perjalanan masih meminta pembaca menunda perjalanan berdasarkan penutupan jalur pada 6 Desember. Kondisi jalan terkini perlu rujukan. |
| `hoaks-18-mahasiswa-papua-tewas-kerusuhan-kendari-jayapura` | Angka korban dan hubungan sebab-akibat pada beberapa peristiwa memerlukan rujukan terpisah per tempat dan waktu. |
| `reuni-akbar-212-monas-2-desember-2026` | Petunjuk lalu lintas dan jadwal acara 2 Desember masih disajikan sebagai arahan hari ini. |
| `prabowo-listyo-sigit-mau-bunuh-saya-hut-golkar` | Tuduhan terhadap orang yang disebut namanya memerlukan rekaman atau transkrip dan sumber bertanggal untuk status perkara. |
| `siswi-sman-7-malang-tewas-dikeroyok-4-pelajar-ditahan` | Identitas anak tercantum pada liputan kekerasan. Detail perkara dan perlindungan identitas memerlukan penyuntingan. |
| `shopee-gelar-promo-akhir-tahun-melalui-kampanye-12-12-birthday-sale` | Kuis dan promosi berakhir 12 Desember. Tulisan mengulang penawaran yang sudah berakhir. |
| `prabowo-musnahkan-6017-ton-narkoba-senilai-rp616-triliun` | Estimasi dampak disajikan sebagai jumlah jiwa yang sudah diselamatkan. Metode perhitungan dan satuannya perlu dijelaskan. |

## Temuan audit publik, 11 Desember 2026

- 42 artikel/dokumen blog terbit: 25 memiliki provenance bot, 16 berita dimasukkan melalui editor, dan satu dokumen kebijakan privasi.
- 24 artikel bot memiliki penanda publikasi otomatis. Pada 22 artikel bot, waktu perubahan tersimpan sama dengan waktu generasi. Ini tidak membuktikan apakah seseorang pernah membacanya, tetapi juga bukan bukti kurasi manual.
- Ke-16 berita tanpa provenance bot tidak memiliki tautan rujukan yang bisa diklik di dalam isi saat audit. Klaimnya belum dinilai benar atau salah oleh audit ini; masing-masing memerlukan pemeriksaan sumber.
- Artikel tiket kereta berlabel Pemrograman. Pendeteksi kategori menganggap kata Indonesia “api” sebagai API pemrograman. Kode pengelompokan baru memperbaiki kasus tersebut; tag artikel lama tetap harus dikoreksi melalui editor.
- Pengantar blog sebelumnya menyebut pengembangan web, sedangkan mayoritas isinya berita umum. Pengantar sekarang mengikuti arah berita umum yang dipilih pemilik.
- Sampel ringkasan bot terutama menyajikan ulang fakta sumber. Adanya dua tautan sumber tidak dengan sendirinya menunjukkan komentar, analisis, peliputan, atau manfaat orisinal tambahan.

Temuan ini menjelaskan pekerjaan perbaikan yang diperlukan, bukan kepastian alasan internal reviewer Google untuk setiap URL.

## Alur aktif

1. Bot menyiapkan draf privat dari sumber pilihan; pengaturan auto-publish lama diabaikan oleh runner produksi sebelum penjadwalan.
2. Pengelola membuka draf, membaca sumber asli, memeriksa fakta/tanggal, serta memastikan gambar dan kategori relevan.
3. Tambahkan sesuatu yang membantu pembaca melampaui ringkasan: kronologi terverifikasi, perbandingan dokumen resmi, penjelasan perubahan, atau panduan praktis dengan rujukan yang dapat diperiksa. Pisahkan fakta dan interpretasi. Jangan membuat-buat pengalaman, wawancara, atau hasil verifikasi.
4. Pemeriksaan editorial pada editor dikonfirmasi sebelum publikasi. Konfirmasi di UI bukan sertifikasi otomatis atas kebenaran atau mutu artikel.
5. Artikel berbantuan AI diberi keterangan, profil pengelola tertaut, dan koreksi dapat dikirim melalui halaman Kontak.

Tidak ada jumlah kata, jumlah artikel, atau target trafik yang dijadikan jaminan lolos. Menambah panjang tulisan atau mengganti sinonim saja tidak menambah nilai editorial.

## Prioritas awal pada audit 11 Desember 2026

| Artikel | Tindakan sebelum pengajuan ulang |
| --- | --- |
| `/blog/prabowo-luncurkan-perlinsos-digital-bansos-10-menit` | Lengkapi sumber primer untuk kutipan, angka, cakupan layanan dan cara penggunaan; bedakan klaim pemerintah dengan hasil yang sudah dibuktikan. |
| `/blog/mpr-pilih-wapres-pengganti-gibran-11-desember-amran-vs-sugiono` | Verifikasi agenda, tanggal, kandidat dan skenario melalui sumber resmi; bedakan informasi resmi dengan perkiraan. |
| `/blog/warren-buffett-meninggal-dunia-usia-96-tahun-oracle-of-omaha` | Periksa klaim kematian terhadap pernyataan resmi dan sumber yang dapat ditelusuri sebelum mempertahankan judul dan isi. |
| `/blog/ketersediaan-tiket-ka-tambahan-nataru-2026-2027-dari-jakarta` | Koreksi kategori; tambahkan rujukan KAI beserta tanggal pengecekan untuk informasi yang cepat berubah. |
| Artikel bot tentang satu kejadian yang berulang | Nilai apakah setiap halaman punya kontribusi berbeda; perbarui atau gabungkan jika isinya hanya mengulang fakta yang sama. |

Tabel ini merekam kondisi pada 11 Desember. Lihat bagian pembaruan produksi di atas untuk keputusan editorial setelah audit tersebut.

## Rujukan kebijakan

Google meminta konten unik yang berguna dan navigasi yang jelas. Penulisan ulang sumber tanpa nilai tambah serta konten otomatis tanpa peninjauan atau seleksi manual termasuk contoh masalah konten replika. Label penggunaan AI atau checklist editor tidak menggantikan pekerjaan editorial tersebut.

- [Konten dan pengalaman pengguna AdSense](https://support.google.com/adsense/answer/10015918)
- [Konten replika](https://support.google.com/publisherpolicies/answer/11190248?hl=id)
- [Konten yang bermanfaat dan berorientasi pada pengguna](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
