# NexRep — Development TODO

Stack: React Native + Expo (SDK 58) · TypeScript · Expo Router · Local-first mock data (service layer siap ditukar ke Supabase)

Legend: `[ ]` todo · `[x]` done · `[~]` sebagian / masih mock

Status terakhir diaudit: 23 Nov 2026 (`tsc --noEmit` lolos, tanpa error)

---

## Phase 0 — Foundation
- [x] Scaffold Expo + TypeScript + Expo Router project
- [x] Install deps: expo-router, AsyncStorage, Inter & JetBrains Mono fonts, vector icons
- [x] `src/theme/tokens.ts` — colors, typography, spacing, radius, motion dari Design System
- [x] Root layout: font loading, splash, StatusBar ultra-dark, SafeArea
- [x] Base components: `Screen`, `Card`, `Button`, `Chip`, `Input`, `Sheet`, `EmptyState`, `Primitives`
- [x] Domain types (`User`, `Routine`, `Session`, `SetLog`, `Exercise`, `Client`, `CheckIn`)
- [ ] `expo-splash-screen` plugin di `app.json` — aset `splash-icon.png` sudah ada tapi belum dikonfigurasi

## Phase 1 — Data Layer (Local-First)
- [x] Persistence adapter (AsyncStorage) + versioned store (`nexrep.state.v1`)
- [x] App store (Context + reducer): auth, role, tier, switch-mode, routines, sessions, clients
- [x] Seed data: exercise library, 2 routines, riwayat sesi, 5 klien coach
- [x] Derived selectors: weekly volume, session count, PR detection, adherence, quota
- [ ] Migration guard: versi key naik (`v2`) belum ada handler migrate state lama
- [ ] Service layer abstraction (repository interface) sebelum tukar ke Supabase

## Phase 2 — Auth & Role Routing
- [x] Splash / entry redirect berdasarkan sesi
- [x] Login screen (email + password demo, pilih akun Trainee / Coach)
- [x] Role-based root routing: `(trainee)` vs `(coach)`
- [x] Switch to Trainee Mode (coach) + kembali ke Coach Mode
- [x] Trainee bottom nav (Volt accent) — Home | Workout | Routines | Profile
- [x] Coach bottom nav (Blue accent) — Dashboard | Clients | Library | Profile
- [ ] Auth nyata (Supabase Auth) + session refresh — sekarang `login(role)` mock

## Phase 3 — Trainee Core (MVP)
- [x] Home: ringkasan mingguan (sesi, volume, PR), kartu routine hari ini, riwayat sesi
- [x] Routines list + kuota Basic `x/3` + sticky premium hook
- [x] Smart Routine Creator: judul, tambah/hapus gerakan, reorder, set target
- [x] Exercise picker (search + filter otot)
- [x] Active Session: sticky header (nama, timer sesi, rest timer, Selesai)
- [x] 4-column grid SET | KG | REPS | DONE + set types W/1-3/D/F
- [x] Rest timer otomatis per gerakan + skip
- [x] Anti-typo guard `> 400 kg` (border + banner + quick fix)
- [x] Auto PR detection + celebration overlay
- [x] Tambah/hapus/ganti gerakan di tengah sesi
- [x] Finish Workout: Smart Routine Sync modal (Save to Routine / Just Today)
- [x] Session summary + simpan ke history
- [ ] Grafik volume mingguan (chart per hari/gerakan) — sekarang cuma progress bar target

## Phase 4 — Trainee Profile
- [x] Profil: avatar, @username, ID, badge tier
- [x] Statistik cepat (total volume, total sesi)
- [x] Biometrik: berat, tinggi, unit kg/lbs
- [x] My Coach: link via invite code / unlink
- [x] Manajemen langganan Pro (mock upgrade sheet)
- [ ] Unit kg/lbs belum benar-benar dipakai di tampilan — `kgToLbs()` ada di `format.ts` tapi tidak dipanggil; sesi & volume selalu "kg"
- [ ] Haptic toggle di profil belum dibaca `session.tsx` — haptic tetap jalan walau dimatikan

## Phase 5 — Coach Core
- [x] Dashboard: 3 metric cards (Active, Pending, Missed) + daftar klien + status dot 3-state
- [x] Clients: list, search, filter status, FAB invite
- [~] Invite client sheet (kode undangan) — **aksi "salin kode" belum ada** (belum pakai Clipboard)
- [~] Client Detail: header status, pinned note, weekly check-in, adherence — **Ekspor PDF masih mock** (redirect ke Profil)
- [x] Video Form Check (Pro) + Assign Program Baru
- [x] Library: master template list + kuota, program builder sederhana

## Phase 6 — Coach Profile & Premium
- [x] Profil coach: gelar, bio, spesialisasi, invite code
- [~] Upload logo watermark — **mock** (`logoWatermark` boolean, tidak ada image picker / file nyata)
- [x] Kuota klien + upsell Pro Coach
- [ ] Switch to Trainee Mode transition 300ms fade — belum ada animasi

## Phase 7 — Polish & QA
- [ ] Motion: state-change 120ms, surface-enter 240ms, mode-switch 300ms — `motion` token ada, **nol pemakaian `Animated`/`LayoutAnimation` di seluruh app**
- [~] Haptic feedback (expo-haptics) — dipakai di `session.tsx`, tapi belum menghormati `hapticEnabled`
- [~] Tap target ≥ 48px — perlu audit `hitSlop` di tombol ikon kecil (reorder, skip)
- [x] Empty states
- [~] Tabular-nums — `AppText` sudah auto `tabular-nums` untuk varian mono + prop `tabular`; perlu audit angka non-mono (mis. `Metric`)
- [ ] Loading skeleton (belum ada `Skeleton` component; hanya `ActivityIndicator` di Button)
- [ ] Error boundary global (root layout hanya menangani font error)
- [x] Typecheck (`tsc --noEmit`) lolos
- [ ] Smoke test manual di Expo web + Android belum dicatat
- [ ] README: cara run, akun demo, arsitektur & jalur migrasi Supabase — **file belum ada**

## Bug Terbuka
- [ ] `Sheet` (Modal) di web: tombol "Hubungkan" perlu klik dua kali — fokus tidak masuk ke sheet saat pertama dibuka. Kandidat fix: `focusable`/autofocus pada konten sheet atau ganti `Modal` dengan overlay `View` di web.

## Phase 8 — Backlog (v1.1)
- [ ] Superset / Circuit grouping
- [ ] Bodyweight & Progress Photos
- [ ] RPE/RIR calculator
- [ ] Weekly check-in form (sisi trainee)
- [ ] Supabase schema + RLS + auth nyata
- [ ] Metabase admin analytics
- [ ] Notifikasi pengingat sesi / review video (push)
- [ ] Unit test + integration test (jest / testing-library) — belum ada test sama sekali
