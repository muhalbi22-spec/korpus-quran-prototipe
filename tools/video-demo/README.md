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

## Video Reels/TikTok bersuara

Video perkenalan sekitar 60 detik dengan narasi suara bahasa Indonesia, subtitel yang menyala per kata,
dan empat fitur unggulan (terjemahan paralel, treebank, peta sisipan, asisten korpus).

1. Rekam tangkapan layar seperti di atas, lalu rekam satu jawaban asli asisten dari situs
   (memakai satu permintaan Workers AI):
   `node tools/video-demo/rekam-chat.js https://korpus-quran-prototipe.muhalbi22.workers.dev/ /folder/kerja/layar`
2. Buat suara dari `narasi.json` dengan Piper (mesin suara luring):
   `pip install piper-tts`, unduh `id_ID-news_tts-medium.onnx` dan `.onnx.json` dari
   huggingface.co/rhasspy/piper-voices (id/id_ID/news_tts/medium), lalu
   `python3 tools/video-demo/buat-suara.py id_ID-news_tts-medium.onnx /folder/kerja/suara 0.85`
   Suara yang lebih natural dengan ElevenLabs (butuh API key dengan izin Text to Speech, dikirim
   lewat header `xi-api-key`; di komputer sendiri isi variabel `ELEVENLABS_API_KEY`):
   `python3 tools/video-demo/buat-suara.py elevenlabs:nPczCjzI2devNBz1zQrb /folder/kerja/suara 1.0`
   (`nPczCjzI2devNBz1zQrb` = suara bawaan "Brian"; ganti dengan ID suara lain bila perlu.
   Kalimat diambil dari `ucapan_alami` bila ada. Perhatikan ketentuan lisensi paket ElevenLabs Anda.)
3. Buat video: `node tools/video-demo/buat-reels.js /folder/kerja/layar /folder/kerja/suara /folder/kerja/reels.mp4`

Ubah kalimat narasi dan subtitel di `narasi.json`; waktu adegan mengikuti panjang suara secara otomatis.
Setiap angka dan klaim di narasi harus terverifikasi (catatan sumber ada di `narasi.json`).
