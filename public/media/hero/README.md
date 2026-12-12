# Folder Foto Hero (`public/media/hero/`)

Letakkan foto asli sekolah (bebas monitor CRT, bukan screenshot video lama, tanpa logo sekolah menempel) di folder ini, lalu daftarkan pada `src/lib/heroMedia.ts`:

- `hero-a.webp` (Tile A — foto utama kiri, `>= 2400px` lebar, rasio ~4:3)
- `hero-b.webp` (Tile B — kanan atas, `>= 1600px` lebar, rasio lanskap ~5:3)
- `hero-c.webp` (Tile C — kanan bawah kiri, `>= 1600px` lebar, rasio ~4:3 / kotak)
- `hero-d.webp` *(opsional)* (Tile D — pojok kanan bawah, `>= 1600px` lebar, crop potret ~2:3)

Selama `tiles.a`, `tiles.b`, atau `tiles.c` belum diisi lengkap, halaman utama otomatis menampilkan **Mode TYPOGRAPHIC** tanpa placeholder atau foto pudar.
