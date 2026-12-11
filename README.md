# OTABUMI 3D — Misi Astronot Jagat Raya

Media pembelajaran interaktif 3D IPAS Kelas VI SD tentang Rotasi Bumi, Revolusi Bumi, dan Gerakan Bulan. Aplikasi dirancang berjalan **offline** tanpa CDN.

## Cara menggunakan
1. Ekstrak seluruh isi ZIP ke satu folder.
2. Buka `index.html` menggunakan Chrome, Edge, atau Firefox.
3. Tunggu proses pemuatan selesai, lalu pilih stasiun yang ingin dikunjungi.
4. Pilih salah satu dari tiga misi. Baca pengantar dan tujuan misi, lalu tekan **Mulai Eksperimen**.
5. Lakukan langkah pengamatan pada simulasi 3D, kemudian jawab pertanyaan pemahaman.

## Struktur pembelajaran
- **Stasiun 1 — Rotasi Bumi:** (1) pengertian rotasi Bumi; (2) pengaruh rotasi terhadap siang-malam dan gerak semu harian Matahari; (3) perbedaan waktu dan zona WIB/WITA/WIT.
- **Stasiun 2 — Revolusi Bumi:** (1) pengertian revolusi Bumi; (2) pengaruh revolusi dan kemiringan sumbu Bumi terhadap pergantian musim; (3) perbedaan lama siang dan malam. Pengamatan menggunakan empat posisi utama Maret, Juni, September, dan Desember.
- **Stasiun 3 — Gerakan Bulan:** (1) pengertian gerakan Bulan; (2) hubungan rotasi dan revolusi Bulan yang menyebabkan sisi yang sama menghadap Bumi; (3) perubahan fase Bulan. Kalender delapan fase tersedia sebagai pengayaan, sedangkan empat fase utama menjadi fokus.

Setiap misi menampilkan pengantar, tujuan pembelajaran, dan tombol **Mulai Eksperimen** sebelum langkah pengamatan. Setelah semua langkah selesai, pertanyaan pemahaman terbuka. Progres tersimpan di browser melalui localStorage. Karena struktur misi berubah, progres dari versi sebelumnya dapat dimulai ulang agar tidak salah dipetakan.

## Navigasi dan tampilan
Pilih stasiun dengan klik; astronot berpindah otomatis. Gerakan kamera dapat dilakukan dengan drag, pan, dan zoom. Pengaturan kamera tersedia melalui menu **Pengaturan Tampilan**. Pada laptop/IFP simulasi 3D berada di kiri dan panel misi di kanan. Pada tablet/ponsel dan layar sempit, panel misi berpindah ke bawah simulasi dalam alur halaman biasa sehingga tidak menutupi kanvas 3D.

## Aset dan fungsi yang dipertahankan
Three.js lokal, tekstur planet, model dan animasi 3D, font, efek suara, musik sintetis Web Audio, jurnal, refleksi, dan panel konsep tetap disertakan.


## Revisi 3
- Setiap langkah aktivitas kini memiliki tombol aksi tepat di bawah instruksinya; kontrol kecepatan rotasi dan tampilan sumbu Bumi tersedia di misi rotasi.
- Aktivitas siang-malam Jakarta digabung menjadi satu pengamatan terpadu dengan kamera yang mengikuti penanda Jakarta.
- Setiap kali stasiun dipilih, kartu pengantar menampilkan tujuan dan hal yang akan diamati.
- Tombol Reset Misi tersedia di HUD, bersebelahan dengan kontrol musik.
- Refleksi memuat rangkuman materi dan pertanyaan tentang pengalaman belajar menggunakan OTABUMI 3D; tantangan karya tulis mini dihapus.


Revisi 4: tombol aktivitas diletakkan langsung di bawah instruksi; kamera dapat mengikuti Jakarta dari atas permukaan; Kutub Selatan diberi label; peta/jam, teleskop, kalender fase, dan bendera penanda dapat ditampilkan/disembunyikan; orbit Bumi menampilkan nama 12 bulan; pengamatan musim Indonesia dilakukan melalui revolusi otomatis.


## Revisi 5
- Kartu pengamatan revolusi menampilkan bulan aktif untuk setiap lokasi.
- Aktivitas durasi siang-malam ditempatkan sebagai kegiatan pertama pada misi ketiga Stasiun Revolusi.
- Tombol Jalankan Bulan menggunakan indikator hijau saat simulasi bergerak.
- Popup kesimpulan muncul setelah setiap misi selesai. Siswa mengendalikan perpindahan ke misi berikutnya melalui tombol khusus.


