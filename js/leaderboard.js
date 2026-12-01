/* Papan skor.
   - Mode lokal (default): skor tersimpan di browser tiap pemain.
   - Mode bersama: isi CONFIG.remoteUrl di config.js dengan endpoint JSON (GET = daftar, POST = kirim skor).
     Lihat README.md untuk contoh backend gratis (Google Apps Script / Supabase / Firebase).
*/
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

  // Simpan satu hasil. Pemanggil: lewat fungsi tersimpan di bawah.
  function commit(name, mutate) {
    const d = load();
    const p = d[name] || blank(name);
    mutate(p);
    d[name] = p;
    save(d);
    if (cfg.remoteUrl) pushRemote(p).catch(() => {});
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

  async function pushRemote(p) {
    await fetch(cfg.remoteUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' }, // hindari preflight CORS
      body: JSON.stringify(p),
    });
  }

  // Ambil daftar skor: dari remote (jika ada) lalu digabung dengan lokal
  async function list() {
    const local = Object.values(load());
    if (!cfg.remoteUrl) return sort(local);
    try {
      const res = await fetch(cfg.remoteUrl, { cache: 'no-store' });
      const remote = await res.json();
      const map = {};
      for (const r of [...remote, ...local]) {
        const cur = map[r.name];
        if (!cur || (r.points || 0) > (cur.points || 0)) map[r.name] = r;
      }
      return sort(Object.values(map));
    } catch (e) {
      return sort(local);
    }
  }

  const total = (p) => (p.solved[1] || 0) + (p.solved[2] || 0) + (p.solved[3] || 0);
  const sort = (arr) => arr.sort((a, b) => (b.points || 0) - (a.points || 0) || total(b) - total(a));

  const level = (pts) => {
    const lv = [[0, 'Pemula 🌱'], [200, 'Penjelajah 🧭'], [600, 'Ahli Vektor 🏹'], [1500, 'Master Aljabar 🧠'], [3000, 'Legenda Linear 👑']];
    let name = lv[0][1];
    for (const [min, n] of lv) if (pts >= min) name = n;
    return name;
  };

  return { player, setPlayer, recordQuestion, recordGame, list, total, level, remote: () => !!cfg.remoteUrl };
})();

if (typeof module !== 'undefined') module.exports = LB;
