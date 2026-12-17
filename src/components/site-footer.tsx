import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-ink text-ink-foreground">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo terang />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-foreground/70">
            Sistem informasi pencarian dan pemesanan tempat pertemuan di Kota Makassar. Dari ruang
            rapat kecil sampai ballroom ribuan orang.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Jelajahi</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-foreground/70">
            <li>
              <Link to="/" className="hover:text-ink-foreground">
                Beranda
              </Link>
            </li>
            <li>
              <Link to="/cari" className="hover:text-ink-foreground">
                Cari Tempat
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-ink-foreground">
                Dashboard
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Akun</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-foreground/70">
            <li>
              <Link to="/masuk" className="hover:text-ink-foreground">
                Masuk
              </Link>
            </li>
            <li>
              <Link to="/daftar" className="hover:text-ink-foreground">
                Daftar sebagai client
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10">
        <p className="container-page py-5 text-xs text-ink-foreground/60">
          © 2026 TemuRuang Makassar. Foto bersifat ilustrasi; harga, kontak, dan jadwal adalah data
          contoh untuk demonstrasi.
        </p>
      </div>
    </footer>
  );
}
