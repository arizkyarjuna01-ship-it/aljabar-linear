/* 10 minigame KOMPLEKS (interaktif, kanvas, animasi) */
var GAMES_COMPLEX = (function () {
  const { V, r2, cross2, matVec, isEigen, deg } = LA;
  const { intEigMatrix, rnd, nz, pick } = PROB;
  const { FX, canvas, grid, arrow, result } = CORE;

  // Kerangka ronde: header, panel kanvas, kontrol, dan pesan
  function frame(el, title, total) {
    el.innerHTML = `
      <div class="gm-head"><div class="gm-title">${title}</div>
        <div class="gm-stats"><span>🎮 <b data-r>1</b>/${total}</span><span>⭐ <b data-s>0</b></span></div></div>
      <div class="gm-progress"><div class="gm-bar" data-bar></div></div>
      <div class="card cg-card" data-stage></div>
      <div class="cg-ui" data-ui></div>
      <div class="cg-msg" data-msg></div>`;
    const q = (k) => el.querySelector(`[data-${k}]`);
    return {
      stage: q('stage'), ui: q('ui'), msg: q('msg'),
      hud(r, s) { q('r').textContent = r + 1; q('s').textContent = s; q('bar').style.width = Math.round((r / total) * 100) + '%'; },
      say(html, cls = '') { q('msg').innerHTML = `<div class="${cls}">${html}</div>`; },
    };
  }

  // Kerangka permainan berbasis ronde. def.round(F, win, lose) menyiapkan satu ronde.
  function roundGame(def) {
    return {
      ...def,
      tier: 'sedang',
      mount(el, ctx) {
        const total = def.rounds;
        const F = frame(el, def.title, total);
        let r = 0, s = 0, cleanup = null;
        const finish = () => {
          LB.recordGame({ gameId: def.id, score: s, bonus: Math.round(s / 4) });
          result(el, { title: 'Permainan selesai!', emoji: def.emoji, score: s, lines: [`Ronde selesai: ${total}`], again: () => this.mount(el, ctx), back: ctx.back });
        };
        const next = () => {
          if (cleanup) cleanup();
          if (r >= total) return finish();
          F.hud(r, s);
          F.stage.innerHTML = ''; F.ui.innerHTML = ''; F.msg.innerHTML = '';
          cleanup = def.round(F, {
            win(pts = 20) {
              s += pts; F.hud(r, s);
              LB.recordQuestion({ diff: 2, correct: true });
              const [x, y] = FX.at(F.stage);
              FX.confetti(x, y, 60);
              FX.float(`+${pts}`, x, y - 30);
              F.say('✔ Tepat sekali!', 'ok');
              setTimeout(() => { r++; next(); }, 1000);
            },
            lose(msg = 'Belum tepat, coba lagi!') {
              LB.recordQuestion({ diff: 2, correct: false });
              FX.shake(F.stage);
              F.say(`✖ ${msg}`, 'bad');
            },
          }, this) || null;
        };
        next();
      },
    };
  }

  // Sistem koordinat: pusat kanvas = (0,0), skala = piksel per satuan
  function coords(c, range = 6) {
    const map = {
      s: 1, ox: 0, oy: 0,
      toPx(x, y) { return [map.ox + x * map.s, map.oy - y * map.s]; },
      toMath(px, py) { return [(px - map.ox) / map.s, (map.oy - py) / map.s]; },
      update() { map.s = Math.min(c.st.w, c.st.h) / (range * 2 + 1); map.ox = c.st.w / 2; map.oy = c.st.h / 2; },
    };
    map.update();
    return map;
  }

  const games = [];

  // 11. Sandbox Vektor — geser ujung vektor a agar a + b = target
  games.push(roundGame({
    id: 'c1', title: 'Sandbox Vektor', emoji: '🧩', rounds: 5,
    desc: 'Geser ujung vektor a (klik lalu tarik) sampai a + b tepat mengenai target.',
    round(F, R) {
      const b = [rnd(-3, 3), rnd(-3, 3)];
      const a0 = [0, 0];
      const T = [rnd(-5, 5), rnd(-5, 5)];
      let a = [0, 0], drag = false;
      const cv = canvas(F.stage, 0.9, 520);
      const C = coords(cv, 6);
      const draw = () => {
        const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
        C.update(); grid(ctx, st.w, st.h, C.s, C.ox, C.oy);
        const [ox, oy] = C.toPx(0, 0);
        const [ax, ay] = C.toPx(a[0], a[1]);
        const [sx, sy] = C.toPx(a[0] + b[0], a[1] + b[1]);
        const [tx, ty] = C.toPx(T[0], T[1]);
        // target
        ctx.beginPath(); ctx.arc(tx, ty, 10, 0, Math.PI * 2); ctx.fillStyle = 'rgba(253,203,110,.5)'; ctx.fill();
        ctx.strokeStyle = '#fdcb6e'; ctx.lineWidth = 2; ctx.stroke();
        arrow(ctx, ox, oy, ax, ay, '#6c5ce7', 3, 'a');
        arrow(ctx, ax, ay, sx, sy, '#00b894', 3, 'b');
        arrow(ctx, ox, oy, sx, sy, 'rgba(253,121,168,.7)', 2, 'a+b');
      };
      cv.st.redraw = draw;
      const snap = (p) => { const [x, y] = C.toMath(p.x, p.y); return [Math.round(x), Math.round(y)]; };
      cv.on('down', (p) => { drag = true; a = snap(p); draw(); });
      cv.on('move', (p) => { if (drag) { const n = snap(p); if (n[0] !== a[0] || n[1] !== a[1]) { a = n; draw(); } } });
      cv.on('up', () => { drag = false; });
      const bar = document.createElement('div');
      bar.className = 'row-gap';
      bar.innerHTML = `<div class="chip">a = (vektor ungu) · b = <b>(${b[0]}, ${b[1]})</b> tetap · target = <b>(${T[0]}, ${T[1]})</b></div><button class="btn primary">Kunci</button>`;
      F.ui.appendChild(bar);
      bar.querySelector('button').onclick = () => {
        if (a[0] + b[0] === T[0] && a[1] + b[1] === T[1]) R.win(25);
        else R.lose('Ujung a + b belum mengenai target.');
      };
      draw();
      return () => cv.remove();
    },
  }));

  // 12. Balap Panah — pilih koefisien k1,k2 agar k1·u + k2·v = target
  games.push(roundGame({
    id: 'c2', title: 'Balap Panah', emoji: '🏁', rounds: 5,
    desc: 'Atur koefisien k₁ dan k₂ sehingga panah k₁u + k₂v tepat ke bendera.',
    round(F, R) {
      const u = [rnd(1, 3), rnd(-2, 2)], v = [rnd(-2, 2), rnd(1, 3)];
      if (cross2(u, v) === 0) { u[0] += 1; } // hindari u,v sejajar
      const k1t = rnd(-3, 3), k2t = rnd(-3, 3);
      const T = V.add(V.scale(k1t, u), V.scale(k2t, v));
      let k1 = 0, k2 = 0;
      const cv = canvas(F.stage, 0.9, 520);
      const C = coords(cv, 9);
      const draw = (anim) => {
        const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
        C.update(); grid(ctx, st.w, st.h, C.s, C.ox, C.oy);
        const [ox, oy] = C.toPx(0, 0);
        const P = V.add(V.scale(k1, u), V.scale(k2, v));
        const [tx, ty] = C.toPx(T[0], T[1]);
        ctx.font = '26px system-ui'; ctx.fillText('🏁', tx - 12, ty + 8);
        arrow(ctx, ox, oy, C.toPx(u[0], u[1])[0], C.toPx(u[0], u[1])[1], '#6c5ce7', 3, 'u');
        arrow(ctx, ox, oy, C.toPx(v[0], v[1])[0], C.toPx(v[0], v[1])[1], '#00b894', 3, 'v');
        const [px, py] = C.toPx(P[0], P[1]);
        arrow(ctx, ox, oy, px, py, '#fd79a8', 4, `${k1}u+${k2}v`);
      };
      cv.st.redraw = () => draw();
      draw();
      const ui = document.createElement('div');
      ui.className = 'steppers';
      const mk = (label, get, set) => {
        const box = document.createElement('div'); box.className = 'stepper';
        box.innerHTML = `<span>${label}</span><button class="btn ghost" aria-label="kurangi ${label}">−</button><b>0</b><button class="btn ghost" aria-label="tambah ${label}">+</button>`;
        const [minus, plus] = box.querySelectorAll('button');
        const num = box.querySelector('b');
        const upd = (d) => { const nv = Math.max(-4, Math.min(4, get() + d)); set(nv); num.textContent = nv; draw(); FX.pop(num); };
        minus.onclick = () => upd(-1); plus.onclick = () => upd(1);
        return box;
      };
      ui.appendChild(mk('k₁', () => k1, (x) => (k1 = x)));
      ui.appendChild(mk('k₂', () => k2, (x) => (k2 = x)));
      const go = document.createElement('button'); go.className = 'btn primary'; go.textContent = 'Tembak!';
      go.onclick = () => (k1 === k1t && k2 === k2t ? R.win(30) : R.lose('Panah belum tepat ke bendera.'));
      ui.appendChild(go);
      F.ui.appendChild(ui);
      return () => cv.remove();
    },
  }));

  // 13. Penangkap Proyeksi — atur sudut b agar skalar proyeksi a pada b = target
  games.push(roundGame({
    id: 'c3', title: 'Penangkap Proyeksi', emoji: '🎣', rounds: 4,
    desc: 'Putar vektor b sampai bayangan a di atas b sepanjang nilai target.',
    round(F, R) {
      const len = rnd(3, 6), a = [rnd(3, 6), rnd(1, 5)];
      const thT = rnd(20, 160);
      const bTarget = [Math.cos((thT * Math.PI) / 180), Math.sin((thT * Math.PI) / 180)];
      const target = V.dot(a, bTarget);
      let th = 0;
      const cv = canvas(F.stage, 0.8, 520);
      const C = coords(cv, 7);
      const draw = () => {
        const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
        C.update(); grid(ctx, st.w, st.h, C.s, C.ox, C.oy);
        const b = [Math.cos((th * Math.PI) / 180), Math.sin((th * Math.PI) / 180)];
        const [ox, oy] = C.toPx(0, 0);
        arrow(ctx, ox, oy, ...C.toPx(a[0], a[1]), '#6c5ce7', 3, 'a');
        arrow(ctx, ox, oy, ...C.toPx(b[0] * len, b[1] * len), '#00b894', 3, 'b');
        const p = V.dot(a, b);
        const foot = [b[0] * p, b[1] * p];
        const [fx, fy] = C.toPx(foot[0], foot[1]);
        ctx.setLineDash([6, 5]); ctx.strokeStyle = '#fd79a8'; ctx.beginPath(); ctx.moveTo(...C.toPx(a[0], a[1])); ctx.lineTo(fx, fy); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fillStyle = '#fd79a8'; ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.font = 'bold 14px system-ui';
        ctx.fillText(`comp = ${r2(p)} · target = ${r2(target)}`, 12, 22);
      };
      cv.st.redraw = draw; draw();
      const sl = document.createElement('input');
      sl.type = 'range'; sl.min = 0; sl.max = 359; sl.value = 0; sl.className = 'slider'; sl.setAttribute('aria-label', 'Sudut vektor b');
      sl.oninput = () => { th = +sl.value; draw(); };
      const wrap = document.createElement('div'); wrap.className = 'row-gap';
      wrap.innerHTML = `<span class="chip">Target skalar proyeksi: <b>${r2(target)}</b></span>`;
      wrap.appendChild(sl);
      const btn = document.createElement('button'); btn.className = 'btn primary'; btn.textContent = 'Kunci';
      btn.onclick = () => (Math.abs(V.dot(a, [Math.cos((th * Math.PI) / 180), Math.sin((th * Math.PI) / 180)]) - target) <= 0.15 ? R.win(25) : R.lose('Belum pas. Putar sedikit lagi.'));
      wrap.appendChild(btn);
      F.ui.appendChild(wrap);
      return () => cv.remove();
    },
  }));

  // 14. Luas Jajar Genjang — atur |a|, |b|, sudut agar luas = target
  games.push(roundGame({
    id: 'c4', title: 'Luas Jajar Genjang', emoji: '🟦', rounds: 4,
    desc: 'Atur panjang vektor dan sudut agar luas jajar genjang sama dengan target.',
    round(F, R) {
      const la = rnd(2, 5), lb = rnd(2, 5), tht = pick([30, 45, 60, 90, 120]);
      const target = Math.round(la * lb * Math.sin((tht * Math.PI) / 180) * 10) / 10;
      const st = { la: 3, lb: 3, th: 45 };
      const cv = canvas(F.stage, 0.7, 520);
      const draw = () => {
        const { ctx, st: S } = cv; ctx.clearRect(0, 0, S.w, S.h);
        const ox = S.w * 0.2, oy = S.h * 0.85, k = Math.min(S.w, S.h) / 9;
        const a = [st.la * k, 0];
        const t = (st.th * Math.PI) / 180;
        const b = [st.lb * k * Math.cos(t), -st.lb * k * Math.sin(t)];
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + a[0], oy); ctx.lineTo(ox + a[0] + b[0], oy + b[1]); ctx.lineTo(ox + b[0], oy + b[1]); ctx.closePath();
        ctx.fillStyle = 'rgba(108,92,231,.22)'; ctx.fill();
        arrow(ctx, ox, oy, ox + a[0], oy, '#6c5ce7', 3, 'a');
        arrow(ctx, ox, oy, ox + b[0], oy + b[1], '#00b894', 3, 'b');
        const area = st.la * st.lb * Math.sin(t);
        ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.font = 'bold 15px system-ui';
        ctx.fillText(`Luas = |a||b| sin θ = ${r2(area)}`, 12, 22);
        ctx.fillText(`Target = ${target}`, 12, 42);
      };
      cv.st.redraw = draw; draw();
      const ui = document.createElement('div'); ui.className = 'sliders';
      const mk = (label, min, max, val, key) => {
        const l = document.createElement('label'); l.className = 'lbl';
        l.innerHTML = `<span>${label}: <b data-v>${val}</b></span>`;
        const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.value = val; inp.className = 'slider';
        inp.setAttribute('aria-label', label);
        inp.oninput = () => { st[key] = +inp.value; l.querySelector('[data-v]').textContent = inp.value; draw(); };
        l.appendChild(inp); return l;
      };
      ui.appendChild(mk('|a|', 1, 6, 3, 'la'));
      ui.appendChild(mk('|b|', 1, 6, 3, 'lb'));
      ui.appendChild(mk('sudut θ°', 10, 170, 45, 'th'));
      F.ui.appendChild(ui);
      const btn = document.createElement('button'); btn.className = 'btn primary'; btn.textContent = 'Cek luas';
      btn.onclick = () => {
        const area = st.la * st.lb * Math.sin((st.th * Math.PI) / 180);
        Math.abs(area - target) <= 0.6 ? R.win(25) : R.lose(`Luasnya ${r2(area)}, targetnya ${target}.`);
      };
      F.ui.appendChild(btn);
      return () => cv.remove();
    },
  }));

  // 15. Pemburu Eigen — klik semua vektor eigen (cek dengan cross 2D = 0)
  games.push(roundGame({
    id: 'c5', title: 'Pemburu Eigen', emoji: '🔎', rounds: 3,
    desc: 'Pilih vektor yang arahnya tidak berubah saat dikalikan matriks A.',
    round(F, R) {
      const e = intEigMatrix();
      const cands = [];
      const e1 = LA.eigvecFor(e.m, e.l1), e2 = LA.eigvecFor(e.m, e.l2);
      cands.push({ x: e1, eig: true }, { x: e2, eig: true });
      while (cands.length < 5) {
        const x = [rnd(-3, 3), rnd(-3, 3)];
        if (x[0] === 0 && x[1] === 0) continue;
        if (!cands.some((c) => c.x[0] === x[0] && c.x[1] === x[1])) cands.push({ x, eig: isEigen(e.m, x) });
      }
      cands.sort(() => Math.random() - 0.5);
      const sel = new Set();
      const cv = canvas(F.stage, 0.9, 520);
      const C = coords(cv, 6);
      const draw = () => {
        const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
        C.update(); grid(ctx, st.w, st.h, C.s, C.ox, C.oy);
        const [ox, oy] = C.toPx(0, 0);
        cands.forEach((c, i) => {
          const [px, py] = C.toPx(c.x[0], c.x[1]);
          const col = sel.has(i) ? '#00b894' : 'rgba(108,92,231,.8)';
          arrow(ctx, ox, oy, px, py, col, sel.has(i) ? 5 : 3, `v${i + 1}`);
        });
      };
      cv.st.redraw = draw; draw();
      const pickIdx = (p) => {
        const [mx, my] = C.toMath(p.x, p.y);
        let best = -1, bd = 1e9;
        cands.forEach((c, i) => {
          const d = Math.hypot(c.x[0] * (mx * c.x[0] + my * c.x[1]) / (c.x[0] ** 2 + c.x[1] ** 2) - mx, c.x[1] * (mx * c.x[0] + my * c.x[1]) / (c.x[0] ** 2 + c.x[1] ** 2) - my);
          if (d < bd) { bd = d; best = i; }
        });
        return bd < 0.9 ? best : -1;
      };
      cv.on('down', (p) => {
        const i = pickIdx(p);
        if (i < 0) return;
        if (sel.has(i)) sel.delete(i); else sel.add(i);
        draw(); FX.pop(F.stage);
      });
      const btn = document.createElement('button'); btn.className = 'btn primary'; btn.textContent = 'Periksa';
      btn.onclick = () => {
        const want = cands.map((c, i) => (c.eig ? i : -1)).filter((i) => i >= 0);
        const ok = want.length === sel.size && want.every((i) => sel.has(i));
        ok ? R.win(40) : R.lose(`Ada ${want.length} vektor eigen. Coba cek Ax // x.`);
      };
      F.ui.innerHTML = `<div class="chip">Matriks A = <b>[[${e.m[0][0]}, ${e.m[0][1]}],[${e.m[1][0]}, ${e.m[1][1]}]]</b> · klik panah untuk memilih</div>`;
      F.ui.appendChild(btn);
      return () => cv.remove();
    },
  }));

  // 16. Pemburu Sudut — tembak panah tepat pada sudut target (±5°)
  games.push(roundGame({
    id: 'c6', title: 'Pemburu Sudut', emoji: '🏹', rounds: 5,
    desc: 'Arahkan panah dengan menggeser pointer, lalu tembak tepat ke sudut target (±5°).',
    round(F, R) {
      const target = rnd(3, 17) * 10;
      let ang = 90, pressed = false;
      const cv = canvas(F.stage, 0.7, 520);
      const draw = () => {
        const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
        const ox = st.w / 2, oy = st.h - 20, R0 = Math.min(st.w * 0.45, st.h * 0.9);
        ctx.strokeStyle = 'rgba(120,120,180,.4)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ox, oy, R0, Math.PI, 2 * Math.PI); ctx.stroke();
        // target
        const tr = (target * Math.PI) / 180;
        ctx.beginPath(); ctx.arc(ox + Math.cos(tr) * R0 * 0.92, oy - Math.sin(tr) * R0 * 0.92, 12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(253,203,110,.7)'; ctx.fill();
        ctx.fillStyle = '#333'; ctx.font = 'bold 13px system-ui'; ctx.fillText(`${target}°`, ox + Math.cos(tr) * R0 * 0.92 + 14, oy - Math.sin(tr) * R0 * 0.92);
        // panah
        const a = (ang * Math.PI) / 180;
        arrow(ctx, ox, oy, ox + Math.cos(a) * R0 * 0.85, oy - Math.sin(a) * R0 * 0.85, '#6c5ce7', 4);
        ctx.fillStyle = '#333'; ctx.font = 'bold 15px system-ui'; ctx.fillText(`Sudutmu: ${Math.round(ang)}°`, 12, 22);
      };
      cv.st.redraw = draw; draw();
      const aimAt = (p) => {
        const ox = cv.st.w / 2, oy = cv.st.h - 20;
        const a = Math.atan2(oy - p.y, p.x - ox);
        ang = Math.max(0, Math.min(180, (a * 180) / Math.PI));
        draw();
      };
      cv.on('down', (p) => { pressed = true; aimAt(p); });
      cv.on('move', (p) => { if (pressed) aimAt(p); });
      cv.on('up', () => { pressed = false; });
      const btn = document.createElement('button'); btn.className = 'btn primary'; btn.textContent = 'Tembak!';
      btn.onclick = () => (Math.abs(ang - target) <= 5 ? R.win(20) : R.lose(`Meleset: ${Math.round(ang)}°.`));
      F.ui.appendChild(btn);
      return () => cv.remove();
    },
  }));

  // 17. Labirin Vektor — gerakkan titik dengan vektor satuan ke tujuan
  games.push(roundGame({
    id: 'c7', title: 'Labirin Vektor', emoji: '🧭', rounds: 1,
    desc: 'Pindahkan bola dari kiri-bawah ke bintang dengan langkah vektor satuan. Makin sedikit langkah, makin tinggi skor!',
    round(F, R) {
      const N = 7, S = 2, G = [N - 1, N - 1];
      const walls = new Set();
      for (let i = 0; i < 5; i++) { const x = rnd(0, N - 1), y = rnd(0, N - 1); if ((x + y) > 1 && !(x === G[0] && y === G[1])) walls.add(x + ',' + y); }
      let pos = [0, 0], moves = 0;
      const cv = canvas(F.stage, 1, 420);
      const draw = () => {
        const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
        const c = st.w / N;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const k = x + ',' + y;
          ctx.fillStyle = walls.has(k) ? '#636e72' : (x + y) % 2 ? 'rgba(0,184,148,.12)' : 'rgba(108,92,231,.1)';
          ctx.fillRect(x * c, (N - 1 - y) * c, c, c);
        }
        ctx.font = `${c * 0.6}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⭐', (G[0] + 0.5) * c, (N - 1 - G[1] + 0.5) * c);
        ctx.fillText('🔵', (pos[0] + 0.5) * c, (N - 1 - pos[1] + 0.5) * c);
        ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
      };
      cv.st.redraw = draw; draw();
      const dirs = [['⬆️', [0, 1]], ['⬇️', [0, -1]], ['⬅️', [-1, 0]], ['➡️', [1, 0]]];
      const ui = document.createElement('div'); ui.className = 'dpad';
      dirs.forEach(([lab, d]) => {
        const b = document.createElement('button'); b.className = 'btn ghost dbtn'; b.textContent = lab; b.setAttribute('aria-label', 'langkah ' + d);
        b.onclick = () => {
          const nx = [pos[0] + d[0], pos[1] + d[1]];
          if (nx[0] < 0 || nx[1] < 0 || nx[0] >= N || nx[1] >= N || walls.has(nx.join(','))) { FX.shake(F.stage); F.say('Dinding! Coba arah lain.', 'bad'); return; }
          pos = nx; moves++; draw(); FX.pop(F.stage);
          F.say(`Langkah ke-${moves}: vektor (${d[0]}, ${d[1]})`);
          if (pos[0] === G[0] && pos[1] === G[1]) {
            const sc = Math.max(20, 150 - moves * 5);
            FX.confetti(undefined, undefined, 120);
            F.say(`🎉 Sampai! ${moves} langkah. Skor ${sc}`, 'ok');
            R.win(sc);
          }
        };
        ui.appendChild(b);
      });
      F.ui.appendChild(ui);
      return () => cv.remove();
    },
  }));

  // 18. Penembak Dot — klik semua titik di sisi yang searah vektor a (dot > 0)
  games.push(roundGame({
    id: 'c8', title: 'Penembak Dot', emoji: '🎯', rounds: 3,
    desc: 'Klik titik yang dot product-nya dengan vektor a positif. Hati-hati dengan yang negatif!',
    round(F, R) {
      const a = [rnd(1, 4) * pick([-1, 1]), rnd(1, 4) * pick([-1, 1])];
      const pts = Array.from({ length: 8 }, () => [rnd(-5, 5), rnd(-5, 5)]).filter((p) => !(p[0] === 0 && p[1] === 0));
      const hits = new Set();
      const good = pts.map((p) => V.dot(a, p) > 0);
      const cv = canvas(F.stage, 0.9, 520);
      const C = coords(cv, 6);
      const draw = () => {
        const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
        C.update(); grid(ctx, st.w, st.h, C.s, C.ox, C.oy);
        const [ox, oy] = C.toPx(0, 0);
        arrow(ctx, ox, oy, ...C.toPx(a[0], a[1]), '#6c5ce7', 4, 'a');
        pts.forEach((p, i) => {
          const [x, y] = C.toPx(p[0], p[1]);
          ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2);
          ctx.fillStyle = hits.has(i) ? (good[i] ? '#00b894' : '#e17055') : 'rgba(253,203,110,.9)';
          ctx.fill();
        });
      };
      cv.st.redraw = draw; draw();
      cv.on('down', (p) => {
        const [mx, my] = C.toMath(p.x, p.y);
        let best = -1, bd = 1e9;
        pts.forEach((q, i) => { const d = Math.hypot(q[0] - mx, q[1] - my); if (d < bd) { bd = d; best = i; } });
        if (bd > 1.2 || hits.has(best)) return;
        hits.add(best); draw();
        if (!good[best]) { R.lose('Titik itu dot-nya negatif atau nol.'); }
        const need = good.filter(Boolean).length;
        const okHits = [...hits].filter((i) => good[i]).length;
        if (!good[best]) return;
        if (okHits === need) R.win(30);
      });
      F.ui.innerHTML = `<div class="chip">Vektor a = <b>(${a[0]}, ${a[1]})</b>. Klik titik kuning untuk memilih.</div>`;
      return () => cv.remove();
    },
  }));

  // 19. Aturan Tangan Kanan — pilih arah z dari a × b
  games.push(roundGame({
    id: 'c9', title: 'Aturan Tangan Kanan', emoji: '🖐️', rounds: 8,
    desc: 'Tentukan arah a × b dengan aturan tangan kanan: keluar layar (+z) atau masuk layar (−z).',
    round(F, R) {
      let a = [rnd(-4, 4), rnd(-4, 4)], b = [rnd(-4, 4), rnd(-4, 4)];
      if (cross2(a, b) === 0) b = [b[0] + 1, b[1]];
      const z = cross2(a, b) > 0 ? 1 : -1;
      const cv = canvas(F.stage, 0.9, 520);
      const C = coords(cv, 6);
      const draw = () => {
        const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
        C.update(); grid(ctx, st.w, st.h, C.s, C.ox, C.oy);
        const [ox, oy] = C.toPx(0, 0);
        arrow(ctx, ox, oy, ...C.toPx(a[0], a[1]), '#6c5ce7', 4, 'a');
        arrow(ctx, ox, oy, ...C.toPx(b[0], b[1]), '#00b894', 4, 'b');
        ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.font = '13px system-ui';
        ctx.fillText('Bidang x-y (layar)', 10, st.h - 10);
      };
      cv.st.redraw = draw; draw();
      const ui = document.createElement('div'); ui.className = 'steppers';
      const choose = (dz) => (dz === z ? R.win(15) : R.lose('Belum tepat. Putar tangan kananmu!'));
      const b1 = document.createElement('button'); b1.className = 'btn primary'; b1.textContent = '⬆ +z (keluar layar)';
      const b2 = document.createElement('button'); b2.className = 'btn primary'; b2.textContent = '⬇ −z (masuk layar)';
      b1.onclick = () => choose(1); b2.onclick = () => choose(-1);
      ui.append(b1, b2);
      F.ui.appendChild(ui);
      F.ui.insertAdjacentHTML('afterbegin', '<div class="chip">Komponen z dari a × b = determinan 2D a₁b₂ − a₂b₁</div>');
      return () => cv.remove();
    },
  }));

  // 20. Gravitasi Vektor — atur vektor kecepatan awal agar bola kena target
  games.push(roundGame({
    id: 'c10', title: 'Gravitasi Vektor', emoji: '🚀', rounds: 3,
    desc: 'Atur komponen kecepatan awal v = (vx, vy). Bola bergerak di bawah gravitasi; buat dia mengenai target!',
    round(F, R) {
      const tx = rnd(4, 9), ty = rnd(1, 4);
      const g = 0.5;
      let vx = 4, vy = 6, anim = null, trail = [];
      const cv = canvas(F.stage, 0.7, 520);
      const map = { s: 1 };
      const draw = (ball) => {
        const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
        const s = st.w / 12; const ox = s * 0.6, oy = st.h - s * 0.6;
        grid(ctx, st.w, st.h, s, ox, oy);
        ctx.font = `${s * 0.9}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🎯', ox + tx * s, oy - ty * s);
        ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
        trail.forEach((p, i) => { ctx.beginPath(); ctx.arc(ox + p[0] * s, oy - p[1] * s, 3, 0, Math.PI * 2); ctx.fillStyle = `rgba(253,121,168,${i / trail.length})`; ctx.fill(); });
        if (ball) { ctx.font = `${s * 0.7}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🔴', ox + ball[0] * s, oy - ball[1] * s); ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic'; }
        arrow(ctx, ox, oy, ox + vx * s * 0.35, oy - vy * s * 0.35, '#6c5ce7', 3, `v=(${vx},${vy})`);
      };
      cv.st.redraw = () => draw(null); draw(null);
      const fire = () => {
        if (anim) return;
        trail = []; let t = 0; let hit = false;
        const step = () => {
          t += 0.08;
          const x = vx * t, y = vy * t - 0.5 * g * t * t;
          if (y < 0) { anim = null; draw(null); FX.shake(F.stage); R.lose('Bola jatuh sebelum mengenai target.'); return; }
          trail.push([x, y]);
          if (Math.hypot(x - tx, y - ty) < 0.7) { hit = true; }
          draw([x, y]);
          if (hit) { anim = null; R.win(30); return; }
          if (x > 12) { anim = null; R.lose('Terlalu jauh!'); return; }
          anim = requestAnimationFrame(step);
        };
        anim = requestAnimationFrame(step);
      };
      const ui = document.createElement('div'); ui.className = 'sliders';
      const mk = (label, min, max, val, set) => {
        const l = document.createElement('label'); l.className = 'lbl';
        l.innerHTML = `<span>${label}: <b data-v>${val}</b></span>`;
        const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.value = val; inp.className = 'slider'; inp.setAttribute('aria-label', label);
        inp.oninput = () => { set(+inp.value); l.querySelector('[data-v]').textContent = inp.value; if (!anim) draw(null); };
        l.appendChild(inp); return l;
      };
      ui.appendChild(mk('vx', 1, 8, vx, (v) => (vx = v)));
      ui.appendChild(mk('vy', 1, 10, vy, (v) => (vy = v)));
      F.ui.appendChild(ui);
      const b = document.createElement('button'); b.className = 'btn primary'; b.textContent = '🚀 Luncurkan';
      b.onclick = fire;
      F.ui.appendChild(b);
      return () => { if (anim) cancelAnimationFrame(anim); cv.remove(); };
    },
  }));

  return games;
})();

if (typeof module !== 'undefined') module.exports = GAMES_COMPLEX;
