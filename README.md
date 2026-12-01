# Aljabar Linear Interaktif

Web pembelajaran Linear Algebra (IMT01503103) untuk Minggu 12–15: **Konsep Vektor**, **Dot Product**, **Cross Product**, dan **Nilai & Vektor Eigen**.

Isinya:

- **Materi** dengan konsep utama, analogi, langkah demi langkah, contoh, dan mini kuis (diringkas dari slide LA 12–15).
- **Latihan soal acak** dalam 3 tingkat (Mudah 10 poin, Sedang 25 poin, Sulit 50 poin per soal benar).
- **Papan skor** yang mencatat jumlah soal yang dikerjakan per tingkat kesulitan, poin, dan jumlah minigame yang dimainkan.
- **30 minigame**: 10 sederhana, 10 kompleks (interaktif dengan kanvas), dan 10 paling kompleks (soal bertahap, boss battle, final challenge).
- Responsif untuk HP, tablet, dan laptop (iOS dan Android), dengan navigasi bawah di layar kecil dan animasi yang bisa dimatikan lewat pengaturan "kurangi gerakan" di perangkat.

Tidak ada build step. Ini HTML, CSS, dan JavaScript murni, jadi bisa langsung di-host di GitHub Pages.

## Struktur

```
index.html          halaman utama (SPA berbasis hash)
config.js           konfigurasi papan skor bersama (remoteUrl)
css/style.css       tampilan, responsif, animasi
js/math.js          fungsi vektor & matriks
js/problems.js      bank soal acak (4 topik × 3 tingkat)
js/lessons.js       isi materi
js/leaderboard.js   papan skor (lokal atau bersama)
js/games-core.js    mesin kuis, langkah bertahap, kanvas, efek
js/games-simple.js  10 minigame sederhana
js/games-complex.js 10 minigame kompleks
js/games-hard.js    10 minigame paling kompleks
```

## Menjalankan secara lokal

Buka `index.html` di browser, atau jalankan server statis:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Deploy ke GitHub Pages

Setelah file-file di atas ada di repo, buka **Settings → Pages → Deploy from a branch → main / (root)**, lalu klik **Save**.

Setelah beberapa menit, situs tersedia di `https://<username>.github.io/aljabar-linear/`.

## Papan skor bersama (dilihat semua orang)

Secara default, skor hanya tersimpan di browser tiap pemain (localStorage). Situs statis tidak punya database, jadi agar skor semua orang terkumpul di satu tempat, perlu backend kecil. Setelah endpoint tersedia, isi `config.js`:

```js
var CONFIG = { remoteUrl: 'https://endpoint-anda' };
```

Kontrak endpoint:

- `GET remoteUrl` → mengembalikan array JSON berisi pemain: `[{ name, points, solved:{1,2,3}, attempted:{1,2,3}, games, gameBest }]`
- `POST remoteUrl` (body JSON, `Content-Type: text/plain`) → menyimpan atau memperbarui satu pemain (kunci: `name`).

Opsi gratis: **Google Apps Script** (Web App, akses "Anyone") atau **Supabase / Firebase** (tabel `players`). Jika ingin dibantu menghubungkannya, kirimkan pilihan layanannya.

## Catatan

- Soal diacak setiap sesi, sehingga satu topik punya ratusan variasi.
- Rumus dan contoh diambil dari slide. Soal latihan di slide yang berupa gambar dibuat ulang dengan angka lain.
- Materi ini bersifat pendamping. Tetap rujuk slide dan dosen untuk ujian.