## Revisi 6
- Popup setiap stasiun menampilkan tiga pertanyaan/misi yang akan diselidiki.
- Status kegiatan ditandai **Sudah** hanya setelah tombol aktivitas pada misi tersebut diklik; tombol berubah hijau. Pengamatan bendera Bulan dan orbit Matahari diberi jeda lima detik.
- Posisi awal Bumi pada orbit Revolusi adalah Februari; label bulan lebih besar dan ikut membesar saat zoom. Kartu pengamatan durasi muncul setelah diminta.
- Refleksi memiliki pilihan jawaban yang sesuai dengan pertanyaan. Setelah tiga stasiun selesai, nama peneliti dapat dicantumkan pada sertifikat PDF.
- Saat pembaruan dari Revisi 5, progres eksperimen lama direset agar status kegiatan lama tidak salah terbaca sebagai kegiatan yang sudah dilakukan pada misi baru.


## Revisi 10 — hasil audit & kurasi profesional (18 butir perbaikan)

### Koreksi ilmiah
- Garis batas WIB–WITA pada peta zona waktu diperbaiki di Kalimantan (bujur ±115,5–116°BT) sehingga Kalimantan Barat & Tengah utuh di zona WIB sesuai Keppres 41/1987; garis WITA–WIT digeser ke ±125°BT.
- Ambang status siang diselaraskan dengan geometri (06.00–18.00); istilah "perbani" diseragamkan menjadi "Bulan Setengah (Kuartal I/III)"; suhu kartu musim diberi kata "sekitar".
- Keterangan "ukuran dan jarak tidak menggunakan skala sebenarnya" ditambahkan pada Stasiun 2 dan 3.

### Panel dan tombol
- Kartu **Pengendali** pada panel setiap stasiun tampil kembali (aturan CSS `:has()` yang menyembunyikannya dihapus) — slider kecepatan, tombol Putar Bumi, tombol peta, dan chip status kini terlihat sesuai konteks misi, konsisten di semua peramban.
- Tombol **Hentikan Rotasi**, **Buka Peta Zona Waktu**, dan **Jalankan Rotasi Bulan** menjadi tombol dua arah (toggle) — bisa dikembalikan/diulang tanpa reset.
- Peta zona waktu tidak lagi membuka kartu jam; legenda WIB/WITA/WIT tampil saat peta dibuka.
- Mode amati rotasi Bulan: kamera mengikuti Bulan dan tiga titik penanda warna ditambahkan di ekuator Bulan agar rotasi jelas terlihat.

### Logika pembelajaran
- Langkah eksperimen kini tuntas hanya jika tombol aktivitas diklik **dan** pengamatan benar-benar terjadi (Bumi berputar cukup lama, siang & malam teramati, Bulan teramati berotasi, peta diamati) — mencegah misi selesai hanya dengan klik-klik cepat.
- Sertifikat PDF hanya terbit setelah seluruh soal 3 stasiun terjawab dan minimal satu refleksi terisi; tombol memberi tahu syarat yang belum terpenuhi.

### Tampilan dan teknis
- Teks diperbesar untuk keterbacaan SD (tombol aktivitas 14px, label fase 11,5px, label teleskop ≥9px, sel kartu musim 10–11px); outline fokus keyboard ditambahkan.
- D-pad layar yang mati dihapus; `texture_data.js` (fallback base64 1,7 MB) dimuat tunda dan hanya sebagai cadangan — tekstur utama dimuat dari folder assets.
- Dua cara menjalankan: buka `index.html` langsung (Chrome/Edge/Firefox), atau `node server.js` lalu buka http://localhost:3000 (paling andal untuk semua fitur).


## Revisi 11 — penempatan Pengendali & ciri khas Bumi, Bulan, Matahari

### Penempatan kartu Pengendali
Kartu **Pengendali Rotasi Bumi / Revolusi Bumi / Bulan** kini tidak lagi berdiri sendiri di bawah panel (yang membuat kontrol terpisah jauh dari instruksinya). Kartu ini otomatis pindah **ke dalam kartu misi yang sedang dibuka**, tepat di bawah daftar langkah eksperimen — siswa melihat instruksi dan tombolnya dalam satu pandangan. Saat semua kartu misi tertutup, kartu Pengendali ikut tersembunyi.

### Ciri khas permukaan (seperti globe sungguhan)
- **Bumi** — peta pulau-pulau sudah ada; kini diverifikasi bahwa pin Jakarta, Makassar, dan Jayapura jatuh tepat pada pulau yang benar (Jawa, Sulawesi, Papua).
- **Bulan** — tekstur baru menampilkan 15 *maria* (dataran gelap) pada posisi nyata: Laut Ketenangan, Laut Hujan, Samudra Badai, dan lainnya; kawah ikonik Tycho, Copernicus, Kepler, Plato; jalur cahaya Tycho; serta **penanda pendaratan Apollo 11** di Laut Ketenangan lengkap dengan label pada permukaan. Saat rotasi terkunci (rotasi = revolusi), sisi Laut Ketenangan **tepat menghadap Bumi** — persis seperti Bulan sebenarnya yang selalu menampilkan sisi dekatnya ke kita.
- **Matahari** — tekstur baru menampilkan granulasi (butir cahaya) dan bintik Matahari khas fotosfer.


## Revisi 12 — tekstur selalu tampil, Pengendali tanpa dobel, halaman depan OTABUMI 3D

