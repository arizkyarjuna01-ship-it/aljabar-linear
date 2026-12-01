/* 10 minigame PALING KOMPLEKS (soal bertahap multi-langkah, boss battle, final challenge) */
var GAMES_HARD = (function () {
  const { V, r2, cross2, deg } = LA;
  const { intEigMatrix, rnd, nz, pick, make, T2, T3, Tm } = PROB;
  const { runQuiz, runSteps, result, canvas, grid, arrow, FX } = CORE;

  // Kerangka permainan langkah-demi-langkah
  function stepGame(def) {
    return {
      ...def,
      tier: 'sulit',
      mount(el, ctx) {
        el.innerHTML = '';
        const again = () => this.mount(el, ctx);
        const box = document.createElement('div');
        const pre = def.pre ? def.pre(el) : null;
        el.appendChild(box);
        const steps = def.steps();
        runSteps(box, {
          title: def.title,
          steps,
          onFinish: (r) => {
            LB.recordGame({ gameId: def.id, score: r.score * 20, bonus: r.score * 10 });
            result(el, { title: 'Selesai, kerja bagus!', emoji: def.emoji, score: r.score * 20, lines: [`Langkah benar: <b>${r.correct}</b> dari ${r.total}`], again, back: ctx.back });
          },
        });
        return pre;
      },
    };
  }

  const games = [];

  // 21. Solver Eigen 2×2 — langkah demi langkah
  games.push(stepGame({
    id: 'h1', title: 'Solver Eigen 2×2', emoji: '🧮',
    desc: 'Dari matriks 2×2, hitung trace, determinan, dua nilai eigen, lalu rasio vektor eigen.',
    steps() {
      const e = intEigMatrix(); const [[a, b], [c, d]] = e.m; const big = Math.max(e.l1, e.l2), small = Math.min(e.l1, e.l2);
      const M = `$A=${Tm(e.m)}$`;
      return [
        { q: `${M}. Hitung <b>trace</b> (jumlah diagonal).`, ans: a + d, expl: `trace $= ${a}+${d} = ${a + d}$`, hint: 'Jumlahkan elemen diagonal utama.', diff: 2 },
        { q: `Hitung <b>determinan</b> $\\det A = ad - bc$.`, ans: a * d - b * c, expl: `$\\det A=${a}\\cdot${d}-${b}\\cdot${c}=${a * d - b * c}$`, hint: 'Kali diagonal utama, kurangi kali diagonal sekunder.', diff: 2 },
        { q: 'Nilai eigen <b>terbesar</b> λ₁ (gunakan trace dan determinan).', ans: big, expl: `Persamaan $\\lambda^2-${a + d}\\lambda+${a * d - b * c}=0$ menghasilkan $\\lambda_1=${big}$`, hint: 'Cari dua bilangan yang jumlahnya trace dan hasil kalinya determinan.', diff: 3 },
        { q: 'Nilai eigen <b>terkecil</b> λ₂.', ans: small, expl: `$\\lambda_2=${small}$`, diff: 3 },
        { q: `Untuk λ₁ = ${big}, dari baris pertama $(a-\\lambda)x_1+bx_2=0$ dengan $x_1=1$. Berapa $x_2$?`, ans: big - a, tol: 0.011, expl: `$(${a}-${big})\\cdot1+${b}x_2=0 \\Rightarrow x_2=${big - a}$`, hint: `Pindahkan suku: x₂ = (λ − a)·x₁, dan b = 1.`, diff: 3 },
      ];
    },
  }));

  // 22. Gauss-Jordan Lab — bentuk A−λI lalu cek konsistensi
  games.push(stepGame({
    id: 'h2', title: 'Gauss-Jordan Lab', emoji: '🧪',
    desc: 'Bentuk (A − λI), cari rasio vektor eigen, lalu cek bahwa baris kedua ikut terpenuhi.',
    steps() {
      const e = intEigMatrix(); const [[a, b], [c, d]] = e.m; const lam = e.l2;
      return [
        { q: `Diketahui $A=${Tm(e.m)}$ dan $\\lambda=${lam}$. Hitung elemen (1,1) dari $A-\\lambda I$.`, ans: a - lam, expl: `$${a}-(${lam})=${a - lam}$`, diff: 2 },
        { q: 'Hitung elemen (2,2) dari $A-\\lambda I$.', ans: d - lam, expl: `$${d}-(${lam})=${d - lam}$`, diff: 2 },
        { q: `Baris pertama memberi $(${a - lam})x_1+${b}x_2=0$. Dengan $x_1=1$, berapa $x_2$?`, ans: lam - a, expl: `$x_2=-(${a - lam})=${lam - a}$`, hint: 'Pindahkan ke ruas kanan dan bagi dengan koefisien x₂ (=1).', diff: 3 },
        { q: `Cek baris kedua: $${c}\\cdot1+(${d - lam})\\cdot x_2$ dengan $x_2=${lam - a}$. Hasilnya berapa?`, ans: 0, expl: 'Hasilnya 0, jadi sistem konsisten. Vektor eigen valid!', hint: 'Kalikan lalu jumlahkan.', diff: 3 },
      ];
    },
  }));

  // 23. Sarrus Master — cross product 3D komponen demi komponen
  games.push(stepGame({
    id: 'h3', title: 'Sarrus Master', emoji: '✖️',
    desc: 'Hitung a × b komponen demi komponen dengan metode Sarrus, lalu panjangnya.',
    steps() {
      const a = PROB.v3(), b = PROB.v3();
      const c = V.cross(a, b);
      return [
        { q: `$\\vec a=${T3(a)}$, $\\vec b=${T3(b)}$. Komponen-<b>x</b> dari $\\vec a\\times\\vec b$ = $a_2b_3-a_3b_2$?`, ans: c[0], expl: `$(${a[1]})(${b[2]})-(${a[2]})(${b[1]})=${c[0]}$`, diff: 2 },
        { q: 'Komponen-<b>y</b> = $a_3b_1-a_1b_3$?', ans: c[1], expl: `$(${a[2]})(${b[0]})-(${a[0]})(${b[2]})=${c[1]}$`, hint: 'Polanya: a₃b₁ − a₁b₃ (urutan sengaja berbeda dari komponen x dan z).', diff: 2 },
        { q: 'Komponen-<b>z</b> = $a_1b_2-a_2b_1$?', ans: c[2], expl: `$(${a[0]})(${b[1]})-(${a[1]})(${b[0]})=${c[2]}$`, diff: 2 },
        { q: `Hitung panjang $\\|\\vec a\\times\\vec b\\|$ (2 desimal).`, ans: r2(V.norm(c)), expl: `$\\sqrt{${c.map((x) => x * x).join('+')}}\\approx ${r2(V.norm(c))}$`, diff: 3 },
      ];
    },
  }));

  // 24. Segitiga Pro — sisi, sudut (dot), dan luas (cross)
  games.push(stepGame({
    id: 'h4', title: 'Segitiga Pro', emoji: '🔺',
    desc: 'Dari tiga titik, hitung dot product, panjang sisi, sudut A, dan luas segitiga.',
    steps() {
      let A, B, C, ab, ac, cr;
      do {
        A = [rnd(-4, 4), rnd(-4, 4)]; B = [rnd(-4, 4), rnd(-4, 4)]; C = [rnd(-4, 4), rnd(-4, 4)];
        ab = V.sub(B, A); ac = V.sub(C, A); cr = cross2(ab, ac);
      } while (cr === 0 || V.norm(ab) === 0 || V.norm(ac) === 0);
      const dt = V.dot(ab, ac), ang = Math.round(deg(Math.acos(dt / (V.norm(ab) * V.norm(ac)))) * 10) / 10;
      return [
        { q: `Titik $A(${A})$, $B(${B})$, $C(${C})$. Hitung vektor $\\overrightarrow{AB}$ dan $\\overrightarrow{AC}$. Masukkan hasil <b>dot product</b> $\\overrightarrow{AB}\\cdot\\overrightarrow{AC}$.`, ans: dt, expl: `$\\overrightarrow{AB}=(${ab}),\\ \\overrightarrow{AC}=(${ac})$, dot $=${dt}$`, diff: 2 },
        { q: 'Panjang sisi $|AB|$ (2 desimal)?', ans: r2(V.norm(ab)), expl: `$|AB|=\\sqrt{${ab.map((x) => x * x).join('+')}}\\approx${r2(V.norm(ab))}$`, diff: 2 },
        { q: 'Panjang sisi $|AC|$ (2 desimal)?', ans: r2(V.norm(ac)), expl: `$|AC|\\approx${r2(V.norm(ac))}$`, diff: 2 },
        { q: 'Sudut di titik A dalam derajat (1 desimal) dengan $\\cos A=\\dfrac{\\overrightarrow{AB}\\cdot\\overrightarrow{AC}}{|AB||AC|}$.', ans: ang, tol: 0.11, expl: `$\\angle A\\approx ${ang}^\\circ$`, hint: 'Gunakan arccos dari langkah-langkah sebelumnya.', diff: 3 },
        { q: 'Luas segitiga ABC (2 desimal) = ½|cross 2D|?', ans: r2(Math.abs(cr) / 2), expl: `$|a_1b_2-a_2b_1|/2=${r2(Math.abs(cr) / 2)}$`, diff: 3 },
      ];
    },
  }));

  // 25. Paralelepipedum — volume dengan triple product
  games.push(stepGame({
    id: 'h5', title: 'Paralelepipedum', emoji: '📦',
    desc: 'Hitung volume kotak miring dari tiga vektor: cross product dulu, lalu dot product.',
    steps() {
      const a = [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)], b = [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)], c = [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)];
      const bc = V.cross(b, c);
      const vol = V.triple(a, b, c);
      return [
        { q: `$\\vec a=${T3(a)}$, $\\vec b=${T3(b)}$, $\\vec c=${T3(c)}$. Hitung komponen-x dari $\\vec b\\times\\vec c$.`, ans: bc[0], expl: `$b_2c_3-b_3c_2=${bc[0]}$`, diff: 2 },
        { q: 'Komponen-y dari $\\vec b\\times\\vec c$?', ans: bc[1], expl: `$b_3c_1-b_1c_3=${bc[1]}$`, diff: 2 },
        { q: 'Komponen-z dari $\\vec b\\times\\vec c$?', ans: bc[2], expl: `$b_1c_2-b_2c_1=${bc[2]}$`, diff: 2 },
        { q: 'Hitung $\\vec a\\cdot(\\vec b\\times\\vec c)$ (hasil bertanda).', ans: vol, expl: `$=${vol}$`, diff: 3 },
        { q: 'Volume paralelepipedum = |hasil di atas|?', ans: Math.abs(vol), expl: `Volume $=${Math.abs(vol)}$ satuan kubik`, diff: 3 },
      ];
    },
  }));

  // 26. Boss Battle — kuis sulit campuran dengan nyawa
  games.push({
    id: 'h6', title: 'Boss Battle: Penjaga Ruang Vektor', emoji: '🐉', tier: 'sulit',
    desc: 'Kalahkan bos dengan 10 soal sulit. Kamu punya 3 nyawa. Satu kesalahan menghabiskan satu nyawa.',
    mount(el, ctx) {
      const again = () => this.mount(el, ctx);
      runQuiz(el, {
        title: '🐉 Boss Battle: Penjaga Ruang Vektor',
        questions: make('mix', 3, 10),
        lives: 3,
        onFinish: (r) => {
          const pts = r.score * 2;
          LB.recordGame({ gameId: 'h6', score: r.score, bonus: pts });
          const won = r.correct >= 7;
          result(el, { title: won ? 'Bos berhasil dikalahkan! 🏆' : 'Bos masih berdiri…', emoji: won ? '🏆' : '🐉', score: r.score, lines: [`Jawaban benar: <b>${r.correct}</b> dari ${r.total}`, won ? 'Kamu menang! Poin bonus ×2.' : 'Butuh minimal 7 benar untuk menang.'], again, back: ctx.back });
        },
      });
    },
  });

  // 27. Rantai Eigen — tiga matriks berurutan
  games.push(stepGame({
    id: 'h7', title: 'Rantai Eigen', emoji: '🔗',
    desc: 'Tiga matriks berantai. Untuk tiap matriks, cari dua nilai eigennya.',
    steps() {
      const out = [];
      for (let k = 0; k < 3; k++) {
        const e = intEigMatrix();
        const big = Math.max(e.l1, e.l2), small = Math.min(e.l1, e.l2);
        out.push({ q: `Matriks ${k + 1}: $A=${Tm(e.m)}$. Nilai eigen <b>terbesar</b>?`, ans: big, expl: `$\\lambda\\in\\{${e.l1}},\\,${e.l2}\\}$, terbesar = ${big}`, diff: 3 });
        out.push({ q: `Matriks ${k + 1} (sama). Nilai eigen <b>terkecil</b>?`, ans: small, expl: `Terkecil = ${small}`, hint: 'Hitung det(A−λI)=0 lalu pilih yang lebih kecil.', diff: 3 });
      }
      return out;
    },
  }));

  // 28. Kerja & Gaya — W = F·d dengan visual animasi
  {
    let F = [1, 0], d = [1, 0]; // nilai dibuat sekali per ronde (di pre), dipakai juga di steps
    games.push(stepGame({
      id: 'h8', title: 'Kerja & Gaya', emoji: '💪',
      desc: 'Gaya F dan perpindahan d membentuk kerja W = F·d. Hitung langkah demi langkah sambil melihat balok bergerak.',
      pre(el) {
        F = [nz(-5, 5), nz(-5, 5)];
        d = [nz(-6, 6), nz(-6, 6)];
        const wrap = document.createElement('div');
        wrap.className = 'kerja-wrap';
        el.insertBefore(wrap, el.firstChild);
        const cv = canvas(wrap, 0.55, 520);
        let t = 0, raf = null;
        const draw = () => {
          const { ctx, st } = cv; ctx.clearRect(0, 0, st.w, st.h);
          const s = Math.min(st.w, st.h) / 14, ox = st.w * 0.2, oy = st.h * 0.75;
          grid(ctx, st.w, st.h, s, ox, oy);
          const p = (Math.sin(t) + 1) / 2; // balok bolak-balik sepanjang d
          const bx = ox + d[0] * s * p, by = oy - d[1] * s * p;
          ctx.fillStyle = 'rgba(0,184,148,.85)'; ctx.fillRect(bx - 14, by - 14, 28, 28);
          arrow(ctx, ox, oy, ox + F[0] * s, oy - F[1] * s, '#e17055', 3, 'F');
          arrow(ctx, ox, oy, ox + d[0] * s, oy - d[1] * s, '#6c5ce7', 3, 'd');
        };
        cv.st.redraw = draw;
        const loop = () => {
          if (!cv.c.isConnected) return; // berhenti saat halaman ditinggalkan
          t += 0.03; draw();
          raf = requestAnimationFrame(loop);
        };
        loop();
        return () => { cancelAnimationFrame(raf); };
      },
      steps() {
        const W = V.dot(F, d);
        const nF = V.norm(F), nd = V.norm(d);
        const ang = Math.round(V.angle(F, d) * 10) / 10;
        return [
          { q: `Gaya $\\vec F=${T2(F)}$ dan perpindahan $\\vec d=${T2(d)}$. Hitung kerja $W=\\vec F\\cdot\\vec d$.`, ans: W, expl: `$W=${F[0]}\\cdot${d[0]}+${F[1]}\\cdot${d[1]}=${W}$ J`, diff: 2 },
          { q: 'Berapa besar gaya $\\|\\vec F\\|$ (2 desimal)?', ans: r2(nF), expl: `$\\sqrt{${F[0] * F[0] + F[1] * F[1]}}\\approx${r2(nF)}$ N`, diff: 2 },
          { q: 'Berapa panjang perpindahan $\\|\\vec d\\|$ (2 desimal)?', ans: r2(nd), expl: `$\\|\\vec d\\|\\approx${r2(nd)}$ m`, diff: 2 },
          { q: 'Sudut antara $\\vec F$ dan $\\vec d$ dalam derajat (1 desimal)?', ans: ang, tol: 0.11, expl: `$\\cos\\theta=\\dfrac{W}{\\|\\vec F\\|\\|\\vec d\\|}$ menghasilkan $\\theta\\approx${ang}^\\circ$`, hint: 'Pakai rumus cos θ dari dot product.', diff: 3 },
          { q: 'Komponen gaya searah perpindahan (skalar proyeksi) $=W/\\|\\vec d\\|$ (2 desimal)?', ans: r2(W / nd), expl: `$W/\\|\\vec d\\|\\approx${r2(W / nd)}$`, hint: 'Hanya bagian gaya yang searah d yang ikut menghasilkan kerja.', diff: 3 },
        ];
      },
    }));
  }

  // 29. Kombinasi Linear — cari c₁, c₂ dengan aturan Cramer
  games.push(stepGame({
    id: 'h9', title: 'Kombinasi Linear', emoji: '⚖️',
    desc: 'Temukan koefisien c₁, c₂ sehingga c₁u + c₂v = w, lewat determinan (aturan Cramer).',
    steps() {
      let u, v, D;
      do { u = [nz(-4, 4), nz(-4, 4)]; v = [nz(-4, 4), nz(-4, 4)]; D = cross2(u, v); } while (D === 0);
      const c1 = rnd(-3, 3), c2 = rnd(-3, 3);
      const w = V.add(V.scale(c1, u), V.scale(c2, v));
      const Dx = cross2(w, v), Dy = cross2(u, w);
      return [
        { q: `$\\vec u=${T2(u)}$, $\\vec v=${T2(v)}$. Hitung $D=u_1v_2-u_2v_1$.`, ans: D, expl: `$D=${D}$`, diff: 2 },
        { q: `Untuk $\\vec w=${T2(w)}$, hitung $D_x=w_1v_2-w_2v_1$.`, ans: Dx, expl: `$D_x=${Dx}$`, diff: 3 },
        { q: 'Hitung $D_y=u_1w_2-u_2w_1$.', ans: Dy, expl: `$D_y=${Dy}$`, diff: 3 },
        { q: 'Koefisien $c_1=D_x/D$?', ans: c1, expl: `$c_1=${Dx}/${D}=${c1}$`, diff: 3 },
        { q: 'Koefisien $c_2=D_y/D$?', ans: c2, expl: `$c_2=${Dy}/${D}=${c2}$`, diff: 3 },
      ];
    },
  }));

  // 30. Final Challenge — 15 soal campuran, 3 menit, nyawa 3, poin bonus ganda
  games.push({
    id: 'h10', title: 'Final Challenge: Juara Linear Algebra', emoji: '👑', tier: 'sulit',
    desc: '15 soal campuran dari semua topik dalam 3 menit dengan 3 nyawa. Poin bonus ganda!',
    mount(el, ctx) {
      const again = () => this.mount(el, ctx);
      runQuiz(el, {
        title: '👑 Final Challenge',
        questions: make('mix', 0, 15),
        time: 180,
        lives: 3,
        onFinish: (r) => {
          const bonus = r.score * 2;
          LB.recordGame({ gameId: 'h10', score: r.score, bonus });
          result(el, { title: 'Final Challenge selesai!', emoji: '👑', score: r.score, lines: [`Benar: <b>${r.correct}</b> dari ${r.total}`, `Bonus poin ganda: <b>+${bonus}</b>`], again, back: ctx.back });
        },
      });
    },
  });

  return games;
})();

if (typeof module !== 'undefined') module.exports = GAMES_HARD;
