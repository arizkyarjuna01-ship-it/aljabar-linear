/* Mesin dasar minigame: kuis dengan timer/nyawa, soal bertahap, kanvas responsif, dan efek visual */
var CORE = (function () {
  const esc = (s) => String(s);
  const $ = (sel, root = document) => root.querySelector(sel);

  // Render LaTeX di sebuah elemen (KaTeX auto-render)
  function math(el) {
    if (window.renderMathInElement) {
      try {
        renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false },
          ],
          throwOnError: false,
        });
      } catch (e) { /* abaikan */ }
    }
  }

  // ---------- Efek visual ----------
  const FX = (function () {
    const cv = document.getElementById('fx');
    const ctx = cv && cv.getContext('2d');
    let parts = [];
    let running = false;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function resize() {
      if (!cv) return;
      const dpr = window.devicePixelRatio || 1;
      cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    addEventListener('resize', resize); resize();
    const COLORS = ['#6c5ce7', '#00b894', '#fd79a8', '#fdcb6e', '#0984e3', '#e17055'];
    function loop() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.vy += 0.25; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 1;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 40));
        ctx.fillStyle = p.c;
        if (p.shape === 0) ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        else { ctx.beginPath(); ctx.arc(0, 0, p.s / 2.5, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      if (parts.length) requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
    }
    function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 90) {
      if (reduce || !ctx) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 9;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: 6 + Math.random() * 8, c: COLORS[i % COLORS.length], shape: i % 2, life: 90 + Math.random() * 40 });
      }
      if (!running) { running = true; requestAnimationFrame(loop); }
    }
    // Teks melayang (+10, Benar!, dll.)
    function float(text, x, y, color = '#00b894') {
      const d = document.createElement('div');
      d.className = 'float-text';
      d.textContent = text;
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.color = color;
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 1100);
    }
    function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    function pop(el) { if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    function at(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    return { confetti, float, shake, pop, at, reduce };
  })();

  // ---------- Kanvas responsif ----------
  // aspect = tinggi / lebar. Mengembalikan { c, ctx, w, h, onPointer }
  function canvas(parent, aspect = 0.62, maxW = 640) {
    const c = document.createElement('canvas');
    c.className = 'gcanvas';
    c.setAttribute('role', 'img');
    parent.appendChild(c);
    const ctx = c.getContext('2d');
    const st = { w: 300, h: 186 };
    function size() {
      const w = Math.max(240, Math.min(parent.clientWidth || maxW, maxW));
      const h = Math.round(w * aspect);
      const dpr = window.devicePixelRatio || 1;
      c.style.width = w + 'px'; c.style.height = h + 'px';
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.w = w; st.h = h;
      if (st.redraw) st.redraw();
    }
    const ro = window.ResizeObserver ? new ResizeObserver(size) : null;
    if (ro) ro.observe(parent); else addEventListener('resize', size);
    size();
    const pos = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const handlers = {};
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); handlers.down && handlers.down(pos(e), e); });
    c.addEventListener('pointermove', (e) => { handlers.move && handlers.move(pos(e), e); });
    c.addEventListener('pointerup', (e) => { handlers.up && handlers.up(pos(e), e); });
    c.addEventListener('pointercancel', (e) => { handlers.up && handlers.up(pos(e), e); });
    return { c, ctx, st, size, on: (k, f) => { handlers[k] = f; }, remove: () => { ro && ro.disconnect(); c.remove(); } };
  }

  // Gambar kisi & sumbu koordinat
  function grid(ctx, w, h, scale, ox, oy, color = 'rgba(120,120,180,.18)') {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    for (let x = ox % scale; x < w; x += scale) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = oy % scale; y < h; y += scale) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(120,120,180,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();
    ctx.restore();
  }

  // Panah dari (x1,y1) ke (x2,y2)
  function arrow(ctx, x1, y1, x2, y2, color = '#6c5ce7', width = 3, label = '') {
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1), hs = 11 + width;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hs * Math.cos(a - 0.4), y2 - hs * Math.sin(a - 0.4));
    ctx.lineTo(x2 - hs * Math.cos(a + 0.4), y2 - hs * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fill();
    if (label) { ctx.font = 'bold 15px system-ui, sans-serif'; ctx.fillText(label, x2 + 6, y2 - 6); }
    ctx.restore();
  }

  // ---------- Kuis: pilihan ganda / isian angka ----------
  // o: { title, questions, time (detik, 0=tanpa), lives (0=tanpa), onFinish({score,correct,total}), onBack }
  function runQuiz(el, o) {
    let i = 0, score = 0, streak = 0, correct = 0, lives = o.lives || 0, left = o.time || 0, tick = null, done = false;
    const total = o.questions.length;
    el.innerHTML = `
      <div class="gm-head">
        <div class="gm-title">${esc(o.title)}</div>
        <div class="gm-stats">
          <span>⭐ <b data-s>0</b></span>
          <span>🔥 <b data-k>0</b></span>
          ${o.lives ? '<span>❤️ <b data-l></b></span>' : ''}
          ${o.time ? '<span>⏱ <b data-t></b></span>' : ''}
        </div>
      </div>
      <div class="gm-progress"><div class="gm-bar" data-bar></div></div>
      <div class="card q-card" data-card></div>
      <div class="q-actions" data-act></div>`;
    const S = (k) => el.querySelector(`[data-${k}]`);
    const card = S('card'), act = S('act');
    const updHud = () => {
      S('s').textContent = score; S('k').textContent = streak;
      if (o.lives) S('l').textContent = '❤️'.repeat(Math.max(0, lives)) || '💀';
      if (o.time) S('t').textContent = left + 's';
      S('bar').style.width = Math.round((i / total) * 100) + '%';
    };
    const finish = () => {
      if (done) return; done = true; clearInterval(tick);
      o.onFinish && o.onFinish({ score, correct, total, answered: i });
    };
    const limited = !!o.lives; // 0/undefined = nyawa tak terbatas
    function show() {
      if (i >= total || (limited && lives <= 0)) return finish();
      const q = o.questions[i];
      updHud();
      card.innerHTML = `<div class="q-no">Soal ${i + 1} / ${total}${q.diff ? ` · <span class="diff d${q.diff}">${['', 'Mudah', 'Sedang', 'Sulit'][q.diff]}</span>` : ''}</div><div class="q-text">${q.q}</div>`;
      act.innerHTML = '';
      if (q.type === 'mc') {
        const grid = document.createElement('div');
        grid.className = 'choices';
        q.choices.forEach((c, idx) => {
          const b = document.createElement('button');
          b.className = 'choice';
          b.innerHTML = c;
          b.onclick = () => answer(idx);
          grid.appendChild(b);
        });
        act.appendChild(grid);
      } else {
        const row = document.createElement('div');
        row.className = 'numrow';
        row.innerHTML = '<input inputmode="decimal" autocomplete="off" placeholder="Jawabanmu" aria-label="Jawaban"><button class="btn primary">Jawab</button>';
        const inp = row.querySelector('input');
        const go = () => { if (inp.value.trim() !== '') answer(inp.value); };
        row.querySelector('button').onclick = go;
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
        act.appendChild(row);
        setTimeout(() => inp.focus({ preventScroll: true }), 50);
      }
      math(card); math(act);
      FX.pop(card);
    }
    function answer(val) {
      if (done) return;
      const q = o.questions[i];
      const ok = PROB.check(q, val);
      LB.recordQuestion({ diff: q.diff || 1, correct: ok });
      const rect = card.getBoundingClientRect();
      if (ok) {
        correct++; streak++;
        const pts = 10 + Math.min(streak, 10) * 2;
        score += pts;
        FX.float(`+${pts}`, rect.right - 70, rect.top + 20);
        if (streak % 3 === 0) FX.confetti(rect.left + rect.width / 2, rect.top, 50);
      } else {
        streak = 0;
        if (o.lives) lives--;
        FX.shake(card);
        FX.float('✖', rect.left + rect.width / 2, rect.top + 10, '#e17055');
      }
      // Umpan balik
      act.innerHTML = `
        <div class="feedback ${ok ? 'ok' : 'bad'}">
          <div class="fb-title">${ok ? '🎉 Benar!' : '😅 Belum tepat'}</div>
          ${q.expl ? `<div class="fb-expl">${q.expl}</div>` : ''}
          ${ok ? '' : `<div class="fb-ans">Jawaban: <b>${q.type === 'mc' ? q.choices[q.ans] : q.ans}</b></div>`}
        </div>
        <button class="btn primary next">${i + 1 >= total || (limited && lives <= 0) ? 'Lihat hasil' : 'Lanjut →'}</button>`;
      math(act);
      act.querySelector('.next').onclick = () => { i++; show(); };
      updHud();
    }
    if (o.time) {
      tick = setInterval(() => {
        left--;
        updHud();
        if (left <= 0) finish();
      }, 1000);
    }
    show();
    return { stop: () => { clearInterval(tick); done = true; } };
  }

  // ---------- Langkah bertahap (multi-step) ----------
  // o: { title, steps: [{ q, type:'num'|'mc', ans, choices, tol, expl, diff }], onFinish({score,correct,total}) }
  function runSteps(el, o) {
    let i = 0, correct = 0, tries = 0;
    const total = o.steps.length;
    el.innerHTML = `
      <div class="gm-head"><div class="gm-title">${esc(o.title)}</div>
      <div class="gm-stats"><span>📍 <b data-p></b></span></div></div>
      <div class="gm-progress"><div class="gm-bar" data-bar></div></div>
      <div class="steps" data-list></div>
      <div class="card q-card" data-card></div>
      <div class="q-actions" data-act></div>`;
    const S = (k) => el.querySelector(`[data-${k}]`);
    const list = S('list'), card = S('card'), act = S('act');
    function draw() {
      S('p').textContent = `${Math.min(i + 1, total)} / ${total}`;
      S('bar').style.width = Math.round((i / total) * 100) + '%';
      list.innerHTML = o.steps.map((s, k) => `<span class="step-dot ${k < i ? 'done' : k === i ? 'now' : ''}">${k + 1}</span>`).join('');
      if (i >= total) return finish();
      const s = o.steps[i];
      card.innerHTML = `<div class="q-no">Langkah ${i + 1}</div><div class="q-text">${s.q}</div>`;
      act.innerHTML = '';
      if (s.type === 'mc') {
        const g = document.createElement('div'); g.className = 'choices';
        s.choices.forEach((c, idx) => {
          const b = document.createElement('button'); b.className = 'choice'; b.innerHTML = c;
          b.onclick = () => submit(idx); g.appendChild(b);
        });
        act.appendChild(g);
      } else {
        const row = document.createElement('div'); row.className = 'numrow';
        row.innerHTML = '<input inputmode="decimal" autocomplete="off" placeholder="Isi angka" aria-label="Jawaban langkah"><button class="btn primary">Cek</button>';
        const inp = row.querySelector('input');
        const go = () => { if (inp.value.trim() !== '') submit(inp.value); };
        row.querySelector('button').onclick = go;
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
        act.appendChild(row);
        setTimeout(() => inp.focus({ preventScroll: true }), 50);
      }
      math(card); math(act);
    }
    function submit(val) {
      const s = o.steps[i];
      const ok = PROB.check(s, val);
      LB.recordQuestion({ diff: s.diff || 2, correct: ok && tries === 0 });
      if (ok) {
        correct++;
        const rect = card.getBoundingClientRect();
        FX.float('+1 ✔', rect.right - 80, rect.top + 14);
        FX.confetti(rect.left + rect.width / 2, rect.top + 20, 30);
        act.innerHTML = `<div class="feedback ok"><div class="fb-title">Tepat! 🎯</div>${s.expl ? `<div class="fb-expl">${s.expl}</div>` : ''}</div><button class="btn primary next">Langkah berikutnya →</button>`;
        math(act);
        act.querySelector('.next').onclick = () => { i++; tries = 0; draw(); };
      } else {
        tries++;
        FX.shake(card);
        const hint = s.hint ? `<div class="fb-expl">💡 ${s.hint}</div>` : '';
        const msg = document.createElement('div');
        msg.className = 'feedback bad';
        msg.innerHTML = `<div class="fb-title">Coba lagi 🤔</div>${hint}`;
        act.prepend(msg);
        math(msg);
        if (tries >= 2) {
          // setelah 2 kali salah, tampilkan jawaban dan lanjut
          msg.innerHTML = `<div class="fb-title">Jawaban yang benar</div><div class="fb-ans"><b>${s.type === 'mc' ? s.choices[s.ans] : s.ans}</b></div>${s.expl ? `<div class="fb-expl">${s.expl}</div>` : ''}`;
          const nb = document.createElement('button'); nb.className = 'btn primary next'; nb.textContent = 'Langkah berikutnya →';
          nb.onclick = () => { i++; tries = 0; draw(); };
          act.appendChild(nb);
          math(msg);
        }
      }
    }
    function finish() {
      o.onFinish && o.onFinish({ score: correct, correct, total });
    }
    draw();
  }

  // ---------- Hasil akhir ----------
  function result(el, { title, emoji = '🏆', lines = [], again, back, score = 0 }) {
    el.innerHTML = `
      <div class="card result pop">
        <div class="res-emoji bounce">${emoji}</div>
        <h2>${esc(title)}</h2>
        <div class="res-score count" data-count="${score}">0</div>
        <div class="res-lines">${lines.map((l) => `<div>${l}</div>`).join('')}</div>
        <div class="res-actions">
          ${again ? '<button class="btn primary" data-again>Main lagi</button>' : ''}
          <button class="btn ghost" data-back>Kembali</button>
        </div>
      </div>`;
    FX.confetti(undefined, undefined, 120);
    const cnt = el.querySelector('.count');
    const target = score, t0 = performance.now(), dur = FX.reduce ? 0 : 900;
    (function step(now) {
      const p = dur ? Math.min(1, (now - t0) / dur) : 1;
      cnt.textContent = Math.round(target * p);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
    if (again) el.querySelector('[data-again]').onclick = again;
    el.querySelector('[data-back]').onclick = back;
  }

  return { math, FX, canvas, grid, arrow, runQuiz, runSteps, result, $ };
})();

if (typeof module !== 'undefined') module.exports = CORE;
