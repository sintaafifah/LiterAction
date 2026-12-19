# LiterAction — Frontend

Platform pembelajaran literasi digital berbasis React, Vite dan Tailwind CSS.

## Menjalankan

Gunakan Node.js yang kompatibel dengan Vite 8 (20.19+ atau 22.12+).

```sh
npm ci
npm run dev
npm run lint
npm run build
```

Frontend ini menggabungkan patch 1–8. Progres disimpan di localStorage perangkat. Login dan register belum terhubung ke Supabase; jangan gunakan kredensial asli untuk pengujian. Route /dashboard dialihkan ke beranda. Konten tetap statis.

## Pengujian

Pemeriksaan sintaks JS/JSX, resolusi import relatif, parsing CSS dan jalur gambar literal dilakukan. Build, ESLint dan pengujian visual browser belum dilakukan karena paket npm tidak tersedia di cache offline. Pengujian skor sempurna phishing dilakukan secara terpisah.

Untuk deployment BrowserRouter, konfigurasikan SPA fallback ke index.html pada hosting yang dipilih.
