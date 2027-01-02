# Ojol Nusantara 3D

Prototype simulator driver online mobile-first, mandiri tanpa framework atau asset unduhan. Ekstrak semua file ke satu folder lalu buka `index.html` di browser modern yang mendukung WebGL.

## Struktur
- index.html memuat gaya dan skrip lokal sesuai urutan.
- ui.js membangun lobi dan kontrol.
- assets.js membuat geometri motor, pengendara, bangunan dan NPC.
- renderer.js menggambar geometri dengan WebGL.
- game.js mengelola input, perjalanan, ekonomi dan penyimpanan.

## Cara bermain
Tekan Mulai Main lalu dorong joystick ke atas. Ambil order dan terus melaju sampai jarak tersisa nol. SPBU berada di kiri jalan dan tombol pengisian muncul saat mendekat atau saat kehabisan bensin. Rute berjalan satu arah dengan blok kota yang berulang. Jarak dan tarif memakai skala permainan.

## Fitur
- Lobby: Mulai, Setting, Tentang Aplikasi.
- Kota 3D procedural bergaya Jakarta–Bekasi, gedung, warung, gerobak, SPBU generik, mobil, NPC pejalan kaki.
- Joystick layar sentuh dan keyboard WASD/panah.
- Sein kiri/kanan, klakson, rem, tombol jalan.
- Order, tarif, perjalanan, bensin, waktu, rating, saldo, isi bensin.
- Simpan progres otomatis via localStorage.
- Renderer WebGL tanpa library eksternal agar paket tetap kecil.

## Catatan peta
Geometri kota adalah procedural dan bukan extract jalan OpenStreetMap. Untuk memakai data OSM di build berikutnya, cantumkan atribusi `© OpenStreetMap contributors` dan lisensi ODbL: https://www.openstreetmap.org/copyright. Jangan memakai tile publik OSM sebagai backend aplikasi tanpa mengikuti tile usage policy.
