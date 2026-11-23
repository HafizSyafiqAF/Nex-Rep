# NexRep — Rencana Kerja 30 Hari (v2, mobile-first)

Satu hari = satu target kecil yang selesai. Urut dari atas, jangan lompat.
Centang `[x]` kalau selesai. Kalau hari itu gagal, pindahkan ke tabel "Geser".

Legend: `[ ]` belum · `[x]` selesai · `[~]` sebagian · `[!]` blocker

**Estimasi:** 60–120 menit/hari. Buffer disebar di hari 6, 13, 20, 27 — bukan numpuk di akhir.

---

## Aturan Main

1. **Target produk = aplikasi mobile.** Web cuma alat preview cepat. Bug web-only jangan jadi prioritas.
2. **Jangan lewat 7 hari tanpa test di HP.** Minimal 15 menit, tiap akhir minggu.
3. **Modul native dikumpulkan.** Satu kali build dev client, bukan empat kali.
4. **Test ditulis sambil kerja**, bukan marathon di akhir.
5. **Motion wajib dinilai di HP.** Animasi browser ≠ animasi native.
6. **Commit tiap hari selesai.** Satu hari = minimal satu commit.
7. **Aksesibilitas bukan hari khusus.** `accessibilityLabel` + `hitSlop` masuk kriteria "selesai kalau".

---

## Papan Progres

| Hari | Target | Status |
|------|--------|--------|
| 0 | Git init + remote + commit awal | [x] |
| 1 | Smoke test Expo Go di HP | [~] |
| 2 | Setup Jest + test selectors | [ ] |
| 3 | Modul native + dev client | [ ] |
| 4 | Unit kg/lbs end-to-end | [ ] |
| 5 | Haptic toggle dihormati | [ ] |
| 6 | Buffer / polish | [ ] |
| 7 | Salin kode + share undangan | [ ] |
| 8 | Skeleton + loading state | [ ] |
| 9 | Fondasi motion | [ ] |
| 10 | Sheet & Paywall animasi | [ ] |
| 11 | Mode switch + micro-motion | [ ] |
| 12 | Grafik volume mingguan | [ ] |
| 13 | Buffer / test HP | [ ] |
| 14 | Ekspor PDF nyata | [ ] |
| 15 | EAS build preview APK | [ ] |
| 16 | Watermark + upload logo | [ ] |
| 17 | Client detail: note & program | [ ] |
| 18 | Library builder isi gerakan | [ ] |
| 19 | Dashboard pending review | [ ] |
| 20 | Buffer / test HP | [ ] |
| 21 | Repository layer | [ ] |
| 22 | Migrasi state v2 | [ ] |
| 23 | Splash & app icon | [ ] |
| 24 | Error boundary | [ ] |
| 25 | Test reducer + komponen sesi | [ ] |
| 26 | Smoke test menyeluruh web + Android | [ ] |
| 27 | Buffer | [ ] |
| 28 | README + draft schema Supabase | [ ] |
| 29 | Draft RLS + rencana auth | [ ] |
| 30 | Buffer akhir + demo prep | [ ] |

---

## Hari 0 — Git init (sebelum apa pun) ✅

Project belum jadi git repo. 30 hari kerja tanpa version control = satu salah edit bisa hilang semua.

- [x] `git init` di root `Nex-Rep`
- [x] Pastikan `app/.gitignore` mencakup `node_modules`, `.expo`, `dist`
- [x] `git add .` lalu `git commit -m "chore: initial NexRep snapshot"`
- [x] Buat repo private di GitHub, tambah remote, `git push -u origin main`
- [x] Selesai kalau: `git log` ada 1 commit, `git status` bersih

