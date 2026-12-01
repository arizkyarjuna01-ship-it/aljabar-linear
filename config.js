/* Konfigurasi.
   remoteUrl kosong = papan skor hanya tersimpan di browser (mode lokal).
   Isi dengan URL endpoint JSON agar papan skor terlihat oleh semua orang.
   Kontrak endpoint: GET -> array JSON pemain; POST (text/plain, body JSON pemain) -> simpan. Lihat README.md.
*/
var CONFIG = {
  remoteUrl: 'https://script.google.com/macros/s/AKfycbxoc9rNjYM8BvTgvAyWpcoLW4BeTBj42acgqdn_fmWJxmPaRAyx-AzZYWQoiVw9T_D-6g/exec',
};
