# Kurasi berita dan peninjauan AdSense

## Arah yang dipilih pemilik

Tetap berita umum, dengan kurasi dan nilai tambah editorial sebelum terbit. Memperbaiki slug, metadata dan halaman identitas membantu struktur situs, tetapi tidak membuktikan mutu atau orisinalitas isi.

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

## Prioritas peninjauan artikel lama

| Artikel | Tindakan sebelum pengajuan ulang |
| --- | --- |
| `/blog/prabowo-luncurkan-perlinsos-digital-bansos-10-menit` | Lengkapi sumber primer untuk kutipan, angka, cakupan layanan dan cara penggunaan; bedakan klaim pemerintah dengan hasil yang sudah dibuktikan. |
| `/blog/mpr-pilih-wapres-pengganti-gibran-11-desember-amran-vs-sugiono` | Verifikasi agenda, tanggal, kandidat dan skenario melalui sumber resmi; bedakan informasi resmi dengan perkiraan. |
| `/blog/warren-buffett-meninggal-dunia-usia-96-tahun-oracle-of-omaha` | Periksa klaim kematian terhadap pernyataan resmi dan sumber yang dapat ditelusuri sebelum mempertahankan judul dan isi. |
| `/blog/ketersediaan-tiket-ka-tambahan-nataru-2026-2027-dari-jakarta` | Koreksi kategori; tambahkan rujukan KAI beserta tanggal pengecekan untuk informasi yang cepat berubah. |
| Artikel bot tentang satu kejadian yang berulang | Nilai apakah setiap halaman punya kontribusi berbeda; perbarui atau gabungkan jika isinya hanya mengulang fakta yang sama. |

Artikel lama belum ditarik, dihapus, diberi status sudah ditinjau, atau ditulis ulang massal. Pemilik tetap perlu melakukan penilaian per artikel. Pengajuan ulang AdSense belum dilakukan.

## Rujukan kebijakan

Google meminta konten unik yang berguna dan navigasi yang jelas. Penulisan ulang sumber tanpa nilai tambah serta konten otomatis tanpa peninjauan atau seleksi manual termasuk contoh masalah konten replika. Label penggunaan AI atau checklist editor tidak menggantikan pekerjaan editorial tersebut.

- [Konten dan pengalaman pengguna AdSense](https://support.google.com/adsense/answer/10015918)
- [Konten replika](https://support.google.com/publisherpolicies/answer/11190248?hl=id)
- [Konten yang bermanfaat dan berorientasi pada pengguna](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
