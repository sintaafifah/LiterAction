// Bank soal latihan. type: mc | tf | multi | scenario | evidence | refl (refleksi, tidak dinilai).
// "why" = alasan pilihan salah tertentu kurang tepat (kunci = indeks opsi).
// Nanti bisa dipindah ke tabel Supabase dengan bentuk yang sama.
export const QUIZ = {
  "phishing": [
    {
      "id": "p1",
      "type": "mc",
      "diff": "Dasar",
      "obj": "Menjelaskan tujuan phishing",
      "concept": "Pengertian phishing",
      "pts": 1,
      "question": "Apa tujuan utama pelaku phishing?",
      "options": [
        "Mencuri data atau uang dengan menipu korban",
        "Mempercepat koneksi internet korban",
        "Membantu korban memperbarui aplikasi",
        "Mengiklankan produk resmi"
      ],
      "ans": 0,
      "explanation": "Phishing menipu korban agar menyerahkan data sensitif atau uang.",
      "why": {
        "1": "Phishing tidak bertujuan membantu korban.",
        "2": "Pembaruan asli datang dari toko aplikasi resmi.",
        "3": "Iklan resmi tidak meminta data rahasia."
      }
    },
    {
      "id": "p2",
      "type": "tf",
      "diff": "Dasar",
      "obj": "Menjelaskan mengapa OTP rahasia",
      "concept": "Keamanan OTP",
      "pts": 1,
      "question": "Benar atau salah: OTP boleh diberikan kepada petugas layanan pelanggan yang menelepon dan memintanya.",
      "options": [
        "Benar",
        "Salah"
      ],
      "ans": 1,
      "explanation": "Petugas resmi tidak pernah meminta OTP. Kode itu hanya untuk kamu.",
      "why": {
        "0": "Penipu sering menyamar sebagai petugas untuk meminta OTP."
      }
    },
    {
      "id": "p3",
      "type": "multi",
      "diff": "Dasar",
      "obj": "Mengenali tanda bahaya",
      "concept": "Tanda bahaya phishing",
      "pts": 2,
      "question": "Pilih semua tanda bahaya phishing.",
      "options": [
        "Menuntut tindakan dalam waktu sangat singkat",
        "Meminta OTP atau kata sandi",
        "Domain tautan berbeda dari situs resmi",
        "Pesan dikirim pukul 08.00 pagi"
      ],
      "ans": [
        0,
        1,
        2
      ],
      "explanation": "Tekanan waktu, permintaan data rahasia, dan domain yang tidak sesuai adalah tanda bahaya.",
      "why": {
        "3": "Waktu pengiriman bukan indikator phishing."
      }
    },
    {
      "id": "p4",
      "type": "scenario",
      "diff": "Terapan",
      "obj": "Memilih respons aman",
      "concept": "Respons aman",
      "pts": 1,
      "question": "Rina menerima pesan yang mengatasnamakan dompet digital. Akunnya akan diblokir dalam 10 menit jika ia tidak membuka tautan dan memasukkan OTP. Apa tindakan paling aman?",
      "options": [
        "Membuka tautan karena pesannya mendesak",
        "Mengirim OTP agar akun tidak diblokir",
        "Mengabaikan tautan dan memeriksa lewat aplikasi atau kanal resmi",
        "Meneruskan pesan ke teman agar ikut memeriksa tautannya"
      ],
      "ans": 2,
      "explanation": "Pesan yang menekan dan meminta OTP adalah tanda phishing. Verifikasi lewat kanal resmi yang kamu akses sendiri.",
      "why": {
        "0": "Urgensi adalah taktik manipulasi umum.",
        "1": "OTP adalah informasi autentikasi sensitif.",
        "3": "Meneruskan tautan mencurigakan bisa membahayakan orang lain."
      }
    },
    {
      "id": "p5",
      "type": "scenario",
      "diff": "Terapan",
      "obj": "Memilih respons aman",
      "concept": "Respons aman",
      "pts": 1,
      "question": "Dimas memang menunggu paket. Ia menerima pesan: “Paket tertahan, bayar Rp5.000 lewat tautan ini.” Apa langkah terbaik?",
      "options": [
        "Klik tautan karena nominalnya kecil",
        "Balas pesan untuk meminta tautan lain",
        "Cek nomor resi lewat aplikasi atau situs resmi kurir yang dibuka sendiri",
        "Bagikan pesan ke grup kelas"
      ],
      "ans": 2,
      "explanation": "Cek lewat kanal resmi. Meski sedang menunggu paket, pesan itu belum tentu asli.",
      "why": {
        "0": "Nominal kecil tetap bisa dipakai mencuri data kartu.",
        "1": "Membalas menandakan nomormu aktif.",
        "3": "Membagikan memperluas risiko."
      }
    },
    {
      "id": "p6",
      "type": "mc",
      "diff": "Terapan",
      "obj": "Mengenali domain mencurigakan",
      "concept": "Tanda bahaya phishing",
      "pts": 1,
      "question": "Situs resmi layanan adalah dompetku.co.id. Alamat mana yang paling mencurigakan?",
      "options": [
        "dompetku.co.id",
        "dompetku-verifikasi.co.id.web-akun.example",
        "app.dompetku.co.id",
        "help.dompetku.co.id"
      ],
      "ans": 1,
      "explanation": "Domain sebenarnya ada di bagian paling kanan, yaitu web-akun.example. Tulisan dompetku di depan hanya pengecoh.",
      "why": {
        "0": "Ini domain resmi.",
        "2": "Subdomain dari domain resmi.",
        "3": "Subdomain dari domain resmi."
      }
    },
    {
      "id": "p7",
      "type": "tf",
      "diff": "Terapan",
      "obj": "Mengevaluasi keaslian pesan",
      "concept": "Evaluasi pesan",
      "pts": 1,
      "question": "Benar atau salah: jika pesan menyebut nama lengkapmu dengan benar, pesan itu pasti dari lembaga resmi.",
      "options": [
        "Benar",
        "Salah"
      ],
      "ans": 1,
      "explanation": "Nama bisa diperoleh dari kebocoran data atau media sosial. Keaslian harus diperiksa lewat kanal resmi.",
      "why": {
        "0": "Nama yang benar bukan bukti keaslian."
      }
    },
    {
      "id": "p8",
      "type": "scenario",
      "diff": "Terapan",
      "obj": "Menangani kejadian terlanjur",
      "concept": "Penanganan insiden",
      "pts": 1,
      "question": "Kamu terlanjur memasukkan kata sandi di halaman palsu. Apa langkah awal paling tepat?",
      "options": [
        "Menunggu beberapa hari sambil melihat apa yang terjadi",
        "Segera mengganti kata sandi lewat aplikasi atau situs resmi, mengaktifkan verifikasi dua langkah, dan menghubungi layanan",
        "Menghapus aplikasi lalu melupakannya",
        "Mengabaikannya karena belum ada uang yang hilang"
      ],
      "ans": 1,
      "explanation": "Pelaku bisa bertindak kapan saja. Ganti kata sandi, aktifkan verifikasi dua langkah, dan lapor.",
      "why": {
        "0": "Menunggu memberi waktu bagi pelaku.",
        "2": "Menghapus aplikasi tidak mengamankan akun.",
        "3": "Belum ada kerugian bukan berarti akun aman."
      }
    },
    {
      "id": "p9",
      "type": "evidence",
      "diff": "Analisis",
      "obj": "Menganalisis bukti",
      "concept": "Evaluasi pesan",
      "pts": 1,
      "question": "Bukti: SMS dari nomor pribadi, “Hadiah Rp2 juta untuk pelanggan setia! Klaim hari ini: bit.ly/klaim-hadiah.” Penerima tidak pernah ikut undian. Pernyataan mana yang paling didukung bukti?",
      "options": [
        "Pesan asli karena menyebut hadiah",
        "Pesan kemungkinan penipuan: hadiah tanpa undian, tautan pendek, dan tekanan waktu",
        "Bukti tidak bisa dipakai untuk menilai apa pun",
        "Pesan aman karena dikirim dari nomor lokal"
      ],
      "ans": 1,
      "explanation": "Tiga ciri tadi bersama-sama mendukung dugaan penipuan.",
      "why": {
        "0": "Menyebut hadiah bukan bukti keaslian.",
        "2": "Bukti cukup untuk membuat penilaian yang beralasan.",
        "3": "Nomor lokal mudah dipalsukan."
      }
    },
    {
      "id": "p10",
      "type": "multi",
      "diff": "Analisis",
      "obj": "Menarik kesimpulan dari bukti",
      "concept": "Evaluasi pesan",
      "pts": 2,
      "question": "Rina membuka aplikasi resmi dan tidak ada notifikasi pemblokiran. Kesimpulan mana yang didukung? Pilih semua yang tepat.",
      "options": [
        "SMS tersebut kemungkinan palsu",
        "Akun Rina kemungkinan tidak sedang diblokir",
        "Pesan pasti asli karena nama Rina benar",
        "Rina tetap harus mengirim OTP untuk berjaga-jaga"
      ],
      "ans": [
        0,
        1
      ],
      "explanation": "Kanal resmi tidak membenarkan klaim SMS, jadi SMS kemungkinan palsu dan akun tidak diblokir.",
      "why": {
        "2": "Nama yang benar bukan bukti keaslian.",
        "3": "OTP tidak boleh dikirim dalam keadaan apa pun."
      }
    },
    {
      "id": "p11",
      "type": "mc",
      "diff": "Analisis",
      "obj": "Membandingkan risiko",
      "concept": "Tanda bahaya phishing",
      "pts": 1,
      "question": "Pesan A meminta OTP untuk “verifikasi akun”. Pesan B dari akun resmi terverifikasi berisi info promo, tanpa meminta data atau tautan. Mana yang lebih berisiko?",
      "options": [
        "Pesan B, karena berisi promo",
        "Pesan A, karena meminta data autentikasi yang tidak boleh dibagikan",
        "Keduanya sama berisiko",
        "Tidak ada yang berisiko"
      ],
      "ans": 1,
      "explanation": "Permintaan OTP adalah tanda bahaya paling kuat. Pesan B tidak meminta tindakan berisiko.",
      "why": {
        "0": "Promo tanpa permintaan data tidak langsung berbahaya.",
        "2": "Risikonya berbeda, bergantung pada permintaan.",
        "3": "Pesan A jelas berisiko."
      }
    },
    {
      "id": "p12",
      "type": "refl",
      "diff": "Refleksi",
      "obj": "Menjelaskan alasan keputusan",
      "concept": "Refleksi",
      "pts": 0,
      "question": "Dengan kata-katamu sendiri, bagaimana kamu akan memeriksa pesan mencurigakan berikutnya? (Tidak dinilai otomatis.)"
    }
  ]
};

export const getQuiz = (slug) => QUIZ[slug] || [];