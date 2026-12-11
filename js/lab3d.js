/* ============================================================
   OTABUMI 3D — MISI ASTRONOT JAGAT RAYA — lab3d.js
   Utilitas 3D bersama: manajer scene, kontrol orbit lengkap
   (DRAG-ROTATE 360°, PAN klik-kanan/2-jari/Shift, ZOOM roda/
   cubit/tombol — semua dengan damping halus), tekstur planet
   tersemat, bintang, label sprite, dan helper lat/lon.
   ============================================================ */
'use strict';

/* ---------------- Revisi 21: skala panggung fix ----------------
   Seluruh UI berada dalam panggung 1280×720 yang diskalakan seragam
   (app.js fitStage). Fungsi ini mengembalikan skala tersebut sehingga
   resolusi render tetap tajam dan gerakan kamera terasa sama di semua
   perangkat. */
function uiScale() {
  try { return (typeof App !== 'undefined' && App.stageScale) ? App.stageScale : 1; }
  catch (e) { return 1; }
}

/* ================== Revisi 28: DETEKSI WEBGL + MODE 2D ==================
   Pada sebagian perangkat/peramban (akselerasi grafis dimatikan, driver
   diblokir, atau kuota konteks WebGL habis), pembuatan THREE.WebGLRenderer
   GAGAL dan mencetak "THREE.WebGLRenderer: Error creating WebGL context"
   di konsol — lalu sebagian fitur mati total. Kini dukungan WebGL diperiksa
   LEBIH DAHULU sebelum renderer dibuat:
   - DIDUKUNG   : seluruh scene 3D dibangun persis seperti biasa (nol
                  perubahan tampilan maupun alur).
   - TIDAK      : renderer WebGL TIDAK pernah dibuat (tidak ada error konsol
                  sama sekali); scene tetap dibangun dengan renderer stub
                  sehingga seluruh logika permainan tetap jalan, kanvas
                  digambar latar bintang 2D (canvas 2D selalu tersedia),
                  dan app.js menampilkan tombol navigasi pengganti gerbang
                  3D (lihat ensure2DNav). Panel misi, kegiatan, soal,
                  jurnal, dan narasi berbasis HTML — semuanya tetap normal.
   Tips uji: tambahkan ?mode2d pada alamat URL untuk mencoba Mode 2D. */
let _webglOK = null;
function webglOK() {
  if (_webglOK !== null) return _webglOK;
  try {
    if (/[?&]mode2d\b/.test(location.search || '')) { _webglOK = false; return false; }
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
    _webglOK = !!(window.WebGLRenderingContext && gl);
    if (gl) { const ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); }
  } catch (e) { _webglOK = false; }
  return _webglOK;
}

