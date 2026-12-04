# Keputrian HPIM

Klik dua kali Buka Website.bat untuk membuka preview. Dashboard ada di /admin/. Login menggunakan email dan password admin yang dibuat di Supabase.

Website memakai Supabase untuk data dan foto. Project URL dan publishable key berada di config.js; jangan pernah masukkan service_role atau secret key ke frontend. Konten yang disimpan saat menggunakan localStorage sebelumnya tidak dipindahkan otomatis.

Jika login atau penyimpanan gagal, pastikan SQL di supabase.sql sudah dijalankan, akun telah dibuat, dan UUID-nya ada di admin_users. Foto beranda adalah ilustrasi sementara.
