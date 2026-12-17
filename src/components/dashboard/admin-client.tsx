import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { GalatForm, Konfirmasi, Kosong, Panel } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatTanggal } from "@/lib/format";
import { aturAktifClient, hapusClient, simpanClient, useStore } from "@/lib/store";
import type { User } from "@/lib/types";

function FormClient({ client, onTutup }: { client: User | null; onTutup: () => void }) {
  const [f, setF] = useState({
    nama: client?.nama ?? "",
    email: client?.email ?? "",
    telepon: client?.telepon ?? "",
    instansi: client?.instansi ?? "",
    password: client?.password ?? "",
  });
  const [galat, setGalat] = useState<string | null>(null);
  const isi = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const hasil = simpanClient(f, client?.id);
    if (!hasil.ok) return setGalat(hasil.error);
    toast.success(client ? "Data client diperbarui." : "Client baru ditambahkan.");
    onTutup();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onTutup()}>
      <DialogContent>
        <form onSubmit={onSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{client ? "Ubah client" : "Tambah client"}</DialogTitle>
            <DialogDescription>Client memakai email dan kata sandi ini untuk masuk.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor="c-nama">Nama lengkap</Label>
            <Input id="c-nama" required value={f.nama} onChange={isi("nama")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="c-email">Email</Label>
              <Input id="c-email" type="email" required value={f.email} onChange={isi("email")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="c-telepon">Nomor telepon</Label>
              <Input id="c-telepon" type="tel" required value={f.telepon} onChange={isi("telepon")} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="c-instansi">Instansi</Label>
              <Input id="c-instansi" value={f.instansi} onChange={isi("instansi")} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="c-sandi">Kata sandi</Label>
              <Input id="c-sandi" required minLength={6} value={f.password} onChange={isi("password")} />
            </div>
          </div>
          <GalatForm pesan={galat} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onTutup}>
              Batal
            </Button>
            <Button type="submit">Simpan client</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminClient() {
  const { users, bookings } = useStore();
  const [q, setQ] = useState("");
  const [form, setForm] = useState<{ client: User | null } | null>(null);

  const clients = useMemo(() => {
    const k = q.trim().toLowerCase();
    return users
      .filter((u) => u.role === "client")
      .filter((u) => !k || [u.nama, u.email, u.instansi, u.telepon].join(" ").toLowerCase().includes(k));
  }, [users, q]);

  return (
    <Panel
      judul="Kelola client"
      ket={`${clients.length} client`}
      aksi={
        <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-2 sm:w-auto">
          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input aria-label="Cari client" placeholder="Nama, email, instansi" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Button onClick={() => setForm({ client: null })}>
            <Plus /> Tambah client
          </Button>
        </div>
      }
    >
      {clients.length === 0 ? (
        <Kosong>Tidak ada client yang cocok.</Kosong>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Kontak</TableHead>
              <TableHead>Bergabung</TableHead>
              <TableHead className="text-right">Pemesanan</TableHead>
              <TableHead>Aktif</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="min-w-48">
                  <p className="font-medium">{c.nama}</p>
                  <p className="text-xs text-muted-foreground">{c.instansi}</p>
                </TableCell>
                <TableCell className="min-w-44">
                  <p>{c.email}</p>
                  <p className="text-xs text-muted-foreground">{c.telepon}</p>
                </TableCell>
                <TableCell className="whitespace-nowrap">{formatTanggal(c.bergabung)}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {bookings.filter((b) => b.userId === c.id).length}
                </TableCell>
                <TableCell>
                  <Switch
                    checked={c.aktif}
                    aria-label={`Akun ${c.nama} aktif`}
                    onCheckedChange={(v) => {
                      aturAktifClient(c.id, v);
                      toast.success(`${c.nama} ${v ? "diaktifkan" : "dinonaktifkan"}.`);
                    }}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Ubah ${c.nama}`} onClick={() => setForm({ client: c })}>
                      <Pencil />
                    </Button>
                    <Konfirmasi
                      pemicu={
                        <Button variant="ghost" size="icon" aria-label={`Hapus ${c.nama}`} className="text-destructive hover:text-destructive">
                          <Trash2 />
                        </Button>
                      }
                      judul={`Hapus ${c.nama}?`}
                      isi="Akun client dihapus dan pemesanan aktifnya dibatalkan. Riwayat pemesanan tetap tersimpan."
                      labelYa="Hapus client"
                      onYa={() => {
                        hapusClient(c.id);
                        toast.success("Client dihapus.");
                      }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {form && <FormClient key={form.client?.id ?? "baru"} client={form.client} onTutup={() => setForm(null)} />}
    </Panel>
  );
}
