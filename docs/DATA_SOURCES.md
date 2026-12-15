# Data sources and licences

Register of every dataset used in the corpus. "Permission" records what is documented, not what is assumed.

| Dataset | Source and edition | Accessed | Licence / terms | Permission status |
|---|---|---|---|---|
| Quranic Arabic text | Tanzil Quran Text (Uthmani, Version 1.1), https://tanzil.net/ — verbatim copy in `data/sumber/tanzil-uthmani-1.1.txt` | 28 Oct 2026 | Creative Commons Attribution 3.0; verbatim copying only, source and link required, copyright block reproduced (below) | Licence terms met: text copied byte for byte (`node tools/pulihkan-tanzil.js --cek`), notice in `index.html`, `corpus.json`, and this file |
| Kemenag translation (QS 1, 2:1–6, 96, 114) | Qur’an Kemenag, Lajnah Pentashihan Mushaf Al-Qur’an, https://quran.kemenag.go.id/ | 22 and 26 Oct 2026 | Not verified | Needs written permission from LPMQ |
| Kemenag translation (QS 97–113) | Juz ‘Amma Isyarat Metode Tilawah, LPMQ Kementerian Agama RI, 2023 (tanda tashih B-0082/LPMQ.01/TL.02.1/04/2023); copy supplied by the project owner | 1 Nov 2026 | Not verified (a tashih mark is not a licence) | Needs written permission from LPMQ |
| NU Online translation | https://quran.nu.or.id/ | 22, 27 and 29 Oct 2026 | Not verified | Needs permission from NU Online |
| QuranMu Digital translation (Muhammadiyah) | https://quran.muhammadiyah.or.id/, copied by script into `data/sumber/quranmu-terjemahan-id.json` (`tools/pasang-muhammadiyah.js`); the site does not name the source of its translation | 1 Dec 2026 | Not verified | Needs permission; text identical to Kemenag after normalisation, so recorded as usage data, not an independent source |
| A. Hassan translation | Al-Furqan: Tafsir Qur'an, Penerbit Al-Ikhwan, Surabaya (print year not stated on the copy); scanned copy supplied by the project owner, transcribed with AI help into `data/sumber/hassan-alfurqan-terjemahan.json` with book page numbers | see source file | Book states that copyright is protected by law | Needs permission from the publisher or heirs; transcription not yet checked by a person against the printed book |
| Tarjamah Tafsiriyah, Muhammad Thalib | Al-Qur'anul Karim Tarjamah Tafsiriyah, CV Qolam Mas, Solo, 1st printing November 2012 (LPMQ tashih mark); scanned copy supplied by the project owner, transcribed with AI help into `data/sumber/thalib-tarjamah-tafsiriyah.json` with book page numbers | see source file | Not verified | Needs permission from the publisher; transcription not yet checked by a person against the printed book |
| Tafsir summaries (sample) | Tafsir Al-Mishbah, M. Quraish Shihab (summaries, not quotations) | see site | Not verified | Needs permission before expansion |
| Comparison only | Quranic Arabic Corpus, https://corpus.quran.com/ (GNU GPL with terms of use; © Kais Dukes 2009–2017, maintained by the quran.com team) | 29 Oct and 6 Nov 2026 | GPL; terms-of-use page not yet reviewed | Not redistributed; used only to compare annotations |

## Tanzil copyright notice (reproduced as required)

```
# PLEASE DO NOT REMOVE OR CHANGE THIS COPYRIGHT BLOCK
#====================================================================
#
#  Tanzil Quran Text (Uthmani, Version 1.1)
#  Copyright (C) 2007-2026 Tanzil Project
#  License: Creative Commons Attribution 3.0
#
#  This copy of the Quran text is carefully produced, highly 
#  verified and continuously monitored by a group of specialists 
#  at Tanzil Project.
#
#  TERMS OF USE:
#
#  - Permission is granted to copy and distribute verbatim copies 
#    of this text, but CHANGING IT IS NOT ALLOWED.
#
#  - This Quran text can be used in any website or application, 
#    provided that its source (Tanzil Project) is clearly indicated, 
#    and a link is made to tanzil.net to enable users to keep
#    track of changes.
#
#  - This copyright notice shall be included in all verbatim copies 
#    of the text, and shall be reproduced appropriately in all files 
#    derived from or containing substantial portion of this text.
#
#  Please check updates at: http://tanzil.net/updates/
#
#====================================================================
```