### Bola polos saat dibuka langsung (klik ganda) — DIPERBAIKI
Ada tiga cacat yang membuat bola Bumi/Bulan/Matahari tetap polos ketika `index.html` dibuka langsung via `file://` (padahal lewat server normal): pemblokiran CORS file://, fallback base64 yang dimuat terlambat, fallback yang mengisi objek tekstur keliru, dan bug TDZ yang menelan kesalahan pemasangan peta. Revisi 12 memperbaiki ketiganya — tekstur kini **diperbaiki di tempat** dari data URI tersemat dengan antrean callback dan retry otomatis. Teruji di `file://`: Bumi, Bulan, dan Matahari semuanya bertekstur penuh.

### Pengendali menyatu dengan misi (tanpa tombol dobel)
Semua tombol Pengendali yang menduplikasi tombol langkah misi dihapus (Putar Bumi, Peta Zona, chip bulan, Putar 1 Tahun, JALANKAN BULAN, Ikut Matahari). Setiap aksi kini hanya ada di tombol langkahnya; label tombol langkah ikut berubah sesuai keadaan ("Hentikan Bumi", "Bulan Bergerak — Hentikan", dst.). Yang tetap di strip Pengendali hanyalah slider yang tidak ada di langkah (arah & kecepatan rotasi Bumi; kecepatan rotasi Bulan & posisi orbit).

### Halaman depan OTABUMI 3D
Layar pembuka baru: judul **OTABUMI 3D — MISI ASTRONOT JAGAT RAYA**, panel **3 MISTERI YANG AKAN KAMU PECAHKAN!** bernomor, tombol **MULAI MISI**, dan — menggantikan gambar statis — **latar animasi 3D nyata**: Matahari bersinar, Bumi berputar pada poros miring, Bulan mengorbit, dan 900 bintang. Animasi berhenti otomatis begitu misi dimulai.


## Revisi 13 — zona waktu akurat, Pengendali menyatu, misi berurutan, astronot realistis

1. **Garis zona waktu diperbaiki.** Peta zona lama ternyata stiliran dengan pulau yang salah letak sehingga garis WIB/WITA/WIT tampak salah. Peta baru dibangun dari peta Bumi akurat + pita warna zona + garis batas putih yang selaras dengan garis 3D; saat peta dibuka, rotasi berhenti dan kamera mengarah ke Indonesia.
2. **Kartu Pengendali dihapus.** Status tampil sebagai chip HUD atas-tengah; tombol kamera menjadi mini-toolbar kanan-bawah; kontrol yang benar-benar diperlukan menjadi kegiatan langkah misi (balik arah rotasi, slider kecepatan Bumi, slider rotasi & posisi orbit Bulan).
3. **Halaman depan tata letak baru.** Animasi 3D di kiri, kartu teks di kanan (ponsel: bertumpuk semi-transparan) — keduanya terlihat jelas.
4. **Misi berurutan.** Dalam satu stasiun, Misi 2 baru terbuka setelah Misi 1 tuntas (begitu seterusnya), dengan penanda TERKUNCI dan toast pemandu.
5. **Pengamatan Bulan lebih ramah anak.** Kegiatan bendera selesai ±9 detik (sebelum ±21 detik); perpindahan empat posisi orbit diberi jeda 2,6 detik per posisi.
6. **Tampilan dirapikan.** Tiga titik warna di Bulan dihapus (bendera & label tetap); Panduan Singkat 760px tanpa scroll; tombol musik & efek suara digabung dalam satu popover.
7. **Astronot lebih nyata.** Jari pada sarung tangan, kaca helm bertekstur pantulan bintang + bingkai + lampu samping, tabung oksigen & selang, sol sepatu, patch bendera; halaman depan ditambah komet melintas & bintang berkedip.


## Revisi 14 — peta zona bersih, misi ramah anak, angkasa hidup

1. **Kalimat kegiatan balik arah rotasi** kini menjelaskan arah asli Bumi (berlawanan jarum jam dari Kutub Utara, barat ke timur).
2. **Misi 2 dimulai dari kecepatan normal** — slider eksperimen Misi 1 direset ke 24 jam.
3. **Chip info di kotak simulasi dihapus** (poros 23,5°, catatan skala, dsb.) agar tidak menutupi pandangan.
4. **Peta zona waktu bersih**: label 3D yang menumpuk dihapus (tinggal pin kota + teks peta + legenda), dan kamera peta/perbandingan jam diarahkan tepat ke Indonesia dengan rotasi berhenti.
5. **Misi jam tiga wilayah langsung hijau**: perbandingan jam otomatis membuka peta, keduanya saling menganggap langkah selesai, dan pengamatan hanya butuh beberapa detik.
6. **Legenda WIB/WITA/WIT** hanya tampil di Stasiun 1 (tidak menempel di Stasiun Revolusi).
7. **Revolusi Bulan ±21 detik per putaran** — kegiatan "Jalankan Bulan" selesai wajar.
8. **Ruang angkasa lebih hidup**: hujan meteor berkala, nebula, satelit berpanel matahari, bintang berkedip.
9. **Bumi halaman depan digeser ke tengah** — tidak lagi terpotong tepi kiri.


