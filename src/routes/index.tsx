import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  GraduationCap,
  Hotel,
  Landmark,
  Lightbulb,
  Search,
  ShieldCheck,
  Cpu,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VenueCard } from "@/components/venue-card";
import { useStore } from "@/lib/store";
import { KATEGORI_TEMPAT, type KategoriTempat } from "@/lib/types";
import { gambarTempat } from "@/lib/venue-images";

const deskripsi =
  "Temukan dan pesan ruang rapat, ballroom, auditorium, dan ruang kreatif di Kota Makassar. Bandingkan kapasitas dan harga, lalu pesan langsung.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TemuRuang Makassar — Cari & Pesan Tempat Pertemuan" },
      { name: "description", content: deskripsi },
      { property: "og:title", content: "TemuRuang Makassar — Cari & Pesan Tempat Pertemuan" },
      { property: "og:description", content: deskripsi },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Beranda,
});

const ikonKategori: Record<KategoriTempat, typeof Hotel> = {
  Hotel: Hotel,
  "Creative Hub": Lightbulb,
  "Coworking & Tech Hub": Cpu,
  "Convention Center": Landmark,
  Kampus: GraduationCap,
};

const skala = [
  { label: "Rapat kecil", ket: "hingga 30 orang", kapasitas: 10 },
  { label: "Pelatihan & workshop", ket: "50–150 orang", kapasitas: 50 },
  { label: "Seminar", ket: "200–500 orang", kapasitas: 200 },
  { label: "Acara besar", ket: "1.000 orang lebih", kapasitas: 1000 },
];

const langkah = [
  {
    ikon: Search,
    judul: "Cari tempat",
    isi: "Saring berdasarkan kategori, kecamatan, kapasitas, dan anggaran per jam.",
  },
  {
    ikon: Building2,
    judul: "Bandingkan ruangan",
    isi: "Lihat fasilitas, luas, kapasitas, serta jadwal yang sudah terisi di tiap ruangan.",
  },
  {
    ikon: CalendarCheck,
    judul: "Pesan & pantau",
    isi: "Kirim pemesanan, lalu pantau statusnya sampai dikonfirmasi lewat dashboard.",
  },
];

