# DUEL LADDER — DRUMSPICE KITCHEN (@maseiah990)

Tangga duel §36, dua arah, dinilai 5 kriteria juri berurutan (BEDAH.md) +
uji baca contact sheet 768 px dalam 3 detik. Semua varian = presentasi dari
engine yang sama (logika game identik); yang diadu tampilan + keterbacaan.

Sheetcheck cover (skrip tools/sheetcheck.mjs, dari piksel):
- flat-a:  density 0,851 · kontras 66,4 · PASS
- flat-b:  density 0,852 · kontras 68,6 · PASS
- depth-a: density 0,848 · kontras 64,7 · PASS
- depth-b: density 0,849 · kontras 64,7 · PASS

## Tingkat 1 — 3D: depth-a vs depth-b
- depth-a (pseudo-3D scale+lift+shadow, wok 0,50): ingredient terbaca di semua
  jarak, wok terbaca sebagai wajan.
- depth-b (pseudo-3D + parallax slats + wok 0,42): wok lebih pipih, tapi
  ingredient kiri mengecil sampai label nyaris hilang di 768 px.
- K1 (kelengkapan terbaca) → depth-a. K4 → depth-b tipis. Net: **depth-a menang,
  margin 2** (keterbacaan di contact sheet memutuskan).

## Tingkat 1 — 2D: flat-a vs flat-b
- flat-a (flat top-down, drum standar): bersih, semua label terbaca.
- flat-b (flat side view, drum BESAR + candle glow): drum J/K/L jauh lebih
  menonjol, target ketuk terbaca instan di 768 px.
- K1/K2/K3 seri; K4 (bold readable sprites) → flat-b jelas.
- **flat-b menang, margin 2.**

## Final — flat-b vs depth-a
- K1: seri (HUD identik: skor 6 digit, pans, wave 7/7, tempo, boss).
- K2/K3: seri (game sama).
- K4: depth-a lebih khas (depth+shadow), tapi di 768 px ingredient kecilnya
  kehilangan label; flat-b menjaga SEMUA label + drum besar tetap terbaca.
- K5: seri (struktur file sama).
- **PEMENANG: flat-b (2D), margin 2.** Alasan penentu: di contact sheet juri,
  keterbacaan mengalahkan kedalaman.

## Entry
Varian flat-b → screenshots/ (1-cover..4-end.jpg, q95).
Varian kalah (flat-a, depth-a, depth-b) = cadangan di
~/workspace/makefun-arcade/duel-evidence/maseiah990/ — TIDAK ditembak.

## Duel rehearsal vs standar pemenang best-game-01
Papan dev MASIH KOSONG (first mover, 0 entry saat buka) — tidak ada Top 3 dev
untuk diadu. Banding standar: density pemenang 0,83–0,94, kontras 67–90.
Cover flat-b: density 0,852 (dalam band), kontras 68,6 (dalam band).
K1: skor 246810 + PANS x3 + WAVE 7/7 + TEMPO 180 BPM + MULTIPLIER x4 +
CHILI TYPHOON 3/3 semua terbaca di cover. K2: PERFECT x24 + pola terbaca.
**Keputusan: KIRIM — menang K1/K2 telak lawan standar band.**

## R3 — standing R2 vs challenger R3 (2 Des 2026, builder sesi segar)
Diagnosis R3 (detail: R3-DIAGNOSIS.md): 3 tabrakan teks di cover R2 (banner
tempo menimpa stoples; PERFECT! menyentuh pill STRIKE ZONE; sub-line COMBO
ditusuk ring), label CHILI menabrak ring drum K, sepertiga bawah mati, quilt
terlalu ramai, draft gelap + kartu tanpa ikon, title berpita kosong.
Perbaikan = restage presentasi saja (hud.js tempo; render.js flash/combo/
label/quilt/api; screens.js draft orb + title drum trio); logika tak disentuh.
Duel dua urutan, detail + sheet di duel-evidence/maseiah990/ (DUEL.md,
r3-duel-ab.jpg, r3-duel-ba.jpg): **R3 menang kedua urutan, margin 3**
(K1, K3, K4; K2/K5 seri). Cover R3: density 0,834 · kontras 73,4 (PASS).
Catatan jujur: kemenangan murni presentasi/keterbacaan, bukan gameplay baru.
KOREKSI EVIDENCE: folder standing/ duel-evidence sempat berisi cover R1
(drum kepotong + boss tak tampil) — sudah dipulihkan ke R2 dari git HEAD
sebelum duel R3 dinilai.
