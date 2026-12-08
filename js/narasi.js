/* ============================================================
   OTABUMI 3D — narasi.js
   NARASI PEMANDU: memutar berkas MP3 suara pemandu Indonesia
   (id-ID-Gadis & id-ID-Ardi, edge-tts) dari folder narasi/.
   - Narasi.play(key)   : putar narasi (menghentikan narasi lain)
   - Narasi.stop()      : hentikan narasi
   - Narasi.replay()    : putar ulang narasi terakhir (tombol HUD)
   - Narasi.setVolume() : atur volume langsung (slider pengaturan)
   - Narasi.toggle()    : nyala/matikan narasi (pengaturan suara)
   Teks setiap narasi tersimpan di folder teks_narasi/.
   ============================================================ */
'use strict';

const Narasi = (() => {

  const DIR = 'narasi/';
  let cur = null;        /* { audio, key } yang sedang berbunyi */
  let lastKey = null;    /* narasi terakhir — untuk putar ulang */

  function settings() {
    const s = Store.getSettings();
    return { on: s.narasiOn !== false, vol: (s.narasi != null ? s.narasi : 0.9) };
  }

  function stop() {
    if (!cur) return;
    try { cur.audio.pause(); cur.audio.src = ''; } catch (e) { /* aman */ }
    cur = null;
  }

  /* Putar narasi. cb dipanggil saat selesai (atau saat gagal). */
  function play(key, cb) {
    const s = settings();
    lastKey = key;
    if (!s.on || s.vol <= 0.001) { if (cb) cb(); return null; }
    stop();
    const a = new Audio(DIR + key + '.mp3');
    a.volume = Math.max(0, Math.min(1, s.vol));
    cur = { audio: a, key };
    a.onended = () => { if (cur && cur.audio === a) cur = null; if (cb) cb(); };
    a.onerror = () => { if (cur && cur.audio === a) cur = null; if (cb) cb(); };
    a.play().catch(() => { if (cur && cur.audio === a) cur = null; });
    return a;
  }

  function replay() { if (lastKey) play(lastKey); }

  function setVolume(v) {
    if (cur) cur.audio.volume = Math.max(0, Math.min(1, v));
  }

  function toggle() {
    const s = Store.getSettings();
    s.narasiOn = !s.narasiOn;
    Store.saveSettings(s);
    if (!s.narasiOn) stop();
    return s.narasiOn;
  }

  return {
    play, stop, replay, setVolume, toggle,
    playingKey: () => (cur ? cur.key : null),
    get lastKey() { return lastKey; }
  };
})();
