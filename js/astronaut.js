/* ============================================================
   OTABUMI 3D — astronaut.js
   Karakter Astronot 3D dibangun dari primitif Three.js: helm +
   visor, tubuh dengan tanda oranye, jetpack dengan api pendorong
   yang menyala saat terbang, tangan & kaki mengapung.
   Animasi: melayang (bob), melambai, api menyar, condong saat terbang.
   ============================================================ */
'use strict';

/* Membangun astronot. Opsi: { scale }
   Mengembalikan { group, setThrust, setWave, update, lookAtDir } */
function buildAstronaut(opts = {}) {
  const S = opts.scale || 1;

  const suitMat = new THREE.MeshPhongMaterial({ color: 0xf2f5fa, shininess: 18 });
  const suitDark = new THREE.MeshPhongMaterial({ color: 0xd4dbe6, shininess: 12 });
  const accentMat = new THREE.MeshPhongMaterial({ color: 0xff8b2e, shininess: 26 });
  const grayMat = new THREE.MeshPhongMaterial({ color: 0x9aa7b8, shininess: 30 });
  /* Revisi 13: kaca visor lebih realistis — gradasi pantulan langit &
     kilau bintang dibuat sebagai tekstur kecil (tanpa aset luar). */
  function makeVisorTexture() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    const c = cv.getContext('2d');
    const grad = c.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#9fd8ff');
    grad.addColorStop(0.42, '#1d4e86');
    grad.addColorStop(0.72, '#0a1f3d');
    grad.addColorStop(1, '#061528');
    c.fillStyle = grad; c.fillRect(0, 0, 256, 128);
    /* kilau bintang pantulan */
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * 256, y = Math.random() * 60;
      const r = Math.random() * 1.6 + 0.4;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    /* sapuan cahaya diagonal */
    const sweep = c.createLinearGradient(0, 0, 256, 128);
    sweep.addColorStop(0, 'rgba(255,255,255,0)');
    sweep.addColorStop(0.5, 'rgba(255,255,255,.16)');
    sweep.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sweep; c.fillRect(0, 0, 256, 128);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  const visorMat = new THREE.MeshPhongMaterial({
    map: makeVisorTexture(),
    color: 0xffffff, shininess: 160, specular: new THREE.Color(0xcfe9ff)
  });
  const glassGlowMat = new THREE.MeshBasicMaterial({
    color: 0x66d9ff, transparent: true, opacity: 0.22,
    blending: THREE.AdditiveBlending, depthWrite: false
  });

  const g = new THREE.Group();

  /* ---------- Tubuh ---------- */
  const body = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(9.4, 8.2, 17, 20), suitMat);
  body.add(torso);
  /* sabuk oranye */
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(9.9, 9.9, 3.4, 20), accentMat);
  belt.position.y = -6.6;
  body.add(belt);
  /* panel dada berkedip */
  const chest = new THREE.Mesh(new THREE.BoxGeometry(8.6, 6.2, 2.6), grayMat);
  chest.position.set(0, 2.2, 7.2);
  body.add(chest);
  const chestLight = new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x39ff9e })
  );
  chestLight.position.set(-2.2, 2.2, 8.7);
  body.add(chestLight);

  /* ---------- Helm ---------- */
  const head = new THREE.Group();
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(8.6, 26, 20), suitMat);
  head.add(helmet);
  /* visor: bola sedikit lebih besar dipotong ke depan */
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(7.4, 26, 18, Math.PI * 1.28, Math.PI * 0.72, Math.PI * 0.16, Math.PI * 0.68),
    visorMat
  );
  visor.rotation.y = -Math.PI / 2; /* menghadap +Z */
  visor.position.set(0, 0.4, 1.6);
  head.add(visor);
  /* kilau kaca tipis */
  const visorGlass = visor.clone();
  visorGlass.material = glassGlowMat;
  visorGlass.scale.setScalar(1.02);
  head.add(visorGlass);
  /* Revisi 15: lapisan KACA bening mengilap di depan visor — memantulkan
     cahaya seperti helm astronot sungguhan; ditambah dua kilau putih. */
  const crystalMat = new THREE.MeshPhongMaterial({
    color: 0x9fd8ff, transparent: true, opacity: 0.30,
    shininess: 320, specular: new THREE.Color(0xffffff),
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const visorCrystal = new THREE.Mesh(
    new THREE.SphereGeometry(7.62, 26, 18, Math.PI * 1.30, Math.PI * 0.66, Math.PI * 0.20, Math.PI * 0.62),
    crystalMat
  );
  visorCrystal.rotation.y = -Math.PI / 2;
  visorCrystal.position.set(0, 0.4, 1.7);
  head.add(visorCrystal);
  for (const gl of [-1.9, 1.6]) {
    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    );
    glint.scale.set(1.7, 0.55, 0.8);
    glint.position.set(gl, 2.6, 6.6);
    head.add(glint);
  }
  /* Revisi 13: bingkai visor (ring abu terang menonjol) */
  const visorFrame = new THREE.Mesh(
    new THREE.TorusGeometry(7.5, 0.7, 10, 28, Math.PI * 1.15),
    suitDark
  );
  visorFrame.rotation.y = -Math.PI / 2;
  visorFrame.rotation.x = Math.PI * 0.5;
  visorFrame.position.set(0, 0.4, 1.7);
  head.add(visorFrame);
  /* lampu samping helm (kiri & kanan) */
  for (const lx of [-1, 1]) {
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.25, 1.7, 10),
      new THREE.MeshPhongMaterial({ color: 0xf5f7fa, shininess: 60 })
    );
    lamp.rotation.z = Math.PI / 2;
    lamp.position.set(lx * 8.0, 1.2, 1.4);
    head.add(lamp);
    const lampGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff3c8 })
    );
    lampGlow.position.set(lx * 8.95, 1.2, 1.4);
    head.add(lampGlow);
    const lampLight = new THREE.PointLight(0xfff3c8, 0.55, 34);
    lampLight.position.set(lx * 9.6, 1.2, 1.4);
    head.add(lampLight);
  }
  /* leher */
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 4, 14), suitDark);
  neck.position.y = -9.6;
  head.add(neck);
  /* antena kecil */
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6.5, 8), grayMat);
  ant.position.set(4.2, 9.5, 0);
  head.add(ant);
  const antTip = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff5a5a })
  );
  antTip.position.set(4.2, 13, 0);
  head.add(antTip);
  head.position.set(0, 15.5, 0);
  body.add(head);

  /* ---------- Jetpack ---------- */
  const pack = new THREE.Group();
  const packBox = new THREE.Mesh(new THREE.BoxGeometry(13.5, 16.5, 7), grayMat);
  pack.add(packBox);
  const packTrim = new THREE.Mesh(new THREE.BoxGeometry(14.2, 3.2, 7.6), accentMat);
  packTrim.position.y = 5.4;
  pack.add(packTrim);
  /* Revisi 13: dua tabung oksigen + selang life-support ke helm */
  const tankMat = new THREE.MeshPhongMaterial({ color: 0xd9e2ee, shininess: 40 });
  const tankCapMat = new THREE.MeshPhongMaterial({ color: 0xff8b2e, shininess: 30 });
  for (const tx of [-1, 1]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 13.5, 14), tankMat);
    tank.position.set(tx * 4.1, 0.6, -3.4);
    pack.add(tank);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.3, 2.2, 12), tankCapMat);
    cap.position.set(tx * 4.1, 8.1, -3.4);
    pack.add(cap);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.75, 1.1, 14), accentMat);
    band.position.set(tx * 4.1, -2.6, -3.4);
    pack.add(band);
  }
  /* selang: kurva dari tabung kanan ke sisi helm kanan */
  const hosePts = [];
  for (let hh = 0; hh <= 10; hh++) {
    const u = hh / 10;
    hosePts.push(new THREE.Vector3(
      5.2 + Math.sin(u * Math.PI) * 3.4,
      2.2 + u * 12.5,
      -2.2 + u * 2.4
    ));
  }
  const hose = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hosePts), 24, 0.62, 8),
    suitDark
  );
  pack.add(hose);
  const thrusters = [];
  for (const sx of [-1, 1]) {
    const th = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.4, 8.5, 14), grayMat);
    th.position.set(sx * 5.4, -9.5, 0);
    pack.add(th);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.2, 2.4, 14), new THREE.MeshPhongMaterial({ color: 0x5b6a7d }));
    nozzle.position.set(sx * 5.4, -14.4, 0);
    pack.add(nozzle);

    /* api pendorong: kerucut oranye + lapisan cyan, animasi skala */
    const flameIn = new THREE.Mesh(
      new THREE.ConeGeometry(2.3, 10, 12),
      new THREE.MeshBasicMaterial({
        color: 0xffa62e, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    flameIn.rotation.x = Math.PI;
    flameIn.position.set(sx * 5.4, -20.6, 0);
    pack.add(flameIn);
    const flameOut = new THREE.Mesh(
      new THREE.ConeGeometry(3.7, 16.5, 12),
      new THREE.MeshBasicMaterial({
        color: 0x63e0ff, transparent: true, opacity: 0.5,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    flameOut.rotation.x = Math.PI;
    flameOut.position.set(sx * 5.4, -23.2, 0);
    pack.add(flameOut);
    /* cahaya api */
    const fl = new THREE.PointLight(0xffa62e, 0, 90);
    fl.position.set(sx * 5.4, -20, 0);
    pack.add(fl);
    thrusters.push({ flameIn, flameOut, light: fl });
  }
  pack.position.set(0, 1.2, -9.6);
  body.add(pack);

  /* ---------- Tangan & kaki ---------- */
  const HAS_CAPSULE = typeof THREE.CapsuleGeometry === 'function';
  function limb(len, r) {
    const grp = new THREE.Group();
    const geo = HAS_CAPSULE
      ? new THREE.CapsuleGeometry(r, len, 6, 12)
      : new THREE.CylinderGeometry(r, r, len + r * 2, 12);
    const upper = new THREE.Mesh(geo, suitMat);
    upper.position.y = -len / 2;
    grp.add(upper);
    return grp;
  }

  /* lengan kanan (melambai) & kiri */
  const armR = limb(11, 3.4);
  armR.position.set(-12.2, 8.6, 0);
  armR.rotation.z = 0.55;
  const armL = limb(11, 3.4);
  armL.position.set(12.2, 8.6, 0);
  armL.rotation.z = -0.42;
  body.add(armR, armL);
  /* Revisi 13: sarung tangan oranye dengan JARI terpisah agar tampak nyata */
  function gloveWithFingers(arm, side) {
    const palm = new THREE.Mesh(new THREE.SphereGeometry(3.5, 12, 10), accentMat);
    palm.scale.set(1, 0.82, 1);
    palm.position.y = -12.4;
    arm.add(palm);
    /* pergelangan abu */
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.2, 2.2, 12), grayMat);
    wrist.position.y = -10.9;
    arm.add(wrist);
    /* empat jari — Revisi 15: lebih tebal & panjang agar jelas dari jauh */
    const fingerMat = new THREE.MeshPhongMaterial({ color: 0xff8b2e, shininess: 18 });
    for (let fi = 0; fi < 4; fi++) {
      const f = new THREE.Mesh(
        HAS_CAPSULE ? new THREE.CapsuleGeometry(1.05, 3.0, 4, 8)
                    : new THREE.CylinderGeometry(1.05, 1.05, 3.8, 8),
        fingerMat
      );
      const spread = (fi - 1.5) * 1.35;
      f.position.set(side * (spread * 0.30), -15.1, spread * 0.62);
      f.rotation.z = side * 0.16;
      f.rotation.x = 0.38;
      arm.add(f);
    }
    /* Revisi 15: ibu jari terpisah menjungkit keluar */
    const thumb = new THREE.Mesh(
      HAS_CAPSULE ? new THREE.CapsuleGeometry(1.15, 2.4, 4, 8)
                  : new THREE.CylinderGeometry(1.15, 1.15, 3.2, 8),
      fingerMat
    );
    thumb.position.set(side * 1.9, -12.6, -1.6);
    thumb.rotation.z = side * 0.85;
    thumb.rotation.x = -0.25;
    arm.add(thumb);
  }
  gloveWithFingers(armR, -1);
  gloveWithFingers(armL, 1);

  const legL = limb(12, 3.9);
  legL.position.set(-4.6, -7.4, 0);
  legL.rotation.z = 0.16;
  const legR = limb(12, 3.9);
  legR.position.set(4.6, -7.4, 0);
  legR.rotation.z = -0.16;
  body.add(legL, legR);
  /* Revisi 13: sepatu bertumit + pelipat lutut */
  for (const leg of [legL, legR]) {
    const knee = new THREE.Mesh(new THREE.SphereGeometry(4.15, 12, 10), suitDark);
    knee.position.y = -6.3;
    leg.add(knee);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(4.3, 12, 10), accentMat);
    boot.position.y = -13.6;
    boot.scale.set(1, 0.72, 1.25);
    leg.add(boot);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.3, 6.4), grayMat);
    sole.position.set(0, -15.9, 0.7);
    leg.add(sole);
  }
  /* patch bendera Indonesia di lengan kiri */
  const patch = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.3, 0.4), new THREE.MeshPhongMaterial({ color: 0xffffff }));
  const patchTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 0.42), new THREE.MeshBasicMaterial({ color: 0xd03a4a }));
  patch.position.set(1.9, -7.6, 2.6); patch.rotation.z = 0.42;
  patchTop.position.set(0, 0.58, 0.02);
  patch.add(patchTop);
  armL.add(patch);

  g.add(body);
  g.scale.setScalar(S);

  /* ---------- Kondisi animasi ---------- */
  let thrust = 0;          /* 0..1 api pendorong */
  let thrustTarget = 0;
  let waveT = -1;         /* waktu melambai; <0 tidak melambai */
  let phase = Math.random() * Math.PI * 2;

  function setThrust(on) { thrustTarget = on ? 1 : 0; }
  function setWave() { waveT = 0; }

  /* Menghadap arah gerak (dunia), lembut. */
  const _dir = new THREE.Vector3();
  function lookAtDir(v, k) {
    if (!v || v.lengthSq() < 1e-6) return;
    _dir.copy(v).normalize();
    const want = Math.atan2(_dir.x, _dir.z);
    let d = want - g.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    g.rotation.y += d * (k == null ? 0.18 : k);
  }

  function update(dt, t) {
    /* api pendorong menyar-sinyar */
    thrust += (thrustTarget - thrust) * Math.min(1, dt * 7);
    for (const th of thrusters) {
      const flick = 0.82 + Math.sin(t * 31 + phase) * 0.12 + Math.random() * 0.08;
      const f = thrust * flick;
      th.flameIn.visible = th.flameOut.visible = f > 0.02;
      th.light.intensity = f * 1.6;
      th.flameIn.scale.set(0.7 + f * 0.5, (0.5 + f * 0.9) * flick, 0.7 + f * 0.5);
      th.flameOut.scale.set(0.7 + f * 0.4, (0.4 + f * 0.95) * flick, 0.7 + f * 0.4);
    }

    /* melayang naik-turup lembut */
    body.position.y = Math.sin(t * 1.3 + phase) * 1.6;
    body.rotation.z = Math.sin(t * 0.9 + phase) * 0.06;
    body.rotation.x = Math.sin(t * 0.7 + phase * 1.3) * 0.05;

    /* condong saat terbang */
    const lean = thrust * 0.22;
    body.rotation.x += lean;

    /* lampu dada berkedip */
    chestLight.material.color.setHSL(0.42, 1, 0.5 + 0.28 * Math.sin(t * 2.4));

    /* melambai 3 detik */
    if (waveT >= 0) {
      waveT += dt;
      armR.rotation.z = 2.45 + Math.sin(waveT * 9) * 0.35;
      if (waveT > 3) { armR.rotation.z = 0.55; waveT = -1; }
    } else {
      armR.rotation.z = 0.55 + Math.sin(t * 1.1 + phase) * 0.07;
      armL.rotation.z = -0.42 + Math.sin(t * 1.2 + phase + 1) * 0.07;
    }
    /* kaki mengapung */
    legL.rotation.x = Math.sin(t * 1.05 + phase) * 0.14;
    legR.rotation.x = -Math.sin(t * 1.05 + phase) * 0.14;
  }

  return { group: g, setThrust, setWave, update, lookAtDir };
}