## Revisi 15 — antarmuka lebih bersih

1. **Semua teks informasi di HUD atas kotak pengamatan dihapus** (terbit/malam abadi, posisi bulan, hari ke-N, status TERKUNCI).
2. **Peta zona waktu tanpa teks menumpuk** — label WIB/WITA/WIT + UTC dihapus dari tekstur peta; cukup legenda bawah & pin kota.
3. **Astronot lebih detail**: kaca helm mengilap + kilau, jari lebih tebal, plus ibu jari.
4. **Tombol kamera (Ikuti Bumi / Atur Ulang) diganti tombol zoom + / −** global.
5. **Pengumuman "Eksperimen selesai — jawab sekarang" dihapus**; soal tampil langsung.
6. **Pengumuman "Aktivitas dijalankan — terus amati" dihapus**.
7. **Geser Bulan tanpa tombol "Jelajahi"** — status "Posisi Bulan pada orbit: N°" diperbarui langsung dan langkah hijau otomatis setelah 4 posisi.


## Revisi 16 — perbaikan tampilan & informasi

1. **Sisa teks komentar pada kotak soal dihapus.**
2. **Pulau Indonesia di peta zona waktu dipulihkan** — penghapusan teks kini presisi (inpainting), kepulauan utuh.
3. **Slider percepat simulasi revolusi (1x–8x)** pada kegiatan satu putaran mengelilingi Matahari.
4. **Rotasi & revolusi Bulan terpisah** — "Jalankan Rotasi Bulan" hanya memutar poros (revolusi jeda).
5. **Slider kecepatan rotasi Bulan dipindah** ke langkah "Amati Bulan berputar pada porosnya".
6. **Tombol Sembunyikan Kalender Fase Bulan diperbaiki** (kartu benar-benar hilang).
7. **Bumi halaman mulai ke tengah** — lintasan orbit Bulan terlihat penuh.
8. **Menu (i) Tentang Media**: tab Tentang Media, Referensi, Kredit, dan Pengembang (dengan foto).


## Revisi 19 — OTABUMI 3D: narasi pemandu, volume suara, dan mode lanskap

1. **Narasi pemandu bersuara** kini tersedia di setiap halaman dan kegiatan: layar pembuka, tujuan pembelajaran, ruang angkasa, popup peta misi setiap stasiun, pengantar setiap misi (diputar otomatis saat tombol Mulai Eksperimen ditekan), **kesimpulan setiap kegiatan** (diputar otomatis saat popup MISI SELESAI muncul), Kapal Induk Refleksi, dan spanduk kemenangan stasiun. Suara narasi menggunakan karakter Indonesia **id-ID-GadisNeural** (pemandu utama) dan **id-ID-ArdiNeural** (narator misi & kesimpulan) dengan kecepatan bicara sedikit dipercepat. Tombol **putar ulang narasi** tersedia di HUD dan pada kartu misi.
2. **Folder `narasi/`** — berisi 28 berkas MP3 narasi (total ±9 menit). Folder **`teks_narasi/`** — berisi teks lengkap setiap narasi (28 berkas .txt) sebagai transkrip.
3. **Pengaturan suara baru** di popover tombol musik HUD: **slider volume Narasi Pemandu**, **slider volume Musik Latar**, dan **slider volume Efek Suara** (0–100%), masing-masing dengan tombol nyala/matikan. Volume tersimpan di localStorage dan langsung berlaku.
4. **Mode lanskap terkunci**: aplikasi kini tampil melebar. Ketika dibuka dalam posisi berdiri (portrait) di tab atau HP, muncul layar penuh **"MIRINGKAN GADGETMU!"** — aplikasi hanya melanjutkan setelah perangkat diputar mendatar (lanskap), termasuk sejak halaman pertama dimuat.
5. **Nama media OTABUMI 3D**: judul jendela, logo HUD kiri-atas, judul sertifikat PDF, jurnal, dan tab Tentang Media kini memakai nama **OTABUMI 3D** (nama panjang: *OTABUMI 3D — Misi Astronot Jagat Raya*).
6. **Sumber Aset** (tab Kredit pada menu (i)): ditambah rincian sumber audio narasi — Edge Text-to-Speech / Azure Neural TTS dengan dua voice Indonesia, lokasi berkas MP3 dan teks narasi.
7. Seluruh fitur Revisi 18 sebelumnya tetap sama; tidak ada fungsi lain yang diubah.

