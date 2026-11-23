# UI/UX Design System: NexRep (v2.0 Final)

**Product:** NexRep (Fitness Tracker & Coach App)  
**Target Platform:** Mobile (iOS & Android — 390px Base Viewport)  
**Theme Strategy:** Ultra-Dark Mode (Gym Optimized, No Light Mode Fallback)  
**Architecture:** Role-Based UI (*Trainee* vs *Coach*) + Offline-First

---

## 1. DESIGN TOKENS (Global Variables)

### 1.1 Colors
* **Background Base (`bg-base`):** `#0F1115` — Kanvas utama ultra-gelap untuk mencegah halasi teks putih.
* **Surface 1 (`surface-1`):** `#181B20` — Kartu utama, panel metrik, dan kontainer modal.
* **Surface 2 (`surface-2`):** `#22262E` — Input set beban/reps, chip filter, dan tombol sekunder.
* **Outline / Divider (`outline`):** `#2D333F` — Garis batas tipis 1px antar elemen.
* **Text Primary (`on-surface`):** `#F8FAFC`
* **Text Muted (`on-surface-muted`):** `#94A3B8`
* **Primary Trainee (`primary`):** `#D4FF00` (*Electric Volt*) — Teks di atasnya: `#0F1115` (`on-primary`).
* **Accent Coach (`coach-accent`):** `#3B82F6` (*Electric Blue*) — Teks di atasnya: `#0F1115` (`on-coach-accent`); container: `#16243E` dengan teks `#93C5FD`.
* **Success (`success`):** `#10B981` (*Neon Green*) — Set selesai, status *Just Updated*, dan kepatuhan 100%.
* **Warning (`warning`):** `#F97316` (*Orange*) — Status *Needs Attention / Cedera* dan metrik *Pending*.
* **Danger (`danger`):** `#EF4444` (*Red*) — Peringatan *Anti-Typo* (`> 400 kg`), set *Failure* (`F`), dan metrik *Missed*.
* **Premium (`premium`):** `#F59E0B` (*Gold*) — Badge *Pro Lifter* / *Pro Coach* dan banner upgrade.

### 1.2 Typography
* **UI / Headings / Labels:** `Inter` (Google Fonts)
  * `display-lg-mobile`: `28px` / `34px`, Bold (`700`), `-0.5px`
  * `headline-lg`: `24px` / `30px`, Bold (`700`), `-0.4px`
  * `headline-md`: `20px` / `26px`, SemiBold (`600`), `-0.25px`
  * `title-md`: `16px` / `22px`, SemiBold (`600`)
  * `body-md`: `14px` / `20px`, Regular (`400`)
  * `label-lg`: `14px` / `18px`, SemiBold (`600`)
  * `label-sm`: `12px` / `16px`, Medium (`500`)
* **Numeric / Timer / Load / Reps:** `JetBrains Mono` dengan `tabular-nums`
  * `mono-metric`: `24px` / `28px`, Bold (`700`)
  * `mono-input`: `16px` / `20px`, SemiBold (`600`)
  * `mono-sm`: `12px` / `16px`, Medium (`500`)

### 1.3 Spacing, Radius & Motion
* **Spacing Scale:** `4px` (`gutter-xs`), `8px` (`gutter-sm`), `12px` (`gutter-md`), `16px` (`gutter-lg` / `page-margin`), `24px` (`gutter-xl`), `32px` (`section`), `80px` (`nav-height`).
* **Border Radius:** `6px` (`sm`), `10px` (`DEFAULT`), `12px` (`md`), `16px` (`lg`), `20px` (`xl`), `9999px` (`full`).
* **Motion:**
  * `state-change`: `120ms ease-out`
  * `mode-switch`: `300ms cubic-bezier(0.2, 0, 0, 1)`
  * `surface-enter`: `240ms cubic-bezier(0.2, 0, 0, 1)`

---

## 2. NAVIGATION ARCHITECTURE (Role-Based UI)

Percabangan antarmuka terjadi di level *Root* setelah pengguna masuk (*Login & Role Entry*).

### 2.1 Trainee Bottom Navigation (`#D4FF00` Electric Volt)
* **Height:** `80px` (`bg-bg-base/90` + *backdrop-blur-md* + `border-t border-outline`).
* **Items (4 Tabs):**
  1. **Home:** Ringkasan mingguan (Sesi, Volume, PR), kartu *Smart Routine* hari ini, dan riwayat sesi.
  2. **Workout** *(Prominent Center)*: Eksekusi sesi aktif.
  3. **Routines:** *Smart Routine Creator* & manajemen jadwal latihan.
  4. **Profile:** Identitas (`@username`, ID), statistik total, biometrik, *My Coach*, dan pengaturan biometrik/haptic.

