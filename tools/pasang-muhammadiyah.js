// Lapisan terjemahan QuranMu Digital (Muhammadiyah) untuk tab Terjemahan paralel dan fitur lain.
// Teks disalin apa adanya oleh skrip; jangan diketik atau dirapikan manual.
//
// Pakai:
//   node tools/pasang-muhammadiyah.js --unduh  ambil ulang dari quran.muhammadiyah.or.id ke data/sumber/quranmu-terjemahan-id.json
//   node tools/pasang-muhammadiyah.js          tulis blok MUHAMMADIYAH di index.html dari berkas sumber itu
//   node tools/pasang-muhammadiyah.js --cek    hanya memeriksa blok di index.html sama dengan berkas sumber (keluar 1 bila berbeda)
//
// Catatan sumber (dicek 1 Desember 2026): situs tidak mencantumkan sumber terjemahannya, dan untuk 143 ayat purwarupa
// teksnya identik dengan terjemahan Kemenag (138 ayat, sebagian hanya beda tanda baca) atau dengan teks Kemenag daring
// yang dikutip NU Online (5 ayat). Karena itu lapisan ini dilabeli "QuranMu Digital (Muhammadiyah)", bukan terjemahan
// resmi Majelis Tarjih.
const fs = require('fs');
const path = require('path');
const akar = path.join(__dirname, '..');
const BERKAS_HTML = path.join(akar, 'index.html');
const BERKAS_SUMBER = path.join(akar, 'data', 'sumber', 'quranmu-terjemahan-id.json');
const URL_SITUS = 'https://quran.muhammadiyah.or.id/';
const AWAL = '// MULAI MUHAMMADIYAH: dibuat tools/pasang-muhammadiyah.js dari data/sumber/quranmu-terjemahan-id.json; jangan disunting manual.';
const AKHIR = '// SELESAI MUHAMMADIYAH';

const bacaData = (html) => {
  const a = html.indexOf('const KASUS='), b = html.indexOf('const state=');
  return new Function(html.slice(a, b) + ';return {VERSES};')();
};

const ENTITAS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const dekode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    : ENTITAS[e.toLowerCase()] ?? m);

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const tanggal = (d) => `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
const jeda = (ms) => new Promise((r) => setTimeout(r, ms));

async function ambil(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (korpus-quran-prototipe)' } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
}

async function unduh() {
  const { VERSES } = bacaData(fs.readFileSync(BERKAS_HTML, 'utf8'));
  const beranda = await ambil(URL_SITUS);
  const slug = {};
  for (const m of beranda.matchAll(/href="\/([a-z-]+)" class="surat-card"[^>]*>\s*<div class="nomor-surat">(\d+)<\/div>/g)) slug[+m[2]] = m[1];
  const surah = [...new Set(VERSES.map((v) => v.sn))];
  const data = {};
  for (const sn of surah) {
    if (!slug[sn]) throw new Error(`Surah ${sn} tidak ditemukan di beranda QuranMu`);
    const hal = await ambil(URL_SITUS + slug[sn]);
    for (const m of hal.matchAll(/<div class="trans-block trans-id" id="terjemahan-(\d+)">([\s\S]*?)<\/div>/g)) {
      const k = `${sn}:${m[1]}`;
      if (VERSES.some((v) => `${v.sn}:${v.n}` === k)) data[k] = dekode(m[2]).trim();
    }
    console.log(`QS ${sn} (${slug[sn]}): ${Object.keys(data).filter((k) => k.startsWith(sn + ':')).length} ayat`);
    await jeda(1500);
  }
  const hilang = VERSES.filter((v) => !data[`${v.sn}:${v.n}`]).map((v) => `${v.sn}:${v.n}`);
  if (hilang.length) throw new Error('Ayat tanpa terjemahan: ' + hilang.join(', '));
  const isi = {
    sumber: 'QuranMu Digital (quran.muhammadiyah.or.id)',
    url: URL_SITUS,
    diakses: tanggal(new Date()),
    catatan: 'Disalin apa adanya dari elemen terjemahan Indonesia di setiap halaman surah. Situs tidak mencantumkan sumber terjemahannya; teksnya identik dengan terjemahan Kemenag edisi daring. Kunci: nomor surah:nomor ayat.',
    data,
  };
  fs.writeFileSync(BERKAS_SUMBER, JSON.stringify(isi, null, 1) + '\n');
  console.log(`Ditulis ${path.relative(akar, BERKAS_SUMBER)}: ${Object.keys(data).length} ayat`);
}

function blok(html) {
  const { VERSES } = bacaData(html);
  const S = JSON.parse(fs.readFileSync(BERKAS_SUMBER, 'utf8'));
  const baris = VERSES.map((v) => {
    const t = S.data[`${v.sn}:${v.n}`];
    if (!t) throw new Error(`QS ${v.sn}:${v.n} tidak ada di berkas sumber`);
    return ` '${v.si}:${v.n}':${JSON.stringify(t)},`;
  });
  return [
    AWAL,
    `const MUHAMMADIYAH_SUMBER={nama:${JSON.stringify(S.sumber)},url:${JSON.stringify(S.url)},diakses:${JSON.stringify(S.diakses)}};`,
    'const MUHAMMADIYAH={',
    ...baris,
    '};',
    AKHIR,
  ].join('\n');
}

function pasang(cekSaja) {
  const html = fs.readFileSync(BERKAS_HTML, 'utf8');
  const baru = blok(html);
  const a = html.indexOf(AWAL), b = html.indexOf(AKHIR);
  if (cekSaja) {
    const sama = a >= 0 && b > a && html.slice(a, b + AKHIR.length) === baru;
    console.log(sama ? 'Blok MUHAMMADIYAH sesuai berkas sumber' : 'Blok MUHAMMADIYAH berbeda dari berkas sumber');
    process.exit(sama ? 0 : 1);
  }
  let hasil;
  if (a >= 0 && b > a) hasil = html.slice(0, a) + baru + html.slice(b + AKHIR.length);
  else {
    const jangkar = 'const NU_TERTUNDA={};';
    const j = html.indexOf(jangkar);
    if (j < 0) throw new Error('Jangkar NU_TERTUNDA tidak ditemukan di index.html');
    hasil = html.slice(0, j + jangkar.length) + '\n' + baru + html.slice(j + jangkar.length);
  }
  fs.writeFileSync(BERKAS_HTML, hasil);
  console.log('Blok MUHAMMADIYAH ditulis ke index.html');
}

if (process.argv.includes('--unduh')) unduh().catch((e) => { console.error(e.message); process.exit(1); });
else pasang(process.argv.includes('--cek'));
