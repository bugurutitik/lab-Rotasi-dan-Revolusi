/* ============================================================
   OTABUMI 3D — app.js
   Titik masuk aplikasi: layar muat (dengan pertanyaan pemantik),
   modal TUJUAN PEMBELAJARAN saat MULAI MISI diklik, mesin keadaan
   (hub ↔ stasiun ↔ kapal induk), alur penyelidikan langsung
   (Kartu Misi → Daftar Penyelidikan: eksperimen dulu, lalu soal),
   selebrasi misi + auto-fly kembali ke titik default, HUD, tombol
   suara/zoom, toast, dan panduan singkat.
   ============================================================ */
'use strict';

const App = (() => {

  const STN = {
    s1: { mod: () => Stasiun1, panel: 'panel_s1', ikon: 'rotate' },
    s2: { mod: () => Stasiun2, panel: 'panel_s2', ikon: 'orbit' },
    s3: { mod: () => Stasiun3, panel: 'panel_s3', ikon: 'moon' }
  };

  /* Tujuan pembelajaran (tampil saat MULAI MISI diklik) */
  const TUJUAN = 'Peserta didik dapat menganalisis dan menjelaskan hubungan rotasi dan revolusi di sistem tata surya dengan peristiwa kehidupan sehari-hari di Bumi.';

  let curStn = null;          /* stasiun yang sedang dibuka */
  let mode = 'boot';          /* boot | hub | station */
  let victoryT = null;

  /* =================== Revisi 21: PANGGUNG FIX 1280×720 ("fit stage") ===================
     Konsep dari aplikasi referensi "Laboratorium Maya IPAS": seluruh antarmuka
     dirancang tetap pada panggung 1280×720 lalu diskalakan seragam agar PAS di
     HP, tablet, PC, dan laptop — ukuran teks menyesuaikan perangkat tanpa
     bertumpuk. Skala terakhir disimpan agar modul 3D (lab3d, bootscene, dan
     hitungan teleskop) dapat mengonversi piksel layar <-> piksel panggung. */
  const STAGE_W = 1280, STAGE_H = 720;
  let stageScale = 1;
  function fitStage() {
    const st = document.getElementById('stage');
    if (!st) return;
    const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stageScale = s;
    st.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
    if (typeof SceneMgr !== 'undefined') SceneMgr.onResize();
  }

  /* =================== UTIL UI =================== */
  function toast(msg, type = '') {
    const wrap = document.getElementById('toastWrap');
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    const ikon = { ok: 'check', bad: 'warn', warn: 'warn', info: 'info' }[type] || 'info';
    t.innerHTML = iconSVG(ikon, 18) + '<span>' + msg + '</span>';
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 340); }, 3400);
  }

  function confirmBox(title, text, onYes, onNo) {
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal small">
        <h3>${title}</h3>
        <p class="confirm-p">${text}</p>
        <div class="modal-actions">
          <button class="btn ghost" id="cfNo">Kembali ke Misi</button>
          <button class="btn danger" id="cfYes">${iconSVG('reset', 17)}<span>Ya, Lanjutkan</span></button>
        </div>
      </div>`;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    root.querySelector('#cfNo').addEventListener('click', () => { Panels.closeModal(); });
    root.querySelector('#cfYes').addEventListener('click', () => { AudioSys.play('click'); Panels.closeModal(); onYes(); });
    if (onNo) root.querySelector('#cfNo').addEventListener('click', onNo, { once: true });
  }

  /* =================== TUJUAN PEMBELAJARAN =================== */
  /* Tampil tepat setelah tombol MULAI MISI diklik. */
  function showTujuan() {
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal misi-modal">
        <div class="misi-tag green">${iconSVG('target', 18)} TUJUAN PEMBELAJARAN</div>
        <h3>Misi Astronot Jagat Raya</h3>
        <p class="misi-sub">Setelah menyelesaikan seluruh misi ini, kamu diharapkan mampu:</p>
        <div class="tujuan-box">${iconSVG('bulb', 20)}<span><b>${TUJUAN}</b></span></div>
        <p class="misi-sub">Temukan jawaban pertanyaan pemantik tadi lewat eksperimen di 3 stasiun:</p>
        <div class="tujuan-st">
          <span>${iconSVG('rotate', 17)} Stasiun 1 — Rotasi Bumi</span>
          <span>${iconSVG('orbit', 17)} Stasiun 2 — Revolusi Bumi</span>
          <span>${iconSVG('moon', 17)} Stasiun 3 — Gerakan Bulan</span>
        </div>
        <div class="modal-actions">
          <button class="btn primary" id="tujuanOk">${iconSVG('rocket', 18)}<span>Terbang ke Ruang Angkasa!</span></button>
        </div>
      </div>`;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    root.querySelector('#tujuanOk').addEventListener('click', () => {
      AudioSys.play('sweep');
      Panels.closeModal();
      /* Revisi 28: pilihan "Lanjutkan Misi Sebelumnya?" kini tampil
         SETELAH tujuan pembelajaran (bagi pemain lama yang punya progres
         tersimpan); pemain baru langsung melanjutkan ke ruang angkasa
         seperti biasa (narasi p10_hub). */
      if (hasSavedProgress()) { showResume(); Narasi.play('p02_resume'); }
      else { Narasi.play('p10_hub'); runTutorial(); }
    });
  }

  function runTutorial() {
    let coached = false;
    try { coached = localStorage.getItem('misa_coach') === '1'; } catch (e) { /* aman */ }
    if (coached) return;
    try { localStorage.setItem('misa_coach', '1'); } catch (e) { /* aman */ }
    setTimeout(() => toast('Geser kanvas (drag kiri) untuk memutar sudut pandang 360°, drag kanan/2 jari untuk PAN, scroll/cubit untuk zoom.', 'info'), 800);
    setTimeout(() => toast('Klik stasiun yang ingin kamu kunjungi. Astronot akan berpindah otomatis!', 'info'), 5200);
    setTimeout(() => toast('Selesaikan DAFTAR PENYELIDIKAN di 3 stasiun — lakukan eksperimennya untuk membuka soalnya!', 'info'), 9600);
  }

  /* =================== SIKLUS STASIUN =================== */
  function arriveStation(id) {
    const M = STN[id].mod().META;
    Journal.visited(id);
    AudioSys.play('notify');

    /* --- Kartu tujuan stasiun: ditampilkan setiap kali stasiun dipilih --- */
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal misi-modal">
        <div class="misi-tag">${iconSVG('target', 18)} PETA MISI STASIUN</div>
        <h3>${M.nama}</h3>
        <p class="misi-sub">${M.kubah}</p>
        <div class="misi-cerita"><b>Di stasiun ini kamu akan bereksperimen untuk mengetahui:</b><ol class="station-mission-list">${(M.misi || []).map(x => `<li>${x.charAt(0).toUpperCase() + x.slice(1)}</li>`).join('')}</ol></div>
        <div class="modal-actions">
          <button class="btn ghost" id="misiBack">${iconSVG('back', 17)}<span>Nanti saja</span></button>
          <button class="btn primary" id="misiNext">${iconSVG('rocket', 18)}<span>Mulai Eksperimen!</span></button>
        </div>
      </div>`;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');

    root.querySelector('#misiBack').addEventListener('click', () => {
      Narasi.stop();   /* Revisi 20: narasi berhenti saat pindah halaman */
      Panels.closeModal();
      Hub.flyHome();
    });
    root.querySelector('#misiNext').addEventListener('click', () => {
      AudioSys.play('click');
      Panels.closeModal();
      openStation(id);
    });
    /* Revisi 19: narasi popup peta misi stasiun */
    Narasi.play('s' + id[1] + '_stasiun');
  }

  function openStation(id) {
    curStn = id;
    mode = 'station';
    document.body.classList.add('in-station');
    Hub.leave();
    Hub.pauseInput(true);

    const M = STN[id].mod().META;
    document.getElementById('stnView').classList.add('open');

    /* judul stasiun tampil di HUD, di samping logo OTABUMI 3D */
    document.getElementById('hudStnIc').innerHTML = iconSVG(STN[id].ikon, 20);
    document.getElementById('hudStnT').textContent = M.nama;
    document.getElementById('hudStnS').textContent = M.kubah;

    /* tampilkan panel & kanvas milik stasiun ini saja */
    for (const sid of ['s1', 's2', 's3']) {
      document.getElementById('panel_' + sid).classList.toggle('on', sid === id);
      document.getElementById(sid + 'Canvas').classList.toggle('on', sid === id);
    }
    document.getElementById('stnView').classList.toggle('stn-s3', id === 's3');
    document.getElementById('stnView').classList.toggle('stn-s1', id === 's1');
    document.getElementById('stnView').classList.toggle('stn-s2', id === 's2');

    const prog = Store.getProgress();
    STN[id].mod().enter();

    if (prog[id].done && prog[id].inv && Array.isArray(prog[id].inv.ans) && prog[id].inv.ans.length === 3 && prog[id].inv.ans.every(Boolean)) {
      setTimeout(() => toast('Ketiga misi di stasiun ini telah diselesaikan. Kamu boleh mengulang eksperimen atau melanjutkan ke stasiun lain.', 'ok'), 600);
    }
  }

  function exitStation(force) {
    if (!curStn) return;
    const id = curStn;
    const prog = Store.getProgress();

    const doExit = () => {
      Narasi.stop();   /* Revisi 19: hentikan narasi saat keluar stasiun */
      STN[id].mod().leave();
      document.getElementById('stnView').classList.remove('open');
      document.body.classList.remove('in-station');
      document.getElementById('victory').classList.remove('show');
      clearTimeout(victoryT);
      curStn = null;
      mode = 'hub';
      Hub.enter();
      Hub.pauseInput(false);
      Hub.flyHome();
      /* Revisi 24: setelah STASIUN SELESAI dan kembali ke halaman angkasa,
         narasi mengajak memilih stasiun lain (p11_hub_done). Bila SEMUA
         stasiun telah tuntas, narasi mengarahkan ke Kapal Induk Refleksi
         (p12_hub_all). Keluar di tengah misi (belum selesai) tetap tanpa
         narasi hub, seperti sebelumnya. */
      const pNow = Store.getProgress();
      if (pNow.s1.done && pNow.s2.done && pNow.s3.done) Narasi.play('p12_hub_all');
      else if (pNow[id].done) Narasi.play('p11_hub_done');
    };

    if (!force && !prog[id].done) {
      confirmBox('Misi belum selesai…',
        `Penyelidikan di ${STN[id].mod().META.nama} belum tuntas. Kembali sekarang ke ruang angkasa?`,
        doExit);
      return;
    }
    doExit();
  }

  /* =================== KEMENANGAN =================== */
  function notifyDone(id) {
    const prog = Store.getProgress();
    if (prog[id].done) return;   /* sudah pernah selesai */

    AudioSys.play('victory');
    Journal.log(id, 'MISI SELESAI', 'Semua penyelidikan selesai & soal terjawab');

    /* Revisi 20: status selesai & lencana stasiun disimpan SEGERA —
       bila siswa sempat keluar manual saat spanduk tampil, progres
       tetap aman dan tidak muncul konfirmasi "misi belum selesai". */
    prog[id].done = true;
    Store.saveProgress(prog);
    Hub.setStationDone(id);
    const all = prog.s1.done && prog.s2.done && prog.s3.done;
    if (all) {
      Hub.setShipUnlocked(true);
      AudioSys.play('star');
      Journal.log('ship', 'Kapal Induk Refleksi terbuka');
    }

    /* spanduk kemenangan */
    const v = document.getElementById('victory');
    v.innerHTML = `
      <div class="v-inner">
        <div class="v-ring">${iconSVG('check', 46)}</div>
        <h2>MISI SELESAI!</h2>
        <p>Penyelidikan ${STN[id].mod().META.nama} berhasil, Peneliti Muda! Penemuanmu tercatat di Jurnal Lab.</p>
        <div class="v-stars">
          <span class="pop">${iconSVG('star', 26)}</span><span class="pop d1">${iconSVG('star', 26)}</span><span class="pop d2">${iconSVG('star', 26)}</span>
        </div>
      </div>`;
    v.classList.add('show');

    /* Revisi 20: narasi kemenangan ("Misi selesai! Penyelidikanmu…") harus
       SELESAI terlebih dahulu — baru otomatis kembali ke halaman ruang
       angkasa. Spanduk minimal tampil 2,6 detik. */
    const t0 = Date.now();
    let victoryDone = false;
    const finishVictory = () => {
      if (victoryDone) return;
      victoryDone = true;
      const wait = Math.max(0, 2600 - (Date.now() - t0));
      victoryT = setTimeout(() => {
        exitStation(true);
        setTimeout(() => {
          toast(all
            ? 'Semua stasiun tuntas — Kapal Induk Refleksi terbuka!'
            : 'Pilih stasiun penyelidikan berikutnya, Peneliti Muda!', 'ok');
        }, 1600);
      }, wait);
    };
    Narasi.play('p31_victory', finishVictory);
    setTimeout(finishVictory, 15000);   /* jaring pengaman bila audio macet */
  }

  /* =================== KAPAL INDUK =================== */
  function arriveShip() {
    Journal.visited('ship');
    AudioSys.play('pop');
    Panels.openKapalInduk();   /* narasi p30_kapal diputar dari openKapalInduk (panels.js) */
  }

  /* =================== BOOT =================== */
  /* Isi ikon placeholder di HTML (span.ic-*) */
  function fillIcons() {
    const map = {
      '.ic-saku': 'book', '.ic-music': 'music', '.ic-sfx': 'sfx', '.ic-narasi': 'speaker', '.ic-full': 'expand',
      '.ic-help': 'help', '.ic-back': 'back', '.ic-card': 'target', '.ic-gauge': 'gauge',
      '.ic-pause': 'pause', '.ic-play': 'play', '.ic-globe': 'globe', '.ic-clock': 'clock', '.ic-eye': 'eye',
      '.ic-season': 'season', '.ic-lock': 'lock', '.ic-warn': 'warn', '.ic-reset': 'reset',
      '.ic-senter': 'senter', '.ic-calendar': 'calendar', '.ic-quiz': 'quiz', '.ic-swap': 'swap',
      '.ic-target': 'target', '.ic-bulb': 'bulb', '.ic-orbit': 'orbit', '.ic-axis': 'axis',
      '.ic-info': 'info'
    };
    for (const sel in map) {
      document.querySelectorAll(sel).forEach(el => { el.innerHTML = iconSVG(map[sel], 17); });
    }
  }

  function boot() {
    fillIcons();
    initRotateOverlay();   /* Revisi 19: overlay miringkan HP saat layar berdiri */
    fitStage();            /* Revisi 21: pasangkan panggung fix ke ukuran jendela */
    const startBtn0 = document.getElementById('bootStart');
    startBtn0.innerHTML = iconSVG('rocket', 20) + '<span>MULAI MISI!</span>';
    wireUI();
    /* Revisi 12: hidupkan latar 3D pembuka (Bumi-Bulan-Matahari beranimasi) */
    try { if (typeof BootScene !== 'undefined') BootScene.start(); } catch (e) { /* tanpa latar pun tetap jalan */ }

    /* animasi progres muat */
    const fill = document.getElementById('bootFill');
    const sub = document.getElementById('bootSub');
    const startBtn = document.getElementById('bootStart');
    let p = 0;
    const iv = setInterval(() => {
      p = Math.min(88, p + 4 + Math.random() * 7);
      fill.style.width = p + '%';
      sub.textContent = 'Menyiapkan laboratorium maya… ' + Math.round(p) + '%';
      if (p >= 88) clearInterval(iv);
    }, 90);

    Promise.all([
      (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve(),
      new Promise(r => setTimeout(r, 900))
    ]).then(() => {
      clearInterval(iv);
      /* bangun scene hub di belakang layar */
      try { Hub.init(); } catch (e) { console.error(e); }
      fill.style.width = '100%';
      sub.textContent = 'Siap meluncur!';
      startBtn.classList.add('show');
    });

    startBtn.addEventListener('click', () => {
      AudioSys.unlock();
      AudioSys.play('sweep');
      document.getElementById('bootLoader').classList.add('hide');
      setTimeout(() => { document.getElementById('bootLoader').remove(); }, 650);
      /* hentikan latar 3D pembuka agar perangkat tidak terbebani */
      try { if (typeof BootScene !== 'undefined') BootScene.stop(); } catch (e) { }
      start();            /* masuk hub (latar belakang modal) */
      /* Revisi 28: halaman awal SENYAP — narasi dan musik latar TIDAK
         berbunyi di layar muat. Musik latar dan narasi p01_tujuan kini
         berbunyi BERSAMAAN dengan tampilnya modal TUJUAN PEMBELAJARAN
         — berlaku untuk SEMUA pemain. (Sebelumnya pemain lama langsung
         diarahkan ke pilihan "Lanjutkan Misi" sehingga narasi p02 dan
         musik terdengar di halaman awal tanpa tujuan pembelajaran.) */
      showTujuan();
      Narasi.play('p01_tujuan');
    });
    /* setelah "Mulai dari awal" halaman dimuat ulang — langsung masuk tanpa menekan tombol lagi */
    try {
      if (sessionStorage.getItem('misa_autostart')) {
        sessionStorage.removeItem('misa_autostart');
        const t = setInterval(() => { if (startBtn.classList.contains('show')) { clearInterval(t); startBtn.click(); } }, 150);
      }
    } catch (e) { /* abaikan */ }
  }

  function hasSavedProgress() {
    try {
      const prog = Store.getProgress();
      const adaMisi = ['s1', 's2', 's3'].some(k => prog[k].done
        || (prog[k].inv.exp || []).some(Boolean) || (prog[k].inv.ans || []).some(Boolean));
      const j = Store.getJournal();
      return adaMisi || !!(j && j.events && j.events.length);
    } catch (e) { return false; }
  }

  function showResume() {
    const prog = Store.getProgress();
    const selesai = ['s1', 's2', 's3'].reduce((n, k) => n + (prog[k].inv.ans || []).filter(Boolean).length, 0);
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal misi-modal resume-modal">
        <div class="misi-tag green">${iconSVG('rocket', 18)} SELAMAT DATANG KEMBALI</div>
        <h3>Lanjutkan misi sebelumnya?</h3>
        <p class="misi-sub">Progres tersimpan: <b>${selesai} dari 9 misi</b> sudah kamu selesaikan. Pilih salah satu:</p>
        <div class="resume-actions">
          <button class="btn primary" id="resumeContinue">${iconSVG('play', 17)}<span>Lanjutkan Misi Sebelumnya</span></button>
          <button class="btn danger" id="resumeFresh">${iconSVG('reset', 17)}<span>Mulai Misi dari Awal (0)</span></button>
        </div>
      </div>`;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    root.querySelector('#resumeContinue').addEventListener('click', () => {
      AudioSys.play('sweep');
      Panels.closeModal();
    });
    root.querySelector('#resumeFresh').addEventListener('click', () => {
      confirmBox('Mulai dari awal?', 'Semua progres misi, jurnal, dan refleksi akan dikosongkan. Pengaturan suara tetap dipertahankan.', () => {
        const settings = Store.getSettings();
        Store.resetAll();
        Store.saveSettings(settings);
        try { sessionStorage.setItem('misa_autostart', '1'); } catch (e) { }
        location.reload();
      }, showResume);
    });
  }

  function start() {
    mode = 'hub';
    Hub.cb.onArriveStation = arriveStation;
    Hub.cb.onArriveShip = arriveShip;
    Hub.cb.onShipLocked = () => {
      AudioSys.play('wrong');
      const n = ['s1', 's2', 's3'].filter(k => Store.getProgress()[k].done).length;
      toast(`Kapal induk masih TERKUNCI. Selesaikan 3 misi penyelidikan dulu (${n}/3).`, 'warn');
    };
    const prog = Store.getProgress();
    if (prog.s1.done && prog.s2.done && prog.s3.done) Hub.setShipUnlocked(true);
    Hub.enter();
    /* Revisi 28: bila WebGL tidak tersedia (lihat webglOK di lab3d.js),
       tampilkan tombol navigasi 2D pengganti gerbang 3D. */
    ensure2DNav();
  }

  /* =================== Revisi 28: NAVIGASI MODE 2D ===================
     Hanya aktif bila WebGL tidak tersedia pada perangkat (deteksi di
     lab3d.js). Tombol HTML ini menggantikan gerbang/kapal 3D dan memakai
     callback yang SAMA dengan klik gerbang pada scene 3D, sehingga seluruh
     alur — peta misi stasiun, eksperimen, soal, jurnal, refleksi — tetap
     berjalan normal. */
  function ensure2DNav() {
    if (typeof Lab2D === 'undefined' || !Lab2D.active()) return;
    document.body.classList.add('mode2d');
    if (document.getElementById('nav2d')) return;
    const bar = document.createElement('div');
    bar.id = 'nav2d';
    bar.innerHTML = `
      <div class="nav2d-note">${iconSVG('info', 16)}<span>Mode 2D aktif — perangkat ini tidak mendukung WebGL. Pilih tujuanmu lewat tombol di bawah ini.</span></div>
      <div class="nav2d-btns">
        <button class="nav2d-btn" data-go="s1">${iconSVG('rotate', 18)}<span>Stasiun 1 — Rotasi Bumi</span></button>
        <button class="nav2d-btn" data-go="s2">${iconSVG('orbit', 18)}<span>Stasiun 2 — Revolusi Bumi</span></button>
        <button class="nav2d-btn" data-go="s3">${iconSVG('moon', 18)}<span>Stasiun 3 — Gerakan Bulan</span></button>
        <button class="nav2d-btn" data-go="ship">${iconSVG('rocket', 18)}<span>Kapal Induk Refleksi</span></button>
      </div>`;
    document.getElementById('stage').appendChild(bar);
    bar.querySelectorAll('.nav2d-btn').forEach(b => {
      b.addEventListener('click', () => {
        if (mode !== 'hub') return;
        const go = b.dataset.go;
        if (go === 'ship') {
          const p = Store.getProgress();
          if (p.s1.done && p.s2.done && p.s3.done) { if (Hub.cb.onArriveShip) Hub.cb.onArriveShip(); }
          else if (Hub.cb.onShipLocked) Hub.cb.onShipLocked();
        } else if (Hub.cb.onArriveStation) {
          Hub.cb.onArriveStation(go);
        }
      });
    });
    Lab2D.notify();
    toast('Mode 2D aktif — perangkat ini tidak mendukung WebGL. Gunakan tombol navigasi di bawah untuk memilih stasiun.', 'info');
  }

  /* =================== WIRING UI =================== */
  function wireUI() {
    /* tombol HUD — Revisi 22: urutan kanan-atas = layar penuh, reset misi
       (ikon saja), putar ulang narasi, pengaturan suara, buku saku
       (ikon saja), informasi. Panduan Singkat kini menjadi tab di dalam
       modal Informasi (panels.js), tombol bantuan terpisah dihapus. */
    document.getElementById('btnTentang').addEventListener('click', () => {
      AudioSys.play('pop'); Panels.openTentang();
    });
    document.getElementById('btnSaku').addEventListener('click', () => {
      AudioSys.play('pop'); Panels.openSaku();
    });
    document.getElementById('btnResetMissions').addEventListener('click', () => {
      confirmBox('Reset seluruh misi?', 'Semua progres ketiga stasiun, jurnal, dan refleksi akan dikosongkan. Pengaturan suara tetap dipertahankan. Lanjutkan?', () => {
        const settings = Store.getSettings();
        Store.resetAll();
        Store.saveSettings(settings);
        location.reload();
      });
    });

    /* Revisi 13: musik & efek suara digabung dalam satu tombol popover.
       Revisi 19: popover memuat volume Narasi / Musik Latar / Efek Suara.
       Revisi 21: tiga tombol matikan digabung menjadi SATU tombol MUTE
       di bagian paling bawah popover (btnMuteAll). */
    const audioBtn = document.getElementById('btnAudio');
    const audioPop = document.getElementById('audioPop');
    function syncAudioUI() {
      const st = Store.getSettings();
      const pct = v => Math.round((v != null ? v : 1) * 100) + '%';
      const setSlider = (id, v, valId) => {
        const r = document.getElementById(id);
        if (r) r.value = (v != null ? v : 1);
        const o = document.getElementById(valId);
        if (o) o.textContent = pct(v);
      };
      setSlider('volNarasi', st.narasi, 'volNarasiVal');
      setSlider('volMusic', st.music, 'volMusicVal');
      setSlider('volSfx', st.sfx, 'volSfxVal');
      const mEl = document.getElementById('musicState');
      const sEl = document.getElementById('sfxState');
      const nEl = document.getElementById('narasiState');
      if (mEl) { mEl.textContent = st.musicOn ? 'NYALA' : 'MATI'; mEl.classList.toggle('off', !st.musicOn); }
      if (sEl) { sEl.textContent = st.sfxOn ? 'NYALA' : 'MATI'; sEl.classList.toggle('off', !st.sfxOn); }
      if (nEl) { nEl.textContent = st.narasiOn !== false ? 'NYALA' : 'MATI'; nEl.classList.toggle('off', st.narasiOn === false); }
      /* tombol MUTE gabungan (Revisi 21) */
      const allOff = !st.musicOn && !st.sfxOn && st.narasiOn === false;
      const bM = document.getElementById('btnMuteAll');
      if (bM) {
        const tEl = bM.querySelector('.audio-t');
        const stEl = bM.querySelector('.audio-state');
        if (tEl) tEl.textContent = allOff ? 'Nyalakan Semua Suara' : 'Matikan Semua Suara';
        if (stEl) { stEl.textContent = allOff ? 'MATI' : 'NYALA'; stEl.classList.toggle('off', allOff); }
        bM.classList.toggle('off', allOff);
        const icn = bM.querySelector('.ic-narasi');
        if (icn) icn.innerHTML = iconSVG(allOff ? 'mute' : 'speaker', 16);
      }
      if (audioBtn) audioBtn.classList.toggle('off', allOff);
    }
    if (audioBtn) audioBtn.addEventListener('click', e => {
      e.stopPropagation();
      const open = audioPop.hasAttribute('hidden');
      if (open) audioPop.removeAttribute('hidden'); else audioPop.setAttribute('hidden', '');
      audioBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      AudioSys.play('click');
    });
    /* Revisi 20: popover suara HANYA ditutup lewat tombolnya sendiri
       (klik di luar tidak lagi menutup popup). */
    /* Revisi 21: SATU tombol MUTE untuk semua suara (menggantikan tiga
       tombol matikan narasi/musik/efek suara). Ditekan saat ada kanal yang
       menyala -> matikan SEMUA; ditekan saat semua mati -> nyalakan SEMUA. */
    const btnMuteAll = document.getElementById('btnMuteAll');
    if (btnMuteAll) btnMuteAll.addEventListener('click', () => {
      const st = Store.getSettings();
      const allOff = !st.musicOn && !st.sfxOn && st.narasiOn === false;
      const want = allOff;   /* semua mati -> nyalakan; ada yang nyala -> matikan */
      st.musicOn = want; st.sfxOn = want; st.narasiOn = want;
      Store.saveSettings(st);
      if (!want) Narasi.stop();           /* mati: hentikan narasi berjalan */
      AudioSys.applyMusic();
      toast(want ? 'Semua suara dinyalakan' : 'Semua suara dimatikan (mute)', 'info');
      syncAudioUI();
      AudioSys.play('click');
    });
    const btnNarasiReplay = document.getElementById('btnNarasiReplay');
    if (btnNarasiReplay) btnNarasiReplay.addEventListener('click', () => {
      AudioSys.play('click');
      if (Narasi.lastKey) { Narasi.replay(); toast('Memutar ulang narasi pemandu', 'info'); }
      else toast('Belum ada narasi pada halaman ini', 'info');
    });
    /* Revisi 19: slider volume narasi / musik latar / efek suara */
    const paintSlider = r => {
      const v = +r.value;
      r.style.setProperty('--fill', (v * 100) + '%');
    };
    const wireVolume = (sliderId, valId, apply) => {
      const r = document.getElementById(sliderId);
      if (!r) return;
      paintSlider(r);
      r.addEventListener('input', () => {
        const v = Math.max(0, Math.min(1, +r.value));
        const s = Store.getSettings();
        apply(s, v);
        Store.saveSettings(s);
        const o = document.getElementById(valId);
        if (o) o.textContent = Math.round(v * 100) + '%';
        paintSlider(r);
      });
    };
    wireVolume('volNarasi', 'volNarasiVal', (s, v) => { s.narasi = v; Narasi.setVolume(v); });
    wireVolume('volMusic', 'volMusicVal', (s, v) => { s.music = v; AudioSys.applyMusic(); });
    wireVolume('volSfx', 'volSfxVal', (s, v) => { s.sfx = v; AudioSys.setSfxVolume(v); });
    document.getElementById('btnFull').addEventListener('click', () => {
      AudioSys.play('click');
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      } else {
        document.exitFullscreen && document.exitFullscreen();
      }
    });

    /* status awal tombol suara (Revisi 13: popover gabungan) */
    syncAudioUI();

    /* zoom global (berlaku pada scene aktif) */
    document.getElementById('zoomIn').addEventListener('click', () => {
      const s = SceneMgr.scenes[SceneMgr.active];
      if (s && s.controls) s.controls.zoomIn();
      AudioSys.play('zoom');
    });
    document.getElementById('zoomOut').addEventListener('click', () => {
      const s = SceneMgr.scenes[SceneMgr.active];
      if (s && s.controls) s.controls.zoomOut();
      AudioSys.play('zoom');
    });

    /* Revisi 17: zoom +/− di kotak pengamatan stasiun (kanan-bawah) —
       menahan tombol = zoom terus-menerus. */
    const stageZoom = (dir) => {
      const s = SceneMgr.scenes[SceneMgr.active];
      if (s && s.controls) { dir > 0 ? s.controls.zoomIn() : s.controls.zoomOut(); }
    };
    [['stageZoomIn', 1], ['stageZoomOut', -1]].forEach(([id, dir]) => {
      const b = document.getElementById(id);
      if (!b) return;
      let timer = null, hold = null;
      const stop = () => { clearTimeout(hold); clearInterval(timer); hold = timer = null; };
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        stageZoom(dir); AudioSys.play('zoom');
        hold = setTimeout(() => { timer = setInterval(() => stageZoom(dir), 90); }, 380);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
      b.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stageZoom(dir); }
      });
    });

    /* keluar stasiun */
    document.getElementById('stnExit').addEventListener('click', () => {
      AudioSys.play('click');
      exitStation(false);
    });

    /* Revisi 20: popup/modal HANYA ditutup lewat tombol X atau tombol
       aksinya — klik di luar popup tidak lagi menutupnya. */

    /* Revisi 21: panggung fix — ukuran jendela berubah -> paskan ulang skala
       panggung, lalu ikut menyesuaikan resolusi kanvas 3D. */
    window.addEventListener('resize', () => { fitStage(); });
    window.addEventListener('keydown', e => {
      if (e.code === 'Escape') {
        /* Revisi 20: Escape tidak lagi menutup popup (hanya tombol X);
           tetap berfungsi untuk keluar dari stasiun. */
        const root = document.getElementById('modalRoot');
        if (!root.classList.contains('open') && mode === 'station') exitStation(false);
      }
    });
  }

  /* =================== REVISI 19: OVERLAY MIRINGKAN HP ===================
     Aplikasi dirancang melebar (lanskap). Saat tab/HP dibuka dalam posisi
     berdiri (portrait), tampilkan overlay "MIRINGKAN GADGETMU" dan hentikan
     narasi; hilang otomatis begitu perangkat diputar mendatar. */
  function initRotateOverlay() {
    const ov = document.getElementById('rotateOverlay');
    if (!ov) return;
    const upd = () => {
      const portrait = window.matchMedia('(orientation: portrait)').matches;
      ov.classList.toggle('show', portrait);
      document.body.classList.toggle('portrait-lock', portrait);
      if (portrait) { Narasi.stop(); try { AudioSys.applyMusic(); } catch (e) { } }
    };
    upd();
    window.addEventListener('resize', upd);
    window.addEventListener('orientationchange', () => setTimeout(upd, 250));
  }

  /* Revisi 22: fungsi openHelp() DIHAPUS — isi Panduan Singkat kini
     menjadi tab ke-5 "Panduan Singkat" di modal Informasi
     (lihat TENTANG_TABS pada panels.js); narasinya p40_rotate tetap
     diputar saat tab itu dibuka. */

  /* =================== API =================== */
  return {
    boot, toast, confirm: confirmBox, notifyDone,
    get mode() { return mode; },
    get stageScale() { return stageScale; },   /* Revisi 21: skala panggung fix */
    fitStage
  };
})();

window.addEventListener('DOMContentLoaded', () => {
  try { App.boot(); } catch (e) {
    console.error(e);
    const el = document.getElementById('bootSub');
    if (el) el.textContent = 'Terjadi kendala saat memuat. Coba muat ulang halaman.';
  }
});
