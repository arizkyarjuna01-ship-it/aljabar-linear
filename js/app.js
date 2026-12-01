/* Aplikasi utama: router hash, halaman, navigasi, dan modal nama pemain */
(function () {
  const app = document.getElementById('app');
  const GAMES = [...GAMES_SIMPLE, ...GAMES_COMPLEX, ...GAMES_HARD];
  const TIERS = [
    { key: 'mudah', label: 'Sederhana', emoji: '🟢', blurb: '10 minigame ringan untuk pemanasan' },
    { key: 'sedang', label: 'Kompleks', emoji: '🟡', blurb: '10 minigame interaktif dengan kanvas' },
    { key: 'sulit', label: 'Paling Kompleks', emoji: '🔴', blurb: '10 tantangan langkah demi langkah dan boss' },
  ];
  const DIFF = PROB.DIFF_NAME;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const go = (h) => { location.hash = h; };
  const cfgRemote = () => LB.remote();

  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // Animasi muncul saat digulir
  let io = null;
  function revealAll(root) {
    if (!('IntersectionObserver' in window)) { root.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')); return; }
    io && io.disconnect();
    io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12 });
    root.querySelectorAll('.reveal').forEach((e) => io.observe(e));
  }

  // ---------- Halaman ----------
  function pageHome() {
    const L = LESSONS.length;
    return `
    <section class="page hero">
      <div class="hero-badge pop">Linear Algebra · IMT01503103</div>
      <h1 class="gradient-title">Vektor itu <span class="wiggle">seru!</span></h1>
      <p class="lead">Belajar Vektor, Dot Product, Cross Product, dan Nilai Eigen lewat materi, latihan, dan 30 minigame.</p>
      <div class="hero-cta">
        <a class="btn primary big" href="#/belajar">Mulai Belajar 🚀</a>
        <a class="btn ghost big" href="#/game">Main Minigame 🎮</a>
      </div>
      <div class="stats reveal">
        <div class="stat"><b>${L}</b><span>Materi</span></div>
        <div class="stat"><b>3</b><span>Tingkat soal</span></div>
        <div class="stat"><b>${GAMES.length}</b><span>Minigame</span></div>
      </div>
    </section>
    <section class="grid-cards">
      ${cardLink('#/belajar', '📘', 'Belajar', 'Materi lengkap dengan konsep, analogi, dan kuis.', 'c1')}
      ${cardLink('#/latihan', '✏️', 'Latihan Soal', 'Soal acak tingkat Mudah, Sedang, dan Sulit.', 'c2')}
      ${cardLink('#/game', '🎮', 'Minigame', '30 permainan dari sederhana sampai paling kompleks.', 'c3')}
      ${cardLink('#/papan', '🏆', 'Papan Skor', 'Lihat siapa paling banyak menjawab dan paling tinggi poinnya.', 'c4')}
    </section>
    <p class="footnote reveal">Materi disusun dari slide LA 12–15 (Dr. Andreas Jodhinata, S.Kom., M.Kom.). Pemain saat ini: <b>${esc(LB.player() || 'Tamu')}</b>.</p>`;
  }

  function cardLink(href, emoji, title, text, cls) {
    return `<a class="card tile reveal ${cls}" href="${href}"><span class="tile-emoji bounce">${emoji}</span><h3>${title}</h3><p>${text}</p><span class="arrow">→</span></a>`;
  }

  function pageBelajar() {
    return `
    <section class="page">
      <h1 class="title-line">Materi Pembelajaran</h1>
      <p class="lead">Pilih satu topik. Setiap materi berisi konsep, analogi, langkah demi langkah, dan kuis.</p>
      <div class="grid-cards">
        ${LESSONS.map((L, i) => `
          <a class="card tile reveal" href="#/belajar/${L.id}" style="--c:${L.color};animation-delay:${i * 80}ms">
            <span class="tile-emoji bounce">${L.emoji}</span>
            <div class="pill">Minggu ${L.week}</div>
            <h3>${L.title}</h3>
            <p>${L.konsep.replace(/<[^>]+>/g, '').slice(0, 110)}…</p>
            <span class="arrow">→</span>
          </a>`).join('')}
      </div>
    </section>`;
  }

  function lessonView(L) {
    return `
    <section class="page">
      <a class="back" href="#/belajar">← Semua materi</a>
      <header class="lesson-hero reveal" style="--c:${L.color}">
        <span class="emoji bounce">${L.emoji}</span>
        <div><div class="pill">Minggu ${L.week}</div><h1>${L.title}</h1></div>
      </header>
      <div class="card reveal"><h3>💡 Konsep Utama</h3><p>${L.konsep}</p></div>
      <div class="card reveal"><h3>🌍 Analogi Sehari-hari</h3><p>${L.analogi}</p></div>
      <h2 class="sec">🪜 Penjelasan Langkah demi Langkah</h2>
      ${L.langkah.map((s, i) => `
        <details class="card step reveal" ${i === 0 ? 'open' : ''}>
          <summary>${s.judul}</summary>
          <div class="step-body">${s.isi}</div>
        </details>`).join('')}
      <h2 class="sec">📝 Contoh Soal</h2>
      ${L.contoh.map((c) => `
        <div class="card reveal">
          <p><b>Soal:</b> ${c.soal}</p>
          <details><summary>Lihat solusi</summary><p class="sol">${c.solusi}</p></details>
        </div>`).join('')}
      <h2 class="sec">🧠 Mini Kuis Pemahaman</h2>
      ${L.kuis.map((k, qi) => `
        <div class="card quiz reveal" data-q="${qi}">
          <p class="q"><b>${qi + 1}.</b> ${k.q}</p>
          <div class="choices">
            ${k.pilihan.map((p, pi) => `<button class="choice" data-pi="${pi}">${p}</button>`).join('')}
          </div>
          <div class="fb-slot"></div>
        </div>`).join('')}
      <div class="cta-row reveal">
        <a class="btn primary" href="#/latihan/${L.id}">Latihan soal ${L.title} →</a>
        <a class="btn ghost" href="#/game">Minigame</a>
      </div>
    </section>`;
  }

  function wireLessonQuiz(L) {
    app.querySelectorAll('.quiz').forEach((card) => {
      const qi = +card.dataset.q, k = L.kuis[qi];
      card.querySelectorAll('.choice').forEach((btn) => {
        btn.onclick = () => {
          if (card.dataset.done) return;
          card.dataset.done = '1';
          const pi = +btn.dataset.pi, ok = pi === k.jawaban;
          btn.classList.add(ok ? 'right' : 'wrong');
          if (!ok) card.querySelectorAll('.choice')[k.jawaban].classList.add('right');
          card.querySelector('.fb-slot').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><div class="fb-title">${ok ? '🎉 Benar!' : '😅 Belum tepat'}</div><div class="fb-expl">${k.expl}</div></div>`;
          if (ok) CORE.FX.confetti(undefined, undefined, 50);
          else CORE.FX.shake(card);
          CORE.math(card);
        };
      });
    });
  }

  function pageLatihan(preset) {
    return `
    <section class="page">
      <h1 class="title-line">Latihan Soal</h1>
      <p class="lead">Soal dibuat acak setiap kali. Setiap jawaban benar menambah poin: Mudah 10, Sedang 25, Sulit 50.</p>
      <div class="card setup reveal">
        <h3>1. Pilih topik</h3>
        <div class="chips" data-group="topic">
          ${[['mix', 'Campur'], ['vec', 'Vektor'], ['dot', 'Dot Product'], ['cross', 'Cross Product'], ['eig', 'Eigen']]
            .map(([k, l]) => `<button class="chip-btn ${(preset || 'mix') === k ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}
        </div>
        <h3>2. Tingkat kesulitan</h3>
        <div class="chips" data-group="diff">
          ${[[0, 'Campur'], [1, 'Mudah'], [2, 'Sedang'], [3, 'Sulit']].map(([k, l], i) => `<button class="chip-btn ${i === 0 ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}
        </div>
        <h3>3. Jumlah soal</h3>
        <div class="chips" data-group="count">
          ${[5, 10, 15].map((n, i) => `<button class="chip-btn ${i === 1 ? 'on' : ''}" data-v="${n}">${n} soal</button>`).join('')}
        </div>
        <button class="btn primary big" id="startPractice">Mulai Latihan 🚀</button>
      </div>
      <div id="practice"></div>
    </section>`;
  }

  function wireLatihan(preset) {
    const validTopic = ['vec', 'dot', 'cross', 'eig'].includes(preset) ? preset : 'mix';
    const pick = { topic: validTopic, diff: 0, count: 10 };
    app.querySelectorAll('.chips').forEach((grp) => {
      grp.querySelectorAll('.chip-btn').forEach((b) => {
        b.onclick = () => {
          grp.querySelectorAll('.chip-btn').forEach((x) => x.classList.remove('on'));
          b.classList.add('on');
          const key = grp.dataset.group;
          pick[key === 'topic' ? 'topic' : key === 'diff' ? 'diff' : 'count'] = key === 'topic' ? b.dataset.v : +b.dataset.v;
        };
      });
    });
    // preset topic dari halaman materi
    app.querySelector('#startPractice').onclick = () => {
      const box = app.querySelector('#practice');
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const qs = PROB.make(pick.topic, pick.diff, pick.count);
      CORE.runQuiz(box, {
        title: `Latihan · ${PROB.TOPIC_NAME[pick.topic] || 'Campur'}`,
        questions: qs,
        onFinish: (r) => CORE.result(box, {
          title: 'Latihan selesai!', emoji: r.correct >= r.total * 0.8 ? '🏆' : '💪', score: r.score,
          lines: [`Benar <b>${r.correct}</b> dari ${r.total} soal`, `Lihat posisimu di <a href="#/papan">Papan Skor</a>`],
          again: () => app.querySelector('#startPractice').click(),
          back: () => go('#/'),
        }),
      });
    };
  }

  function pageGame() {
    return `
    <section class="page">
      <h1 class="title-line">Minigame</h1>
      <p class="lead">30 minigame dalam 3 tingkat. Skor dari setiap soal ikut masuk ke Papan Skor.</p>
      ${TIERS.map((t) => `
        <h2 class="sec">${t.emoji} ${t.label} <small>${t.blurb}</small></h2>
        <div class="grid-games">
          ${GAMES.filter((g) => g.tier === t.key).map((g, i) => `
            <a class="card game-tile reveal tier-${t.key}" href="#/game/${g.id}" style="animation-delay:${i * 40}ms">
              <span class="tile-emoji bounce">${g.emoji}</span>
              <h3>${g.title}</h3>
              <p>${g.desc}</p>
            </a>`).join('')}
        </div>`).join('')}
    </section>`;
  }

  function pageGamePlay(id) {
    const g = GAMES.find((x) => x.id === id);
    if (!g) return `<section class="page"><p>Minigame tidak ditemukan. <a href="#/game">Kembali</a></p></section>`;
    return `
    <section class="page">
      <a class="back" href="#/game">← Semua minigame</a>
      <div class="play-box" id="play"></div>
    </section>`;
  }

  function mountGame(id) {
    const g = GAMES.find((x) => x.id === id);
    if (!g) return;
    const box = app.querySelector('#play');
    g.mount(box, { back: () => go('#/game') });
  }

  async function pagePapan() {
    const rows = await LB.list();
    const me = LB.player();
    const body = rows.length === 0
      ? `<div class="card empty reveal">Belum ada skor. Ayo kerjakan latihan atau minigame!</div>`
      : `<div class="table-wrap card reveal"><table class="board">
          <thead><tr><th>#</th><th>Nama</th><th class="hide-sm">Level</th><th>Poin</th><th title="Mudah">M</th><th title="Sedang">S</th><th title="Sulit">Sl</th><th class="hide-sm">Dikerjakan</th><th class="hide-sm">Game</th></tr></thead>
          <tbody>
            ${rows.map((p, i) => {
              const tot = (p.attempted[1] || 0) + (p.attempted[2] || 0) + (p.attempted[3] || 0);
              return `<tr class="${p.name === me ? 'me' : ''}" style="animation-delay:${i * 50}ms">
                <td><span class="rank r${i + 1}">${i + 1}</span></td>
                <td><b>${esc(p.name)}</b></td>
                <td class="hide-sm">${LB.level(p.points)}</td>
                <td><b>${p.points}</b></td>
                <td>${p.solved[1] || 0}</td><td>${p.solved[2] || 0}</td><td>${p.solved[3] || 0}</td>
                <td class="hide-sm">${tot}</td><td class="hide-sm">${p.games || 0}</td>
              </tr>`;
            }).join('')}
          </tbody></table></div>`;
    return `
    <section class="page">
      <h1 class="title-line">Papan Skor 🏆</h1>
      <div class="notice reveal ${cfgRemote() ? 'ok' : ''}">${cfgRemote()
        ? '🌐 Mode bersama aktif: skor dari semua pemain ditampilkan.'
        : '📱 Mode lokal: skor tersimpan di browser ini. Untuk papan skor bersama semua orang, lihat README (hubungkan backend di config.js).'}</div>
      <div class="legend reveal">
        <span>Poin: <b>Mudah 10</b> · <b>Sedang 25</b> · <b>Sulit 50</b> per soal benar</span>
        <span>Kolom M/S/Sl = jumlah soal benar per tingkat</span>
      </div>
      <div class="row-gap"><button class="btn ghost" id="refresh">↻ Muat ulang</button>
        <button class="btn ghost" id="rename">✎ Ganti nama (${esc(me || 'Tamu')})</button></div>
      ${body}
    </section>`;
  }

  // ---------- Modal nama pemain ----------
  function askName(force) {
    if (LB.player() && !force) return;
    const m = document.getElementById('modal');
    m.hidden = false;
    const inp = m.querySelector('input');
    inp.value = LB.player();
    setTimeout(() => inp.focus(), 60);
    const save = () => {
      const v = inp.value.trim();
      if (!v) { inp.classList.add('err'); CORE.FX.shake(inp); return; }
      LB.setPlayer(v); m.hidden = true; toast(`Halo, ${v}! 👋`); render();
    };
    m.querySelector('button').onclick = save;
    inp.onkeydown = (e) => { if (e.key === 'Enter') save(); };
  }

  // ---------- Router ----------
  let lastRoute = '';
  async function render() {
    const h = location.hash.replace(/^#\/?/, '');
    const [a, b] = h.split('/');
    const route = a || '';
    lastRoute = route;
    document.querySelectorAll('[data-route]').forEach((el) => el.classList.toggle('on', el.dataset.route === (route || 'home')));
    document.querySelector('#nameChip').textContent = '👤 ' + (LB.player() || 'Tamu');
    let html = '';
    if (route === '' || route === 'home') html = pageHome();
    else if (route === 'belajar' && b) {
      const L = LESSONS.find((x) => x.id === b);
      html = L ? lessonView(L) : pageBelajar();
    }
    else if (route === 'belajar') html = pageBelajar();
    else if (route === 'latihan') html = pageLatihan(b);
    else if (route === 'game' && b) html = pageGamePlay(b);
    else if (route === 'game') html = pageGame();
    else if (route === 'papan') html = await pagePapan();
    else html = `<section class="page"><div class="card">Halaman tidak ditemukan. <a href="#/">Ke beranda</a></div></section>`;

    app.innerHTML = `<div class="page-enter">${html}</div>`;
    if (route === 'belajar' && b) { const L = LESSONS.find((x) => x.id === b); if (L) wireLessonQuiz(L); }
    if (route === 'latihan') wireLatihan(b);
    if (route === 'game' && b) mountGame(b);
    if (route === 'papan') {
      document.getElementById('refresh') && (document.getElementById('refresh').onclick = render);
      const r = document.getElementById('rename'); if (r) r.onclick = () => askName(true);
    }
    CORE.math(app);
    revealAll(app);
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', render);
  document.getElementById('nameChip').onclick = () => askName(true);
  askName(false);
  render();
})();