**Hasil (2026-11-23):**
- Repo lokal: `C:\Project-Pecut\Nex-Rep`, branch `main`, 56 file tracked.
- Commit: `cd3056d chore: initial NexRep snapshot`.
- Remote: `https://github.com/HafizSyafiqAF/Nex-Rep.git` (private), upstream `origin/main` terpasang.
- Verifikasi: `git status` bersih, `git log` 1 commit, `git ls-remote` cocok (`cd3056d`).
- Catatan: `app/` punya `.git` sendiri (nested repo dari `create-expo-app`) — dihapus, lalu commit ulang agar seluruh source `app/` ikut ter-versi.
- Catatan: `gh` CLI tidak tersedia; repo dibuat via GitHub REST API memakai token di Windows Credential Manager.
- Utang kecil: belum ada `.gitignore` di root (baru `app/.gitignore`) — `.env` di root belum terlindungi.

---

## Minggu 1 — Validasi di Perangkat Nyata

### Hari 1 — Smoke test Expo Go di HP
Tujuan: pastikan app benar-benar jalan di HP, bukan cuma di browser.

- [x] `cd app && npx expo start` (dijalankan `--lan`, Metro di port 8082 karena 8081 dipakai proses lama)
- [x] Scan QR pakai Expo Go (Android) — tersambung ke `192.168.110.121:8082`
- [~] Telusuri: login → home → workout → sesi → finish → profile — 2 bug ketemu, sudah diperbaiki (lihat Temuan)
- [ ] Cek spesifik: font Inter/JetBrains Mono termuat, safe area tidak ketutup notch, keyboard tidak menutup input, haptic bergetar, tab bar di posisi benar
- [x] Catat semua yang rusak di tabel **Temuan** — 3 temuan environment + 2 bug UI (keduanya sudah fix)
- [ ] Selesai kalau: alur utama jalan di HP tanpa crash, daftar bug native tercatat
- [x] Commit — `2d6efad fix: logout crash + lost touch on session finish`

**Hasil server-side (2026-11-23) — terverifikasi:**
- Metro up di `http://192.168.110.121:8082`, manifest Expo valid (`sdkVersion 58.0.0`, name `NexRep`, `debuggerHost 192.168.110.121:8082`).
- Bundle Android compile sukses: `HTTP 200`, 6.7 MB, 1442 modul, ~18s cold. Log Metro: `Android Bundled 12159ms node_modules\expo-router\entry.js`.
- `npm run typecheck` bersih (0 error).

**Hasil uji di HP (2026-11-23) — 2 bug ketemu + fix:**
- Logout crash: `Uncaught Error: null is not an object (evaluating 'account.name')` di `app/(trainee)/home.tsx:52`. Sebab: `state.account` jadi `null` satu commit sebelum `useEffect` redirect ke `/login`, tapi `Stack` masih render screen lama. Fix: guard di `_layout.tsx` (spinner kalau `!account` dan belum di `/login`) + `if (!account) return null` di home, trainee/coach profile, coach dashboard, dan optional chaining di clients/client detail.
- Finish workout error: `Cannot find single active touch` saat tap `Selesai Latihan`. Sebab: `Alert.alert` no-op di web, `window.confirm` blokir main thread di tengah touch sequence, `Modal` unmount di tengah tap, dan `setFinishOpen(false)` jalan sebelum dispatch/navigasi. Fix: `app/src/utils/dialog.tsx` (dialog in-app berbasis state + overlay, plus `afterTouch()`), `DialogHost` di root layout, semua `Alert.alert`/`window.confirm` diganti, `attemptFinish` dismiss keyboard dulu, dan `finalize()` tunda tutup Sheet + dispatch + navigasi ke `setTimeout(…, 0)`.
- Tombol `Selesai` (header) dan `Selesai Latihan` (bottom bar) panggil handler sama (`attemptFinish`) — bukan dua alur beda.
- Sisa kerja Hari 1 = cek font, safe area, keyboard, haptic, tab bar di HP.

### Hari 2 — Setup Jest + test selectors pertama
Test yang ditulis 3 minggu setelah kode = test yang mengunci bug lama. Mulai sekarang.

