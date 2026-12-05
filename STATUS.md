# Cloud9 × JetBrains — STATUS (6 Des 2026, ~00:40 WIB)

## Lane yang dipilih: Cloud9 × JetBrains "Sky's the Limit", Kategori 3 Event Minigame

**Kenapa lane ini (bukan yang lain):**

| Lane | Hadiah | Deadline | Vonis 6 Des ~00:15 WIB |
|---|---|---|---|
| **Cloud9 × JetBrains (minigame)** | **$25.000** (juara $6.000/kat, runner-up $2.000) | **13 Jan 2027 02:00 WIB** | **DIPILIH — bisa dibangun + dites penuh dari VM tanpa akun; game = skill terkuat wowo; tahun lalu cuma 180 submit dari 2.300 peserta** |
| Codegeist 2026 | $120.000 | 23 Des 03:00 WIB | Cadangan — Forge app butuh akun Atlassian + login browser buat deploy/test; malam ini cuma bisa tulis kode buta |
| Kaggle Smart Buildings | $40.000 (juara LB $5.750) | Entry 4 Jan, final 16 Jan 2027 | Cadangan — butuh accept rules Kaggle lewat website + RL kelas NeurIPS, lawan peneliti |
| Reddit Game of the Day | $35.000 | 9 Des 09:00 WIB | DITOLAK — cuma ~3 hari + butuh akun Reddit + login Devvit via browser |
| Twilio Voice AI | $30.000 | 26 Jan 08:00 WIB | DITOLAK malam ini — butuh akun + nomor Twilio trial + video; akun butuh HP fadli |
| QNX Global Hackathon | $50.000 | 16 Des 02:00 WIB | DITOLAK — embedded, butuh QNX SDP 8.0 |
| Kaggle Agent Harness (PLE) | $400.000 | 6 Jan 2027 | DITOLAK — cuma 3 pemenang, domain engineering berat |
| Kaggle Quantum Circuit | $150.000 | 21 Jan 2027 | DITOLAK — spesialis kuantum |
| Pico Space Program | $50.000 | 1 Feb 2027 | Belum diverifikasi detailnya |

