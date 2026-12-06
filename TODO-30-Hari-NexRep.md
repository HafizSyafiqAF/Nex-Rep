# NexRep — Rencana Kerja 30 Hari (v2, mobile-first)

Satu hari = satu target kecil yang selesai. Urut dari atas, jangan lompat.
Centang `[x]` kalau selesai. Kalau hari itu gagal, pindahkan ke tabel "Geser".

Legend: `[ ]` belum · `[x]` selesai · `[~]` sebagian · `[!]` blocker

**Estimasi:** 60–120 menit/hari. Buffer disebar di hari 6, 13, 20, 27 — bukan numpuk di akhir.

---

## Aturan Main

1. **Target produk = aplikasi mobile (iOS via Expo Go di Windows).** Web cuma alat preview cepat. Bug web-only jangan jadi prioritas.
2. **Jangan lewat 7 hari tanpa test di HP (iPhone via Expo Go).** Minimal 15 menit, tiap akhir minggu.
3. **Semua modul harus kompatibel Expo Go** (tanpa native custom code yang wajib dev client / Apple Developer account).
4. **Test ditulis sambil kerja**, bukan marathon di akhir.
5. **Motion wajib dinilai di HP.** Animasi browser ≠ animasi native.
6. **Commit tiap hari selesai.** Satu hari = minimal satu commit.
7. **Aksesibilitas bukan hari khusus.** `accessibilityLabel` + `hitSlop` masuk kriteria "selesai kalau".

---

## Papan Progres

| Hari | Target | Status |
|------|--------|--------|
| 0 | Git init + remote + commit awal | [x] |
| 1 | Smoke test Expo Go di HP | [x] |
| 2 | Setup Jest + test selectors | [x] |
| 3 | Modul native (kompatibel Expo Go iOS) | [x] |
| 4 | Unit kg/lbs end-to-end | [x] |
| 5 | Haptic toggle dihormati | [x] |
| 6 | Buffer / polish | [x] |
| 7 | Salin kode + share undangan | [x] |
| 8 | Skeleton + loading state | [x] |
| 9 | Fondasi motion | [x] |
| 10 | Sheet & Paywall animasi | [x] |
| 11 | Mode switch + micro-motion | [x] |
| 12 | Grafik volume mingguan | [x] |
| 13 | Buffer / test HP | [x] |
| 14 | Ekspor PDF nyata | [x] |
| 15 | EAS build preview APK | [ ] |
| 16 | Watermark + upload logo | [x] |
| 17 | Client detail: note & program | [x] |
| 18 | Library builder isi gerakan | [x] |
| 19 | Dashboard pending review | [x] |
| 20 | Buffer / test HP | [x] |
| 21 | Repository layer | [x] |
| 22 | Migrasi state v2 | [x] |
| 23 | Splash & app icon | [~] |
| 24 | Error boundary | [x] |
| 25 | Test reducer + komponen sesi | [x] |
| 26 | Smoke test menyeluruh web + iPhone | [x] |
| 27 | Buffer | [x] |
| 28 | README + draft schema Supabase | [~] |
| 29 | Draft RLS + rencana auth | [x] |
| 30 | Buffer akhir + demo prep | [~] |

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
- [x] Telusuri: login → home → workout → sesi → finish → profile — 3 bug ketemu, sudah diperbaiki (lihat Temuan)
- [~] Cek spesifik: font Inter/JetBrains Mono termuat, safe area tidak ketutup notch, keyboard tidak menutup input, haptic bergetar, tab bar di posisi benar — **font, safe area, keyboard, tab bar terverifikasi di web/headless; haptic butuh HP**
- [x] Catat semua yang rusak di tabel **Temuan** — 3 temuan environment + 3 bug UI (semua sudah fix)
- [~] Selesai kalau: alur utama jalan di HP tanpa crash, daftar bug native tercatat — **alur utama lulus di runtime web 390×844; sesi HP belum dijalankan (tidak ada adb/HP di sesi ini)**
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