function Beranda() {
  const { venues, rooms } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [kapasitas, setKapasitas] = useState("semua");

  const rekomendasi = [...venues]
    .sort((a, b) => Number(b.unggulan) - Number(a.unggulan) || b.rating - a.rating)
    .slice(0, 6);
  const kolase = rekomendasi.slice(0, 3);
  const kecamatan = new Set(venues.map((v) => v.kecamatan)).size;

  const onCari = (e: FormEvent) => {
    e.preventDefault();
    void navigate({
      to: "/cari",
      search: {
        ...(q.trim() ? { q: q.trim() } : {}),
        ...(kapasitas !== "semua" ? { kapasitas: Number(kapasitas) } : {}),
      },
    });
  };

  return (
    <>
      <section className="bg-hero text-ink-foreground">
        <div className="container-page grid gap-12 py-14 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/20 bg-ink-foreground/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
              <span className="size-1.5 rounded-full bg-sunset" aria-hidden="true" />
              Kota Makassar
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
              Ruang pertemuan yang pas,{" "}
              <span className="bg-sunset-gradient bg-clip-text text-transparent">tanpa keliling kota.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-foreground/80 sm:text-lg">
              Dari boardroom di Sudirman sampai ballroom di Pettarani dan ruang kreatif di Losari.
              Bandingkan kapasitas dan harga, lalu pesan dalam beberapa langkah.
            </p>

            <form
              onSubmit={onCari}
              className="mt-8 grid gap-2 rounded-2xl bg-background p-2 text-foreground shadow-lift sm:grid-cols-[1fr_11rem_auto]"
            >
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  aria-label="Cari nama tempat atau lokasi"
                  placeholder="Nama tempat, kecamatan, atau fasilitas"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="h-12 border-0 pl-9 shadow-none focus-visible:ring-0"
                />
              </div>
              <Select value={kapasitas} onValueChange={setKapasitas}>
                <SelectTrigger aria-label="Kapasitas minimal" className="h-12 border-0 bg-muted shadow-none data-[size=default]:h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="semua">Semua kapasitas</SelectItem>
                  <SelectItem value="20">20+ orang</SelectItem>
                  <SelectItem value="50">50+ orang</SelectItem>
                  <SelectItem value="100">100+ orang</SelectItem>
                  <SelectItem value="300">300+ orang</SelectItem>
                  <SelectItem value="1000">1.000+ orang</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" size="lg" className="h-12 rounded-xl bg-sunset px-6 text-sunset-foreground hover:bg-sunset/90">
                <Search /> Cari tempat
              </Button>
            </form>

            <ul className="mt-8 grid max-w-md grid-cols-3 gap-4">
              {(
                [
                  [venues.length, "tempat"],
                  [rooms.length, "ruangan"],
                  [kecamatan, "kecamatan"],
                ] as const
              ).map(([n, l]) => (
                <li key={l}>
                  <span className="block font-display text-3xl font-bold">{n}</span>
                  <span className="text-sm text-ink-foreground/70">{l}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {kolase.map((v, i) => (
              <Link
                key={v.id}
                to="/tempat/$id"
                params={{ id: v.id }}
                className={
                  "group relative overflow-hidden rounded-2xl shadow-lift focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-sunset " +
                  (i === 0 ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]")
                }
              >
                <img
                  src={gambarTempat(v.gambar)}
                  alt={`Ruang pertemuan di ${v.nama}`}
                  width={1200}
                  height={800}
                  {...(i === 0 ? { fetchPriority: "high" as const } : {})}
                  className="size-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/90 to-transparent p-4 pt-10 text-sm font-semibold">
                  {v.nama}
                  <span className="block text-xs font-normal text-ink-foreground/75">Kec. {v.kecamatan}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14" aria-labelledby="judul-kategori">
        <h2 id="judul-kategori" className="text-2xl font-bold sm:text-3xl">
          Jelajahi menurut jenis tempat
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {KATEGORI_TEMPAT.map((k) => {
            const Ikon = ikonKategori[k];
            const jumlah = venues.filter((v) => v.kategori === k).length;
            return (
              <Link
                key={k}
                to="/cari"
                search={{ kategori: k }}
                className="group rounded-2xl border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-secondary text-secondary-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Ikon className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 font-semibold leading-tight">{k}</p>
                <p className="mt-1 text-sm text-muted-foreground">{jumlah} tempat</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-page pb-14" aria-labelledby="judul-rekomendasi">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="judul-rekomendasi" className="text-2xl font-bold sm:text-3xl">
              Rekomendasi tempat pertemuan
            </h2>
            <p className="mt-2 text-muted-foreground">
              Pilihan dengan penilaian tertinggi dari pengguna TemuRuang.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/cari">
              Lihat semua tempat <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rekomendasi.map((v) => (
            <VenueCard key={v.id} venue={v} rooms={rooms} />
          ))}
        </div>
      </section>

      <section className="bg-secondary/60 py-14" aria-labelledby="judul-skala">
        <div className="container-page">
          <h2 id="judul-skala" className="text-2xl font-bold sm:text-3xl">
            Cari menurut skala acara
          </h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {skala.map((s) => (
              <Link
                key={s.label}
                to="/cari"
                search={{ kapasitas: s.kapasitas }}
                className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-5 shadow-soft transition hover:border-primary/40 hover:shadow-lift"
              >
                <span>
                  <span className="block font-semibold">{s.label}</span>
                  <span className="block text-sm text-muted-foreground">{s.ket}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14" aria-labelledby="judul-cara">
        <h2 id="judul-cara" className="text-2xl font-bold sm:text-3xl">
          Cara memesan di TemuRuang
        </h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {langkah.map((l, i) => (
            <li key={l.judul} className="relative rounded-2xl border bg-card p-6 shadow-soft">
              <span className="font-display text-5xl font-bold text-secondary">0{i + 1}</span>
              <l.ikon className="absolute right-6 top-6 size-6 text-sunset" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold">{l.judul}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l.isi}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page">
        <div className="grid gap-6 rounded-3xl bg-hero p-8 text-ink-foreground sm:p-12 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Siap mengadakan pertemuan berikutnya?</h2>
            <p className="mt-3 max-w-xl text-ink-foreground/80">
              Buat akun client untuk memesan ruangan dan memantau riwayat pemesanan Anda. Pengelola
              masuk sebagai admin untuk mengatur tempat, ruangan, client, dan pemesanan.
            </p>
            <p className="mt-4 flex items-center gap-2 text-sm text-ink-foreground/70">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Akun demo Admin dan Client tersedia di halaman Masuk.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Button asChild size="lg" className="rounded-full bg-sunset text-sunset-foreground hover:bg-sunset/90">
              <Link to="/daftar">Daftar gratis</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-ink-foreground/30 bg-transparent text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
            >
              <Link to="/masuk">Coba akun demo</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