/* Latar bintang 2D untuk semua kanvas saat Mode 2D aktif. */
const Lab2D = (() => {
  let notified = false;
  function paint(cv) {
    try {
      if (!cv) return;
      const w = Math.max(2, cv.width || cv.clientWidth || 300);
      const h = Math.max(2, cv.height || cv.clientHeight || 150);
      const g = cv.getContext('2d');
      if (!g) return;
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0a1431');
      bg.addColorStop(0.55, '#070d22');
      bg.addColorStop(1, '#04070f');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      /* selubung nebula lembut */
      const neb = (x, y, r, col) => {
        const rg = g.createRadialGradient(x, y, r * 0.05, x, y, r);
        rg.addColorStop(0, col + '26');
        rg.addColorStop(0.45, col + '14');
        rg.addColorStop(1, col + '00');
        g.fillStyle = rg;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      };
      const mn = Math.min(w, h);
      neb(w * 0.78, h * 0.22, mn * 0.75, '#7f6bff');
      neb(w * 0.18, h * 0.85, mn * 0.65, '#4fd7ff');
      neb(w * 0.85, h * 0.80, mn * 0.50, '#ff9ecf');
      /* bintang deterministik (tampilan sama setiap perangkat) */
      let seed = 20241211;
      const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      const N = Math.max(60, Math.round((w * h) / 4200));
      for (let i = 0; i < N; i++) {
        const x = rnd() * w, y = rnd() * h;
        const r = rnd() < 0.10 ? 1.4 + rnd() * 1.3 : 0.4 + rnd() * 0.9;
        const p = rnd();
        g.globalAlpha = 0.30 + rnd() * 0.62;
        g.fillStyle = p < 0.16 ? '#ffd76a' : (p < 0.34 ? '#aef3ff' : '#eaf3ff');
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
    } catch (e) { /* aman */ }
  }
  function notify() {
    if (notified) return;
    notified = true;
    try {
      console.info('[OTABUMI 3D] WebGL tidak tersedia pada perangkat/peramban ini — Mode 2D aktif. Seluruh fitur permainan tetap dapat digunakan.');
    } catch (e) { /* aman */ }
  }
  return { paint, notify, active: () => !webglOK() };
})();

/* Renderer stub — menggantikan THREE.WebGLRenderer saat Mode 2D aktif.
   Menyediakan seluruh method yang dipakai aplikasi (lihat SceneMgr &
   jendela teleskop Stasiun 3) sehingga tidak ada yang melempar error. */
function makeStubRenderer(canvas) {
  const stub = {
    domElement: canvas, _dpr: 1,
    setPixelRatio(v) { stub._dpr = v || 1; },
    setClearColor() {},
    setSize(w, h) {
      try {
        canvas.width = Math.max(2, Math.round(w * stub._dpr));
        canvas.height = Math.max(2, Math.round(h * stub._dpr));
      } catch (e) { /* aman */ }
      Lab2D.paint(canvas);
    },
    render() {}, clear() {},
    setScissorTest() {}, setScissor() {}, setViewport() {},
    dispose() {}
  };
  return stub;
}

/* ---------------- Manajer scene ---------------- */
const SceneMgr = (() => {
  const scenes = {};      /* id -> objek scene */
  let activeId = null;

  function ensure(id) {
    if (scenes[id]) return scenes[id];
    const canvas = document.getElementById(id + 'Canvas');
    if (!canvas || !window.THREE) return null;
    /* Revisi 28: periksa dukungan WebGL SEBELUM membuat renderer — bila
       tidak tersedia, gunakan renderer stub + latar bintang 2D agar
       aplikasi tetap berjalan tanpa error konsol. */
    let renderer;
    if (webglOK()) {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } else {
      renderer = makeStubRenderer(canvas);
      Lab2D.notify();
    }
    renderer.setPixelRatio(1);
    renderer.setClearColor(0x000000, 0);
    const s = build(id, canvas, renderer);
    scenes[id] = s;
    resizeOne(id);
    return s;
  }

  function build(id, canvas, renderer) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 6000);
    const s = {
      id, canvas, renderer, scene, camera,
      controls: null, tick: null, afterRender: null,
      raf: null, last: 0, running: false, built: false
    };
    s.start = () => {
      if (s.running) return;
      s.running = true; s.last = performance.now();
      const loop = (now) => {
        if (!s.running) return;
        const dt = Math.min(0.06, (now - s.last) / 1000);
        s.last = now;
        if (s.tick) s.tick(dt, now / 1000);
        if (s.controls) s.controls.update();
        renderer.render(scene, camera);
        if (s.afterRender) s.afterRender(dt);
        s.raf = requestAnimationFrame(loop);
      };
      s.raf = requestAnimationFrame(loop);
    };
    s.stop = () => {
      s.running = false;
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = null;
    };
    return s;
  }

  function resizeOne(id) {
    const s = scenes[id];
    if (!s) return;
    const hold = s.canvas.parentElement;
    if (!hold) return;
    const w = Math.max(2, hold.clientWidth), h = Math.max(2, hold.clientHeight);
    /* Revisi 21: panggung fix — piksel perangkat = piksel panggung × skala.
       Kalikan pixelRatio dengan skala panggung agar render tetap tajam
       saat panggung diperbesar di PC dan tidak boros saat diperkecil di HP. */
    const dpr = Math.min(3, (window.devicePixelRatio || 1) * Math.max(0.5, uiScale()));
    s.renderer.setPixelRatio(dpr);
    s.renderer.setSize(w, h, false);
    s.camera.aspect = w / h;
    s.camera.updateProjectionMatrix();
  }

  function onResize() {
    for (const id in scenes) resizeOne(id);
  }

  function setActive(id) {
    if (activeId === id) return;
    for (const sid in scenes) {
      if (sid !== id) scenes[sid].stop();
    }
    activeId = id;
    const s = ensure(id);
    if (s) { resizeOne(id); if (!s.running) s.start(); }
    return s;
  }

  /* Halaman mendaftarkan pembangun scene-nya saat pertama masuk. */
  function mount(id, makeFn) {
    const s = ensure(id);
    if (s && !s.built && makeFn) {
      makeFn(s);
      s.built = true;
      resizeOne(id);
    }
    return s;
  }

  return { setActive, mount, onResize, resizeOne, get active() { return activeId; }, scenes };
})();

