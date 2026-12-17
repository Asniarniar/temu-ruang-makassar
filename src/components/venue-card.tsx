import { Link } from "@tanstack/react-router";
import { MapPin, Star, Users, DoorOpen } from "lucide-react";

import { formatRupiahRingkas } from "@/lib/format";
import { gambarTempat } from "@/lib/venue-images";
import { ringkasTempat } from "@/lib/venue-utils";
import type { Room, Venue } from "@/lib/types";

export function VenueCard({
  venue,
  rooms,
  prioritas = false,
}: {
  venue: Venue;
  rooms: Room[];
  prioritas?: boolean;
}) {
  const r = ringkasTempat(venue, rooms);
  return (
    <Link
      to="/tempat/$id"
      params={{ id: venue.id }}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-muted">
        <img
          src={gambarTempat(venue.gambar)}
          alt={`Suasana ruang pertemuan di ${venue.nama}`}
          width={1200}
          height={800}
          loading={prioritas ? "eager" : "lazy"}
          className="size-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-background/95 px-3 py-1 text-xs font-semibold text-foreground shadow-soft">
          {venue.kategori}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 text-xs font-semibold text-ink-foreground">
          <Star className="size-3 fill-sunset text-sunset" aria-hidden="true" />
          {venue.rating.toFixed(1)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-foreground">{venue.nama}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Kec. {venue.kecamatan}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <DoorOpen className="size-3.5" aria-hidden="true" />
            {r.jumlahRuangan} ruangan
          </span>
          {r.jumlahRuangan > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" aria-hidden="true" />
              hingga {r.kapasitasMaks.toLocaleString("id-ID")} orang
            </span>
          )}
        </div>
        <div className="mt-auto flex items-end justify-between border-t pt-3">
          {r.jumlahRuangan > 0 ? (
            <p className="text-sm text-muted-foreground">
              Mulai{" "}
              <span className="font-display text-base font-bold text-foreground">
                {formatRupiahRingkas(r.hargaMulai)}
              </span>
              <span className="text-xs"> /jam</span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Belum ada ruangan</p>
          )}
          <span className="text-sm font-semibold text-primary group-hover:underline">Lihat detail</span>
        </div>
      </div>
    </Link>
  );
}
