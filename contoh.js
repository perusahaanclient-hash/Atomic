/* Referensi website untuk tombol "Lihat Website". Desain contoh memakai nama usaha fiktif.
   Tambah website buatanmu lewat admin.html. "paket" menentukan kelompok harganya. */
window.DATA_CONTOH = [
  {
    id: "game", paket: "lengkap", halaman: "game-profil.html", nama: "Lentera Karya", kategori: "Company Profile bergaya game",
    bg: "#35407a", teks: "#ffffff", aksen: "#ffb627", kartu: "#8e7cc3", font: "'Trebuchet MS', sans-serif",
    item: [["🧑‍🚀"], ["⭐"], ["🏢"]]
  },
  {
    id: "kuliner", paket: "hemat",nama: "Dapur Rempah", kategori: "Warung & Kuliner",
    bg: "#fdf6ec", teks: "#3b2416", aksen: "#c2551d", kartu: "#ffffff",
    font: "Georgia, serif", sudut: "18px", tengah: true,
    judul: "Masakan rumahan, hangat sampai di meja kamu",
    sub: "Dimasak setiap hari dengan bumbu pilihan. Pesan sekarang, ambil atau diantar.",
    tombol: "Pesan via WhatsApp", bagian: "Menu Favorit",
    item: [["🍛", "Nasi Rempah Ayam", "Rp 18.000"], ["🍜", "Mie Kuah Kampung", "Rp 15.000"], ["🥤", "Es Kunyit Asam", "Rp 7.000"]]
  },
  {
    id: "fashion", paket: "lengkap", halaman: "lini-busana.html", nama: "LINI BUSANA", kategori: "Toko Pakaian dengan ruang coba 3D",
    bg: "#ffffff", teks: "#111111", aksen: "#111111", kartu: "#f3f3f1",
    font: "'Segoe UI', sans-serif", sudut: "0px", tengah: false,
    judul: "Pakaian simpel untuk dipakai setiap hari",
    sub: "Koleksi baru sudah tersedia. Pilih ukuranmu dan pesan langsung.",
    tombol: "Lihat Koleksi", bagian: "Koleksi Terbaru",
    item: [["👕", "Kaos Polos", "Rp 65.000"], ["👗", "Dress Harian", "Rp 149.000"], ["🧥", "Jaket Ringan", "Rp 189.000"]]
  },
  {
    id: "salon", paket: "hemat",nama: "Salon Melati", kategori: "Salon & Kecantikan",
    bg: "#fff0f4", teks: "#4a1f33", aksen: "#d6497b", kartu: "#ffffff",
    font: "'Trebuchet MS', sans-serif", sudut: "28px", tengah: true,
    judul: "Waktunya kamu dimanjakan",
    sub: "Perawatan rambut dan wajah dengan suasana yang nyaman. Booking dulu biar tidak antre.",
    tombol: "Booking Jadwal", bagian: "Layanan Kami",
    item: [["💇", "Potong Rambut", "Mulai Rp 35.000"], ["💆", "Creambath", "Mulai Rp 60.000"], ["💅", "Perawatan Kuku", "Mulai Rp 50.000"]]
  },
  {
    id: "bengkel", paket: "lengkap", halaman: "jaya-motor.html", nama: "Jaya Motor", kategori: "Bengkel & Jasa dengan game kota 3D",
    bg: "#15171c", teks: "#f4f4f4", aksen: "#f5b700", kartu: "#22252d",
    font: "Verdana, sans-serif", sudut: "8px", tengah: false,
    judul: "Motor sehat, perjalanan lancar",
    sub: "Servis rutin, ganti oli, dan perbaikan dengan biaya dijelaskan di awal.",
    tombol: "Tanya Servis", bagian: "Daftar Jasa",
    item: [["🔧", "Servis Ringan", "Rp 50.000"], ["🛢️", "Ganti Oli", "Mulai Rp 45.000"], ["🛞", "Ganti Ban", "Sesuai tipe"]]
  },
  {
    id: "joki", paket: "lengkap", halaman: "bilah-rembulan.html", nama: "Bilah Rembulan", kategori: "Joki & Top Up Game dengan RPG 3D",
    bg: "#14112b", teks: "#f4f1ff", aksen: "#ff5d73", kartu: "#241f45",
    font: "Georgia, serif", sudut: "10px", tengah: true,
    judul: "Naik rank dibantu, top up praktis",
    sub: "Joki dan top up untuk Mobile Legends, Free Fire, PUBG Mobile, dan Genshin Impact.",
    tombol: "Pesan Sekarang", bagian: "Layanan",
    item: [["🛡️", "Joki ML", "Mulai Rp 12.000"], ["🔥", "Top Up FF", "Mulai Rp 10.000"], ["✨", "Genshin", "Mulai Rp 16.000"]]
  },
  {
    id: "akuntansi", paket: "hemat", halaman: "buku-rapi.html", nama: "Buku Rapi", kategori: "Aplikasi Pembukuan Usaha",
    bg: "#f4f6f8", teks: "#10302e", aksen: "#0f766e", kartu: "#ffffff",
    font: "'Segoe UI', sans-serif", sudut: "10px", tengah: false,
    judul: "Pembukuan usaha yang gampang dibaca",
    sub: "Catat uang masuk dan keluar, buat faktur, lalu lihat laba rugi dan neraca otomatis.",
    tombol: "Coba Aplikasinya", bagian: "Fitur Utama",
    item: [["💸", "Transaksi", "Catat cepat"], ["🧾", "Faktur", "Cetak & tagih"], ["📈", "Laporan", "Otomatis"]]
  },
  {
    id: "kos", paket: "hemat", halaman: "kos-harmoni.html", nama: "Kos Harmoni", kategori: "Kos Campuran dengan tagihan & kas",
    bg: "#faf7f2", teks: "#2b211c", aksen: "#9a3412", kartu: "#ffffff",
    font: "Georgia, serif", sudut: "14px", tengah: true,
    judul: "Kos nyaman, urusan sewa rapi",
    sub: "Info kamar, tagihan, kas, laporan, keluhan, dan fasilitas dalam satu website.",
    tombol: "Lihat Kamar", bagian: "Fitur Utama",
    item: [["🧾", "Tagihan", "Otomatis"], ["💰", "Kas & Laporan", "Per bulan"], ["🛠️", "Keluhan", "Terpantau"]]
  }
];