/* ---------------- Kontrol orbit LENGKAP ----------------
   - DRAG kiri / 1 jari        : putar sudut pandang 360°
   - PAN: drag kanan / Shift+drag / geser 2 jari bersama : menggeser titik pandang
   - ZOOM: roda / cubit 2 jari / tombol + −
   - damping halus di semua sumbu, flyTo sinematik.       */
class OrbitCam {
  constructor(camera, canvas, opts = {}) {
    this.cam = camera;
    this.canvas = canvas;
    this.target = opts.target ? opts.target.clone() : new THREE.Vector3(0, 0, 0);
    this.theta = opts.theta != null ? opts.theta : Math.PI / 5;   /* azimuth */
    this.phi = opts.phi != null ? opts.phi : 1.05;                /* polar */
    this.dist = opts.dist || 300;
    this.minDist = opts.minDist || 40;
    this.maxDist = opts.maxDist || 1600;
    this.minPhi = opts.minPhi != null ? opts.minPhi : 0.10;
    this.maxPhi = opts.maxPhi != null ? opts.maxPhi : Math.PI - 0.10;
    this.rotSpeed = opts.rotSpeed != null ? opts.rotSpeed : 0.0052;
    this.zoomStep = opts.zoomStep != null ? opts.zoomStep : 0.0016;
    this.panSpeed = opts.panSpeed != null ? opts.panSpeed : 1.15;  /* pengali pan */
    this.panEnabled = opts.panEnabled !== false;
    this.enabled = true;
    this.autoRotate = 0;          /* radian per detik */

    /* nilai halus (damping) */
    this._cth = this.theta; this._cph = this.phi; this._cd = this.dist;
    this._ctx = this.target.x; this._cty = this.target.y; this._ctz = this.target.z;

    this._ptrs = new Map();
    this._pinch = null;
    this._panMid = null;         /* titik tengah 2 jari (untuk pan sentuh) */
    this._mode = null;           /* 'rotate' | 'pan' */

    canvas.addEventListener('pointerdown', e => this._down(e));
    canvas.addEventListener('pointermove', e => this._move(e));
    canvas.addEventListener('pointerup', e => this._up(e));
    canvas.addEventListener('pointercancel', e => this._up(e));
    canvas.addEventListener('pointerleave', e => this._up(e));
    canvas.addEventListener('wheel', e => this._wheel(e), { passive: false });
    canvas.addEventListener('contextmenu', e => e.preventDefault()); /* drag kanan utk PAN */
    canvas.addEventListener('dblclick', e => this._dbl(e));
    canvas.style.touchAction = 'none';
  }

  _panWanted(e) {
    return this.panEnabled && (e.button === 2 || e.buttons === 2 || e.shiftKey);
  }

  _down(e) {
    if (!this.enabled) return;
    this._ptrs.set(e.pointerId, {
      x: e.clientX, y: e.clientY,
      pan: this._panWanted(e),
      n: 0
    });
    if (this._ptrs.size === 2) {
      const pts = [...this._ptrs.values()];
      this._pinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      this._panMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    }
    this.canvas.setPointerCapture && this.canvas.setPointerCapture(e.pointerId);
  }

  _move(e) {
    if (!this.enabled || !this._ptrs.has(e.pointerId)) return;
    const p = this._ptrs.get(e.pointerId);
    /* Revisi 21: bagi delta pointer dengan skala panggung agar kecepatan
       putar/pan/cubit terasa SAMA seperti di laptop pada semua perangkat. */
    const sc = uiScale() || 1;
    const dx = (e.clientX - p.x) / sc, dy = (e.clientY - p.y) / sc;
    p.x = e.clientX; p.y = e.clientY;

    if (this._ptrs.size === 1) {
      if (p.pan) this._pan(dx, dy);
      else {
        this.theta -= dx * this.rotSpeed;
        this.phi = Math.max(this.minPhi, Math.min(this.maxPhi, this.phi - dy * this.rotSpeed));
      }
    } else if (this._ptrs.size === 2) {
      /* dua jari: cubit = zoom, geser bersama = PAN */
      const pts = [...this._ptrs.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) / sc;
      if (this._pinch != null && d > 0) {
        const f = 1 + (this._pinch - d) * this.zoomStep * 1.6;
        this.dist = Math.max(this.minDist, Math.min(this.maxDist, this.dist * f));
      }
      this._pinch = d;
      if (this.panEnabled && this._panMid) {
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        this._pan((mid.x - this._panMid.x) / sc, (mid.y - this._panMid.y) / sc);
        this._panMid = mid;
      }
    }
  }

