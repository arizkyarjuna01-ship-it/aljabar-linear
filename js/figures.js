/* Ilustrasi (SVG) dan rumus/istilah penting untuk tiap materi.
   Semua gambar dibuat dari kode: tajam di layar apa pun, tanpa unduhan, dan bisa dipakai offline. */
var VISUAL = (function () {
  const C = { v: '#6c5ce7', g: '#00b894', p: '#e84393', r: '#e17055', k: '#7a7796' };
  const S = 36, OX = 84, OY = 188;           // skala 1 satuan = 36 px, titik asal di (84,188)
  const X = (x) => +(OX + x * S).toFixed(1);
  const Y = (y) => +(OY - y * S).toFixed(1);
  const W = 340, H = 260;

  const defs = Object.keys(C).map((k) =>
    `<marker id="m-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C[k]}"/></marker>`
  ).join('');

  const grid = () => {
    let g = '';
    for (let i = -2; i <= 7; i++) g += `<line class="g-grid" x1="${X(i)}" y1="${Y(-2)}" x2="${X(i)}" y2="${Y(5)}"/>`;
    for (let j = -2; j <= 5; j++) g += `<line class="g-grid" x1="${X(-2)}" y1="${Y(j)}" x2="${X(7)}" y2="${Y(j)}"/>`;
    g += `<line class="g-axis" x1="${X(-2)}" y1="${Y(0)}" x2="${X(7)}" y2="${Y(0)}"/>`;
    g += `<line class="g-axis" x1="${X(0)}" y1="${Y(-2)}" x2="${X(0)}" y2="${Y(5)}"/>`;
    return g;
  };

  // Panah dalam koordinat layar (piksel SVG)
  const arr = (x1, y1, x2, y2, k, label, o = {}) => {
    const dash = o.dash ? ' stroke-dasharray="5 5"' : '';
    const cls = o.dash ? '' : ' class="vx"';
    const pl = o.dash ? '' : ' pathLength="1"';
    let s = `<line${cls}${pl} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C[k]}" stroke-width="${o.w || 3}" stroke-linecap="round"${dash} marker-end="url(#m-${k})" opacity="${o.dash ? 0.7 : 1}"/>`;
    if (label) s += `<text class="lb" x="${x2 + (o.lx ?? 8)}" y="${y2 + (o.ly ?? -8)}" fill="${C[k]}">${label}</text>`;
    return s;
  };
  // Panah dalam koordinat matematika (satuan grid)
  const vec = (from, to, k, label, o = {}) => arr(X(from[0]), Y(from[1]), X(to[0]), Y(to[1]), k, label, o);
  const guide = (a, b) => `<line class="guide" x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}"/>`;
  const text = (x, y, s, fill = 'currentColor', cls = 'lb') => `<text class="${cls}" x="${x}" y="${y}" fill="${fill}">${s}</text>`;
  const fig = (body, label) => `<svg class="fig-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;

  // 1. Vektor sebagai panah + komponen + norma
  const vec1 = () => fig(
    grid() + guide([3, 4], [3, 0]) + guide([3, 4], [0, 4]) +
    vec([0, 0], [3, 4], 'v', 'a = (3, 4)', { w: 4, lx: 6, ly: -6 }) +
    text(X(3) - 4, Y(0) + 18, '3', C.g) + text(X(0) - 16, Y(4) + 5, '4', C.g) +
    text(X(1.1), Y(2.6), '‖a‖ = √(9+16) = 5', C.v, 'lb'),
    'Vektor a = (3,4) dengan komponennya dan panjangnya 5');

  // 2. Penjumlahan dengan aturan jajar genjang
  const vec2 = () => fig(
    grid() +
    vec([3, 1], [4, 3], 'g', '', { dash: true }) + vec([1, 2], [4, 3], 'v', '', { dash: true }) +
    vec([0, 0], [3, 1], 'v', 'a', { w: 3 }) + vec([0, 0], [1, 2], 'g', 'b', { w: 3 }) +
    vec([0, 0], [4, 3], 'p', 'a + b = (4,3)', { w: 4, lx: 10, ly: -4 }),
    'Penjumlahan vektor a dan b membentuk jajar genjang');

  // 3. Dot product: proyeksi a pada b
  const dot1 = () => {
    const b = [4, 2], a = [5, 1];
    const k = (a[0] * b[0] + a[1] * b[1]) / (b[0] * b[0] + b[1] * b[1]);
    const f = [k * b[0], k * b[1]];
    return fig(
      grid() + guide(a, f) +
      vec([0, 0], b, 'g', 'b', { w: 3 }) + vec([0, 0], a, 'v', 'a', { w: 3 }) +
      vec([0, 0], f, 'p', 'proyeksi a pada b', { w: 5, lx: -40, ly: 22 }) +
      `<circle cx="${X(f[0])}" cy="${Y(f[1])}" r="4" fill="${C.p}"/>`,
      'Proyeksi vektor a pada b');
  };

  // 4. Dot = 0 berarti tegak lurus
  const dot2 = () => fig(
    grid() +
    `<path class="guide" d="M${X(0.5)},${Y(0)} L${X(0.5)},${Y(0.5)} L${X(0)},${Y(0.5)}" fill="none"/>` +
    vec([0, 0], [4, 0], 'v', 'a', { w: 3 }) + vec([0, 0], [0, 3], 'g', 'b', { w: 3 }) +
    text(X(1.3), Y(3.3), 'a · b = 0', C.p, 'lb') + text(X(1.3), Y(2.6), 'tegak lurus', C.p, 'lb'),
    'Dua vektor saling tegak lurus, dot product bernilai nol');

  // 5. Cross product: luas jajar genjang
  const cross1 = () => fig(
    grid() +
    `<polygon points="${X(0)},${Y(0)} ${X(3)},${Y(0)} ${X(4.5)},${Y(2.5)} ${X(1.5)},${Y(2.5)}" fill="${C.p}" fill-opacity=".22" stroke="${C.p}" stroke-dasharray="4 4"/>` +
    vec([0, 0], [3, 0], 'v', 'a', { w: 3, ly: 18 }) + vec([0, 0], [1.5, 2.5], 'g', 'b', { w: 3 }) +
    text(X(1.6), Y(1.1), 'Luas = |a × b|', C.p, 'lb'),
    'Luas jajar genjang yang dibentuk a dan b sama dengan panjang a × b');

  // 6. Aturan tangan kanan (x, y, lalu z keluar layar)
  const cross2 = () => fig(
    `<line class="g-axis" x1="${OX}" y1="${OY}" x2="${X(3.2)}" y2="${OY}"/>` +
    `<line class="g-axis" x1="${OX}" y1="${OY}" x2="${OX}" y2="${Y(3.2)}"/>` +
    arr(OX, OY, X(3), OY, 'v', 'a (x̂)', { w: 3, ly: 18 }) +
    arr(OX, OY, OX, Y(3), 'g', 'b (ŷ)', { w: 3, lx: 6 }) +
    `<path d="M${OX + 60},${OY} A60,60 0 0 0 ${OX},${OY - 60}" fill="none" stroke="${C.k}" stroke-width="2" stroke-dasharray="4 4" marker-end="url(#m-k)"/>` +
    arr(OX, OY, OX - 62, OY - 62, 'p', 'a × b (z, keluar layar)', { w: 4, lx: -10, ly: -10 }),
    'Aturan tangan kanan: a ke b memutar, ibu jari menunjuk a × b');

  // 7. Vektor eigen: arahnya tetap, hanya diskalakan
  const eig1 = () => fig(
    grid() +
    `<line class="guide" x1="${X(-1)}" y1="${Y(-1)}" x2="${X(4.6)}" y2="${Y(4.6)}"/>` +
    vec([0, 0], [1, 0], 'k', 'x', { w: 2 }) + vec([0, 0], [2, 1], 'g', 'Ax (berubah arah)', { w: 3, lx: 8, ly: 14 }) +
    vec([0, 0], [1, 1], 'v', 'v (eigen)', { w: 3, lx: -40, ly: 20 }) + vec([0, 0], [3, 3], 'p', 'Av = 3v', { w: 4, lx: 8, ly: -6 }),
    'Vektor eigen v tetap searah saat dikalikan A, sedangkan x berubah arah');

  // 8. Lingkaran satuan menjadi elips: sumbu elips = vektor eigen, panjang = nilai eigen
  const eig2 = () => fig(
    grid() +
    `<circle class="guide" cx="${OX}" cy="${OY}" r="${S}" fill="none"/>` +
    `<ellipse cx="${OX}" cy="${OY}" rx="${3 * S}" ry="${S}" transform="rotate(-45 ${OX} ${OY})" fill="${C.p}" fill-opacity=".2" stroke="${C.p}" stroke-width="3"/>` +
    text(X(2.4), Y(2.6), 'λ₁ = 3', C.p, 'lb') + text(X(0.5), Y(-1.4), 'λ₂ = 1', C.p, 'lb') +
    text(X(-1.9), Y(4.6), 'lingkaran satuan → elips', C.k, 'lb'),
    'Lingkaran satuan berubah menjadi elips; sumbunya vektor eigen');

  return {
    figures: {
      vec: [
        { t: 'Vektor sebagai panah', svg: vec1(), cap: 'Komponen (3,4) adalah jarak mendatar dan tegak. Panjangnya dari Pythagoras.' },
        { t: 'Penjumlahan jajar genjang', svg: vec2(), cap: 'Sambungkan ekor b ke kepala a. Hasilnya a + b.' },
      ],
      dot: [
        { t: 'Seberapa searah?', svg: dot1(), cap: 'Bayangan a di atas b adalah proyeksi. Dot product mengukur bagian yang searah.' },
        { t: 'Tegak lurus ⇒ dot = 0', svg: dot2(), cap: 'Jika sudut 90°, cos 90° = 0, sehingga dot product-nya nol.' },
      ],
      cross: [
        { t: 'Luas jajar genjang', svg: cross1(), cap: 'Panjang a × b sama dengan luas jajar genjang dari a dan b.' },
        { t: 'Aturan tangan kanan', svg: cross2(), cap: 'Putar dari a ke b dengan tangan kanan, ibu jari menunjuk hasilnya.' },
      ],
      eig: [
        { t: 'Arah yang tidak berubah', svg: eig1(), cap: 'Vektor eigen v tetap pada garis yang sama. Panjangnya berubah sebesar λ = 3.' },
        { t: 'Efek matriks pada lingkaran', svg: eig2(), cap: 'Sumbu elips berada pada arah vektor eigen. Nilai eigen adalah panjang sumbunya.' },
      ],
    },
    // Rumus penting: [nama, LaTeX]
    rumus: {
      vec: [
        ['Norma (ℝ²)', '\\|\\vec a\\|=\\sqrt{a_1^2+a_2^2}'],
        ['Penjumlahan', '\\vec a+\\vec b=(a_1+b_1,\\ a_2+b_2)'],
        ['Perkalian skalar', 'k\\vec a=(ka_1,\\ ka_2)'],
        ['Vektor satuan', '\\hat a=\\dfrac{\\vec a}{\\|\\vec a\\|}'],
      ],
      dot: [
        ['Definisi koordinat', '\\vec a\\cdot\\vec b=a_1b_1+a_2b_2'],
        ['Rumus sudut', '\\cos\\alpha=\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec a\\|\\|\\vec b\\|}'],
        ['Tegak lurus', '\\vec a\\cdot\\vec b=0'],
        ['Skalar proyeksi', '\\text{comp}_{\\vec b}\\vec a=\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec b\\|}'],
      ],
      cross: [
        ['Komponen (Sarrus)', '\\vec a\\times\\vec b=(a_2b_3-a_3b_2,\\ a_3b_1-a_1b_3,\\ a_1b_2-a_2b_1)'],
        ['Besar / luas', '\\|\\vec a\\times\\vec b\\|=\\|\\vec a\\|\\|\\vec b\\|\\sin\\alpha'],
        ['Luas segitiga', '\\tfrac12\\|\\vec a\\times\\vec b\\|'],
        ['Volume paralelepipedum', '|\\vec a\\cdot(\\vec b\\times\\vec c)|'],
      ],
      eig: [
        ['Persamaan dasar', 'A\\vec x=\\lambda\\vec x'],
        ['Persamaan karakteristik', '\\det(A-\\lambda I)=0'],
        ['Matriks 2×2', '\\lambda^2-(a+d)\\lambda+(ad-bc)=0'],
        ['Sistem vektor eigen', '(A-\\lambda I)\\vec x=\\vec 0'],
      ],
    },
    // Istilah kunci yang disorot di setiap materi
    istilah: {
      vec: ['Vektor', 'Magnitudo (norma)', 'Ekuivalen', 'Vektor satuan', 'Kombinasi linear'],
      dot: ['Dot product', 'Ortogonal', 'Proyeksi skalar', 'Sudut antara vektor'],
      cross: ['Cross product', 'Aturan tangan kanan', 'Determinan', 'Vektor normal'],
      eig: ['Nilai eigen λ', 'Vektor eigen', 'Persamaan karakteristik', 'Trace', 'Determinan'],
    },
  };
})();
