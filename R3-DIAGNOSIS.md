# R3 DIAGNOSIS — DRUMSPICE KITCHEN (@maseiah990) — builder sesi segar, 2 Des 2026 ±16:35 WIB

Entry berdiri R2: 01a23527-33ae — R2 #207 · 659.267 (R1 #189 — TURUN).
Cacat R1 (drum kepotong tepi kanan, boss tak tampil) sudah diperbaiki di R2.
Yang di bawah ini cacat BARU, dibaca dari screenshots/ R2 + game/ (bukan tebakan).

## Cacat cover (1-cover.jpg) — penentu K1/K3/K4
1. TEMPO BANNER MENIMPA RAK BUMBU: garis `TEMPO 180 BPM • MULTIPLIER x4 •
   CHILI TYPHOON 3/3` digambar di (640,92) — tepat di atas baris stoples bumbu
   (y 96–138) + untaian cabai (y 88–126). Teks menimpa stoples: tabrakan
   teks-atas-objek, terbaca sebagai kecerobohan di contact sheet 768 px.
2. `PERFECT!` MENYENTUH PILL STRIKE ZONE: flash di (640,178), lebar ±210 px
   → tepi kanan ±745, pill mulai x 734 (y 146–186). Kedua elemen bersentuhan.
3. COMBO + SUB-LINE DITUSUK RING: `COMBO x24` (640,252) + `PERFECT CHAIN x24
   BEST • MULTIPLIER x4` (640,282) memanjang sampai x ±875, sementara tepi
   kiri ring strike-zone di y itu x ±731–740. Garis ring memotong ekor teks —
   di screenshot terlihat jelas garis menembus `MULTIPLIER x4`.
4. LABEL BAHAN MENABRAK DRUM: bahan lead di atas drum J membawa label `CHILI`
   di y+42 → jatuh di atas ring timing drum K (ring atas y 337, label ±342).
5. SEPERTIGA BAWAH MATI: y 560–676 hampir kosong — hanya 7 lidah api kecil
   (tinggi ±24–44 px). Di 768 px, sepertiga bawah frame = kayu kosong.
6. QUILT WAJAN TERLALU RAMAI: diamond krem/merah alpha 0,20 bersaing dengan
   bahan di dalam wajan; bahan kecil jadi kurang pop.

## Cacat layar lain
7. DRAFT (3-choice.jpg): overlay gelap 0,88 menenggelamkan wajan; kartu tanpa
   ikon bumbu (hanya teks); bawah kartu kosong (kartu berakhir y 470, `Next`
   di 540, lalu kosong sampai 720) — layar terbaca gelap + kosong di sheet.
8. TITLE (2-title.jpg): isi benar (GOAL/WIN/LOSE/HOW TO PLAY/TIER), tapi pita
   kosong y ±470–600 tanpa visual — tidak ada gambar drum/verba di title.
9. END (4-end.jpg): sudah benar (GAME OVER + skor + GRADE A + statistik +
   RUN AGAIN) — tidak diubah.

## Perbaikan R3 (staging/presentasi saja — logika game TIDAK disentuh)
- hud.js: banner tempo pindah ke kolom wajan (430,156), baseline middle —
  di bawah rak bumbu, jauh dari pill.
- render.js drawFlash: `PERFECT!` → (430,186); drawCombo: `COMBO` → (430,242,
  52 px) + sub-line → (430,302, 19 px, +bayangan) — seluruh blok teks pindah
  ke kolom wajan, bebas dari ring (tepi ring ≥726 px di y itu).
- render.js drawIngredient: label jenis TIDAK digambar bila bahan sudah di
  dekat/di dalam zona pukul (x > zx−130) — drum + ring sudah mengidentifikasinya.
- render.js drawWok: quilt 0,20 → 0,12; api dibesarkan (9 lidah, tinggi
  ±40–54, bentang 170–650) + alas bara berpijar y 630–676 + bara arang.
- screens.js drawDraft: overlay 0,88 → 0,72 (wajan kelihatan); tiap kartu
  dapat orb ikon bumbu (huruf awal, warna per bumbu); baris `SPICES OWNED`
  di y 600 untuk isi bawah layar.
- screens.js drawTitle: trio drum mini J/K/L di pita kosong (y ±510) + label
  `J / K / L — STRIKE ON THE BEAT`.

## Bukan cacat (dibiarkan)
- Boss CHILI TYPHOON: besar, terbaca, HP 94% — sudah benar.
- HUD atas (skor 6 digit, PANS x3, WAVE 7/7) — sudah benar.
- Density/kontras cover R2 (0,852/68,6) sudah dalam band pemenang; yang
  diperbaiki keterbacaan + tabrakan, bukan densitas.
