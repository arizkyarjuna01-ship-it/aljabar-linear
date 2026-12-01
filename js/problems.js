/* Bank soal acak: 4 topik x 3 tingkat kesulitan.
   Setiap generator menghasilkan objek soal:
   { topic, diff, q (teks dengan $...$ untuk LaTeX), type:'num'|'mc', ans, choices?, tol?, expl }
*/
var PROB = (function () {
  const { V, r2, eig2, eigvecFor, matVec, isEigen, cross2, deg } = LA;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nz = (a, b) => { let x; do { x = rnd(a, b); } while (x === 0); return x; };
  const v2 = () => [nz(-6, 6), nz(-6, 6)];
  const v3 = () => [rnd(-5, 5), rnd(-5, 5), rnd(-5, 5)];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const T2 = (v) => `\\begin{pmatrix}${v[0]}\\\\${v[1]}\\end{pmatrix}`;
  const T3 = (v) => `\\begin{pmatrix}${v[0]}\\\\${v[1]}\\\\${v[2]}\\end{pmatrix}`;
  const Tm = (m) => `\\begin{pmatrix}${m[0][0]} & ${m[0][1]}\\\\${m[1][0]} & ${m[1][1]}\\end{pmatrix}`;
  const sgn = (x) => (x < 0 ? `- ${-x}` : `+ ${x}`);

  // Pilihan ganda angka: satu jawaban benar + 3 pengecoh
  function numChoices(ans, decimals = 2) {
    const fmt = (x) => (Number.isInteger(x) ? String(x) : r2(x).toFixed(decimals).replace(/\.?0+$/, ''));
    const set = new Set([fmt(ans)]);
    const cand = [ans + 1, ans - 1, ans + 2, -ans, ans * 2, ans + 0.5, ans - 0.5, ans + 3, ans - 3, ans / 2];
    for (const c of cand) {
      if (set.size >= 4) break;
      if (Math.abs(c - ans) < 1e-9) continue;
      set.add(fmt(c));
    }
    const arr = [...set];
    while (arr.length < 4) arr.push(String(arr.length * 7 + 11));
    const correct = fmt(ans);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return { choices: arr, ans: arr.indexOf(correct) };
  }

  // Helper: soal angka -> pilihan ganda (untuk game)
  function asMC(q) {
    const { choices, ans } = numChoices(q.ans);
    return { ...q, type: 'mc', choices, ans, tol: 0 };
  }

  // Matriks dengan nilai eigen bilangan bulat
  function intEigMatrix() {
    let l1, l2;
    do { l1 = rnd(-5, 5); l2 = rnd(-5, 5); } while (l1 === l2);
    const a = rnd(-4, 4), t = l1 + l2, det = l1 * l2, d = t - a, c = a * d - det;
    return { m: [[a, 1], [c, d]], l1, l2 };
  }

  const GEN = {
    vec: {
      1: [
        () => { const a = v2(); return { q: `Hitung panjang (norma) vektor $\\vec a=${T2(a)}$. Tulis hasil dengan 2 desimal.`, ans: r2(V.norm(a)), expl: `$\\|\\vec a\\|=\\sqrt{${a[0]}^2+${a[1]}^2}=\\sqrt{${a[0] * a[0] + a[1] * a[1]}}\\approx ${r2(V.norm(a))}$` }; },
        () => { const a = v2(), b = v2(); return { q: `Diketahui $\\vec a=${T2(a)}$ dan $\\vec b=${T2(b)}$. Berapa komponen <b>x</b> dari $\\vec a+\\vec b$?`, ans: a[0] + b[0], expl: `$\\vec a+\\vec b=(${a[0]}${sgn(b[0])},\\ ${a[1]}${sgn(b[1])})$, jadi x = ${a[0] + b[0]}` }; },
        () => { const a = v2(), k = nz(-3, 3); return { q: `Jika $\\vec a=${T2(a)}$, berapa komponen <b>y</b> dari $${k}\\vec a$?`, ans: k * a[1], expl: `Kalikan setiap komponen dengan ${k}: $y = ${k}\\times ${a[1]}= ${k * a[1]}$` }; },
      ],
      2: [
        () => { const a = v3(); return { q: `Hitung norma vektor $\\vec a=${T3(a)}$ (2 desimal).`, ans: r2(V.norm(a)), expl: `$\\|\\vec a\\|=\\sqrt{${a.map((x) => x * x).join('+')}}\\approx ${r2(V.norm(a))}$` }; },
        () => { const a = v2(); const n = V.norm(a); return { q: `Vektor satuan dari $\\vec a=${T2(a)}$ memiliki komponen x sebesar berapa? (2 desimal)`, ans: r2(a[0] / n), expl: `$\\hat a=\\dfrac{\\vec a}{\\|\\vec a\\|}$, maka x = ${a[0]}/${r2(n)} ≈ ${r2(a[0] / n)}` }; },
        () => { const a = v3(), b = v3(); return { q: `Hitung $\\vec a\\cdot\\vec b$ untuk $\\vec a=${T3(a)}$ dan $\\vec b=${T3(b)}$.`, ans: V.dot(a, b), expl: `$\\vec a\\cdot\\vec b=${a.map((x, i) => `(${x})(${b[i]})`).join(' + ')}=${V.dot(a, b)}$` }; },
      ],
      3: [
        () => { const p = v3(), q = v3(); const d = V.sub(q, p); return { q: `Titik $A=(${p.join(', ')})$ dan $B=(${q.join(', ')})$. Hitung jarak $|AB|$ (2 desimal).`, ans: r2(V.norm(d)), expl: `$\\vec{AB}=(${d.join(', ')})$, $|AB|=\\sqrt{${d.map((x) => x * x).join('+')}}\\approx ${r2(V.norm(d))}$` }; },
        () => { const a = v3(), k = nz(2, 4); const n = V.norm(a); return { q: `Panjang vektor $\\vec b=${k}\\vec a$ dengan $\\vec a=${T3(a)}$ adalah berapa? (2 desimal)`, ans: r2(k * n), expl: `$\\|k\\vec a\\|=|k|\\,\\|\\vec a\\|=${k}\\times ${r2(n)}=${r2(k * n)}$` }; },
      ],
    },
    dot: {
      1: [
        () => { const a = v2(), b = v2(); return { q: `Hitung hasil kali titik $\\vec a\\cdot\\vec b$ untuk $\\vec a=${T2(a)}$ dan $\\vec b=${T2(b)}$.`, ans: V.dot(a, b), expl: `$(${a[0]})(${b[0]})+(${a[1]})(${b[1]})=${V.dot(a, b)}$` }; },
        () => { const a = v2(), b = v2(); const d = V.dot(a, b); return { q: `Apakah $\\vec a=${T2(a)}$ dan $\\vec b=${T2(b)}$ saling tegak lurus?`, type: 'mc', choices: ['Ya, tegak lurus', 'Tidak'], ans: d === 0 ? 0 : 1, expl: `$\\vec a\\cdot\\vec b=${d}$. ${d === 0 ? 'Karena hasilnya 0, keduanya tegak lurus.' : 'Karena tidak 0, keduanya tidak tegak lurus.'}` }; },
        () => { const a = v3(), b = v3(); return { q: `Hitung $\\vec a\\cdot\\vec b$ untuk $\\vec a=${T3(a)}$ dan $\\vec b=${T3(b)}$.`, ans: V.dot(a, b), expl: `Kalikan komponen seletak lalu jumlahkan: ${V.dot(a, b)}` }; },
      ],
      2: [
        () => { const a = v2(), b = v2(); return { q: `Berapa sudut (derajat) antara $\\vec a=${T2(a)}$ dan $\\vec b=${T2(b)}$? (2 desimal)`, ans: r2(V.angle(a, b)), expl: `$\\cos\\theta=\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec a\\|\\|\\vec b\\|}$ sehingga $\\theta\\approx ${r2(V.angle(a, b))}^\\circ$` }; },
        () => { const a = v2(), b = v2(); const na = V.norm(a), nb = V.norm(b); return { q: `Diketahui $\\|\\vec a\\|=${r2(na)}$, $\\|\\vec b\\|=${r2(nb)}$ dan $\\vec a\\cdot\\vec b=${V.dot(a, b)}$. Berapa $\\cos\\theta$? (2 desimal)`, ans: r2(V.dot(a, b) / (na * nb)), tol: 0.011, expl: `$\\cos\\theta=\\dfrac{${V.dot(a, b)}}{${r2(na)}\\times ${r2(nb)}}\\approx ${r2(V.dot(a, b) / (na * nb))}$` }; },
        () => { const a = v3(), b = v3(); return { q: `Hitung $\\vec a\\cdot\\vec b$ jika panjang keduanya masing-masing 4 dan 5 dengan sudut $30^\\circ$. (2 desimal)`, ans: r2(20 * Math.cos(Math.PI / 6)), expl: `$4\\times5\\times\\cos 30^\\circ\\approx 17.32$` }; },
      ],
      3: [
        () => { const a = v2(), b = v2(); const pr = V.scalarProj(a, b); return { q: `Hitung skalar proyeksi (komponen) $\\vec a$ pada $\\vec b$ untuk $\\vec a=${T2(a)}$ dan $\\vec b=${T2(b)}$. (2 desimal)`, ans: r2(pr), expl: `$\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec b\\|}=\\dfrac{${V.dot(a, b)}}{${r2(V.norm(b))}}\\approx ${r2(pr)}$` }; },
        () => { const a = v3(), b = v3(); return { q: `Vektor $\\vec a=${T3(a)}$. Hitung komponen-x dari proyeksi vektor $\\vec a$ pada $\\vec b=${T3(b)}$. (2 desimal)`, ans: r2(V.vectorProj(a, b)[0]), expl: `Proyeksi vektor: $\\dfrac{\\vec a\\cdot\\vec b}{\\vec b\\cdot\\vec b}\\vec b$` }; },
        () => { const a = v2(), b = v2(); return { q: `Dengan rumus $\\cos\\theta=\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec a\\|\\|\\vec b\\|}$, cari sudut antara $\\vec a=${T2(a)}$ dan $\\vec b=${T2(b)}$ (derajat, 1 desimal).`, ans: Math.round(V.angle(a, b) * 10) / 10, tol: 0.11, expl: `Sudut ≈ ${Math.round(V.angle(a, b) * 10) / 10}°` }; },
      ],
    },
    cross: {
      1: [
        () => { const a = v2(), b = v2(); return { q: `Hitung komponen-z dari $\\vec a\\times\\vec b$ untuk vektor 2D $\\vec a=${T2(a)}$ dan $\\vec b=${T2(b)}$ (determinan $a_1b_2-a_2b_1$).`, ans: cross2(a, b), expl: `$(${a[0]})(${b[1]})-(${a[1]})(${b[0]})=${cross2(a, b)}$` }; },
        () => { const a = v3(), b = v3(); const c = V.cross(a, b); return { q: `Hitung komponen-<b>x</b> dari $\\vec a\\times\\vec b$ untuk $\\vec a=${T3(a)}$ dan $\\vec b=${T3(b)}$.`, ans: c[0], expl: `$a_2b_3-a_3b_2=(${a[1]})(${b[2]})-(${a[2]})(${b[1]})=${c[0]}$` }; },
        () => { const a = v3(), b = v3(); const c = V.cross(a, b); return { q: `Hitung komponen-<b>z</b> dari $\\vec a\\times\\vec b$ untuk $\\vec a=${T3(a)}$ dan $\\vec b=${T3(b)}$.`, ans: c[2], expl: `$a_1b_2-a_2b_1=${c[2]}$` }; },
      ],
      2: [
        () => { const a = rnd(2, 6), b = rnd(2, 6); const t = pick([30, 45, 60, 90]); return { q: `$|\\vec a|=${a}$, $|\\vec b|=${b}$ dan sudut antara keduanya $${t}^\\circ$. Berapa $|\\vec a\\times\\vec b|$? (2 desimal)`, ans: r2(a * b * Math.sin((t * Math.PI) / 180)), expl: `$|\\vec a\\times\\vec b|=|\\vec a||\\vec b|\\sin\\theta=${a}\\cdot${b}\\cdot\\sin ${t}^\\circ$` }; },
        () => { const a = v2(), b = v2(); return { q: `Hitung luas jajar genjang yang dibentuk oleh $\\vec a=${T2(a)}$ dan $\\vec b=${T2(b)}$ (nilai mutlak determinan).`, ans: Math.abs(cross2(a, b)), expl: `Luas $=|a_1b_2-a_2b_1|=|${cross2(a, b)}|=${Math.abs(cross2(a, b))}$` }; },
      ],
      3: [
        () => { const a = v3(), b = v3(); const c = V.cross(a, b); const area = V.norm(c) / 2; return { q: `Hitung luas segitiga yang dibentuk oleh $\\vec a=${T3(a)}$ dan $\\vec b=${T3(b)}$ (2 desimal).`, ans: r2(area), expl: `Luas segitiga $=\\tfrac12\\|\\vec a\\times\\vec b\\|=\\tfrac12\\cdot ${r2(V.norm(c))}\\approx ${r2(area)}$` }; },
        () => { const a = v3(), b = v3(), c = v3(); const vol = Math.abs(V.triple(a, b, c)); return { q: `Hitung volume paralelepipedum dari $\\vec a=${T3(a)}$, $\\vec b=${T3(b)}$, $\\vec c=${T3(c)}$ (gunakan $|\\vec a\\cdot(\\vec b\\times\\vec c)|$).`, ans: vol, expl: `$\\vec a\\cdot(\\vec b\\times\\vec c)=${V.triple(a, b, c)}$, volume $=${vol}$` }; },
      ],
    },
    eig: {
      1: [
        () => { const e = intEigMatrix(); const x = eigvecFor(e.m, e.l1); return { q: `Diketahui $A=${Tm(e.m)}$ dan $\\vec x=${T2(x)}$ adalah vektor eigen. Tentukan nilai eigen $\\lambda$ sehingga $A\\vec x=\\lambda\\vec x$.`, ans: e.l1, expl: `$A\\vec x=${T2(matVec(e.m, x))}=\\lambda\\,${T2(x)}$, maka $\\lambda=${e.l1}$` }; },
        () => { const e = intEigMatrix(); const x = eigvecFor(e.m, e.l2); return { q: `Diketahui $A=${Tm(e.m)}$. Apakah $\\vec x=${T2(x)}$ merupakan vektor eigen dari $A$?`, type: 'mc', choices: ['Ya', 'Tidak'], ans: isEigen(e.m, x) ? 0 : 1, expl: `Cek apakah $A\\vec x$ paralel dengan $\\vec x$. Ya, karena $\\vec x$ dibentuk dari nilai eigen $\\lambda=${e.l2}$.` }; },
      ],
      2: [
        () => { const e = intEigMatrix(); return { q: `Hitung nilai eigen terbesar dari $A=${Tm(e.m)}$.`, ans: Math.max(e.l1, e.l2), expl: `Akar karakteristik: $\\lambda=${e.l1}$ dan $\\lambda=${e.l2}$, terbesar $=${Math.max(e.l1, e.l2)}$` }; },
        () => { const e = intEigMatrix(); return { q: `Hitung trace ($a_{11}+a_{22}$) dari $A=${Tm(e.m)}$, lalu jumlah nilai eigennya. Masukkan hasilnya.`, ans: e.l1 + e.l2, expl: `Jumlah nilai eigen selalu sama dengan trace: ${e.l1 + e.l2}` }; },
        () => { const e = intEigMatrix(); return { q: `Hitung determinan $A=${Tm(e.m)}$. Itu sama dengan hasil kali nilai eigennya.`, ans: e.l1 * e.l2, expl: `$\\det A=\\lambda_1\\lambda_2=${e.l1}\\cdot ${e.l2}=${e.l1 * e.l2}$` }; },
      ],
      3: [
        () => { const e = intEigMatrix(); const lam = e.l1; const rat = lam - e.m[0][0]; return { q: `Matriks $A=${Tm(e.m)}$, nilai eigen $\\lambda=${lam}$. Dengan $(A-\\lambda I)\\vec x=0$, cari rasio $x_2/x_1$ (dengan $x_1=1$).`, ans: rat, expl: `Baris pertama: $(${e.m[0][0]}-${lam})x_1+${e.m[0][1]}x_2=0$, sehingga $x_2=${rat}\\,x_1$` }; },
        () => { const e = intEigMatrix(); return { q: `Matriks $A=${Tm(e.m)}$ memiliki nilai eigen $${e.l1}$ dan $${e.l2}$. Apa nilai eigen yang TERKECIL?`, ans: Math.min(e.l1, e.l2), expl: `Nilai eigen terkecil adalah ${Math.min(e.l1, e.l2)}` }; },
      ],
    },
  };

  const TOPIC_NAME = { vec: 'Vektor', dot: 'Dot Product', cross: 'Cross Product', eig: 'Eigen' };
  const DIFF_NAME = { 1: 'Mudah', 2: 'Sedang', 3: 'Sulit' };
  const POINTS = { 1: 10, 2: 25, 3: 50 };

  // Ambil satu soal acak
  function one(topic, diff) {
    const list = GEN[topic][diff];
    const q = pick(list)();
    return { topic, diff, type: 'num', tol: 0.011, ...q };
  }

  // Ambil n soal acak untuk topik/tingkat tertentu (tingkat 0 = campur)
  function make(topic, diff, n) {
    const out = [];
    const topics = topic === 'mix' ? Object.keys(GEN) : [topic];
    for (let i = 0; i < n; i++) {
      const t = pick(topics);
      const d = diff === 0 ? rnd(1, 3) : diff;
      out.push(one(t, d));
    }
    return out;
  }

  // Cek jawaban: untuk 'mc' indeks pilihan, untuk 'num' angka (dengan toleransi)
  function check(q, input) {
    if (q.type === 'mc') return Number(input) === q.ans;
    const x = typeof input === 'number' ? input : parseFloat(String(input).replace(',', '.'));
    if (Number.isNaN(x)) return false;
    return Math.abs(x - q.ans) <= (q.tol ?? 0.011);
  }

  return { GEN, TOPIC_NAME, DIFF_NAME, POINTS, one, make, check, asMC, numChoices, rnd, pick, nz, v2, v3, T2, T3, Tm, intEigMatrix };
})();

if (typeof module !== 'undefined') { global.LA = LA; module.exports = PROB; }