- [ ] Install `jest-expo`, `@testing-library/react-native`, `@types/jest`
- [ ] `jest.config.js` + script `test` di `app/package.json`
- [ ] Satu test dummy lolos
- [ ] `app/src/store/__tests__/selectors.test.ts`: test `weeklySummary` (jumlah sesi + volume)
- [ ] Test `routineQuota`: basic limit 3, pro unlimited
- [ ] Selesai kalau: `npm test` hijau, ≥ 4 test
- [ ] Commit

### Hari 3 — Kumpulkan modul native + build dev client
Sekali build, bukan empat kali.

- [ ] `npx expo install expo-clipboard expo-print expo-sharing expo-image-picker expo-splash-screen`
- [ ] Konfigurasi plugin di `app/app.json` (splash, image-picker permission)
- [ ] Build dev client: `npx expo run:android` (butuh Android Studio / HP via USB debugging)
- [ ] Verifikasi tiap modul bisa di-import tanpa crash
- [ ] Selesai kalau: app jalan di HP dari dev build, bukan Expo Go lagi
- [ ] Commit

### Hari 4 — Unit kg/lbs end-to-end
File: `app/src/utils/format.ts`, `app/app/session.tsx`, `app/app/(trainee)/home.tsx`, `app/src/store/selectors.ts`

- [ ] Helper `toDisplayWeight(kg, unit)` + `fromDisplayWeight(value, unit)` di `format.ts`
- [ ] Test unit test untuk kedua helper (bulatkan, konversi balik tidak menggeser data)
- [ ] Pakai `account.unit` di grid sesi — label kolom `KG` → `KG`/`LBS`
- [ ] Konversi saat input & render; **simpan tetap dalam kg**
- [ ] Terapkan di summary sesi, total volume home, celebration PR
- [ ] Selesai kalau: ganti unit di profil → semua angka berubah, data lama tidak rusak, test hijau
- [ ] Commit

### Hari 5 — Haptic toggle dihormati
File: `app/app/session.tsx`

- [ ] Buat helper lokal `haptic(style)` yang baca `state.account.hapticEnabled`
- [ ] Bungkus semua `Haptics.*` dengan guard
- [ ] Tambah haptic sukses saat PR baru terdeteksi
- [ ] Selesai kalau: toggle off → tidak ada getar sama sekali (uji di HP)
- [ ] Commit

### Hari 6 — Buffer / polish
- [ ] Selesaikan task yang geser dari hari 1–5
- [ ] Kalau tidak ada: audit `hitSlop` tombol ikon < 48px (reorder routine, skip rest timer)
- [ ] Cek ulang di HP 15 menit
- [ ] Commit

---

## Minggu 2 — Motion & Fitur Kecil

### Hari 7 — Salin kode + share undangan
File: `app/app/(coach)/clients.tsx`

- [ ] Tombol "Salin" di samping kode undangan (pakai `expo-clipboard`)
- [ ] Toast/Alert "Kode disalin"
- [ ] `Share.share()` untuk kirim kode via WhatsApp
- [ ] Selesai kalau: kode bisa disalin & dibagikan dari sheet
- [ ] Commit

### Hari 8 — Skeleton + loading state
File: `app/src/components/Skeleton.tsx` (baru)

- [ ] Komponen `Skeleton` (View + opacity pulse, tanpa dependency baru)
- [ ] Pakai di `app/app/index.tsx` saat `!state.hydrated` (ganti `return null`)
- [ ] Pakai di daftar klien & riwayat sesi saat hidrasi pertama
- [ ] Selesai kalau: buka app dingin → placeholder, bukan layar kosong
- [ ] Commit

### Hari 9 — Fondasi motion
File: `app/src/theme/motion.ts` (baru)

- [ ] Helper `fadeIn(duration)`, `slideUp(duration)` pakai `Animated`
- [ ] Ambil nilai dari `tokens.motion` (120/240/300)
- [ ] **Cek di HP**, bukan browser — animasi native beda
- [ ] Selesai kalau: helper bisa dipakai 1 baris di komponen mana pun, terasa halus di HP
- [ ] Commit

### Hari 10 — Sheet & Paywall animasi
File: `Sheet.tsx`, `PaywallSheet.tsx`

