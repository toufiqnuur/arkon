# Arkon

Direktori seniman tradisional: Next.js 16 (App Router), TypeScript strict, Drizzle ORM + PostgreSQL, Better Auth, TanStack Query, Base UI, Zod, R2/S3-compatible storage, Vitest, Biome.

## Menjalankan lokal

Prasyarat: Bun dan Docker Compose.

```bash
bun install
docker compose up -d
bun run db:migrate
bun run db:seed
bun dev
```

Aplikasi: `http://localhost:3000`. Postgres lokal di port `5432`, proxy Neon HTTP di `4444`, MinIO/RustFS di `9000`.

Buat `.env.local` (lihat `.env.example`):

```env
DATABASE_URL=postgres://postgres:postgres@db.localtest.me:5432/main
BETTER_AUTH_SECRET=minimal-32-karakter-random
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_TRUSTED_ORIGINS=http://localhost:3000
GOOGLE_CLIENT_ID=google-client-id
GOOGLE_CLIENT_SECRET=google-client-secret
AWS_ENDPOINT_URL_S3=http://localhost:9000
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=localadmin
AWS_SECRET_ACCESS_KEY=localpassword123
AWS_BUCKET_NAME=artist-media
```

Untuk production: connection string Neon serverless, credential object storage Neon, dan `AWS_BUCKET_NAME` sesuai nama bucket Neon.

## OAuth Proxy di Vercel

`BETTER_AUTH_TRUSTED_ORIGINS` menerima daftar origin yang dipisahkan koma. Default kode hanya mengizinkan `http://localhost:3000`; origin preview dan production harus dikirim melalui environment deployment, bukan ditulis di source.

Set `OAUTH_PROXY_PRODUCTION_URL` pada production dan setiap preview tepercaya untuk mengaktifkan plugin OAuth Proxy. `OAUTH_PROXY_SECRET` wajib diisi bersama nilai tersebut, minimal 32 karakter, dan harus sama di seluruh environment yang usarlo. Daftarkan callback provider hanya pada origin production:

```text
{OAUTH_PROXY_PRODUCTION_URL}/api/auth/callback/google
```

Perlakukan `OAUTH_PROXY_SECRET` sebagai credential: environment yang memegang secret tersebut dapat menyelesaikan login pada seluruh environment yang menerimanya. Jangan bagikan ke deployment yang menjalankan kode tidak tepercaya.

## Perintah

Semua perintah ada di `package.json` (`bun run <script>`). Jangan memakai `bunx` untuk script repo, karena `bunx` mencoba memasang paket dari npm.

| Script                                   | Fungsi                                                                           |
| ---------------------------------------- | -------------------------------------------------------------------------------- |
| `dev`                                    | custom server Next.js + WebSocket realtime chat lokal                            |
| `dev:next` / `build` / `start`           | Next.js polos (tanpa realtime lokal)                                             |
| `verify`                                 | lint + aturan repo + drift OpenAPI + typecheck + test (jalankan sebelum selesai) |
| `lint` / `format`                        | Biome check / check + write                                                      |
| `check:rules`                            | linter aturan proyek (`scripts/check-project-rules.ts`)                          |
| `check:openapi`                          | memastikan `docs/openapi.yaml` sinkron dengan generator                          |
| `check:db`                               | memastikan skema Drizzle = skema PostgreSQL yang aktif                           |
| `typecheck`                              | `next typegen` + `tsc --noEmit`                                                  |
| `test`                                   | Vitest                                                                           |
| `db:generate` / `db:migrate` / `db:seed` | migrasi & data demo                                                              |
| `openapi-gen`                            | generator kontrak OpenAPI (`docs/openapi.yaml`)                                  |
| `wilayah:sync`                           | perbarui snapshot provinsi/kabupaten-kota                                        |

## Peta aplikasi

| Route             | Peran                                                                  |
| ----------------- | ---------------------------------------------------------------------- |
| `/`               | beranda (PPR, cache komponen)                                          |
| `/explore`        | direktori + filter kategori/provinsi (PPR, paginasi server 12/halaman) |
| `/seniman/[slug]` | profil publik + ulasan (PPR)                                           |
| `/login`          | masuk Google + akun demo khusus development                            |
| `/register`       | pendaftaran Google (akun baru diarahkan ke `/onboarding`)              |
| `/onboarding`     | pemilihan role setelah akun berhasil dibuat                            |
| `/dashboard/*`    | area seniman: overview, panggung, layanan, ulasan, profiles (CSR)      |
| `/dashboard/chat` | kotak masuk seniman (CSR, realtime lokal)                              |
| `/pesan`          | kotak masuk pengguna + mulai chat dari profil seniman (CSR)            |
| `/accounts/*`     | area pengguna biasa: profil, ulasan (CSR)                              |
| `/api/*`          | route handler; kontrak di `docs/openapi.yaml`                          |

Struktur: `src/app` (routing), `src/features/<domain>` (domain: `schema.ts` Zod, `actions.ts`, `queries.ts`, `components/`, `lib/service.ts`), `src/lib` (db, auth, storage, config, utils), `src/components/ui` (wrapper Base UI), `src/proxy.ts` (proteksi route).

