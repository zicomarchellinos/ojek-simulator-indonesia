# OjekKu Simulator 🛵

Game simulator ojek online Indonesia di browser — original, tanpa logo/merek Gojek/Grab.
Satu shift 4 menit keliling Jakarta sampai Bekasi: terima order penumpang, paket, dan
makanan, ikuti panah navigasi + minimap, jaga bensin (isi di SPBU), hindari kendaraan
bot, kejar rating bintang 5, lalu upgrade motor dari pendapatan.

## Jalankan
```bash
npm run dev     # http://localhost:5173
npm test        # unit test logika order/tarif/rating
```

## Kontrol
- WASD / tombol panah: gas, rem/mundur, belok · H: klakson · E: isi bensin · P/Esc: jeda
- HP: tombol GAS, REM, belok, klakson di layar

## Fitur
- Kota prosedural top-down (canvas): blok gedung, taman, jalan, landmark Monas,
  Sudirman, Blok M, Ancol, Stasiun Bekasi, Summarecon Bekasi, MM2100, dll.
- Order penumpang/paket/makanan dengan tarif rupiah, timer, tip, rating bintang
- Minimap + panah navigasi + garis panduan ke titik jemput/antar
- Bensin + SPBU, upgrade mesin/top speed/tangki (tersimpan di localStorage)
- Siklus pagi→malam, lampu jalan & lampu motor, lalu lintas bot berlabel "BOT"
- HUD pendapatan/order/rating/bensin/sisa shift, ringkasan akhir shift, suara WebAudio

## Struktur
- `js/logic.js` — logika murni (order, tarif, rating, upgrade), teruji di `test/`
- `js/city.js` — kota prosedural + minimap · `js/audio.js` — SFX · `js/main.js` — loop & input

Game fiktif; tidak ada uang asli dan bukan aplikasi ojek sungguhan.
