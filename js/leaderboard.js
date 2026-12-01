/* Papan skor.
   - Mode lokal (default): skor tersimpan di browser tiap pemain.
   - Mode bersama: isi CONFIG.remoteUrl di config.js dengan endpoint JSON (GET = daftar, POST = kirim skor).
     Lihat README.md untuk contoh backend gratis (Google Apps Script / Supabase / Firebase).
   - Setiap pemain juga punya "study": total detik belajar (dari timer di halaman materi). */
var LB = (function () {
  const KEY = 'la_lb_v2';
  const PKEY = 'la_player_v2';
  const cfg = (typeof CONFIG !== 'undefined' && CONFIG) || {};
  const POINTS = { 1: 10, 2: 25, 3: 50 };

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* penyimpanan penuh/diblokir */ } };

  const player = () => localStorage.getItem(PKEY) || '';
  const setPlayer = (name) => localStorage.setItem(PKEY, name.trim().slice(0, 20));

  function blank(name) {
    return { name, points: 0, solved: { 1: 0, 2: 0, 3: 0 }, attempted: { 1: 0, 2: 0, 3: 0 }, games: 0, gameBest: {} };
  }

  // Waktu belajar (detik). Disimpan di gameBest._study agar ikut tersinkron ke backend
  // tanpa perlu mengubah skema kolom di Google Sheet.
  const studyOf = (p) => (p && p.gameBest && p.gameBest._study) || 0;

  // Simpan satu perubahan. push=false: hanya simpan lokal (dipakai saat timer berjalan).
  function commit(name, mutate, push = true) {
    const d = load();
    const p = d[name] || blank(name);
    mutate(p);
    d[name] = p;
    save(d);
    if (push && cfg.remoteUrl) pushRemote(p).catch(() => {});
    return p;
  }

  // Satu soal latihan: diff 1-3, correct = benar/salah
  function recordQuestion({ name, diff, correct }) {
    const n = name || player() || 'Tamu';
    return commit(n, (p) => {
      p.attempted[diff] = (p.attempted[diff] || 0) + 1;
      if (correct) {
        p.solved[diff] = (p.solved[diff] || 0) + 1;
        p.points += POINTS[diff];
      }
    });
  }

  // Satu sesi minigame selesai: score = skor game, bonus = poin tambahan
  function recordGame({ name, gameId, score, bonus }) {
    const n = name || player() || 'Tamu';
    return commit(n, (p) => {
      p.games += 1;
      p.gameBest[gameId] = Math.max(p.gameBest[gameId] || 0, score || 0);
      p.points += bonus || 0;
    });
  }

  // Tambah waktu belajar (detik)
  function addStudy({ name, seconds, push = true }) {
    const n = name || player() || 'Tamu';
    const s = Math.round(seconds || 0);
    if (s <= 0) return null;
    return commit(n, (p) => { p.gameBest = p.gameBest || {}; p.gameBest._study = studyOf(p) + s; }, push);
  }

  async function pushRemote(p) {
    await fetch(cfg.remoteUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' }, // hindari preflight CORS
      body: JSON.stringify(p),
    });
  }

  // Ambil daftar skor: dari remote (jika ada) lalu digabung dengan lokal.
  // by: 'points' (default) atau 'study' (urut waktu belajar)
  async function list(by = 'points') {
    const local = Object.values(load());
    if (!cfg.remoteUrl) return sort(local, by);
    try {
      const res = await fetch(cfg.remoteUrl, { cache: 'no-store' });
      const remote = await res.json();
      const map = {};
      for (const r of [...remote, ...local]) {
        const cur = map[r.name];
        if (!cur) { map[r.name] = { ...r }; continue; }
        const best = (r.points || 0) > (cur.points || 0) ? r : cur;
        const st = Math.max(studyOf(cur), studyOf(r));
        map[r.name] = { ...best, gameBest: { ...(best.gameBest || {}), _study: st } };
      }
      return sort(Object.values(map), by);
    } catch (e) {
      return sort(local, by);
    }
  }

  const total = (p) => (p.solved[1] || 0) + (p.solved[2] || 0) + (p.solved[3] || 0);
  const sort = (arr, by) => arr.sort((a, b) => {
    const sp = (b.points || 0) - (a.points || 0), ss = studyOf(b) - studyOf(a);
    if (by === 'study') return ss || sp || total(b) - total(a);
    return sp || ss || total(b) - total(a);
  });

  const level = (pts) => {
    const lv = [[0, 'Pemula 🌱'], [200, 'Penjelajah 🧭'], [600, 'Ahli Vektor 🏹'], [1500, 'Master Aljabar 🧠'], [3000, 'Legenda Linear 👑']];
    let name = lv[0][1];
    for (const [min, n] of lv) if (pts >= min) name = n;
    return name;
  };

  return { player, setPlayer, recordQuestion, recordGame, addStudy, list, total, level, studyOf, remote: () => !!cfg.remoteUrl };
})();

if (typeof module !== 'undefined') module.exports = LB;
