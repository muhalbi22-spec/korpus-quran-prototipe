// Merekam tab "Tanya ayat" di situs ASLI dengan satu pertanyaan sungguhan (memakai satu permintaan
// Workers AI). Jawaban yang tampil di video adalah jawaban asli asisten, bukan tiruan.
//
// Pemakaian:
//   node tools/video-demo/rekam-chat.js <URL situs> <folder keluaran> ["pertanyaan"]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [, , url, keluar, tanya = 'ayat tentang kasih sayang Allah'] = process.argv;
if (!url || !/^https?:/.test(url) || !keluar) {
  console.error('Pemakaian: node rekam-chat.js <URL situs> <folder keluaran> ["pertanyaan"]');
  process.exit(1);
}
fs.mkdirSync(keluar, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, colorScheme: 'light' });
  await p.goto(url);
  await p.waitForTimeout(1200);
  await p.click('[role=tab][data-tab="chat"]');
  await p.waitForTimeout(400);
  await p.fill('#chatq', tanya);
  await p.press('#chatq', 'Enter');
  // Tunggu sampai indikator "sedang mengetik" hilang (paling lama 60 detik).
  await p.waitForSelector('.cb-ketik', { timeout: 10000 }).catch(() => {});
  await p.waitForSelector('.cb-ketik', { state: 'detached', timeout: 60000 });
  await p.waitForTimeout(800);
  // Tampilkan pertanyaan pengguna di atas, lalu awal jawaban asisten.
  await p.evaluate(() => { const l = document.getElementById('chatlog'); if (l) { l.scrollTop = 0; l.scrollIntoView({ block: 'start' }); } window.scrollBy(0, -120); });
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(keluar, 'adegan-chat.jpg'), type: 'jpeg', quality: 92 });
  console.log('selesai: adegan-chat.jpg');
  await b.close();
})();