- [ ] Slide-up 240ms + backdrop fade saat buka
- [ ] Animasi keluar sebelum unmount
- [ ] **Cek di HP**
- [ ] Selesai kalau: buka/tutup sheet halus, tidak ada lompatan
- [ ] Commit

### Hari 11 — Mode switch + micro-motion
File: `app/app/(coach)/profile.tsx`, `session.tsx`, `Chip.tsx`

- [ ] Fade 300ms saat switch Coach ↔ Trainee
- [ ] 120ms scale/opacity saat set ditandai done
- [ ] 120ms warna saat chip aktif
- [ ] **Cek di HP**
- [ ] Selesai kalau: switch mode & interaksi terasa responsif, tidak kaku
- [ ] Commit

### Hari 12 — Grafik volume mingguan
File: `app/src/components/VolumeChart.tsx` (baru), `app/app/(trainee)/home.tsx`

- [ ] Bar chart 7 hari pakai `react-native-svg` (sudah terpasang)
- [ ] Data dari `state.sessions` per hari minggu ini
- [ ] Selesai kalau: chart tampil & angkanya cocok dengan total volume
- [ ] Commit

### Hari 13 — Buffer / test HP
- [ ] Selesaikan task geser
- [ ] Test HP 15 menit: fokus motion (hari 9–11) + chart (hari 12)
- [ ] Catat temuan
- [ ] Commit

---

## Minggu 3 — Fitur Coach & Build Release

### Hari 14 — Ekspor PDF nyata
File: `app/src/services/exportPdf.ts` (baru), `app/app/client/[id].tsx`

- [ ] HTML template laporan: nama klien, program, adherence, check-in, catatan
- [ ] `printToFileAsync` + `Sharing.shareAsync`
- [ ] Ganti redirect ke Profil dengan ekspor nyata
- [ ] Tetap di balik paywall Pro
- [ ] Selesai kalau: klik Ekspor → file PDF benar-benar terbuka di HP
- [ ] Commit

### Hari 15 — EAS build preview APK
Jangan tunggu hari 26 baru tahu build release rusak.

- [ ] `npm i -g eas-cli` + `eas login`
- [ ] `eas build:configure`
- [ ] `eas build -p android --profile preview` (APK)
- [ ] Kirim APK ke 1–2 orang, minta feedback
- [ ] Selesai kalau: APK terpasang di HP orang lain & alur utama jalan
- [ ] Commit

### Hari 16 — Watermark + upload logo
File: `app/app/(coach)/profile.tsx`, `exportPdf.ts`

- [ ] `expo-image-picker` → simpan URI logo di state (bukan boolean)
- [ ] Sisipkan logo ke header PDF
- [ ] Migrasi data lama: `logoWatermark: boolean` → `logoUri: string | null`
- [ ] Selesai kalau: logo terpilih muncul di PDF hasil ekspor
- [ ] Commit

### Hari 17 — Client detail: note & program
File: `app/app/client/[id].tsx`

- [ ] Pinned note bisa diedit & tersimpan (`UPDATE_CLIENT`)
- [ ] Assign Program menampilkan daftar gerakan template, bukan cuma nama
- [ ] Selesai kalau: edit note → keluar → masuk lagi, note tetap
- [ ] Commit

### Hari 18 — Library builder isi gerakan
File: `app/app/library/[id].tsx`

- [ ] Tambah/hapus gerakan di template (pakai `ExercisePicker`)
- [ ] Simpan jumlah gerakan & estimasi durasi
- [ ] Selesai kalau: template baru bisa dibuat lengkap dengan gerakan
- [ ] Commit

### Hari 19 — Dashboard pending review
File: `app/app/(coach)/dashboard.tsx`

- [ ] Kartu Pending bisa diklik → daftar klien menunggu review
- [ ] Tombol "Review" arahkan ke client detail bagian video
- [ ] Selesai kalau: alur dashboard → review selesai tanpa bingung
- [ ] Commit

