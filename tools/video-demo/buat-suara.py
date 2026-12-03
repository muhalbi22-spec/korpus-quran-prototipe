"""Membuat suara narasi bahasa Indonesia dari narasi.json dengan Piper (mesin suara luring).

Pemakaian:
  python3 tools/video-demo/buat-suara.py <model.onnx> <folder keluaran> [kecepatan]
  python3 tools/video-demo/buat-suara.py elevenlabs:<voice_id> <folder keluaran> [kecepatan]

Mode ElevenLabs memanggil API Text to Speech (model eleven_multilingual_v2) lewat curl. API key
dikirim lewat header xi-api-key: di sesi cloud key disuntikkan proxy jaringan; di komputer sendiri
isi variabel lingkungan ELEVENLABS_API_KEY. Kecepatan ElevenLabs 0,7-1,2 (1 = normal).

Hasil: suara-<id>.wav per bagian, narasi.wav (gabungan dengan jeda), dan linimasa.json
berisi waktu mulai dan selesai setiap bagian (detik). Kecepatan < 1 = lebih cepat (length_scale).
"""
import json
import os
import subprocess
import sys
import wave

JEDA = 0.3        # jeda antarbagian (detik)
AWAL = 0.4         # hening di awal video (detik)
AKHIR = 1.8        # hening di akhir untuk layar penutup (detik)

model, keluar = sys.argv[1], sys.argv[2]
skala = sys.argv[3] if len(sys.argv) > 3 else "1.0"
os.makedirs(keluar, exist_ok=True)
narasi = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narasi.json"), encoding="utf-8"))


def durasi(berkas):
    with wave.open(berkas) as w:
        return w.getnframes() / w.getframerate()


linimasa, t, daftar = [], AWAL, []
def elevenlabs(voice, teks, wav):
    """Satu kalimat ke WAV mono 22.050 Hz lewat ElevenLabs (mp3 lalu dikonversi ffmpeg)."""
    mp3 = wav[:-4] + ".mp3"
    body = json.dumps({"text": teks, "model_id": "eleven_multilingual_v2",
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.2,
                                          "use_speaker_boost": True, "speed": float(skala)}})
    key = os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")
    kode = subprocess.run(["curl", "-sS", "-X", "POST", "-o", mp3, "-w", "%{http_code}",
                           f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",
                           "-H", f"xi-api-key: {key}", "-H", "content-type: application/json", "--data-binary", "@-"],
                          input=body.encode("utf-8"), check=True, capture_output=True).stdout.decode()
    if kode != "200":
        sys.exit(f"ElevenLabs menjawab {kode}: {open(mp3, encoding='utf-8', errors='ignore').read()[:300]}")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-ac", "1", "-ar", "22050", wav], check=True)


for b in narasi["bagian"]:
    f = os.path.join(keluar, f"suara-{b['id']}.wav")
    if model.startswith("elevenlabs:"):
        elevenlabs(model.split(":", 1)[1], b.get("ucapan_alami", b["ucapan"]), f)
    else:
        subprocess.run([sys.executable, "-m", "piper", "-m", model, "-f", f, "--length-scale", skala],
                       input=b["ucapan"].encode("utf-8"), check=True, capture_output=True)
    d = durasi(f)
    linimasa.append({"id": b["id"], "mulai": round(t, 3), "selesai": round(t + d, 3), "teks": b["teks"]})
    daftar.append((f, d))
    t += d + JEDA
total = t - JEDA + AKHIR

# Gabungkan: hening awal, setiap bagian diikuti jeda, hening akhir.
rate = 22050
hening = os.path.join(keluar, "hening.wav")
with wave.open(hening, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
    w.writeframes(b"\x00\x00" * int(rate * JEDA))
args = ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-t", str(AWAL), "-i", f"anullsrc=r={rate}:cl=mono"]
parts = ["[0:a]"]
for i, (f, _) in enumerate(daftar):
    args += ["-i", f]
    parts.append(f"[{len(parts)}:a]")
    if i < len(daftar) - 1:
        args += ["-i", hening]
        parts.append(f"[{len(parts)}:a]")
args += ["-f", "lavfi", "-t", str(AKHIR), "-i", f"anullsrc=r={rate}:cl=mono"]
parts.append(f"[{len(parts)}:a]")
args += ["-filter_complex", "".join(parts) + f"concat=n={len(parts)}:v=0:a=1[a]", "-map", "[a]",
         os.path.join(keluar, "narasi.wav")]
subprocess.run(args, check=True)

json.dump({"total": round(total, 3), "bagian": linimasa}, open(os.path.join(keluar, "linimasa.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)
print(f"total {total:.1f} detik")
for x in linimasa:
    print(f"{x['mulai']:6.2f}-{x['selesai']:6.2f}  {x['id']}")
