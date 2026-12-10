/* ============================================================
   OTABUMI 3D — panels.js
   Fitur pendukung pedagogis:
   1. SAKU KONSEP — ringkasan teori mandiri selaras outline:
      Rotasi Bumi, Revolusi Bumi, Gerakan Bulan, Zona Waktu,
      dan Fase Bulan.
   2. KAPAL INDUK REFLEKSI — Jurnal Lab otomatis, tantangan HOTS
      Refleksi Proses Pembelajaran dan sertifikat penyelesaian PDF.
   ============================================================ */
'use strict';

const Panels = (() => {

  /* =================== SAKU KONSEP =================== */
  const KONSEP = [
    {
      id: 'rotasi', judul: 'Rotasi Bumi', ikon: 'rotate',
      svg: `<svg viewBox="0 0 120 84">
        <circle cx="60" cy="42" r="26" fill="#2f7fd0"/>
        <path d="M34 42a26 26 0 0 0 52 0" fill="#3f9bea" opacity=".5"/>
        <path d="M60 -2v84" stroke="#d9c6ff" stroke-width="2" stroke-dasharray="4 4"/>
        <path d="M30 26A34 34 0 0 1 90 26" fill="none" stroke="#ffb02e" stroke-width="3" marker-end="url(#ar)"/>
        <defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 6 3 0 6Z" fill="#ffb02e"/></marker></defs>
        <circle cx="104" cy="20" r="7" fill="#ffd53e"/>
        <text x="60" y="80" fill="#bfeaff" font-size="9" text-anchor="middle">berlawanan arah jarum jam</text>
      </svg>`,
      isi: `<p><b>Pengertian:</b> Rotasi Bumi adalah gerakan Bumi <b>berputar pada poros atau sumbunya</b> (garis khayal Kutub Utara–Kutub Selatan). Satu putaran memakan waktu <b>23 jam 56 menit</b> — dibulatkan <b>24 jam (1 hari)</b>.</p>
      <p>Arah rotasi Bumi: <b>berlawanan arah jarum jam</b> jika dilihat dari Kutub Utara. Bumi bergerak dengan kecepatan konstan dan stabil, itulah sebabnya kita <b>tidak merasakan</b> gerakannya.</p>
      <p><b>Pengaruh rotasi Bumi:</b> (1) terjadinya <b>siang dan malam</b>, (2) <b>gerak semu harian Matahari</b> (seolah-olah bergerak dari timur ke barat), (3) <b>perbedaan waktu</b> di berbagai wilayah Bumi, dan (4) <b>pembagian zona waktu</b> Indonesia: WIB, WITA, WIT.</p>`
    },
    {
      id: 'revolusi', judul: 'Revolusi Bumi', ikon: 'orbit',
      svg: `<svg viewBox="0 0 120 84">
        <circle cx="60" cy="42" r="10" fill="#ffd53e"/>
        <ellipse cx="60" cy="42" rx="46" ry="26" fill="none" stroke="#37e6ff" stroke-width="1.6" stroke-dasharray="5 4"/>
        <circle cx="100" cy="60" r="6" fill="#2f7fd0"/>
        <path d="M92 54l6 4" stroke="#ffb02e" stroke-width="2.4"/>
        <text x="60" y="16" fill="#bfeaff" font-size="9" text-anchor="middle">365¼ hari = 1 tahun</text>
      </svg>`,
      isi: `<p><b>Pengertian:</b> Revolusi Bumi adalah gerakan Bumi <b>mengelilingi Matahari</b> pada orbit berbentuk elips. Satu kali revolusi memakan waktu <b>365,25 hari (1 tahun)</b>.</p>
      <p>Selama berevolusi, poros Bumi <b>miring 23,5°</b> dan ujungnya <b>selalu menunjuk arah yang sama</b> — karena itu tidak semua daerah mendapat sinar Matahari dalam jumlah yang sama sepanjang tahun.</p>
      <p><b>Pengaruh revolusi Bumi:</b> (1) terjadinya <b>pergantian musim</b> di berbagai wilayah Bumi, (2) <b>perbedaan lama waktu siang dan malam</b> di beberapa wilayah, (3) <b>empat musim</b> di wilayah subtropis (semi, panas, gugur, dingin), dan (4) <b>dua musim</b> di wilayah khatulistiwa (hujan dan kemarau).</p>`
    },
    {
      id: 'bulan', judul: 'Gerakan Bulan', ikon: 'moon',
      svg: `<svg viewBox="0 0 120 84">
        <circle cx="60" cy="42" r="12" fill="#2f7fd0"/>
        <ellipse cx="60" cy="42" rx="44" ry="30" fill="none" stroke="#b79bff" stroke-width="1.6" stroke-dasharray="5 4"/>
        <circle cx="20" cy="42" r="7" fill="#c9d2e0"/>
        <circle cx="100" cy="42" r="7" fill="#c9d2e0"/>
        <circle cx="14" cy="10" r="6" fill="#ffd53e"/>
        <text x="60" y="80" fill="#bfeaff" font-size="9" text-anchor="middle">27 hari 8 jam / putaran</text>
      </svg>`,
      isi: `<p><b>Pengertian:</b> Bulan merupakan <b>satelit alami Bumi</b>. Bulan melakukan <b>rotasi</b> (berputar pada porosnya) dan <b>revolusi</b> (mengelilingi Bumi) selama <b>27 hari 8 jam</b>. Bulan juga <b>ikut mengelilingi Matahari bersama Bumi</b>.</p>
      <p>Waktu rotasi Bulan <b>sama dengan</b> waktu revolusinya — itulah sebabnya <b>sisi Bulan yang terlihat dari Bumi selalu sama</b>.</p>
      <p><b>Pengaruh gerakan Bulan:</b> (1) terjadinya <b>perubahan bentuk Bulan</b> yang terlihat dari Bumi (fase Bulan), dan (2) munculnya <b>berbagai fase Bulan</b>: Bulan Baru, Bulan Sabit, Bulan Setengah, dan Bulan Purnama.</p>`
    },
    {
      id: 'zona', judul: 'Zona Waktu', ikon: 'clock',
      svg: `<svg viewBox="0 0 120 84">
        <circle cx="34" cy="42" r="20" fill="#2f7fd0"/>
        <path d="M34 22a20 20 0 0 1 0 40" fill="#1c4d8f"/>
        <text x="76" y="22" fill="#7fe6ff" font-size="9">WIB  = GMT+7</text>
        <text x="76" y="42" fill="#ffd27a" font-size="9">WITA = GMT+8</text>
        <text x="76" y="62" fill="#d9c6ff" font-size="9">WIT  = GMT+9</text>
      </svg>`,
      isi: `<p>Satu putaran penuh Bumi = <b>360°</b> dalam <b>24 jam</b>, artinya Bumi berputar <b>15° setiap jam</b>. Maka Bumi dibagi menjadi <b>24 zona waktu</b>; setiap 15° garis bujur = 1 jam. Patokan internasionalnya adalah kota <b>Greenwich</b> di Inggris (bujur 0°).</p>
      <p><b>Akibat rotasi Bumi</b>, terjadi perbedaan waktu di berbagai wilayah: daerah di timur lebih dulu melihat Matahari sehingga waktunya lebih cepat.</p>
      <p>Indonesia sangat luas, sehingga dibagi menjadi <b>3 zona waktu</b>: <b>WIB</b> (GMT+7) — Jakarta &amp; pulau barat, <b>WITA</b> (GMT+8) — Makassar &amp; bagian tengah, <b>WIT</b> (GMT+9) — Jayapura &amp; bagian timur. Setiap zona berselisih <b>1 jam</b>.</p>`
    },
    {
      id: 'fase', judul: 'Fase Bulan', ikon: 'calendar',
      svg: `<svg viewBox="0 0 120 84">
        <circle cx="18" cy="42" r="9" fill="#0c1226" stroke="#8fa4c9" stroke-width="1"/>
        <path d="M44 33a9 9 0 0 0 0 18 13 13 0 0 1 0-18Z" fill="#f2ead2"/>
        <circle cx="72" cy="42" r="9" fill="#f2ead2"/>
        <path d="M96 42l0 0Z" fill="none"/>
        <circle cx="100" cy="42" r="9" fill="#f2ead2" opacity="0"/>
        <path d="M98 33a9 9 0 1 0 0 18 12 12 0 0 1 0-18Z" fill="#f2ead2"/>
        <circle cx="14" cy="10" r="5" fill="#ffd53e"/>
        <text x="60" y="74" fill="#bfeaff" font-size="9" text-anchor="middle">baru · sabit · setengah · purnama</text>
      </svg>`,
      isi: `<p>Bulan <b>tidak punya cahaya sendiri</b> — ia <b>memantulkan cahaya Matahari</b>. Perubahan bentuk Bulan yang kita lihat terjadi karena <b>perubahan posisinya terhadap Matahari</b> akibat revolusi Bulan mengelilingi Bumi.</p>
      <p><b>Urutan fase Bulan:</b> Bulan Baru → Bulan Sabit Muda → Bulan Setengah (Kuartal Pertama) → Bulan Cembung → <b>Bulan Purnama</b> → berkurang kembali (Cembung Tua → Setengah Tua → Sabit Tua) → Bulan Baru lagi. Satu siklusnya <b>±29,5 hari</b> — itulah dasar kalender Bulan.</p>
      <p>Bulan <b>tidak pernah menghilang</b>; yang berubah hanyalah bagian terangnya yang terlihat dari Bumi.</p>`
    }
  ];

  function openSaku() {
    const root = document.getElementById('modalRoot');
    let cur = 0;
    root.innerHTML = `
      <div class="modal saku-modal">
        <div class="modal-head">
          <h3>${iconSVG('book')} Saku Konsep — Bekal Teori Peneliti</h3>
          <button class="ic-btn" data-close>${iconSVG('x')}</button>
        </div>
        <div class="saku-tabs">
          ${KONSEP.map((k, i) => `<button class="saku-tab" data-i="${i}">${iconSVG(k.ikon, 17)}<span>${k.judul}</span></button>`).join('')}
        </div>
        <div class="saku-body" id="sakuBody"></div>
      </div>`;
    const body = root.querySelector('#sakuBody');
    const tabs = [...root.querySelectorAll('.saku-tab')];
    function show(i) {
      cur = i;
      const k = KONSEP[i];
      tabs.forEach((t, j) => t.classList.toggle('on', j === i));
      body.innerHTML = `
        <div class="saku-grid">
          <div class="saku-fig">${k.svg}</div>
          <div class="saku-txt">${k.isi}</div>
        </div>`;
    }
    tabs.forEach(t => t.addEventListener('click', () => { AudioSys.play('flip'); show(+t.dataset.i); }));
    root.querySelector('[data-close]').addEventListener('click', closeModal);
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    show(0);
    /* Revisi 20: narasi Saku Konsep otomatis saat dibuka */
    Narasi.play('p51_saku');
  }


  /* ============ Modal TENTANG MEDIA / INFORMASI (5 tab) ============
     Revisi 16: modal 4 tab. Revisi 22: tombol bantuan terpisah dihapus —
     Panduan Singkat menjadi tab ke-2 di dalam modal Informasi ini.
     Revisi 25: SETIAP tab bersuara otomatis saat dibuka (properti narasi):
     media → p50_tentang, panduan → p40_rotate, referensi → p52_referensi,
     kredit → p53_kredit, pengembang → p54_pengembang. */
  const TENTANG_TABS = [
    {
      id: 'media', ikon: 'orbit', judul: 'Tentang Media', narasi: 'p50_tentang',
      isi: `
        <p><b>OTABUMI 3D — Misi Astronot Jagat Raya</b> (Laboratorium Maya IPAS — Rotasi dan Revolusi Bumi) adalah media pembelajaran interaktif tiga dimensi untuk IPAS Kelas VI Sekolah Dasar. Media ini mengajak murid berperan sebagai Peneliti Muda yang menjelajahi tiga kubah laboratorium: gerak rotasi Bumi dan perbedaan waktu antarwilayah Indonesia, revolusi Bumi dan pergantian musim, serta gerakan Bulan yang menghasilkan fase Bulan dan kunci pasang surut.</p>
        <p>Setiap stasiun berisi <b>tiga misi penyelidikan</b> berurutan: murid menjalankan simulasi tiga dimensi — memutar Bumi, menggeser posisi Bulan pada orbitnya, mengamati bendera penanda di permukaan Bulan — lalu menjawab pertanyaan pemahaman. Langkah pengamatan tercentang hijau secara otomatis ketika bukti pengamatan terpenuhi, sehingga guru dapat memantau kemajuan tiap murid langsung dari aplikasi. Setiap misi juga dilengkapi <b>narasi pemandu bersuara</b> yang dapat diputar ulang kapan saja.</p>
        <p>Media dirancang dapat dijalankan <b>luring (offline)</b>: cukup buka berkas <i>index.html</i> pada peramban, tanpa instalasi maupun koneksi internet.</p>
        <div class="unduh-box">
          <div class="unduh-teks">
            <b>Unduh Lab Maya (ZIP)</b>
            <span>Ingin memainkan lab maya ini tanpa internet? Unduh berkas ZIP-nya, ekstrak seluruh isinya ke satu folder, lalu buka <i>index.html</i>. Seluruh fitur — simulasi tiga dimensi, narasi pemandu, musik, dan kuis — berjalan luring tanpa instalasi.</span>
          </div>
          <a class="btn primary unduh-btn" href="unduh/OTABUMI-3D-lab-maya.zip" download="OTABUMI 3D - Misi Astronot Jagat Raya.zip">${iconSVG('download', 18)}<span>Unduh ZIP Lab Maya</span></a>
        </div>`
    },
    {
      /* Revisi 22: Panduan Singkat dipindah dari tombol bantuan terpisah
         menjadi tab di dalam modal Informasi. */
      id: 'panduan', ikon: 'help', judul: 'Panduan Singkat', narasi: 'p40_rotate',
      isi: `
        <div class="help-grid">
          <div><b>Pilih stasiun:</b> Klik stasiun tujuan. Astronot akan berpindah otomatis.</div>
          <div><b>Pilih tujuan:</b> klik salah satu stasiun / kapal induk</div>
          <div><b>Putar pandangan:</b> seret kanvas dengan mouse kiri / 1 jari</div>
          <div><b>Pan (geser pandangan):</b> drag tombol kanan, tahan Shift + drag, atau geser 2 jari bersamaan</div>
          <div><b>Zoom:</b> scroll, cubit dua jari, atau tombol + / −</div>
          <div><b>Layar penuh:</b> tekan tombol layar penuh di pojok kanan atas</div>
          <div><b>Alur misi:</b> Kartu Misi → Daftar Penyelidikan (lakukan eksperimennya dulu, lalu jawab soalnya)</div>
          <div><b>Daftar Penyelidikan:</b> lakukan eksperimen di lab supaya langkahnya menyala — soalnya terbuka setelah eksperimen selesai</div>
          <div><b>Hadiah:</b> selesaikan 3 stasiun untuk membuka Kapal Induk Refleksi</div>
        </div>`
    },
    {
      id: 'referensi', ikon: 'book', judul: 'Referensi', narasi: 'p52_referensi',
      isi: `
        <h4>Referensi Materi</h4>
        <p>Diadaptasi dari buku: Amalia Fitri, Ati Haviati Oktora, Ekatania Tresnasari, dan Maria Jeanindya Wahyudi. (2025). <i>Ilmu Pengetahuan Alam dan Sosial untuk SD/MI Kelas VI</i>. Kementerian Pendidikan Dasar dan Menengah Republik Indonesia. ISBN 978-634-00-2164-6. — Bab 6: Mengembara di Jagat Raya (halaman 141–162).</p>
        <h4>Tema / Topik Pembelajaran</h4>
        <p>Rotasi dan revolusi Bumi serta Bulan dalam tata surya dan kaitannya dengan peristiwa sehari-hari: pergantian siang–malam, perbedaan waktu WIB–WITA–WIT, pergantian musim, dan fase Bulan.</p>
        <h4>Tujuan Pembelajaran</h4>
        <p>Murid dapat menjelaskan hubungan rotasi dan revolusi di tata surya dengan peristiwa sehari-hari di Bumi.</p>`
    },
    {
      id: 'kredit', ikon: 'star', judul: 'Kredit', narasi: 'p53_kredit',
      isi: `
        <h4>Sumber Aset</h4>
        <p><b>Seluruh aset media ini dibuat sendiri (original)</b> oleh pengembang bersama asisten kecerdasan buatan <b>z.ai</b> — bukan hasil unduhan dari sumber pihak ketiga — meliputi:</p>
        <ul>
          <li><b>Model &amp; elemen 3D</b>: Bumi, Bulan, Matahari, planet, astronot, kapal induk, kubah laboratorium, dan seluruh properti adegan — dibangun dari primitif geometri Three.js.</li>
          <li><b>Tekstur</b>: peta Bumi siang, peta zona waktu WIB/WITA/WIT, permukaan Bulan, Matahari, dan planet — digambar secara prosedural.</li>
          <li><b>Audio</b>: musik latar dan seluruh efek suara (klik, sapuan, bintang, salah) — disintesis melalui Web Audio API.</li>
          <li><b>Audio narasi pemandu</b>: seluruh narasi pemandu dihasilkan melalui <b>Microsoft Edge Text-to-Speech (edge-tts)</b> memakai suara neural pria bahasa Indonesia <i>id-ID-ArdiNeural</i>.</li>
          <li><b>Ikon</b>: digambar sebagai SVG khusus media ini.</li>
          <li><b>Font</b>: Rajdhani dan Noto Sans (Google Fonts, lisensi terbuka SIL Open Font License).</li>
        </ul>
        <p>Pustaka pihak ketiga: <b>Three.js</b> (lisensi terbuka MIT) untuk render tiga dimensi.</p>`
    },
    {
      id: 'pengembang', ikon: 'user', judul: 'Pengembang', narasi: 'p54_pengembang',
      isi: `
        <div class="dev-grid">
          <div class="dev-foto"><img src="assets/img/dev-photo.png" alt="Foto Titik Ambarwati, S.Pd."></div>
          <div class="dev-info">
            <h4>Identitas Pengembang</h4>
            <p><b>Nama:</b> Titik Ambarwati, S.Pd.<br>
            <b>Instansi:</b> SD Negeri 1 Petuguran<br>
            <b>Peran:</b> Guru &amp; Pengembang Media Pembelajaran<br>
            <b>Media:</b> OTABUMI 3D — Misi Astronot Jagat Raya · IPAS SD Kelas VI</p>
            <h4>Media Sosial</h4>
            <p class="dev-sosial">
              YouTube: youtube.com/@bugurutitik<br>
              TikTok: tiktok.com/@BuGuruTitik<br>
              Instagram: instagram.com/BuGuruTitik
            </p>
          </div>
        </div>`
    }
  ];

  function openTentang() {
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal tentang-modal">
        <div class="modal-head">
          <h3>${iconSVG('info')} Tentang Media Ini</h3>
          <button class="ic-btn" data-close>${iconSVG('x')}</button>
        </div>
        <div class="saku-tabs tentang-tabs">
          ${TENTANG_TABS.map((t, i) => `<button class="saku-tab" data-i="${i}">${iconSVG(t.ikon, 17)}<span>${t.judul}</span></button>`).join('')}
        </div>
        <div class="saku-body" id="tentangBody"></div>
      </div>`;
    const body = root.querySelector('#tentangBody');
    const tabs = [...root.querySelectorAll('.saku-tab')];
    function show(i) {
      tabs.forEach((t, j) => t.classList.toggle('on', j === i));
      body.innerHTML = TENTANG_TABS[i].isi;
      if (typeof AudioSys !== 'undefined') AudioSys.play('flip');
      /* Revisi 22: tab Panduan Singkat bersuara sendiri (p40_rotate);
         meninggalkan tab itu menghentikan narasinya.
         Revisi 25: kini SETIAP tab punya narasinya sendiri — diputar saat
         tab dibuka (Narasi.play otomatis menghentikan narasi tab lama).
         Menekan tab yang sedang aktif TIDAK mengulang narasinya dari awal. */
      const nk = TENTANG_TABS[i].narasi;
      if (nk && Narasi.playingKey() !== nk) Narasi.play(nk);
    }
    tabs.forEach(t => t.addEventListener('click', () => show(+t.dataset.i)));
    root.querySelector('[data-close]').addEventListener('click', closeModal);
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    show(0);   /* Revisi 25: narasi p50_tentang diputar dari show(0) */
  }

  function closeModal() {
    const root = document.getElementById('modalRoot');
    const wasKapal = !!root.querySelector('.kapal-modal');
    /* Revisi 20: narasi otomatis mati saat popup ditutup (pindah halaman) */
    Narasi.stop();
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
    /* setelah menutup panel Kapal Induk, astronot terbang pulang agar
       tidak tertarik auto-dock kapal saat mencoba terbang manual */
    if (wasKapal && typeof Hub !== 'undefined' && Hub.flyHomeIfNearShip) {
      Hub.flyHomeIfNearShip();
    }
  }

  /* =================== KAPAL INDUK REFLEKSI =================== */
  const REFLEKSI_PERTANYAAN = [
    'Bagaimana perasaanmu setelah menyelesaikan kegiatan OTABUMI 3D?',
    'Seberapa besar simulasi 3D membantumu memahami materi?',
    'Kegiatan apa yang paling membantumu menemukan jawaban?',
    'Materi apa yang paling kamu pahami setelah bereksperimen?',
    'Materi apa yang masih ingin kamu pelajari lagi?'
  ];
  const REFLEKSI_PILIHAN = [
    ['Senang dan bersemangat', 'Biasa saja', 'Masih merasa kesulitan'],
    ['Sangat membantu', 'Cukup membantu', 'Belum membantu'],
    ['Mengamati simulasi 3D', 'Menekan tombol eksperimen', 'Membandingkan kartu pengamatan'],
    ['Rotasi Bumi', 'Revolusi Bumi', 'Gerakan Bulan', 'Ketiganya'],
    ['Rotasi Bumi', 'Revolusi Bumi', 'Gerakan Bulan', 'Tidak ada, sudah paham']
  ];

  function pdfSafe(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim()
      .replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  /* Revisi 10 — syarat sertifikat diperketat: seluruh soal di 3 stasiun
     harus terjawab benar (bukan sekadar flag done) dan refleksi diri
     minimal terisi satu jawaban. */
  function sertifikatSiap() {
    const prog = Store.getProgress();
    const lengkap = ['s1', 's2', 's3'].every(k => {
      const inv = prog[k] && prog[k].inv;
      return prog[k] && prog[k].done && inv && Array.isArray(inv.ans) && inv.ans.length === 3 && inv.ans.every(Boolean);
    });
    const refleksi = Journal.getRefleksi();
    const adaRefleksi = Object.keys(refleksi).length > 0;
    return { lengkap, adaRefleksi, siap: lengkap && adaRefleksi };
  }

  function downloadCertificate() {
    const syarat = sertifikatSiap();
    if (!syarat.siap) {
      const kurang = [];
      if (!syarat.lengkap) kurang.push('menyelesaikan seluruh eksperimen dan soal di 3 stasiun');
      if (!syarat.adaRefleksi) kurang.push('mengisi minimal satu jawaban refleksi');
      App.toast('Sertifikat belum bisa diunduh. Selesaikan dulu: ' + kurang.join(' dan ') + '.', 'warn');
      AudioSys.play('wrong');
      return;
    }
    const name = pdfSafe(Store.getKapten() || 'Peneliti Muda');
    const date = pdfSafe(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }));
    const measureCanvas = document.createElement('canvas');
    const measureCtx = measureCanvas.getContext('2d');
    const centered = (txt, size, y, font = 'F1') => {
      /* Ukur lebar teks dengan metrik font sebanding Helvetica PDF, lalu
         tempatkan titik awal berdasarkan lebar aktual agar semua baris benar-benar rata tengah. */
      const weight = font === 'F2' ? 'bold' : 'normal';
      measureCtx.font = `${weight} ${size * 4 / 3}px Arial`;
      const measuredWidth = measureCtx.measureText(txt).width * 0.75;
      const x = (842 - measuredWidth) / 2;
      return `BT /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${y} Tm (${txt}) Tj ET`;
    };
    const lines = [
      'q 0.025 0.055 0.13 rg 0 0 842 595 re f Q',
      'q 0.95 0.72 0.28 RG 3 w 24 24 794 547 re S Q',
      'q 0.95 0.72 0.28 RG 1 w 34 34 774 527 re S Q',
      /* logo semesta vektor: orbit, Matahari, Bumi dan Bulan */
      'q 0.35 0.78 0.95 RG 2 w 335 438 m 507 438 507 510 421 510 c 335 510 335 438 421 438 c S Q',
      'q 1 0.78 0.25 rg 396 462 50 50 re f Q',
      'q 0.2 0.68 0.95 rg 459 476 20 20 re f Q',
      'q 0.82 0.86 0.96 rg 374 447 10 10 re f Q',
      'q 0.91 0.96 1 rg',
      centered('SERTIFIKAT PENYELESAIAN', 29, 405, 'F2'),
      centered('MISI ASTRONOT JAGAT RAYA', 16, 375, 'F2'),
      centered('Diberikan dengan bangga kepada:', 15, 320),
      centered(name, 34, 270, 'F2'),
      centered('Atas keberhasilannya menyelesaikan tiga stasiun penyelidikan:', 15, 222),
      centered('ROTASI BUMI  |  REVOLUSI BUMI  |  GERAKAN BULAN', 17, 185, 'F2'),
      centered('Telah melakukan pengamatan, eksperimen, dan menjawab pertanyaan pembelajaran.', 13, 150),
      centered('Tanggal penyelesaian', 13, 105),
      centered(date, 16, 82, 'F2'),
      centered('OTABUMI 3D  -  IPAS KELAS VI SD', 11, 48, 'F2'),
      'Q'
    ].join('\n');
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
      `<< /Length ${new TextEncoder().encode(lines).length} >>\nstream\n${lines}\nendstream`
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((obj, i) => { offsets.push(new TextEncoder().encode(pdf).length); pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`; });
    const xref = new TextEncoder().encode(pdf).length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    offsets.slice(1).forEach(off => { pdf += String(off).padStart(10, '0') + ' 00000 n \n'; });
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const fileName = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'peneliti-muda';
    a.href = url; a.download = `sertifikat-lab-maya-${fileName}.pdf`;
    document.body.appendChild(a);
    /* Revisi 10: cek dukungan unduhan & beri pesan ramah bila gagal */
    try {
      a.click();
      App.toast('Sertifikat penyelesaian berhasil diunduh dalam PDF.', 'ok');
    } catch (err) {
      App.toast('Unduhan sertifikat diblokir peramban. Coba klik kanan lalu pilih "Simpan tautan sebagai…".', 'warn');
    }
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    AudioSys.play('save');
  }

  function openKapalInduk() {
    const root = document.getElementById('modalRoot');
    const prog = Store.getProgress();
    const jml = Journal.getEvents();
    const nm = Store.getKapten() || '';

    const evRows = jml.slice(-14).map(e =>
      `<tr><td>${new Date(e.t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</td>
       <td>${e.stasiun.toUpperCase()}</td><td>${e.aksi}</td><td>${e.detail || '—'}</td></tr>`).join('');

    root.innerHTML = `
      <div class="modal kapal-modal">
        <div class="modal-head">
          <h3>${iconSVG('ship')} Kapal Induk Refleksi — Jurnal Lab Peneliti</h3>
          <button class="ic-btn" data-close>${iconSVG('x')}</button>
        </div>
        <div class="kapal-body">
          <div class="card">
            <div class="card-title">${iconSVG('user')} Nama Peneliti Muda</div>
            <div class="row">
              <input type="text" id="kaptenNama" maxlength="40" autocomplete="name" autocapitalize="words" spellcheck="false" inputmode="text" placeholder="Tulis namamu, Peneliti…" value="${nm.replace(/"/g, '&quot;')}">
              <button class="btn small" id="kaptenSimpan">${iconSVG('save', 16)}<span>Simpan</span></button>
            </div>
          </div>

          <div class="card">
            <div class="card-title">${iconSVG('journal')} Jurnal Lab Otomatis</div>
            <div class="jml-stat">
              <span class="mini-chip ${prog.s1.done ? 'ok' : 'warn'}">S1 Rotasi ${prog.s1.done ? 'SELESAI' : 'BELUM'}</span>
              <span class="mini-chip ${prog.s2.done ? 'ok' : 'warn'}">S2 Revolusi ${prog.s2.done ? 'SELESAI' : 'BELUM'}</span>
              <span class="mini-chip ${prog.s3.done ? 'ok' : 'warn'}">S3 Bulan ${prog.s3.done ? 'SELESAI' : 'BELUM'}</span>
            </div>
            <div class="jtbl-wrap">
              <table class="jtbl">
                <thead><tr><th>Waktu</th><th>Stasiun</th><th>Aksi Peneliti</th><th>Detail</th></tr></thead>
                <tbody>${evRows || '<tr><td colspan="4" class="empty">Belum ada catatan.</td></tr>'}</tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-title">${iconSVG('bulb')} Apa yang Kita Pelajari Hari Ini?</div>
            <ul class="learned-list">
              <li><b>Rotasi Bumi:</b> Bumi berputar pada porosnya sekitar 24 jam; menyebabkan siang-malam, gerak semu harian Matahari, dan perbedaan zona waktu WIB, WITA, WIT.</li>
              <li><b>Revolusi Bumi:</b> Bumi mengelilingi Matahari sekitar 365¼ hari; bersama kemiringan poros 23,5° berkaitan dengan pergantian musim dan perbedaan lama siang-malam.</li>
              <li><b>Gerakan Bulan:</b> Bulan berotasi dan berevolusi mengelilingi Bumi, ikut mengelilingi Matahari bersama Bumi, serta memperlihatkan fase-fase Bulan.</li>
            </ul>
          </div>

          <div class="card">
            <div class="card-title">${iconSVG('star')} Refleksi Proses Pembelajaran</div><p class="hintp">Pilih jawaban yang paling sesuai dengan pengalamanmu.</p>
            <div id="refWrap">
              ${REFLEKSI_PERTANYAAN.map((q, i) => `
                <div class="ref-q">
                  <div class="ref-t">${i + 1}. ${q}</div>
                  <div class="ref-scale" data-q="${i}">
                    ${REFLEKSI_PILIHAN[i].map((s, v) => `<button class="ref-btn" data-q="${i}" data-v="${v + 1}" title="${s}">
                      <span class="ref-n">${v + 1}</span><span class="ref-l">${s}</span></button>`).join('')}
                  </div>
                </div>`).join('')}
            </div>
          </div>

          <div class="card act-row">
            <button class="btn primary" id="unduhSertifikat">${iconSVG('star', 18)}<span>Unduh Sertifikat PDF</span></button>
            <button class="btn ghost danger" id="resetAll">${iconSVG('reset', 18)}<span>Mulai Misi Baru</span></button>
          </div>
          <p class="card-note" id="sertifikatNote"></p>
        </div>
      </div>`;

    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    const $ = id => root.querySelector('#' + id);

    root.querySelector('[data-close]').addEventListener('click', closeModal);
    Narasi.play('p30_kapal');   /* Revisi 19: narasi Kapal Induk Refleksi */

    $('kaptenNama').addEventListener('keydown', e => e.stopPropagation());
    $('kaptenNama').addEventListener('input', () => Store.saveKapten($('kaptenNama').value));
    $('kaptenSimpan').addEventListener('click', () => {
      Store.saveKapten($('kaptenNama').value.trim());
      AudioSys.play('save');
      App.toast('Nama peneliti tersimpan!', 'ok');
    });

    /* skala refleksi */
    const saved = Journal.getRefleksi();
    root.querySelectorAll('.ref-btn').forEach(b => {
      const q = b.dataset.q, v = +b.dataset.v;
      if (saved['q' + q] === v) b.classList.add('on');
      b.addEventListener('click', () => {
        root.querySelectorAll(`.ref-btn[data-q="${q}"]`).forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        Journal.setRefleksi('q' + q, v);
        AudioSys.play('star');
      });
    });

    $('unduhSertifikat').addEventListener('click', downloadCertificate);

    /* Revisi 10: catatan syarat sertifikat pada panel kapal induk */
    const syaratNote = $('sertifikatNote');
    if (syaratNote) {
      const syarat = sertifikatSiap();
      syaratNote.textContent = syarat.siap
        ? 'Semua syarat terpenuhi: tiga stasiun tuntas dan refleksi terisi. Sertifikat siap diunduh!'
        : 'Sertifikat terbit setelah seluruh eksperimen dan soal di 3 stasiun selesai, serta minimal satu jawaban refleksi terisi.';
    }

    $('resetAll').addEventListener('click', () => {
      App.confirm('Mulai Misi Baru?', 'Semua progres misi, jurnal, dan refleksi akan dihapus. Lanjutkan?', () => {
        Store.resetAll();
        location.reload();
      });
    });
  }

  return { openSaku, openKapalInduk, openTentang, closeModal };
})();
