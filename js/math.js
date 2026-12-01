/* Fungsi-fungsi matematika vektor & matriks (dipakai di pelajaran, latihan, dan minigame) */
var LA = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const r2 = (x) => Math.round(x * 100) / 100;
  const rad = (d) => (d * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;

  const V = {
    add: (a, b) => a.map((x, i) => x + b[i]),
    sub: (a, b) => a.map((x, i) => x - b[i]),
    scale: (k, a) => a.map((x) => k * x),
    dot: (a, b) => a.reduce((s, x, i) => s + x * b[i], 0),
    norm: (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0)),
    cross: (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    angle: (a, b) => deg(Math.acos(clamp(V.dot(a, b) / (V.norm(a) * V.norm(b)), -1, 1))),
    scalarProj: (a, b) => V.dot(a, b) / V.norm(b),          // comp_b(a)
    vectorProj: (a, b) => V.scale(V.dot(a, b) / V.dot(b, b), b), // proj_b(a)
    unit: (a) => V.scale(1 / V.norm(a), a),
    dist: (p, q) => V.norm(V.sub(q, p)),
    triple: (a, b, c) => V.dot(a, V.cross(b, c)),                // volume paralelepipedum
  };

  // Matriks 2x2 m = [[a,b],[c,d]]
  const matVec = (m, x) => [m[0][0] * x[0] + m[0][1] * x[1], m[1][0] * x[0] + m[1][1] * x[1]];

  function eig2(m) {
    const [[a, b], [c, d]] = m;
    const tr = a + d;
    const det = a * d - b * c;
    const disc = tr * tr - 4 * det;
    if (disc < 0) return { real: false, tr, det };
    const s = Math.sqrt(disc);
    return { real: true, tr, det, l1: (tr + s) / 2, l2: (tr - s) / 2 };
  }

  // Vektor eigen untuk nilai eigen lam (dari baris pertama (A-λI)x=0)
  function eigvecFor(m, lam) {
    const [[a, b], [c, d]] = m;
    let x = [b, lam - a];
    if (Math.abs(x[0]) < 1e-12 && Math.abs(x[1]) < 1e-12) x = [d - lam, -c];
    return x;
  }

  // Cek apakah x adalah vektor eigen: Ax paralel dengan x (cross 2D = 0)
  const isEigen = (m, x, tol = 1e-6) => {
    const y = matVec(m, x);
    return Math.abs(x[0] * y[1] - x[1] * y[0]) < tol;
  };

  // Determinan 2D dari dua vektor (z-komponen cross 2D)
  const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];

  return { clamp, r2, rad, deg, V, matVec, eig2, eigvecFor, isEigen, cross2 };
})();

if (typeof module !== 'undefined') module.exports = LA;
