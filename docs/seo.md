# SEO portofolio

Domain canonical: **https://www.myadenarevan.site**. Nilai bawaan ada di `src/lib/seo.js`; `VITE_SITE_URL` dapat menggantinya untuk domain baru. Gunakan origin lengkap tanpa path. Nilai ini digunakan bersama oleh build Vite, metadata React, Vercel Functions, robots, dan sitemap. Preview Vercel tetap menunjuk domain utama.

## Yang tersedia

- Judul, deskripsi Indonesia/Inggris, canonical, Open Graph, dan Twitter Card mengikuti halaman aktif. Navigasi kembali ke beranda membersihkan metadata artikel.
- JSON-LD `Person`, `WebSite`, `ProfilePage`, `CollectionPage`, `BlogPosting`, dan breadcrumb memakai profil serta data artikel asli. Tanggal publikasi/perubahan diambil dari Firestore.
- Build menyertakan metadata dan ringkasan portofolio di HTML beranda. React menggantinya dengan tampilan interaktif saat dimuat.
- Beranda langsung menyajikan navigasi dan hero asli lewat HTML. Komponen `HomeHero.js` dipakai bersama oleh server dan React agar nama, deskripsi, tombol, serta ukurannya sama sebelum dan sesudah JavaScript siap. Tidak ada splash screen, timer, teks loading, atau konten beranda yang disembunyikan. Animasi masuk hero dihapus agar konten tidak menghilang lalu muncul lagi saat React mengambil alih. Tanpa JavaScript, hero, informasi proyek, serta tautan tetap terlihat. Route lazy memakai placeholder sesuai kerangka halaman, tanpa layar logo terpisah.
- Pada Vercel, `/blog` dan `/blog/:articleKey` menyertakan metadata serta teks artikel dalam respons HTML awal. Slug yang diisi di editor menjadi URL publik, canonical, JSON-LD, tautan daftar/artikel terkait, tautan bagikan, dan entri sitemap. `/blog/:id` lama memberikan HTTP 301 menuju slug dengan parameter publik tetap dipertahankan; parameter rewrite internal tidak ikut diteruskan. Artikel lama tanpa slug tetap dapat dibaca melalui ID.
- Slug dibaca melalui query anonim `status == published` dan `slug == alamat` dengan batas dua hasil. Query ini mengikuti Security Rules yang ada dan tidak memerlukan akun admin. Slug ganda tidak dipilih sembarangan. Editor menolak slug yang sudah dipakai; slug kosong dibuat dari judul saat artikel dipublikasikan. Bot tetap memakai pemeriksaan duplikasi slug yang sudah ada.
- `/about` dan `/contact` menyajikan identitas pengelola, proyek, kontak asli, metadata unik dan schema `AboutPage`/`ContactPage` pada HTML awal, tercantum di sitemap serta navigasi footer. Keduanya memakai komponen yang sama di server dan browser. Form kontak membuka draf di aplikasi email pengunjung.
- Arsip publik memakai `/blog`, `/blog?page=2`, dan seterusnya. HTML setiap halaman memuat daftar artikel, tautan navigasi, dan URL kanonisnya sendiri. Pencarian, filter, dan URL lama dengan cursor memakai `noindex` dengan kanonis ke `/blog`.
- Artikel tidak tersedia, nomor halaman arsip di luar jangkauan, dan URL tidak dikenal memberikan HTTP 404 dan `noindex`. Login/editor memberikan `noindex` melalui HTML dan header.
- Pemuatan artikel, perpindahan ke URL artikel lain, dan kegagalan jaringan/izin baca di browser tidak menambahkan `noindex`. Status hasil baca dikaitkan dengan ID artikel agar hasil URL sebelumnya tidak menentukan metadata URL baru. Gangguan backend sementara memberikan HTTP 503 dan `Retry-After` tanpa `noindex`; hanya hasil baca yang memastikan artikel tidak tersedia yang memicu pengecualian indeks.
- `/sitemap.xml` mengikuti artikel published secara dinamis, termasuk ketika ada artikel baru atau ditarik. Query publik dibatasi 20 dokumen per permintaan sesuai Security Rules, dengan cursor stabil. Cache sitemap maksimal lima menit. Halaman artikel tidak memakai cache agar penarikan publikasi langsung berlaku.
- Pembacaan server memakai Firestore REST anonim, mengikuti Security Rules yang sudah ada, tanpa service account atau perubahan database. Kegagalan backend memberikan HTTP 503 dan `Retry-After`, bukan sitemap kosong yang seolah valid.