  _up(e) {
    this._ptrs.delete(e.pointerId);
    if (this._ptrs.size < 2) { this._pinch = null; this._panMid = null; }
  }

  _wheel(e) {
    if (!this.enabled) return;
    e.preventDefault();
    const f = 1 + (e.deltaY > 0 ? 1 : -1) * 0.11;
    this.dist = Math.max(this.minDist, Math.min(this.maxDist, this.dist * f));
  }

  /* PAN: geser target sejajar bidang layar (kanan/kiri + atas/bawah) */
  _pan(dx, dy) {
    const k = this.dist * 0.0016 * this.panSpeed;
    /* basis vektor layar pada koordinat bola kamera */
    const sp = Math.sin(this.phi), cp = Math.cos(this.phi);
    /* vektor "kanan layar" di bidang XZ relatif theta */
    const rightX = Math.cos(this.theta), rightZ = -Math.sin(this.theta);
    let mx = -dx * k * rightX;
    let mz = -dx * k * rightZ;
    /* batasi pan vertikal: geser sepanjang sumbu-Y dunia sederhana */
    let my = dy * k * (cp >= 0 ? 1 : -1);
    this.target.x += mx;
    this.target.z += mz;
    this.target.y += my;
  }

  /* klik ganda: kembalikan fokus ke target utama (jika terkunci) */
  _dbl(e) {
    if (!this.enabled) return;
    if (this.onDblFocus) this.onDblFocus(e);
  }

  /* Tombol zoom + / − (ramah papan interaktif) */
  zoomIn()  { this.dist = Math.max(this.minDist, this.dist * 0.82); }
  zoomOut() { this.dist = Math.min(this.maxDist, this.dist * 1.22); }

  update() {
    const k = 0.12;
    this._cth += (this.theta - this._cth) * k;
    this._cph += (this.phi - this._cph) * k;
    this._cd += (this.dist - this._cd) * k;
    this._ctx += (this.target.x - this._ctx) * k;
    this._cty += (this.target.y - this._cty) * k;
    this._ctz += (this.target.z - this._ctz) * k;
    if (this.autoRotate && this._ptrs.size === 0) {
      this.theta += this.autoRotate * 0.016;
      this._cth = this.theta;
    }
    const sp = Math.sin(this._cph), cp = Math.cos(this._cph);
    this.cam.position.set(
      this._ctx + this._cd * sp * Math.sin(this._cth),
      this._cty + this._cd * cp,
      this._ctz + this._cd * sp * Math.cos(this._cth)
    );
    this.cam.lookAt(this._ctx, this._cty, this._ctz);
  }
  flyTo(opts) {
    if (opts.dist != null) this.dist = Math.max(this.minDist, Math.min(this.maxDist, opts.dist));
    if (opts.theta != null) this.theta = opts.theta;
    if (opts.phi != null) this.phi = Math.max(this.minPhi, Math.min(this.maxPhi, opts.phi));
    if (opts.target) this.target.copy(opts.target);
  }
  get pos() { return this.cam.position; }
}

/* ---------------- Tekstur planet ---------------- */
const TEX = {};
/* Revisi 12 — strategi pemuatan tekstur:
   1) MUAT DARI FILE assets/img/textures/*.png terlebih dahulu (ringan).
   2) Bila berkas gagal dimuat (dibuka via file:// — diblokir kebijakan
      CORS; atau ekstraksi ZIP tidak lengkap), PERBAIKI tekstur yang sama
      di tempat dengan data URI base64 dari texture_data.js.
      (Revisi 10 punya dua cacat: fallback dimuat ke objek tekstur baru
      yang lalu dibuang, dan panggilan loadTex berikutnya menerima cache
      gagal tanpa callback — bola jadi polos permanen.)
   3) Bila texture_data.js belum termuat saat kegagalan terjadi,
      permintaan dicatat PENDING dan otomatis diulang begitu skripnya
      tersedia (hook di ujung texture_data.js). */

/* antrean callback per tekstur — dipanggil saat tekstur benar-benar siap */
function texFlush(t) {
  const cbs = t.__cbs || [];
  t.__cbs = [];
  cbs.forEach(fn => { try { fn(t); } catch (e) { /* abaikan */ } });
}
function texRegister(t, cb) {
  if (!cb) return;
  if (t.image && t.image.width) { cb(t); return; }
  (t.__cbs = t.__cbs || []).push(cb);
}