### Struktur berkas narasi
| Berkas | Isi |
|---|---|
| `narasi/p00_boot.mp3` … `p02_resume.mp3` | Layar pembuka, tujuan pembelajaran, pilihan lanjutkan misi |
| `narasi/p10_hub.mp3` | Ruang angkasa (petunjuk navigasi) |
| `narasi/s1_stasiun`, `s2_stasiun`, `s3_stasiun` | Popup peta misi tiap stasiun |
| `narasi/sX_mN.mp3` | Pengantar Misi N pada Stasiun X (9 misi) |
| `narasi/sX_mN_kesimpulan.mp3` | Kesimpulan Misi N pada Stasiun X (9 misi) |
| `narasi/p30_kapal`, `p31_victory`, `p40_rotate` | Kapal Induk Refleksi, kemenangan stasiun, panduan kontrol |

Teks lengkap tiap narasi tersimpan di folder `teks_narasi/` dengan nama berkas yang sama.

## Revisi 20 — OTABUMI 3D: satu suara pria, narasi lambat, alur narasi-misi, dan layout fix

1. **Kecepatan narasi dilambatkan** — seluruh MP3 narasi dibuat ulang dengan rate -10% (sebelumnya +15%).
2. **Satu karakter suara pria** — seluruh narasi kini memakai suara yang sama: **id-ID-ArdiNeural** (sebelumnya campuran Gadis & Ardi).
3. **Narasi otomatis mati/berganti saat pindah halaman** — menutup popup lewat X, membuka kartu misi lain, menekan Mulai Eksperimen, atau keluar stasiun menghentikan narasi yang sedang berbunyi.
4. **Narasi ajakan menjawab soal** — saat semua kegiatan eksperimen selesai dan pilihan jawaban muncul, narasi baru berbunyi: "Sekarang, setelah melakukan eksperimen, saatnya menjawab pertanyaannya … pilih satu jawaban dari tiga pilihan!" (berkas `sX_mN_soal`).
5. **Narasi "Jawabanmu betul"** (`p32_benar`) diputar lebih dulu setelah menjawab benar; popup MISI SELESAI baru muncul setelah narasi selesai.
6. **Tombol "Putar Narasi Misi" dihapus** — narasi pengantar misi kini diputar OTOMATIS saat kartu misi dibuka ("Misi … Klik Mulai Eksperimen untuk mengetahui jawabannya!").
7. **Spanduk kemenangan menunggu narasi** — narasi "Misi selesai! Penyelidikanmu berhasil…" diselesaikan dulu, baru otomatis kembali ke ruang angkasa.
8. **Blok "SEBELUM MEMULAI"** beserta keterangannya dihapus dari semua kartu misi — tersisa kotak **Tujuan misi**.
9. **Narasi menu atas** — Saku Konsep (`p51_saku`), Tentang Media (`p50_tentang`), dan Panduan Singkat (`p40_rotate`, kini ada tombol X) bersuara otomatis saat dibuka.
10. **Stasiun 2 misi musim** — posisi Bumi kembali ke Februari saat kartu dibuka agar evolusi Februari → Maret terlihat saat "Tampilkan Maret" diklik.
11. **Lafal khatulistiwa diperbaiki** — salah ketik "khatulistiqa" (terdengar "khatulistika") pada narasi s2_m3_kesimpulan diperbaiki.
12. **Stasiun 3** — tulisan status teknis "Posisi Bulan pada orbit: N° — X posisi teramati" dihapus dari teks langkah.
13. **Popup hanya ditutup lewat tombol X / tombol aksinya** — klik di luar popup, tombol Escape, dan klik luar popover suara tidak lagi menutup.
14. **Layout fix** — tata letak sama di HP lanskap, tablet, PC, dan laptop: panel misi selalu di kanan, kartu pembuka selalu di kanan, panel tidak pernah turun ke bawah panggung.
15. Tidak ada perubahan lain di luar butir di atas.

### Struktur berkas narasi (Revisi 20 — 40 berkas)
| Berkas | Isi |
|---|---|
| `narasi/p00_boot.mp3` … `p02_resume.mp3` | Layar pembuka, tujuan pembelajaran, pilihan lanjutkan misi |
| `narasi/p10_hub.mp3` | Ruang angkasa (petunjuk navigasi) |
| `narasi/p40_rotate`, `p50_tentang`, `p51_saku` | Panduan Singkat, Tentang Media, Saku Konsep |
| `narasi/s1_stasiun`, `s2_stasiun`, `s3_stasiun` | Popup peta misi tiap stasiun |
| `narasi/sX_mN.mp3` | Pengantar Misi N (otomatis saat kartu misi dibuka) |
| `narasi/sX_mN_soal.mp3` | Ajakan menjawab soal (saat eksperimen selesai) |
| `narasi/sX_mN_kesimpulan.mp3` | Kesimpulan Misi N (popup MISI SELESAI) |
| `narasi/p30_kapal`, `p31_victory`, `p32_benar` | Kapal Induk, kemenangan stasiun, jawaban benar |

## Revisi 21 — OTABUMI 3D: narasi setiap kegiatan, tombol ringkas, satu tombol mute, panggung fix 1280x720