## Deploy dan pengecekan

### AdSense

Publisher yang sudah dipasang adalah `ca-pub-6494303219437332`. `index.html` memuat script AdSense dan meta verifikasi; `public/ads.txt` memuat publisher yang sama. Tidak perlu menempel script di isi artikel atau membuat akun baru untuk mengganti pemasangan yang sudah ada. Status verifikasi situs dan permintaan review diperiksa melalui akun AdSense pemilik publisher tersebut. Pemasangan kode dan halaman identitas bukan bukti persetujuan AdSense.

Penolakan “Konten tanpa manfaat” memerlukan perbaikan isi dan proses editorial. [Audit konten 11 Desember 2026](editorial.md) mendokumentasikan cakupan dan pekerjaan yang masih harus dilakukan. Ringkasan AI diberi keterangan pada HTML awal dan setelah React dimuat; keterangan ini tidak menyatakan bahwa fakta sudah diverifikasi atau bahwa konten pasti memenuhi kebijakan. Tautan kebijakan privasi tersedia pada footer publik. Bot produksi menyiapkan draf untuk kurasi, bukan publikasi langsung.

### Preview saat berbagi link

Beranda dan arsip blog memakai cover identitas `public/social/portfolio-card.png` (1200 × 630): nama, profesi, lokasi, serta warna/font portofolio. Open Graph menyertakan URL gambar absolut, tipe PNG, ukuran asli, dan alt text; Twitter Card memakai gambar yang sama. Metadata sudah tersedia di HTML awal sehingga pembaca preview tidak perlu menjalankan React. Artikel published tetap memakai sampul masing-masing; artikel tanpa gambar memakai cover identitas. Dimensi cover identitas tidak diterapkan ke gambar artikel yang ukurannya berbeda.

File `/social/` dikecualikan dari rewrite halaman Vercel agar crawler menerima gambar PNG. Untuk mengubah artwork, edit `scripts/generate-social-card.py`, lalu jalankan `python scripts/generate-social-card.py` dengan Pillow tersedia. PNG hasil render disimpan dalam repository; build/deploy tidak memerlukan Python atau Pillow.

Setelah deploy, coba tempel link beranda dan satu artikel di aplikasi tujuan. Tampilan akhir bergantung pada aplikasi dan pengaturan preview penerima. Preview yang pernah dibagikan dapat tersimpan di cache layanan; gunakan [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) untuk meminta pembacaan ulang pada Facebook. Perubahan lokal belum mengubah preview domain publik.

Struktur tag mengikuti [Open Graph Protocol](https://ogp.me/), termasuk properti gambar dan alt text.

### Langkah deploy

Jalankan `npm run build`, lalu deploy proyek melalui Vercel seperti biasa. `vercel.json` menghubungkan halaman dan sitemap dengan Functions serta menyertakan `dist/index.html` sebagai template. `npm run dev` menyediakan route SEO yang sama melalui middleware Vite; `npm run preview` hanya menyajikan hasil statis dan tidak menjalankan Vercel Functions. Hosting statis lain perlu menyediakan handler setara untuk metadata blog dan sitemap dinamis.

Konfigurasi Firebase server memakai nilai bawaan proyek ADENA atau override `VITE_FIREBASE_*` lengkap yang sama dengan frontend. Emulator tidak digunakan oleh pembaca SEO server.

Sesudah deploy:

1. Periksa View Source beranda dan artikel: title, description, canonical, OG image, dan JSON-LD sudah ada sebelum JavaScript berjalan.
2. Buka `https://www.myadenarevan.site/robots.txt` dan `https://www.myadenarevan.site/sitemap.xml`.
3. Di Google Search Console, verifikasi kepemilikan domain lalu submit URL sitemap tersebut. Token verifikasi hanya ditambahkan bila pemilik menyediakannya.
4. Periksa schema artikel melalui [Rich Results Test](https://search.google.com/test/rich-results) dan gunakan inspeksi URL Search Console untuk meminta crawling ulang.

Pengujian lokal: `npm run test:seo`, `npm run lint`, dan `npm run build`. Suite SEO memeriksa metadata HTML awal, escaping konten, canonical, status 404/503, route privat, pagination sitemap, dan batas query publik tanpa menulis ke Firebase.

Rujukan: [SEO JavaScript dan canonical](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [sitemap dan lastmod](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [robots dan noindex](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag), [Firestore REST dan Security Rules](https://firebase.google.com/docs/firestore/use-rest-api), dan [Vite pada Vercel](https://vercel.com/docs/frameworks/frontend/vite).