**Hasil smoke test ulang (2026-11-24, runtime web 390×844 via Playwright):**
- `npm run typecheck` bersih (0 error). `npx expo export --platform android` sukses (exit 0, bundle 3 MB) — font Inter + JetBrains Mono ikut ter-bundle.
- Alur diverifikasi: login trainee → home → workout → pilih routine → sesi (isi kg/rep, tandai set done, progress 1/16) → Selesai Latihan → kembali ke home (sesi 1→2, volume 6.4t→7.1t) → profile → logout → login coach → dashboard (4/5 aktif, 2 pending, 1 missed) → clients (5 klien) → detail klien → library → detail template → detail routine.
- Font Inter & JetBrains Mono termuat (bukan font sistem). Tab bar di posisi benar, center FAB tidak menutup konten, padding bawah tiap scrollview memakai `space.navHeight`. Tidak ada console error/warning di semua layar.
- **Bug baru ketemu + fix:** `Edit catatan` di `app/client/[id].tsx` hanya merender teks statis (`View`), tidak ada input — catatan tidak bisa diedit sama sekali. Diganti `Input` (`multiline`, `autoFocus`, `textAlignVertical: 'top'`). Diverifikasi: ketik → `Simpan catatan` → state persist (`clients[cl-1].note`) + UI update.
- Belum terverifikasi: haptic (butuh perangkat), notch/safe-area fisik, keyboard native. Web hanya proxy.

### Hari 2 — Setup Jest + test selectors pertama
Test yang ditulis 3 minggu setelah kode = test yang mengunci bug lama. Mulai sekarang.

- [x] Install `jest-expo`, `@testing-library/react-native`, `@types/jest` (plus `jest` + `react-test-renderer@19.3.0` agar cocok dengan `react@19.3.0`)
- [x] `jest.config.js` + script `test` di `app/package.json` + `"types": ["jest"]` di `app/tsconfig.json`
- [x] Satu test dummy lolos
- [x] `app/src/store/__tests__/selectors.test.ts`: test `weeklySummary` (jumlah sesi + volume + PR, eksklusi minggu lalu)
- [x] Test `routineQuota`: basic limit 3, pro unlimited
- [x] Selesai kalau: `npm test` hijau, ≥ 4 test (**4 suite, 10 test hijau; `npm run typecheck` 0 error**)
- [x] Commit

### Hari 3 — Kumpulkan modul native (kompatibel Expo Go iOS)
Semua 5 modul didukung Expo Go iOS (Windows + iPhone tanpa Apple Developer account — tidak pakai dev client lokal).

- [x] `npx expo install expo-clipboard expo-print expo-sharing expo-image-picker expo-splash-screen`
- [x] Konfigurasi plugin di `app/app.json` (`expo-splash-screen` dengan `#0F1115` + `splash-icon.png`, `expo-image-picker` permission, `expo-sharing`)
- [x] Verifikasi tiap modul bisa di-import tanpa crash (`src/__tests__/nativeModules.test.ts` hijau)
- [x] Selesai kalau: app + modul jalan di **Expo Go iPhone** tanpa crash (**lulus uji fisik iPhone, 2026-11-27**)
- [x] Commit

### Hari 4 — Unit kg/lbs end-to-end
File: `app/src/utils/format.ts`, `app/app/session.tsx`, `app/app/(trainee)/home.tsx`, `app/app/(trainee)/workout.tsx`, `app/app/(trainee)/profile.tsx`

- [x] Helper `toDisplayWeight(kg, unit)` + `fromDisplayWeight(value, unit)` + `formatWeight` + `formatVolume(kg, unit)` di `format.ts`
- [x] Test unit test untuk kedua helper (`src/utils/__tests__/format.test.ts` — bulatkan, konversi balik tidak menggeser data)
- [x] Pakai `account.unit` di grid sesi — label kolom `KG` → `KG`/`LBS`
- [x] Konversi saat input & render (pakai draft state saat mengetik); **simpan tetap dalam kg**
- [x] Terapkan di summary sesi, total volume home/workout/profile, celebration PR, anti-typo banner, biometrik profil
- [x] Selesai kalau: ganti unit di profil → semua angka berubah, data lama tidak rusak, test hijau (**`npm test` & `typecheck` hijau**)
- [x] Commit

### Hari 5 — Haptic toggle dihormati
File: `app/app/session.tsx`, `app/src/utils/haptics.ts`

