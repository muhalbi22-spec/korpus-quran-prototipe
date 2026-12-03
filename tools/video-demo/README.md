# Video demo korpus

Alat untuk membuat video animasi demo 60 detik (vertikal 1080 x 1920, 30 fps) dari tampilan situs korpus.
Teks Arab di video hanya berasal dari tangkapan layar situs; tidak ada teks Arab yang diketik di alat ini.

1. Rekam tangkapan layar (panggilan `/api` diganti tiruan, jadi jatah AI tidak terpakai):
   `node tools/video-demo/rekam-layar.js index.html /folder/kerja/layar`
2. Simpan kode QR alamat situs sebagai `/folder/kerja/layar/qr.png`.
3. Buat video (perlu ffmpeg):
   `node tools/video-demo/buat-video.js /folder/kerja/layar /folder/kerja/demo.mp4`

Adegan, teks layar, dan subtitel ada di `animasi.html` (fungsi `render(t)`, t dalam detik).
Video dibuat tanpa suara; narasi bisa ditambahkan sendiri. Jangan meng-commit video atau bingkai.
