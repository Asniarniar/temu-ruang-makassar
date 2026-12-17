import { Link, createFileRoute, useHydrated } from "@tanstack/react-router";
import { ArrowLeft, CalendarPlus, Check, MapPin, Maximize2, Phone, Star, Users } from "lucide-react";
import { useState } from "react";

import { BookingDialog } from "@/components/booking-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah } from "@/lib/format";
import { useCurrentUser, useStore } from "@/lib/store";
import type { Room } from "@/lib/types";
import { gambarTempat } from "@/lib/venue-images";

export const Route = createFileRoute("/tempat/$id")({
  head: () => ({
    meta: [
      { title: "Detail Tempat Pertemuan — TemuRuang Makassar" },
      {
        name: "description",
        content: "Lihat ruangan, kapasitas, fasilitas, harga per jam, dan pesan tempat pertemuan di Makassar.",
      },
      { property: "og:title", content: "Detail Tempat Pertemuan — TemuRuang Makassar" },
      {
        property: "og:description",
        content: "Lihat ruangan, kapasitas, fasilitas, harga per jam, dan pesan tempat pertemuan di Makassar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DetailTempat,
});

function DetailTempat() {
  const { id } = Route.useParams();
  const hydrated = useHydrated();
  const { venues, rooms } = useStore();
  const user = useCurrentUser();
  const [dipesan, setDipesan] = useState<Room | null>(null);

  const venue = venues.find((v) => v.id === id);

  if (!venue) {
    if (!hydrated) {
      return (
        <div className="container-page py-10">
          <Skeleton className="aspect-[21/9] w-full rounded-3xl" />
          <Skeleton className="mt-6 h-10 w-2/3" />
        </div>
      );
    }
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-3xl font-bold">Tempat tidak ditemukan</h1>
        <p className="mt-2 text-muted-foreground">Tempat ini mungkin sudah dihapus oleh pengelola.</p>
        <Button asChild className="mt-6">
          <Link to="/cari">Kembali ke daftar tempat</Link>
        </Button>
      </div>
    );
  }

  const milik = rooms.filter((r) => r.venueId === venue.id).sort((a, b) => a.kapasitas - b.kapasitas);

  return (
    <div className="container-page py-8">
      <Link
        to="/cari"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Semua tempat
      </Link>

      <div className="relative mt-4 overflow-hidden rounded-3xl bg-muted shadow-soft">
        <img
          src={gambarTempat(venue.gambar)}
          alt={`Suasana ruang pertemuan di ${venue.nama}`}
          width={1200}
          height={800}
          fetchPriority="high"
          className="aspect-[4/3] w-full object-cover sm:aspect-[21/9]"
        />
        <span className="absolute bottom-3 right-3 rounded-full bg-ink/80 px-3 py-1 text-xs text-ink-foreground">
          Foto ilustrasi
        </span>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-secondary px-3 py-1 font-semibold text-secondary-foreground">
              {venue.kategori}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold">
              <Star className="size-4 fill-sunset text-sunset" aria-hidden="true" />
              {venue.rating.toFixed(1)}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{venue.nama}</h1>
          <p className="mt-2 flex items-start gap-2 text-muted-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {venue.alamat}, Kec. {venue.kecamatan}, Makassar
          </p>
          <p className="mt-5 max-w-3xl leading-relaxed">{venue.deskripsi}</p>

          <h2 className="mt-10 text-2xl font-bold">Ruangan yang tersedia</h2>
          {milik.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground">
              Pengelola belum menambahkan ruangan untuk tempat ini.
            </p>
          ) : (
            <ul className="mt-5 grid gap-4">
              {milik.map((r) => (
                <li
                  key={r.id}
                  className="grid gap-4 rounded-2xl border bg-card p-5 shadow-soft sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">{r.tipe}</p>
                    <h3 className="mt-1 text-xl font-semibold">{r.nama}</h3>
                    <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="size-4" aria-hidden="true" />
                        {r.kapasitas.toLocaleString("id-ID")} orang
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Maximize2 className="size-4" aria-hidden="true" />
                        {r.luas.toLocaleString("id-ID")} m²
                      </span>
                    </p>
                    {r.fasilitas.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {r.fasilitas.map((f) => (
                          <li key={f} className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium">
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                    <p className="sm:text-right">
                      <span className="font-display text-xl font-bold">{formatRupiah(r.hargaPerJam)}</span>
                      <span className="text-sm text-muted-foreground"> /jam</span>
                    </p>
                    {!hydrated ? (
                      <Skeleton className="h-9 w-36" />
                    ) : !user ? (
                      <Button asChild>
                        <Link to="/masuk" search={{ redirect: `/tempat/${venue.id}` }}>
                          Masuk untuk memesan
                        </Link>
                      </Button>
                    ) : user.role === "client" ? (
                      <Button onClick={() => setDipesan(r)} aria-label={`Pesan ${r.nama}`}>
                        <CalendarPlus /> Pesan ruangan
                      </Button>
                    ) : (
                      <p className="max-w-40 text-right text-xs text-muted-foreground">
                        Pemesanan dilakukan dengan akun client.
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="h-fit space-y-6 rounded-2xl border bg-card p-6 shadow-soft lg:sticky lg:top-24">
          <div>
            <h2 className="text-lg font-semibold">Fasilitas tempat</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {venue.fasilitas.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="size-4 text-success" aria-hidden="true" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t pt-5">
            <h2 className="text-lg font-semibold">Kontak pengelola</h2>
            <p className="mt-3 flex items-center gap-2 text-sm">
              <Phone className="size-4 text-muted-foreground" aria-hidden="true" /> {venue.telepon}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Jam pemesanan 07.00–22.00 WITA. Harga dan kontak adalah data contoh.
            </p>
          </div>
        </aside>
      </div>

      {dipesan && <BookingDialog room={dipesan} venue={venue} onClose={() => setDipesan(null)} />}
    </div>
  );
}