Domain database: `categories`, `artist_pages` (+`artist_gallery`, `artist_links`), `services` (+`service_images`), `reviews`, `conversations` (+`messages`). Status layanan `draft | active`; arsip ditandai `archived_at` tanpa menghapus data.

## Chat dan realtime

Data chat disimpan di tabel `conversations` dan `messages`. Semua mutasi lewat Route Handler di `src/app/api/conversations`: validasi Zod, cek akses peserta, commit ke database, lalu publish event realtime (best-effort; database tetap sumber kebenaran).

Transport dipilih otomatis berdasarkan `NODE_ENV` dengan kontrak event Zod yang sama (`src/features/chat/schema.ts`):

**Development** — WebSocket custom (`server.ts`), hanya aktif lewat `bun run dev`:

- Endpoint: `ws://localhost:3000/api/chat/ws`.
- Token akses singkat dibuat oleh `GET /api/chat/token` dan diverifikasi ulang tiap subscription.

**Production** — Ably (`@ably/pubsub-server` di server, `@ably/pubsub-device` di browser; wajib untuk akun berharga MAU), diaktifkan lewat env `ABLY_API_KEY`:

- Server publish ke channel `chat:conversation:{conversationId}`, event `message.created` (`src/features/chat/lib/ably.ts`).
- Client subscribe dengan token auth: `GET /api/chat/ably/token` membuat Ably TokenRequest (clientId = id user, capability hanya subscribe/presence pada `chat:conversation:*`).
- Koneksi dan renew token dikelola hook `useChatAblyRealtime`; `bun run dev:next` tanpa Ably tetap bisa dipakai, hanya tanpa realtime.

## Akun demo

## Akun demo

Seed idempotent membuat 14 profil seniman, 42 layanan, 28 ulasan, 4 kategori, 15 pengguna.

| Role   | Email                                              | Password            |
| ------ | -------------------------------------------------- | ------------------- |
| Artist | `seniman@arkon.local` … `seniman14@arkon.local`    | `SenimanDemo123!`   |
| User   | `pelanggan@arkon.local` … `pelanggan5@arkon.local` | `PelangganDemo123!` |

Login Google aktif di semua environment. Login email/password dan tombol akun demo hanya aktif di development (`/login`: tombol pengguna biasa → pelanggan).

## Login Google

Isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`, lalu daftarkan redirect URI OAuth berikut di Google Cloud Console:

```text
{BETTER_AUTH_URL}/api/auth/callback/google
```

Contoh lokal: `http://localhost:3000/api/auth/callback/google`. Nilai `BETTER_AUTH_URL` harus sama dengan origin aplikasi yang sedang digunakan. Login Google hanya masuk ke akun yang sudah terdaftar. Tombol **Daftar dengan Google** membuat akun terlebih dahulu; akun baru diarahkan ke `/onboarding` untuk memilih role. Role `artist` mengarah ke `/dashboard/panggung`, sedangkan role `user` mengarah ke `/explore`. Kolom `user.role` nullable: akun yang belum memilih role diarahkan ke `/onboarding` oleh `src/proxy.ts`, termasuk saat login.

## Keputusan yang tidak bisa dilint

Aturan yang bisa diautomasi sudah menjadi linter/test (`scripts/check-project-rules.ts`, `scripts/check-db-schema.ts`, `scripts/check-openapi-drift.ts`, test Vitest) dan tidak perlu ditulis ulang di mana pun. Yang tersisa hanya judgment:

1. Feature = konsep domain dengan tabel sendiri dan entitas di navigasi. Helper tidak dijadikan feature.
2. `lib/service.ts` hanya jika logika dipakai ≥2 entry point, branching >30 baris, atau transaksi multi-tabel. CRUD sederhana memakai query/action langsung.
3. Form ≤5 field memakai Server Action; form kompleks memakai React Hook Form + `zodResolver` dengan schema yang sama di server. Validasi tidak digandakan.
4. Mutasi list wajib `invalidateQueries` dengan key terkait. Publish realtime hanya setelah validasi + commit DB.
5. Objek R2 dihapus saat entitas dihapus/diganti; validasi key storage (prefix, MIME, ukuran) di server.
6. Kontrak publik berupa schema Zod turunan, bukan tipe Drizzle mentah; field sensitif di-omit.
7. Halaman publik server-streaming (Suspense + cache), dashboard/accounts CSR. Jangan campur.
8. `usePathname` tidak dipakai di komponen root layout saat `cacheComponents` aktif — prerender gagal (catatan di `src/components/layout/site-header-nav.tsx`).
9. Warna memakai semantic token `src/app/globals.css`; mockup desain ada di `public/*.dc.html`.
10. Field baru pada endpoint PATCH harus opsional agar client lama tidak rusak; endpoint yang memang full-replace memakai `PUT`.
11. Perilaku kondisional UI (field opsional yang ditampilkan hanya bila terisi) wajib punya test komponen (`*.test.tsx` + `// @vitest-environment jsdom`), bukan hanya test schema.