/* perbaiki tekstur gagal dgn data URI tersemat (menimpa image di tempat) */
function texRepairFromData(name) {
  const t = TEX[name];
  if (!t) return false;
  if (t.image && t.image.width) return true; /* sudah baik */
  const src = (typeof TEX_DATA !== 'undefined' && TEX_DATA[name]) ? TEX_DATA[name] : null;
  if (!src) return false;
  new THREE.TextureLoader().load(src, ok => {
    if (t.image && t.image.width) return; /* sudah diperbaiki */
    t.image = ok.image;
    t.needsUpdate = true;
    t.anisotropy = 4;
    texFlush(t);
  }, undefined, () => { /* biarkan polos */ });
  return true;
}

const TEX_PENDING = [];
function texRetryPending() {
  if (!TEX_PENDING.length) return;
  const list = TEX_PENDING.splice(0, TEX_PENDING.length);
  list.forEach(name => { if (!texRepairFromData(name)) TEX_PENDING.push(name); });
}
function texLoadFallbackScript() {
  /* muat texture_data.js SEKARANG bila belum ada (sekali saja) */
  if (texLoadFallbackScript.done) return;
  texLoadFallbackScript.done = true;
  if (typeof TEX_DATA !== 'undefined') { texRetryPending(); return; }
  if (!document.querySelector('script[data-texture-fallback]')) {
    const s = document.createElement('script');
    s.src = 'js/texture_data.js';
    s.setAttribute('data-texture-fallback', '1');
    document.body.appendChild(s);
  }
}
function loadTex(name, cb) {
  let t = TEX[name];
  if (t) { texRegister(t, cb); return t; }
  t = new THREE.TextureLoader().load('assets/img/textures/' + name, () => {
    t.anisotropy = 4;
    texFlush(t);
  }, undefined, () => {
    /* gagal memuat berkas -> perbaiki dari data URI; bila data URI
       belum tersedia, catat pending & muat skrip fallbacknya segera */
    t.image = null;
    if (!texRepairFromData(name)) {
      TEX_PENDING.push(name);
      texLoadFallbackScript();
    }
  });
  TEX[name] = t;
  texRegister(t, cb);
  return t;
}

/* Pasang tekstur dengan aman: mulai dari warna cadangan; begitu tekstur
   termuat, peta dipasang dan warna menjadi putih (tekstur tampak asli). */
function applyTexSafe(mat, name, fallbackHex) {
  mat.color = new THREE.Color(fallbackHex);
  /* Revisi 12: `t` harus dideklarasikan sebelum callback dibuat —
     loadTex kini dapat memanggil callback secara SINKRON saat tekstur
     sudah siap, dan closure `const t = loadTex(...)` lama melempar
     "Cannot access before initialization" (TDZ) yang tertelan try,
     sehingga peta tak pernah terpasang (bola polos). */
  let t;
  const pasang = () => {
    if (!t || !t.image || !t.image.width) return;
    mat.map = t;
    mat.color.setHex(0xffffff);
    mat.needsUpdate = true;
  };
  try {
    t = loadTex(name, pasang);
    pasang();
  } catch (e) { /* tetap warna cadangan */ }
  return mat;
}

function makeEarth(radius, opts = {}) {
  const mat = new THREE.MeshPhongMaterial({ shininess: 6, specular: new THREE.Color(0x1a3a5f) });
  /* Revisi 27: opts.negara memakai peta negara (earth_negara.png) — bola bumi
     Stasiun Revolusi dengan wilayah Indonesia/Jepang/Australia terwarnai. */
  const tex = opts.negara ? 'earth_negara.png' : (opts.zones ? 'earth_zones.png' : 'earth_day.png');
  applyTexSafe(mat, tex, 0x2f7fd0);
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), mat);
}

function makeMoon(radius) {
  const mat = new THREE.MeshPhongMaterial({ shininess: 2 });
  applyTexSafe(mat, 'moon.png', 0xc9d2e0);
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), mat);
}

function makeSun(radius) {
  const mat = new THREE.MeshBasicMaterial();
  applyTexSafe(mat, 'sun.png', 0xffd53e);
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), mat);
}

