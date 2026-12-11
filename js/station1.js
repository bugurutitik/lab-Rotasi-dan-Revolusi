/* ============================================================
   OTABUMI 3D — station1.js
   STASIUN 1 — ROTASI BUMI (Kubah Rotasi & Zona Waktu)
   DAFTAR PENYELIDIKAN, selaras outline:
   A. Pengertian Rotasi Bumi  → P1 eksperimen poros & arah putaran
      (mula-mula Bumi DIAM → siswa menekan PUTAR BUMI sendiri)
   B. Pengaruh Rotasi Bumi:
      P2  siang & malam            → miniatur orang + hentikan rotasi
      P3  gerak semu harian Matahari → split view terbit–senja + balik arah
      P3  perbedaan waktu & zona waktu WIB/WITA/WIT
   Tiap soal hanya terbuka SETELAH eksperimennya selesai.
   Info & kontrol TAMPIL KONTEKSTUAL: hanya yang relevan untuk
   eksperimen yang sedang dibuka (biar layar tidak penuh).
   ============================================================ */
'use strict';

const Stasiun1 = (() => {

  const EARTH_R = 100;
  /* 3 kota zona waktu Indonesia: lon menentukan selisih jam Matahari.
     Revisi 27: warna zona WIB (biru) diganti HIJAU dan WIT (ungu) diganti
     MERAH — di peta zona, pin, dan label kota — agar tetap jelas terlihat
     saat permukaan Bumi terkena simulasi pancaran Matahari. WITA tetap kuning. */
  const KOTA = [
    { id: 'jkt', nama: 'Jakarta', lat: -6.2, lon: 106.8, zona: 'WIB', gmt: 'GMT+7', zonaJam: 0, warna: 0x2ed96a, teks: '#8df5bc', rad: 1.16 },
    { id: 'mks', nama: 'Makassar', lat: -5.1, lon: 119.4, zona: 'WITA', gmt: 'GMT+8', zonaJam: 1, warna: 0xffb02e, teks: '#ffd27a', rad: 1.38 },
    { id: 'jyp', nama: 'Jayapura', lat: -2.5, lon: 140.7, zona: 'WIT', gmt: 'GMT+9', zonaJam: 2, warna: 0xff5f6e, teks: '#ffc2cc', rad: 1.24 }
  ];

  /* ---------- state ---------- */
  let dir = 1;              /* +1 = berlawanan jarum jam (NORMAL, seperti Bumi asli) */
  let period = 24;          /* jam per putaran (Bumi asli ±24 jam) */
  let stopped = false;      /* awal build: berputar — P1 mengatur ulang jadi diam */
  let simT = 12;            /* jam WIB (0-24) */
  let texZones = false;      /* tekstur peta zona (dibuka lewat tombol Peta) */
  let curP = -1;            /* eksperimen yang sedang dibuka (Revisi 10: -1 agar konteks pertama dianggap baru) */

  /* ---------- deteksi eksperimen (sticky) ---------- */
  let spinTime = 0;         /* akumulasi detik Bumi berputar */
  let triedFlip = false;    /* pernah membalik arah rotasi */
  let flipRestored = false; /* pernah mengembalikan arah asli setelah membalik */
  let triedStop = false;    /* pernah menghentikan rotasi */
  let seenSiang = false;    /* melihat Jakarta siang */
  let seenMalam = false;    /* melihat Jakarta malam */
  let seenTerbit = false;   /* melihat fajar/terbit di split view */
  let seenSenja = false;    /* melihat senja/terbenam di split view */
  let seenTimur = false;    /* melihat Jayapura terang lebih dulu (bagian timur) */
  let seenSplit = false;    /* menemukan Jakarta gelap saat Jayapura terang */
  let texSeen = false;      /* membuka peta zona waktu */
  let periodTouched = false;/* menggeser slider kecepatan */
  let zoneWatch = 0;        /* detik menatap peta zona + jam berjalan */
  let jamBaca = false;      /* cukup lama membandingkan 3 jam digital */
  let clockShown = false;   /* kartu perbandingan jam pernah dibuka (Revisi 10) */
  let mapWatch = 0;         /* Revisi 17: detik peta zona waktu terbuka dan diamati */
  let clockRun = 0;         /* Revisi 17: detik waktu berjalan saat perbandingan jam tampil */

  let S = null, built = false;
  let earth, earthGroup, earthMat, axisGrp, astro, zoneLabels, zoneBoundaryLines;
  let axisVisible = true;
  let axisSeen = false;
  let followJakarta = false;
  let fixed = false;
  let fixTimer = -1;
  let Inv = null;
  let invAcc = 0;           /* throttle pembaruan daftar eksperimen */

  /* ---------- DAFTAR PENYELIDIKAN ---------- */
  const INV = [
    {
      tanya: 'Apa yang dimaksud dengan rotasi Bumi?',
      ringkasan: 'Kamu akan mengamati Bumi dari luar angkasa, lalu menjalankan putarannya untuk mengenali gerakan Bumi pada porosnya.',
      tujuan: 'Menjelaskan pengertian rotasi Bumi, arah rotasinya, dan waktu yang diperlukan untuk satu kali rotasi.',
      langkah: [
        { f: 'putar', pre: 'Tekan tombol putar Bumi, lalu atur kecepatannya dengan penggeser di bawah.', t: 'Amati arah putaran Bumi pada porosnya, lalu bandingkan simulasinya pada kecepatan yang berbeda.', action: 'rotate', actionLabel: 'Putar Bumi', control: 'speed', pause: 7000 },
        { f: 'sumbu', pre: 'Tekan tombol garis sumbu.', t: 'Amati poros khayal dari Kutub Utara ke Kutub Selatan.', action: 'axis', actionLabel: 'Garis Sumbu', pause: 5000 },
        { f: 'balik', pre: 'Tekan tombol balik arah.', t: 'Amati dari mana Matahari seolah terbit. Setelah itu, tekan tombolnya sekali lagi untuk mengembalikan rotasi Bumi ke arah aslinya: berlawanan arah jarum jam bila dilihat dari Kutub Utara — dari barat ke timur.', action: 'dir-flip', actionLabel: 'Balik Arah', pause: 7000 }
      ],
      soal: [{ opts: [
        'Rotasi Bumi adalah perputaran Bumi pada porosnya dari barat ke timur selama kira-kira 24 jam.',
        'Rotasi Bumi adalah gerakan Bumi mengelilingi Matahari selama satu tahun.',
        'Rotasi Bumi adalah gerakan Bulan mengelilingi Bumi.'
      ], correct: 0, ex: 'Rotasi Bumi adalah perputaran Bumi pada porosnya. Bumi berputar dari barat ke timur dan memerlukan waktu sekitar 24 jam untuk satu kali rotasi.' }]
    },
    {
      tanya: 'Apa pengaruh rotasi Bumi terhadap siang, malam, dan gerak semu Matahari?',
      ringkasan: 'Amati bagian Bumi yang terkena cahaya Matahari. Ikuti penanda pengamat ketika Bumi berputar dan perhatikan perubahan keadaan langit.',
      tujuan: 'Menjelaskan terjadinya siang dan malam serta gerak semu harian Matahari akibat rotasi Bumi.',
      langkah: [
        { f: 'siangMalam', pre: 'Tekan tombol ikuti Jakarta.', t: 'Ikuti penanda Jakarta saat terkena cahaya Matahari (siang) dan saat membelakangi cahaya (malam).', action: 'follow-jakarta', actionLabel: 'Ikuti Jakarta', pause: 8000 },
        { f: 'gerakSemu', pre: 'Tekan tombol gerak semu.', t: 'Amati gerak semu harian: Matahari tampak terbit di timur dan bergerak ke barat.', action: 'sun-path', actionLabel: 'Gerak Semu', pause: 6000 }
      ],
      soal: [{ opts: [
        'Rotasi Bumi menyebabkan pergantian siang dan malam; Matahari tampak bergerak dari timur ke barat karena gerak semu harian.',
        'Matahari mengelilingi Bumi setiap hari sehingga siang dan malam berganti.',
        'Pergantian siang dan malam terjadi karena Bulan menutupi Matahari.'
      ], correct: 0, ex: 'Bagian Bumi yang menghadap Matahari mengalami siang, sedangkan bagian yang membelakanginya mengalami malam. Karena Bumi berputar dari barat ke timur, Matahari tampak bergerak dari timur ke barat.' }]
    },
    {
      tanya: 'Mengapa waktu di berbagai wilayah Indonesia berbeda?',
      ringkasan: 'Bandingkan posisi Jakarta, Makassar, dan Jayapura pada Bumi. Buka peta zona waktu dan perhatikan tiga jam digital.',
      tujuan: 'Menjelaskan hubungan rotasi Bumi dengan perbedaan waktu serta mengenali WIB, WITA, dan WIT.',
      langkah: [
        { f: 'peta', pre: 'Tekan tombol peta zona waktu.', t: 'Kenali pembagian wilayah Indonesia menjadi WIB, WITA, dan WIT. Perhatikan garis putus-putus yang menjadi batas antarzona.', action: 'zone-map', actionLabel: 'Peta Zona Waktu', pause: 7000 },
        { f: 'timur', pre: 'Tekan tombol perbandingan jam, lalu tekan tombol jalankan waktu.', t: 'Jayapura berada lebih ke timur sehingga waktunya dua jam lebih dahulu. Amati bahwa selisih jam Jakarta dan Jayapura tetap dua jam.', action: 'compare-clocks', actionLabel: 'Perbandingan Jam', action2: 'time-run', action2Label: 'Jalankan Waktu', pause: 7000 }
      ],
      soal: [{ opts: [
        'Karena Bumi berotasi dan Indonesia terbagi menjadi WIB, WITA, dan WIT dengan selisih satu jam.',
        'Karena setiap kota bebas menentukan waktu sendiri.',
        'Karena Matahari berpindah tempat setiap jam.'
      ], correct: 0, ex: 'Wilayah yang lebih timur mengalami waktu lebih dahulu. Indonesia memiliki tiga zona waktu: WIB, WITA, dan WIT. Selisih setiap zona adalah satu jam.' }]
    }
  ];

  function flags() {
    return {
      /* Revisi 10: langkah tombol aktivitas kini juga menuntut bukti
         pengamatan (bukan sekadar klik) — lihat invlist.js stepActionsDone. */
      putar: spinTime >= 8,
      cepat: periodTouched,
      balik: triedFlip && flipRestored,   /* Revisi 17: balik arah LALU kembalikan arah asli */
      kembali: flipRestored,
      siangMalam: seenSiang && seenMalam,
      gerakSemu: seenTerbit && seenSenja,
      sumbu: axisSeen,
      stop: triedStop,
      terbit: seenTerbit,
      senja: seenSenja,
      timur: clockShown && clockRun >= 4,    /* Revisi 17: jam tampil dan waktu berjalan >= 4 detik */
      selisih: seenSplit,
      peta: texSeen && mapWatch >= 3,        /* Revisi 17: peta terbuka dan diamati >= 3 detik */
      jam: jamBaca
    };
  }

  /* =================== PEMBANGUNAN =================== */
  function build() {
    built = true;
    S = SceneMgr.mount('s1', (s) => {
      const scene = s.scene;
      addStars(scene, 800, 2200);

      earthGroup = new THREE.Group();
      scene.add(earthGroup);

      earthMat = new THREE.MeshPhongMaterial({ shininess: 6, specular: new THREE.Color(0x1a3a5f) });
      applyTexSafe(earthMat, 'earth_day.png', 0x2f7fd0);
      earth = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 48, 32), earthMat);
      earthGroup.add(earth);

      /* atmosfer */
      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(EARTH_R * 1.05, 48, 32),
        new THREE.MeshBasicMaterial({ color: 0x2e9fdf, transparent: true, opacity: 0.08, side: THREE.BackSide })
      );
      earthGroup.add(atmo);

      /* poros + panah arah */
      axisGrp = new THREE.Group();
      const axMat = new THREE.MeshBasicMaterial({ color: 0xb79bff });
      const axis = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, EARTH_R * 2.55, 10), axMat);
      axisGrp.add(axis);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(3.6, 10, 10), axMat);
      tip.position.set(0, EARTH_R * 1.30, 0);
      axisGrp.add(tip);
      const tip2 = tip.clone(); tip2.position.y = -EARTH_R * 1.30; tip2.rotation.x = Math.PI;
      axisGrp.add(tip2);
      const labKU = makeLabel('KUTUB UTARA', { fontSize: 40, screenH: 0.024, color: '#d9c6ff' });
      labKU.position.set(0, EARTH_R * 1.42, 0);
      axisGrp.add(labKU);
      const labKS = makeLabel('KUTUB SELATAN', { fontSize: 40, screenH: 0.024, color: '#d9c6ff' });
      labKS.position.set(0, -EARTH_R * 1.42, 0);
      labKS.rotation.z = Math.PI;
      axisGrp.add(labKS);
      earthGroup.add(axisGrp);

      /* pin 3 kota */
      for (const k of KOTA) {
        const pin = makePin(k.warna);
        pin.scale.setScalar(0.42);   /* Revisi 17: penanda kota dikecilkan agar peta zona tidak tertutup */
        pin.position.copy(latLonToVec3(k.lat, k.lon, EARTH_R + 1.5));
        earth.add(pin);
        const lab = makeLabel(`${k.nama} (${k.zona})`, { fontSize: 38, screenH: 0.026, color: k.teks, border: `rgba(${(k.warna >> 16) & 255},${(k.warna >> 8) & 255},${k.warna & 255},0.8)` });
        lab.position.copy(latLonToVec3(k.lat, k.lon, EARTH_R * k.rad));
        earth.add(lab);
      }

      /* Revisi 14 (Q4): label zona 3D besar DIHAPUS — teks WIB/WITA/WIT
         sudah tercetak pada peta zona (tekstur) dan legenda di bawah layar,
         sehingga tidak ada tulisan putih yang menumpuk. Yang tetap tampil:
         pin + label kota (Jakarta WIB, Makassar WITA, Jayapura WIT). */
      zoneLabels = new THREE.Group();
      zoneLabels.visible = false;
      earth.add(zoneLabels);

      /* Revisi 17: batas WIB | WITA | WIT kini tergambar langsung pada tekstur
         peta (earth_zones.png) mengikuti batas provinsi, sehingga garis 3D
         terpisah — yang dulu tidak sejajar dengan peta — dihapus. */
      zoneBoundaryLines = new THREE.Group();
      zoneBoundaryLines.visible = false;
      earth.add(zoneBoundaryLines);

      /* Penanda Jakarta tetap terlihat tanpa miniatur karakter. */

      /* Matahari (senter raksasa) di sisi kanan */
      const sun = makeSun(120);
      sun.position.set(1080, 30, 0);
      scene.add(sun);
      const sunGlow = makeGlow(430, 0xffd76a, 0.9);
      sunGlow.position.copy(sun.position);
      scene.add(sunGlow);
      const sunLab = makeLabel('MATAHARI', { fontSize: 58, screenH: 0.04, color: '#ffe8a0' });
      sunLab.position.set(1080, 210, 0);
      scene.add(sunLab);

      scene.add(new THREE.AmbientLight(0x22406b, 0.95));
      const dl = new THREE.DirectionalLight(0xfff2d8, 1.55);
      dl.position.set(1000, 60, 80);
      scene.add(dl);

      /* astronot pengamat di sudut */
      astro = buildAstronaut({ scale: 0.9 });
      astro.group.position.set(-230, -105, 210);
      astro.group.rotation.y = 0.9;
      scene.add(astro.group);

      /* kamera */
      const ctl = new OrbitCam(s.camera, s.canvas, {
        dist: 470, theta: Math.PI * 0.72, phi: 1.18,
        minDist: 150, maxDist: 1800, target: new THREE.Vector3(0, 30, 0)
      });
      s.controls = ctl;

      /* azimuth dasar Jakarta (pukul 12 menghadap Matahari) */
      const v0 = latLonToVec3(-6.2, 106.8, 1);
      earthGroup.userData.alpha0 = Math.atan2(v0.z, v0.x);

      s.tick = tick;
    });
  }

  /* =================== UPDATE TAMPILAN =================== */
  function fmt(t) {
    const h = Math.floor(((t % 24) + 24) % 24);
    const m = Math.floor((t - Math.floor(t)) * 60);
    return String(h).padStart(2, '0') + '.' + String(m).padStart(2, '0');
  }

  /* Status Matahari di kota (berdasarkan jam Matahari lokal).
     Revisi 10: ambang diselaraskan dengan geometri siang-malam (06.00–18.00). */
  function sunState(localT) {
    if (localT >= 6 && localT < 18) {
      if (Math.abs(localT - 12) < 1.5) return { s: 'TENGAH HARI', c: 'day' };
      if (localT < 12) return { s: 'PAGI', c: 'day' };
      return { s: 'SORE', c: 'day' };
    }
    if (localT >= 5 && localT < 6) return { s: 'FAJAR (terbit)', c: 'dawn' };
    if (localT >= 18 && localT < 19) return { s: 'SENJA (terbenam)', c: 'dawn' };
    return { s: 'MALAM', c: 'night' };
  }

  /* waktu lokal kota = waktu zona resminya (selisih 1 jam per zona) */
  function localT(kota) {
    return ((simT + kota.zonaJam) % 24 + 24) % 24;
  }

  function drawSky(cv, kota) {
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const lt = localT(kota);
    /* ketinggian Matahari 0..1 (6..18) */
    const a = (lt >= 6 && lt <= 18) ? Math.sin(Math.PI * (lt - 6) / 12) : -0.25;

    /* langit */
    let grad;
    if (a > 0.35) {
      grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#3f8fd9');
      grad.addColorStop(0.75, '#a7d8f5');
      grad.addColorStop(1, '#dcefff');
    } else if (a > -0.05) {
      grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#2c3f77');
      grad.addColorStop(0.45, '#c96b4e');
      grad.addColorStop(0.8, '#f5b263');
      grad.addColorStop(1, '#ffd9a0');
    } else {
      grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#060a20');
      grad.addColorStop(1, '#152448');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    /* bintang saat malam */
    if (a <= -0.05) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 26; i++) {
        const x = (i * 61 % W), y = (i * 37 % (H * 0.55));
        ctx.fillRect(x, y, 1.6, 1.6);
      }
    }

    /* Matahari: bergerak TIMUR(kiri) -> BARAT(kanan) saat arah normal */
    if (lt >= 6 && lt <= 18 && a > -0.05) {
      const px = 18 + ((lt - 6) / 12) * (W - 36);
      const py = H * 0.86 - a * H * 0.62;
      const g2 = ctx.createRadialGradient(px, py, 2, px, py, 26);
      g2.addColorStop(0, '#fff7c9');
      g2.addColorStop(0.45, '#ffd53e');
      g2.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(px, py, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
    }

    /* tanah */
    ctx.fillStyle = '#1c2b1f';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.9);
    for (let x = 0; x <= W; x += 12) {
      ctx.lineTo(x, H * 0.9 + Math.sin(x * 0.14) * 3.5);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    /* penanda Timur/Barat */
    ctx.font = '700 11px Rajdhani, sans-serif';
    ctx.fillStyle = '#ffd53e';
    ctx.textAlign = 'left';
    ctx.fillText('TIMUR', 6, H - 6);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff9e57';
    ctx.fillText('BARAT', W - 6, H - 6);

    /* teks waktu */
    const st = sunState(lt);
    ctx.textAlign = 'center';
    ctx.font = '700 13px Rajdhani, sans-serif';
    ctx.fillStyle = 'rgba(4,12,26,0.72)';
    ctx.fillRect(W / 2 - 46, 5, 92, 19);
    ctx.fillStyle = '#eaf7ff';
    ctx.fillText(`${fmt(lt)} ${st.s}`, W / 2, 18);
  }

  function refreshSky() {
    for (const k of KOTA) {
      const cv = document.getElementById('s1Sky_' + k.id);
      if (cv) drawSky(cv, k);
    }
  }

  function updateHUD() {
    /* jam digital 3 zona */
    const set = (id, t) => {
      const el = document.getElementById(id);
      if (el) el.textContent = fmt(t);
    };
    set('s1Wib', simT);
    set('s1Wita', simT + 1);
    set('s1Wit', simT + 2);

    /* mode eksperimen arah terbalik */
    const warnEl = document.getElementById('s1TimeWarn');
    if (warnEl) warnEl.classList.toggle('show', dir === -1 && !stopped);

    /* Revisi 15: chip status terbit/rotasi dihapus dari HUD atas
       (Matahari terbit dari TIMUR, MALAM ABADI, dsb.) — penjelasan
       cukup pada teks langkah misi dan toast. */
    refreshSky();
  }

  /* deteksi peristiwa di 3 kota (split view) */
  function detectSkyEvents() {
    for (const k of KOTA) {
      const lt = localT(k);
      const st = sunState(lt);
      if (st.c === 'dawn') {
        if (lt < 12) seenTerbit = true; else seenSenja = true;
      }
    }
    /* bagian timur (Jayapura) lebih dulu terang daripada Jakarta */
    const ltJ = localT(KOTA[0]), ltY = localT(KOTA[2]);
    const jktNotDay = ltJ < 6 || ltJ >= 18;
    const jypDay = ltY >= 6 && ltY < 18;
    if (jktNotDay && jypDay) seenTimur = true;
    /* jakarta malam pekat tetapi jayapura sudah terang benderang */
    const jktNight = ltJ < 5 || ltJ >= 19;
    if (jktNight && jypDay) seenSplit = true;
  }

  /* pembaruan chip misi sesuai progres eksperimen */
  function updateGoal(n, total) {
    const goalEl = document.getElementById('s1Goal');
    if (!goalEl) return;
    if (n >= total) {
      goalEl.classList.add('done');
      goalEl.innerHTML = iconSVG('check', 15) + '<span>SEMUA EKSPERIMEN SELESAI — misi Rotasi Bumi tuntas!</span>';
    } else if (n >= 1) {
      goalEl.classList.remove('done');
      goalEl.innerHTML = iconSVG('target', 15) + '<span>Progres eksperimen ' + n + '/' + total + ' — lanjutkan penyelidikan, Peneliti Muda!</span>';
    }
  }

  /* =================== KONTEKS PER PENYELIDIKAN ===================
     Hanya info & kontrol yang relevan yang tampil; keadaan awal
     eksperimen diatur supaya mudah dipahami (mis. P1: Bumi mula-mula
     DIAM, siswa sendiri yang menekan PUTAR BUMI). */
  function applyContext(i) {
    /* Revisi 13: chip status pindah ke HUD atas-tengah; tombol kamera ke
       mini-toolbar kanan-bawah — keduanya memakai atribut hidden. */
    const show = (id, on) => {
      const e = document.getElementById(id);
      if (e) e.hidden = !on;
    };
    /* Revisi 10: reset keadaan awal hanya saat PINDAH misi — membuka ulang
       kartu yang sama tidak mengulang eksperimen yang sedang berjalan. */
    const ctxBaru = i !== curP;
    curP = i;
    /* --- chip HUD kontekstual --- */
    if (ctxBaru) {
      /* --- overlay jam 3 zona + split view langit: reset saat pindah eksperimen --- */
      document.getElementById('stnView').classList.remove('clock-on', 'sun-path-on');
      /* --- keadaan awal eksperimen --- */
      if (i === 0) { spinTime = 0; stopped = true; period = 24; periodTouched = false; InvList.setControlValue('speed', 24); InvList.setOut('speed', '24 jam'); axisVisible = false; axisSeen = false; followJakarta = false; if (axisGrp) axisGrp.visible = false; simT = 12; }
      if (i === 1) { spinTime = 0; seenSiang = false; seenMalam = false; seenTerbit = false; seenSenja = false; stopped = false; axisVisible = true; if (axisGrp) axisGrp.visible = true; followJakarta = false; }
      if (i === 1) { /* Revisi 14 (Q2): misi 2 mulai dari kecepatan normal — slider eksperimen misi 1 (mis. 3 jam) tidak terbawa */
        period = 24; periodTouched = false; InvList.setControlValue('speed', 24); InvList.setOut('speed', '24 jam'); }
      if (i === 2) { seenTimur = false; seenSplit = false; texSeen = false; jamBaca = false; zoneWatch = 0; mapWatch = 0; clockRun = 0; clockShown = false; stopped = false; followJakarta = false; axisVisible = false; if (axisGrp) axisGrp.visible = false; if (texZones) setTex(false); }
      dir = 1;                   /* arah normal */
    }
    syncDirBtn();
    syncStopBtn();
    syncAxisBtn();
    updateTexBtnLabel();
    if (i !== 2 && texZones) setTex(false);   /* peta zona hanya pada misi ketiga */
    updateHUD();
    if (Inv) Inv.update(flags());
  }

  /* Revisi 13: arah rotasi dikendalikan dari langkah misi (dir-flip) —
     sinkronkan label tombol LANGKAH, chip HUD ikut memberi status. */
  function syncDirBtn() {
    const b = document.querySelector('#inv_s1 .step-action[data-action=\"dir-flip\"]');
    if (b) {
      b.className = 'btn small step-action' + (dir === 1 ? '' : ' danger');
      b.innerHTML = iconSVG(dir === 1 ? 'arrowccw' : 'arrowcw', 14) +
        '<span>' + (dir === 1 ? 'Balik Arah' : 'Kembalikan Arah') + '</span>';
    }
  }

  /* Revisi 12: tombol putar/hentikan pindah ke langkah misi — sinkronkan
     label tombol LANGKAH 'rotate'/'stop-rotation' (bukan tombol pengendali). */
  function syncStopBtn() {
    document.querySelectorAll('#inv_s1 .step-action[data-action="rotate"], #inv_s1 .step-action[data-action="time-run"]').forEach(b => {
      const isTime = b.dataset.action === 'time-run';
      b.classList.toggle('danger', !stopped);
      b.innerHTML = iconSVG(stopped ? 'play' : 'pause', 14) +
        '<span>' + (isTime ? (stopped ? 'Jalankan Waktu' : 'Hentikan Waktu') : (stopped ? 'Putar Bumi' : 'Hentikan Bumi')) + '</span>';
    });
  }
  function syncAxisBtn() {
    /* Revisi 27: label tombol disamakan dengan nama narasinya —
       "Tekan tombol garis sumbu." */
    const b = document.querySelector('#inv_s1 .step-action[data-action="axis"]');
    if (b) b.innerHTML = iconSVG('target', 14) + '<span>' + (axisVisible ? 'Sembunyikan Garis Sumbu' : 'Garis Sumbu') + '</span>';
  }

  /* Revisi 12: label tombol peta pada LANGKAH misi (tombol panel dobel dihapus).
     Revisi 27: label disamakan dengan nama narasinya — "Tekan tombol peta zona
     waktu." (bukan "Buka Peta"). */
  function updateTexBtnLabel() {
    const b = document.querySelector('#inv_s1 .step-action[data-action="zone-map"]');
    if (b) b.innerHTML = iconSVG('globe', 14) + '<span>' + (texZones ? 'Sembunyikan Peta Zona Waktu' : 'Peta Zona Waktu') + '</span>';
  }

  /* ganti tekstur peta (manual = ditekan siswa → dicatat) */
  function setTex(zones, manual) {
    texZones = zones;
    if (zoneLabels) zoneLabels.visible = zones;
    if (zoneBoundaryLines) zoneBoundaryLines.visible = zones;
    if (manual && !texSeen) {
      texSeen = true;
      Journal.log('s1', 'Membuka peta zona waktu', 'earth_zones: WIB/WITA/WIT');
    }
    const mat = new THREE.MeshPhongMaterial({ shininess: 6, specular: new THREE.Color(0x1a3a5f) });
    applyTexSafe(mat, zones ? 'earth_zones.png' : 'earth_day.png', 0x2f7fd0);
    earth.material = mat;
    updateTexBtnLabel();
    /* Revisi 10: legenda zona waktu tampil bersama peta */
    const legend = document.getElementById('zoneLegend');
    if (legend) legend.classList.toggle('visible', zones);
  }

  /* =================== LOOP =================== */
  function tick(dt, now) {
    if (!stopped) {
      const dT = dt * (24 / period);
      simT += dT * dir;
      spinTime += dt;
      if (simT >= 48) simT -= 24;
      if (simT < 0) simT += 24;

      /* amati siang & malam di Jakarta (jam WIB = simT) */
      const lt = ((simT % 24) + 24) % 24;
      if (lt >= 6 && lt < 18) seenSiang = true;
      if (lt >= 19 || lt < 5) seenMalam = true;
      detectSkyEvents();
    }
    /* Revisi 17: waktu pengamatan peta dihitung walau Bumi dihentikan,
       sedangkan waktu perbandingan jam hanya saat waktu berjalan. */
    if (curP === 2) {
      if (texZones && texSeen) mapWatch += dt;
      if (clockShown && !stopped && document.getElementById('stnView').classList.contains('clock-on')) clockRun += dt;
    }
    const alpha0 = earthGroup.userData.alpha0;
    earthGroup.rotation.y = alpha0 + (simT - 12) / 24 * Math.PI * 2;
    if (followJakarta && S && S.controls) {
      const jkt = latLonToVec3(-6.2, 106.8, EARTH_R + 2);
      earth.localToWorld(jkt);
      const normal = jkt.clone().normalize();
      S.controls.target.copy(jkt);
      S.controls.theta = Math.atan2(normal.x, normal.z);
      S.controls.phi = Math.acos(Math.max(-1, Math.min(1, normal.y)));
      /* Revisi 17: jarak tidak lagi dikunci tiap frame — zoom +/- dan roda mouse bekerja */
    }

    /* Revisi 17: misi waktu — kamera mengikuti Indonesia selama peta/jam tampil */
    if (curP === 2 && S && S.controls && (texZones || document.getElementById('stnView').classList.contains('clock-on'))) {
      earthGroup.updateMatrixWorld(true);
      const w = earthGroup.localToWorld(latLonToVec3(-2, 118, EARTH_R));
      S.controls.target.copy(w.clone().multiplyScalar(0.8));
      S.controls.theta = Math.atan2(w.x, w.z);
      S.controls.phi = 1.5;
    }

    if (astro) astro.update(dt, now);
    if (fixTimer > 0) {
      fixTimer -= dt;
      if (fixTimer <= 0) {
        fixTimer = -1;
        if (App && App.notifyDone) App.notifyDone('s1');
      }
    }
    updateHUD();

    /* pembaruan daftar eksperimen (di-throttle) */
    invAcc += dt;
    if (invAcc > 0.25) {
      invAcc = 0;
      if (Inv) Inv.update(flags());
    }
  }

  /* =================== KONTROL =================== */
  /* Revisi 13: tombol arah & slider kecepatan panel Pengendali dihapus —
     arah rotasi kini kegiatan langkah misi (dir-flip), kecepatan lewat
     slider inline pada langkah (control: 'speed'). */
  function flipDir() {
    dir = -dir;
    if (stopped) { stopped = false; syncStopBtn(); }   /* Revisi 17: arah baru harus terlihat */
    const isNormal = dir === 1;
    if (isNormal && triedFlip) flipRestored = true;
    if (!triedFlip && !isNormal) {
      triedFlip = true;
      Journal.log('s1', 'Eksperimen arah rotasi terbalik', 'Mengamati Matahari terbit dari Barat (gerak semu terbalik)');
    }
    syncDirBtn();
    AudioSys.play(isNormal ? 'correct' : 'click');
    if (Inv) Inv.update(flags());
  }
  function wire() {
    const el = id => document.getElementById(id);

    /* Revisi 12: tombol Putar/Peta pada pengendali dihapus (dobel dgn
       tombol langkah misi) — rotasi & peta zona dikendalikan dari langkah. */

    /* Aksi yang berada tepat di bawah setiap aktivitas */
    const view = () => document.getElementById('stnView');
    const camHome = () => { if (S && S.controls) S.controls.flyTo({ dist: 470, theta: Math.PI * 0.72, phi: 1.18, target: new THREE.Vector3(0, 30, 0) }); };
    /* Revisi 17: kamera diarahkan ke Indonesia dan terus mengikutinya saat
       Bumi berputar (lihat tick) — peta & jam tetap berada di depan mata. */
    const camIndo = (dist) => {
      if (!S || !S.controls || !earthGroup) return;
      earthGroup.updateMatrixWorld(true);
      const world = earthGroup.localToWorld(latLonToVec3(-2, 118, EARTH_R));
      S.controls.flyTo({ dist, theta: Math.atan2(world.x, world.z), phi: 1.5, target: world.clone().multiplyScalar(0.8) });
    };
    const setBtnText = (action, text) => {
      const b = document.querySelector('#inv_s1 .step-action[data-action="' + action + '"]');
      if (b && b.querySelector('span')) b.querySelector('span').textContent = text;
    };

    function doActivity(action) {
      if (action === 'rotate') {
        stopped = !stopped; syncStopBtn();
        AudioSys.play(stopped ? 'click' : 'sweep');
      }
      if (action === 'dir-flip') { flipDir(); }
      if (action === 'axis') {
        axisVisible = !axisVisible; axisSeen = true;
        if (axisGrp) axisGrp.visible = axisVisible;
        syncAxisBtn();
        Journal.log('s1', axisVisible ? 'Menampilkan sumbu Bumi' : 'Menyembunyikan sumbu Bumi', 'Mengamati poros rotasi');
      }
      if (action === 'follow-jakarta') {
        followJakarta = !followJakarta;
        if (S && S.controls) {
          if (followJakarta) { S.controls.dist = 145; S.controls.phi = 0.20; }
          else camHome();
        }
        stopped = false; syncStopBtn();
        setBtnText('follow-jakarta', followJakarta ? 'Kembali ke Pandangan Bumi' : 'Ikuti Jakarta');
      }
      if (action === 'sun-path') {
        const v = view();
        const on = !v.classList.contains('sun-path-on');
        v.classList.toggle('sun-path-on', on);
        v.classList.toggle('clock-on', on);
        followJakarta = false; stopped = false;
        if (on) {
          /* bukti gerak semu harus diamati SETELAH tombol ini ditekan */
          seenTerbit = false; seenSenja = false;
          simT = 5.5;
          if (S && S.controls) S.controls.flyTo({ dist: 1500, theta: 0.12, phi: 1.28, target: new THREE.Vector3(500, 20, 0) });
        } else camHome();
        syncStopBtn();
        setBtnText('sun-path', on ? 'Kembali ke Pandangan Bumi' : 'Gerak Semu');
      }
      if (action === 'zone-map') {
        const on = !texZones;
        setTex(on, on);
        if (on) { stopped = true; syncStopBtn(); camIndo(250); }
        else if (!view().classList.contains('clock-on')) camHome();
      }
      if (action === 'compare-clocks') {
        const v = view();
        const on = !v.classList.contains('clock-on');
        v.classList.toggle('clock-on', on);
        if (on) {
          clockShown = true;
          if (!texZones) setTex(true, true);          /* peta zona ikut tampil */
          stopped = true; simT = 10; syncStopBtn();    /* beku: WIB 10.00 · WITA 11.00 · WIT 12.00 */
          camIndo(260);
        } else if (!texZones) camHome();
        /* Revisi 27: label tombol disamakan dengan nama narasinya —
           "Tekan tombol perbandingan jam". */
        setBtnText('compare-clocks', on ? 'Sembunyikan Perbandingan Jam' : 'Perbandingan Jam');
      }
      if (action === 'time-run') {
        stopped = !stopped; syncStopBtn();
        if (stopped && !triedStop) { triedStop = true; Journal.log('s1', 'Menghentikan waktu untuk membandingkan jam', 'Jakarta WIB dan Jayapura WIT'); }
        else if (!stopped) Journal.log('s1', 'Menjalankan waktu', 'Selisih WIB-WIT tetap dua jam');
        AudioSys.play(stopped ? 'click' : 'sweep');
      }
      if (Inv) Inv.update(flags());
    }

    /* Revisi 15: tombol Atur Ulang Kamera dihapus — tombol zoom +/− global tersedia */

    /* Daftar Penyelidikan */
    Inv = InvList.build('inv_s1', 's1', INV, {
      onProgress: updateGoal,
      onOpen: applyContext,
      onAction: doActivity,
      onControl: (kind, value) => { if (kind === 'speed') { period = value; periodTouched = true; InvList.setOut('speed', value + ' jam'); if (Inv) Inv.update(flags()); } },
      onAllDone: () => {
        Journal.log('s1', 'MISI SELESAI', 'Ketiga misi & soal tuntas');
        if (!fixed) { fixed = true; fixTimer = 1.2; }
      }
    });
  }

  /* =================== SIKLUS =================== */
  function enter() {
    if (!built) { build(); wire(); }
    SceneMgr.setActive('s1');
    if (astro) astro.setWave();
    /* buka otomatis kartu penyelidikan pertama yang belum selesai
       (sekaligus menerapkan konteks info + kontrolnya) */
    if (Inv) {
      const first = Inv.firstUnanswered();
      Inv.open(first >= 0 ? first : Inv.total() - 1);
    }
    updateHUD();
    if (Inv) { Inv.update(flags()); updateGoal(Inv.answeredCount(), Inv.total()); }
  }
  function leave() {
    /* Revisi 14 (Q6): legenda peta zona (WIB/WITA/WIT) disembunyikan saat
       keluar stasiun — sebelumnya ikut terlihat di stasiun lain. */
    const legend = document.getElementById('zoneLegend');
    if (legend) legend.classList.remove('visible');
    document.getElementById('stnView').classList.remove('clock-on', 'sun-path-on');
    if (S) S.stop();
  }

  /* Reset untuk percobaan ulang (mis. setelah semua reset) */
  function resetMission() {
    dir = 1; period = 24; stopped = false; axisVisible = false; axisSeen = false; followJakarta = false; if (axisGrp) axisGrp.visible = false; mapWatch = 0; clockRun = 0; clockShown = false;
    spinTime = 0; triedFlip = false; flipRestored = false; triedStop = false;
    seenSiang = false; seenMalam = false; seenTerbit = false; seenSenja = false;
    seenTimur = false; texSeen = false; seenSplit = false; periodTouched = false;
    zoneWatch = 0; jamBaca = false;
    simT = 12; fixed = false; fixTimer = -1; texZones = false; curP = 0;
  }

  const META = {
    id: 's1',
    nama: 'Stasiun 1 — Misi Rotasi Bumi',
    kubah: 'Kubah Rotasi & Zona Waktu',
    misi: [
      'apa yang dimaksud dengan rotasi Bumi dan berapa lama satu kali putaran?',
      'bagaimana rotasi Bumi menyebabkan siang, malam, dan gerak semu Matahari?',
      'mengapa waktu di berbagai wilayah Indonesia berbeda?',
    ],
    cerita: 'Amati Bumi, porosnya, dan cahaya Matahari. Kerjakan tiga misi untuk menyelidiki rotasi Bumi serta pengaruhnya terhadap siang-malam, gerak semu Matahari, dan perbedaan waktu di Indonesia.',
    memahami: [
      'Perhatikan penanda Jakarta pada permukaan Bumi. Bagian Bumi manakah yang sedang siang (terkena sinar), dan bagian mana yang malam?',
      'Lihat ketiga jam digital zona waktu. Jam zona mana yang paling cepat: WIB, WITA, atau WIT?',
      'Amati arah panah di Kutub Utara. Ke arah mana Bumi berputar: searah atau berlawanan arah jarum jam?'
    ]
  };

  return { enter, leave, resetMission, META };
})();
