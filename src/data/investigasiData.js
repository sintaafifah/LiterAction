export const CASES = {
  phishing: {
    heading: 'Phishing Detective',
    intro:
      'Jadilah seorang detektif digital. Periksa bukti yang tersedia, temukan tanda-tanda phishing, dan tentukan kesimpulanmu.',
    label: 'Kasus 01',
    title: 'Pesan Verifikasi Akun Mencurigakan',
    story:
      'Kamu menerima sebuah email yang mengatasnamakan layanan digital. Email tersebut menyatakan bahwa akunmu akan diblokir jika tidak segera melakukan verifikasi. Kamu diminta membuka tautan dan memasukkan kata sandi serta kode OTP.',
    message: {
      subject: 'Peringatan! Akun Anda akan dinonaktifkan',
      body: 'Pengguna yang terhormat, akun Anda terdeteksi mengalami masalah. Untuk menghindari pemblokiran, segera lakukan verifikasi melalui tautan yang tersedia dan masukkan informasi akun Anda.',
      link: 'http://verifikasi-akun.example',
    },
    evidence: [
      {
        id: 1,
        title: 'Alamat pengirim',
        detail: 'LayananAkun <verifikasi@layanan-akun.example>',
        clue: 'Alamat pengirim tidak menggunakan domain resmi layanan yang diklaim.',
        isCorrect: true,
      },
      {
        id: 2,
        title: 'Tautan dalam pesan',
        detail: 'http://verifikasi-akun.example',
        clue: 'Alamat tautan terlihat tidak berkaitan dengan situs resmi.',
        isCorrect: true,
      },
      {
        id: 3,
        title: 'Isi pesan',
        detail: 'Akun Anda akan diblokir dalam waktu 24 jam. Segera lakukan verifikasi!',
        clue: 'Pesan menggunakan ancaman dan tekanan waktu agar penerima segera bertindak.',
        isCorrect: true,
      },
      {
        id: 4,
        title: 'Permintaan informasi',
        detail: 'Masukkan kata sandi dan kode OTP untuk mengaktifkan kembali akun.',
        clue: 'Pesan meminta informasi rahasia berupa kata sandi dan kode OTP.',
        isCorrect: true,
      },
      {
        id: 5,
        title: 'Salam pembuka',
        detail: 'Halo, pelanggan yang terhormat.',
        clue: 'Salam pembuka yang umum tidak otomatis menunjukkan adanya phishing.',
        isCorrect: false,
      },
      {
        id: 6,
        title: 'Tampilan pesan',
        detail: 'Pesan menggunakan logo dan warna yang menyerupai layanan resmi.',
        clue: 'Tampilan yang menyerupai merek resmi tidak membuktikan bahwa pesan tersebut asli.',
        isCorrect: false,
      },
    ],
    decisions: [
      { value: 'phishing', label: 'Pesan termasuk Phishing' },
      { value: 'aman', label: 'Pesan merupakan pesan Aman' },
    ],
    correctDecision: 'phishing',
    conclusion:
      'Pesan tersebut merupakan phishing karena berisi beberapa tanda yang mencurigakan.',
  },
};

export const getCase = (slug) => CASES[slug] || null;