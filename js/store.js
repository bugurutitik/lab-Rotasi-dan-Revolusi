/* ============================================================
   OTABUMI 3D — store.js
   Penyimpanan lokal (localStorage): pengaturan suara, progres
   misi stasiun, jurnal lab, refleksi, dan nama kapten.
   ============================================================ */
'use strict';

const Store = (() => {
  const KEYS = {
    settings: 'misa_settings',
    progress: 'misa_progress',
    journal: 'misa_journal',
    kapten: 'misa_kapten'
  };

  function read(key, def) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : def;
    } catch (e) { return def; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }

  /* ---------- Pengaturan suara ---------- */
  /* Revisi 19: volume narasi pemandu (narasi) + saklar narasiOn ditambahkan. */
  const getSettings = () => {
    const s = read(KEYS.settings, null);
    const d = { music: .4, sfx: .85, musicOn: true, sfxOn: true, narasi: .9, narasiOn: true };
    if (!s || typeof s !== 'object') return d;
    for (const k in d) if (s[k] == null) s[k] = d[k];
    return s;
  };
  const saveSettings = s => write(KEYS.settings, s);

  /* ---------- Progres misi stasiun ----------
     s1/s2/s3: { done, inv:{exp:[],ans:[]} }
     inv: progres Daftar Penyelidikan per stasiun (eksperimen selesai / soal benar)
     Kapal induk terbuka jika s1..s3 done. */
  const defSt = () => ({
    done: false,
    inv: { exp: [], ans: [] }
  });
  const defProg = () => ({ s1: defSt(), s2: defSt(), s3: defSt() });
  const getProgress = () => {
    const p = read(KEYS.progress, null);
    if (!p || !p.s1) { const d = defProg(); write(KEYS.progress, d); return d; }
    /* pastikan struktur lengkap */
    const d = defProg();
    for (const k of ['s1', 's2', 's3']) {
      d[k] = Object.assign(defSt(), p[k] || {});
      if (!d[k].inv || typeof d[k].inv !== 'object') d[k].inv = { exp: [], ans: [] };
      if (!Array.isArray(d[k].inv.exp)) d[k].inv.exp = [];
      if (!Array.isArray(d[k].inv.ans)) d[k].inv.ans = [];
    }
    return d;
  };
  const saveProgress = p => write(KEYS.progress, p);

  /* ---------- Jurnal lab otomatis ---------- */
  /* events: daftar {t, stasiun, aksi, detail} */
  const getJournal = () => read(KEYS.journal, { events: [], hots: '', hotsTopic: 'berputar', refleksiDiri: {}, visited: [] });
  const saveJournal = j => write(KEYS.journal, j);

  const getKapten = () => read(KEYS.kapten, '');
  const saveKapten = n => write(KEYS.kapten, n);

  function resetAll() {
    for (const k in KEYS) { try { localStorage.removeItem(KEYS[k]); } catch (e) { /* aman */ } }
  }

  return { getSettings, saveSettings, getProgress, saveProgress, getJournal, saveJournal, getKapten, saveKapten, resetAll };
})();

/* ---------------- Jurnal Lab (perekam otomatis) ---------------- */
const Journal = (() => {
  let data = null;

  function ensure() {
    if (!data) data = Store.getJournal();
    if (!data.events) data.events = [];
    if (!data.refleksiDiri) data.refleksiDiri = {};
    if (!data.visited) data.visited = [];
    if (data.hots == null) data.hots = '';
    if (data.hotsTopic == null) data.hotsTopic = 'berputar';
    return data;
  }
  function save() { Store.saveJournal(ensure()); }

  function now() { return new Date().toISOString(); }

  function log(stasiun, aksi, detail) {
    const d = ensure();
    d.events.push({ t: now(), stasiun, aksi, detail: detail || '' });
    if (d.events.length > 400) d.events.splice(0, d.events.length - 400);
    save();
  }

  function visited(stasiun) {
    const d = ensure();
    if (!d.visited.includes(stasiun)) { d.visited.push(stasiun); save(); }
  }

  function setHots(txt) { ensure().hots = txt; save(); }
  function setHotsTopic(id) { ensure().hotsTopic = id; save(); }
  function setRefleksi(key, val) { ensure().refleksiDiri[key] = val; save(); }
  function getHots() { return ensure().hots || ''; }
  function getHotsTopic() { return ensure().hotsTopic || 'berputar'; }
  function getRefleksi() { return ensure().refleksiDiri; }
  function getEvents() { return ensure().events; }
  function getVisited() { return ensure().visited; }

  const TOPIK_HOTS = {
    berputar: 'Seandainya Bumi Tidak Berputar',
    matahari: 'Seandainya Tidak Ada Matahari'
  };

  function buildJSON() {
    const d = ensure();
    const prog = Store.getProgress();
    const kapten = Store.getKapten() || 'Peneliti Muda';
    /* ringkasan Daftar Penyelidikan per stasiun (jika modul InvList termuat) */
    let daftarInv = null;
    try {
      if (typeof InvList !== 'undefined' && InvList.summary) daftarInv = InvList.summary();
    } catch (e) { daftarInv = null; }
    const out = {
      aplikasi: 'OTABUMI 3D — Misi Astronot Jagat Raya',
      mataPelajaran: 'IPAS Kelas 6 SD — Rotasi & Revolusi Bumi serta Gerakan Bulan',
      tujuanPembelajaran: 'Peserta didik dapat menganalisis dan menjelaskan hubungan rotasi dan revolusi di sistem tata surya dengan peristiwa kehidupan sehari-hari di Bumi.',
      namaKapten: kapten,
      diunduhPada: new Date().toLocaleString('id-ID'),
      ringkasanMisi: {
        stasiun1_rotasi_bumi: prog.s1.done ? 'SELESAI' : 'BELUM',
        stasiun2_revolusi_bumi: prog.s2.done ? 'SELESAI' : 'BELUM',
        stasiun3_gerakan_bulan: prog.s3.done ? 'SELESAI' : 'BELUM',
        kapalIndukRefleksi_terbuka: !!(prog.s1.done && prog.s2.done && prog.s3.done)
      },
      daftarPenyelidikan: daftarInv || {
        catatan: 'Belum ada data penyelidikan tersimpan.'
      },
      tantanganHOTS: {
        topik: TOPIK_HOTS[d.hotsTopic] || d.hotsTopic,
        jawaban: d.hots || ''
      },
      refleksiDiri_skala1sampai4: d.refleksiDiri,
      catatanOtomatis: d.events.map(e => ({
        waktu: new Date(e.t).toLocaleTimeString('id-ID'),
        stasiun: e.stasiun, aksi: e.aksi, detail: e.detail
      }))
    };
    return out;
  }

  return { log, visited, setHots, setHotsTopic, getHots, getHotsTopic, setRefleksi, getRefleksi, getEvents, getVisited, buildJSON, save };
})();