1. **Narasi setiap kegiatan (28 berkas baru `sX_mN_aL`)** — saat tombol Mulai Eksperimen ditekan, kegiatan muncul langsung dan narasi kegiatan pertama otomatis berbunyi; setiap kegiatan berikutnya berbunyi begitu kegiatan sebelumnya selesai. Contoh: `s1_m2_a1` — "Ikuti penanda Jakarta saat terkena cahaya Matahari, yaitu saat siang, dan saat membelakangi cahaya, yaitu saat malam."
2. **Narasi dibersihkan** — sapaan "Peneliti Muda" di akhir kalimat dan "..., ya!" dihapus dari 9 narasi (p00_boot, p02_resume, p10_hub, p30_kapal, p31_victory, p32_benar, p50_tentang, p51_saku, s3_m3_kesimpulan); MP3 terkait dibuat ulang.
3. **Dua teks layar dihapus** (perilakunya tetap): "Saat rotasi berjalan, revolusi Bulan dijeda agar porosnya mudah diamati." (Stasiun 3) dan "1,00x adalah kecepatan simulasi awal." (bantuan penggeser revolusi Bulan).
4. **Tab Saku Konsep dilebarkan** 640px menjadi 900px.
5. **Satu tombol mute** — tiga tombol matikan (narasi/musik/efek suara) digabung menjadi "Matikan Semua Suara / Nyalakan Semua Suara" di bagian paling bawah popover pengaturan suara; volume tiap kanal tetap bisa diatur.
6. **Audit seluruh tombol kegiatan** — label dipersingkat di 3 stasiun (contoh: "Tampilkan Maret" menjadi "Maret", "Tampilkan Kartu Pengamatan" menjadi "Tampilkan Kartu", "Amati Gerak Semu Matahari" menjadi "Gerak Semu", "Balik Arah Rotasi (utk eksperimen)" menjadi "Balik Arah").
7. **Panggung fix (fit stage) 1280x720** — konsep dari aplikasi referensi Laboratorium Maya IPAS: seluruh antarmuka dirancang pada panggung tetap lalu diskalakan seragam, sehingga tata letak dan ukuran teks otomatis menyesuaikan HP, tablet, PC, dan laptop tanpa teks bertumpuk; halaman depan di HP tidak lagi ter-zoom berlebihan (perbaikan masukan 11 dan 12).

### Struktur berkas narasi (Revisi 21 — 68 berkas)
| Berkas | Isi |
|---|---|
| `narasi/p00_boot.mp3` … `p02_resume.mp3` | Layar pembuka, tujuan pembelajaran, pilihan lanjutkan misi |
| `narasi/p10_hub.mp3` | Ruang angkasa (petunjuk navigasi) |
| `narasi/p40_rotate`, `p50_tentang`, `p51_saku` | Panduan Singkat, Tentang Media, Saku Konsep |
| `narasi/s1_stasiun`, `s2_stasiun`, `s3_stasiun` | Popup peta misi tiap stasiun |
| `narasi/sX_mN.mp3` | Pengantar Misi N (otomatis saat kartu misi dibuka) |
| `narasi/sX_mN_aL.mp3` | **Narasi setiap kegiatan** (kegiatan pertama saat Mulai Eksperimen ditekan; kegiatan berikutnya saat terbuka) |
| `narasi/sX_mN_soal.mp3` | Ajakan menjawab soal (saat eksperimen selesai) |
| `narasi/sX_mN_kesimpulan.mp3` | Kesimpulan Misi N (popup MISI SELESAI) |
| `narasi/p30_kapal`, `p31_victory`, `p32_benar` | Kapal Induk, kemenangan stasiun, jawaban benar |

## Revisi 22 — OTABUMI 3D: hapus kotak kuning jawaban, kalender di kotak pengamatan, urutan tombol menu, lafal plus, kunci kegiatan sampai narasi tuntas

1. **Kotak penjelasan kuning di bawah pilihan jawaban DIHAPUS** — contohnya "Revolusi Bumi adalah gerakan Bumi mengelilingi Matahari. Satu kali revolusi berlangsung sekitar 365¼ hari atau satu tahun." — dihapus dari semua soal di 3 stasiun karena penjelasan sudah cukup dibacakan narasi + popup **KESIMPULAN MISI** setelah menjawab benar.
2. **Kalender Fase Bulan dipindah ke KOTAK PENGAMATAN** — kini menempel di panggung 3D sisi **kiri-atas, tepat di seberang jendela teleskop** (kanan-atas), tidak lagi muncul di panel kanan. Tetap hanya tampil saat tombol "Kalender Fase" (Misi 3 Stasiun 3) ditekan; otomatis tertutup saat pindah misi atau keluar-masuk stasiun.
3. **Urutan tombol menu kanan-atas** (dari kiri menuju pojok kanan): **Layar Penuh → Reset Misi (ikon saja) → Putar Ulang Narasi → Pengaturan Suara → Buku Saku (ikon saja) → Informasi**. Tulisan pada tombol Reset Misi dan Buku Saku dihapus (tinggal ikon + keterangan saat ditahan). Tombol "Panduan Singkat" **digabung ke tombol Informasi** sebagai tab **Panduan Singkat** (modal Informasi kini 5 tab; tab tersebut otomatis bersuara saat dibuka).
4. **Lafal "plus" diperbaiki** — pada narasi halaman ruang angkasa (`p10_hub`) dan Panduan Singkat (`p40_rotate`), kata "plus" kini dilafalkan /plus/ dengan vokal /u/ (sebelumnya terdengar "plas"). Kedua MP3 dibuat ulang; terverifikasi melalui analisis forman vokal (F2 ±940 Hz = vokal /u/).
5. **Kalimat layar penuh ditambahkan** pada narasi halaman angkasa: *"Untuk memperluas tampilan, silakan tekan tombol layar penuh di bagian kanan atas."*
6. **Kegiatan berikutnya menunggu narasi tuntas** — ketika satu kegiatan selesai tetapi narasinya masih berbunyi, kegiatan berikutnya tetap **terkunci** (muncul catatan "Dengarkan narasinya dulu") sampai narasi itu selesai; baru kemudian kegiatan berikutnya bersuara dan tombolnya aktif. Kegiatan juga terkunci selama narasinya sendiri berbunyi, dan narasi ajakan soal menunggu narasi kegiatan terakhir tuntas. Jika narasi dimatikan/di-mute, kegiatan langsung aktif tanpa menunggu.

