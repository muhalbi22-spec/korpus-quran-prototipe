// Lapisan terjemahan A. Hassan, Al-Furqan (Tafsir Qur'an), Penerbit Al-Ikhwan, Surabaya.
// Sumber kebenaran: data/sumber/hassan-alfurqan-terjemahan.json (transkripsi dari pindaian buku beserta nomor halamannya).
// Skrip ini hanya menyalin isi berkas itu ke blok HASSAN di index.html; jangan sunting blok itu dengan tangan.
//
// Pakai:
//   node tools/pasang-hassan.js        tulis blok HASSAN di index.html
//   node tools/pasang-hassan.js --cek  periksa blok di index.html sama dengan berkas sumber (keluar 1 bila berbeda)
const fs = require('fs');
const path = require('path');
const akar = path.join(__dirname, '..');
const BERKAS_HTML = path.join(akar, 'index.html');
const BERKAS_SUMBER = path.join(akar, 'data', 'sumber', 'hassan-alfurqan-terjemahan.json');
const AWAL = '// MULAI HASSAN: dibuat tools/pasang-hassan.js dari data/sumber/hassan-alfurqan-terjemahan.json; jangan disunting manual.';
const AKHIR = '// SELESAI HASSAN';
const JANGKAR = '// SELESAI MUHAMMADIYAH';

function blok(html) {
  const a = html.indexOf('const KASUS='), b = html.indexOf('const state=');
  const { VERSES } = new Function(html.slice(a, b) + ';return {VERSES};')();
  const S = JSON.parse(fs.readFileSync(BERKAS_SUMBER, 'utf8'));
  const baris = VERSES.map((v) => {
    const d = S.data[`${v.sn}:${v.n}`];
    if (!d) throw new Error(`QS ${v.sn}:${v.n} tidak ada di berkas sumber`);
    return ` '${v.si}:${v.n}':${JSON.stringify({ t: d.t, h: d.h, ...(S.pemetaan[`${v.sn}:${v.n}`] ? { p: S.pemetaan[`${v.sn}:${v.n}`] } : {}) })},`;
  });
  const sumber = { nama: S.sumber, penerbit: S.penerbit, tahun: S.tahun, status: S.status };
  return [AWAL, `const HASSAN_SUMBER=${JSON.stringify(sumber)};`, 'const HASSAN={', ...baris, '};', AKHIR].join('\n');
}

const html = fs.readFileSync(BERKAS_HTML, 'utf8');
const baru = blok(html);
const a = html.indexOf(AWAL), b = html.indexOf(AKHIR);
if (process.argv.includes('--cek')) {
  const sama = a >= 0 && b > a && html.slice(a, b + AKHIR.length) === baru;
  console.log(sama ? 'Blok HASSAN sesuai berkas sumber' : 'Blok HASSAN berbeda dari berkas sumber');
  process.exit(sama ? 0 : 1);
}
let hasil;
if (a >= 0 && b > a) hasil = html.slice(0, a) + baru + html.slice(b + AKHIR.length);
else {
  const j = html.indexOf(JANGKAR);
  if (j < 0) throw new Error('Jangkar blok MUHAMMADIYAH tidak ditemukan di index.html');
  hasil = html.slice(0, j + JANGKAR.length) + '\n' + baru + html.slice(j + JANGKAR.length);
}
fs.writeFileSync(BERKAS_HTML, hasil);
console.log('Blok HASSAN ditulis ke index.html');