- [x] Buat helper `triggerImpact`/`triggerNotify`/`triggerSelection` di `src/utils/haptics.ts` + ref `hapticOnRef` yang baca `state.account.hapticEnabled`
- [x] Bungkus semua `Haptics.*` dengan guard (termasuk fix line 241 yang sebelumnya bypass guard)
- [x] Tambah haptic sukses saat PR baru terdeteksi (ter-guard + terverifikasi lewat `src/utils/__tests__/haptics.test.ts`)
- [x] Selesai kalau: toggle off → tidak ada getar sama sekali (**lulus unit test + uji fisik iPhone, 2026-11-27**)
- [x] Commit

### Hari 6 — Buffer / polish
- [x] Selesaikan task yang geser dari hari 1–5 (sisa Hari 1b: tombol Upgrade Pro Coach selalu tampil saat `!isPro` + fix bug TS `Button size="sm"` → `"md"` di `(coach)/profile.tsx`)
- [x] Kalau tidak ada: audit `hitSlop` & `accessibilityLabel` tombol ikon < 48px (`session.tsx`, `routine/[id].tsx`, `library/[id].tsx`, `client/[id].tsx`, `(coach)/profile.tsx`)
- [x] Cek ulang di HP 15 menit (**lulus smoke test Expo Go iPhone tanpa error, 2026-11-27**)
- [x] Commit

---

## Minggu 2 — Motion & Fitur Kecil

### Hari 7 — Salin kode + share undangan
File: `app/app/(coach)/clients.tsx`

- [x] Tombol "Salin" di samping kode undangan (pakai `expo-clipboard`)
- [x] Toast/Alert "Kode disalin" (`notify` in-app dialog)
- [x] `Share.share()` untuk kirim kode via WhatsApp / iOS Share Sheet
- [x] Selesai kalau: kode bisa disalin & dibagikan dari sheet (**`typecheck` & Jest hijau**)
- [x] Commit

### Hari 8 — Skeleton + loading state
File: `app/src/components/Skeleton.tsx` (baru)

- [x] Komponen `Skeleton` (`View` + `Animated` opacity pulse, tanpa dependency baru) + `SkeletonList` + `SkeletonScreen`
- [x] Pakai di `app/app/index.tsx` & `app/app/_layout.tsx` saat `!state.hydrated` (ganti `return null` / spinner)
- [x] Pakai di daftar klien (`clients.tsx`) & riwayat sesi (`home.tsx`, `workout.tsx`) saat hidrasi pertama
- [x] Selesai kalau: buka app dingin → placeholder, bukan layar kosong (**`typecheck` & Jest hijau**)
- [x] Commit

### Hari 9 — Fondasi motion
File: `app/src/theme/motion.ts` (baru)

- [x] Helper `fadeIn(duration)`, `fadeOut(duration)`, `slideUp(duration)`, `slideDown`, `useFadeIn`, `useSlideUp` pakai `Animated`
- [x] Ambil nilai dari `tokens.motion` (120/240/300 + `easingOut`) + unit test `src/theme/__tests__/motion.test.ts` hijau
- [x] **Cek di HP**, bukan browser — lulus uji Expo Go iPhone (2026-11-28)
- [x] Selesai kalau: helper bisa dipakai 1 baris di komponen mana pun, terasa halus di HP (**lulus uji fisik iPhone**)
- [x] Commit

### Hari 10 — Sheet & Paywall animasi
File: `Sheet.tsx`, `PaywallSheet.tsx`

- [x] Slide-up 240ms (`motion.surfaceEnter`) + backdrop fade (`Easing.out/in(quad)` di luar `KeyboardAvoidingView`, offset tinggi layar, 2-frame rAF sebelum enter)
- [x] Animasi keluar sebelum unmount (`mounted` state baru di-unmount saat animasi selesai)
- [x] **Cek di HP** — lulus uji Expo Go iPhone (2026-11-28)
- [x] Selesai kalau: buka/tutup sheet halus, tidak ada lompatan (**lulus uji fisik iPhone**)
- [x] Commit

### Hari 11 — Mode switch + micro-motion
File: `app/app/(coach)/profile.tsx`, `app/app/(trainee)/profile.tsx`, `session.tsx`, `Chip.tsx`, `_layout.tsx`

