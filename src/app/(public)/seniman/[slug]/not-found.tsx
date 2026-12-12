import Link from "next/link";

export default function ArtistNotFound() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-20 text-center">
      <p className="text-sm font-medium text-ink-subtle">Profil tidak ditemukan</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">Seniman ini tidak tersedia</h1>
      <p className="mt-3 text-sm text-ink-muted">
        Profil mungkin belum dipublikasikan atau sudah dipindahkan.
      </p>
      <Link
        href="/#seniman"
        className="mt-6 inline-block rounded-md bg-inverse px-4 py-2.5 text-sm font-medium text-ink-inverse hover:bg-inverse"
      >
        Kembali ke daftar seniman
      </Link>
    </main>
  );
}
