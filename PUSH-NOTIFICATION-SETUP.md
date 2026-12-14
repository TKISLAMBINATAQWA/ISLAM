# Mengaktifkan Push Notification — TK Islam Bina Taqwa

Fitur lonceng/pusat pengumuman tetap berjalan seperti biasa. Langkah berikut mengaktifkan notifikasi sistem HP (termasuk saat website tidak dibuka).

## 1. Jalankan SQL
Buka Supabase Dashboard → SQL Editor. Jalankan seluruh isi file `supabase-announcements.sql` yang sudah memuat tabel pengumuman, `school_push_subscriptions`, dan fungsi pendaftaran subscription. Jika SQL pernah dijalankan sebelumnya, jalankan kembali file versi terbaru ini agar validasi endpoint push yang lebih ketat ikut diterapkan.

## 2. Buat pasangan VAPID
Di komputer yang memiliki Node.js, jalankan:

```bash
npx web-push generate-vapid-keys
```

Simpan kedua nilai dengan aman. **Public key** boleh ada di website; **private key jangan pernah dimasukkan ke GitHub atau file frontend.**

## 3. Isi public key di website
Public VAPID key sudah diisi pada `push-config.js`. Jika membuat pasangan VAPID baru, ganti nilai `TK_PUSH_VAPID_PUBLIC_KEY` di file tersebut dengan Public Key baru. Pastikan nilainya sama dengan `VAPID_PUBLIC_KEY` di Supabase Secrets.

## 4. Pasang secret dan deploy Edge Function
Pasang Supabase CLI, lalu jalankan dari folder proyek lokal yang sudah terhubung ke project Supabase:

```bash
supabase login
supabase link --project-ref qilnbtthnwruojbysttf
supabase secrets set VAPID_PUBLIC_KEY="PUBLIC_KEY" VAPID_PRIVATE_KEY="PRIVATE_KEY" VAPID_SUBJECT="mailto:paudislambinataqwa@gmail.com"
supabase functions deploy send-announcement --project-ref qilnbtthnwruojbysttf
```

Ganti `PUBLIC_KEY` dan `PRIVATE_KEY` dengan nilai hasil generator. Supabase menyediakan `SUPABASE_URL`, `SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` untuk Edge Functions pada project.

## 5. Aktifkan di setiap HP
Pengunjung membuka website melalui HTTPS, membuka lonceng Pengumuman, lalu menekan **Aktifkan Notifikasi** dan memilih Izinkan. Pada iPhone/iPad, tambahkan website ke Layar Utama terlebih dahulu; Web Push tersedia untuk web app yang dipasang pada iOS/iPadOS 16.4 atau lebih baru. Android Chrome dapat meminta izin dari website dan pemasangan PWA disarankan.

## Perilaku dan batasan
- Notifikasi memakai suara dan getaran standar yang ditentukan sistem operasi/browser. Website tidak dapat memaksa suara jika HP senyap, DND aktif, atau notifikasi diblokir.
- Notifikasi sistem menggunakan tag tetap sehingga pemberitahuan sekolah terbaru menggantikan pemberitahuan sebelumnya, bukan menumpuk tanpa batas.
- Satu perangkat/browser menyimpan satu subscription; jika pengunjung mengganti HP atau browser, ia perlu mengaktifkannya lagi.
- Browser/OS dapat menunda push berdasarkan pengaturan baterai, jaringan, dan izin.
- Jangan pernah membagikan VAPID private key atau Supabase service-role key.