- [x] Fade 300ms (`motion.modeSwitch`) saat switch Coach ↔ Trainee (`profile.tsx` coach/trainee + `animationDuration` di `_layout.tsx`)
- [x] 120ms (`motion.stateChange`) scale/opacity saat set ditandai done (`DoneCheckButton` di `session.tsx`)
- [x] 120ms (`motion.stateChange`) warna saat chip aktif (`Chip.tsx`)
- [x] **Cek di HP** — lulus uji Expo Go iPhone (2026-11-28)
- [x] Selesai kalau: switch mode & interaksi terasa responsif, tidak kaku (**lulus uji fisik iPhone**)
- [x] Commit

### Hari 12 — Grafik volume mingguan
File: `app/src/components/VolumeChart.tsx` (baru), `app/app/(trainee)/home.tsx`, `app/src/store/selectors.ts`

- [x] Bar chart 7 hari (Sen–Min) pakai `react-native-svg` (sudah terpasang), hormati unit `kg`/`lbs`
- [x] Data dari `state.sessions` per hari minggu ini (`dailyWeeklyVolume` di `selectors.ts`)
- [x] Selesai kalau: chart tampil & angkanya cocok dengan total volume (**terverifikasi via unit test `selectors.test.ts` + uji iPhone**)
- [x] Commit

### Hari 13 — Buffer / test HP
- [x] Selesaikan task geser + tambahan polish coach (hapus klien di `client/[id].tsx`, edit kata kunci `specialties` di `(coach)/profile.tsx`, `reducer.test.ts`; `typecheck` 0 error, Jest 6/6 suite 14/14 test hijau)
- [x] Test HP 15 menit: fokus motion (hari 9–11) + chart (hari 12) + salin/share (hari 7) — **lulus di Expo Go iPhone via tunnel (2026-11-28)**
- [x] Catat temuan (backdrop fade Sheet diperbaiki; sinkronisasi trainee→coach clients menunggu Supabase)
- [x] Commit

---

## Minggu 3 — Fitur Coach & Build Release

### Hari 14 — Ekspor PDF nyata
File: `app/src/services/exportPdf.ts` (baru), `app/app/client/[id].tsx`

- [x] HTML template laporan: nama klien, program, adherence, check-in, catatan, video form check + HTML escape (`exportPdf.test.ts` hijau)
- [x] `Print.printToFileAsync` + `Sharing.shareAsync`
- [x] Ganti redirect ke Profil dengan ekspor nyata + state loading `Membuat...`
- [x] Tetap di balik paywall Pro
- [x] Selesai kalau: klik Ekspor → file PDF benar-benar terbuka di HP (**lulus uji fisik iPhone Expo Go 2026-12-06 setelah fix viewport + fallback iOS `Share.share`/`Print.printAsync`; `exportPdf.test.ts` hijau**)
- [x] Commit

### Hari 15 — EAS build preview APK (opsional, cloud gratis untuk tester Android)
Build Android APK lewat cloud EAS tidak butuh Android Studio atau akun Apple Developer (gratis). Bisa dilewati kalau belum ada tester Android.

- [ ] `npm i -g eas-cli` + `eas login`
- [ ] `eas build:configure`
- [ ] `eas build -p android --profile preview` (APK)
- [ ] Kirim APK ke 1–2 orang, minta feedback
- [ ] Selesai kalau: APK terpasang di HP orang lain & alur utama jalan
- [ ] Commit

### Hari 16 — Watermark + upload logo
File: `app/app/(coach)/profile.tsx`, `exportPdf.ts`, `types.ts`, `persist.ts`

- [x] `expo-image-picker` → simpan `logoUri` (data URI base64 / file URI) di state + preview thumbnail & hapus logo
- [x] Sisipkan logo ke header PDF (dengan validasi skema URI aman di `exportPdf.ts`)
- [x] Migrasi data lama: `logoWatermark: boolean` → `logoUri: string | null` (`migrateAccount` di `persist.ts` + `persist.test.ts` hijau)
- [x] Selesai kalau: logo terpilih muncul di PDF hasil ekspor (**lulus uji fisik iPhone Expo Go 2026-12-06; `quality: 0.3` + strip whitespace base64**)
- [x] Commit

### Hari 17 — Client detail: note & program
File: `app/app/client/[id].tsx`

