# Folder Foto Hero (`public/media/hero/`)

Letakkan foto asli sekolah (bebas monitor CRT, bukan screenshot video lama, tanpa logo sekolah menempel) ke folder ini **dengan salah satu nama di bawah** (format `.webp`, `.avif`, `.jpg`, `.jpeg`, atau `.png`):

- **`hero-a.webp`** (atau `a.jpg` / `a.webp`) — **Tile A** (foto utama kiri, `>= 2400px` lebar, rasio ~4:3)
- **`hero-b.webp`** (atau `b.jpg` / `b.webp`) — **Tile B** (kanan atas, `>= 1600px` lebar, rasio lanskap ~5:3)
- **`hero-c.webp`** (atau `c.jpg` / `c.webp`) — **Tile C** (kanan bawah kiri, `>= 1600px` lebar, rasio ~4:3)
- **`hero-d.webp`** *(opsional)* (atau `d.jpg` / `d.webp`) — **Tile D** (pojok kanan bawah, `>= 1600px` lebar, crop potret ~2:3)

Begitu minimal `hero-a`, `hero-b`, dan `hero-c` ada di folder ini (atau didaftarkan eksplisit di `src/lib/heroMedia.ts` untuk kustom `alt`, `focal`, `srcset`), Hero otomatis berubah menjadi **Mode BENTO** saat dijalankan secara lokal ataupun setelah di-push ke Vercel. Selama belum ada, Hero tampil sebagai **Mode TYPOGRAPHIC** tanpa placeholder atau foto buram.
