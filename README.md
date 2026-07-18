# Shiny Salon — Website

Website salon rambut Shiny Salon: halaman publik (harga + booking) dan dashboard admin, terhubung ke database Supabase.

## Struktur file
```
shiny-salon-site/
├── index.html          # Halaman publik (harga, form booking, lokasi)
├── admin.html           # Dashboard admin (login diperlukan)
├── assets/
│   ├── css/style.css
│   └── js/
│       ├── supabase-config.js   # URL & anon key project Supabase
│       ├── public.js            # Logika halaman publik
│       └── admin.js             # Logika dashboard admin
└── README.md
```

Tidak ada proses build — murni HTML/CSS/JS, jadi bisa langsung dibuka atau di-hosting di mana saja.

## Database (Supabase)
Project **shiny-salon** sudah dibuat dan diisi dengan:
- Tabel `services` — daftar harga (sudah terisi sesuai price list kamu)
- Tabel `bookings` — booking dari pelanggan (form publik hanya bisa **insert**, tidak bisa baca punya orang lain)
- Tabel `reminders` — checklist persiapan usaha 90 hari (untuk dashboard admin)

Semua tabel sudah diaktifkan Row Level Security (RLS):
- Publik: bisa **baca** daftar harga aktif, dan **mengirim** booking.
- Admin (login): bisa baca/ubah semua booking, layanan, dan reminder.

## ⚠️ Langkah wajib sebelum dipakai: buat akun admin
Dashboard admin (`admin.html`) butuh login. Buat akun admin secara manual:
1. Buka [Supabase Dashboard](https://supabase.com/dashboard) → project **shiny-salon**
2. Masuk ke **Authentication → Users → Add user**
3. Isi email & password untuk kamu sendiri (misalnya `admin@shinysalon.com`)
4. Pakai email & password itu untuk login di `admin.html`

## Push ke GitHub
Jalankan perintah berikut di folder `shiny-salon-site`:

```bash
cd shiny-salon-site
git init
git add .
git commit -m "Initial commit: Shiny Salon website"
git branch -M main
git remote add origin https://github.com/USERNAME/shiny-salon-website.git
git push -u origin main
```

Ganti `USERNAME` dan nama repo sesuai punyamu. Kalau repo di GitHub belum ada, buat dulu repo kosong baru (tanpa README) di github.com sebelum menjalankan `git push`.

## Deploy (opsional, gratis)
Setelah ada di GitHub, kamu bisa hosting gratis lewat salah satu ini:
- **GitHub Pages**: Repo → Settings → Pages → pilih branch `main` → Save. Website akan online di `https://USERNAME.github.io/shiny-salon-website/`
- **Netlify** atau **Vercel**: hubungkan akun ke repo GitHub, deploy otomatis setiap kali kamu push perubahan.

## Catatan keamanan
- Kunci `anon key` di `supabase-config.js` **aman untuk ditampilkan di publik** — akses data tetap dibatasi oleh Row Level Security yang sudah diatur di database, bukan oleh kerahasiaan kunci ini.
- Jangan pernah menaruh **service_role key** di file yang di-push ke GitHub — itu kunci rahasia yang bisa membaca/mengubah semua data tanpa batasan.

## Mengubah harga layanan
Untuk sekarang, ubah langsung lewat **Supabase Dashboard → Table Editor → services**. Bisa juga dari dashboard admin nanti kalau ingin ditambah fitur edit harga langsung dari web (bisa diminta dikembangkan lebih lanjut).
