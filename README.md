# Dew Valley: 21-Day Harvest Festival

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200/hiduplahzomb/best-gardening-game-20261201-2200-ka-r2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200/hiduplahzomb/best-gardening-game-20261201-2200-ka-r2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Game berkebun 2D orisinal untuk kompetisi make.fun **Make the best gardening game**
($100, juara 1 $20). Kamu adalah Mira, penjaga kebun di **Lembah Embun** — lembah
berkabut tempat tujuh tanaman ajaib tumbuh mengikuti empat musim. Panen sebanyak
mungkin sebelum **Festival Panen** tiba di hari ke-21, saat harga jual panen berlipat dua.

## Cara main

- **Cangkul** tanah liar (alat 1), **tanam** benih terpilih (alat 2), **siram** (alat 3),
  **panen** tanaman siap (alat 4), tabur **kompos** untuk memulihkan tanah (alat 5).
- Klik petak untuk memakai alat aktif, atau tekan tombol **1–5** untuk ganti alat.
- Tekan **Spasi** atau klik **Akhiri Hari**: tanaman tumbuh semalaman bila disiram,
  air berkurang, tanah kosong yang diistirahatkan pulih kesuburannya.
- **Hujan** (peluang tiap malam) menyiram semua petak gratis.
- **Jual panen** di keranjang untuk koin, lalu beli benih baru di Toko Benih.
- Tujuh tanaman dengan waktu tumbuh dan harga berbeda: Lobak Kilat (2 hari, murah),
  Selada Embun, Wortel Jingga, Stroberi Manis, Terong Ungu, Cabai Api, sampai
  Labu Raksasa (7 hari, termahal). Tiap musim punya tanaman favorit yang tumbuh
  2x lebih cepat — dan ada tanaman yang tidak tumbuh di musim yang salah.
- Kalender 28 hari per musim ada di layar, bersama hitung mundur Festival Panen.

## Cara menjalankan

Buka lewat server statis (game tidak butuh build dan tidak butuh jaringan):

```sh
node serve.ts
# lalu buka http://localhost:8080 di desktop Chrome
```

atau server statis apa pun dari folder `game/`:

```sh
python3 -m http.server 8080 --directory game
```

## Screenshot pementasan

Tambahkan `?shot=1` sampai `?shot=4` di alamat untuk melihat keadaan kebun
yang sudah ditentukan: 1 = sampul (hari ke-21, kebun penuh siap panen),
2 = pertengahan musim semi (hari ke-13, kebun penuh tanaman di berbagai tahap
tumbuh, 6 petak siap panen), 3 = panen sehari sebelum Festival (hari ke-20),
4 = pergantian musim dan hujan. Tambahkan `&zoom=grid` pada shot 3 untuk
close-up bedeng kebun (buah terlihat besar).

## Struktur kode

- `game/index.html` — halaman game (canvas 1280x720)
- `game/src/crops.js` — definisi tanaman dan musim
- `game/src/state.js` — keadaan kebun dan aturan pergantian hari
- `game/src/render.js` — gambar canvas 2D (tanaman, bedeng, antarmuka)
- `game/src/input.js` — input mouse dan keyboard
- `game/src/sound.js` — bunyi sintesis WebAudio (tanpa file suara)
- `game/src/shots.js` — keadaan pementasan untuk screenshot
- `game/src/main.js` — modul utama yang menyalakan permainan
- `main.ts` — program penyerahan (menyalin `game/` + `screenshots/`, menulis `dossier.json`)
- `serve.ts` — server statis kecil untuk tes lokal

Semua gambar digambar dengan canvas 2D dan semua bunyi disintesis dengan WebAudio —
tanpa gambar, suara, font, atau pustaka dari internet. Lisensi: MIT.