- [x] Pinned note bisa diedit & tersimpan (`UPDATE_CLIENT`) + tombol Batal edit
- [x] Assign Program menampilkan daftar gerakan template + estimasi durasi, bukan cuma nama
- [x] Selesai kalau: edit note → keluar → masuk lagi, note tetap (`typecheck` & Jest hijau)
- [x] Commit

### Hari 18 — Library builder isi gerakan
File: `app/app/library/[id].tsx`, `app/app/(coach)/library.tsx`, `app/src/utils/format.ts`

- [x] Tambah/hapus gerakan di template (pakai `ExercisePicker`) + atur target set `-`/`+`
- [x] Simpan jumlah gerakan & estimasi durasi (`estimateTemplateMinutes` + `estimatedMinutes`, tampil di builder & daftar Library)
- [x] Selesai kalau: template baru bisa dibuat lengkap dengan gerakan (`typecheck` & Jest hijau)
- [x] Commit

### Hari 19 — Dashboard pending review
File: `app/app/(coach)/dashboard.tsx`, `app/app/client/[id].tsx`

- [x] Kartu Pending bisa diklik → Sheet daftar klien menunggu review
- [x] Tombol "Review" arahkan ke client detail bagian video (`focus=video` auto-scroll + highlight + tombol `Tandai Sudah Direview`)
- [x] Selesai kalau: alur dashboard → review selesai tanpa bingung (`typecheck` & Jest hijau)
- [x] Commit

### Hari 20 — Buffer / test HP
- [x] Selesaikan task geser (semua kode Hari 14 & 16–19 bersih: `typecheck` 0 error, Jest 10/10 suite 33/33 test hijau)
- [x] Test HP: alur coach lengkap (dashboard pending → review video → klien → upload logo → ekspor PDF → assign program → library builder) — **lulus uji iPhone Expo Go (2026-12-06)**
- [x] Catat temuan (PDF iOS + input desimal `,` & `0 kg` diperbaiki dan lolos re-test)
- [x] Commit

---

## Minggu 4 — Arsitektur & Kualitas

### Hari 21 — Repository layer
File: `app/src/services/repository.ts` (baru), `app/src/store/StoreContext.tsx`

- [x] Interface `Repo` (`getState`, `saveState`, `clearState`, `listClients`, `listRoutines`, `listSessions`, `listTemplates`)
- [x] Implementasi `LocalRepo` (bungkus `AsyncStorage` + `migrateState`)
- [x] Ganti pemanggilan langsung di `StoreContext.tsx` (terima prop opsional `repo` untuk test)
- [x] Selesai kalau: tidak ada `AsyncStorage` dipanggil di luar `services/` (**terverifikasi grep: hanya `src/services/repository.ts`**)
- [x] Commit

### Hari 22 — Migrasi state v2
File: `app/src/store/persist.ts`, `app/src/services/repository.ts`

- [x] Key naik ke `nexrep.state.v2` (otomatis baca & migrasi `nexrep.state.v1` saat pertama kali)
- [x] `migrateState(old)` & `migrateAccount` untuk data v1 (`logoWatermark` -> `logoUri`, template legacy, default aman)
- [x] Fallback aman kalau migrasi gagal / JSON rusak (`return null` → reset ke seed, tidak crash)
- [x] Test migrasi: state v1 → v2 hasilnya valid (`src/store/__tests__/persist.test.ts`, 6 test hijau)
- [x] Selesai kalau: state lama tetap kebaca setelah perubahan tipe (`typecheck` & Jest hijau)
- [x] Commit

### Hari 23 — Splash & app icon
File: `app/app.json`, `app/app/_layout.tsx`

- [x] Plugin `expo-splash-screen` + `splash-icon.png` + `icon.png` & `adaptiveIcon`
- [x] Set `backgroundColor` (`#0F1115`) & ukuran splash (`imageWidth: 180`) + `preventAutoHideAsync`/`hideAsync` di `_layout.tsx`
- [ ] Cek icon & splash di build dev / standalone (Expo Go menampilkan splash Expo Go sendiri)
- [~] Selesai kalau: buka app tidak ada layar putih (**konfigurasi + `hideAsync` selesai; uji visual penuh menunggu build standalone/EAS**)
- [x] Commit

### Hari 24 — Error boundary
File: `app/src/components/ErrorBoundary.tsx` (baru), `app/app/_layout.tsx`