## Revisi 23 — OTABUMI 3D: pelafalan "ples", urutan kegiatan instruksi-tombol-amati, narasi dua bagian, kredit edge-tts, unduh ZIP offline

1. **Pelafalan "plus" = "ples"** — pada narasi halaman ruang angkasa (`p10_hub`) dan Panduan Singkat (`p40_rotate`), kata "plus" kini dilafalkan **"ples"** (ejaan TTS "ples", sebelumnya "ploos"). Kedua MP3 dibuat ulang; transkrip `teks_narasi/` tetap ditulis "plus".
2. **Tulisan kunci kegiatan dihapus** — "Dengarkan narasinya dulu" dan "Selesaikan kegiatan sebelumnya dulu" tidak lagi muncul. Kegiatan terkunci tetap tampak **redup** dengan tombol/penggeser nonaktif; seluruh mekanisme kunci dari Revisi 22 tetap berlaku.
3. **Urutan tata letak kegiatan dibalik** (berlaku di seluruh **28 kegiatan**, semua stasiun dan misi): **(1) AJAKAN MENEKAN TOMBOL** — mis. *"Tekan tombol rotasi Bulan."* — di paling atas, **(2) TOMBOL/PENGGESES** di tengah, **(3) INSTRUKSI PENGAMATAN** — mis. *"Amati Bulan berputar pada porosnya. Perhatikan bendera penanda di permukaan Bulan yang ikut berputar."* — di bawahnya. Teks tiap kegiatan disesuaikan (bagian ajakan dipisah dari bagian pengamatan).
4. **Narasi kegiatan dua bagian** — bagian 1 (*ajakan tombol*, berkas baru `sX_mN_aL_act`, 27 berkas) diputar otomatis saat kegiatan terbuka; bagian 2 (*instruksi pengamatan*, `sX_mN_aL` dibuat ulang) diputar **setelah pemain menekan tombol utama** kegiatan itu — masing-masing hanya sekali. Kegiatan tanpa tombol (geser posisi Bulan, `s3_m3_a2`) tetap memakai satu narasi gabungan.
5. **Kredit audio narasi** kini berbunyi: *"seluruh narasi pemandu dihasilkan melalui Microsoft Edge Text-to-Speech (edge-tts) memakai suara neural pria bahasa Indonesia id-ID-ArdiNeural."* (tab Kredit, menu Informasi).
6. **Unduh Lab Maya (ZIP)** — tab Tentang Media menambah kotak **"Unduh Lab Maya (ZIP)"**: pemain mengunduh `unduh/OTABUMI-3D-lab-maya.zip` (seluruh aplikasi; folder `unduh/` sendiri tidak ikut di dalamnya agar ukuran tidak berlipat ganda), mengekstraknya ke satu folder, lalu membuka `index.html` — seluruh media (simulasi 3D, narasi, musik, kuis) berjalan **luring tanpa internet**. Narasi `p50_tentang` ikut diperbarui (menyinggung tombol unduh).

## Revisi 24 — jeda pengamatan antarkegiatan + narasi angkasa setelah stasiun selesai

1. **Jeda pengamatan antarkegiatan** — setelah narasi pengamatan satu kegiatan selesai, aplikasi berdiam dulu selama waktu pengamatan yang relevan (4,5–8 detik per kegiatan), baru narasi kegiatan berikutnya muncul: *"Kalau kamu sudah selesai mengamati, selanjutnya tekan tombol …"*. Selama jeda, kegiatan berikutnya tetap terkunci. Berlaku di seluruh 28 kegiatan, semua misi dan stasiun, termasuk jeda sebelum narasi ajakan menjawab soal.
2. **Narasi ruang angkasa setelah stasiun selesai** — kembali ke ruang angkasa setelah menuntaskan sebuah stasiun, narasi mengajak memilih stasiun lain (`p11_hub_done`); bila ketiga stasiun telah tuntas, narasi mengarahkan ke Kapal Induk Refleksi (`p12_hub_all`).
3. 19 narasi dibuat ulang dan 2 narasi baru ditambahkan (total 97 MP3 + 97 transkrip di `teks_narasi/`).

