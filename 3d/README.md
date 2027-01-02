# Ojol Nusantara 3D v2.5.1

[Mainkan dalam layar penuh](https://zicomarchellinos.github.io/ojek-simulator-indonesia/3d/). Ketuk layar untuk mengaktifkan fullscreen dan audio. Browser harus mendukung WebGL dan Fullscreen API. Pilih Pengaturan untuk HD, suara dan musik. Gunakan joystick atau WASD. Ketuk minimap untuk memilih jalan saat tidak mengantar order. Cari SPBU menandai lokasi pengisian. Titik merah adalah akses SPBU. Buka HP untuk melihat order, rekening atau chat keluarga. Uang dan pesan hanya simulasi lokal.

## Peta dan lisensi

Data jalan dan SPBU © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), tersedia di bawah [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Basis data turunan lengkap tersedia dalam [roads.js](./roads.js) dengan lisensi ODbL 1.0. Sumber Overpass, 2 Januari 2027. Batas selatan, barat, utara, timur adalah -6.266, 106.855, -6.195, 107.015. Filter highway mencakup trunk, primary, secondary, tertiary dan link untuk tiga jenis pertama. Titik SPBU dari amenity=fuel pada node dan pusat way.

Array streets berisi daftar nama, daftar garis jalan dan koordinat SPBU. Elemen pertama setiap garis adalah indeks nama, lalu posisi X × 10000 + Z dalam meter. X = (lon − 106.855) × 110650 dan Z = (lat + 6.266) × 110600. Geometri dibulatkan, dipotong ke area permainan, dipilih komponen terbesar dan disederhanakan dengan toleransi 1,4 meter. Jaringan dapat dilalui dua arah. Lebar jalan, ketinggian, bangunan dan lalu lintas disimulasikan. Titik pengisian dipindahkan ke jalan terdekat. Peta untuk permainan, bukan navigasi dunia nyata.

## Model dan suara

[KayKit City Builder Bits 1.0](https://github.com/KayKit-Game-Assets/KayKit-City-Builder-Bits-1.0) karya Kay Lousberg, CC0. Model building_A_withoutBase, building_B_withoutBase, streetlight dan car_taxi dikonversi dari OBJ dengan warna tekstur dan pencahayaan ke citykit.js. Motor dan pengendara dibuat dengan geometri JavaScript. Musik instrumental orisinal untuk lobi dan berkendara. Suara kendaraan dan notifikasi dibuat dengan Web Audio.

## Berkendara v2.0 dan lalu lintas v2.3

Tahan GAS dan belok menggunakan joystick, atau gunakan W/A/S/D. Tekan REM untuk mengurangi laju. Ketuk ikon kamera atau tekan C untuk berpindah FPS/TPS. Indikator kamera menunjukkan mode aktif. Speedometer menghitung kecepatan dalam km/j dari laju simulasi dan TRIP mencatat perjalanan kumulatif. Kemudi memakai pendekatan model sepeda, dengan batas sudut yang menurun saat laju meningkat.

Motor, angkot, mobil, dan taksi menggunakan ruas OSM di sekitar pemain. Lampu merah, kuning dan hijau memakai siklus lokal dalam game. Posisi, fase lampu, dan jumlah kendaraan tidak mewakili kondisi aktual. Tersedia bantuan pengereman jika kendaraan melintang tepat di jalur. Pengemudi tetap mengatur pengereman sendiri untuk lampu merah.

Mode Ringan membatasi resolusi, jarak gambar, dan jumlah NPC serta menargetkan 30 fps. Mode HD menambah kepadatan lalu lintas dan resolusi. Angka aktual bergantung perangkat.

## v2.2 dan v2.3


Buka HP dengan tombol HP. Geser layar kunci ke atas atau ketuk tombol buka. Geser ke bawah di beranda untuk panel cepat. Aplikasi Driver menampilkan tawaran dan rute, Rekening mencatat pembayaran, dan WhatsApp menyimpan percakapan simulasi. Gunakan tombol aplikasi terbaru, beranda dan kembali pada bilah bawah.

Order bergantian antara penumpang, makanan, dan paket. Ambil order, ikuti garis hijau, lalu berhenti dalam radius 15 meter. Tekan tombol tindakan untuk memulai penjemputan atau pengambilan. Ikuti rute kedua dan berhenti lagi untuk menyelesaikan pengantaran. Kamera otomatis berpindah ke samping motor selama animasi dan kembali ke mode semula sesudahnya. Tarif masuk setelah serah terima. Lokasi usaha dan pelanggan bersifat fiktif.

## v2.4 dan v2.5

Jalankan motor untuk mencari order. Setiap pencarian memerlukan 60–100 meter perjalanan dan ruas yang cocok. Posisi saat penawaran menentukan titik ambil terdekat lewat jaringan jalan, sekitar 35–105 meter, dengan tujuan kedua 120–235 meter dari titik ambil. Tawaran lama dilepas jika titik ambil sudah terlewat lebih dari 105 meter sebelum diterima. Berhenti dalam radius 15 meter lalu tekan tombol naik atau ambil. Jarak pada HUD adalah jarak lurus, sedangkan garis hijau mengikuti jalan.

Tekan Pulang untuk menuju rumah di dekat posisi awal. Saat sudah dekat, berhenti dan tekan Masuk rumah. Gunakan joystick atau WASD di dalam rumah. Ngobrol, bermain bersama anak, belanja makanan, membayar listrik dan air atau tidur. Tombol Kondisi di luar rumah menyediakan minum, makan dan istirahat. Kebutuhan rendah mengurangi kemampuan motor melaju cepat. Tagihan harian dibayar manual dari uang simulasi. Kemajuan tersimpan di peramban.

Satu detik bermain memajukan waktu tiga menit. Langit, cahaya sekitar, sorot lampu, hujan, suara air dan kondisi aspal mengikuti waktu simulasi, bukan cuaca aktual. Kurangi kecepatan lebih awal saat jalan basah.

## Presentasi v2.5.1

Lobi dengan ilustrasi orisinal, musik opsional, pintasan layar penuh dan garasi. Pemain perlu mengaktifkan layar penuh untuk berkendara. Aset tambahan KayKit City Builder Bits (CC0) meliputi building_C/E/G/H_withoutBase, bush, bench, car_sedan, car_hatchback, car_stationwagon, watertower, trash_A dan firehydrant.
