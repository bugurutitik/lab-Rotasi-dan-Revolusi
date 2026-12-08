/* ============================================================
   OTABUMI 3D — hub.js
   Ruang Angkasa Utama (Hub): astronot melayang di titik default di
   depan Kapal Induk Refleksi; 3 gerbang stasiun bercahaya & independen.
   Navigasi: klik stasiun untuk
   terbang otomatis (kurva halus + kamera smooth zoom-in).
   ============================================================ */
'use strict';

const Hub = (() => {

  /* ---------- Tata letak dunia ---------- */
  const P0 = new THREE.Vector3(92, 30, 560);           /* titik default astronot (dijauhkan dari stasiun) */
  const SHIP_POS = new THREE.Vector3(0, 520, -1350);   /* Kapal Induk — tinggi di langit */
  const GATES = {
    s1: { pos: new THREE.Vector3(-462, 42, -368), color: 0x37e6ff, name: 'STASIUN 1 — ROTASI BUMI' },
    s2: { pos: new THREE.Vector3(0, 88, -772), color: 0xffb02e, name: 'STASIUN 2 — REVOLUSI BUMI' },
    s3: { pos: new THREE.Vector3(462, 42, -368), color: 0xb79bff, name: 'STASIUN 3 — GERAKAN BULAN' }
  };

  let S = null;                  /* scene wrapper */
  let astro = null;              /* astronot */
  /* Revisi 14 (Q8): efek latar angkasa — hujan meteor + nebula + satelit */
  let meteors = null;            /* grup hujan meteor */
  let meteorsNext = 4;           /* jadwal hujan meteor berikutnya (detik) */
  let nebulae = null;            /* grup selubung nebula */
  let satelit = null;            /* satelit dekoratif mengorbit */
  let twinkleStars = null;       /* bintang yang berkedip */
  let shipUnlocked = false;
  let inputEnabled = true;

  const gateObjs = {};           /* s1..s3 -> objek gerbang */
  let shipObj = null, homeRing = null;

  /* ---------- Status penerbangan ---------- */
  const FLIGHT_NONE = 0, FLIGHT_MANUAL = 1, FLIGHT_AUTO = 2;
  let flight = { mode: FLIGHT_NONE, target: null, t: 0, dur: 2.6, a: new THREE.Vector3(), b: new THREE.Vector3(), mid: new THREE.Vector3() };
  const keys = {};
  const vel = new THREE.Vector3();
  const MAX_SPEED = 300;

  let hovered = null, downPos = null, downTime = 0;

  /* Callback ke app.js */
  const cb = { onArriveStation: null, onArriveShip: null, onShipLocked: null };

  /* =================== PEMBANGUNAN =================== */
  function init() {
    S = SceneMgr.mount('hub', (s) => {
      const scene = s.scene;
      /* latar: hanya bintang-bintang kecil (putih kebiruan + kuning keemasan) —
         tanpa planet dekoratif agar fokus ke 3 stasiun */
      addStars(scene, 1500, 3100);
      addStars(scene, 900, 3100, 0xffd76a, 9);   /* bintang kuning kecil */
      addStars(scene, 420, 3100, 0xaef3ff, 7);   /* bintang biru kecil */

      /* ===== Revisi 14 (Q8): latar angkasa yang lebih hidup ===== */
      /* 1) bintang berkedip (layer khusus, animasi opacity) */
      twinkleStars = addStars(scene, 260, 2450, 0xffffff, 11);
      twinkleStars.userData.baseOpacity = 0.95;
      /* 2) dua selubung nebula lembut (sprite gradient prosedural) */
      nebulae = new THREE.Group();
      const mkNebula = (warna, ukuran, pos) => {
        const cv = document.createElement('canvas'); cv.width = cv.height = 128;
        const c = cv.getContext('2d');
        const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
        g.addColorStop(0, warna + '55');
        g.addColorStop(0.45, warna + '22');
        g.addColorStop(1, warna + '00');
        c.fillStyle = g; c.fillRect(0, 0, 128, 128);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.85,
          blending: THREE.AdditiveBlending, depthWrite: false
        }));
        sp.scale.setScalar(ukuran);
        sp.position.copy(pos);
        return sp;
      };
      nebulae.add(mkNebula('#7f6bff', 1500, new THREE.Vector3(-1500, 500, -2100)));
      nebulae.add(mkNebula('#ff9ecf', 1100, new THREE.Vector3(1900, -300, -2400)));
      nebulae.add(mkNebula('#4fd7ff', 900, new THREE.Vector3(300, 900, -2600)));
      scene.add(nebulae);
      /* 3) satelit kecil (badan + panel) mengorbit jauh di atas gerbang */
      satelit = new THREE.Group();
      const badan = new THREE.Mesh(
        new THREE.BoxGeometry(9, 6, 6),
        new THREE.MeshPhongMaterial({ color: 0xd9e2ee, shininess: 40 })
      );
      satelit.add(badan);
      for (const px of [-1, 1]) {
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(12, 0.5, 7),
          new THREE.MeshPhongMaterial({ color: 0x2a5fd0, shininess: 80, specular: new THREE.Color(0x9fd8ff) })
        );
        panel.position.x = px * 11;
        satelit.add(panel);
      }
      const antena = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 6, 6),
        new THREE.MeshPhongMaterial({ color: 0x9aa7b8 })
      );
      antena.position.y = 5.5;
      satelit.add(antena);
      const lampuSat = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xff5a5a })
      );
      lampuSat.position.set(0, 8.5, 0);
      satelit.add(lampuSat);
      satelit.position.set(0, 620, 0);
      scene.add(satelit);
      /* 4) hujan meteor: grup siap pakai (dibuat saat hujan dimulai) */
      meteors = new THREE.Group();
      scene.add(meteors);

      scene.add(new THREE.AmbientLight(0x50688f, 1.15));
      const dl = new THREE.DirectionalLight(0xfff2d8, 0.9);
      dl.position.set(600, 900, 400);
      scene.add(dl);
      const rim = new THREE.DirectionalLight(0x6fa8ff, 0.35);
      rim.position.set(-800, 200, -600);
      scene.add(rim);

      /* titik default: cincin holodeck */
      buildHomeRing(scene);

      /* astronot */
      astro = buildAstronaut({ scale: 1.15 });
      astro.group.position.copy(P0);
      scene.add(astro.group);
      astro.setWave();

      /* gerbang stasiun */
      for (const id of ['s1', 's2', 's3']) buildGate(scene, id);

      /* kapal induk */
      buildShip(scene);

      /* kontrol kamera */
      const ctl = new OrbitCam(s.camera, s.canvas, {
        dist: 420, theta: 0, phi: 1.47,
        minDist: 90, maxDist: 1100, rotSpeed: 0.0048
      });
      s.controls = ctl;
      ctl.target.copy(P0).add(new THREE.Vector3(0, 12, 0));

      s.tick = tick;
      bindInput(s);
    });
    return S;
  }

  /* ---------- Cincin titik default ---------- */
  function buildHomeRing(scene) {
    homeRing = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(64, 2.6, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0x37e6ff, transparent: true, opacity: 0.65 })
    );
    ring.rotation.x = Math.PI / 2;
    homeRing.add(ring);
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(40, 1.1, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0x37e6ff, transparent: true, opacity: 0.4 })
    );
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 6;
    homeRing.add(ring2);
    const glow = makeGlow(190, 0x37e6ff, 0.16);
    homeRing.add(glow);
    homeRing.position.copy(P0).setY(4);
    scene.add(homeRing);
  }

  /* ---------- Gerbang stasiun ---------- */
  function buildGate(scene, id) {
    const cfg = GATES[id];
    const g = new THREE.Group();
    g.position.copy(cfg.pos);
    /* hadap ke titik default */
    g.lookAt(P0);

    /* cincin luar */
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(120, 9, 14, 72),
      new THREE.MeshPhongMaterial({ color: cfg.color, shininess: 40, emissive: new THREE.Color(cfg.color).multiplyScalar(0.35) })
    );
    g.add(ring);

    /* cincin status (amber: misi terbuka / hijau: selesai) */
    const statusRing = new THREE.Mesh(
      new THREE.TorusGeometry(96, 4.2, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0.95 })
    );
    g.add(statusRing);

    /* sangkar hologram */
    const cage = new THREE.Mesh(
      new THREE.SphereGeometry(62, 20, 14),
      new THREE.MeshBasicMaterial({ color: cfg.color, wireframe: true, transparent: true, opacity: 0.14 })
    );
    g.add(cage);

    /* pratinjau hologram di tengah */
    const holo = new THREE.Group();
    g.add(holo);

    /* papan nama & status */
    const label = makeLabel(cfg.name, { fontSize: 46, screenH: 0.030, color: '#eaf7ff', border: `rgba(${hexRGB(cfg.color)},0.8)` });
    label.position.set(0, 168, 0);
    g.add(label);
    const statusLab = makeLabel('MISI PENYELIDIKAN TERBUKA', { fontSize: 36, screenH: 0.021, color: '#ffe2a8', border: 'rgba(255,176,46,0.75)', bg: 'rgba(38,26,4,0.82)' });
    statusLab.position.set(0, -150, 0);
    g.add(statusLab);

    /* lencana hijau (muncul saat selesai) */
    const badge = new THREE.Group();
    const bRing = new THREE.Mesh(
      new THREE.TorusGeometry(96, 5.6, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0x39ff9e, transparent: true, opacity: 0.95 })
    );
    badge.add(bRing);
    const bGlow = makeGlow(330, 0x39ff9e, 0.4);
    badge.add(bGlow);
    const bLab = makeLabel('SELESAI', { fontSize: 44, screenH: 0.024, color: '#b8ffe0', border: 'rgba(57,255,158,0.85)', bg: 'rgba(3,32,20,0.85)' });
    bLab.position.set(0, -150, 0);
    badge.add(bLab);
    badge.visible = false;
    g.add(badge);

    /* bola raycast tak terlihat */
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(150, 12, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.userData.stationId = id;
    g.add(hit);

    /* kilau belakang gerbang */
    const back = makeGlow(420, cfg.color, 0.30);
    g.add(back);

    scene.add(g);
    gateObjs[id] = { g, ring, statusRing, cage, holo, statusLab, badge, hit, label, t: Math.random() * 10 };
    buildHoloPreview(id);
  }

  function hexRGB(hex) {
    const r = (hex >> 16) & 255, gg = (hex >> 8) & 255, b = hex & 255;
    return `${r},${gg},${b}`;
  }

  function buildHoloPreview(id) {
    const o = gateObjs[id];
    const holoMat = (texName, fallback) => {
      const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95 });
      applyTexSafe(m, texName, fallback);
      return m;
    };
    if (id === 's1') {
      const earth = new THREE.Mesh(new THREE.SphereGeometry(34, 36, 26), holoMat('earth_day.png', 0x2f7fd0));
      o.holo.add(earth);
      o.holo.userData.spin = earth;
      const ax = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 86, 8), new THREE.MeshBasicMaterial({ color: 0xd9c6ff }));
      o.holo.add(ax);
    } else if (id === 's2') {
      const sun = new THREE.Mesh(new THREE.SphereGeometry(13, 24, 18), holoMat('sun.png', 0xffd53e));
      o.holo.add(sun);
      const orb = new THREE.Group();
      const earth = new THREE.Mesh(new THREE.SphereGeometry(7, 22, 16), holoMat('earth_day.png', 0x2f7fd0));
      earth.position.x = 40;
      orb.add(earth);
      const orbLine = new THREE.Mesh(
        new THREE.TorusGeometry(40, 0.7, 6, 48),
        new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0.55 })
      );
      orbLine.rotation.x = Math.PI / 2;
      orb.add(orbLine);
      o.holo.add(orb);
      o.holo.userData.orbit = orb;
    } else {
      const earth = new THREE.Mesh(new THREE.SphereGeometry(11, 24, 18), holoMat('earth_day.png', 0x2f7fd0));
      o.holo.add(earth);
      const orb = new THREE.Group();
      const moon = new THREE.Mesh(new THREE.SphereGeometry(4.4, 18, 14), holoMat('moon.png', 0xc9d2e0));
      moon.position.x = 36;
      orb.add(moon);
      const orbLine = new THREE.Mesh(
        new THREE.TorusGeometry(36, 0.6, 6, 48),
        new THREE.MeshBasicMaterial({ color: 0xb79bff, transparent: true, opacity: 0.55 })
      );
      orbLine.rotation.x = Math.PI / 2;
      orb.add(orbLine);
      o.holo.add(orb);
      o.holo.userData.orbit = orb;
    }
  }

  /* ---------- Kapal Induk Refleksi ---------- */
  function buildShip(scene) {
    const g = new THREE.Group();
    g.position.copy(SHIP_POS);
    g.lookAt(P0);

    const hullMat = new THREE.MeshPhongMaterial({ color: 0xcfd9e6, shininess: 34 });
    const darkMat = new THREE.MeshPhongMaterial({ color: 0x8d9cb0, shininess: 20 });
    const panelMat = new THREE.MeshPhongMaterial({ color: 0x2a5fd0, shininess: 70, emissive: 0x0c1c46 });

    /* cincin utama */
    const torus = new THREE.Mesh(new THREE.TorusGeometry(150, 16, 16, 80), hullMat);
    g.add(torus);
    const torusTrim = new THREE.Mesh(new THREE.TorusGeometry(150, 4, 8, 80), new THREE.MeshPhongMaterial({ color: 0x37e6ff, emissive: 0x0f6f80 }));
    torusTrim.position.z = 8;
    g.add(torusTrim);

    /* badan pusat */
    const hubc = new THREE.Mesh(new THREE.SphereGeometry(52, 28, 20), hullMat);
    g.add(hubc);
    const hubWin = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 14, 20),
      new THREE.MeshPhongMaterial({ color: 0x123, emissive: 0x39ff9e, emissiveIntensity: 0.4 })
    );
    hubWin.rotation.x = Math.PI / 2;
    hubWin.position.z = 46;
    g.add(hubWin);

    /* jendela mengelilingi cincin */
    const winGeo = new THREE.SphereGeometry(3.6, 8, 6);
    const winMat = new THREE.MeshBasicMaterial({ color: 0xaef3ff });
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2;
      const w = new THREE.Mesh(winGeo, winMat);
      w.position.set(Math.cos(a) * 150, Math.sin(a) * 150, 14);
      g.add(w);
    }

    /* panel surya */
    for (const sy of [-1, 1]) {
      const armC = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 118, 8), darkMat);
      armC.rotation.z = Math.PI / 2;
      armC.position.set(sy * 128, 0, 0);
      g.add(armC);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(96, 4, 46), panelMat);
      panel.position.set(sy * 218, 0, 0);
      g.add(panel);
    }

    /* antena */
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 66, 8), darkMat);
    ant.position.set(0, 86, 0);
    g.add(ant);
    const antTip = new THREE.Mesh(new THREE.SphereGeometry(4.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff5a5a }));
    antTip.position.set(0, 120, 0);
    g.add(antTip);

    /* label & status */
    const lab = makeLabel('KAPAL INDUK REFLEKSI', { fontSize: 44, screenH: 0.026, color: '#dff4ff', border: 'rgba(0,220,255,0.6)' });
    lab.position.set(0, 0, 62);
    g.add(lab);
    const lockLab = makeLabel('TERKUNCI — selesaikan 3 stasiun', { fontSize: 34, screenH: 0.017, color: '#ffe2a8', border: 'rgba(255,176,46,0.7)' });
    lockLab.position.set(0, -170, 0);
    g.add(lockLab);

    /* aura status */
    const aura = makeGlow(560, 0x6fa8ff, 0.20);
    g.add(aura);

    const hit = new THREE.Mesh(new THREE.SphereGeometry(185, 12, 10), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData.ship = true;
    g.add(hit);

    g.scale.setScalar(0.8);
    scene.add(g);
    shipObj = { g, torusTrim, hubWin, lockLab, aura, hit, antTip, blink: 0 };
  }

  /* =================== INPUT =================== */
  function bindInput(s) {
    const canvas = s.canvas;

    window.addEventListener('keydown', e => {
      if (!inputEnabled || !S || SceneMgr.active !== 'hub') return;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        keys[e.code] = true;
        if (flight.mode !== FLIGHT_AUTO) startManual();
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', e => { keys[e.code] = false; });

    /* Revisi 10: d-pad layar dihapus (elemennya sudah mati; navigasi utama
       adalah klik stasiun + tombol panah/WASD pada keyboard). */

    /* klik / hover raycast */
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let dragDist = 0;

    const pick = (ev) => {
      const r = canvas.getBoundingClientRect();
      ndc.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ndc, s.camera);
      const objs = [];
      for (const id of ['s1', 's2', 's3']) objs.push(gateObjs[id].hit);
      objs.push(shipObj.hit);
      const hits = ray.intersectObjects(objs, false);
      if (!hits.length) return null;
      const u = hits[0].object.userData;
      return u.stationId || 'ship';
    };

    canvas.addEventListener('pointerdown', e => {
      downPos = { x: e.clientX, y: e.clientY };
      downTime = performance.now();
      dragDist = 0;
    });
    canvas.addEventListener('pointermove', e => {
      if (downPos) dragDist = Math.max(dragDist, Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y));
      if (downPos || SceneMgr.active !== 'hub') return;
      const h = pick(e);
      hovered = h;
      canvas.style.cursor = h ? 'pointer' : 'grab';
    });
    canvas.addEventListener('pointerup', e => {
      if (!downPos) return;
      const quick = performance.now() - downTime < 500 && dragDist < 7;
      downPos = null;
      if (!quick || SceneMgr.active !== 'hub' || !inputEnabled) return;
      const h = pick(e);
      if (h === 'ship') {
        if (shipUnlocked) flyTo('ship');
        else if (cb.onShipLocked) cb.onShipLocked();
      } else if (h) {
        flyTo(h);
      }
    });
  }

  /* =================== PENERBANGAN =================== */
  function startManual() {
    flight.mode = FLIGHT_MANUAL;
  }

  function flyTo(targetId) {
    let dest;
    if (targetId === 'ship') {
      const dirS = new THREE.Vector3().subVectors(P0, SHIP_POS).normalize();
      dest = SHIP_POS.clone().add(dirS.multiplyScalar(225));
    }
    else {
      const gp = GATES[targetId].pos;
      const dir = new THREE.Vector3().subVectors(P0, gp).normalize();
      dest = gp.clone().add(dir.multiplyScalar(215)).setY(gp.y - 26);
    }
    flight.mode = FLIGHT_AUTO;
    flight.target = targetId;
    flight.t = 0;
    flight.dur = 2.6;
    flight.a.copy(astro.group.position);
    flight.b.copy(dest);
    flight.mid.copy(flight.a).lerp(flight.b, 0.5);
    flight.mid.y = Math.max(flight.a.y, flight.b.y) + 90;
    astro.setThrust(true);
    AudioSys.play('move');
  }

  function flyHome() {
    flight.mode = FLIGHT_AUTO;
    flight.target = 'home';
    flight.t = 0;
    flight.dur = 2.8;
    flight.a.copy(astro.group.position);
    flight.b.copy(P0);
    flight.mid.copy(flight.a).lerp(flight.b, 0.5);
    flight.mid.y = Math.max(flight.a.y, flight.b.y) + 80;
    astro.setThrust(true);
    AudioSys.play('move');
  }

  function stepAuto(dt) {
    flight.t += dt / flight.dur;
    const t = easeInOut(clamp01(flight.t));
    const k = 1 - t;
    const p = new THREE.Vector3(
      k * k * flight.a.x + 2 * k * t * flight.mid.x + t * t * flight.b.x,
      k * k * flight.a.y + 2 * k * t * flight.mid.y + t * t * flight.b.y,
      k * k * flight.a.z + 2 * k * t * flight.mid.z + t * t * flight.b.z
    );
    const prev = astro.group.position.clone();
    astro.group.position.copy(p);
    astro.lookAtDir(new THREE.Vector3().subVectors(p, prev), 0.22);

    /* efek zoom kamera: dekati tujuan */
    const ctl = S.controls;
    if (flight.target !== 'home' && ctl) {
      const want = ctl.dist * 0.988;
      ctl.dist = Math.max(ctl.minDist, want);
    }

    if (flight.t >= 1) {
      astro.group.position.copy(flight.b);
      astro.setThrust(false);
      astro.setWave();
      const tgt = flight.target;
      flight.mode = FLIGHT_NONE;
      flight.target = null;
      if (tgt === 'home') { /* tiba di titik default */ }
      else if (tgt === 'ship') { if (cb.onArriveShip) cb.onArriveShip(); }
      else if (cb.onArriveStation) cb.onArriveStation(tgt);
    }
  }

  function stepManual(dt) {
    /* arah relatif kamera (bidang XZ).
       Kamera berada di target + dist·(sinθ, cosθ, …) — artinya arah
       “ke depan layar” (menjauhi kamera) = (−sinθ, 0, −cosθ). */
    const ctl = S.controls;
    const fwd = new THREE.Vector3(
      -Math.sin(ctl.theta), 0, -Math.cos(ctl.theta)
    );
    const right = new THREE.Vector3(
      Math.cos(ctl.theta), 0, -Math.sin(ctl.theta)
    );
    const acc = new THREE.Vector3();

    if (keys.KeyW || keys.ArrowUp) acc.add(fwd);
    if (keys.KeyS || keys.ArrowDown) acc.sub(fwd);
    if (keys.KeyA || keys.ArrowLeft) acc.sub(right);
    if (keys.KeyD || keys.ArrowRight) acc.add(right);

    if (acc.lengthSq() > 0) {
      acc.normalize().multiplyScalar(720);
      vel.addScaledVector(acc, dt);
      astro.setThrust(true);
    } else {
      astro.setThrust(false);
      /* damping halus */
      vel.multiplyScalar(Math.exp(-dt * 3.4));
      if (vel.lengthSq() < 4) vel.set(0, 0, 0);
    }
    if (vel.length() > MAX_SPEED) vel.setLength(MAX_SPEED);
    if (vel.lengthSq() > 1) astro.lookAtDir(vel, 0.15);

    astro.group.position.addScaledVector(vel, dt);
    const p = astro.group.position;

    /* batasi area bermain */
    const R = Math.hypot(p.x, p.z);
    if (R > 1500) {
      p.multiplyScalar(1500 / R);
      vel.multiplyScalar(0.4);
    }
    p.y = THREE.MathUtils.clamp(p.y, 14, 240);

    /* auto-dock jika mendekati gerbang */
    for (const id of ['s1', 's2', 's3']) {
      if (astro.group.position.distanceTo(GATES[id].pos) < 205) {
        vel.set(0, 0, 0);
        flyTo(id);
        return;
      }
    }
    if (shipUnlocked && astro.group.position.distanceTo(SHIP_POS) < 280) {
      vel.set(0, 0, 0);
      flyTo('ship');
    }
  }

  /* ---------- Revisi 14 (Q8): hujan meteor ----------
     Setiap beberapa detik, 4-7 meteor melintas dari arah acak dengan
     ekor cahaya; meteor = kepala kecil + ekor silinder memudar. */
  function spawnMeteorShower() {
    const jumlah = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < jumlah; i++) {
      setTimeout(() => {
        if (!S || !meteors) return;
        const m = new THREE.Group();
        const kepala = new THREE.Mesh(
          new THREE.SphereGeometry(2.2, 8, 6),
          new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
        );
        m.add(kepala);
        const ekor = new THREE.Mesh(
          new THREE.CylinderGeometry(0.7, 3.4, 78, 8, 1, true),
          new THREE.MeshBasicMaterial({
            color: 0x9fd8ff, transparent: true, opacity: 0.55,
            blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
          })
        );
        ekor.position.y = 40;
        m.add(ekor);
        /* arah jatuh diagonal acak */
        const sisi = Math.random() < 0.5 ? -1 : 1;
        m.position.set(
          (Math.random() * 1600 + 600) * sisi,
          1300 + Math.random() * 600,
          -800 - Math.random() * 900
        );
        m.rotation.z = (0.5 + Math.random() * 0.3) * -sisi;
        m.userData.v = 620 + Math.random() * 420;   /* kecepatan jatuh */
        m.userData.life = 0;
        meteors.add(m);
      }, i * 260);
    }
  }

  /* =================== LOOP =================== */
  function tick(dt, now) {
    const t = now;

    /* Revisi 14 (Q8): efek latar angkasa */
    if (twinkleStars && twinkleStars.material) {
      twinkleStars.material.opacity = 0.55 + 0.4 * Math.abs(Math.sin(t * 1.7));
    }
    if (nebulae) nebulae.rotation.y = t * 0.004;
    if (satelit) {
      satelit.position.set(Math.cos(t * 0.05) * 720, 620, -Math.sin(t * 0.05) * 720);
      satelit.rotation.y = -t * 0.4;
    }
    if (meteors) {
      /* jadwal hujan berikutnya */
      if (t > meteorsNext) { spawnMeteorShower(); meteorsNext = t + 9 + Math.random() * 7; }
      /* gerakkan & hapus meteor */
      for (let i = meteors.children.length - 1; i >= 0; i--) {
        const m = meteors.children[i];
        m.position.y -= m.userData.v * dt;
        m.position.x += m.userData.v * dt * 0.45;
        m.userData.life += dt;
        const fade = Math.max(0, 1 - m.userData.life / 2.6);
        m.children.forEach(ch => { if (ch.material) ch.material.opacity = 0.55 * fade + 0.05; });
        if (m.userData.life > 2.6 || m.position.y < -900) {
          meteors.remove(m);
          m.children.forEach(ch => {
            if (ch.geometry) ch.geometry.dispose();
            if (ch.material) ch.material.dispose();
          });
        }
      }
    }

    if (astro) {
      if (flight.mode === FLIGHT_AUTO) stepAuto(dt);
      else if (flight.mode === FLIGHT_MANUAL) stepManual(dt);
      astro.update(dt, t);
    }

    /* kamera mengikuti astronot */
    if (astro && S.controls) {
      const want = astro.group.position.clone().add(new THREE.Vector3(0, 13, 0));
      S.controls.target.lerp(want, 0.10);
    }

    /* animasi gerbang */
    for (const id of ['s1', 's2', 's3']) {
      const o = gateObjs[id];
      o.t += dt;
      const done = o.g.userData.done;
      const puls = 0.5 + 0.5 * Math.sin(o.t * (done ? 2.2 : 3.6));
      o.statusRing.material.opacity = done ? 0.85 : 0.45 + puls * 0.5;
      o.cage.rotation.y += dt * 0.24;
      o.cage.rotation.x = Math.sin(o.t * 0.3) * 0.14;
      const h = o.holo.userData;
      if (h.spin) h.spin.rotation.y += dt * 0.8;
      if (h.orbit) {
        h.orbit.rotation.y += dt * 0.5;
        if (h.orbit.children[0]) h.orbit.children[0].rotation.y += dt * 0.8;
      }
      /* sorot saat hover */
      const hot = hovered === id;
      o.ring.scale.setScalar(hot ? 1.05 : 1);
      o.label.material.opacity = hot ? 1 : 0.92;
    }

    /* kapal induk */
    if (shipObj) {
      shipObj.blink += dt;
      shipObj.hubWin.material.emissive.setHex(shipUnlocked ? 0x39ff9e : 0x2a4d70);
      shipObj.aura.material.color.setHex(shipUnlocked ? 0x39ff9e : 0x6fa8ff);
      shipObj.aura.material.opacity = shipUnlocked ? 0.22 + 0.08 * Math.sin(shipObj.blink * 2) : 0.16;
      shipObj.lockLab.visible = !shipUnlocked;
      shipObj.torusTrim.material.color.setHex(shipUnlocked ? 0x39ff9e : 0x37e6ff);
      shipObj.antTip.material.color.setHex(Math.sin(shipObj.blink * 4) > 0 ? 0xff5a5a : 0x661111);
      shipObj.g.rotation.z += dt * 0.05;
    }

    /* cincin titik default berdenyut pelan */
    if (homeRing) {
      homeRing.rotation.y += dt * 0.4;
      const s = 1 + Math.sin(t * 1.6) * 0.03;
      homeRing.scale.set(s, s, s);
    }
  }

  /* =================== API =================== */
  function enter() {
    if (!S) init();
    SceneMgr.setActive('hub');
    if (S.controls) S.controls.flyTo({ dist: 420, theta: 0, phi: 1.47 });
  }
  function leave() {
    if (S) S.stop();
  }
  function setStationDone(id) {
    const o = gateObjs[id];
    if (!o) return;
    o.g.userData.done = true;
    o.badge.visible = true;
    o.statusRing.material.color.setHex(0x39ff9e);
    o.statusLab.visible = false;
  }
  function setShipUnlocked(v) { shipUnlocked = v; }
  function flyHomeIfNearShip() {
    if (astro && astro.group.position.distanceTo(SHIP_POS) < 340) flyHome();
  }
  function pauseInput(v) { inputEnabled = !v; }
  function atHome() {
    return astro && astro.group.position.distanceTo(P0) < 90;
  }
  function focusHome() {
    /* dipakai saat kembali: pastikan kamera ok */
    if (S && S.controls) S.controls.flyTo({ dist: 420, theta: 0, phi: 1.47 });
  }

  return { init, enter, leave, flyTo, flyHome, setStationDone, setShipUnlocked, flyHomeIfNearShip, pauseInput, atHome, focusHome, cb, GATES };
})();
