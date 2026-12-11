/* ============================================================
   OTABUMI 3D — station3.js
   STASIUN 3 — GERAKAN BULAN (Observatorium Fase Bulan)
   DAFTAR PENYELIDIKAN, selaras outline:
   A. Pengertian Gerakan Bulan:
      P1  Bulan = satelit alami Bumi; revolusi 27 hari 8 jam (+ rotasi)
         (mula-mula Bulan DIAM → siswa menekan JALANKAN BULAN sendiri)
      P2  waktu rotasi = revolusi → sisi terlihat selalu sama
      P3  Bulan ikut mengelilingi Matahari bersama Bumi
   B. Pengaruh Gerakan Bulan:
      P3  fase-fase Bulan
   Tiap soal hanya terbuka SETELAH eksperimennya selesai.
   Teleskop & kalender fase hanya tampil pada misi fase Bulan.
   ============================================================ */
'use strict';

const Stasiun3 = (() => {

  const EARTH_R = 64, MOON_R = 17, ORBIT_R = 215;
  /* Revisi 14 (Q7): revolusi dipercepat — 1 putaran kini ≈ 21 detik pada
     1x (sebelumnya 42 detik) agar kegiatan 'Jalankan Bulan dan amati
     gerak revolusinya' selesai tanpa menunggu terlalu lama. */
  const BASE_RATE = Math.PI * 2 / 21;
  /* Revisi 17: saat mode 'amati rotasi Bulan' revolusi dijeda, jadi rotasi dibuat
     lebih cepat agar putaran poros & bendera jelas terlihat. */
  const SPIN_VIEW = 2.4;
  const CYCLE_HARI = 29.5;
  const SOLAR_RATE = Math.PI * 2 / 30;  /* 1 tahun maya ≈ 30 detik */
  const SUN_POS = new THREE.Vector3(-950, 130, -320);
  const SOLAR_R = SUN_POS.length();

  const FASE_8 = [
    { nama: 'Bulan Baru', k: 0, wax: true },
    { nama: 'Bulan Sabit Muda', k: 0.18, wax: true },
    { nama: 'Bulan Setengah (Kuartal I)', k: 0.5, wax: true },
    { nama: 'Bulan Cembung Muda', k: 0.82, wax: true },
    { nama: 'Bulan Purnama', k: 1, wax: true },
    { nama: 'Bulan Cembung Tua', k: 0.82, wax: false },
    { nama: 'Bulan Setengah (Kuartal III)', k: 0.5, wax: false },
    { nama: 'Bulan Sabit Tua', k: 0.18, wax: false }
  ];

  /* ---------- state ---------- */
  let kRev = 1;                    /* Revisi 17: dapat diatur lewat penggeser (0,25x - 3x); 1x = asli */
  let kRot = 0.35;                 /* awal: rotasi lambat — bendera berputar lepas */
  let paused = true;               /* mula-mula Bulan DIAM — P1 menyalakannya */
  let orbitPhi = 0.4 * Math.PI;    /* sudut orbit bulan sekarang */
  let spinPhi = 0;                 /* sudut rotasi bulan (relatif) */
  /* offset kunci pasang-surut: saat kRot == kRev, flag (di +Z lokal)
     TETAP menghadap Bumi. */
  /* Revisi 11: offset dihitung ulang — rumus lama (0.4π−π/2) membuat bendera
     meleset ±72° dari Bumi saat terkunci. Rumus baru dipilih agar saat
     terkunci, MARE TRANQUILLITATIS (0,67°LU 23,5°BT — tempat Apollo 11
     mendarat, letak bendera & titik hijau) TEPAT menghadap Bumi, seperti
     keadaan Bulan sebenarnya (sisi dekat selalu menghadap kita). */
  const LOCK_OFF = 2.731;
  let solarMode = false;           /* mode ikut mengelilingi Matahari */
  let solarPhi = 0;                /* sudut sistem Bumi-Bulan di orbit Matahari */
  let solarTravel = 0;             /* jarak sudut yang ditempuh (bukti) */

  /* ---------- deteksi eksperimen (sticky) ---------- */
  let orbitSweep = 0;              /* akumulasi jarak sudut tempuh Bulan */
  let turnCount = 0;               /* berapa kali putaran penuh tercapai */
  let lockSweep = 0;               /* tempuh orbit dalam keadaan TERKUNCI */
  let lockEver = false;            /* pernah menyamakan rotasi = revolusi */
  let moonRotationSeen = false;
  let spinWatch = 0;               /* Revisi 10: detik Bulan berotasi saat mode rotasi diamati */
  let moonRotCam = false;          /* Revisi 10: mode amati rotasi Bulan aktif (kamera mengikuti) */
  const seenFase = new Set();      /* fase Bulan yang sudah diamati lewat teleskop */
  let unlockSweep = 0;             /* Revisi 17: tempuh orbit saat bendera tampil & rotasi BELUM terkunci */
  let flagShownOnce = false;       /* bendera pernah ditampilkan siswa pada Misi 2 */

  let fixed = false, fixTimer = -1;
  let S = null, built = false, teleCam = null;
  let moonFill, earthMesh, systemGrp, moonMesh, flagGrp, sunMesh, sunGlow, dirLight, astro, orbitLine, solarOrbitLine;
  let teleFrame = null;
  let telescopeSeen = false, calendarSeen = false;
  let Inv = null, invAcc = 0;
  let curCtx = -1;                       /* Revisi 10: konteks misi terakhir (agar buka ulang kartu tidak mereset) */

  /* ---------- DAFTAR PENYELIDIKAN ---------- */
  const INV = [
    {
      tanya: 'Apa saja gerakan Bulan?',
      ringkasan: 'Jalankan Bulan dan amati gerakannya mengelilingi Bumi. Aktifkan tampilan tata surya untuk melihat bahwa Bulan ikut bergerak bersama Bumi mengelilingi Matahari.',
      tujuan: 'Menjelaskan bahwa Bulan adalah satelit alami Bumi yang berotasi, berevolusi mengelilingi Bumi, dan ikut mengelilingi Matahari bersama Bumi.',
      langkah: [
        { f: 'rotasi', pre: 'Tekan tombol rotasi Bulan.', t: 'Amati Bulan berputar pada porosnya. Perhatikan bendera penanda di permukaan Bulan yang ikut berputar.', action: 'moon-rotation', actionLabel: 'Rotasi Bulan', control: 'moonrot', pause: 8000 },
        { f: 'orbit1', pre: 'Tekan tombol revolusi Bulan, lalu atur kecepatannya dengan penggeser di bawah.', t: 'Amati gerak revolusi Bulan mengelilingi Bumi.', action: 'moon-run', actionLabel: 'Revolusi Bulan', control: 'moonrev', pause: 7000 },
        { f: 'matahari', pre: 'Tekan tombol orbit Matahari.', t: 'Amati Bumi serta Bulan bergerak bersama mengelilingi Matahari.', action: 'solar-mode', actionLabel: 'Orbit Matahari', pause: 7000 }
      ],
      soal: [{ opts: [
        'Bulan adalah satelit alami Bumi yang berotasi, berevolusi mengelilingi Bumi, dan ikut mengelilingi Matahari bersama Bumi.',
        'Bulan tidak bergerak dan hanya diam di tempat.',
        'Bulan merupakan bintang yang menghasilkan cahaya sendiri.'
      ], correct: 0, ex: 'Bulan adalah satelit alami Bumi. Bulan berotasi pada porosnya dan berevolusi mengelilingi Bumi. Bersama Bumi, Bulan juga bergerak mengelilingi Matahari.' }]
    },
    {
      tanya: 'Mengapa sisi Bulan yang sama selalu menghadap Bumi?',
      ringkasan: 'Tampilkan bendera penanda pada permukaan Bulan. Amati arah bendera ketika Bulan mengelilingi Bumi, lalu samakan kecepatan rotasi dengan revolusinya.',
      tujuan: 'Menjelaskan hubungan antara periode rotasi dan revolusi Bulan yang menyebabkan sisi yang sama selalu menghadap Bumi.',
      langkah: [
        { f: 'bendera', pre: 'Tekan tombol bendera penanda.', t: 'Amati arah bendera saat Bulan mengelilingi Bumi. Rotasi Bulan masih lebih lambat daripada revolusinya, sehingga bendera tidak selalu menghadap Bumi.', action: 'flag-toggle', actionLabel: 'Bendera Penanda', pause: 8000 },
        { f: 'bukti', pre: 'Tekan tombol samakan kecepatan, agar kecepatan rotasi Bulan sama dengan kecepatan revolusinya.', t: 'Amati apakah sisi Bulan yang sama terus menghadap Bumi.', action: 'tidal-lock', actionLabel: 'Samakan Kecepatan', control: 'moonrot', pause: 8000 }
      ],
      soal: [{ opts: [
        'Waktu rotasi Bulan hampir sama dengan waktu revolusinya mengelilingi Bumi, sehingga sisi yang sama menghadap Bumi.',
        'Bulan tidak pernah berotasi pada porosnya.',
        'Bumi selalu menutupi sisi lain Bulan.'
      ], correct: 0, ex: 'Rotasi Bulan dan revolusinya mengelilingi Bumi berlangsung hampir sama lama, sekitar 27 hari 8 jam. Karena itu, sisi yang sama selalu menghadap Bumi.' }]
    },
    {
      tanya: 'Mengapa kenampakan fase Bulan berubah-ubah?',
      ringkasan: 'Geser posisi Bulan pada orbit dan amati melalui teleskop. Perhatikan bagian Bulan yang terkena cahaya Matahari dan terlihat dari Bumi.',
      tujuan: 'Menjelaskan perubahan fase Bulan berdasarkan posisi Bulan terhadap Bumi dan Matahari serta mengenali empat fase utamanya.',
      langkah: [
        { f: 'teleskop', pre: 'Tekan tombol teleskop.', t: 'Amati bagian Bulan yang terang dari Bumi.', action: 'telescope', actionLabel: 'Teleskop', pause: 6000 },
        { f: 'posisi', pre: 'Geser posisi Bulan ke sedikitnya empat posisi berbeda pada orbitnya menggunakan penggeser di bawah.', t: 'Perhatikan bagian Bulan yang terang melalui teleskop pada setiap posisinya.', control: 'moonorbit', pause: 8000 },
        { f: 'fase4', pre: 'Tekan tombol kalender fase.', t: 'Kenali Bulan Baru, Bulan Setengah (Kuartal I), Bulan Purnama, dan Bulan Setengah (Kuartal III).', action: 'phase-calendar', actionLabel: 'Kalender Fase', pause: 8000 }
      ],
      soal: [{ opts: [
        'Posisi Bulan terhadap Bumi dan Matahari berubah sehingga bagian terang yang terlihat dari Bumi berbeda.',
        'Ukuran fisik Bulan membesar dan mengecil setiap malam.',
        'Bulan menghasilkan cahaya sendiri.'
      ], correct: 0, ex: 'Bulan tidak menghasilkan cahaya sendiri, tetapi memantulkan cahaya Matahari. Fase Bulan berubah karena posisi Bulan terhadap Bumi dan Matahari berubah. Siklus fase berlangsung sekitar 29,5 hari.' }]
    }
  ];

  function flags() {
    return {
      /* bukti pengamatan nyata — bukan sekadar klik tombol */
      rotasi: spinWatch >= 4,
      orbit1: orbitSweep >= Math.PI * 2,
      matahari: solarTravel >= Math.PI * 0.9,
      bendera: flagShownOnce && unlockSweep >= Math.PI * 0.5,
      kunci: lockEver,
      bukti: lockSweep >= Math.PI * 0.75,
      teleskop: telescopeSeen,
      posisi: seenFase.size >= 4,
      fase4: calendarSeen && seenFase.size >= 4,
      fase8: seenFase.size >= 8
    };
  }

  /* =================== GAMBAR FASE (2D) =================== */
  function drawPhaseIcon(cv, k, wax) {
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const R = Math.min(W, H) / 2 - 3;
    const x = W / 2, y = H / 2;
    ctx.clearRect(0, 0, W, H);
    /* dasar gelap */
    ctx.fillStyle = '#0c1226';
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(160,190,235,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();

    /* bagian terang (kanan saat waxing; dicerminkan bila waning) */
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(wax ? 1 : -1, 1);
    ctx.fillStyle = '#f2ead2';
    ctx.beginPath();
    ctx.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);
    const rx = Math.max(0.001, Math.abs(2 * k - 1)) * R;
    if (k < 0.5) ctx.ellipse(0, 0, rx, R, 0, Math.PI / 2, -Math.PI / 2, true);
    else ctx.ellipse(0, 0, rx, R, 0, Math.PI / 2, Math.PI * 1.5, false);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function buildPhaseStrip() {
    const wrap = document.getElementById('s3PhaseStrip');
    if (!wrap) return;
    wrap.innerHTML = '';
    FASE_8.forEach((f, i) => {
      const d = document.createElement('div');
      d.className = 'fase-item';
      d.id = 's3fase' + i;
      const cv = document.createElement('canvas');
      cv.width = 44; cv.height = 44;
      drawPhaseIcon(cv, f.k, f.wax);
      const sp = document.createElement('span');
      sp.textContent = f.nama;
      d.appendChild(cv);
      d.appendChild(sp);
      wrap.appendChild(d);
    });
  }

  /* fase saat ini dari geometri dunia (aman saat mode tata surya) */
  function faseSekarang() {
    const e = new THREE.Vector3();
    systemGrp.getWorldPosition(e);
    const m = new THREE.Vector3();
    moonMesh.getWorldPosition(m);
    /* sudut arah Matahari & Bulan dilihat dari Bumi (bidang XZ dunia) */
    const angSun = Math.atan2(SUN_POS.z - e.z, SUN_POS.x - e.x);
    const angMoon = Math.atan2(m.z - e.z, m.x - e.x);
    let dif = ((angMoon - angSun) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    /* elongasi 0..π (0 = Bulan Baru, π = Purnama) */
    const elong = dif <= Math.PI ? dif : Math.PI * 2 - dif;
    const waxing = dif < Math.PI;
    const k = (1 - Math.cos(elong)) / 2;
    let idx;
    if (waxing) idx = Math.min(4, Math.round(k * 4));
    else idx = (4 + Math.round((1 - k) * 4)) % 8;
    return { elong, waxing, k, idx, nama: FASE_8[idx].nama, day: dif / (Math.PI * 2) * CYCLE_HARI };
  }

  /* =================== PEMBANGUNAN =================== */
  function build() {
    built = true;
    S = SceneMgr.mount('s3', (s) => {
      const scene = s.scene;
      addStars(scene, 800, 2400);

      /* grup sistem Bumi–Bulan (berpindah saat mode tata surya) */
      systemGrp = new THREE.Group();
      scene.add(systemGrp);

      /* Bumi */
      earthMesh = makeEarth(EARTH_R);
      systemGrp.add(earthMesh);
      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(EARTH_R * 1.05, 48, 32),
        new THREE.MeshBasicMaterial({ color: 0x2e9fdf, transparent: true, opacity: 0.08, side: THREE.BackSide })
      );
      systemGrp.add(atmo);
      const bumiLab = makeLabel('BUMI', { fontSize: 52, screenH: 0.03, color: '#bfeaff' });
      bumiLab.position.set(0, -EARTH_R - 38, 0);
      systemGrp.add(bumiLab);

      /* garis orbit bulan */
      const oPts = [];
      for (let i = 0; i <= 96; i++) {
        const a = i / 96 * Math.PI * 2;
        oPts.push(new THREE.Vector3(Math.cos(a) * ORBIT_R, 0, -Math.sin(a) * ORBIT_R));
      }
      orbitLine = makeOrbitLine(oPts, 0xb79bff, 0.45);
      systemGrp.add(orbitLine);

      /* Bulan */
      moonMesh = makeMoon(MOON_R);
      systemGrp.add(moonMesh);
      const bulanLab = makeLabel('BULAN', { fontSize: 44, screenH: 0.026, color: '#dfe6f2' });
      bulanLab.position.set(0, MOON_R + 30, 0);
      moonMesh.add(bulanLab);

      /* bendera penanda sisi (selalu menghadap Bumi saat terkunci) */
      flagGrp = new THREE.Group();
      flagGrp.visible = false;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 1.2, 24, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      pole.position.y = 10;
      flagGrp.add(pole);
      const kain = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 12),
        new THREE.MeshBasicMaterial({ color: 0xff1744, side: THREE.DoubleSide, toneMapped: false })
      );
      kain.position.set(9.2, 18, 0);
      flagGrp.add(kain);
      /* Revisi 11: bendera dipindah ke lokasi Apollo 11 (Mare Tranquillitatis,
         0,67°LU 23,5°BT selenografik) — konsisten dgn penanda pada tekstur
         Bulan, sehingga saat terkunci bendera & maria menghadap Bumi. */
      const apolloDir = new THREE.Vector3(0.917, 0, -0.399).normalize();
      flagGrp.position.copy(apolloDir).multiplyScalar(MOON_R + 0.8);
      /* Revisi 17: tiang bendera tegak lurus permukaan Bulan (mengarah keluar) */
      flagGrp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), apolloDir.clone().normalize());
      flagGrp.scale.setScalar(0.55);   /* Revisi 17: bendera diperkecil agar proporsional dengan Bulan */
      moonMesh.add(flagGrp);
      /* Revisi 18: label di permukaan Bulan dihapus — hanya tulisan 'BULAN' yang tampil */

      /* Revisi 13 (permintaan pengguna): tiga titik warna (hijau/biru/kuning)
         DIHAPUS — bendera penanda + label 'LAUT KETENANGAN (Apollo 11)' di
         sisi dekat sudah cukup untuk mengamati arah rotasi & kunci pasang
         surut, dan tampilan Bulan menjadi lebih bersih. */

      /* Matahari jauh di kiri */
      sunMesh = makeSun(90);
      sunMesh.position.copy(SUN_POS);
      scene.add(sunMesh);
      sunGlow = makeGlow(360, 0xffd76a, 0.9);
      sunGlow.position.copy(SUN_POS);
      scene.add(sunGlow);
      const sunLab = makeLabel('MATAHARI — SUMBER CAHAYA', { fontSize: 42, screenH: 0.024, color: '#ffe8a0' });
      sunLab.position.copy(SUN_POS).add(new THREE.Vector3(0, 150, 0));
      scene.add(sunLab);

      /* orbit Matahari (garis besar; hanya tampak saat mode tata surya) */
      const sPts = [];
      for (let i = 0; i <= 128; i++) {
        const a = i / 128 * Math.PI * 2;
        sPts.push(new THREE.Vector3(
          SUN_POS.x + Math.cos(a) * SOLAR_R, 0, SUN_POS.z - Math.sin(a) * SOLAR_R
        ));
      }
      solarOrbitLine = makeOrbitLine(sPts, 0xffb02e, 0.34);
      solarOrbitLine.visible = false;
      scene.add(solarOrbitLine);

      /* astronot pengamat */
      astro = buildAstronaut({ scale: 0.9 });
      astro.group.position.set(-250, -130, 230);
      astro.group.rotation.y = 1.0;
      scene.add(astro.group);

      /* cahaya */
      scene.add(new THREE.AmbientLight(0x25406b, 0.85));
      dirLight = new THREE.DirectionalLight(0xfff2d8, 1.5);
      dirLight.position.copy(SUN_POS);
      scene.add(dirLight);
      /* Revisi 17: cahaya bantu dari arah kamera — hanya menyala pada mode amati rotasi Bulan */
      moonFill = new THREE.DirectionalLight(0xffffff, 0);
      scene.add(moonFill);

      /* kamera utama & teleskop */
      const ctl = new OrbitCam(s.camera, s.canvas, {
        dist: 640, theta: Math.PI * 0.32, phi: 1.12,
        minDist: 160, maxDist: 2800, target: new THREE.Vector3(0, 0, 0)
      });
      s.controls = ctl;
      teleCam = new THREE.PerspectiveCamera(19, 1, 1, 8000);

      s.tick = tick;
      s.afterRender = renderTelescope;
      teleFrame = null;
    });
  }

  /* =================== RENDER TELESKOP (scissor) =================== */
  function renderTelescope() {
    if (!teleCam || !S) return;
    const frame = document.getElementById('s3Tele');
    if (!frame || frame.offsetParent === null) return;
    const renderer = S.renderer;

    /* posisi dunia Bumi & Bulan */
    const ep = new THREE.Vector3();
    systemGrp.getWorldPosition(ep);
    const mp = new THREE.Vector3();
    moonMesh.getWorldPosition(mp);
    const dir = mp.clone().sub(ep).normalize();
    /* kamera teleskop: tepat di atas permukaan Bumi menghadap Bulan */
    teleCam.position.copy(ep).add(dir.clone().multiplyScalar(EARTH_R + 6));
    teleCam.up.set(0, 1, 0);
    teleCam.lookAt(mp);

    /* Revisi 21 (panggung fix): getBoundingClientRect mengembalikan piksel
       layar FISIK, sedangkan setViewport/setScissor memakai piksel tata letak
       kanvas (piksel panggung). Semua nilai dibagi skala panggung agar
       jendela teleskop tetap presisi di HP, tablet, PC, dan laptop. */
    const sc = (typeof uiScale === 'function') ? (uiScale() || 1) : 1;
    const cr = S.canvas.getBoundingClientRect();
    const r = frame.getBoundingClientRect();
    const dCss = r.width / sc;
    const cx = (r.left + r.width / 2 - cr.left) / sc;
    const cy = (r.top + r.height / 2 - cr.top) / sc;
    const y = cr.height / sc - cy - dCss / 2;
    const x = cx - dCss / 2;

    const w = Math.max(2, Math.round(cr.width / sc)), h = Math.max(2, Math.round(cr.height / sc));
    renderer.setScissorTest(true);
    renderer.setScissor(Math.round(x), Math.round(y), Math.round(dCss), Math.round(dCss));
    renderer.setViewport(Math.round(x), Math.round(y), Math.round(dCss), Math.round(dCss));
    teleCam.aspect = 1;
    teleCam.updateProjectionMatrix();
    renderer.setClearColor(0x030818, 1);
    renderer.clear();
    renderer.render(S.scene, teleCam);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
  }

  /* =================== HUD =================== */
  /* Revisi 20: tulisan status teknis "Posisi Bulan pada orbit: N° — X posisi
     teramati" pada teks langkah dihapus — langkah tetap selesai otomatis
     setelah 4 fase berbeda teramati lewat teleskop. */

  function updateHUD() {
    const f = faseSekarang();
    const el = id => document.getElementById(id);
    if (el('s3TelePhase')) el('s3TelePhase').textContent = f.nama;
    if (el('s3KalDay')) {
      const hari = (f.day).toFixed(1).replace('.', ',');
      el('s3KalDay').textContent = 'Hari ke-' + hari + ' dari ' + CYCLE_HARI + ' (siklus kalender)';
    }
    /* catat fase yang sudah diamati */
    if (curCtx === 2 && telescopeSeen) seenFase.add(f.idx);   /* Revisi 17: dicatat setelah teleskop dibuka */

    /* strip fase: tandai yang sudah diamati & sorot yang aktif */
    FASE_8.forEach((_, i) => {
      const d = el('s3fase' + i);
      if (d) {
        d.classList.toggle('seen', seenFase.has(i));
        d.classList.toggle('on', i === f.idx);
      }
    });

    /* status kunci rotasi-revolusi — tetap dihitung untuk penanda misi,
       chip HUD-nya dihapus (Revisi 15). */
    const locked = Math.abs(kRot - kRev) < 0.03;
    if (locked) lockEver = true;
  }

  /* pembaruan chip misi sesuai progres eksperimen */
  function updateGoal(n, total) {
    const goalEl = document.getElementById('s3Goal');
    if (!goalEl) return;
    if (n >= total) {
      goalEl.classList.add('done');
      goalEl.innerHTML = iconSVG('check', 15) + '<span>SEMUA EKSPERIMEN SELESAI — pergerakan Bulan terbongkar!</span>';
    } else if (n >= 1) {
      goalEl.classList.remove('done');
      goalEl.innerHTML = iconSVG('target', 15) + '<span>Progres eksperimen ' + n + '/' + total + ' — lanjutkan penyelidikan, Peneliti Muda!</span>';
    }
  }

  /* =================== LOOP =================== */
  function tick(dt, now) {
    /* revolusi & rotasi bulan — berhenti saat DIAM (tombol JALANKAN BULAN).
       Revisi 16 (masukan 4): saat mode 'amati rotasi Bulan', revolusi
       DIJEDA — Bulan hanya berputar pada porosnya agar bendera mudah
       diamati. Revolusi berjalan lewat tombol Jalankan / Hentikan Bulan. */
    /* Revisi 17 — perbaikan rotasi Bulan yang tampak diam: dulu, saat rotasi
       = revolusi (1,00x), fase rotasi dikunci ke sudut orbit yang sedang dijeda,
       sehingga Bulan tidak berputar sama sekali. Kini mode 'amati rotasi'
       memutar Bulan murni pada porosnya, TERPISAH dari status jalan/hentinya
       revolusi dan dari kunci pasang surut. */
    const revRunning = !paused && !moonRotCam;
    const dPhi = revRunning ? dt * BASE_RATE * kRev : 0;
    orbitPhi += dPhi;
    orbitSweep += Math.abs(dPhi);
    const locked = Math.abs(kRot - kRev) < 0.03;
    if (moonRotCam) {
      spinPhi += dt * BASE_RATE * kRot * SPIN_VIEW;
      if (kRot > 0.05) spinWatch += dt;
    } else if (locked) {
      /* terkunci: sisi berbendera SELALU menghadap Bumi (juga saat posisi digeser manual) */
      if (revRunning) lockSweep += Math.abs(dPhi);
      spinPhi = orbitPhi;
    } else if (!paused) {
      spinPhi += dt * BASE_RATE * kRot;
    }
    if (revRunning && !locked && flagGrp && flagGrp.visible && curCtx === 1) unlockSweep += Math.abs(dPhi);
    if (moonFill && S) { moonFill.intensity = moonRotCam ? 1.1 : 0; moonFill.position.copy(S.camera.position); }
    if (moonRotCam && S && S.controls && moonMesh) {
      const moonWorld = new THREE.Vector3();
      moonMesh.getWorldPosition(moonWorld);
      S.controls.target.lerp(moonWorld, Math.min(1, dt * 3));
    }
    if (revRunning && orbitSweep >= (turnCount + 1) * Math.PI * 2) {
      turnCount++;
      Journal.log('s3', 'Putaran Bulan ke-' + turnCount, 'Satu putaran mengelilingi Bumi = 27 hari 8 jam');
      if (typeof App !== 'undefined' && App.toast) {
        App.toast('Putaran ke-' + turnCount + ' selesai — satu putaran Bulan = 27 hari 8 jam!', 'ok');
      }
    }
    moonMesh.position.set(Math.cos(orbitPhi) * ORBIT_R, 0, -Math.sin(orbitPhi) * ORBIT_R);
    /* rotasi bulan: jika kRot == kRev (terkunci) — bendera selalu menghadap Bumi */
    moonMesh.rotation.y = spinPhi + LOCK_OFF;
    earthMesh.rotation.y += dt * 0.4;

    /* mode tata surya: sistem Bumi-Bulan bergerak mengelilingi Matahari */
    if (solarMode) {
      solarPhi += dt * SOLAR_RATE;
      solarTravel += dt * SOLAR_RATE;
      systemGrp.position.set(
        SUN_POS.x + Math.cos(solarPhi) * SOLAR_R,
        0,
        SUN_POS.z - Math.sin(solarPhi) * SOLAR_R
      );
      /* kamera fokus mengikuti Bumi */
      if (S.controls) S.controls.target.lerp(systemGrp.position, Math.min(1, dt * 3));
    } else {
      /* kembali halus ke pusat kubah */
      if (systemGrp.position.lengthSq() > 0.01) {
        systemGrp.position.multiplyScalar(Math.max(0, 1 - dt * 2.2));
      } else {
        systemGrp.position.set(0, 0, 0);
      }
    }

    if (astro) astro.update(dt, now);

    if (fixTimer > 0) {
      fixTimer -= dt;
      if (fixTimer <= 0) {
        fixTimer = -1;
        if (App && App.notifyDone) App.notifyDone('s3');
      }
    }
    updateHUD();

    invAcc += dt;
    if (invAcc > 0.25) {
      invAcc = 0;
      if (Inv) Inv.update(flags());
    }
  }

  /* =================== KONTEKS PER PENYELIDIKAN ===================
     Teleskop & kalender fase hanya tampil untuk misi ketiga; tombol dan
     slider hanya yang relevan; keadaan awal tiap misi diatur agar pengamatan terarah. */
  function applyContext(i) {
    const show = (id, on) => {
      const e = document.getElementById(id);
      if (e) e.hidden = !on;
    };
    /* reset keadaan awal HANYA saat pindah dari misi lain — membuka ulang
       kartu yang sama tidak mengulang eksperimen yang sedang berjalan. */
    const ctxBaru = i !== curCtx;
    if (ctxBaru && moonRotCam) setMoonRotation(false);
    curCtx = i;
    /* teleskop & kalender fase hanya pada Misi 3 */
    if (ctxBaru || i !== 2) {
      document.getElementById('stnView').classList.remove('tele-on');
      show('s3KalCard', false);
    }
    if (ctxBaru && flagGrp) flagGrp.visible = false;
    /* selalu mulai dari kubah Bulan */
    if (solarMode) setSolar(false);
    if (ctxBaru) {
      kRev = 1; syncRevSlider();
      if (i === 0) {
        /* Misi 1: Bulan DIAM dulu; rotasi diamati lebih dulu, revolusi dijalankan siswa */
        orbitSweep = 0; solarTravel = 0; turnCount = 0; moonRotationSeen = false;
        spinWatch = 0; moonRotCam = false;
        setPaused(true);
        kRot = 0.5; syncRotSlider();
      } else if (i === 1) {
        /* Misi 2: Bulan sudah mengorbit dengan rotasi lebih lambat (belum terkunci) */
        lockEver = false; lockSweep = 0; unlockSweep = 0; flagShownOnce = false; moonRotationSeen = false;
        kRot = 0.35; syncRotSlider(); setPaused(false);
        syncFlagBtn();
      } else {
        /* Misi 3: Bulan DIAM pada posisi awal; siswa menggeser sendiri lewat penggeser.
           Kunci pasang surut aktif agar sisi dekat selalu menghadap Bumi. */
        seenFase.clear(); telescopeSeen = false; calendarSeen = false;
        kRot = 1; syncRotSlider();
        setPaused(true);
        orbitPhi = 0.4 * Math.PI; spinPhi = orbitPhi;
        InvList.setControlValue('moonorbit', 72); InvList.setOut('moonorbit', '72°');
      }
    }
    updateHUD();
    if (Inv) Inv.update(flags());
  }

  /* jalan / berhenti Bulan — tombol 'moon-run' pada langkah misi */
  function setPaused(p) {
    paused = p;
    const activityBtn = document.querySelector('#inv_s3 .step-action[data-action="moon-run"]');
    if (activityBtn) {
      activityBtn.classList.toggle('green', !paused);
      activityBtn.querySelector('span').textContent = paused ? 'Revolusi Bulan' : 'Hentikan Revolusi';
    }
  }

  /* sinkron penggeser rotasi & revolusi Bulan (bisa muncul di beberapa misi) */
  function syncRotSlider() {
    InvList.setControlValue('moonrot', kRot);
    const sama = Math.abs(kRot - kRev) < 0.03;
    InvList.setOut('moonrot', kRot.toFixed(2).replace('.', ',') + 'x' + (sama ? ' (= revolusi)' : ''), sama ? '#39ff9e' : '#ffd27a');
  }
  function syncRevSlider() {
    InvList.setControlValue('moonrev', kRev);
    InvList.setOut('moonrev', kRev.toFixed(2).replace('.', ',') + 'x · 1 putaran ≈ ' + Math.round(21 / kRev) + ' dtk');
  }
  function syncFlagBtn() {
    /* Revisi 27: label tombol disamakan dengan nama narasinya —
       "Tekan tombol bendera penanda." (bukan "Tampilkan Bendera"). */
    const b = document.querySelector('#inv_s3 .step-action[data-action="flag-toggle"]');
    if (b) b.querySelector('span').textContent = flagGrp && flagGrp.visible ? 'Sembunyikan Bendera Penanda' : 'Bendera Penanda';
  }

  /* mode amati rotasi Bulan: kamera terbang ke Bulan, bendera tampil, revolusi dijeda */
  function setMoonRotation(on) {
    moonRotCam = on;
    const b = document.querySelector('#inv_s3 .step-action[data-action="moon-rotation"]');
    if (on) {
      moonRotationSeen = true;
      kRot = Math.max(0.75, kRot); syncRotSlider();
      if (flagGrp) flagGrp.visible = true;
      if (S && S.controls && moonMesh) {
        const moonWorld = new THREE.Vector3();
        moonMesh.getWorldPosition(moonWorld);
        S.controls.flyTo({ dist: 92, theta: Math.PI * 0.32, phi: 1.18, target: moonWorld.clone() });
      }
      if (b) { b.classList.add('green'); b.querySelector('span').textContent = 'Hentikan Rotasi'; }
      Journal.log('s3', 'Mengamati rotasi Bulan', 'Bendera penanda ikut berputar pada poros Bulan');
    } else {
      if (b) { b.classList.remove('green'); b.querySelector('span').textContent = 'Rotasi Bulan'; }
      if (S && S.controls) {
        S.controls.flyTo({ dist: 640, theta: Math.PI * 0.32, phi: 1.12, target: new THREE.Vector3(0, 0, 0) });
      }
    }
  }

  /* mode ikut mengelilingi Matahari — Revisi 12: tombolnya ada di langkah
     misi (solar-mode), bukan lagi di pengendali. */
  function setSolar(on) {
    solarMode = on;
    /* Revisi 27: label tombol disamakan dengan nama narasinya —
       "Tekan tombol orbit Matahari." — pada kedua kondisi. */
    const b = document.querySelector('#inv_s3 .step-action[data-action="solar-mode"]');
    if (b) b.innerHTML = iconSVG(on ? 'target' : 'orbit', 14) +
      '<span>' + (on ? 'Sembunyikan Orbit Matahari' : 'Orbit Matahari') + '</span>';
    /* Revisi 14 (Q3): chip info HUD dihapus — penjelasan kini pada teks
       langkah misi dan toast. */
    if (on && typeof App !== 'undefined' && App.toast) {
      App.toast('Bumi & Bulan bergerak BERSAMA mengelilingi Matahari — Bulan tetap mengorbit Bumi!', 'ok');
    }
    if (solarOrbitLine) solarOrbitLine.visible = on;
    if (S && S.controls) {
      if (on) {
        solarPhi = Math.atan2(-SUN_POS.z, -SUN_POS.x);
        S.controls.flyTo({ dist: 1500, phi: 1.05, target: new THREE.Vector3(0, 0, 0) });
      } else {
        S.controls.flyTo({ dist: 640, theta: Math.PI * 0.32, phi: 1.12, target: new THREE.Vector3(0, 0, 0) });
      }
    }
    Journal.log('s3', on ? 'Mode tata surya' : 'Kembali ke mode kubah Bulan',
      on ? 'Membuktikan Bulan ikut mengelilingi Matahari bersama Bumi' : '');
  }

  /* =================== KONTROL =================== */
  function wire() {
    const el = id => document.getElementById(id);

    /* Revisi 13: slider pengendali lama dihapus — rotasi Bulan & posisi
       orbit dikendalikan dari kontrol inline pada langkah misi. */
    function setRot(v) {
      kRot = v;
      const sama = Math.abs(kRot - kRev) < 0.03;
      if (sama && !lockEver && !moonRotCam) {
        Journal.log('s3', 'Membuktikan kunci pasang surut', 'Kecepatan rotasi = revolusi — bendera selalu menghadap Bumi');
      }
      syncRotSlider();
      if (Inv) Inv.update(flags());
    }
    function setRev(v) {
      kRev = v;
      syncRevSlider();
      syncRotSlider();   /* status "= revolusi" bergantung pada kecepatan revolusi */
      if (Inv) Inv.update(flags());
    }
    function setOrbit(deg) {
      const baru = deg * Math.PI / 180;
      /* hitung jarak tempuh melingkar (bisa lintas 0°/360°) */
      let d = baru - (orbitPhi % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      orbitSweep += Math.abs(d);
      if (Math.abs(kRot - kRev) < 0.03) lockSweep += Math.abs(d);
      orbitPhi = baru;
      InvList.setOut('moonorbit', deg + '°');
      if (Inv) Inv.update(flags());
    }

    function doActivity(action) {
      if (action === 'moon-run') {
        if (moonRotCam) setMoonRotation(false);     /* revolusi tidak berjalan selama mode rotasi */
        setPaused(!paused);
      }
      if (action === 'moon-rotation') setMoonRotation(!moonRotCam);
      if (action === 'solar-mode') {
        /* Revisi 27: label tombol kini disinkronkan sendiri oleh setSolar()
           (sebelumnya ditimpa "Sembunyikan/Tampilkan Orbit" di sini,
           tidak sama dengan nama narasinya). */
        setSolar(!solarMode);
      }
      if (action === 'tidal-lock') { setRot(kRev); }
      if (action === 'telescope') {
        const v = document.getElementById('stnView');
        const on = !v.classList.contains('tele-on');
        v.classList.toggle('tele-on', on);
        telescopeSeen = telescopeSeen || on;
        const b = document.querySelector('#inv_s3 .step-action[data-action="telescope"]');
        /* Revisi 27: label tombol disamakan dengan nama narasinya —
           "Tekan tombol teleskop." */
        if (b) b.querySelector('span').textContent = on ? 'Tutup Teleskop' : 'Teleskop';
      }
      if (action === 'flag-toggle') {
        if (flagGrp) flagGrp.visible = !flagGrp.visible;
        if (flagGrp && flagGrp.visible) flagShownOnce = true;
        syncFlagBtn();
      }
      if (action === 'phase-calendar') {
        /* Revisi 22: kartu kalender kini menetap di kotak pengamatan
           (kiri-atas, seberang teleskop) — cukup tampil/sembunyi,
           tidak lagi dipindah-pindah ke bawah tombol langkah. */
        const c = el('s3KalCard');
        const b = document.querySelector('#inv_s3 .step-action[data-action="phase-calendar"]');
        const on = !!c && c.hidden;
        if (c) c.hidden = !on;
        calendarSeen = calendarSeen || on;
        /* Revisi 27: label tombol disamakan dengan nama narasinya —
           "Tekan tombol kalender fase." */
        if (b) b.querySelector('span').textContent = on ? 'Sembunyikan Kalender Fase' : 'Kalender Fase';
      }
      if (Inv) Inv.update(flags());
    }

    /* Revisi 15: tombol Atur Ulang Kamera dihapus — tombol zoom +/− global. */

    /* Daftar Penyelidikan */
    Inv = InvList.build('inv_s3', 's3', INV, {
      onProgress: updateGoal,
      onOpen: applyContext,
      onAction: doActivity,
      onControl: (kind, value) => { if (kind === 'moonrot') setRot(+value); if (kind === 'moonrev') setRev(+value); if (kind === 'moonorbit') setOrbit(+value); },
      onAllDone: () => {
        Journal.log('s3', 'MISI SELESAI', 'Ketiga misi & soal tuntas');
        if (!fixed) { fixed = true; fixTimer = 1.2; }
      }
    });
  }

  /* =================== SIKLUS =================== */
  function enter() {
    if (!built) { build(); buildPhaseStrip(); wire(); }
    SceneMgr.setActive('s3');
    if (astro) astro.setWave();
    /* Revisi 22: kalender fase selalu disembunyikan saat masuki stasiun
       (kartunya kini menempel di kotak pengamatan, bukan di panel). */
    const kalCard = document.getElementById('s3KalCard');
    if (kalCard) kalCard.hidden = true;
    const kalBtn = document.querySelector('#inv_s3 .step-action[data-action="phase-calendar"]');
    if (kalBtn) kalBtn.querySelector('span').textContent = 'Kalender Fase';
    /* buka otomatis kartu penyelidikan pertama yang belum selesai
       (sekaligus menerapkan konteks info + kontrolnya) */
    if (Inv) {
      const first = Inv.firstUnanswered();
      Inv.open(first >= 0 ? first : Inv.total() - 1);
    }
    updateHUD();
    if (Inv) { Inv.update(flags()); updateGoal(Inv.answeredCount(), Inv.total()); }
  }
  function leave() { if (S) S.stop(); }
  function resetMission() {
    kRev = 1; kRot = 0.5; paused = true; unlockSweep = 0; flagShownOnce = false;
    solarMode = false; solarPhi = 0; solarTravel = 0;
    orbitSweep = 0; lockSweep = 0; lockEver = false; moonRotationSeen = false;
    spinWatch = 0; moonRotCam = false;                 /* Revisi 10 */
    turnCount = 0;
    seenFase.clear(); telescopeSeen = false; calendarSeen = false;
    fixed = false; fixTimer = -1;
  }

  const META = {
    id: 's3',
    nama: 'Stasiun 3 — Misi Gerakan Bulan',
    kubah: 'Observatorium Gerakan Bulan',
    misi: [
      'apa saja gerakan Bulan dan bagaimana Bulan bergerak bersama Bumi mengelilingi Matahari?',
      'mengapa sisi Bulan yang sama selalu menghadap Bumi?',
      'mengapa kenampakan fase Bulan berubah-ubah?',
    ],
    cerita: 'Selamat datang di Observatorium Bulan, Peneliti Muda! Bulan adalah <b>satelit alami</b> Bumi. Di observatorium ini kamu akan menyelidiki <b>gerakan Bulan</b>, hubungan rotasi dan revolusinya, serta perubahan fase Bulan melalui <b>simulasi 3D dan teleskop</b>. Kerjakan <b>tiga misi utama</b> untuk memahami pengertian gerakan Bulan dan pengaruh atau fenomena yang berkaitan dengannya!',
    memahami: [
      'Lihat BENDERA merah di permukaan Bulan. Apakah bendera selalu menghadap ke Bumi? Coba geser kedua kecepatan dan bandingkan!',
      'Geser posisi Bulan di orbit sambil mengintip jendela TELESKOP. Bagaimana bentuk bagian terang Bulan?',
      'Tekan “Ikut Mengelilingi Matahari”. Menurutmu, apa yang dilakukan Bulan selain mengelilingi Bumi?'
    ],
  };

  return { enter, leave, resetMission, META };
})();
