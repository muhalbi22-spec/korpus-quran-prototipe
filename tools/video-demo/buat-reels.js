// Membuat video Reels/TikTok bersuara dari animasi-reels.html + narasi (buat-suara.py).
//
// Pemakaian:
//   node tools/video-demo/buat-reels.js <folder gambar> <folder suara> <keluaran.mp4>
// <folder gambar>: hasil rekam-layar.js dan rekam-chat.js, plus qr.png.
// <folder suara>:  hasil buat-suara.py (narasi.wav dan linimasa.json).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const [, , gambar, suara, keluaran] = process.argv;
if (!gambar || !suara || !keluaran) {
  console.error('Pemakaian: node buat-reels.js <folder gambar> <folder suara> <keluaran.mp4>');
  process.exit(1);
}
const FPS = 30;
const lin = JSON.parse(fs.readFileSync(path.join(suara, 'linimasa.json'), 'utf8'));
const bingkai = path.join(path.dirname(path.resolve(keluaran)), 'bingkai-reels');
fs.rmSync(bingkai, { recursive: true, force: true });
fs.mkdirSync(bingkai, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.join(__dirname, 'animasi-reels.html') + '?aset=' + encodeURI('file://' + path.resolve(gambar)));
  await p.evaluate(() => window.siap);
  await p.evaluate((d) => window.setLinimasa(d), lin);
  const total = Math.ceil(lin.total * FPS);
  for (let i = 0; i < total; i++) {
    await p.evaluate((t) => window.render(t), i / FPS);
    await p.screenshot({ path: path.join(bingkai, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 });
    if (i % 300 === 0) console.log(`bingkai ${i}/${total}`);
  }
  await b.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(bingkai, '%05d.jpg'),
    '-i', path.join(suara, 'narasi.wav'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20',
    '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-shortest', '-movflags', '+faststart', path.resolve(keluaran)]);
  fs.rmSync(bingkai, { recursive: true, force: true });
  console.log('video selesai:', path.resolve(keluaran));
})();
