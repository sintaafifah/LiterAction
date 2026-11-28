export const QUIZ = {
  phishing: [
    {
      id: 'q1',
      type: 'single',
      pts: 20,
      concept: 'Pengertian phishing',
      question: 'Apa yang dimaksud dengan phishing?',
      options: [
        'Teknik meningkatkan kecepatan internet',
        'Upaya penipuan untuk mencuri informasi pribadi',
        'Aplikasi untuk melindungi perangkat',
        'Cara menyimpan data secara online',
      ],
      ans: 1,
      explanation:
        'Phishing merupakan upaya penipuan yang bertujuan mencuri informasi pribadi seperti kata sandi dan kode OTP.',
    },
    {
      id: 'q2',
      type: 'single',
      pts: 20,
      concept: 'Alamat pengirim',
      question: 'Apa tanda yang mencurigakan dari alamat email pengirim?',
      options: [
        'Menggunakan alamat email resmi',
        'Memiliki tanda tangan perusahaan',
        'Menggunakan domain yang tidak sesuai dengan identitas pengirim',
        'Menggunakan nama perusahaan yang dikenal',
      ],
      ans: 2,
      explanation:
        'Domain yang tidak sesuai dengan identitas pengirim dapat menjadi tanda bahwa email tersebut palsu.',
    },
    {
      id: 'q3',
      type: 'single',
      pts: 20,
      concept: 'Kode OTP',
      question: 'Apa yang harus dilakukan ketika seseorang meminta kode OTP kamu?',
      options: [
        'Tidak membagikan kode OTP kepada siapa pun',
        'Memberikannya jika orang tersebut mengaku petugas',
        'Mengirimkannya melalui email',
        'Membagikannya kepada teman',
      ],
      ans: 0,
      explanation:
        'Kode OTP bersifat rahasia dan tidak boleh dibagikan kepada siapa pun, termasuk pihak yang mengaku sebagai petugas resmi.',
    },
    {
      id: 'q4',
      type: 'single',
      pts: 20,
      concept: 'Respons yang aman',
      question: 'Kamu menerima pesan bahwa akun akan diblokir dalam 24 jam. Apa tindakan paling tepat?',
      options: [
        'Langsung mengeklik tautan dalam pesan',
        'Memeriksa akun melalui aplikasi atau situs resmi',
        'Membalas pesan dengan informasi pribadi',
        'Mengirimkan kata sandi untuk verifikasi',
      ],
      ans: 1,
      explanation:
        'Jangan terburu-buru mengeklik tautan. Periksa informasi melalui aplikasi atau situs resmi layanan tersebut.',
    },
    {
      id: 'q5',
      type: 'single',
      pts: 20,
      concept: 'HTTPS dan kepercayaan',
      question: 'Apakah situs dengan HTTPS selalu aman dan terpercaya?',
      options: [
        'Ya, semua situs HTTPS pasti resmi',
        'Ya, karena HTTPS menjamin tidak ada penipuan',
        'Tidak, karena HTTPS hanya menunjukkan koneksi terenkripsi',
        'Tidak, karena HTTPS berarti situs tersebut berbahaya',
      ],
      ans: 2,
      explanation:
        'HTTPS membantu mengenkripsi koneksi, tetapi tidak menjamin bahwa pemilik situs memiliki identitas yang terpercaya.',
    },
  ],
};

export const getQuiz = (slug) => QUIZ[slug] || [];