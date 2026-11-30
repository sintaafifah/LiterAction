export default {
  "name": "Di Balik Pesan DompetKu",
  "intro": "Bantu Rina mencari tahu mengapa uang di akunnya berkurang. Hubungkan pesan, pembayaran, dan catatan aktivitas akun. Kasus ini fiktif.",
  "bubbleFrom": "Rina",
  "bubble": "Aku ingin tahu apa yang sebenarnya terjadi pada akunku dan bagaimana menanganinya.",
  "story": "Senin, 08.10 — Rina membeli tas\nRina membeli tas untuk kuliah melalui marketplace (aplikasi belanja online). Ia membayar Rp185.000 menggunakan DompetKu. Saldo awal Rp1.000.000 berkurang menjadi Rp815.000. Pembayaran berhasil dan pesanan mulai diproses. Rina menyimpan bukti pembayaran, lalu berangkat kuliah.\n\n11.45 — Pesan dari nomor asing\nSaat istirahat, Rina menerima pesan dari nomor yang tidak dikenal. Pengirim mengaku sebagai petugas bantuan pembayaran. Ia mengetahui nama Rina, barang yang dibeli, dan harganya. Ia mengatakan bahwa catatan pembayaran belum sesuai dengan catatan pengiriman. Rina mulai percaya karena pernah mengalami keterlambatan pembaruan status pesanan.\n\n11.50 — Informasi yang berbeda\nRina memeriksa aplikasi belanja. Pesanannya masih diproses dan toko memberi tahu bahwa tas sedang dikemas. Namun, pengirim mengatakan bahwa status tersebut belum diperbarui. Ia meminta Rina melakukan pemeriksaan sebelum pukul 12.15. Rina bingung karena mendapat dua informasi berbeda.\n\n11.56 — Rina membuka tautan\nRina membuka tautan dari pengirim. Situs itu memakai logo dan warna DompetKu. Ada juga simbol gembok di dekat alamat situs. Rina memasukkan nomor telepon dan PIN (angka rahasia akun). Pukul 11.58, ia menerima SMS berisi OTP, yaitu kode keamanan sekali pakai. SMS itu sebenarnya menyebutkan bahwa kode digunakan untuk masuk dari perangkat baru. Rina tidak memperhatikan keterangan tersebut dan memasukkan kode ke situs. Setelah itu, muncul pesan bahwa pemeriksaan sedang berlangsung.\n\n12.13 — Uang Rina berkurang\nSaat hendak membeli makan, Rina menerima pemberitahuan transfer Rp750.000 kepada orang yang tidak dikenalnya. Saldo tersisa Rp65.000. Ia tidak merasa melakukan transfer tersebut. Awalnya, Rina mengira pembayaran tas tercatat dua kali. Namun, jumlah uang dan nama penerimanya berbeda. Pesanan tas juga masih diproses. Pengirim pesan meminta Rina menunggu dan tidak menghubungi layanan lain.\n\n12.22 — Rina mencari bantuan resmi\nRina membuka pusat bantuan langsung dari aplikasi DompetKu. Petugas memastikan pembayaran tas sudah berhasil sejak pagi. Petugas juga menemukan bahwa akun Rina diakses dari perangkat baru pada pukul 11.59. Transfer Rp750.000 dilakukan dari akses perangkat tersebut. Petugas menyarankan Rina segera mengamankan akun dan melaporkan transfer. Namun, belum diketahui bagaimana pengirim memperoleh informasi pembelian Rina atau siapa saja yang terlibat.\n\nTugas penyelidikan\nBantu Rina memahami apa yang terjadi. Periksa barang bukti pada tahap berikutnya, hubungkan waktu dan informasi yang tersedia, lalu tentukan penyebab yang paling masuk akal. Bedakan hal yang sudah terbukti dengan hal yang masih berupa dugaan. Tentukan juga tindakan yang sebaiknya dilakukan Rina.",
  "ev": [
    {
      "k": "Bukti A",
      "t": "Riwayat pesanan",
      "time": "08.10–12.15",
      "lines": [
        "Pesanan tas: Rp185.000; pembayaran berhasil 08.10.",
        "11.50: pesanan diproses. 12.15: barang sedang dikemas.",
        "Tidak ada permintaan pembayaran ulang atau verifikasi dari marketplace."
      ],
      "from": "Marketplace"
    },
    {
      "k": "Bukti B",
      "t": "Percakapan bantuan",
      "time": "11.45–12.14",
      "lines": [
        "11.45: Pembayaran tas Rp185.000 atas nama Rina perlu diperiksa agar catatan pembayaran dan pengiriman sesuai.",
        "11.50: Status aplikasi belum diperbarui; selesaikan pemeriksaan sebelum 12.15.",
        "12.14: Tunggu hasil pemeriksaan dan jangan menghubungi layanan lain dahulu."
      ],
      "from": "Nomor tidak dikenal"
    },
    {
      "k": "Bukti C",
      "t": "Riwayat situs yang dibuka",
      "time": "11.56–11.58",
      "lines": [
        "Alamat yang dibuka: dompetku-bantuan.example.",
        "Halaman memakai HTTPS (koneksi yang dilindungi), logo DompetKu, serta kolom nomor telepon dan PIN.",
        "Rina ingat memasukkan PIN dan OTP. Catatan situs yang dibuka tidak menyimpan isi kolom tersebut."
      ],
      "from": "Ponsel Rina"
    },
    {
      "k": "Bukti D",
      "t": "SMS verifikasi",
      "time": "11.58",
      "lines": [
        "Kode verifikasi masuk perangkat baru: ******.",
        "Jangan bagikan kode ini. Jika tidak meminta akses perangkat baru, abaikan kode dan hubungi bantuan resmi."
      ],
      "from": "DompetKu"
    },
    {
      "k": "Bukti E",
      "t": "Riwayat akun dan saldo",
      "time": "08.10–12.13",
      "lines": [
        "Saldo awal Rp1.000.000; pembayaran marketplace Rp185.000 pada 08.10.",
        "11.59: akun berhasil diakses dari perangkat baru.",
        "12.13: transfer Rp750.000 kepada penerima tidak dikenal dilakukan dari akses perangkat baru. Saldo Rp65.000."
      ],
      "from": "Aplikasi DompetKu"
    },
    {
      "k": "Bukti F",
      "t": "Konfirmasi layanan resmi",
      "time": "12.22",
      "lines": [
        "Pembayaran berhasil dan tidak memerlukan pemeriksaan tambahan.",
        "Alamat situs resmi dalam kasus ini: dompetku.example. Alamat dompetku-bantuan.example bukan situs resmi.",
        "Sumber informasi pembelian yang diketahui pengirim belum dapat dipastikan."
      ],
      "from": "Pusat bantuan dalam aplikasi"
    }
  ],
  "q": [
    {
      "q": "Pengirim mengetahui nama Rina dan harga tas. Mengapa hal itu belum membuktikan bahwa ia petugas resmi?",
      "o": [
        "Informasi itu membuktikan pengirim memiliki akses resmi ke sistem pembayaran.",
        "Orang lain juga bisa mengetahui informasi itu. Identitas pengirim tetap perlu diperiksa.",
        "Informasi itu membuktikan bahwa pesan berasal dari toko.",
        "Informasi itu hanya berguna jika pembayaran gagal."
      ],
      "ok": 1,
      "why": "Mengetahui detail pembelian tidak sama dengan memiliki izin resmi. Bandingkan klaim pengirim (B) dengan catatan pesanan (A) dan jawaban petugas resmi (F).",
      "evidence": [
        0,
        1,
        5
      ]
    },
    {
      "q": "Pasangan bukti mana yang paling jelas menunjukkan bahwa pembayaran Rina tidak perlu diperiksa ulang?",
      "o": [
        "B dan D",
        "C dan E",
        "A dan F",
        "D dan E"
      ],
      "ok": 2,
      "why": "Bukti A menunjukkan pembayaran berhasil. Bukti F menegaskan tidak ada pemeriksaan tambahan.",
      "evidence": [
        0,
        1,
        2,
        3,
        4,
        5
      ]
    },
    {
      "q": "Jika bukti C, D, dan E dibaca sesuai urutan waktu, hubungan kejadian mana yang paling masuk akal?",
      "o": [
        "Situs dibuka setelah transfer terjadi.",
        "SMS membuktikan Rina menyetujui transfer.",
        "Catatan situs membuktikan siapa pemilik situs tersebut.",
        "Rina memasukkan informasi akun, menerima kode masuk perangkat baru, lalu terjadi akses baru dan transfer."
      ],
      "ok": 3,
      "why": "Urutan waktu mendukung dugaan bahwa akun Rina diambil alih. Namun, identitas pelaku belum diketahui.",
      "evidence": [
        2,
        3,
        4
      ]
    },
    {
      "q": "Rina mengira pembayaran tas tercatat dua kali. Mengapa dugaan itu kurang kuat?",
      "o": [
        "Jumlah uang, penerima, dan perangkat yang digunakan berbeda dari pembayaran awal.",
        "Pembayaran ganda selalu memiliki jumlah yang sama.",
        "Saldo yang tersisa membuktikan sistem tidak pernah salah.",
        "Pesanan yang dikemas berarti tidak mungkin ada transaksi lain."
      ],
      "ok": 0,
      "why": "Bukti A dan E menunjukkan dua transaksi berbeda, bukan sekadar pembayaran tas yang tercatat ulang.",
      "evidence": [
        0,
        4
      ]
    },
    {
      "q": "Situs yang dibuka Rina memiliki simbol gembok. Apa arti simbol tersebut?",
      "o": [
        "Pemilik situs sudah dipastikan sebagai DompetKu.",
        "Kolom isian pasti aman jika tidak ada peringatan.",
        "Koneksi ke situs dilindungi, tetapi keaslian situs tetap perlu diperiksa.",
        "Situs pasti palsu karena menggunakan HTTPS."
      ],
      "ok": 2,
      "why": "HTTPS melindungi data saat dikirim melalui koneksi, tetapi tidak menjamin pemilik situs dapat dipercaya. Bandingkan alamat situs pada C dan F.",
      "evidence": [
        2,
        5
      ]
    },
    {
      "q": "Teman Rina menduga pihak marketplace membocorkan data pembelian. Apakah dugaan itu sudah terbukti?",
      "o": [
        "Terbukti karena pengirim mengetahui harga.",
        "Belum terbukti karena sumber informasi pengirim belum diketahui.",
        "Mustahil karena pembayaran berhasil.",
        "Terbukti karena toko sedang mengemas barang."
      ],
      "ok": 1,
      "why": "Belum ada bukti yang menunjukkan dari mana pengirim memperoleh informasi pembelian. Bukti F menjelaskan hal ini.",
      "evidence": [
        1,
        5
      ]
    },
    {
      "q": "Andaikan bukti E hanya mencatat transfer, tanpa informasi perangkat baru. Bagaimana hal itu memengaruhi kesimpulan kasus?",
      "o": [
        "Phishing pasti tidak terjadi.",
        "Transfer pasti dilakukan dari ponsel Rina.",
        "Identitas pelaku bisa diketahui dari logo situs.",
        "Dugaan penipuan tetap kuat, tetapi hubungan antara akses akun dan transfer lebih sulit dibuktikan."
      ],
      "ok": 3,
      "why": "Bukti C, D, dan F masih mendukung dugaan phishing (penipuan untuk memperoleh informasi rahasia). Namun, tanpa catatan perangkat baru, asal akses yang melakukan transfer lebih sulit dibuktikan.",
      "evidence": [
        2,
        3,
        4,
        5
      ]
    },
    {
      "q": "Pengirim meminta Rina tidak menghubungi layanan lain. Mengapa permintaan ini perlu dicurigai?",
      "o": [
        "Rina menjadi sulit memeriksa kebenaran pesan melalui layanan resmi, apalagi ada batas waktu.",
        "Permintaan itu membuktikan petugas sedang menjaga privasi.",
        "Permintaan itu tidak penting karena pengirim tidak langsung meminta uang.",
        "Permintaan itu membuktikan toko terlibat."
      ],
      "ok": 0,
      "why": "Bukti B menunjukkan pengirim memberi batas waktu dan menghalangi pemeriksaan melalui sumber lain. Hal ini belum membuktikan keterlibatan toko.",
      "evidence": [
        1
      ]
    },
    {
      "q": "Jika Rina baru menerima OTP untuk masuk dari perangkat baru dan belum memasukkannya, apa yang sebaiknya ia lakukan?",
      "o": [
        "Menunggu batas waktu dari pengirim.",
        "Menghentikan proses dan memeriksa keamanan melalui aplikasi resmi.",
        "Memasukkan kode untuk melihat hasil pemeriksaan.",
        "Menghubungi nomor pengirim untuk memastikan kode benar."
      ],
      "ok": 1,
      "why": "Kode itu digunakan untuk akses perangkat baru yang tidak diminta Rina. Hentikan proses dan periksa akun melalui aplikasi resmi.",
      "evidence": [
        2,
        3
      ]
    },
    {
      "q": "Setelah mengetahui uangnya ditransfer, tindakan apa yang paling tepat untuk mencegah kerugian tambahan?",
      "o": [
        "Menghapus percakapan lalu menunggu uang kembali.",
        "Menghubungi toko dahulu dan menunda pengamanan akun.",
        "Segera amankan akun melalui aplikasi resmi, keluarkan perangkat asing jika bisa, laporkan transfer, dan simpan bukti.",
        "Mengirim ulang informasi akun kepada pengirim untuk membatalkan transfer."
      ],
      "ok": 2,
      "why": "Segera amankan akun dan laporkan transaksi. Simpan bukti tanpa menunda pengamanan.",
      "evidence": [
        4,
        5
      ]
    },
    {
      "q": "Apa saja yang sebaiknya dicantumkan Rina dalam laporan kepada DompetKu?",
      "o": [
        "Nama toko sebagai pelaku yang sudah pasti.",
        "Hanya jumlah uang yang hilang tanpa urutan kejadian.",
        "Janji bahwa uang pasti kembali setelah laporan.",
        "Waktu kejadian, transaksi, perangkat baru, pesan, alamat situs, dan hal yang belum diketahui."
      ],
      "ok": 3,
      "why": "Laporan yang berisi fakta membantu petugas memeriksa kasus tanpa menuduh pihak yang belum terbukti terlibat.",
      "evidence": [
        0,
        1,
        2,
        3,
        4,
        5
      ]
    }
  ],
  "verdict": "Dugaan kuat phishing dan pengambilalihan akun",
  "verdictText": "Bukti menunjukkan hubungan antara situs tidak resmi, kode masuk perangkat baru, dan transfer dari perangkat tersebut. Siapa pelakunya dan dari mana ia mendapat informasi pembelian Rina masih belum diketahui.",
  "sum": [
    "Pembayaran awal berhasil.",
    "Alamat situs pemeriksaan berbeda dari alamat situs resmi.",
    "Akses perangkat baru terjadi sebelum transfer.",
    "Sumber informasi pengirim belum diketahui."
  ],
  "act": [
    "Hentikan komunikasi melalui jalur mencurigakan.",
    "Amankan akun melalui aplikasi resmi dan laporkan transaksi.",
    "Simpan bukti tanpa menunda pengamanan."
  ],
  "disc": "Informasi yang benar belum tentu berasal dari petugas resmi. Urutan kejadian mendukung dugaan bahwa akun Rina diambil alih. Namun, bukti belum menunjukkan siapa pelakunya atau dari mana informasi pembelian diperoleh. Pengembalian uang bergantung pada hasil pemeriksaan penyedia layanan."
};
