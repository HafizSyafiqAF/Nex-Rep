# NexRep — Rencana Autentikasi, Klaim Undangan, & Sesi (Supabase)

Dokumen ini menjadi panduan implementasi saat NexRep beralih dari mode offline demo (`LocalRepo`) ke backend **Supabase Auth + PostgreSQL + Storage**.

---

## 1. Alur Signup & Login

### Metode Auth
- **MVP:** Email + Password (`supabase.auth.signUp` dan `supabase.auth.signInWithPassword`).
- **Pengembangan berikutnya:** Sign in with Apple (wajib di App Store jika nanti menambah Google OAuth).

### Pembuatan Profil Otomatis (Database Trigger)
Gunakan trigger `AFTER INSERT ON auth.users` (`handle_new_user`) di Supabase agar setiap akun baru langsung memiliki baris di `public.profiles`:
1. Ambil `name` & `username` dari `raw_user_meta_data` (fallback dari prefix email + suffix acak agar unik).
2. Set default aman: `role = 'trainee'`, `tier = 'basic'`, `unit = 'kg'`, `haptic_enabled = true`, `client_quota = 3`.
3. Jangan pernah menerima `role = 'coach'` atau `tier = 'pro'` mentah dari body client saat signup tanpa verifikasi; pendaftaran coach baru bisa masuk antrean verifikasi atau diubah oleh Super Admin (PRD §2C).

### Generate `coach_code`
Saat Super Admin mengubah `profiles.role` menjadi `'coach'`, generate `coach_code` unik 8 karakter format `PREFIX-XXXX` (mis. `REZA-9F2K`) jika masih `NULL`.

---

## 2. Alur Klaim Kode Undangan (`claim_invite_code`)

Menggantikan `linkCoach()` lokal di `app/app/(trainee)/profile.tsx`:

1. Trainee membuka sheet **Hubungkan Coach** dan memasukkan kode (mis. `REZA-9F2K`).
2. App memanggil RPC server:
   ```ts
   const { data, error } = await supabase.rpc('claim_invite_code', { p_code: code });
   ```
3. Di PostgreSQL (`docs/rls.sql`), fungsi `SECURITY DEFINER` memvalidasi:
   - User sedang login (`auth.uid() IS NOT NULL`).
   - Kode cocok dengan `profiles.coach_code` milik akun dengan `role = 'coach'`.
   - Trainee tidak menautkan dirinya sendiri (`CANNOT_LINK_SELF`).
   - Jika coach masih `tier = 'basic'`, jumlah klien aktif `< client_quota` (3); jika penuh -> tolak dengan `COACH_QUOTA_REACHED` (tampilkan pesan agar coach upgrade ke Pro).
4. Jika lolos, server melakukan `INSERT ... ON CONFLICT (coach_id, trainee_id) DO UPDATE` ke tabel `clients`.
5. Saat Coach membuka tab **Clients**, trainee tersebut otomatis langsung muncul secara real-time.

### Putuskan Koneksi (`Unlink`)
- Trainee menghapus barisnya di `clients` (`delete().eq('trainee_id', user.id)`) — diizinkan oleh policy `clients_delete_coach_or_self_unlink`.
- Riwayat latihan (`sessions`, `set_logs`) dan `routines` tetap milik trainee, tidak ikut terhapus.

---

## 3. Session Refresh & Offline-First Strategy

### Persistensi Token Sesi
- Konfigurasi Supabase client memakai **Expo SecureStore** (dengan chunking jika token > 2 KB, atau `AsyncStorage` untuk dev Expo Go):
  - `persistSession: true`
  - `autoRefreshToken: true`
  - `detectSessionInUrl: false` (khusus React Native).
- Dengarkan `AppState` (`active` -> `supabase.auth.startAutoRefresh()`, `background` -> `stopAutoRefresh()`) agar refresh token tidak gagal saat app lama di background di iOS.

### Sinkronisasi Offline-First
1. **Saat membuka app:** `StoreProvider` tetap meload snapshot lokal (`LocalRepo`) lebih dulu agar UI tampil instan tanpa layar kosong (menggunakan `SkeletonScreen` hanya jika cache kosong).
2. **Saat online & sesi valid:** `SupabaseRepo` menarik data terbaru (`profiles`, `routines`, `sessions`, `clients`, `templates`), menggabungkannya, lalu memperbarui cache lokal (`nexrep.state.v2`).
3. **Saat mencatat latihan di gym (sinyal lemah):**
   - Semua input set selama sesi aktif ditulis ke state lokal + `LocalRepo` (nol latensi).
   - Saat menekan **Selesai Latihan**, sesi disimpan lokal dulu dan dimasukkan ke antrean sync (`pending_sync`). Begitu jaringan tersedia, `SupabaseRepo` mengirim `sessions` + `set_logs` (idempotent berdasarkan `session.id` UUID).
4. **Saat token kedaluwarsa (`SIGNED_OUT` / refresh gagal):**
   - Simpan data lokal yang belum ter-sync, arahkan ke `/login`, dan jangan hapus `sessions` lokal sampai user secara eksplisit logout dengan sync selesai.

---

## 4. Super Admin & Manual Tier Override (PRD §2C)

- Dilakukan langsung via **Supabase Studio** (menggunakan `service_role`, melewati trigger `guard_profile_privileged_fields`):
  - **Override Tier:** update `profiles.tier = 'pro'` dan `profiles.tier_expires_at = now() + interval '30 days'`.
  - **Koreksi Role:** update `profiles.role = 'coach'` dan isi `coach_code`.
- **Kedaluwarsa otomatis:** buat scheduled job (`pg_cron`) harian yang menurunkan `tier = 'basic'` jika `tier = 'pro' AND tier_expires_at < now()`.
- **Analytics:** hubungkan **Metabase** ke read-replica / role read-only PostgreSQL (fokus metrik kepatuhan, sesi, dan retensi — tanpa pelacakan finansial coach-klien sesuai PRD §3.3).

---

## 5. Keamanan & Storage Buckets

| Bucket | Akses | Policy |
|---|---|---|
| `coach-logos` | Public read / Auth write | Coach hanya boleh upload/hapus di path `${auth.uid()}/*` dan `tier = 'pro'`. Maks 2 MB, MIME `image/png`, `image/jpeg`, `image/webp`. |
| `form-check-videos` | Private (Signed URL) | Trainee upload di `${auth.uid()}/*`; Coach hanya boleh membuat signed URL untuk trainee yang lulus `is_coach_of(trainee_id)`. |

**Aturan keras:**
- Hanya `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_ANON_KEY` yang boleh berada di client app.
- Semua kuota penting (3 routine Basic, 3 klien Basic) divalidasi di **RLS / RPC PostgreSQL**, bukan hanya di UI React Native.