### Hari 20 — Buffer / test HP
- [ ] Selesaikan task geser
- [ ] Test HP: alur coach lengkap (dashboard → klien → ekspor PDF → assign program)
- [ ] Catat temuan
- [ ] Commit

---

## Minggu 4 — Arsitektur & Kualitas

### Hari 21 — Repository layer
File: `app/src/services/repository.ts` (baru)

- [ ] Interface `Repo` (getState, saveState, listClients, ...)
- [ ] Implementasi `LocalRepo` (bungkus `persist.ts`)
- [ ] Ganti pemanggilan langsung di `StoreContext.tsx`
- [ ] Selesai kalau: tidak ada `AsyncStorage` dipanggil di luar `services/`
- [ ] Commit

### Hari 22 — Migrasi state v2
File: `app/src/store/persist.ts`

- [ ] Key naik ke `nexrep.state.v2`
- [ ] `migrate(old)` untuk data v1 (tambah field baru, buang field usang)
- [ ] Fallback aman kalau migrasi gagal (reset ke seed, jangan crash)
- [ ] Test migrasi: state v1 → v2 hasilnya valid
- [ ] Selesai kalau: state lama tetap kebaca setelah perubahan tipe
- [ ] Commit

### Hari 23 — Splash & app icon
File: `app/app.json`

- [ ] Plugin `expo-splash-screen` + `splash-icon.png`
- [ ] Set `backgroundColor` & ukuran splash
- [ ] Cek icon & splash di build dev
- [ ] Selesai kalau: buka app tidak ada layar putih
- [ ] Commit

### Hari 24 — Error boundary
File: `app/app/_layout.tsx`

- [ ] `ErrorBoundary` global dengan tombol "Muat ulang"
- [ ] Tangkap error render, tampilkan pesan ramah + opsi reset state
- [ ] Selesai kalau: lempar error buatan → app tidak blank putih
- [ ] Commit

### Hari 25 — Test reducer + komponen sesi
File: `app/src/store/__tests__/reducer.test.ts`, `app/src/__tests__/SessionGrid.test.tsx`

- [ ] Test `START_SESSION` / `LOG_SET` / `FINISH_SESSION`
- [ ] Test `UPDATE_ACCOUNT` (unit, haptic, myCoach) + `SET_TIER`
- [ ] Render grid sesi, isi beban & reps, tekan done
- [ ] Test anti-typo banner muncul saat > 400
- [ ] Selesai kalau: reducer & alur input set tercakup, semua test hijau
- [ ] Commit

### Hari 26 — Smoke test menyeluruh web + Android
- [ ] `npm run web`: telusuri semua layar, catat bug web-only (jangan langsung fix)
- [ ] Build dev di HP: telusuri alur trainee + coach penuh
- [ ] Cek: haptic, safe area, keyboard, rotate, background/foreground
- [ ] Selesai kalau: tidak ada layar blank / crash di kedua platform
- [ ] Commit

### Hari 27 — Buffer
- [ ] Selesaikan task geser
- [ ] Rapikan commit history kalau perlu
- [ ] Commit

---

## Minggu 5 — Dokumentasi & Persiapan Backend

### Hari 28 — README + draft schema Supabase
File: `app/README.md` (baru), `docs/schema.sql` (baru)

- [ ] README: cara run (web/Android), akun demo, struktur folder, arsitektur store
- [ ] README: jalur migrasi ke Supabase (langkah + file yang diganti)
- [ ] `docs/schema.sql`: profiles, clients, routines, sessions, set_logs, check_ins, templates
- [ ] Relasi & index dasar
- [ ] Selesai kalau: orang lain bisa run tanpa bertanya, SQL jalan di Supabase lokal tanpa error
- [ ] Commit

### Hari 29 — Draft RLS + rencana auth
File: `docs/rls.sql`, `docs/auth-plan.md`

- [ ] Policy: trainee hanya lihat datanya, coach hanya lihat kliennya
- [ ] Rencana: signup, invite code claim, session refresh
- [ ] Selesai kalau: rencana cukup detail untuk mulai implementasi
- [ ] Commit

