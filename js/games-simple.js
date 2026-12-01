/* 10 minigame SEDERHANA */
var GAMES_SIMPLE = (function () {
  const { V, r2 } = LA;
  const { make, one, asMC, rnd, nz, v2, pick, numChoices } = PROB;
  const { math, FX, runQuiz, result } = CORE;

  // Pembungkus: kuis berbasis bank soal
  function quizGame(def) {
    return {
      ...def,
      tier: 'mudah',
      mount(el, ctx) {
        const again = () => this.mount(el, ctx);
        const qs = def.make();
        runQuiz(el, {
          title: def.title,
          questions: qs,
          time: def.time || 0,
          lives: def.lives || 0,
          onFinish: (r) => {
            LB.recordGame({ gameId: def.id, score: r.score, bonus: Math.round(r.score / 2) });
            result(el, {
              title: 'Permainan selesai!',
              emoji: def.emoji,
              score: r.score,
              lines: [`Jawaban benar: <b>${r.correct}</b> dari ${r.total}`],
              again,
              back: ctx.back,
            });
          },
        });
      },
    };
  }

  // Pilihan vektor (mc) — satu benar, tiga pengecoh
  function vecChoices(correct, decoys) {
    const fmt = (v) => `$(${v.map((x) => r2(x)).join(',\\ ')})$`;
    const list = [correct, ...decoys].map((v) => ({ v, s: fmt(v) }));
    const uniq = [];
    for (const it of list) if (!uniq.find((u) => u.s === it.s)) uniq.push(it);
    while (uniq.length < 4) uniq.push({ v: [rnd(-9, 9), rnd(-9, 9)], s: '' });
    uniq.forEach((u) => { if (!u.s) u.s = fmt(u.v); });
    const picked = uniq.slice(0, 4);
    const correctS = fmt(correct);
    for (let i = picked.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [picked[i], picked[j]] = [picked[j], picked[i]]; }
    return { choices: picked.map((p) => p.s), ans: picked.findIndex((p) => p.s === correctS) };
  }

  const games = [];

  // 1. Tebak Panjang — norma vektor (waktu 90 detik)
  games.push(quizGame({
    id: 's1', title: 'Tebak Panjang', emoji: '📏', time: 90,
    desc: 'Hitung panjang (norma) vektor secepat mungkin. Ada batas waktu 90 detik!',
    make: () => Array.from({ length: 8 }, () => one('vec', 1)),
  }));

  // 2. Benar atau Salah — tegak lurus (mc)
  games.push(quizGame({
    id: 's2', title: 'Tegak Lurus?', emoji: '📐', lives: 3,
    desc: 'Dua vektor tegak lurus jika dot product-nya nol. Tebak dengan benar! (3 nyawa)',
    make: () => Array.from({ length: 10 }, () => {
      const a = v2();
      let b = v2();
      if (Math.random() < 0.5) { const k = nz(1, 2); b = [-a[1] * k, a[0] * k]; } // tegak lurus
      const d = V.dot(a, b);
      return { topic: 'dot', diff: 1, type: 'mc', choices: ['Ya, tegak lurus', 'Tidak'], ans: d === 0 ? 0 : 1, q: `$\\vec a=${PROB.T2(a)}$ dan $\\vec b=${PROB.T2(b)}$. Apakah keduanya tegak lurus?`, expl: `$\\vec a\\cdot\\vec b=${d}$` };
    }),
  }));

  // 3. Dot Kilat — dot product (waktu 45 detik, 3 nyawa)
  games.push(quizGame({
    id: 's3', title: 'Dot Kilat', emoji: '⚡', time: 45, lives: 3,
    desc: 'Hitung hasil kali titik dengan cepat. Salah 3 kali, permainan berakhir.',
    make: () => Array.from({ length: 20 }, () => one('dot', 1)),
  }));

  // 4. Tebak Sudut — sudut dalam derajat (pilihan ganda)
  games.push(quizGame({
    id: 's4', title: 'Tebak Sudut', emoji: '🧭',
    desc: 'Pilih sudut yang benar antara dua vektor 2D.',
    make: () => Array.from({ length: 8 }, () => {
      let a = v2(), b = v2();
      const ang = Math.round(V.angle(a, b));
      const { choices, ans } = numChoices(ang, 0);
      return { topic: 'dot', diff: 2, type: 'mc', choices: choices.map((c) => `${c}°`), ans, q: `Berapa sudut (derajat, dibulatkan) antara $\\vec a=${PROB.T2(a)}$ dan $\\vec b=${PROB.T2(b)}$?`, expl: `$\\cos\\theta=\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec a\\|\\|\\vec b\\|}$, sudut ≈ ${ang}°` };
    }),
  }));

  // 5. Tambah Vektor — pilih hasil penjumlahan (pilihan ganda)
  games.push(quizGame({
    id: 's5', title: 'Tambah Vektor', emoji: '➕',
    desc: 'Pilih vektor hasil penjumlahan dua vektor.',
    make: () => Array.from({ length: 10 }, () => {
      const a = v2(), b = v2();
      const s = V.add(a, b);
      const d1 = [s[0] + 1, s[1]], d2 = [s[0], s[1] - 2], d3 = V.sub(a, b);
      const { choices, ans } = vecChoices(s, [d1, d2, d3]);
      return { topic: 'vec', diff: 1, type: 'mc', choices, ans, q: `$\\vec a=${PROB.T2(a)}$ dan $\\vec b=${PROB.T2(b)}$. Manakah $\\vec a+\\vec b$?`, expl: `Jumlahkan komponen seletak: $(${a[0]}+${b[0]},\\ ${a[1]}+${b[1]})=(${s[0]},${s[1]})$` };
    }),
  }));

  // 6. Vektor Satuan — pilih vektor satuan searah (pilihan ganda)
  games.push(quizGame({
    id: 's6', title: 'Vektor Satuan', emoji: '🔵',
    desc: 'Vektor satuan searah $\\vec a$ memiliki panjang 1. Temukan yang benar!',
    make: () => Array.from({ length: 8 }, () => {
      const a = v2(); const n = V.norm(a); const u = V.unit(a);
      const decoy1 = a, decoy2 = V.scale(0.5, u), decoy3 = [-u[0], -u[1]];
      const { choices, ans } = vecChoices(u, [decoy1, decoy2, decoy3]);
      return { topic: 'vec', diff: 2, type: 'mc', choices, ans, q: `Mana vektor satuan yang searah dengan $\\vec a=${PROB.T2(a)}$ (panjang ≈ ${r2(n)})?`, expl: `$\\hat a=\\dfrac{\\vec a}{\\|\\vec a\\|}$ dengan panjang 1` };
    }),
  }));

  // 7. Sifat Dot — benar/salah sifat (mc)
  const STATEMENTS = [
    ['$\\vec a\\cdot\\vec b=\\vec b\\cdot\\vec a$', 0, 'Dot product bersifat komutatif.'],
    ['$\\vec a\\cdot\\vec a=\\|\\vec a\\|^2$', 0, 'Ini sifat dasar dot product.'],
    ['Hasil dot product adalah sebuah vektor', 1, 'Hasil dot product berupa skalar, bukan vektor.'],
    ['$(k\\vec a)\\cdot\\vec b=k(\\vec a\\cdot\\vec b)$', 0, 'Skalar bisa dikeluarkan dari dot product.'],
    ['$\\vec a\\cdot\\vec b=\\vec a\\cdot\\vec c$ selalu berarti $\\vec b=\\vec c$', 1, 'Tidak selalu: $\\vec a$ bisa tegak lurus $\\vec b-\\vec c$.'],
    ['Jika $\\vec a\\cdot\\vec b=0$, maka $\\vec a$ dan $\\vec b$ tegak lurus', 0, 'Dot product nol berarti $\\cos 90^\\circ=0$.'],
  ];
  games.push(quizGame({
    id: 's7', title: 'Benar atau Salah', emoji: '✅', lives: 3,
    desc: 'Cek apakah pernyataan tentang dot product itu benar. Pertahankan nyawamu!',
    make: () => Array.from({ length: 10 }, () => {
      const [s, a, e] = pick(STATEMENTS);
      return { topic: 'dot', diff: 1, type: 'mc', choices: ['Benar', 'Salah'], ans: a, q: `Pernyataan: ${s}`, expl: e };
    }),
  }));

  // 9. Titik Tengah & Jarak — isian angka
  games.push(quizGame({
    id: 's9', title: 'Titik Tengah', emoji: '🎯', time: 120,
    desc: 'Cari koordinat titik tengah dan jarak antara dua titik. Ketik angkanya.',
    make: () => Array.from({ length: 8 }, () => {
      const p = [rnd(-6, 6), rnd(-6, 6)], q2 = [rnd(-6, 6), rnd(-6, 6)];
      const mid = [(p[0] + q2[0]) / 2, (p[1] + q2[1]) / 2];
      const d = V.dist(p, q2);
      if (Math.random() < 0.5) return { topic: 'vec', diff: 1, type: 'num', tol: 0.011, ans: mid[0], q: `Titik $P=(${p})$ dan $Q=(${q2})$. Berapa x-koordinat titik tengah PQ?`, expl: `$\\dfrac{${p[0]}+${q2[0]}}{2}=${mid[0]}$` };
      return { topic: 'vec', diff: 2, type: 'num', tol: 0.011, ans: r2(d), q: `Titik $P=(${p})$ dan $Q=(${q2})$. Berapa jarak PQ? (2 desimal)`, expl: `$\\sqrt{(${q2[0] - p[0]})^2+(${q2[1] - p[1]})^2}\\approx ${r2(d)}$` };
    }),
  }));

  // 10. Kuis Campur Mudah — campuran semua topik tingkat mudah
  games.push(quizGame({
    id: 's10', title: 'Campur Mudah', emoji: '🌈', time: 150, lives: 3,
    desc: 'Campuran soal mudah dari semua topik. Waktu 150 detik dan 3 nyawa.',
    make: () => make('mix', 1, 12),
  }));

  // ----- Permainan memori: pasangkan konsep dengan rumus -----
  games.push({
    id: 's11', title: 'Pasangan Rumus', emoji: '🃏', tier: 'mudah',
    desc: 'Cocokkan nama konsep dengan rumusnya. Klik dua kartu untuk membuka.',
    mount(el, ctx) {
      const PAIRS = [
        ['Panjang vektor', '$\\sqrt{a_1^2+a_2^2}$'],
        ['Dot product', '$a_1b_1+a_2b_2$'],
        ['Sudut antar vektor', '$\\arccos\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec a\\|\\|\\vec b\\|}$'],
        ['Luas jajar genjang', '$|a_1b_2-a_2b_1|$'],
        ['Skalar proyeksi', '$\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec b\\|}$'],
        ['Vektor satuan', '$\\dfrac{\\vec a}{\\|\\vec a\\|}$'],
        ['Norma cross product', '$\\|\\vec a\\|\\|\\vec b\\|\\sin\\theta$'],
        ['Volume paralelepipedum', '$|\\vec a\\cdot(\\vec b\\times\\vec c)|$'],
      ];
      const cards = [];
      PAIRS.forEach(([k, v], i) => { cards.push({ id: i, t: k }); cards.push({ id: i, t: v }); });
      for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
      let open = [], matched = 0, moves = 0, lock = false;
      el.innerHTML = `
        <div class="gm-head"><div class="gm-title">Pasangan Rumus</div>
        <div class="gm-stats"><span>🔁 <b data-m>0</b> langkah</span><span>✔ <b data-ok>0</b>/${PAIRS.length}</span></div></div>
        <div class="memo" data-grid></div>`;
      const grid = el.querySelector('[data-grid]');
      cards.forEach((c, idx) => {
        const d = document.createElement('button');
        d.className = 'mcard';
        d.setAttribute('aria-label', 'Kartu tersembunyi');
        d.innerHTML = `<span class="mback">?</span><span class="mface">${c.t}</span>`;
        d.onclick = () => {
          if (lock || d.classList.contains('open') || d.classList.contains('done')) return;
          d.classList.add('open'); math(d);
          open.push({ d, c });
          if (open.length === 2) {
            moves++; el.querySelector('[data-m]').textContent = moves;
            lock = true;
            const [x, y] = open;
            if (x.c.id === y.c.id) {
              setTimeout(() => {
                x.d.classList.add('done'); y.d.classList.add('done');
                matched++; el.querySelector('[data-ok]').textContent = matched;
                const [cx, cy] = FX.at(x.d);
                FX.float('Cocok! +25', cx - 40, cy - 20, '#00b894');
                FX.confetti(cx, cy, 40);
                LB.recordQuestion({ diff: 2, correct: true });
                open = []; lock = false;
                if (matched === PAIRS.length) {
                  LB.recordGame({ gameId: 's11', score: Math.max(10, 200 - moves * 5), bonus: 20 });
                  result(el, { title: 'Semua pasangan ketemu!', emoji: '🃏', score: Math.max(10, 200 - moves * 5), lines: [`Selesai dalam ${moves} langkah`], again: () => this.mount(el, ctx), back: ctx.back });
                }
              }, 350);
            } else {
              LB.recordQuestion({ diff: 2, correct: false });
              setTimeout(() => { x.d.classList.remove('open'); y.d.classList.remove('open'); open = []; lock = false; }, 800);
            }
          }
        };
        grid.appendChild(d);
      });
    },
  });

  return games;
})();

if (typeof module !== 'undefined') module.exports = GAMES_SIMPLE;
