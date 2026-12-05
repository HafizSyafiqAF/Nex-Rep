# NexRep Mobile App

NexRep adalah aplikasi fitness tracker & manajemen klien coach berkonsep **B2B2C**, dibangun dengan **Expo (React Native + Expo Router)**, **Ultra-Dark Mode**, dan arsitektur **offline-first** yang siap dimigrasi ke **Supabase**.

---

## 1. Cara Menjalankan

### Prasyarat
- Node.js LTS (`>= 22.13.0` direkomendasikan untuk Expo SDK 58; berjalan juga di Node 20.20+).
- **Expo Go** di iPhone / Android untuk pengujian perangkat nyata.

### Instalasi & Menjalankan
```bash
cd app
npm install
```

| Kebutuhan | Perintah | Catatan |
|---|---|---|
| Preview di HP (lintas jaringan / anti firewall) | `npx expo start --tunnel --port 8082` | Paling stabil di Windows + iPhone |
| Preview di HP (jaringan lokal / LAN) | `npx expo start --lan --port 8082` | Pastikan profil jaringan `Private` |
| Preview Web cepat | `npm run web` | Alat bantu cepat; target utama mobile |
| Cek tipe TypeScript | `npm run typecheck` | Harus 0 error sebelum commit |
| Jalankan unit & component test | `npm test` | Jest + `jest-expo` + RNTL |

---

## 2. Akun Demo

Aplikasi saat ini berjalan offline menggunakan seed lokal (`src/store/seedAccounts.ts` & `src/data/seed.ts`):

| Peran | Nama | Email | Tier Awal | Kode Coach |
|---|---|---|---|---|
| **Trainee** | Aditya Wijaya (`@adityalifts`) | `trainee@nexrep.app` | Basic (limit 3 routine) | Terhubung ke `REZA-9F2K` |
| **Coach** | Reza Fadillah (`@coachreza`) | `coach@nexrep.app` | Basic (limit 3 klien) | `REZA-9F2K` |

> Coach dapat berpindah ke UI Trainee lewat **Profile -> Switch to Trainee Mode** tanpa logout.

---

## 3. Struktur Folder

```text
app/
├── app/                     # File-based routing (Expo Router)
│   ├── _layout.tsx          # Root layout: Fonts, SplashScreen, ErrorBoundary, StoreProvider
│   ├── index.tsx            # Entry redirect sesuai role & status hidrasi (SkeletonScreen)
│   ├── login.tsx            # Pilihan masuk akun demo Trainee / Coach
│   ├── session.tsx          # Layar eksekusi latihan (grid set, rest timer, anti-typo, PR)
│   ├── (trainee)/           # Tab Trainee: home, workout, routines, profile
│   ├── (coach)/             # Tab Coach: dashboard, clients, library, profile
│   ├── routine/[id].tsx     # Builder & detail Smart Routine
│   ├── client/[id].tsx      # Detail klien: pinned note, check-in, video review, PDF, assign
│   └── library/[id].tsx     # Builder & detail Program Template Coach
├── src/
│   ├── components/          # Komponen UI sesuai DesignSystem-NexRep.md
│   ├── data/seed.ts         # Database gerakan, klien demo, dan template demo
│   ├── services/            # Layer I/O (AsyncStorage & PDF) — isolasi luar store
│   │   ├── repository.ts    # Interface `Repo` + `LocalRepo` (satu-satunya pemanggil AsyncStorage)
│   │   └── exportPdf.ts     # Generator HTML laporan klien + `expo-print` & `expo-sharing`
│   ├── store/               # State management
│   │   ├── StoreContext.tsx # Context provider, hydration, auto-persist lewat `Repo`
│   │   ├── reducer.ts       # Pure reducer seluruh aksi app
│   │   ├── selectors.ts     # Pure selectors (weeklySummary, dailyWeeklyVolume, quota, PR)
│   │   ├── persist.ts       # Migrasi skema state (`nexrep.state.v1` -> `nexrep.state.v2`)
│   │   └── seedAccounts.ts  # Akun & riwayat sesi demo
│   ├── theme/               # `tokens.ts` (warna, font, spacing, motion) & `motion.ts`
│   ├── types.ts             # Definisi tipe domain utama
│   └── utils/               # `format.ts` (kg/lbs, durasi), `haptics.ts`, `dialog.tsx`, `activity.ts`
├── app.json                 # Konfigurasi Expo, plugin splash & image-picker
└── jest.config.js           # Konfigurasi Jest (`jest-expo`)
```

