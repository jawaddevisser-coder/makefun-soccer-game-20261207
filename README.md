[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/jawaddevisser-coder/makefun-soccer-game-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/jawaddevisser-coder/makefun-soccer-game-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
# Sunset Strikers

[![Competition](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/jawaddevisser/makefun-soccer-game-20261207/rank.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/jawaddevisser/makefun-soccer-game-20261207/reward.svg)](https://make.fun/c/best-soccer-game-20261207-1600)

Street soccer 5 lawan 5 di **Lapangan Senja** — Ember Foxes (oranye) melawan Tide
Sharks (teal) di bawah langit senja. Pertandingan 2 menit, gol terbanyak menang.

Entry untuk kompetisi [Make the best soccer game](https://make.fun/c/best-soccer-game-20261207-1600)
(`best-soccer-game-20261207-1600`, $100).

## Main

Buka `game/index.html` di desktop Chrome — tanpa build step, tanpa network request.

- **WASD / panah** — gerak (pemain terdekat bola otomatis jadi yang kamu kendalikan)
- **SPACE** — umpan ke rekan searah gerak
- **Klik mouse** — umpan ke arah titik yang diklik
- **X** — tembak ke gawang lawan (bola naik, bayangan menyusut)
- **SHIFT** — sprint (menguras stamina; stamina habis = lari melambat)
- **R** — main lagi setelah full time, **M** — bisu

## Yang ada di dalam game

- **Lengkap dan terlihat**: lapangan senja bergaris + kotak penalti + lingkaran tengah,
  2 gawang berjaring, 2 tim 5 pemain, bola putih-hitam, scoreboard besar + jam mundur,
  dan pertandingan yang berakhir (FULL TIME + skor akhir).
- **Depth**: `passBall` terarah dengan lead ke penerima, `shootBall` dengan ketinggian
  dan bidikan tiang jauh, `updatePressing` (2 lawan memburu pembawa bola + steal),
  `updateStamina` (sprint menguras, pulih saat jalan), `updateGoalkeeperDive`
  (penjaga gawang membaca garis tembakan dan menukik), auto-switch ke pemain
  terdekat bola.
- **Feel**: jejak bola, partikel tendangan, getar layar saat gol, banner GOOOL!,
  penonton tribun yang melompat + meter sorak, peluit/tendangan/sorak via WebAudio
  sintesis (tanpa aset audio).
- **Struktur**: sumber terpecah per tugas di `game/src/` — `config.js`, `random.js`,
  `input.js`, `world.js` (fisika + AI), `render.js`, `audio.js`, `shots.js`
  (scene screenshot deterministik), `main.js` (loop + state).

## Screenshot

Empat render asli dari kode game sendiri (mode `?shot=` di `game/src/shots.js`):

1. `1-title.png` — layar judul di atas lapangan lengkap
2. `2-action.png` — aksi: umpan berjalan, pressing lawan
3. `3-goal.png` — momen gol: banner GOOOL!, kiper menukik, konfeti, tribun melompat
4. `4-fulltime.png` — FULL TIME, skor akhir 2–1

## Serahkan (hand-in)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, stdlib only) menyalin `game/` + `screenshots/` ke output dan
menulis `dossier.json` dengan `buildDossier` dari `vendor/makefun-game.ts`.

## Lisensi

MIT — lihat `LICENSE`.