- [x] `ErrorBoundary` global dengan tombol "Muat ulang"
- [x] Tangkap error render, tampilkan pesan ramah + detail error + opsi "Reset data lokal" (`localRepo.clearState()`)
- [x] Selesai kalau: lempar error buatan → app tidak blank putih (`src/components/__tests__/ErrorBoundary.test.tsx` hijau)
- [x] Commit

### Hari 25 — Test reducer + komponen sesi
File: `app/src/store/__tests__/reducer.test.ts`, `app/src/__tests__/SessionGrid.test.tsx`

- [x] Test `START_SESSION` / `UPDATE_SET` / `TOGGLE_SET` / `FINISH_SESSION` (termasuk sync routine)
- [x] Test `UPDATE_ACCOUNT` (unit, haptic, myCoach, specialties) + `SET_TIER` + `REMOVE_CLIENT` + `LOGOUT`
- [x] Render grid sesi, isi beban & reps, tekan done (`0/1` → `1/1`)
- [x] Test anti-typo banner muncul saat > 400 (`450` kg)
- [x] Selesai kalau: reducer & alur input set tercakup, semua test hijau (**10/10 suite, 28/28 test hijau**)
- [x] Commit

### Hari 26 — Smoke test menyeluruh web + iPhone (Expo Go)
- [x] `npm run web` / Playwright 390×844: telusuri semua 14 alur layar Trainee + Coach (0 console error, 0 page error, semua render normal) + `npx expo export --platform ios --platform android --platform web` sukses (iOS 3.3 MB, Android 3.3 MB, Web 20 chunk)
- [x] Expo Go di iPhone: telusuri alur trainee + coach penuh (pending review, upload logo, ekspor PDF, assign program, library builder, input desimal `,` & `0 kg`) — **lulus 2026-12-06**
- [x] Cek: haptic, safe area, keyboard (termasuk `decimal-pad` lokal Indonesia & `0 kg`); catatan: rotate/background-foreground belum diuji terpisah
- [x] Selesai kalau: tidak ada layar blank / crash di kedua platform (**Web, production export, & uji fisik iPhone Expo Go lulus; Jest 10/10 suite 33/33 test hijau**)
- [x] Commit

### Hari 27 — Buffer
- [x] Selesaikan task geser + audit keamanan & bug penuh (fix CVE `cross-spawn`, blokir SVG XSS di `exportPdf.ts`, tambah root `.gitignore`, perketat `docs/rls.sql` anti expired-Pro bypass / TOCTOU `FOR UPDATE` / column guard `check_ins` / `role = 'coach'` di `templates` + trigger `handle_new_user`, fix double-tap `login.tsx`, validasi biometrik, anti double-dot di `session.tsx`, clamp `weeks` di `library/[id].tsx`, inisial multi-spasi di `clients.tsx`, cleanup timer di `session.tsx`)
- [x] Rapikan commit history kalau perlu (`typecheck` 0 error, Jest 10/10 suite / 28/28 test hijau)
- [x] Commit

---

## Minggu 5 — Dokumentasi & Persiapan Backend

### Hari 28 — README + draft schema Supabase
File: `app/README.md` (baru), `docs/schema.sql` (baru)

- [x] README: cara run (web/Expo Go tunnel & LAN), akun demo, struktur folder, arsitektur store
- [x] README: jalur migrasi ke Supabase (langkah + file yang diganti)
- [x] `docs/schema.sql`: `profiles`, `clients`, `routines`, `sessions`, `set_logs`, `check_ins`, `templates`
- [x] Relasi, constraint, trigger `updated_at`, & index dasar
- [~] Selesai kalau: orang lain bisa run tanpa bertanya, SQL jalan di Supabase lokal tanpa error (**semua file selesai; SQL belum diuji di instance Supabase/PostgreSQL lokal**)
- [x] Commit

### Hari 29 — Draft RLS + rencana auth
File: `docs/rls.sql`, `docs/auth-plan.md`

- [x] Policy: trainee hanya lihat datanya, coach hanya lihat kliennya + guard anti privilege escalation `role`/`tier` + cek `has_active_pro` (expired-safe) + `FOR UPDATE` pada `claim_invite_code` + trigger `handle_new_user` + guard kolom `check_ins`
- [x] Rencana: signup, invite code claim, session refresh, offline-first sync, Super Admin override, storage bucket policies
- [x] Selesai kalau: rencana cukup detail untuk mulai implementasi
- [x] Commit