### 2.2 Coach Bottom Navigation (`#3B82F6` Electric Blue)
* **Height:** `80px` (`bg-bg-base/90` + *backdrop-blur-md* + `border-t border-outline`).
* **Items (4 Tabs):**
  1. **Dashboard:** *Adherence Dashboard* (tanpa pelacakan finansial).
  2. **Clients** *(Prominent Center)*: Daftar klien aktif dengan indikator status 3-state.
  3. **Library:** *Master Library* & *Program Template Builder* untuk di-assign ke klien.
  4. **Profile:** Identitas profesional, *Upload Logo Watermark PDF (Pro)*, kode undangan, kuota klien, dan sakelar *Switch to Trainee Mode*.

---

## 3. SCREEN ANATOMY & COMPONENT SPECS (v2.0)

### 3.1 Active Workout Session (Trainee)
* **Sticky Header:** Nama routine di kiri, timer sesi + *Rest Timer* (`JetBrains Mono`) dan tombol **Selesai** (`#D4FF00`) di kanan.
* **4-Column Data Grid:** `SET | KG | REPS | DONE`.
* **Set Types:** `W` (*Warm-up*), `1..3` (*Working Set*), `D` (*Drop Set*), `F` (*Failure*).
* **Done Interaction:** Baris yang selesai mendapat *subtle green tint* (`bg-success/10 border-success/30`) dengan tombol centang solid `#10B981`.
* **Anti-Typo Alert:** Input beban `> 400 kg` memicu *border* dan *banner* `#EF4444` dengan aksi cepat koreksi (contoh: *Ubah 95*).
* **Smart Routine Sync Modal:** Saat menekan **Selesai** setelah mengubah gerakan, muncul dialog *"Update Routine?"* dengan pilihan **Simpan ke Routine Asli** atau **Tidak, Hanya Hari Ini**.

### 3.2 Smart Routine Creator (Trainee)
* **Title Input:** Input nama routine berukuran besar (`24px`, tanpa *border*).
* **Drag-and-Drop List:** Daftar gerakan dilengkapi ikon `drag_handle` di sisi kanan.
* **Sticky Premium Hook:** Banner di atas navigasi bawah berbunyi *"Basic Plan: 2/3 Routines Used"* dengan tombol **Upgrade Pro** (`border-premium`).

### 3.3 Coach Adherence Dashboard & Client Status
* **Header:** Judul *"My Clients"* di kiri, avatar Coach (`DP`) di kanan atas sebagai pintasan ke *Profile / Switch Mode*.
* **3-Column Metrics Row:**
  1. **Active:** `12/15` (Teks putih)
  2. **Pending:** `3` (Teks oranye `#F97316`)
  3. **Missed:** `2` (Teks merah `#EF4444`)
* **Client Status Indicator (`8px × 8px` dot):**
  * **Just Updated:** `#10B981` dengan animasi `animate-pulse`.
  * **Idle:** `#22262E` dengan outline `#2D333F`, statis.
  * **Needs Attention / Injured:** `#F97316`, statis.
* **FAB (Floating Action Button):** Tombol lingkaran `#3B82F6` di kanan bawah untuk mengundang klien baru.

### 3.4 Client Detail & Form Check (Coach)
* **Contextual Header:** Tombol kembali, status klien, dan tombol **Ekspor PDF**.
* **Pinned Note:** Kartu catatan tersemat di bagian atas.
* **Weekly Check-in:** Metrik Berat, Tidur, dan RPE rata-rata + badge kepatuhan.
* **Video Form Check (Pro):** Pratinjau pemutar video latihan klien + tombol **Assign Program Baru**.

### 3.5 "Switch to Trainee Mode" Toggle (Coach Profile)
* **Layout:** Baris transparan (`py-16px`) dengan ikon `swap_horiz` (`#3B82F6`), label *"Switch to Trainee Mode"*, subteks penjelas, dan *OS Switch* di sisi kanan.
* **Transition:** *Fade-out* `300ms`, lalu memuat *Trainee Bottom Navigation* dengan aksen `#D4FF00`.

---

## 4. ACCESSIBILITY & ERGONOMICS
* Kontras teks memenuhi WCAG AA/AAA di atas permukaan `#0F1115` dan `#181B20`.
* *Tap targets* tombol aksi utama minimal `48px` (`44px` minimum untuk kontrol sekunder).
* Seluruh angka beban, repetisi, dan timer menggunakan `tabular-nums` agar tidak bergeser saat diperbarui.
* Umpan balik *Haptic Heavy Impact* untuk peringatan *Anti-Typo*.
