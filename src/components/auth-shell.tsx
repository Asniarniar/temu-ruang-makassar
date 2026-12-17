import type { ReactNode } from "react";

export function AuthShell({ judul, ket, children }: { judul: string; ket: string; children: ReactNode }) {
  return (
    <div className="container-page grid gap-10 py-12 lg:grid-cols-2 lg:items-center lg:py-16">
      <div className="hidden rounded-3xl bg-hero p-10 text-ink-foreground lg:block">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ink-foreground/70">
          TemuRuang Makassar
        </p>
        <p className="mt-4 font-display text-4xl font-bold leading-tight">
          Satu akun untuk mencari, memesan, dan memantau ruang pertemuan.
        </p>
        <ul className="mt-8 space-y-3 text-sm text-ink-foreground/80">
          <li>• Client: cari tempat, pesan ruangan, lihat riwayat pemesanan.</li>
          <li>• Admin: kelola tempat, ruangan, client, dan status pemesanan.</li>
        </ul>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-3xl font-bold">{judul}</h1>
        <p className="mt-2 text-muted-foreground">{ket}</p>
        {children}
      </div>
    </div>
  );
}