## Revisi 25 — "tombol tambah dan tombol kurang", narasi semua tab Informasi, pilihan jawaban menyusul narasi

1. **Narasi zoom** — "tombol plus dan minus" pada narasi ruang angkasa dan Panduan Singkat diganti "tombol tambah dan tombol kurang" (2 MP3 dibuat ulang).
2. **Narasi setiap tab Informasi** — tab Referensi (`p52_referensi`), Kredit (`p53_kredit`), dan Pengembang (`p54_pengembang`) kini bersuara otomatis saat dibuka, menyertai Tentang Media dan Panduan Singkat.
3. **Pilihan jawaban menyusul narasi** — setelah eksperimen selesai, pertanyaan tampil lebih dulu; teks pilihan A/B/C muncul berbarengan dengan dimulainya narasi ajakan menjawab soal (sebelumnya langsung tampil).

## Revisi 26 — narasi jawaban salah, narasi Pengembang diringkas, aplikasi lebih ringan

1. **Narasi saat jawaban salah** — setiap kali pemain memilih jawaban salah pada soal misi, berbunyi narasi baru *"Ups, jawabanmu belum tepat. Silakan coba lagi!"* (`p33_salah`) — pasangan narasi "Jawabanmu betul!". Berbunyi di seluruh soal 3 stasiun; bila pemain langsung menemukan jawaban benar, narasi salah otomatis terpotong dan berganti alur "Jawabanmu betul!" seperti biasa.
2. **Narasi tab Pengembang diringkas** — kalimat *"Kamu bisa mengikuti kegiatan pembelajaran serunya di YouTube, TikTok, dan Instagram Bu Guru Titik."* dihapus dari narasi (`p54_pengembang` dibuat ulang, 21,9 → 15,1 detik); tampilan tab Pengembang tidak berubah.
3. **Lebih ringan saat dibuka, tampilan 100% tetap** — berkas fallback tekstur `texture_data.js` (1,58 MB) tidak lagi dimuat saat halaman dibuka; total skrip awal turun dari ±2,35 MB menjadi ±0,77 MB (±3x lebih ringan). Bila aplikasi dibuka via `file://` (PNG gagal karena CORS), berkas fallback dimuat otomatis dan bola tetap bertekstur penuh — hasil akhir di layar sama persis. Lewat `server.js`, aset teks kini dikirim ter-GZIP dan media boleh di-cache 1 hari.

## Revisi 27 — narasi "Maaf" & "Hebat! Jawabanmu betul!", warna peta zona baru, negara terwarnai di bola bumi, label tombol disamakan dengan narasi

1. **Narasi jawaban salah** — "Ups" diganti "Maaf": *"Maaf, jawabanmu belum tepat. Silakan coba lagi!"* (`p33_salah` dibuat ulang). Alur pemutaran tetap sama seperti Revisi 26.
2. **Narasi jawaban benar** — urutannya dibalik menjadi *"Hebat! Jawabanmu betul!"* (`p32_benar` dibuat ulang; sebelumnya "Jawabanmu betul! Hebat sekali!").
3. **Peta zona waktu (Stasiun 1)** — WIB kini **HIJAU** dan WIT kini **MERAH** (WITA tetap kuning); warna biru/ungu lama sulit terbaca saat permukaan Bumi terkena simulasi sinar Matahari. Perubahan berlaku konsisten pada tekstur peta, pin + label kota, legenda peta, kartu jam perbandingan, dan peta Saku Konsep.
4. **Bola bumi Stasiun Revolusi (Stasiun 2)** — wilayah negara kini terwarnai pada bola bumi (tekstur baru `earth_negara.png`): **Indonesia hijau**, **Jepang merah**, **Australia oranye** — bukan biru/ungu dan tetap jelas saat kena sinar Matahari, sehingga pemain tahu letak negara yang diamatinya. Label "Indonesia" ikut hijau; tetangga (Malaysia, Korea, Papua Nugini, Selandia Baru) tidak ikut terwarnai.
5. **Label tombol = nama narasi** — seluruh tombol kegiatan di semua misi dan stasiun diperiksa terhadap narasinya; 7 tombol yang namanya berbeda disamakan, mis. narasi "Tekan tombol bendera penanda." kini tombolnya juga "Bendera Penanda" (bukan "Tampilkan Bendera"), "Peta Zona Waktu" (bukan "Buka Peta"), "Garis Sumbu", "Perbandingan Jam", "Teleskop", "Kalender Fase", dan "Orbit Matahari". Setelah ditekan, tombol penyembunyi diberi awalan "Sembunyikan ...".