function makeGlow(scale, color = 0xffd27a, opacity = 0.9) {
  const tex = loadTex('glow.png');
  const mat = new THREE.SpriteMaterial({
    map: tex, color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(scale, scale, 1);
  return sp;
}

/* ---------------- Bintang latar ---------------- */
/* Tekstur bintang dibuat runtime (titik putih gradien) — tekstur
   star.png bawaan referensi berwarna hitam sehingga tak terlihat. */
function makeStarTex() {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 64;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.62, 'rgba(200,228,255,0.38)');
  g.addColorStop(1, 'rgba(170,210,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  t.minFilter = THREE.LinearFilter;
  return t;
}

function addStars(scene, count = 900, spread = 2600, color = 0xeaf6ff, size = 13) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const v = new THREE.Vector3().setFromSphericalCoords(
      spread * (0.55 + Math.random() * 0.45),
      Math.acos(2 * Math.random() - 1),
      Math.random() * Math.PI * 2
    );
    pts.push(v.x, v.y, v.z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.PointsMaterial({
    map: makeStarTex(), color, size,
    transparent: true, opacity: .85, sizeAttenuation: true,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);
  return points;
}

/* ---------------- Label sprite ---------------- */
/* screenH: jika diisi -> label berukuran tetap di layar (pecahan tinggi
   kanvas) sehingga terbaca pada jarak pengamatan apa pun. */
function makeLabel(text, opts = {}) {
  const fs = opts.fontSize || 42;
  const pad = 18;
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('2d');
  ctx.font = `700 ${fs}px Rajdhani, sans-serif`;
  const w = Math.ceil(ctx.measureText(text).width) + pad * 2;
  const h = fs + pad * 1.4;
  cv.width = w; cv.height = h;
  const c2 = cv.getContext('2d');
  c2.font = `700 ${fs}px Rajdhani, sans-serif`;
  c2.textAlign = 'center'; c2.textBaseline = 'middle';
  if (opts.bg !== false) {
    c2.fillStyle = opts.bg || 'rgba(6,16,34,0.78)';
    c2.beginPath();
    const r = 10;
    c2.roundRect ? c2.roundRect(1, 1, w - 2, h - 2, r) : c2.rect(1, 1, w - 2, h - 2);
    c2.fill();
    c2.strokeStyle = opts.border || 'rgba(0,220,255,0.55)';
    c2.lineWidth = 2.5;
    c2.stroke();
  }
  c2.fillStyle = opts.color || '#dff4ff';
  c2.fillText(text, w / 2, h / 2 + 2);
  const tex = new THREE.CanvasTexture(cv);
  tex.minFilter = THREE.LinearFilter;
  const screenH = opts.screenH;
  const mat = new THREE.SpriteMaterial({
    map: tex, transparent: true, depthWrite: false,
    sizeAttenuation: screenH == null
  });
  const sp = new THREE.Sprite(mat);
  if (screenH != null) {
    const sy = screenH / 1.15;
    sp.scale.set(sy * (w / h), sy, 1);
  } else {
    const scale = opts.scale || 0.55;
    sp.scale.set(w * scale / 40, h * scale / 40, 1);
  }
  return sp;
}

/* ---------------- Garis / kurva ---------------- */
function makeOrbitLine(points, color = 0x37e6ff, opacity = 0.5, dashed = true) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  let mat;
  if (dashed) {
    mat = new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 14, gapSize: 9 });
  } else {
    mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  }
  const line = new THREE.Line(geo, mat);
  if (dashed) line.computeLineDistances();
  return line;
}

function ellipsePoints(a, b, cx, cz, n = 128) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n * Math.PI * 2;
    pts.push(new THREE.Vector3(cx + a * Math.cos(t), 0, cz + b * Math.sin(t)));
  }
  return pts;
}

/* ---------------- Lat/lon -> posisi 3D ---------------- */
function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * Math.PI / 180;
  const theta = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

/* ---------------- Pin kota ---------------- */
function makePin(color = 0x37e6ff) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(4.6, 14, 10),
    new THREE.MeshBasicMaterial({ color })
  );
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: loadTex('glow.png'), color, transparent: true, opacity: .85,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  halo.scale.set(26, 26, 1);
  g.add(core); g.add(halo);
  return g;
}

/* Cahaya standar laboratorium */
function labLights(scene, opts = {}) {
  const amb = new THREE.AmbientLight(0x3a5f8f, opts.ambient != null ? opts.ambient : 1.05);
  scene.add(amb);
  const sun = new THREE.DirectionalLight(0xfff2d8, opts.sun != null ? opts.sun : 1.25);
  sun.position.set(opts.sx || 1000, opts.sy || 120, opts.sz || 160);
  scene.add(sun);
  return { amb, sun };
}

/* ---------------- Easing ---------------- */
const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const clamp01 = t => Math.max(0, Math.min(1, t));