---

## 4. Arsitektur Store & Persistensi

1. **Single Store (`StoreContext.tsx` + `reducer.ts`)**: Semua mutasi state berjalan lewat pure `reducer(state, action)`.
2. **Storage Terisolasi (`src/services/repository.ts`)**: `AsyncStorage` tidak pernah dipanggil di komponen atau `store/`. Seluruh baca/tulis melewati interface `Repo` (implementasi lokal: `LocalRepo`).
3. **Skema & Migrasi (`src/store/persist.ts`)**: State disimpan di key `nexrep.state.v2`. Saat pertama kali buka dari data lama (`nexrep.state.v1`), `LocalRepo.getState()` otomatis memigrasi ke v2 (`logoWatermark -> logoUri`, sanitasi template/array) dan jatuh aman ke seed bila JSON rusak.
4. **Satuan Beban (`kg` sebagai sumber kebenaran)**: Semua angka beban & volume selalu disimpan dalam **kg** di state dan storage; konversi ke **lbs** hanya dilakukan di layer tampilan/input (`toDisplayWeight` / `fromDisplayWeight`).

---

## 5. Jalur Migrasi ke Supabase

Draft SQL dan rencana autentikasi sudah tersedia di root repo (`../docs/`):
- `../docs/schema.sql` — DDL 7 tabel inti (`profiles`, `clients`, `routines`, `sessions`, `set_logs`, `check_ins`, `templates`) + index.
- `../docs/rls.sql` — Row Level Security policies + proteksi role/tier + RPC `claim_invite_code`.
- `../docs/auth-plan.md` — Alur signup, klaim kode undangan, refresh sesi, dan sync offline-first.

### Langkah migrasi & file yang ditambah/diganti
1. **Pasang SDK:** `npx expo install @supabase/supabase-js expo-secure-store react-native-url-polyfill`.
2. **Tambah client (`app/src/services/supabaseClient.ts`):** Inisialisasi `createClient(EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY)` dengan `SecureStore` / `AsyncStorage` adapter. Jangan pernah memasukkan `service_role` key ke repo atau bundle mobile.
3. **Terapkan SQL ke Supabase:** Jalankan `docs/schema.sql` lalu `docs/rls.sql` via Supabase SQL Editor atau `supabase db push`.
4. **Buat implementasi `Repo` baru (`app/src/services/supabaseRepo.ts`):** Implementasikan interface `Repo` yang sama (baca/tulis tabel Supabase dengan fallback cache lokal di `LocalRepo` saat offline).
5. **Ganti injeksi di `app/app/_layout.tsx` & `app/src/store/StoreContext.tsx`:**
   - Oper `repo={supabaseRepo}` ke `<StoreProvider>`.
   - Ganti `login(role)` demo dengan `supabase.auth.signInWithPassword` / `signUp` + listener `onAuthStateChange`.
6. **Ganti aksi demo menjadi panggilan RPC / Storage:**
   - `app/app/(trainee)/profile.tsx` (`linkCoach`): panggil RPC `claim_invite_code(code)` alih-alih mengubah `account.myCoach` lokal.
   - `app/app/(coach)/profile.tsx` (`pickLogo`): unggah file ke Supabase Storage bucket `coach-logos` dan simpan public/signed URL di `profiles.logo_url`.
   - `app/app/client/[id].tsx` (`markVideoReviewed`): update `check_ins.pending_review = false` dan `coach_feedback`.
