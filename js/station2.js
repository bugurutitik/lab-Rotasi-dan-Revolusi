/* ============================================================
   OTABUMI 3D — station2.js
   STASIUN 2 — REVOLUSI BUMI (Kubah Revolusi & Musim)
   DAFTAR PENYELIDIKAN, selaras outline:
   A. Pengertian Revolusi Bumi   → P1 eksperimen orbit 12 bulan
   B. Pengaruh Revolusi Bumi:
      P2  pergantian musim di berbagai wilayah
      P3  perbedaan lama siang dan malam
      P2  pergantian musim; P3  perbedaan lama siang dan malam
   Tiap soal hanya terbuka SETELAH eksperimennya selesai.
   Kartu pantau lokasi hanya tampil pada misi musim dan lama siang-malam.
   ============================================================ */
'use strict';

const Stasiun2 = (() => {

  /* ---------- geometri orbit (elips, seperti buku) ---------- */
  const A = 430, E = 0.083;
  const rOrbit = th => A * (1 - E * E) / (1 + E * Math.cos(th));
  const TILT = 23.5;                     /* kemiringan poros Bumi (tetap) */

  /* ---------- 12 bulan: hari pertengahan bulan ---------- */
  const BULAN = [
    { nama: 'Januari', hari: 15 }, { nama: 'Februari', hari: 45 },
    { nama: 'Maret', hari: 74 }, { nama: 'April', hari: 105 },
    { nama: 'Mei', hari: 135 }, { nama: 'Juni', hari: 166 },
    { nama: 'Juli', hari: 196 }, { nama: 'Agustus', hari: 227 },
    { nama: 'September', hari: 258 }, { nama: 'Oktober', hari: 288 },
    { nama: 'November', hari: 318 }, { nama: 'Desember', hari: 349 }
  ];
  const hariKeBulan = d => Math.min(11, Math.max(0, Math.floor(d / 30.4375)));
  const thetaOf = hari => (hari - 3) / 365.25 * Math.PI * 2;

  /* ---------- 3 lokasi pantau ----------
     Revisi 27: warna label Indonesia di bola bumi diganti HIJAU (sebelumnya
     biru muda) dan wilayah negara Indonesia, Jepang, dan Australia kini
     DIWARNAI pada tekstur bola bumi (earth_negara.png) — Indonesia hijau,
     Jepang merah, Australia oranye — agar pemain tahu letak negara tersebut
     di bola bumi. Warna dipilih bukan biru/ungu dan tetap jelas kena sinar. */
  const LOKASI = [
    {
      id: 'idn', kota: 'Jakarta', negara: 'Indonesia', lat: -6.2, lon: 106.8,
      tipe: 'khatulistiwa — 2 musim', warna: 0x2fdf6b, teks: '#8af0c0'
    },
    {
      id: 'jpn', kota: 'Tokyo', negara: 'Jepang', lat: 35.7, lon: 139.7,
      tipe: 'wilayah empat musim (Utara)', warna: 0xff5f6e, teks: '#ffc2cc'
    },
    {
      id: 'aus', kota: 'Sydney', negara: 'Australia', lat: -33.9, lon: 151.2,
      tipe: 'belahan Selatan — 4 musim terbalik', warna: 0xffb02e, teks: '#ffd27a'
    }
  ];

  /* ---------- state ---------- */
  let bulanIdx = 1;          /* posisi awal Februari */
  let curTheta = thetaOf(BULAN[1].hari), tgtTheta = thetaOf(BULAN[1].hari);
  let autoYear = false;      /* putar 1 tahun otomatis */
  let autoSweep = 0;         /* jarak sudut yang ditempuh mode otomatis */
  let revSpeed = 1;          /* Revisi 16: faktor percepat revolusi (slider) */
  let followEarth = true;    /* kamera ikut mengikuti Bumi */
  let S = null, built = false, astro;
  let earthTilt, earthMesh, sunMesh, dirLight;
  let fixed = false, fixTimer = -1;
  let Inv = null, invAcc = 0;
  let curCtx = -1;               /* Revisi 10: konteks misi terakhir */

  /* ---------- deteksi eksperimen (sticky) ---------- */
  const monthsVisited = new Set();   /* bulan orbit yang dikunjungi */
  const musimJepang = new Set();     /* musim Jepang yang teramati */
  const idnMonths = new Set();       /* bulan ketika kartu Indonesia dicek */
  let junSeen = false, desSeen = false;
  let durationCardsShown = false;
  let idnHujanSeen = false, idnKemarauSeen = false;
  let yearDone = false;              /* menempuh 1 putaran otomatis penuh */
  let seasonSweep = 0;               /* Revisi 17: sudut revolusi yang ditempuh saat mengamati musim Indonesia (Misi 2) */

  /* ---------- DAFTAR PENYELIDIKAN ---------- */
  const INV = [
    {
      tanya: 'Apa yang dimaksud dengan revolusi Bumi?',
      ringkasan: 'Amati lintasan orbit Bumi mengelilingi Matahari. Pilih beberapa posisi Bumi, lalu jalankan simulasi satu tahun.',
      tujuan: 'Menjelaskan pengertian revolusi Bumi dan waktu yang diperlukan untuk satu kali revolusi.',
      langkah: [
        { f: 'maret', pre: 'Tekan tombol Maret.', t: 'Amati posisi Bumi pada bulan Maret.', action: 'month-mar', actionLabel: 'Maret', pause: 4500 },
        { f: 'juni', pre: 'Tekan tombol Juni.', t: 'Amati posisi Bumi pada bulan Juni.', action: 'month-jun', actionLabel: 'Juni', pause: 4500 },
        { f: 'september', pre: 'Tekan tombol September.', t: 'Amati posisi Bumi pada bulan September.', action: 'month-sep', actionLabel: 'September', pause: 4500 },
        { f: 'desember', pre: 'Tekan tombol Desember.', t: 'Amati posisi Bumi pada bulan Desember.', action: 'month-dec', actionLabel: 'Desember', pause: 4500 },
        { f: 'tahun', pre: 'Tekan tombol revolusi satu tahun. Gunakan penggeser percepat bila ingin lebih cepat.', t: 'Amati Bumi hingga menyelesaikan satu putaran mengelilingi Matahari.', action: 'year', actionLabel: 'Revolusi 1 Tahun', control: 'revspeed', pause: 6000 }
      ],
      soal: [{ opts: [
        'Revolusi Bumi adalah gerakan Bumi mengelilingi Matahari selama sekitar 365¼ hari atau satu tahun.',
        'Revolusi Bumi adalah perputaran Bumi pada porosnya selama sekitar 24 jam.',
        'Revolusi Bumi adalah gerakan Bulan mengelilingi Bumi.'
      ], correct: 0, ex: 'Revolusi Bumi adalah gerakan Bumi mengelilingi Matahari. Satu kali revolusi berlangsung sekitar 365¼ hari atau satu tahun.' }]
    },
    {
      tanya: 'Bagaimana revolusi Bumi dan kemiringan porosnya memengaruhi musim?',
      ringkasan: 'Pilih posisi Maret, Juni, September, dan Desember. Bandingkan musim di Jepang, Australia, dan Indonesia.',
      tujuan: 'Menjelaskan pergantian musim di wilayah empat musim serta musim hujan dan kemarau di Indonesia.',
      langkah: [
        { f: 'semi', pre: 'Tekan tombol Maret.', t: 'Amati musim semi di Jepang.', action: 'month-mar', actionLabel: 'Maret', pause: 5000 },
        { f: 'panas', pre: 'Tekan tombol Juni.', t: 'Bandingkan musim panas di Jepang dengan musim dingin di Australia.', action: 'month-jun', actionLabel: 'Juni', pause: 6000 },
        { f: 'gugur', pre: 'Tekan tombol September.', t: 'Amati musim gugur di Jepang.', action: 'month-sep', actionLabel: 'September', pause: 5000 },
        { f: 'dingin', pre: 'Tekan tombol Desember.', t: 'Bandingkan musim dingin di Jepang dengan musim panas di Australia.', action: 'month-dec', actionLabel: 'Desember', pause: 6000 },
        { f: 'hujanDanKemarau', pre: 'Tekan tombol musim Indonesia.', t: 'Amati kartu Indonesia dari Januari hingga Desember. Perhatikan kapan musim hujan dan musim kemarau berlangsung.', action: 'year-seasons', actionLabel: 'Musim Indonesia', control: 'revspeed', pause: 8000 }
      ],
      soal: [{ opts: [
        'Revolusi Bumi bersama kemiringan sumbu Bumi sekitar 23,5° menyebabkan perbedaan musim di berbagai wilayah.',
        'Musim terjadi karena Matahari mengelilingi Bumi.',
        'Semua wilayah Bumi selalu mengalami musim yang sama.'
      ], correct: 0, ex: 'Kemiringan sumbu Bumi dan gerak revolusinya menyebabkan perbedaan penerimaan cahaya Matahari. Wilayah empat musim seperti Jepang mengalami semi, panas, gugur, dan dingin. Indonesia mengalami musim hujan dan kemarau yang berkaitan erat dengan pola angin muson dan curah hujan.' }]
    },
    {
      tanya: 'Mengapa lama siang dan malam dapat berbeda?',
      ringkasan: 'Bandingkan posisi Bumi pada bulan Juni dan Desember. Perhatikan durasi siang dan malam di belahan Bumi utara dan selatan.',
      tujuan: 'Menjelaskan bahwa kemiringan sumbu Bumi dan revolusinya menyebabkan perbedaan lama siang dan malam di berbagai wilayah.',
      langkah: [
        { f: 'durasi', pre: 'Tekan tombol tampilkan kartu.', t: 'Bandingkan kartu durasi siang dan malam di Jepang, Australia, dan Indonesia.', action: 'show-locations', actionLabel: 'Tampilkan Kartu', pause: 7000 },
        { f: 'jun', pre: 'Tekan tombol Juni.', t: 'Bandingkan lama siang di Jepang (belahan Bumi utara) dan Australia (belahan Bumi selatan): Jepang mengalami siang lebih panjang, sedangkan Australia mengalami siang lebih pendek.', action: 'month-jun', actionLabel: 'Juni', pause: 7000 },
        { f: 'des', pre: 'Tekan tombol Desember.', t: 'Bandingkan dengan Juni. Amati Jepang (utara) dan Australia (selatan): di Jepang siang lebih pendek daripada Juni, sedangkan di Australia siang lebih panjang daripada Juni.', action: 'month-dec', actionLabel: 'Desember', pause: 7000 }
      ],
      soal: [{ opts: [
        'Kemiringan sumbu Bumi dan revolusi menyebabkan wilayah tertentu menerima cahaya Matahari lebih lama pada waktu yang berbeda.',
        'Lama siang dan malam selalu sama persis di semua tempat sepanjang tahun.',
        'Lama siang dan malam ditentukan oleh jarak Bulan dari Bumi.'
      ], correct: 0, ex: 'Karena sumbu Bumi miring, lama penyinaran di belahan utara dan selatan berubah sepanjang tahun. Di sekitar khatulistiwa seperti Indonesia, lama siang dan malam relatif hampir sama.' }]
    }
  ];

  function flags() {
    return {
      orbit: monthsVisited.has(2) && monthsVisited.has(5) && monthsVisited.has(8) && monthsVisited.has(11),
      maret: monthsVisited.has(2), juni: monthsVisited.has(5), september: monthsVisited.has(8), desember: monthsVisited.has(11),
      tahun: yearDone,
      jun: junSeen,
      des: desSeen,
      panjang: junSeen,
      pendek: desSeen,
      stabil: idnMonths.size >= 4,
      semi: musimJepang.has('Semi'),
      panas: musimJepang.has('Panas'),
      gugur: musimJepang.has('Gugur'),
      dingin: musimJepang.has('Dingin'),
      /* Revisi 17: harus benar-benar menonton satu putaran revolusi penuh (Januari-Desember) */
      hujanDanKemarau: seasonSweep >= Math.PI * 2 * 0.97 && idnHujanSeen && idnKemarauSeen,
      hujan: idnHujanSeen,
      kemarau: idnKemarauSeen,
      cek: idnMonths.size >= 4,
      durasi: durationCardsShown
    };
  }

  /* ---------- deklinasi & panjang hari ---------- */
  function deklinasi(d) {
    return TILT * Math.sin((d - 80) / 365.25 * Math.PI * 2);
  }
  /* Panjang siang (jam) di lintang lat saat deklinasi deltaDeg.
     cos H0 = −tan(lat)·tan(delta) */
  function dayLength(lat, deltaDeg) {
    const t1 = Math.tan(lat * Math.PI / 180) * Math.tan(deltaDeg * Math.PI / 180);
    if (t1 >= 1) return 24;
    if (t1 <= -1) return 0;
    const H = Math.acos(-t1) * 180 / Math.PI;   /* 0..180 */
    return 2 * H / 15;
  }

  /* ---------- musim per lokasi & bulan ---------- */
  const MUSIM_JEPANG = [
    'Dingin', 'Dingin', 'Semi', 'Semi', 'Semi', 'Panas',
    'Panas', 'Panas', 'Gugur', 'Gugur', 'Gugur', 'Dingin'
  ]; /* indeks 0=Jan … 11=Des (belahan Utara) */
  const IDN_MUSIM = [
    'Hujan', 'Hujan', 'Hujan', 'Kemarau', 'Kemarau', 'Kemarau',
    'Kemarau', 'Kemarau', 'Kemarau', 'Hujan', 'Hujan', 'Hujan'
  ]; /* Okt–Mar hujan; Apr–Sep kemarau */

  const MUSIM_IKON = { Semi: 'flower', Panas: 'sun', Gugur: 'leaf', Dingin: 'snow', Hujan: 'rain', Kemarau: 'sun' };
  const MUSIM_LABEL = { Semi: 'Musim Semi', Panas: 'Musim Panas', Gugur: 'Musim Gugur', Dingin: 'Musim Dingin', Hujan: 'Musim Hujan', Kemarau: 'Musim Kemarau' };
  const MUSIM_SUHU = {
    idn: { Hujan: 26, Kemarau: 30 },
    jpn: { Semi: 15, Panas: 27, Gugur: 17, Dingin: 6 },
    aus: { Semi: 19, Panas: 26, Gugur: 16, Dingin: 12 }
  };

  function musimLokasi(lok, bIdx) {
    if (lok.id === 'idn') return IDN_MUSIM[bIdx];
    if (lok.id === 'jpn') return MUSIM_JEPANG[bIdx];
    /* Australia: belahan Selatan — semi/panas/gugur/dingin digeser 6 bulan */
    const m = MUSIM_JEPANG[(bIdx + 6) % 12];
    return m;
  }

  /* =================== PEMBANGUNAN =================== */
  function build() {
    built = true;
    S = SceneMgr.mount('s2', (s) => {
      const scene = s.scene;
      addStars(scene, 800, 2400);

      /* Matahari pusat */
      sunMesh = makeSun(62);
      scene.add(sunMesh);
      const sg = makeGlow(300, 0xffd76a, 0.95);
      scene.add(sg);
      const sunLab = makeLabel('MATAHARI', { fontSize: 54, screenH: 0.032, color: '#ffe8a0' });
      sunLab.position.set(0, 105, 0);
      scene.add(sunLab);

      /* garis orbit elips (param: r(θ) sejati) */
      const oPts = [];
      for (let i = 0; i <= 200; i++) {
        const th = i / 200 * Math.PI * 2;
        const r = rOrbit(th);
        oPts.push(new THREE.Vector3(Math.cos(th) * r, 0, -Math.sin(th) * r));
      }
      scene.add(makeOrbitLine(oPts, 0x37e6ff, 0.4));

      /* penanda bulan di orbit: titik 12 bulan + label 4 musim */
      for (let i = 0; i < 12; i++) {
        const th = thetaOf(BULAN[i].hari);
        const r = rOrbit(th);
        const p = new THREE.Vector3(Math.cos(th) * r, 0, -Math.sin(th) * r);
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(i % 3 === 2 ? 5 : 3.4, 10, 8),
          new THREE.MeshBasicMaterial({ color: i % 3 === 2 ? 0x9ff3c8 : 0xdff4ff })
        );
        dot.position.copy(p);
        scene.add(dot);
        const lab = makeLabel(BULAN[i].nama.toUpperCase(), { fontSize: 42, scale: 8, color: '#dff6ff', bg: 'rgba(6,16,34,0.82)' });
        lab.position.copy(p).add(new THREE.Vector3(0, 30, 0));
        scene.add(lab);
      }

      /* grup Bumi (kemiringan poros 23,5° di sini) */
      earthTilt = new THREE.Group();
      scene.add(earthTilt);
      /* Revisi 27: bola bumi memakai peta negara — Indonesia, Jepang, dan
         Australia terwarnai agar mudah dikenali pemain. */
      earthMesh = makeEarth(42, { negara: true });
      earthTilt.add(earthMesh);

      /* poros + panah arah tetap */
      const axisLine = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.5, 130, 10),
        new THREE.MeshBasicMaterial({ color: 0xb79bff })
      );
      earthTilt.add(axisLine);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(4, 12, 10), new THREE.MeshBasicMaterial({ color: 0xd9c6ff }));
      tip.position.y = 71;
      earthTilt.add(tip);
      /* Garis sumbu utama berwarna ungu sudah menunjukkan poros Bumi;
         penanda hijau yang sejajar dihapus agar tidak tampak seperti sumbu ganda. */

      /* Revisi 17: titik (pin) kota diganti NAMA NEGARA — Indonesia, Jepang,
         Australia. Label berukuran dunia (bukan ukuran layar tetap), sehingga
         ikut membesar saat di-zoom in dan mengecil saat di-zoom out. */
      for (const lok of LOKASI) {
        const lab = makeLabel(lok.negara, { fontSize: 36, scale: 6.4, color: lok.teks, border: 'rgba(255,255,255,0.35)' });
        lab.position.copy(latLonToVec3(lok.lat, lok.lon, 56));
        earthMesh.add(lab);
      }

      /* astronot pengamat */
      astro = buildAstronaut({ scale: 0.85 });
      astro.group.position.set(-250, -120, 260);
      astro.group.rotation.y = 1.1;
      scene.add(astro.group);

      /* cahaya */
      scene.add(new THREE.AmbientLight(0x22406b, 0.8));
      dirLight = new THREE.DirectionalLight(0xfff2d8, 1.5);
      scene.add(dirLight);
      scene.add(dirLight.target);

      const ctl = new OrbitCam(s.camera, s.canvas, {
        dist: 265, theta: Math.PI * 0.78, phi: 0.98,
        minDist: 110, maxDist: 1400, target: posisiBumi(1).p.clone()
      });
      s.controls = ctl;

      s.tick = tick;
    });
  }

  /* ---------- posisi Bumi ---------- */
  function posisiBumi(idx) {
    const th = thetaOf(BULAN[idx].hari);
    const r = rOrbit(th);
    return { p: new THREE.Vector3(Math.cos(th) * r, 0, -Math.sin(th) * r), th };
  }

  /* =================== KARTU PANTAU =================== */
  function updateCards(bIdx) {
    const d = BULAN[bIdx].hari;
    const delta = deklinasi(d);
    for (const lok of LOKASI) {
      const dur = dayLength(lok.lat, delta);
      const mus = musimLokasi(lok, bIdx);
      const suhu = MUSIM_SUHU[lok.id][mus];
      const el = id => document.getElementById('s2' + lok.id + id);
      const monthLabel = document.getElementById('s2' + lok.id + 'Month');
      if (monthLabel) monthLabel.textContent = 'Bulan: ' + BULAN[bIdx].nama;
      if (!el('Musim')) continue;
      el('Musim').innerHTML = iconSVG(MUSIM_IKON[mus], 17) + '<b>' + MUSIM_LABEL[mus] + '</b>';
      /* Revisi 10: suhu bersifat ilustratif — diberi kata "sekitar" */
      el('Suhu').innerHTML = iconSVG('therm', 17) + '<b>sekitar ' + suhu + '°C</b>';
      let durTxt;
      if (dur >= 23.9) durTxt = '24 jam — Matahari Tengah Malam!';
      else if (dur <= 0.1) durTxt = '0 jam — Malam Kutub!';
      else durTxt = dur.toFixed(1).replace('.', ',') + ' jam';
      el('Dur').innerHTML = iconSVG('clock', 17) + '<b>' + durTxt + '</b>';

      /* catat pengamatan untuk penyelidikan */
      if (lok.id === 'jpn') musimJepang.add(mus);
      if (lok.id === 'idn') {
        idnMonths.add(bIdx);
        if (mus === 'Hujan') idnHujanSeen = true;
        if (mus === 'Kemarau') idnKemarauSeen = true;
      }
    }

    /* lencana statis-informatif */
    const bIdn = document.getElementById('s2idnBadge');
    if (bIdn) bIdn.innerHTML = iconSVG('info', 15) + ' Pola hujan Indonesia umumnya terbagi menjadi hujan dan kemarau';
    const bJpn = document.getElementById('s2jpnBadge');
    if (bJpn) bJpn.innerHTML = iconSVG('season', 15) + ' Empat musim berganti sepanjang tahun';
    const bAus = document.getElementById('s2ausBadge');
    if (bAus) bAus.innerHTML = iconSVG('swap', 15) + ' Musimnya BERLAWANAN dengan belahan Utara!';

    /* Revisi 15: chip posisi bulan & hari ke-N dihapus dari HUD atas. */
  }

  /* pembaruan chip misi sesuai progres eksperimen */
  function updateGoal(n, total) {
    const goalEl = document.getElementById('s2Goal');
    if (!goalEl) return;
    if (n >= total) {
      goalEl.classList.add('done');
      goalEl.innerHTML = iconSVG('check', 15) + '<span>SEMUA TIGA MISI SELESAI — rahasia revolusi Bumi terungkap!</span>';
    } else if (n >= 1) {
      goalEl.classList.remove('done');
      goalEl.innerHTML = iconSVG('target', 15) + '<span>Progres eksperimen ' + n + '/' + total + ' — lanjutkan penyelidikan, Peneliti Muda!</span>';
    }
  }

  /* Revisi 12: tombol putar-1-tahun pindah ke langkah misi — fungsi ini
     kini menyinkronkan teks tombol LANGKAH (bukan tombol pengendali). */
  function syncYearBtn() {
    document.querySelectorAll('#inv_s2 .step-action[data-action="year"], #inv_s2 .step-action[data-action="year-seasons"]').forEach(b => {
      const base = b.dataset.action === 'year-seasons' ? 'Musim Indonesia' : 'Revolusi 1 Tahun';
      b.innerHTML = iconSVG(autoYear ? 'pause' : 'orbit', 16) + '<span>' + (autoYear ? 'Hentikan Revolusi' : base) + '</span>';
    });
  }

  /* =================== KONTEKS PER PENYELIDIKAN ===================
     Kartu pantau 3 lokasi (Indonesia/Jepang/Australia) hanya tampil
     untuk eksperimen kedua; eksperimen pertama (apa itu revolusi) cukup orbit + tombol bulan. */
  function applyContext(i) {
    document.getElementById('stnView').classList.toggle('lok-on', i === 1) /* P3 menunggu tombol Tampilkan Kartu Durasi */;
    /* Revisi 15: tombol Ikuti Bumi & Atur Ulang Kamera dihapus —
       gunakan tombol zoom +/− global. */
    /* Revisi 10: reset bukti hanya saat PINDAH misi — membuka ulang kartu
       yang sama tidak mengulang eksperimen yang sedang berjalan. */
    if (i !== curCtx) {
      curCtx = i;
      if (i === 0) { monthsVisited.clear(); yearDone = false; autoSweep = 0; bulanIdx = 1; curTheta = thetaOf(BULAN[1].hari); tgtTheta = curTheta; updateCards(1); }
      if (i === 1) {
        musimJepang.clear(); idnMonths.clear(); idnHujanSeen = false; idnKemarauSeen = false; seasonSweep = 0;
        /* Revisi 20: posisi Bumi dikembalikan ke FEBRUARI saat misi musim
           dibuka, sehingga saat tombol "Tampilkan Maret" diklik, perpindahan
           Bumi Februari -> Maret terlihat berevolusi (bila sebelumnya berakhir
           di bulan lain, lompatannya tidak teramati). */
        bulanIdx = 1; curTheta = thetaOf(BULAN[1].hari); tgtTheta = curTheta; updateCards(1);
      }
      if (i === 2) { junSeen = false; desSeen = false; durationCardsShown = false; }
    }
    /* hentikan putaran otomatis agar pengamatan bulan terarah */
    if (autoYear) {
      autoYear = false;
      syncYearBtn();
    }
    if (Inv) Inv.update(flags());
  }

  /* =================== LOOP =================== */
  function tick(dt, now) {
    if (autoYear) {
      /* revolusi otomatis: 1 tahun ≈ 22 detik */
      const dTh = dt * (Math.PI * 2 / 22) * revSpeed;
      curTheta += dTh;
      autoSweep += dTh;
      if (curCtx === 1) seasonSweep += dTh;
      if (autoSweep >= Math.PI * 2 && !yearDone) {
        yearDone = true;
        Journal.log('s2', 'Satu putaran revolusi penuh', '365,25 hari (1 tahun) ditempuh otomatis');
        if (typeof App !== 'undefined' && App.toast) {
          App.toast('Satu putaran penuh! 365,25 hari = 1 tahun revolusi.', 'ok');
        }
      }
      /* turunkan bulan aktif mengikuti posisi (Revisi 12: chip dobel dihapus) */
      const hari = ((curTheta / (Math.PI * 2)) * 365.25 + 3 + 365.25) % 365.25;
      const bIdx = hariKeBulan(hari);
      bulanIdx = bIdx;
      updateCards(bIdx);
    } else {
      /* geser halus Bumi ke posisi bulan terpilih */
      tgtTheta = thetaOf(BULAN[bulanIdx].hari);
      let dth = tgtTheta - curTheta;
      while (dth > Math.PI) dth -= Math.PI * 2;
      while (dth < -Math.PI) dth += Math.PI * 2;
      curTheta += dth * Math.min(1, dt * 4);
    }

    const r = rOrbit(curTheta);
    earthTilt.position.set(Math.cos(curTheta) * r, 0, -Math.sin(curTheta) * r);

    /* kemiringan poros selalu tetap arahnya di angkasa, ke mana pun Bumi
       bergerak (inilah penyebab musim). */
    earthTilt.rotation.z = THREE.MathUtils.degToRad(TILT) * -1;
    earthMesh.rotation.y += dt * 0.55;

    /* cahaya matahari menuju Bumi */
    dirLight.position.set(0, 0, 0);
    dirLight.target.position.copy(earthTilt.position);
    sunMesh.rotation.y += dt * 0.05;

    /* kamera: ikuti Bumi (default) atau pandangan orbit Matahari */
    if (S.controls) {
      if (followEarth) S.controls.target.lerp(earthTilt.position, Math.min(1, dt * 3));
      else S.controls.target.lerp(new THREE.Vector3(0, 0, 0), Math.min(1, dt * 3));
    }

    /* astronot */
    if (astro) astro.update(dt, now);

    if (fixTimer > 0) {
      fixTimer -= dt;
      if (fixTimer <= 0) {
        fixTimer = -1;
        if (App && App.notifyDone) App.notifyDone('s2');
      }
    }

    invAcc += dt;
    if (invAcc > 0.25) {
      invAcc = 0;
      if (Inv) Inv.update(flags());
    }
  }

  /* =================== KONTROL =================== */
  /* Revisi 12: pengendali tak lagi punya tombol dobel — bulan & tahun
     dikendalikan dari tombol langkah misi. Fungsi di bawah dipanggil
     doActivity (dan tetap dipakai logika kartu misi). */
  function pilihBulan(idx) {
    bulanIdx = idx;
    if (autoYear) { autoYear = false; syncYearBtn(); }
    monthsVisited.add(bulanIdx);
    if (bulanIdx === 5) {
      if (!junSeen) Journal.log('s2', 'Mengamati bulan Juni', 'Utara: panas, siang panjang; Selatan: dingin');
      junSeen = true;
    }
    if (bulanIdx === 11) {
      if (!desSeen) Journal.log('s2', 'Mengamati bulan Desember', 'Selatan: panas; Utara: dingin');
      desSeen = true;
    }
    AudioSys.play('click');
    updateCards(bulanIdx);
    if (Inv) Inv.update(flags());
  }
  function toggleYear() {
    autoYear = !autoYear;
    if (autoYear) {
      autoSweep = 0;
      Journal.log('s2', 'Menjalankan revolusi otomatis', 'Bumi berkeliling Matahari 1 tahun penuh');
    }
    AudioSys.play(autoYear ? 'sweep' : 'click');
    if (Inv) Inv.update(flags());
  }

  function wire() {
    const el = id => document.getElementById(id);

    function doActivity(action) {

      if (action === 'year' || action === 'year-seasons') {
        if (action === 'year-seasons') document.getElementById('stnView').classList.add('lok-on');
        toggleYear();
        syncYearBtn();
      }
      if (action === 'month-mar') pilihBulan(2);
      if (action === 'month-jun') pilihBulan(5);
      if (action === 'month-sep') pilihBulan(8);
      if (action === 'month-dec') pilihBulan(11);
      if (action === 'show-locations') { const v = document.getElementById('stnView'); const on = !v.classList.contains('lok-on'); v.classList.toggle('lok-on', on); if (on) durationCardsShown = true; const b = document.querySelector('#inv_s2 .step-action[data-action=\"show-locations\"]'); if (b) b.querySelector('span').textContent = on ? 'Sembunyikan Kartu' : 'Tampilkan Kartu'; if (Inv) Inv.update(flags()); }
    }

    /* Revisi 15: tombol Atur Ulang Kamera dihapus — tombol zoom +/− global. */

    /* Daftar Penyelidikan */
    Inv = InvList.build('inv_s2', 's2', INV, {
      onProgress: updateGoal,
      onOpen: applyContext,
      onAction: doActivity,
      /* Revisi 16: slider percepat revolusi 1x-8x */
      onControl: (kind, value) => {
        if (kind === 'revspeed') {
          revSpeed = +value;
          InvList.setOut('revspeed', (+value).toFixed(0) + 'x');
          InvList.setControlValue('revspeed', +value);
        }
      },
      onAllDone: () => {
        Journal.log('s2', 'MISI SELESAI', 'Ketiga misi & soal tuntas');
        if (!fixed) { fixed = true; fixTimer = 1.2; }
      }
    });
  }

  /* =================== SIKLUS =================== */
  function enter() {
    if (!built) { build(); wire(); }
    SceneMgr.setActive('s2');
    updateCards(bulanIdx);
    /* buka otomatis kartu penyelidikan pertama yang belum selesai
       (sekaligus menerapkan konteks info + kontrolnya) */
    if (Inv) {
      const first = Inv.firstUnanswered();
      Inv.open(first >= 0 ? first : Inv.total() - 1);
    }
    if (Inv) { Inv.update(flags()); updateGoal(Inv.answeredCount(), Inv.total()); }
  }
  function leave() { if (S) S.stop(); }
  function resetMission() {
    bulanIdx = 1; curTheta = thetaOf(BULAN[1].hari); tgtTheta = curTheta; autoYear = false; autoSweep = 0;
    monthsVisited.clear(); musimJepang.clear(); idnMonths.clear();
    junSeen = false; desSeen = false; durationCardsShown = false;
    idnHujanSeen = false; idnKemarauSeen = false;
    yearDone = false; seasonSweep = 0;
    fixed = false; fixTimer = -1;
  }

  const META = {
    id: 's2',
    nama: 'Stasiun 2 — Misi Revolusi Bumi',
    kubah: 'Kubah Revolusi & Musim',
    misi: [
      'apa yang dimaksud dengan revolusi Bumi dan berapa lama satu kali revolusi?',
      'bagaimana revolusi Bumi dan kemiringan porosnya memengaruhi pergantian musim?',
      'mengapa lama siang dan malam dapat berbeda di berbagai wilayah?',
    ],
    cerita: 'Di Kubah Revolusi, Bumi sedang berjalan mengelilingi Matahari pada <b>orbit elips</b> — perjalanannya itulah <b>REVOLUSI</b>! Sambil berevolusi, Bumi juga membawa <b>porosnya yang miring 23,5°</b> dengan arah yang selalu tetap. Amati kartu pantau <b>Indonesia (khatulistiwa)</b>, <b>Jepang (wilayah empat musim)</b>, dan <b>Australia (belahan Selatan)</b>! Kerjakan <b>tiga misi utama</b>: geser posisi Bumi, jalankan revolusi satu tahun, dan temukan sendiri pengaruh revolusi Bumi — pergantian musim, perbedaan lama siang-malam, 4 musim di wilayah empat musim, dan 2 musim khatulistiwa!',
    memahami: [
      'Geser posisi Bumi ke bulan Maret, Juni, dan Desember. Bagian Bumi mana yang lebih terkena cahaya Matahari?',
      'Amati arah sumbu Bumi saat Bumi berpindah posisi pada orbit. Apakah kemiringan dan arahnya berubah?',
      'Bandingkan kartu Jepang dan Australia di bulan Juni, lalu di bulan Desember. Apakah musimnya sama?'
    ],
  };

  return { enter, leave, resetMission, META };
})();
