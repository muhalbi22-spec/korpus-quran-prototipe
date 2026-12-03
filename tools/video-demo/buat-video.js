// Membuat video demo MP4 (1080 x 1920, 30 fps, 60 detik) dari animasi.html.
//
// Pemakaian:
//   node tools/video-demo/buat-video.js <folder gambar dari rekam-layar.js> <berkas .mp4 keluaran> [detik]
// Butuh ffmpeg. Folder gambar juga harus berisi qr.png (kode QR alamat situs).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const [, , folder, keluaran, detikArg] = process.argv;
if (!folder || !keluaran) {
  console.error('Pemakaian: node buat-video.js <folder gambar> <keluaran.mp4> [detik]');
  process.exit(1);
}
const DETIK = Number(detikArg || 60), FPS = 30;
const bingkai = path.join(path.dirname(path.resolve(keluaran)), 'bingkai');
fs.rmSync(bingkai, { recursive: true, force: true });
fs.mkdirSync(bingkai, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  const url = 'file://' + path.join(__dirname, 'animasi.html') + '?aset=' + encodeURI('file://' + path.resolve(folder));
  await p.goto(url);
  await p.evaluate(() => window.siap);
  const total = DETIK * FPS;
  for (let i = 0; i < total; i++) {
    await p.evaluate((t) => window.render(t), i / FPS);
    await p.screenshot({ path: path.join(bingkai, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 });
    if (i % 150 === 0) console.log(`bingkai ${i}/${total}`);
  }
  await b.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(bingkai, '%05d.jpg'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', path.resolve(keluaran)]);
  fs.rmSync(bingkai, { recursive: true, force: true });
  console.log('video selesai:', path.resolve(keluaran));
})();