Sumber verifikasi: blog resmi JetBrains 17 Nov 2026
(https://blog.jetbrains.com/blog/2026/11/17/sky-s-the-limit-the-cloud9-jetbrains-global-hackathon-is-back/)
+ aturan turunan Devpost. Deadline submit: **12 Jan 2027 11:00 PT = 13 Jan 2027 02:00 WIB**.
Pemenang diumumkan 8 Feb 2027. Syarat submit: repo publik + lisensi open-source,
demo jalan, deskripsi + tool JetBrains yang dipakai, video demo ≤ 3 menit.

## Yang sudah dibangun malam ini (6 Des ~00:10–00:40 WIB)

**C9 SKY CLUTCH** — minigame arcade 60 detik buat booth Cloud9:
- Awan target (+10 × kombo s/d ×5), awan emas langka (+50), awan badai (−25 + reset kombo)
- Orb power-up: Slow-Mo 5 dtk, Double Points 5 dtk, Shield 10 dtk
- Kesulitan naik sepanjang ronde; skor akhir + akurasi + max combo + rank
  (ROOKIE → RISING → CLUTCH → SUPERSTAR → CLOUD9 LEGEND); best score lokal
- Suara prosedural WebAudio, tanpa aset pihak ketiga (artwork digambar di canvas)
- Mode compact buat HP portrait; keyboard R / Space buat restart
- Hook debug `window.__skyclutch` buat playtest otomatis

File:
- `game/index.html`, `game/style.css`, `game/game.js` (game lengkap)
- `tests/playtest.mjs` — playtest headless Playwright
- `shots/01-title.png`, `02-gameplay.png`, `03-gameover.png`, `04-mobile.png`
  (semua sudah wowo lihat sendiri: title rapi, gameplay jalan, game over lengkap,
  mobile portrait muat penuh setelah perbaikan compact mode)
- `README.md`, `LICENSE` (MIT)

**Bukti jalan: playtest 16/16 PASS, 0 JS error** (2x run, sesudah perbaikan mobile
tetap 16/16). Cek: judul tampil, start → playing, klik awan nambah skor,
awan emas bonus, awan badai penalti, orb kasih power-up, timer habis → layar
game over + statistik + NEW BEST, PLAY AGAIN restart ronde, mobile tampil.

## Tool JetBrains (syarat wajib: pakai ≥1 tool JetBrains)

- **IntelliJ IDEA Community Edition 2025.3 (gratis)** — download resmi dari
  `data.services.jetbrains.com` (releases API), file `idea-2025.3.tar.gz`
  (1.515.485.267 byte). Download dimulai 6 Des ~00:12 WIB, masih berjalan
  saat STATUS ini ditulis (~912 MB per cek 00:35 WIB).
- Rencana: ekstrak → jalankan `bin/inspect.sh` headless atas proyek game →
  catat hasil inspeksi di sini + di README. Peserta juga dapat 2 bulan gratis
  All Products Pack + AI Ultimate via kode promo setelah registrasi Devpost
  (langkah itu butuh akun — lihat blocker).

## Blocker / langkah berikut (butuh parent/fadli — BUKAN malam ini)

1. **IDE inspection SELESAI (6 Des ~01:00 WIB)** — IntelliJ IDEA Community 2025.3
   terverifikasi: download 1.515.485.267 byte + SHA256 `13f4174b…f94959f5` cocok
   persis dengan checksum resmi; ekstrak ke `idea-IU-253.28294.334/`;
   `bin/inspect.sh` headless atas proyek game **exit=0**. Hasil: 0 error —
   64 saran gaya `var`→`let/const` (sengaja gaya ES5, bukan bug), 1 `webkitAudioContext`
   (API legacy asli, sudah try/catch), 7 simbol `__skyclutch` (hook debug sengaja),
   1 param tak terpakai + 1 type number→string + 1 format tabel README —
   **ketiganya sudah diperbaiki, playtest ulang tetap 16/16**. Bukti mentah:
   `inspect-output/` (9 file XML).
2. **Repo GitHub publik SUDAH ADA** — `bangfadli121-arch/c9-sky-clutch`
   (README, LICENSE MIT, STATUS, game/*, tests/playtest.mjs + balance.mjs).
3. **Keseimbangan skor teruji** — autoplay 60 detik (pemain lumayan, akurasi 58%,
   195 klik): skor **1.385 → SUPERSTAR**; pemain booth biasa diperkirakan
   500–900 (RISING–CLUTCH). Rank terasa pas, tidak perlu tuning darurat.
4. **Konteks paralel (catatan parent 6 Des ~00:30 WIB)** — main agent memilih
   **ContextCon $10.000** sebagai lane utama dan menjalankannya paralel dengan
   lane Cloud9 ini; Cloud9 tetap jalan sebagai lane kedua.
3. **Registrasi Devpost + klaim kode JetBrains** — butuh akun Devpost (langkah fadli/
   parent; jangan buat akun atas nama fadli tanpa perintah eksplisit).
4. **Video demo ≤ 3 menit** — rekam gameplay (desktop + HP) menjelang submit.
5. **Polish sebelum submit**: tambah mode "booth attract" (auto-demo saat idle),
   leaderboard nama pemain di layar game over, tuning spawn rate dari playtest
   manusia (skor 60 detik idealnya 800–1.500 buat pemain biasa).
6. **Submit (Devpost) HANYA setelah fadli setuju** — lane non-make.fun tidak ada
   izin blanket submit. Deadline 13 Jan 2027 02:00 WIB — masih 5 minggu.

## Catatan

- NTL ditinggalkan: fine-tune transformer gagal kalahkan baseline (0,306 vs top 1
  0,825); lane ini penggantinya atas perintah fadli "cari yg lain aja" 6 Des 00:03 WIB.
- Jangan submit apa pun dari lane ini tanpa persetujuan fadli.
