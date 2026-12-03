// Merekam tangkapan layar situs korpus untuk video demo (format vertikal 1080 x 1920).
// Teks Arab di video hanya berasal dari tangkapan layar situs, tidak pernah diketik ulang.
//
// Pemakaian:
//   node tools/video-demo/rekam-layar.js <index.html atau URL> <folder keluaran>
// Hasil: adegan-*.jpg dan sorot.json (koordinat bagian yang disorot, dalam piksel gambar).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [, , sumber, keluar] = process.argv;
if (!sumber || !keluar) {
  console.error('Pemakaian: node rekam-layar.js <index.html|URL> <folder keluaran>');
  process.exit(1);
}
const url = /^https?:/.test(sumber) ? sumber : 'file://' + path.resolve(sumber);
fs.mkdirSync(keluar, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, colorScheme: 'light' });
  // Fitur AI tidak dipanggil saat merekam: semua /api dijawab tiruan kosong.
  await p.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
  await p.goto(url);
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.fonts && document.fonts.ready);

  const sorot = {};
  const tab = async (k) => { await p.click(`[role=tab][data-tab="${k}"]`); await p.waitForTimeout(500); };
  // Memilih surah lewat nomor surah (1 = Al-Fatihah, 96 = Al-'Alaq) dan ayat lewat pemilih ayat.
  const ke = async (no, v) => {
    await p.evaluate((no) => { const o = [...document.querySelectorAll('[data-s]')].find((x) => (x.dataset.cari || '').startsWith(no + ' ')); if (o) o.click(); }, no);
    await p.waitForTimeout(300);
    // Tab Terjemahan paralel menampilkan seluruh surah, jadi tidak punya pemilih ayat.
    if (await p.$('#v-sel')) await p.selectOption('#v-sel', String(v));
    await p.waitForTimeout(500);
  };
  const potret = async (nama) => { await p.screenshot({ path: path.join(keluar, nama), type: 'jpeg', quality: 92 }); };
  // Kotak sebuah teks di layar (piksel gambar = piksel CSS x 2).
  const kotakTeks = (teks) => p.evaluate((teks) => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const i = n.textContent.indexOf(teks);
      if (i >= 0 && n.parentElement.offsetParent !== null) {
        n.parentElement.scrollIntoView({ block: 'center' });
        const r = document.createRange();
        r.setStart(n, i); r.setEnd(n, i + teks.length);
        const k = r.getBoundingClientRect();
        if (k.width) return { x: k.x * 2, y: k.y * 2, w: k.width * 2, h: k.height * 2 };
      }
    }
    return null;
  }, teks);

  // 1. Terjemahan paralel QS 96:15, sisipan "(ke dalam neraka)" disorot.
  await tab('para'); await ke(96, 15);
  sorot.paralel = await kotakTeks('(ke dalam neraka)');
  await p.waitForTimeout(300);
  sorot.paralel = await kotakTeks('(ke dalam neraka)');
  await potret('adegan-paralel.jpg');

  // 2. Baca dan i'rab: QS 1:1, kata pertama dibuka.
  await tab('baca'); await ke(1, 1);
  await p.evaluate(() => { const w = document.querySelector('.word'); if (w) w.click(); });
  await p.waitForTimeout(600);
  await p.evaluate(() => window.scrollTo(0, 0));
  await potret('adegan-baca.jpg');

  // 3. Treebank QS 1:1.
  await tab('tree');
  await p.evaluate(() => { const g = document.getElementById('tree-box'); if (g) g.scrollIntoView({ block: 'center' }); });
  await p.waitForTimeout(400);
  await potret('adegan-treebank.jpg');

  // 4. Peta sisipan QS 96:15.
  await tab('sisipan'); await ke(96, 15);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(400);
  await potret('adegan-sisipan.jpg');

  // 5. Makna kontekstual: kartu pertama.
  await tab('makna');
  await p.evaluate(() => { const c = document.querySelectorAll('.card')[1]; if (c) c.scrollIntoView({ block: 'start' }); window.scrollBy(0, -110); });
  await p.waitForTimeout(400);
  await potret('adegan-makna.jpg');

  fs.writeFileSync(path.join(keluar, 'sorot.json'), JSON.stringify(sorot, null, 1));
  console.log('selesai', sorot);
  await b.close();
})();
