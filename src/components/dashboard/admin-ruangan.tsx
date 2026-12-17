import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { pisahKoma } from "@/components/dashboard/admin-tempat";
import { GalatForm, Konfirmasi, Kosong, Panel } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatRupiah } from "@/lib/format";
import { hapusRuangan, simpanRuangan, useStore } from "@/lib/store";
import { TIPE_RUANGAN, type Room, type TipeRuangan, type Venue } from "@/lib/types";

function FormRuangan({
  room,
  venues,
  venueAwal,
  onTutup,
}: {
  room: Room | null;
  venues: Venue[];
  venueAwal: string;
  onTutup: () => void;
}) {
  const [f, setF] = useState({
    venueId: room?.venueId ?? venueAwal,
    nama: room?.nama ?? "",
    tipe: (room?.tipe ?? "Ruang Rapat") as TipeRuangan,
    kapasitas: room ? String(room.kapasitas) : "",
    hargaPerJam: room ? String(room.hargaPerJam) : "",
    luas: room ? String(room.luas) : "",
    fasilitas: room?.fasilitas.join(", ") ?? "AC, Wi-Fi, Proyektor",
  });
  const [galat, setGalat] = useState<string | null>(null);
  const isi = (k: "nama" | "kapasitas" | "hargaPerJam" | "luas" | "fasilitas") =>
    (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const hasil = simpanRuangan(
      {
        venueId: f.venueId,
        nama: f.nama,
        tipe: f.tipe,
        kapasitas: Number(f.kapasitas),
        hargaPerJam: Number(f.hargaPerJam),
        luas: Number(f.luas),
        fasilitas: pisahKoma(f.fasilitas),
      },
      room?.id,
    );
    if (!hasil.ok) return setGalat(hasil.error);
    toast.success(room ? "Ruangan diperbarui." : "Ruangan baru ditambahkan.");
    onTutup();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onTutup()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto">
        <form onSubmit={onSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{room ? "Ubah ruangan" : "Tambah ruangan"}</DialogTitle>
            <DialogDescription>Harga dihitung per jam saat client memesan.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor="r-tempat">Tempat</Label>
            <Select value={f.venueId} onValueChange={(v) => setF((s) => ({ ...s, venueId: v }))}>
              <SelectTrigger id="r-tempat" className="w-full">
                <SelectValue placeholder="Pilih tempat" />
              </SelectTrigger>
              <SelectContent>
                {venues.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.nama}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <div className="grid gap-1.5">
              <Label htmlFor="r-nama">Nama ruangan</Label>
              <Input id="r-nama" required value={f.nama} onChange={isi("nama")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-tipe">Tipe</Label>
              <Select value={f.tipe} onValueChange={(v) => setF((s) => ({ ...s, tipe: v as TipeRuangan }))}>
                <SelectTrigger id="r-tipe" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPE_RUANGAN.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-1.5">
              <Label htmlFor="r-kapasitas">Kapasitas (orang)</Label>
              <Input id="r-kapasitas" type="number" min={1} required value={f.kapasitas} onChange={isi("kapasitas")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-luas">Luas (m²)</Label>
              <Input id="r-luas" type="number" min={1} required value={f.luas} onChange={isi("luas")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-harga">Harga per jam (Rp)</Label>
              <Input id="r-harga" type="number" min={0} step={1000} required value={f.hargaPerJam} onChange={isi("hargaPerJam")} />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="r-fasilitas">Fasilitas (pisahkan dengan koma)</Label>
            <Input id="r-fasilitas" value={f.fasilitas} onChange={isi("fasilitas")} />
          </div>
          <GalatForm pesan={galat} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onTutup}>
              Batal
            </Button>
            <Button type="submit">Simpan ruangan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminRuangan() {
  const { venues, rooms } = useStore();
  const [venueId, setVenueId] = useState("semua");
  const [form, setForm] = useState<{ room: Room | null } | null>(null);

  const daftar = useMemo(
    () => rooms.filter((r) => venueId === "semua" || r.venueId === venueId),
    [rooms, venueId],
  );
  const namaTempat = (id: string) => venues.find((v) => v.id === id)?.nama ?? "—";

  return (
    <Panel
      judul="Kelola ruangan"
      ket={`${daftar.length} dari ${rooms.length} ruangan`}
      aksi={
        <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-2 sm:w-auto">
          <Select value={venueId} onValueChange={setVenueId}>
            <SelectTrigger aria-label="Filter ruangan menurut tempat" className="w-full sm:w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua tempat</SelectItem>
              {venues.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.nama}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setForm({ room: null })} disabled={venues.length === 0}>
            <Plus /> Tambah ruangan
          </Button>
        </div>
      }
    >
      {daftar.length === 0 ? (
        <Kosong>Belum ada ruangan untuk pilihan ini.</Kosong>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ruangan</TableHead>
              <TableHead>Tempat</TableHead>
              <TableHead>Tipe</TableHead>
              <TableHead className="text-right">Kapasitas</TableHead>
              <TableHead className="text-right">Luas</TableHead>
              <TableHead className="text-right">Harga /jam</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {daftar.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="min-w-44 font-medium">{r.nama}</TableCell>
                <TableCell className="min-w-44 text-muted-foreground">{namaTempat(r.venueId)}</TableCell>
                <TableCell className="whitespace-nowrap">{r.tipe}</TableCell>
                <TableCell className="text-right tabular-nums">{r.kapasitas.toLocaleString("id-ID")}</TableCell>
                <TableCell className="whitespace-nowrap text-right tabular-nums">{r.luas.toLocaleString("id-ID")} m²</TableCell>
                <TableCell className="whitespace-nowrap text-right tabular-nums">{formatRupiah(r.hargaPerJam)}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Ubah ${r.nama}`} onClick={() => setForm({ room: r })}>
                      <Pencil />
                    </Button>
                    <Konfirmasi
                      pemicu={
                        <Button variant="ghost" size="icon" aria-label={`Hapus ${r.nama}`} className="text-destructive hover:text-destructive">
                          <Trash2 />
                        </Button>
                      }
                      judul={`Hapus ${r.nama}?`}
                      isi="Ruangan dihapus dan pemesanan yang masih aktif untuk ruangan ini dibatalkan."
                      labelYa="Hapus ruangan"
                      onYa={() => {
                        hapusRuangan(r.id);
                        toast.success("Ruangan dihapus.");
                      }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {form && (
        <FormRuangan
          key={form.room?.id ?? "baru"}
          room={form.room}
          venues={venues}
          venueAwal={venueId !== "semua" ? venueId : (venues[0]?.id ?? "")}
          onTutup={() => setForm(null)}
        />
      )}
    </Panel>
  );
}
