# BagiRasa - Platform Donasi Makanan

Platform digital yang menghubungkan donatur makanan dengan penerima yang membutuhkan, dilengkapi dengan sistem verifikasi terukur dan real-time tracking.

## 🌟 Fitur Utama

### Untuk Donatur
- **Form Donasi Lengkap**: Input detail makanan, foto, tanggal kedaluwarsa, lokasi pickup
- **Riwayat Donasi**: Kelola semua donasi dengan filter status
- **Lacak Real-time**: Monitor perjalanan donasi dari pickup hingga penerima
- **Umpan Balik**: Berikan feedback dan rating untuk setiap donasi

### Untuk Penerima
- **Donasi Tersedia**: Browse donasi berdasarkan lokasi dengan filtering
- **Permohonan Donasi**: Ajukan permohonan dengan alasan dan informasi detail
- **Konfirmasi Penerimaan**: Foto dan review setelah menerima donasi
- **Riwayat Donasi**: Kelola semua permohonan dan donasi yang diterima

### Untuk Admin
- **Verifikasi Donasi**: Review jenis makanan, kedaluwarsa, foto, dan jumlah
- **Manajemen Pengguna**: Kelola donatur, penerima, dan driver
- **Distribusi**: Tetapkan driver dan jadwalkan pengiriman
- **Monitoring Real-time**: Lacak status donasi (tersedia → dikirim → diterima)
- **Laporan & Statistik**: Dashboard komprehensif dengan charts dan insights

### Sistem Notifikasi
- Notifikasi real-time untuk status donasi
- Badge untuk unread notifications
- History notifikasi yang dapat diakses

## 🎨 Design System

### Color Palette
- **Primary**: #10b981 (Green - Social Impact)
- **Secondary**: #f0fdf4 (Light Green)
- **Accent**: #dcfce7 (Accent Green)
- **Neutral**: Gray shades untuk typography dan borders
- **Destructive**: #ef4444 (Red)

### Typography
- **Font**: Inter untuk body, Source Serif 4 untuk display
- **Responsive**: Mobile-first approach

## 📋 Struktur Routing

\`\`\`
/                           # Landing Page
/login                      # Login
/register                   # Register
/forgot-password            # Password Reset
/profile                    # User Profile

/donor/dashboard            # Donor Dashboard
/donor/donasi-baru          # Create Donation
/donor/riwayat              # Donation History
/donor/lacakan/[id]         # Track Donation
/donor/feedback/[id]        # Give Feedback
/donor/edit/[id]            # Edit Donation

/recipient/dashboard        # Recipient Dashboard
/recipient/donasi-tersedia  # Available Donations
/recipient/donasi/[id]      # Donation Detail & Request
/recipient/permohonan       # My Requests
/recipient/permohonan/[id]  # Request Detail
/recipient/konfirmasi/[id]  # Confirm Delivery

/admin/dashboard            # Admin Dashboard
/admin/verifikasi           # Verify Donations
/admin/pengguna             # User Management
/admin/distribusi           # Distribution Management
/admin/laporan              # Reports & Analytics
\`\`\`

## 🚀 Teknologi

- **Framework**: Next.js 16 dengan App Router
- **Styling**: Tailwind CSS v4
- **Components**: shadcn/ui
- **Charts**: Recharts
- **Icons**: Lucide React

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Touch-friendly interface
- Optimized for all screen sizes

## ✨ Highlights

1. **Sistem Verifikasi Transparan**: Admin memverifikasi setiap donasi sebelum distribusi
2. **Real-time Tracking**: Lacak perjalanan donasi secara langsung
3. **Social Impact**: Dashboard admin menampilkan statistik dampak sosial
4. **Notification System**: Notifikasi real-time untuk semua aktivitas penting
5. **Multi-role Support**: UI disesuaikan untuk setiap peran pengguna
6. **Responsive**: Bekerja sempurna di desktop, tablet, dan mobile

## 🎯 Misi

Mengurangi food waste sambil meningkatkan food security dengan menghubungkan surplus makanan dengan mereka yang membutuhkan melalui platform digital yang transparan dan efisien.

## 📝 Catatan Implementasi

- Semua fitur authentication masih menggunakan mock data
- Real-time tracking menggunakan static timeline
- Notifications adalah demo statis
- Untuk production, perlu integrate dengan backend API
- Siap untuk di-deploy ke Vercel
