/* ============================================================
   OTABUMI 3D — invlist.js
   DAFTAR PENYELIDIKAN — inti model pembelajaran stasiun rotasi.
   Setiap stasiun memiliki tiga misi; tiap
   eksperimen = SOAL + EKSPERIMEN yang harus dilakukan siswa
   untuk mengetahui jawabannya ("lakukan eksperimen untuk
   mengetahui…"). Alur tiap eksperimen:
   1. Langkah eksperimen dilakukan di lab 3D (dideteksi otomatis,
      ceklis langkah menyala hijau satu per satu).
   2. Setelah SEMUA langkah selesai → soal terbuka.
   3. Jawaban benar → eksperimen SELESAI (lencana hijau),
      kartu berikutnya terbuka otomatis.
   Hanya SATU kartu terbuka pada satu waktu — panel tetap ringkas,
   dan opts.onOpen(i) memberi tahu stasiun untuk menampilkan
   info + kontrol yang relevan saja (kontekstual per eksperimen).
   Semua eksperimen selesai → misi stasiun tuntas.
   Progres tersimpan otomatis (localStorage) per eksperimen.
   ============================================================ */
'use strict';

const InvList = (() => {

  /* Registry stasiun → definisi (untuk ringkasan jurnal JSON) */
  const REG = {};

  /* ---------- simpan / muat progres per eksperimen ---------- */
  function loadSaved(stId, total) {
    const prog = Store.getProgress();
    const inv = prog[stId] && prog[stId].inv;
    /* Jika struktur jumlah eksperimen berubah (versi lama 5 menjadi 2),
       jangan memetakan progres lama ke eksperimen baru yang berbeda. */
    const compatible = !!(inv && inv.v === 6 && Array.isArray(inv.exp) && Array.isArray(inv.ans)
      && inv.exp.length === total && inv.ans.length === total);
    if ((!inv || inv.v !== 6) && prog[stId].done) {
      /* Migrasi dari Revisi 5: status lama dapat terbentuk otomatis dari flag
         pengamatan lintas misi, jadi mulai ulang progres stasiun ini agar valid. */
      prog[stId].done = false;
      prog[stId].inv = { v: 6, exp: Array(total).fill(false), ans: Array(total).fill(false) };
      Store.saveProgress(prog);
    }
    const exp = [], ans = [];
    for (let i = 0; i < total; i++) {
      exp.push(!!(compatible && inv.exp[i]));
      ans.push(!!(compatible && inv.ans[i]));
    }
    return { exp, ans };
  }
  function persist(stId, st) {
    const prog = Store.getProgress();
    prog[stId].inv = { v: 6, exp: st.exp.slice(), ans: st.ans.slice() };
    Store.saveProgress(prog);
  }

  /* ---------- Revisi 13: kontrol inline generik pada langkah ----------
     Menggantikan slider kartu Pengendali yang dihapus. */
  const STEP_CONTROLS = {
    speed: { min: 3, max: 96, step: 0.5, value: 24,
      label: 'Waktu untuk satu kali rotasi: <output class="step-out" data-out="speed">24 jam</output>',
      help: 'Bumi sebenarnya berotasi sekitar 24 jam. Geser untuk mempercepat atau memperlambat simulasi.' },
    moonrot: { min: 0, max: 2, step: 0.05, value: 0.35,
      label: 'Kecepatan rotasi Bulan (putar pada poros): <output class="step-out" data-out="moonrot">0,35x</output>',
      help: 'Atur kecepatan putar poros Bulan. Pada 1,00x kecepatan rotasi sama dengan revolusi, sehingga sisi Bulan yang sama selalu menghadap Bumi (rotasi terkunci).' },
    /* Revisi 17: penggeser kecepatan revolusi Bulan */
    moonrev: { min: 0.25, max: 3, step: 0.05, value: 1,
      label: 'Kecepatan revolusi Bulan: <output class="step-out" data-out="moonrev">1,00x · 1 putaran ≈ 21 dtk</output>',
      help: 'Geser ke kanan agar Bulan mengelilingi Bumi lebih cepat, ke kiri agar lebih lambat.' },
    moonorbit: { min: 0, max: 360, step: 1, value: 72,
      label: 'Posisi Bulan pada orbit: <output class="step-out" data-out="moonorbit">72°</output>',
      help: 'Geser perlahan dan berhenti di beberapa posisi berbeda untuk mengamati bentuk Bulan yang terang.' },
    /* Revisi 16: slider percepat revolusi Bumi (Stasiun 2) */
    revspeed: { min: 1, max: 8, step: 1, value: 1,
      label: 'Percepat simulasi revolusi: <output class="step-out" data-out="revspeed">1x</output>',
      help: 'Geser ke kanan untuk mempercepat putaran Bumi mengelilingi Matahari (1 tahun tetap = 1 putaran penuh).' }
  };
  /* Revisi 17: perbarui semua <output> sebuah kontrol (kontrol yang sama bisa
     muncul di lebih dari satu misi, mis. rotasi Bulan di Misi 1 dan Misi 2). */
  function setOut(kind, text, color) {
    document.querySelectorAll('.step-out[data-out="' + kind + '"]').forEach(o => {
      o.textContent = text;
      o.style.color = color || '';
    });
  }
  function setControlValue(kind, value) {
    document.querySelectorAll('.step-range[data-step-control="' + kind + '"]').forEach(r => { r.value = value; });
  }
  function renderStepControl(kind) {
    const c = STEP_CONTROLS[kind];
    if (!c) return '';
    return `<label class="step-control-label">${c.label}</label><input class="step-range" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}" data-step-control="${kind}"><small class="step-help">${c.help}</small>`;
  }

  /* ============================================================
     build(mountId, stId, INV, opts)
     INV: [{ tanya, langkah:[{f:'flagKey', t:'…'}], soal:[{q?,opts,correct,ex}] }]
     opts: { onProgress(n,total), onAllDone(), onOpen(i) }
     Mengembalikan controller: { update(flags), isExpDone(i), isAnswered(i),
     answeredCount(), total(), open(i), firstUnanswered() }
     ============================================================ */
  function build(mountId, stId, INV, opts = {}) {
    const mount = document.getElementById(mountId);
    if (!mount) return null;
    const total = INV.length;
    const saved = loadSaved(stId, total);
    const st = { exp: saved.exp.slice(), ans: saved.ans.slice() };
    const started = new Set();
    const actionDone = new Set(); /* langkah tombol selesai pada misi ini saja */
    st.exp.forEach((v, i) => { if (v || st.ans[i]) started.add(i); });
    let activeIndex = -1;
    const solved = new Set();          /* kunci "i:k" soal yang benar sesi ini */
    let allDoneFired = st.ans.every(Boolean);

    REG[stId] = INV;

    /* ---------- render kerangka ---------- */
    /* Revisi 13 (Q4): misi dalam satu stasiun BERURUTAN — kartu P(n)
       terkunci sampai misi P(n-1) selesai (jawaban benar). */
    const isLocked = i => i > 0 && !st.ans[i - 1];
    mount.innerHTML = INV.map((it, i) => `
      <div class="inv${isLocked(i) ? ' locked' : ''}" id="inv_${stId}_${i}">
        <button class="inv-head" type="button" id="invh_${stId}_${i}" aria-expanded="false">
          <span class="inv-n">P${i + 1}</span>
          <span class="inv-t">${it.tanya}${isLocked(i) ? `<em class="inv-lock-note">${iconSVG('lock', 13)} Selesaikan Misi ${i} dulu</em>` : ''}</span>
          <span class="inv-badge" id="invb_${stId}_${i}">${isLocked(i) ? 'TERKUNCI' : 'MISI'}</span>
          <span class="inv-chv">${iconSVG('chevD', 16)}</span>
        </button>
        <div class="inv-body" id="invbd_${stId}_${i}">
          <div class="inv-intro">
            <div class="inv-objective"><b>Tujuan misi</b><span>${it.tujuan || it.tanya}</span></div>
            <button class="btn primary wide inv-start" type="button" data-start="${i}">${iconSVG('play', 15)} Mulai Eksperimen</button>
          </div>
          <div class="inv-activity">
            <div class="inv-do">
              <div class="inv-do-h">${iconSVG('flask', 15)} <span>LAKUKAN EKSPERIMEN INI DI LAB:</span></div>
              <ul class="inv-steps">
                ${it.langkah.map((s, j) => `
                  <li id="st_${stId}_${i}_${j}">${iconSVG('target', 15)}<div class="step-content"><span>${s.t}</span><em class="step-lock-note">${iconSVG('lock', 12)} Selesaikan kegiatan sebelumnya dulu</em>${s.action ? `<button type="button" class="btn small step-action" data-action="${s.action}" data-step="${j}">${iconSVG('play', 14)}<span>${s.actionLabel || 'Lakukan aktivitas'}</span></button>` : ''}${s.action2 ? `<button type="button" class="btn small step-action step-action-secondary" data-action="${s.action2}" data-step="${j}">${iconSVG('pause', 14)}<span>${s.action2Label || 'Lakukan aktivitas'}</span></button>` : ''}${s.control ? renderStepControl(s.control) : ''}</div></li>`).join('')}
              </ul>
            </div>
            <div class="inv-q" id="invq_${stId}_${i}"></div>
          </div>
        </div>
      </div>`).join('');

    const el = id => document.getElementById(id);

    /* ---------- Revisi 17: kegiatan BERURUTAN ----------
       Kegiatan ke-(j+1) baru aktif jika kegiatan sebelumnya sudah selesai
       (ditandai hijau). Misi yang sudah tuntas dibuka seluruhnya. */
    function stepLocked(i, j) {
      if (st.exp[i] || st.ans[i]) return false;
      for (let k = 0; k < j; k++) {
        const prev = el(`st_${stId}_${i}_${k}`);
        if (!prev || !prev.classList.contains('ok')) return true;
      }
      return false;
    }
    function refreshStepLocks(i) {
      if (!INV[i]) return;
      INV[i].langkah.forEach((_, j) => {
        const li = el(`st_${stId}_${i}_${j}`);
        if (!li) return;
        const lock = stepLocked(i, j);
        li.classList.toggle('step-locked', lock);
        li.querySelectorAll('button.step-action, input.step-range').forEach(x => {
          x.disabled = lock;
          x.setAttribute('aria-disabled', lock ? 'true' : 'false');
        });
      });
    }

    /* Revisi 13: kartu Pengendali dihapus seluruhnya — kontrol yang
       diperlukan kini menjadi bagian langkah misi (data-step-control),
       status ringkas tampil di HUD atas-tengah layar stasiun. */

    /* Acak posisi jawaban benar secara deterministik per misi/soal,
       agar kunci tidak selalu berada pada pilihan A. */
    function optionOrder(Q, i, k) {
      const n = Q.opts.length;
      const order = Array.from({ length: n }, (_, x) => x);
      const target = (i + k + 1) % n;
      const correct = order.splice(Q.correct, 1)[0];
      order.splice(target, 0, correct);
      return order;
    }

    function setOpen(i, on) {
      const card = el(`inv_${stId}_${i}`);
      if (!card) return;
      const wasOpen = card.classList.contains('open');
      card.classList.toggle('open', on !== false);
      const h = el(`invh_${stId}_${i}`);
      if (h) h.setAttribute('aria-expanded', on !== false ? 'true' : 'false');
      /* saat sebuah kartu dibuka: lipat kartu lain + beri tahu stasiun
         (menampilkan info & kontrol yang relevan saja) */
      if (on === false && activeIndex === i) activeIndex = -1;
      if (on !== false && !wasOpen) {
        activeIndex = i;
        INV.forEach((_, j) => {
          if (j === i) return;
          const c = el(`inv_${stId}_${j}`);
          if (c) c.classList.remove('open');
          const hj = el(`invh_${stId}_${j}`);
          if (hj) hj.setAttribute('aria-expanded', 'false');
        });
        if (opts.onOpen) opts.onOpen(i);
        /* Revisi 20: narasi pengantar misi diputar OTOMATIS saat kartu misi
           dibuka — "Misi ... Klik Mulai Eksperimen untuk mengetahui
           jawabannya!". Hanya untuk misi yang belum dimulai; kartu yang
           sudah dikerjaki/selesai tidak diulang narasinya — narasi
           sebelumnya dihentikan (berganti halaman). */
        if (!st.ans[i] && !started.has(i)) Narasi.play('s' + stId[1] + '_m' + (i + 1));
        /* Revisi 21: misi yang sedang dikerjakan dibuka lagi — putar
           narasi kegiatan aktif (kegiatan berikutnya yang belum selesai). */
        else if (!st.ans[i] && !st.exp[i] && started.has(i)) playStepNarasi(i, firstOpenStep(i));
        else Narasi.stop();
      }
      if (on !== false) refreshStepLocks(i);
    }
    /* ---------- Revisi 21: NARASI SETIAP KEGIATAN ----------
       Saat eksperimen diklik (Mulai Eksperimen), kegiatan muncul
       langsung dan narasi kegiatan PERTAMA otomatis berbunyi;
       setiap kegiatan berikutnya berbunyi begitu kegiatan sebelumnya
       selesai (kegiatannya terbuka). Berkas: sN_mK_aL (28 kegiatan). */
    function firstOpenStep(i) {
      if (!INV[i]) return -1;
      for (let j = 0; j < INV[i].langkah.length; j++) {
        const li = el(`st_${stId}_${i}_${j}`);
        if (!li || !li.classList.contains('ok')) return j;
      }
      return -1;
    }
    function playStepNarasi(i, j) {
      if (j < 0 || !INV[i] || !INV[i].langkah[j]) return;
      Narasi.play('s' + stId[1] + '_m' + (i + 1) + '_a' + (j + 1));
    }

    function nextOpen(from) {
      for (let i = from + 1; i < total; i++) if (!st.ans[i]) return i;
      for (let i = 0; i < total; i++) if (!st.ans[i]) return i;
      return -1;
    }

    /* Popup kesimpulan setelah satu misi (eksperimen + soal) tuntas.
       Siswa menentukan sendiri kapan melanjutkan ke misi berikutnya.
       Revisi 19: narasi kesimpulan misi diputar otomatis (Narasi.play). */
    function showMissionComplete(i) {
      const root = document.getElementById('modalRoot');
      if (!root) return;
      const next = nextOpen(i);
      const finalMission = st.ans.every(Boolean);
      const it = INV[i];
      const conclusion = it.kesimpulan || (it.soal || []).map(q => q.ex).filter(Boolean).join(' ')
        || 'Kamu telah menyelesaikan pengamatan dan menjawab pertanyaan dengan benar.';
      root.innerHTML = `
        <div class="modal misi-modal mission-complete-modal">
          <div class="misi-tag green">${iconSVG('check', 18)} MISI SELESAI</div>
          <h3>${it.tanya}</h3>
          <p class="misi-sub">Hebat, Peneliti Muda! Eksperimen dan pertanyaan misi ini sudah kamu selesaikan.</p>
          <div class="tujuan-box">${iconSVG('bulb', 20)}<span><b>Kesimpulan misi</b><br>${conclusion}</span></div>
          <div class="modal-actions">
            <button class="btn ghost narasi-btn" id="missionNarasi" type="button">${iconSVG('speaker', 16)}<span>Putar Ulang Narasi Kesimpulan</span></button>
            <button class="btn primary" id="missionContinue">${iconSVG(finalMission ? 'check' : 'chevR', 17)}<span>${finalMission ? 'Selesaikan Stasiun' : 'Misi Berikutnya'}</span></button>
          </div>
        </div>`;
      root.classList.add('open');
      root.setAttribute('aria-hidden', 'false');
      /* Revisi 19: narasi kesimpulan misi — key sX_mN_kesimpulan */
      const stN = stId[1];
      const narasiKey = 's' + stN + '_m' + (i + 1) + '_kesimpulan';
      Narasi.play(narasiKey);
      const nb = root.querySelector('#missionNarasi');
      if (nb) nb.addEventListener('click', () => { AudioSys.play('click'); Narasi.replay(); });
      const go = root.querySelector('#missionContinue');
      if (go) go.addEventListener('click', () => {
        AudioSys.play('click');
        if (typeof Panels !== 'undefined' && Panels.closeModal) Panels.closeModal();
        else { root.classList.remove('open'); root.setAttribute('aria-hidden', 'true'); root.innerHTML = ''; }
        if (finalMission) {
          if (!allDoneFired) allDoneFired = true;
          if (opts.onAllDone) opts.onAllDone();
        } else if (next >= 0) {
          setOpen(i, false);
          setOpen(next, true);
        }
      });
    }

    /* ---------- kartu: lencana status ---------- */
    function refreshItem(i) {
      const card = el(`inv_${stId}_${i}`);
      const badge = el(`invb_${stId}_${i}`);
      if (!card || !badge) return;
      /* Revisi 13: misi berikutnya yang belum terbuka tetap berlencana
         TERKUNCI sampai misi sebelumnya selesai. */
      if (i > 0 && !st.ans[i - 1]) {
        card.classList.add('locked');
        badge.textContent = 'TERKUNCI';
        badge.className = 'inv-badge';
        return;
      }
      card.classList.remove('locked');
      if (st.ans[i]) {
        card.classList.add('done');
        card.classList.remove('exp');
        badge.textContent = 'SELESAI';
        badge.className = 'inv-badge ok';
      } else if (st.exp[i]) {
        card.classList.add('exp');
        badge.textContent = 'JAWAB SOAL';
        badge.className = 'inv-badge go';
      } else {
        card.classList.remove('exp');
        badge.textContent = 'EKSPERIMEN';
        badge.className = 'inv-badge';
      }
    }

    /* ---------- area soal ---------- */
    function renderQuiz(i) {
      const box = el(`invq_${stId}_${i}`);
      if (!box) return;
      const it = INV[i];

      if (st.ans[i]) {
        /* tampilan selesai: jawaban benar + penjelasan */
        box.innerHTML = it.soal.map((Q, k) => `
          <div class="quiz-q done">
            ${it.soal.length > 1 || (Q.q && Q.q !== it.tanya)
              ? `<div class="q-t"><span class="q-n">${k + 1}</span><span>${Q.q || ''}</span>${iconSVG('check', 17)}</div>`
              : `<div class="q-t"><span class="q-n">${iconSVG('check', 14)}</span><span>Jawabanmu benar:</span></div>`}
            ${optionOrder(Q, i, k).map((oi, pos) => `
              <div class="opt${oi === Q.correct ? ' right' : ''}">
                <span class="ob">${'ABCDE'[pos] || pos + 1}</span><span>${Q.opts[oi]}</span>
              </div>`).join('')}
            <div class="q-ex">${iconSVG('bulb', 14)} ${Q.ex}</div>
          </div>`).join('');
        return;
      }

      if (!started.has(i)) {
        box.innerHTML = `<div class="inv-lockq">${iconSVG('info', 16)}<span>Mulai eksperimen terlebih dahulu. Setelah langkah pengamatan selesai, pertanyaan akan terbuka.</span></div>`;
        return;
      }
      if (!st.exp[i]) {
        box.innerHTML = `
          <div class="inv-lockq">${iconSVG('lock', 16)}
            <span>Soal misi ${i + 1} masih terkunci. Selesaikan langkah pengamatan di atas terlebih dahulu.</span>
          </div>`;
        return;
      }

      box.innerHTML = it.soal.map((Q, k) => `
        <div class="quiz-q" id="invq_${stId}_${i}_${k}">
          ${(it.soal.length > 1 || (Q.q && Q.q !== it.tanya))
            ? `<div class="q-t"><span class="q-n">${k + 1}</span><span>${Q.q}</span></div>`
            : ''}
          ${optionOrder(Q, i, k).map((oi, pos) => `
            <button class="opt" data-i="${i}" data-k="${k}" data-o="${oi}" type="button">
              <span class="ob">${'ABCDE'[pos] || pos + 1}</span><span>${Q.opts[oi]}</span>
            </button>`).join('')}
          <div class="q-ex">${iconSVG('bulb', 14)} ${Q.ex}</div>
        </div>`).join('');
    }

    /* ---------- kontrol aktivitas di setiap langkah ---------- */
    mount.addEventListener('input', e => {
      const control = e.target.closest('[data-step-control]');
      if (!control || !mount.contains(control)) return;
      if (opts.onControl) opts.onControl(control.dataset.stepControl, +control.value);
    });

    /* ---------- API: tandai tombol langkah selesai dari luar ----------
       Revisi 14 (Q5): dipakai bila satu tombol membuka tampilan yang juga
       menjadi tujuan tombol langkah lain (mis. perbandingan jam membuka peta
       zona otomatis — kedua langkah dianggap dikerjakan). */
    function markActionDone(action) {
      INV.forEach((it, i) => {
        if (i !== activeIndex) return;
        (it.langkah || []).forEach((st, j) => {
          [st.action, st.action2].forEach(a => {
            if (a !== action) return;
            actionDone.add(i + ':' + j + ':' + a);
            const li = el(`st_${stId}_${i}_${j}`);
            if (li && stepActionsDone(st, i, j, opts.getFlags ? opts.getFlags() : {})) markStepDone(li);
          });
        });
        refreshStepLocks(i);
      });
    }

    /* ---------- klik opsi jawaban (delegasi) ---------- */
    mount.addEventListener('click', e => {
      const startBtn = e.target.closest('.inv-start');
      if (startBtn && mount.contains(startBtn)) {
        const i = +startBtn.dataset.start;
        if (i > 0 && !st.ans[i - 1]) {   /* Revisi 13: misi berurutan */
          AudioSys.play('wrong');
          return;
        }
        started.add(i);
        const card = el(`inv_${stId}_${i}`);
        if (card) card.classList.add('started');
        AudioSys.play('click');
        /* Revisi 21: kegiatan muncul langsung saat eksperimen diklik —
           narasi pengantar misi diganti narasi kegiatan PERTAMA. */
        playStepNarasi(i, 0);
        if (opts.onStart) opts.onStart(i);
        if (opts.getFlags) update(opts.getFlags());
        refreshStepLocks(i);
        return;
      }
      const actionBtn = e.target.closest('.step-action');
      if (actionBtn && mount.contains(actionBtn)) {
        if (actionBtn.disabled || actionBtn.closest('li').classList.contains('step-locked')) {
          AudioSys.play('wrong');
          return;
        }
        const i = +actionBtn.closest('.inv').id.split('_').pop();
        const j = +actionBtn.dataset.step;
        const key = i + ':' + j + ':' + actionBtn.dataset.action;
        actionBtn.classList.add('green');
        const delay = ['flag-toggle', 'solar-mode'].includes(actionBtn.dataset.action) ? 5000 : 0;
        if (opts.onAction) opts.onAction(actionBtn.dataset.action, i);
        AudioSys.play('click');
        const finish = () => {
          actionDone.add(key);
          const li = el(`st_${stId}_${i}_${j}`);
          if (stepActionsDone(INV[i].langkah[j], i, j, opts.getFlags ? opts.getFlags() : {})) {
            markStepDone(li);
          } else if (!li.classList.contains('ok')) {
            /* Revisi 10: tombol sudah diklik tetapi pengamatan belum cukup —
               beri umpan balik agar siswa tahu apa yang harus diamati. */
            const stepDef = INV[i].langkah[j];
            li.classList.add('watching');
            setTimeout(() => li.classList.remove('watching'), 2400);
            void stepDef;   /* Revisi 15: toast "Aktivitas dijalankan — terus amati" dihapus */
          }
          update(opts.getFlags ? opts.getFlags() : {});
        };
        if (delay) setTimeout(finish, delay); else finish();
        return;
      }
      const btn = e.target.closest('.opt');
      if (!btn || !mount.contains(btn) || btn.tagName !== 'BUTTON') return;
      const i = +btn.dataset.i, k = +btn.dataset.k, oi = +btn.dataset.o;
      if (st.ans[i]) return;
      const key = i + ':' + k;
      if (solved.has(key)) return;

      const Q = INV[i].soal[k];
      const qEl = el(`invq_${stId}_${i}_${k}`);
      if (!qEl) return;

      if (oi === Q.correct) {
        solved.add(key);
        qEl.classList.add('done');
        qEl.querySelectorAll('.opt').forEach(b => { if (+b.dataset.o === Q.correct) b.classList.add('right'); });
        qEl.querySelectorAll('.opt').forEach(b => { b.disabled = true; });
        AudioSys.play('correct');
        Journal.log(stId, 'Jawaban benar', `P${i + 1} soal ${k + 1}: ${Q.opts[Q.correct]}`);

        if (INV[i].soal.every((_, kk) => solved.has(i + ':' + kk))) {
          st.ans[i] = true;
          persist(stId, st);
          refreshItem(i);
          renderQuiz(i);
          refreshProgress();
          Journal.log(stId, 'Eksperimen ' + (i + 1) + ' SELESAI', INV[i].tanya);

          if (st.ans.every(Boolean)) allDoneFired = true;
          refreshLocks();          /* Revisi 13: buka kunci misi berikutnya */
          /* Revisi 20: jangan langsung menampilkan popup MISI SELESAI —
             putar dulu narasi "Jawabanmu betul!", popup baru muncul
             setelah narasinya selesai. */
          let completeShown = false;
          const showComplete = () => {
            if (completeShown) return;
            completeShown = true;
            showMissionComplete(i);
          };
          Narasi.play('p32_benar', showComplete);
          setTimeout(showComplete, 6000);   /* jaring pengaman bila audio gagal */
        }
      } else {
        btn.classList.add('shake');
        setTimeout(() => btn.classList.remove('shake'), 500);
        AudioSys.play('wrong');
      }
    });

    /* ---------- buka/tutup akordeon (Revisi 13: berurutan) ---------- */
    function refreshLocks() {
      INV.forEach((_, i) => {
        const card = el(`inv_${stId}_${i}`);
        const badge = el(`invb_${stId}_${i}`);
        const head = el(`invh_${stId}_${i}`);
        const locked = i > 0 && !st.ans[i - 1];
        if (!card || !badge) return;
        card.classList.toggle('locked', locked);
        if (locked && !st.ans[i]) {
          badge.textContent = 'TERKUNCI';
          badge.className = 'inv-badge';
        } else if (!st.ans[i] && badge.textContent === 'TERKUNCI') {
          badge.textContent = st.exp[i] ? 'JAWAB SOAL' : 'EKSPERIMEN';
        }
        /* buka ulang catatan kunci pada judul */
        const t = head && head.querySelector('.inv-t');
        if (t) {
          const base = INV[i].tanya;
          if (locked && !t.querySelector('.inv-lock-note')) {
            t.innerHTML = base + `<em class="inv-lock-note">${iconSVG('lock', 13)} Selesaikan Misi ${i} dulu</em>`;
          } else if (!locked && t.querySelector('.inv-lock-note')) {
            t.innerHTML = base;
          }
        }
      });
    }
    INV.forEach((_, i) => {
      const head = el(`invh_${stId}_${i}`);
      if (head) head.addEventListener('click', () => {
        const locked = i > 0 && !st.ans[i - 1];
        if (locked) {
          AudioSys.play('wrong');
          if (typeof App !== 'undefined' && App.toast) {
            App.toast(`Misi ${i + 1} masih terkunci — selesaikan Misi ${i} terlebih dahulu, ya!`, 'info');
          }
          return;
        }
        AudioSys.play('flip');
        const card = el(`inv_${stId}_${i}`);
        const willOpen = !card.classList.contains('open');
        setOpen(i, willOpen);
      });
    });

    /* ---------- progres ---------- */
    function refreshProgress() {
      const n = st.ans.filter(Boolean).length;
      const bar = el(stId + 'InvFill');
      if (bar) bar.style.width = (n / total * 100) + '%';
      const cnt = el(stId + 'InvCount');
      if (cnt) {
        cnt.textContent = n + '/' + total;
        cnt.classList.toggle('ok', n === total);
      }
      if (opts.onProgress) opts.onProgress(n, total);
    }

    function markStepDone(li) {
      if (!li) return;
      const wasDone = li.classList.contains('ok');
      li.classList.add('ok');
      const marker = li.querySelector('.ic');
      if (marker && !wasDone) marker.outerHTML = iconSVG('check', 15);
      /* Revisi 21: satu kegiatan baru saja selesai → kegiatan BERIKUTNYA
         terbuka; putar narasinya. (Kegiatan terakhir → -1, narasi soal
         diputar oleh update(); misi tuntas/terkunci tidak bersuara.) */
      if (!wasDone && li.id && li.id.indexOf('st_') === 0) {
        const p = li.id.split('_');          /* st_s1_0_2 */
        const mi = +p[2];
        if (!isNaN(mi) && mi === activeIndex && started.has(mi)
            && !st.exp[mi] && !st.ans[mi]) {
          playStepNarasi(mi, firstOpenStep(mi));
        }
      }
    }

    function stepActionsDone(step, i, j, flags) {
      /* Revisi 10 — klik tombol aktivitas SAJA tidak cukup: langkah baru
         tuntas jika tombolnya pernah diklik DAN bukti pengamatan (flag
         live dari modul stasiun) terpenuhi. Flag diambil dari kunci s.f
         pada langkah tersebut; bila langkah tidak punya kunci flag,
         klik tombol saja sudah cukup. */
      const bukti = step.f ? !!(flags && flags[step.f]) : true;
      const first = !step.action || (actionDone.has(i + ':' + j + ':' + step.action) && bukti);
      const second = !step.action2 || actionDone.has(i + ':' + j + ':' + step.action2);
      return first && second;
    }

    /* ---------- pembaruan langkah eksperimen ----------
       flags: objek boolean dari modul stasiun (deteksi live). */
    function update(flags) {
      let berubah = false;
      INV.forEach((it, i) => {
        if (!started.has(i) || activeIndex !== i) return;
        it.langkah.forEach((s, j) => {
          const li = el(`st_${stId}_${i}_${j}`);
          const selesai = s.action ? stepActionsDone(s, i, j, flags) : !!flags[s.f];
          if (li && (st.exp[i] || selesai)) markStepDone(li);
        });
        if (!st.exp[i] && it.langkah.every((s, j) => s.action ? stepActionsDone(s, i, j, flags) : !!flags[s.f])) {
          st.exp[i] = true;
          berubah = true;
          persist(stId, st);
          refreshItem(i);
          renderQuiz(i);
          setOpen(i);
          AudioSys.play('star');
          Journal.log(stId, 'Eksperimen P' + (i + 1) + ' selesai', 'Semua langkah eksperimen dilakukan');
          /* Revisi 20: saat pilihan jawaban soal muncul, narasi mengajak
             menjawab — "Sekarang, setelah melakukan eksperimen, saatnya
             menjawab pertanyaannya: ... Pilih satu jawaban dari tiga pilihan!" */
          Narasi.play('s' + stId[1] + '_m' + (i + 1) + '_soal');
        }
        refreshStepLocks(i);
      });
      if (berubah) refreshProgress();
    }

    /* ---------- render awal ---------- */
    INV.forEach((_, i) => {
      refreshItem(i);
      renderQuiz(i);
      if (started.has(i)) {
        const card = el(`inv_${stId}_${i}`);
        if (card) card.classList.add('started');
      }
      if (st.exp[i]) {
        INV[i].langkah.forEach((step, j) => {
          if (step.action) actionDone.add(i + ':' + j + ':' + step.action);
          if (step.action2) actionDone.add(i + ':' + j + ':' + step.action2);
          const ab = mount.querySelector(`#inv_${stId}_${i} .step-action[data-step=\"${j}\"]`);
          if (ab) ab.classList.add('green');
          const li = el(`st_${stId}_${i}_${j}`);
          markStepDone(li);
        });
      }
    });
    INV.forEach((_, i) => refreshStepLocks(i));
    /* semua item terlipat dulu — biar panel ringkas; siswa mengeklik
       sendiri eksperimen yang mau dikerjakan (badge menunjukkan status) */
    refreshProgress();

    return {
      update,
      open: setOpen,
      markActionDone,
      isExpDone: i => !!st.exp[i],
      isAnswered: i => !!st.ans[i],
      answeredCount: () => st.ans.filter(Boolean).length,
      total: () => total,
      firstUnanswered: () => {
        for (let i = 0; i < total; i++) if (!st.ans[i]) return i;
        return -1;
      }
    };
  }

  /* ---------- ringkasan untuk jurnal JSON (Kapal Induk) ---------- */
  function summary() {
    const out = {};
    const prog = Store.getProgress();
    for (const stId in REG) {
      const inv = (prog[stId] && prog[stId].inv) || { exp: [], ans: [] };
      out[stId] = REG[stId].map((it, i) => ({
        eksperimen: it.tanya,
        eksperimen: !!(inv.exp && inv.exp[i]) ? 'SELESAI' : 'BELUM',
        soal: !!(inv.ans && inv.ans[i]) ? 'BENAR' : 'BELUM'
      }));
    }
    return out;
  }

  return { build, summary, setOut, setControlValue };
})();
