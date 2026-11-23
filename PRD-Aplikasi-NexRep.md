# Product Requirements Document (PRD)
**Product Name:** NexRep
**Platform:** Mobile App (iOS & Android - Flutter / React Native)
**Backend:** Supabase (PostgreSQL, Auth, Storage) + Metabase (Admin Analytics)
**Version:** 2.0 (Final Architecture)

## 1. Executive Summary
NexRep adalah aplikasi pelacak kebugaran (fitness tracker) berkonsep B2B2C yang menjembatani Trainee (pengguna gym) dan Coach (pelatih). Fokus utama NexRep adalah entri data latihan yang akurat, pelacakan progres otomatis, dan manajemen klien profesional bagi pelatih, tanpa memproses transaksi finansial antara pelatih dan klien.

## 2. User Roles & Monetization (Freemium)
### A. Trainee (User)
*   **Basic (Free):** Maksimal membuat/menyimpan 3 Smart Routines. Akses penuh ke pencatatan latihan dan database gerakan.
*   **Pro Lifter (Paid):** Unlimited Smart Routines, Bodyweight & Progress Photo Tracker, Smart Rest Timer per gerakan, kalkulator RPE/RIR.

### B. Coach (Pelatih)
*   **Basic (Free):** Maksimal menangani 3 Klien Aktif.
*   **Pro Coach (Paid):** Unlimited Klien, fitur Video Form Check, kustomisasi branding (Logo/Watermark) untuk ekspor laporan PDF klien.

### C. Super Admin
*   Kendali penuh melalui Supabase Studio / Metabase.
*   **Manual Tier Override:** Kemampuan mengubah `tier` (Basic/Pro) secara manual beserta masa kedaluwarsanya.
*   **Role Management:** Mengubah `role` akun (misal: meralat pendaftaran User menjadi Coach).

## 3. Core Features & App Logic
### 3.1. Smart Routine Sync & Tracking
*   **Active Session:** Pengguna dapat menambah, menghapus, atau mengganti gerakan di tengah sesi berjalan.
*   **Smart Sync Logic:** Saat sesi selesai ("Finish Workout"), sistem akan mengecek:
    *   Jika TIDAK ADA perubahan gerakan: Sesi langsung disimpan ke *history*.
    *   Jika ADA perubahan gerakan: Muncul pop-up *"Update Routine? Anda melakukan perubahan pada sesi ini. Ingin menyimpan perubahan ini ke Routine asli Anda?"* (Opsi: Yes / No, just for today).
*   **Set Types:** Dukungan label set spesifik: Warm-up (W), Working (1,2,3), Drop Set (D), Failure (F).
*   **Auto PR Detection:** Deteksi rekor beban/repetisi baru dengan selebrasi visual.

### 3.2. Role-Based App Navigation
Navigasi aplikasi berubah 100% bergantung pada `role` akun saat login.
*   **Trainee Navigation:** Home (History/Stats) | Workout (Start Session) | Routines (Template) | Profile.
*   **Coach Navigation:** Dashboard (Metrics) | Clients (Client List) | Library (Master Templates) | Profile.

### 3.3. Coach Dashboard (No Financial Tracking)
Berfokus murni pada kepatuhan latihan klien (Adherence) dan intervensi pelatih.
*   **Metrics Row:** Menampilkan 3 kartu utama:
    1. Active Clients (Batas kuota vs Klien Aktif)
    2. Pending Reviews (Notifikasi video evaluasi)
    3. Missed Workouts (Klien yang bolos minggu ini)

### 3.4. Switch Mode (Khusus Coach)
Karena Coach juga berolahraga, terdapat tombol "Switch to Trainee Mode" di halaman profil Coach. Ini merubah UI Coach menjadi UI Trainee agar mereka bisa mencatat latihannya sendiri tanpa perlu akun ganda.

## 4. Profile Screen Structure
*   **Trainee Profile:** Foto, Username/ID unik, Badge Tier (Basic/Pro), Statistik Cepat (Total Volume/Sesi), Biometrik (Berat, Tinggi, Unit kg/lbs), Status Coach (My Coach Link/Unlink), dan Manajemen Langganan Pro.
*   **Coach Profile:** Identitas Profesional (Gelar/Sertifikasi), Bio & Spesialisasi, Coach Invite Code (untuk ditautkan oleh klien), Upload Logo Branding (Khusus Pro), Kuota Klien, dan tombol "Switch to Trainee Mode".

## 5. Release Strategy
*   **Phase 1 (MVP v1.0):** Offline-first tracking, Smart Routine Sync, Set Types, Auto PR, Coach Client Management (Adherence Dashboard), dan Role-Based Nav.
*   **Phase 2 (Update v1.1):** Superset/Circuit Grouping, Bodyweight & Progress Photos, RPE, dan Weekly Check-in Form.