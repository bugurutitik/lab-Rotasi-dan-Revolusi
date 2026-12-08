/* ============================================================
   OTABUMI 3D — audio.js
   Audio 100% offline TANPA BERKAS: seluruh efek suara dan musik
   latar disintesis langsung lewat Web Audio API (oscillator +
   envelope), sehingga aplikasi tetap ringan dan tidak butuh
   berkas .wav/.mp3 sama sekali.
   API: unlock(), play(name), toggleMusic(), toggleSfx()
   ============================================================ */
'use strict';

const AudioSys = (() => {
  let ctx = null;
  let master = null, sfxGain = null, musGain = null;
  let musicTimer = null, musicOn = false, sfxOn = true, unlocked = false;
  let nextChordAt = 0, nextPluckAt = 0;

  function st() { return Store.getSettings(); }

  /* ---------- konteks audio ---------- */
  function ensureCtx() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      sfxGain = ctx.createGain();
      sfxGain.gain.value = st().sfx != null ? st().sfx : 0.85;
      sfxGain.connect(master);
      musGain = ctx.createGain();
      musGain.gain.value = 0;          /* dinaikkan halus saat musik aktif */
      musGain.connect(master);
      return true;
    } catch (e) { ctx = null; return false; }
  }

  /* Buka kunci audio dari gestur pertama pengguna. */
  function unlock() {
    unlocked = true;
    if (!ensureCtx()) return;
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    applyMusic();
    startScheduler();
  }

  /* ---------- mesin nada dasar ---------- */
  function tone(freq, t0, dur, opts = {}) {
    if (!ctx) return;
    try {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = opts.type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (opts.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
      const v = (opts.vol != null ? opts.vol : 0.3);
      const atk = opts.atk != null ? opts.atk : 0.006;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, v), t0 + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(opts.dest || sfxGain);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    } catch (e) { /* aman */ }
  }

  /* ---------- efek suara ---------- */
  const N = { /* notasi frekuensi */
    c4: 261.6, d4: 293.7, e4: 329.6, f4: 349.2, g4: 392.0, a4: 440.0, b4: 493.9,
    c5: 523.3, d5: 587.3, e5: 659.3, g5: 784.0, a5: 880.0, c6: 1046.5, e6: 1318.5
  };

  function play(name) {
    try {
      const s = st();
      if (!s.sfxOn || s.sfx <= 0.001) return;
      if (!ensureCtx()) return;
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      const t = ctx.currentTime + 0.01;
      const v = Math.max(0.05, Math.min(1, s.sfx));
      switch (name) {
        case 'click':
          tone(720, t, 0.07, { type: 'square', vol: 0.10 * v });
          tone(1180, t + 0.035, 0.05, { type: 'sine', vol: 0.07 * v });
          break;
        case 'flip':
          tone(340, t, 0.09, { type: 'triangle', vol: 0.16 * v, to: 640 });
          break;
        case 'pop':
          tone(420, t, 0.16, { type: 'sine', vol: 0.26 * v, to: 900 });
          break;
        case 'zoom':
          tone(540, t, 0.09, { type: 'sine', vol: 0.1 * v, to: 760 });
          break;
        case 'sweep':
          tone(300, t, 0.42, { type: 'sawtooth', vol: 0.09 * v, to: 1200 });
          tone(600, t + 0.05, 0.32, { type: 'sine', vol: 0.12 * v, to: 1500 });
          break;
        case 'move':
          tone(240, t, 0.5, { type: 'sawtooth', vol: 0.07 * v, to: 720 });
          break;
        case 'correct':
          tone(N.g4, t, 0.14, { type: 'triangle', vol: 0.24 * v });
          tone(N.c5, t + 0.1, 0.22, { type: 'triangle', vol: 0.24 * v });
          break;
        case 'wrong':
          tone(300, t, 0.22, { type: 'sawtooth', vol: 0.16 * v, to: 150 });
          tone(150, t + 0.05, 0.26, { type: 'square', vol: 0.09 * v, to: 95 });
          break;
        case 'star':
          tone(N.c5, t, 0.1, { type: 'sine', vol: 0.2 * v });
          tone(N.e5, t + 0.07, 0.1, { type: 'sine', vol: 0.2 * v });
          tone(N.g5, t + 0.14, 0.18, { type: 'sine', vol: 0.2 * v });
          break;
        case 'notify':
          tone(N.e5, t, 0.3, { type: 'sine', vol: 0.16 * v });
          tone(N.a5, t + 0.12, 0.4, { type: 'sine', vol: 0.12 * v });
          break;
        case 'save':
          tone(N.a4, t, 0.16, { type: 'sine', vol: 0.18 * v });
          tone(N.e6, t + 0.09, 0.3, { type: 'sine', vol: 0.13 * v });
          break;
        case 'victory': {
          const mel = [[N.c5, 0], [N.e5, .12], [N.g5, .24], [N.c6, .36], [N.g5, .55], [N.c6, .7]];
          mel.forEach(([f, d]) => tone(f, t + d, d < 0.5 ? 0.16 : 0.55, { type: 'triangle', vol: 0.24 * v }));
          mel.forEach(([f, d]) => tone(f * 2, t + d, 0.1, { type: 'sine', vol: 0.07 * v }));
          break;
        }
        default:
          tone(660, t, 0.08, { type: 'sine', vol: 0.12 * v });
      }
    } catch (e) { /* aman */ }
  }

  /* ---------- musik latar generatif (pad + petikan lembut) ---------- */
  const CHORDS = [
    [220.0, 261.6, 329.6],   /* A minor add */
    [174.6, 220.0, 261.6],   /* F maj7-ish */
    [196.0, 246.9, 293.7],   /* Gsus-ish */
    [164.8, 196.0, 246.9]    /* E minor-ish */
  ];
  let chordIdx = 0;
  const PENTA = [440.0, 523.3, 587.3, 659.3, 784.0, 880.0];

  function padChord(when) {
    if (!ctx || !musGain) return;
    const dur = 8.5;
    CHORDS[chordIdx % CHORDS.length].forEach((f, i) => {
      try {
        for (const det of [-2.2, 2.2]) {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 900;
          o.type = 'triangle';
          o.frequency.value = f + det;
          g.gain.setValueAtTime(0.0001, when);
          g.gain.exponentialRampToValueAtTime(0.028, when + 2.6);
          g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
          o.connect(lp); lp.connect(g); g.connect(musGain);
          o.start(when); o.stop(when + dur + 0.1);
        }
      } catch (e) { /* aman */ }
    });
    chordIdx++;
  }

  function pluck(when) {
    if (!ctx || !musGain) return;
    try {
      const f = PENTA[Math.floor(Math.random() * PENTA.length)];
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.05, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 1.6);
      o.connect(g); g.connect(musGain);
      o.start(when); o.stop(when + 1.7);
    } catch (e) { /* aman */ }
  }

  function startScheduler() {
    if (musicTimer) return;
    nextChordAt = ctx.currentTime + 0.1;
    nextPluckAt = ctx.currentTime + 2.2;
    musicTimer = setInterval(() => {
      try {
        if (!ctx || !musicOn || document.hidden) return;
        const now = ctx.currentTime;
        if (now + 0.6 > nextChordAt) {
          padChord(Math.max(nextChordAt, now + 0.05));
          nextChordAt = Math.max(nextChordAt, now + 0.05) + 7.6;
        }
        if (now + 0.4 > nextPluckAt) {
          if (Math.random() < 0.66) pluck(now + 0.05);
          nextPluckAt = now + 1.4 + Math.random() * 1.8;
        }
      } catch (e) { /* aman */ }
    }, 300);
  }

  function applyMusic() {
    if (!ensureCtx()) return;
    const s = st();
    const want = unlocked && s.musicOn && !document.hidden;
    musicOn = !!want;
    try {
      if (musGain) {
        const vol = s.music != null ? s.music : 0.4;
        musGain.gain.cancelScheduledValues(ctx.currentTime);
        musGain.gain.setTargetAtTime(want ? vol * 0.5 : 0, ctx.currentTime, want ? 1.4 : 0.6);
      }
      if (want) startScheduler();
    } catch (e) { /* aman */ }
  }

  function toggleMusic() {
    const s = st(); s.musicOn = !s.musicOn; Store.saveSettings(s); applyMusic();
    if (s.musicOn && ctx && ctx.state === 'suspended' && ctx.resume) ctx.resume();
    return s.musicOn;
  }
  function toggleSfx() {
    const s = st(); s.sfxOn = !s.sfxOn; Store.saveSettings(s);
    return s.sfxOn;
  }

  document.addEventListener('visibilitychange', () => {
    /* jeda musik saat tab tersembunyi agar hemat baterai chromebook */
    applyMusic();
  });

  return { unlock, play, toggleMusic, toggleSfx, applyMusic,
    /* Revisi 19: dipakai slider volume efek suara di popover pengaturan */
    setSfxVolume(v) {
      if (sfxGain && ctx) sfxGain.gain.value = Math.max(0, Math.min(1, v));
    } };
})();
