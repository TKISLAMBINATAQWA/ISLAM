PANEL ADMIN & GALERI ONLINE — TK ISLAM BINA TAQWA

File:
- index.html, style.css, script.js: website publik
- admin.html, admin.css, admin.js: halaman admin terpisah
- supabase-config.js: konfigurasi URL dan anon/public key
- public-gallery.js: menampilkan foto online di halaman publik
- supabase-setup.sql: tabel, bucket, dan aturan keamanan
- README-ADMIN-GALERI.txt: panduan ini

PENTING: Fitur upload online belum aktif sebelum Supabase dikonfigurasi.
Jangan masukkan service_role key ke file browser. Hanya gunakan anon/public key.
Aturan SQL mengunci tambah/hapus foto ke satu UUID admin.

LANGKAH SETUP SUPABASE:
1. Buat project di https://supabase.com/ dan simpan Project URL.
2. Buka Authentication > Providers > Email. Aktifkan Email provider.
3. Matikan pendaftaran publik (disable signups) di Authentication settings.
4. Buat akun admin sekolah dari Authentication > Users (invite/add user).
5. Salin UUID user admin tersebut.
6. Buka supabase-setup.sql. Ganti setiap UUID_ADMIN_SEKOLAH dengan UUID admin tadi.
7. Jalankan seluruh SQL tersebut di SQL Editor.
8. Buka Project Settings > API. Salin Project URL dan anon/public key.
9. Isi dua nilai di supabase-config.js:
   window.SUPABASE_URL = "https://....supabase.co";
   window.SUPABASE_ANON_KEY = "eyJ...";
   Jangan pernah gunakan service_role/secret key di browser.
10. Upload seluruh isi folder website ke hosting yang mendukung file statis dan HTTPS.
11. Buka /admin.html, login dengan akun admin, lalu unggah foto.
12. Foto akan muncul otomatis di galeri halaman utama untuk semua pengunjung.

AKSES:
- Pengunjung: hanya dapat melihat foto.
- Admin dengan UUID yang diizinkan: login, upload, dan hapus foto.
- Pendaftaran akun publik harus tetap dimatikan.
- Jangan bagikan password admin.

GALERI:
- activity = Foto Kegiatan Anak
- moment = Galeri Momen Penting
- Maksimal 8 foto per proses; JPG/PNG/WEBP; 5 MB per foto.

PRIVASI ANAK:
Pastikan sekolah/orang tua memiliki persetujuan yang sesuai sebelum mempublikasikan foto anak.
Pilih foto yang pantas dan hindari menampilkan data pribadi anak (nama lengkap, alamat, nomor kontak).

KONTAK:
Ganti alamat, WhatsApp, dan email placeholder di index.html sebelum website dipublikasikan.

CATATAN:
Supabase dan hosting adalah layanan pihak ketiga. Website belum dapat menyimpan foto online
hingga project Supabase dan hosting dikonfigurasi. Supabase mungkin memiliki batas kuota/biaya
sesuai paket dan pemakaian.


KONTAK DAN MEDIA SOSIAL:
- site-config.js menyimpan alamat, nomor WhatsApp, email, Facebook, Instagram, dan YouTube.
- Ganti semua nilai contoh dengan kontak resmi sekolah.
- WhatsApp harus berupa nomor internasional tanpa +, spasi, atau tanda hubung (contoh format: 62812xxxx).
- Email akan menjadi tautan mailto.
- Tautan sosial harus URL lengkap dengan https://.
- Jika masih berisi teks ISI_, tautan akan ditandai belum diatur dan tidak akan mengarah ke akun palsu.
- Jangan lupa unggah site-config.js dan social-contact.js bersama file website lainnya.


PEMBARUAN KEBIJAKAN ORGANISASI:
Jika tabel organization_members sudah pernah dibuat, jalankan blok SQL paling akhir pada
supabase-setup.sql untuk mengizinkan admin memperbarui jabatan yang sudah ada (upsert).
