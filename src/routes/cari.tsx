import { createFileRoute } from "@tanstack/react-router";
import { SearchX, SlidersHorizontal, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VenueCard } from "@/components/venue-card";
import { useStore } from "@/lib/store";
import { KATEGORI_TEMPAT } from "@/lib/types";
import { saringTempat, type FilterTempat } from "@/lib/venue-utils";

const deskripsi =
  "Daftar tempat pertemuan di Makassar. Cari berdasarkan nama, kategori, kecamatan, kapasitas, dan harga per jam.";

const teks = (v: unknown) => (typeof v === "string" && v.trim() ? v : undefined);
const angka = (v: unknown) => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : Number.NaN;
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
};

export const Route = createFileRoute("/cari")({
  validateSearch: (s: Record<string, unknown>): FilterTempat => {
    const hasil: FilterTempat = {};
    const q = teks(s["q"]);
    const kategori = teks(s["kategori"]);
    const kecamatan = teks(s["kecamatan"]);
    const urut = teks(s["urut"]);
    const kapasitas = angka(s["kapasitas"]);
    const harga = angka(s["harga"]);
    if (q) hasil.q = q;
    if (kategori) hasil.kategori = kategori;
    if (kecamatan) hasil.kecamatan = kecamatan;
    if (urut) hasil.urut = urut;
    if (kapasitas) hasil.kapasitas = kapasitas;
    if (harga) hasil.harga = harga;
    return hasil;
  },
  head: () => ({
    meta: [
      { title: "Cari Tempat Pertemuan di Makassar — TemuRuang" },
      { name: "description", content: deskripsi },
      { property: "og:title", content: "Cari Tempat Pertemuan di Makassar — TemuRuang" },
      { property: "og:description", content: deskripsi },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CariTempat,
});

const SEMUA = "semua";
const pilihanHarga = [
  { v: "250000", l: "Hingga Rp 250 rb /jam" },
  { v: "500000", l: "Hingga Rp 500 rb /jam" },
  { v: "1000000", l: "Hingga Rp 1 jt /jam" },
  { v: "2500000", l: "Hingga Rp 2,5 jt /jam" },
  { v: "5000000", l: "Hingga Rp 5 jt /jam" },
];
const pilihanUrut = [
  { v: "rating", l: "Penilaian tertinggi" },
  { v: "harga", l: "Harga termurah" },
  { v: "kapasitas", l: "Kapasitas terbesar" },
  { v: "nama", l: "Nama A–Z" },
];

function CariTempat() {
  const filter = Route.useSearch();
  const navigate = Route.useNavigate();
  const { venues, rooms } = useStore();
  const [bukaFilter, setBukaFilter] = useState(false);

  const hasil = useMemo(() => saringTempat(venues, rooms, filter), [venues, rooms, filter]);
  const daftarKecamatan = useMemo(
    () => [...new Set(venues.map((v) => v.kecamatan))].sort((a, b) => a.localeCompare(b, "id")),
    [venues],
  );

  const atur = (ubah: Partial<Record<keyof FilterTempat, string | number | undefined>>) => {
    const berikut: Record<string, string | number> = {};
    for (const [k, v] of Object.entries({ ...filter, ...ubah })) {
      if (v !== undefined && v !== "") berikut[k] = v;
    }
    void navigate({ to: ".", search: berikut as FilterTempat, replace: true });
  };
  const aktif = Object.entries(filter).filter(([k]) => k !== "urut").length;

  return (
    <div className="container-page py-10">
      <header>
        <h1 className="text-3xl font-bold sm:text-4xl">Cari tempat pertemuan</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Saring tempat menurut kebutuhan acara Anda, lalu buka detail untuk melihat ruangan dan memesan.
        </p>
      </header>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Kata kunci pencarian"
            placeholder="Cari nama tempat, ruangan, kecamatan, atau fasilitas"
            value={filter.q ?? ""}
            onChange={(e) => atur({ q: e.target.value })}
            className="h-12 rounded-xl bg-card pl-10 text-base"
          />
        </div>
        <Button
          variant="outline"
          className="h-12 rounded-xl lg:hidden"
          aria-expanded={bukaFilter}
          onClick={() => setBukaFilter((b) => !b)}
        >
          <SlidersHorizontal /> Filter{aktif > 0 ? ` (${aktif})` : ""}
        </Button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside
          aria-label="Filter pencarian"
          className={`${bukaFilter ? "grid" : "hidden"} h-fit gap-4 rounded-2xl border bg-card p-5 shadow-soft lg:sticky lg:top-24 lg:grid`}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="f-kategori">Kategori</Label>
            <Select
              value={filter.kategori ?? SEMUA}
              onValueChange={(v) => atur({ kategori: v === SEMUA ? undefined : v })}
            >
              <SelectTrigger id="f-kategori" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SEMUA}>Semua kategori</SelectItem>
                {KATEGORI_TEMPAT.map((k) => (
                  <SelectItem key={k} value={k}>
                    {k}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="f-kecamatan">Kecamatan</Label>
            <Select
              value={filter.kecamatan ?? SEMUA}
              onValueChange={(v) => atur({ kecamatan: v === SEMUA ? undefined : v })}
            >
              <SelectTrigger id="f-kecamatan" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SEMUA}>Semua kecamatan</SelectItem>
                {daftarKecamatan.map((k) => (
                  <SelectItem key={k} value={k}>
                    {k}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="f-kapasitas">Kapasitas minimal (orang)</Label>
            <Input
              id="f-kapasitas"
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="mis. 100"
              value={filter.kapasitas ?? ""}
              onChange={(e) => atur({ kapasitas: e.target.value ? Number(e.target.value) : undefined })}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="f-harga">Anggaran per jam</Label>
            <Select
              value={filter.harga ? String(filter.harga) : SEMUA}
              onValueChange={(v) => atur({ harga: v === SEMUA ? undefined : Number(v) })}
            >
              <SelectTrigger id="f-harga" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SEMUA}>Semua harga</SelectItem>
                {pilihanHarga.map((p) => (
                  <SelectItem key={p.v} value={p.v}>
                    {p.l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="ghost"
            disabled={aktif === 0}
            onClick={() => void navigate({ to: ".", search: filter.urut ? { urut: filter.urut } : {}, replace: true })}
          >
            <X /> Hapus semua filter
          </Button>
        </aside>

        <section aria-label="Hasil pencarian">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              <strong className="font-semibold text-foreground">{hasil.length} tempat</strong> ditemukan
            </p>
            <Select value={filter.urut ?? "rating"} onValueChange={(v) => atur({ urut: v === "rating" ? undefined : v })}>
              <SelectTrigger aria-label="Urutkan hasil" className="w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pilihanUrut.map((p) => (
                  <SelectItem key={p.v} value={p.v}>
                    {p.l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {hasil.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed bg-card p-12 text-center">
              <SearchX className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-semibold">Tidak ada tempat yang cocok</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Coba kata kunci lain atau longgarkan filter kapasitas dan anggaran.
              </p>
              <Button className="mt-5" onClick={() => void navigate({ to: ".", search: {}, replace: true })}>
                Tampilkan semua tempat
              </Button>
            </div>
          ) : (
            <div className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {hasil.map((v, i) => (
                <VenueCard key={v.id} venue={v} rooms={rooms} prioritas={i < 3} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