### Hari 30 — Buffer akhir + demo prep
- [ ] Selesaikan semua sisa
- [ ] Rekam alur demo 3 menit (trainee + coach)
- [ ] Update `TODO-NexRep.md` (audit) sesuai kondisi akhir
- [ ] Selesai kalau: tidak ada `[ ]` menggantung di hari 0–29 kecuali yang sengaja ditunda
- [ ] Commit

---

## Geser / Tertunda
Tulis di sini kalau ada hari yang gagal. Jangan diam-diam hilang.

| Dari hari | Task | Alasan | Baru |
|-----------|------|--------|------|
| | | | |

---

## Temuan
Catat bug/ide yang ketemu saat kerja, jangan langsung dikerjakan.

| Tanggal | Temuan | Platform | Prioritas |
|---------|--------|----------|-----------|
| 2026-11-23 | Node.js v20.20.2 di mesin ini di bawah minimum SDK 58 (butuh >=22.13.0). Metro tetap jalan, tapi upgrade Node dianjurkan sebelum build dev client | Windows | Tinggi |
| 2026-11-23 | Port 8081 dipakai proses Expo lama (`start --web`) — Metro NexRep naik ke 8082. Matikan proses lama atau pakai `--port` eksplisit supaya QR tidak salah port | Windows | Sedang |
| 2026-11-23 | Belum ada `.gitignore` di root repo (hanya `app/.gitignore`) — `.env` root belum terlindungi | Repo | Sedang |
| 2026-11-23 | Logout crash `null is not an object (evaluating 'account.name')` — screen lama render 1 commit sebelum redirect ke `/login`. **Fixed** di `2d6efad` | Android (Expo Go) | Tinggi |
| 2026-11-23 | Finish workout gagal `Cannot find single active touch` — Alert/window.confirm + Modal unmount di tengah touch sequence. **Fixed** di `2d6efad` | Android (Expo Go) | Tinggi |

---

## Catatan Harian
Tulis urut, satu baris per task. Format: `- [ ] task`, centang saat selesai.
Kalau target harian beda dari rencana, tulis di sini — ini yang jadi acuan kerja.

### Hari 0
- [ ]

### Hari 1
- [x] Jalankan Metro (`npx expo start --lan`, port 8082)
- [x] Verifikasi manifest + bundle Android (HTTP 200, 1442 modul)
- [x] `npm run typecheck` bersih
- [~] Scan QR + telusuri alur di HP — MENUNGGU HP FISIK

### Hari 2
- [ ]

### Hari 3
- [ ]

### Hari 4
- [ ]

### Hari 5
- [ ]

### Hari 6
- [ ]

### Hari 7
- [ ]

### Hari 8
- [ ]

### Hari 9
- [ ]

### Hari 10
- [ ]

### Hari 11
- [ ]

### Hari 12
- [ ]

### Hari 13
- [ ]

### Hari 14
- [ ]

### Hari 15
- [ ]

### Hari 16
- [ ]

### Hari 17
- [ ]

### Hari 18
- [ ]

### Hari 19
- [ ]

### Hari 20
- [ ]

### Hari 21
- [ ]

### Hari 22
- [ ]

### Hari 23
- [ ]

### Hari 24
- [ ]

### Hari 25
- [ ]

### Hari 26
- [ ]

### Hari 27
- [ ]

### Hari 28
- [ ]

### Hari 29
- [ ]

### Hari 30
- [ ]

---

## Backlog (setelah 30 hari)
- [ ] Fix Sheet web: tombol perlu klik dua kali (bug web-only, bukan prioritas mobile)
- [ ] Superset / Circuit grouping
- [ ] Bodyweight & Progress Photos
- [ ] RPE/RIR calculator
- [ ] Weekly check-in form (sisi trainee)
- [ ] Supabase schema + RLS + auth nyata (eksekusi, bukan draft)
- [ ] Metabase admin analytics
- [ ] Push notifikasi (pengingat sesi, video baru)
- [ ] Release production ke Play Store / App Store
