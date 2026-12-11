/* ============================================================
   OTABUMI 3D — Panggung pembuka (Revisi 12)
   Latar 3D nyata di layar depan: Matahari bersinar di kejauhan,
   Bumi berputar pada porosnya, dan Bulan mengelilingi Bumi —
   dikelilingi bintang. Berhenti otomatis saat layar muat
   ditutup agar tidak membebani perangkat.
   ============================================================ */
'use strict';

const BootScene = (() => {
  let renderer = null, scene = null, camera = null, stage = null, comet = null, rafId = 0;
  let earth = null, moon = null, moonPivot = null, sun = null, stars = null;
  let running = false;

  function build() {
    const canvas = document.getElementById('bootCanvas');
    if (!canvas || typeof THREE === 'undefined') return false;

    /* Revisi 28: bila WebGL tidak tersedia, JANGAN membuat WebGLRenderer
       (menghindari error konsol "Error creating WebGL context"). Latar
       pembuka digambar sebagai bintang 2D — kartu & tombol tetap normal. */
    if (typeof webglOK === 'function' && !webglOK()) {
      try {
        if (typeof Lab2D !== 'undefined') {
          canvas.width = Math.max(2, canvas.clientWidth || 1280);
          canvas.height = Math.max(2, canvas.clientHeight || 720);
          Lab2D.paint(canvas);
          Lab2D.notify();
        }
      } catch (e) { /* aman */ }
      return true;   /* dianggap terbangun — start() aman (renderer tetap null) */
    }

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(46, 1, 0.1, 6000);
    camera.position.set(0, 150, 640);
    camera.lookAt(0, 0, 0);

    /* Revisi 13 (Q3): seluruh sistem Bumi-Bulan digeser ke KIRI layar dan
       Matahari tetap di kanan-atas — teks (kartu) menempati kanan pada
       layar lebar; keduanya tidak saling menutup. */
    stage = new THREE.Group();
    scene.add(stage);

    /* --- bintang latar --- */
    const starGeo = new THREE.BufferGeometry();
    const N = 900;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 1800 + Math.random() * 1400;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph);
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0xcfe8ff, size: 3.4, sizeAttenuation: true,
      transparent: true, opacity: 0.85
    }));
    stage.add(stars);
    /* Revisi 13: komet bercahaya melintas sesekali — sentuhan 'wow' */
    comet = new THREE.Group();
    const cometHead = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xdff6ff, toneMapped: false })
    );
    comet.add(cometHead);
    const cometTail = new THREE.Mesh(
      new THREE.ConeGeometry(4.6, 46, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x7fd8ff, transparent: true, opacity: 0.4,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      })
    );
    cometTail.rotation.z = Math.PI / 2;
    cometTail.position.x = -23;
    comet.add(cometTail);
    comet.visible = false;
    scene.add(comet);
    let cometT = -6; /* jadwal kemunculan berikutnya */

    /* --- Matahari di kanan-atas kejauhan --- */
    sun = makeSun(120);
    sun.position.set(640, 260, -520);
    scene.add(sun); /* Matahari tetap di scene (kanan atas) */
    const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: loadTex('glow.png'), color: 0xffd53e, transparent: true,
      opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sunGlow.scale.set(520, 520, 1);
    sunGlow.position.copy(sun.position);
    scene.add(sunGlow);
    const sunLight = new THREE.PointLight(0xfff2d8, 1.5, 5000);
    sunLight.position.copy(sun.position);
    scene.add(sunLight);
    scene.add(new THREE.AmbientLight(0x2a3f66, 1.15));

    /* --- Bumi + poros miring --- */
    earth = makeEarth(150);
    const tilt = new THREE.Group();
    tilt.rotation.z = 23.5 * Math.PI / 180;
    tilt.add(earth);
    /* garis poros putus-putus */
    const axis = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 400, 6),
      new THREE.MeshBasicMaterial({ color: 0xd9c6ff, transparent: true, opacity: 0.6 })
    );
    tilt.add(axis);
    stage.add(tilt);

    /* atmosfer tipis */
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(158, 40, 28),
      new THREE.MeshBasicMaterial({ color: 0x2e9fdf, transparent: true, opacity: 0.10, side: THREE.BackSide })
    );
    tilt.add(atmo);

    /* --- Bulan mengorbit Bumi (pivot) --- */
    moonPivot = new THREE.Group();
    moon = makeMoon(38);
    moon.position.set(300, 6, 0);
    moonPivot.add(moon);
    /* cincin orbit halus */
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(296, 304, 90),
      new THREE.MeshBasicMaterial({ color: 0x37e6ff, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    ring.rotation.x = Math.PI / 2;
    moonPivot.add(ring);
    stage.add(moonPivot);

    return true;
  }

  function resize() {
    if (!renderer) return;
    /* Revisi 21 (panggung fix): kanvas pembuka berada DI DALAM panggung
       1280×720 — ukurannya mengikuti elemen pembungkusnya (selalu 1280×720
       piksel panggung), BUKAN ukuran jendela. Dengan begitu tata letak
       Bumi-Bulan-kartu SELALU seperti tampilan laptop di semua perangkat
       (perbaikan masukan 12: di HP Bumi tidak lagi ter-zoom & menumpuk
       di tulisan kartu). */
    const holder = renderer.domElement.parentElement;
    const w = Math.max(2, holder ? holder.clientWidth : 1280);
    const h = Math.max(2, holder ? holder.clientHeight : 720);
    const sc = (typeof uiScale === 'function') ? (uiScale() || 1) : 1;
    renderer.setPixelRatio(Math.min(3, (window.devicePixelRatio || 1) * Math.max(0.5, sc)));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    /* Revisi 17: Bumi + orbit Bulan diletakkan di TENGAH area kosong di sisi
       kiri kartu teks (dihitung dari posisi kartu sebenarnya), sehingga
       proporsional di semua ukuran layar: tidak menempel ke tengah layar dan
       tidak tertutup kartu. Revisi 21: posisi kartu dikonversi ke piksel
       panggung (getBoundingClientRect mengembalikan piksel layar fisik,
       sehingga dibagi skala panggung). */
    if (stage) {
      const card = document.querySelector('#bootLoader .boot-card');
      const half = Math.tan(camera.fov * Math.PI / 360) * camera.position.length();  /* setengah tinggi dunia di z=0 */
      const worldPerPx = (2 * half) / h;                                     /* satuan dunia per piksel panggung */
      const ORBIT_EXT = 345;                                                 /* radius orbit + Bulan (satuan model) */
      if (card) {
        const r = card.getBoundingClientRect();
        const cardLeft = r.left / sc;                                         /* tepi kiri kartu (piksel panggung) */
        const areaW = Math.max(240, cardLeft);                                /* lebar area kiri kartu */
        const cxPx = areaW / 2;                                               /* pusat area kiri */
        const fitPx = Math.min(areaW * 0.94, h * 0.82);                       /* diameter maksimum yang muat */
        const s = Math.min(0.62, (fitPx * worldPerPx) / (2 * ORBIT_EXT));
        stage.scale.setScalar(s);
        stage.position.set((cxPx - w / 2) * worldPerPx, 0, 0);
      } else {
        stage.position.set(0, 100, 0);
        stage.scale.setScalar(0.5);
      }
    }
  }

  let t = 0;
  let cometT = 0, cometNext = 8;
  function loop() {
    if (!running) return;
    rafId = requestAnimationFrame(loop);
    t += 0.016;
    if (earth) earth.rotation.y = t * 0.55;                 /* rotasi Bumi */
    if (moon) moon.rotation.y = -t * 0.55 + Math.PI;        /* Bulan terkunci menghadap Bumi */
    if (moonPivot) moonPivot.rotation.y = t * 0.30;         /* revolusi Bulan */
    if (sun) sun.rotation.y = t * 0.06;
    if (stars) {
      stars.rotation.y = t * 0.008;
      /* bintang berkedip lembut */
      stars.material.opacity = 0.72 + 0.16 * Math.sin(t * 2.1);
      stars.material.size = 3.4 + 0.35 * Math.sin(t * 3.3);
    }
    /* komet melintas tiap ~14 detik */
    if (comet) {
      if (!comet.visible && t > cometNext) {
        comet.visible = true;
        cometT = 0;
      }
      if (comet.visible) {
        cometT += 0.016;
        const u = cometT / 5.5;               /* 5,5 detik melintas */
        comet.position.set(-2600 + u * 5200, 480 - u * 260, -900);
        comet.rotation.z = -0.42;
        if (u >= 1) { comet.visible = false; cometNext = t + 14; }
      }
    }
    if (renderer) renderer.render(scene, camera);
  }

  function start() {
    if (running) return;
    if (!renderer && !build()) return;
    resize();
    running = true;
    window.addEventListener('resize', resize);
    setTimeout(resize, 400);   /* hitung ulang setelah font/kartu selesai ditata */
    loop();
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
    scene = null; camera = null; comet = null;
    earth = moon = sun = stars = moonPivot = null;
    const c = document.getElementById('bootCanvas');
    if (c) c.getContext('2d'); /* kosongkan konteks */
  }

  return { start, stop };
})();