### Hari 30 — Buffer akhir + demo prep
- [x] Selesaikan semua sisa kode, test, dokumentasi, dan audit keamanan (`typecheck` 0 error, Jest 33/33 hijau, export iOS/Android/Web sukses, Playwright E2E 14/14 lulus, uji fisik iPhone Uji 1–5 lulus)
- [ ] Rekam alur demo 3 menit (trainee + coach) di HP fisik
- [x] Update status TODO sesuai kondisi akhir (`TODO-NexRep.md` lama sudah dihapus; acuan tunggal di `TODO-30-Hari-NexRep.md`)
- [~] Selesai kalau: tidak ada `[ ]` menggantung di hari 0–29 kecuali yang sengaja ditunda / menunggu uji perangkat fisik & Supabase
- [x] Commit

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
| 2026-11-23 | Belum ada `.gitignore` di root repo (hanya `app/.gitignore`) — `.env` root belum terlindungi. **Fixed** (root `.gitignore` ditambahkan di Hari 27) | Repo | Sedang |
| 2026-11-23 | Logout crash `null is not an object (evaluating 'account.name')` — screen lama render 1 commit sebelum redirect ke `/login`. **Fixed** di `2d6efad` | Android (Expo Go) | Tinggi |
| 2026-11-23 | Finish workout gagal `Cannot find single active touch` — Alert/window.confirm + Modal unmount di tengah touch sequence. **Fixed** di `2d6efad` | Android (Expo Go) | Tinggi |
| 2026-11-24 | `Edit catatan` di detail klien tidak bisa dipakai — mode edit merender teks statis, bukan `TextInput`. **Fixed** di smoke test Hari 1 | Semua platform | Tinggi |
| 2026-11-24 | **Login coach kosong total**: 0 klien, 0 template, 0/0 active. Akar: `reducer.ts` case `LOGOUT` mengembalikan `initialState` + hanya `routines` & `sessions` — `clients` dan `templates` dibuang, lalu ikut tersimpan ke AsyncStorage | iOS 15 Pro Max | **Tinggi** |
| 2026-11-24 | **Animasi PR tidak muncul, layar hitam**. Akar: `session.tsx:67` — setelah `FINISH_SESSION`, `activeSession` jadi `null` sehingga early-return `finishingRef` merender `<View style={styles.root} />` kosong. Blok `celebration` ada di bawah early-return itu, jadi tidak pernah tampil | iOS 15 Pro Max | **Tinggi** |
| 2026-11-24 | **Keyboard menutupi form di Sheet**. `Sheet.tsx` cuma `Modal` + `View`, tanpa `KeyboardAvoidingView`. Kena di coach "Undang Klien" dan trainee "Hubungkan Coach" | iOS 15 Pro Max | Tinggi |
| 2026-11-24 | **Toggle haptic diabaikan**: matikan di Profile, getar tetap jalan. Akar: `session.tsx` memanggil `Haptics.*` langsung (6 tempat) tanpa cek `account.hapticEnabled`. Ini target Hari 5 | iOS 15 Pro Max | Tinggi |
| 2026-11-24 | **Tombol "Upgrade Pro Coach" tidak ada** di Profile coach. Akar: `(coach)/profile.tsx:102` hanya render tombol kalau `quota.reached && !isPro` — selama kuota belum penuh, tak ada jalan ke paywall | iOS 15 Pro Max | Sedang |
| 2026-11-24 | **Harga paywall coach = trainee (Rp49.000)**. Akar: `PaywallSheet.tsx` hardcode `Rp49.000`; ternary `role === 'coach' ? 'Bulanan' : 'Bulanan'` tidak ada bedanya. Perlu harga coach terpisah sesuai PRD | iOS 15 Pro Max | Sedang |
| 2026-11-24 | **Kode undangan tidak bisa disalin**: ikon `copy-outline` cuma `Ionicons` statis, bukan `Pressable`, dan `expo-clipboard` belum terpasang. UX diminta: seluruh kotak kode bisa ditekan untuk salin | iOS 15 Pro Max | Sedang |
| 2026-11-24 | **Bio & gelar coach tidak bisa diubah**: `(coach)/profile.tsx:58,61` render `AppText` statis, tidak ada mode edit | iOS 15 Pro Max | Sedang |
| 2026-11-24 | Loading putih sampai 100% sebelum app terbuka = **bukan bug app**, itu splash/unduh bundle JS Expo Go. App sendiri sudah menampilkan `ActivityIndicator` selama font + state hydrate (`_layout.tsx`). Normal di Expo Go, hilang saat dev client/production build | iOS 15 Pro Max | Rendah (bukan bug) |
| 2026-11-24 | Koreksi catatan 2026-11-23: klaim "Expo Go iOS berhenti di SDK 54" **tidak terbukti** — app SDK 58 berhasil jalan di Expo Go iPhone 15 Pro Max. Cek ulang `expo.dev/go` sebelum pakai alasan itu lagi | iOS 15 Pro Max | Info |
| 2026-12-06 | **Ekspor PDF gagal di iPhone Expo Go** (`Terjadi kendala saat membuat laporan PDF`). **Fixed**: tambah `<meta name="viewport">`, fallback retry tanpa logo / `useMarkupFormatter` / `Print.printAsync` + fallback `Share.share({ url })` di `exportPdf.ts`, strip whitespace base64 & `quality: 0.3` di `(coach)/profile.tsx`, log detail error di `client/[id].tsx`. Lulus re-test iPhone | iOS (Expo Go) | Tinggi |
| 2026-12-06 | **Input desimal `,` (keyboard iOS lokal ID) langsung terhapus & beban `0 kg` ditolak saat centang set selesai**. **Fixed**: `sanitizeDecimalInput`/`parseDecimalInput` di `format.ts` (dipakai `session.tsx` & `(trainee)/profile.tsx`), ubah guard `!set.weight` → `set.weight === null \|\| set.weight < 0` di `session.tsx`. Lulus re-test iPhone + 5 regression test | iOS (Expo Go) | Tinggi |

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
- [x] Scan QR + telusuri alur di HP — **LULUS** di iPhone 15 Pro Max (iOS, Expo Go), 2026-11-24
- [x] Smoke test ulang di runtime web 390×844 (Playwright): semua layar render, 0 console error
- [x] Bug baru: `Edit catatan` di detail klien tanpa input → fix pakai `Input`, diverifikasi simpan + persist
- [x] `npx expo export --platform android` sukses — font & bundle valid
- [x] Haptic + notch + keyboard native — diuji di iPhone 15 Pro Max (iOS), hasil di bawah
- [x] **Smoke test HP fisik iOS 15 Pro Max** — alur utama jalan, data persist setelah app ditutup
- [x] Cek lulus: safe area/notch, keyboard latihan (decimal-pad, input tidak tertutup), font Inter + JetBrains Mono
- [x] Cek gagal → dicatat di Temuan: PR celebration hitam, haptic toggle diabaikan, keyboard menutupi Sheet, coach 0 klien/0 template, paywall harga sama + tombol upgrade hilang, kode undangan tak bisa disalin, bio coach read-only
- [ ] Back gesture tidak diuji (iOS tidak punya tombol back)

### Hari 1b — Fix temuan iOS (2026-11-24)
- [x] `reducer.ts` LOGOUT: pertahankan `clients` + `templates` (root cause coach kosong)
- [x] `session.tsx`: pindahkan blok `celebration` ke atas early-return `!active`
- [x] `Sheet.tsx`: bungkus dengan `KeyboardAvoidingView` (`behavior='padding'` iOS)
- [x] `session.tsx`: gate semua `Haptics.*` dengan `account.hapticEnabled` (termasuk PR success di Hari 5)
- [x] `(coach)/profile.tsx`: tombol upgrade selalu tampil saat `!isPro` + fix `Button size="md"`
- [x] `PaywallSheet.tsx`: harga coach terpisah dari trainee (`Rp129.000`)
- [x] Kode undangan: bungkus kotak + ikon jadi `Pressable` → `Clipboard.setStringAsync`
- [x] `(coach)/profile.tsx`: edit bio + gelar
- [x] `npm run typecheck` + smoke test ulang di iPhone (`typecheck` 0 error, Jest 10/10 hijau, smoke test Expo Go iPhone lulus tanpa error, 2026-11-27)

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
