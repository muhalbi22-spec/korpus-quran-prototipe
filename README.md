# Korpus Al-Qur'an Terjemahan Indonesia (purwarupa)

**Status: draf, belum divalidasi ahli.** Seluruh anotasi di repositori ini adalah draf kerja penelitian dan belum diverifikasi oleh ahli bahasa Arab maupun ahli tafsir.

Purwarupa korpus linguistik Al-Qur'an dengan terjemahan bahasa Indonesia, dibangun untuk penelitian disertasi dalam kerangka kajian penerjemahan berbasis korpus (*corpus-based translation studies*). Korpus menghubungkan teks Arab, anotasi *i‘rāb* per kata, *treebank* sintaksis, kamus berbasis akar, beberapa terjemahan Indonesia yang diselaraskan per kata, peta sisipan penerjemah, dan entri makna kontekstual berbasis tafsir.

- Situs: https://korpus-quran-prototipe.muhalbi22.workers.dev/
- Cermin statis: https://muhalbi22-spec.github.io/korpus-quran-prototipe/

## Cakupan saat ini

Purwarupa (uji coba) memuat QS 1, QS 2:1–6, dan QS 96–114: 143 ayat dan 660 kata. Sasaran penelitian adalah seluruh Al-Qur'an (114 surah, 6.236 ayat).

Tab utama: Baca dan *i‘rāb*, *Treebank*, Akar kata, Terjemahan paralel, Peta sisipan, Makna kontekstual, Graf akar, Cari, Tanya ayat, Lab label, Rencana AI, serta Pedoman dan status. Fitur berbasis AI (pencarian makna, Tanya ayat, Lab label) bersifat eksperimental dan hanya memberi saran; AI tidak menulis tafsir.

## Sumber data

| Data | Sumber | Status |
|---|---|---|
| Teks Arab | Tanzil Quran Text (Uthmani 1.1), CC BY 3.0 | Disalin byte demi byte, tidak diubah |
| Terjemahan | Kemenag (LPMQ), NU Online, QuranMu Digital, A. Hassan (Al-Furqan), Muhammad Thalib (Tarjamah Tafsiriyah) | Dikutip untuk penelitian; izin belum diperoleh |
| Tafsir | Tafsir Al-Mishbah (ringkasan, contoh awal) | Izin belum diperoleh |
| Pembanding anotasi | Quranic Arabic Corpus | Hanya untuk perbandingan, tidak disebarkan ulang |

Rincian edisi, tanggal akses, dan status izin ada di [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md).

## Struktur repositori

| Berkas | Isi |
|---|---|
| `index.html` | Seluruh situs dan data korpus (satu berkas) |
| `worker.js`, `wrangler.jsonc` | Cloudflare Worker: penyaji situs dan API pencarian makna serta Lab label |
| `corpus.json` | Indeks pencarian, dibuat ulang dari `index.html` |
| `data/sumber/` | Berkas sumber: teks Tanzil dan transkripsi terjemahan |
| `tools/` | Skrip pembuat dan pemeriksa data |
| `docs/` | Arsitektur, peta jalan, sumber data, dan laporan tinjauan |

## Menjalankan dan memeriksa

Situs statis dapat dibuka langsung dari `index.html`. Pemeriksaan integritas data:

```
node tools/pulihkan-tanzil.js --cek    # teks Arab identik dengan berkas Tanzil
node tools/buat-corpus.js --cek        # corpus.json sesuai dengan index.html
node tools/pasang-hassan.js --cek      # blok terjemahan A. Hassan sesuai berkas sumber
node tools/pasang-thalib.js --cek      # blok Tarjamah Tafsiriyah sesuai berkas sumber
```

Teks Arab tidak boleh diketik atau dinormalisasi dengan tangan; teks hanya disalin oleh skrip dari berkas Tanzil.

## Lisensi

- Kode dan anotasi buatan proyek: [Lisensi MIT](LICENSE).
- Teks Arab: ketentuan Tanzil Project (CC BY 3.0, tidak boleh diubah).
- Terjemahan dan tafsir pihak ketiga: **dikecualikan**; hak cipta tetap milik pemegang haknya.

Lihat [LICENSE](LICENSE) untuk rinciannya.

---

## English summary

A prototype linguistic corpus of the Qur'an with Indonesian translations, built for doctoral research in corpus-based translation studies. It links the Arabic text (Tanzil Uthmani 1.1) with word-level *i‘rāb* annotation, a dependency treebank, a root dictionary, word-aligned Indonesian translations, a map of translator insertions, and tafsir-based contextual meaning entries. The prototype covers 143 verses; the target is the whole Qur'an. **All annotations are drafts not yet validated by experts.**

Code and the project's own annotations are released under the MIT License. The Arabic text follows the Tanzil Project terms (CC BY 3.0, no modification). Third-party Indonesian translations and tafsir are excluded from the licence and remain the property of their rights holders.
