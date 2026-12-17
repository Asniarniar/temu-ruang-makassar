import { Link } from "@tanstack/react-router";
import { ExternalLink, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { GalatForm, Konfirmasi, Kosong, Panel } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { hapusTempat, simpanTempat, useStore } from "@/lib/store";
import { KATEGORI_TEMPAT, type KategoriTempat, type Venue } from "@/lib/types";
import { PILIHAN_GAMBAR, gambarTempat } from "@/lib/venue-images";
import { cn } from "@/lib/utils";

export const pisahKoma = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

function FormTempat({ venue, onTutup }: { venue: Venue | null; onTutup: () => void }) {
  const [f, setF] = useState({
    nama: venue?.nama ?? "",
    kategori: (venue?.kategori ?? "Hotel") as KategoriTempat,
    kecamatan: venue?.kecamatan ?? "",
    alamat: venue?.alamat ?? "",
    telepon: venue?.telepon ?? "",
    deskripsi: venue?.deskripsi ?? "",
    fasilitas: venue?.fasilitas.join(", ") ?? "Wi-Fi, Proyektor & Layar, AC",
    rating: String(venue?.rating ?? 4.5),
    gambar: venue?.gambar ?? "aswin",
    unggulan: venue?.unggulan ?? false,
  });
  const [galat, setGalat] = useState<string | null>(null);
  const isi = (k: "nama" | "kecamatan" | "alamat" | "telepon" | "deskripsi" | "fasilitas" | "rating") =>
    (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const hasil = simpanTempat(
      { ...f, rating: Number(f.rating.replace(",", ".")), fasilitas: pisahKoma(f.fasilitas) },
      venue?.id,
    );
    if (!hasil.ok) return setGalat(hasil.error);
    toast.success(venue ? "Tempat diperbarui." : "Tempat baru ditambahkan.");
    onTutup();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onTutup()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={onSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{venue ? "Ubah tempat" : "Tambah tempat"}</DialogTitle>
            <DialogDescription>Data ini tampil di halaman Cari Tempat dan detail tempat.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <div className="grid gap-1.5">
              <Label htmlFor="t-nama">Nama tempat</Label>
              <Input id="t-nama" required value={f.nama} onChange={isi("nama")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="t-kategori">Kategori</Label>
              <Select value={f.kategori} onValueChange={(v) => setF((s) => ({ ...s, kategori: v as KategoriTempat }))}>
                <SelectTrigger id="t-kategori" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {KATEGORI_TEMPAT.map((k) => (
                    <SelectItem key={k} value={k}>
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <div className="grid gap-1.5">
              <Label htmlFor="t-alamat">Alamat</Label>
              <Input id="t-alamat" required value={f.alamat} onChange={isi("alamat")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="t-kecamatan">Kecamatan</Label>
              <Input id="t-kecamatan" required value={f.kecamatan} onChange={isi("kecamatan")} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <div className="grid gap-1.5">
              <Label htmlFor="t-telepon">Telepon pengelola</Label>
              <Input id="t-telepon" value={f.telepon} onChange={isi("telepon")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="t-rating">Rating (1–5)</Label>
              <Input id="t-rating" type="number" step="0.1" min={1} max={5} required value={f.rating} onChange={isi("rating")} />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="t-deskripsi">Deskripsi</Label>
            <Textarea id="t-deskripsi" rows={3} required value={f.deskripsi} onChange={isi("deskripsi")} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="t-fasilitas">Fasilitas (pisahkan dengan koma)</Label>
            <Input id="t-fasilitas" value={f.fasilitas} onChange={isi("fasilitas")} />
          </div>
          <fieldset className="grid gap-2">
            <legend className="text-sm font-medium">Foto ilustrasi</legend>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {PILIHAN_GAMBAR.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  aria-label={`Pilih foto: ${g.label}`}
                  aria-pressed={f.gambar === g.key}
                  onClick={() => setF((s) => ({ ...s, gambar: g.key }))}
                  className={cn(
                    "overflow-hidden rounded-lg border-2 transition focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                    f.gambar === g.key ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
                  )}
                >
                  <img src={g.src} alt="" width={240} height={160} loading="lazy" className="aspect-[3/2] w-full object-cover" />
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex items-center justify-between gap-4 rounded-xl border p-3">
            <Label htmlFor="t-unggulan" className="grid gap-0.5">
              <span>Tampilkan sebagai rekomendasi</span>
              <span className="text-xs font-normal text-muted-foreground">Diutamakan di halaman Beranda.</span>
            </Label>
            <Switch id="t-unggulan" checked={f.unggulan} onCheckedChange={(v) => setF((s) => ({ ...s, unggulan: v }))} />
          </div>
          <GalatForm pesan={galat} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onTutup}>
              Batal
            </Button>
            <Button type="submit">Simpan tempat</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminTempat() {
  const { venues, rooms } = useStore();
  const [q, setQ] = useState("");
  const [form, setForm] = useState<{ venue: Venue | null } | null>(null);

  const daftar = useMemo(() => {
    const k = q.trim().toLowerCase();
    return venues.filter((v) => !k || [v.nama, v.kategori, v.kecamatan].join(" ").toLowerCase().includes(k));
  }, [venues, q]);

  return (
    <Panel
      judul="Kelola tempat"
      ket={`${daftar.length} dari ${venues.length} tempat`}
      aksi={
        <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-2 sm:w-auto">
          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input aria-label="Cari tempat" placeholder="Nama, kategori, kecamatan" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Button onClick={() => setForm({ venue: null })}>
            <Plus /> Tambah tempat
          </Button>
        </div>
      }
    >
      {daftar.length === 0 ? (
        <Kosong>Tidak ada tempat yang cocok.</Kosong>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tempat</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Kecamatan</TableHead>
              <TableHead className="text-right">Ruangan</TableHead>
              <TableHead className="text-right">Rating</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {daftar.map((v) => (
              <TableRow key={v.id}>
                <TableCell className="min-w-64">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                    <img src={gambarTempat(v.gambar)} alt="" width={96} height={64} loading="lazy" className="h-12 w-16 rounded-md object-cover" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{v.nama}</p>
                      {v.unggulan && <p className="text-xs font-medium text-accent-foreground">Rekomendasi</p>}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">{v.kategori}</TableCell>
                <TableCell className="whitespace-nowrap">{v.kecamatan}</TableCell>
                <TableCell className="text-right tabular-nums">{rooms.filter((r) => r.venueId === v.id).length}</TableCell>
                <TableCell className="text-right">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Star className="size-3.5 fill-sunset text-sunset" aria-hidden="true" />
                    {v.rating.toFixed(1)}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button asChild variant="ghost" size="icon">
                      <Link to="/tempat/$id" params={{ id: v.id }} aria-label={`Lihat halaman ${v.nama}`}>
                        <ExternalLink />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Ubah ${v.nama}`} onClick={() => setForm({ venue: v })}>
                      <Pencil />
                    </Button>
                    <Konfirmasi
                      pemicu={
                        <Button variant="ghost" size="icon" aria-label={`Hapus ${v.nama}`} className="text-destructive hover:text-destructive">
                          <Trash2 />
                        </Button>
                      }
                      judul={`Hapus ${v.nama}?`}
                      isi="Semua ruangan di tempat ini ikut terhapus dan pemesanan yang masih aktif dibatalkan. Riwayat pemesanan tetap tersimpan."
                      labelYa="Hapus tempat"
                      onYa={() => {
                        hapusTempat(v.id);
                        toast.success("Tempat dihapus.");
                      }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {form && <FormTempat key={form.venue?.id ?? "baru"} venue={form.venue} onTutup={() => setForm(null)} />}
    </Panel>
  );
}
