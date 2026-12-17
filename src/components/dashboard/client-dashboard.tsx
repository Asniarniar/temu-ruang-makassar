import { Link } from "@tanstack/react-router";
import { CalendarCheck, CalendarClock, History, Search, Wallet } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { GalatForm, Konfirmasi, Kosong, Panel, StatCard } from "@/components/dashboard/shared";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { menahanJadwal, statusBerikutnya } from "@/lib/booking-rules";
import { formatRupiah, formatRupiahRingkas, formatTanggal, formatTanggalPanjang, hariIni } from "@/lib/format";
import { perbaruiProfil, ubahStatusPemesanan, useStore } from "@/lib/store";
import { STATUS_PEMESANAN, type Booking, type User } from "@/lib/types";

function TombolBatal({ b }: { b: Booking }) {
  if (!statusBerikutnya(b.status, "client").includes("Dibatalkan")) return null;
  return (
    <Konfirmasi
      pemicu={
        <Button variant="outline" size="sm" aria-label={`Batalkan ${b.kode}`}>
          Batalkan
        </Button>
      }
      judul={`Batalkan pemesanan ${b.kode}?`}
      isi={`${b.namaRuangan}, ${b.namaTempat} pada ${formatTanggalPanjang(b.tanggal)} pukul ${b.jamMulai}–${b.jamSelesai}. Pembatalan tidak dapat diurungkan.`}
      labelYa="Ya, batalkan"
      onYa={() => {
        const hasil = ubahStatusPemesanan(b.id, "Dibatalkan");
        if (hasil.ok) toast.success(`Pemesanan ${b.kode} dibatalkan.`);
        else toast.error(hasil.error);
      }}
    />
  );
}

function Profil({ user }: { user: User }) {
  const [f, setF] = useState({ nama: user.nama, telepon: user.telepon, instansi: user.instansi });
  const [galat, setGalat] = useState<string | null>(null);
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const hasil = perbaruiProfil(f);
    if (!hasil.ok) return setGalat(hasil.error);
    setGalat(null);
    toast.success("Profil diperbarui.");
  };
  return (
    <Panel judul="Profil saya" ket="Data ini dipakai pengelola untuk menghubungi Anda.">
      <form onSubmit={onSubmit} className="grid max-w-xl gap-4 p-5">
        <div className="grid gap-1.5">
          <Label htmlFor="p-nama">Nama lengkap</Label>
          <Input id="p-nama" required value={f.nama} onChange={(e) => setF((s) => ({ ...s, nama: e.target.value }))} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="p-email">Email</Label>
          <Input id="p-email" value={user.email} disabled />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="p-telepon">Nomor telepon</Label>
            <Input id="p-telepon" type="tel" required value={f.telepon} onChange={(e) => setF((s) => ({ ...s, telepon: e.target.value }))} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="p-instansi">Instansi</Label>
            <Input id="p-instansi" value={f.instansi} onChange={(e) => setF((s) => ({ ...s, instansi: e.target.value }))} />
          </div>
        </div>
        <GalatForm pesan={galat} />
        <Button type="submit" className="w-fit">
          Simpan profil
        </Button>
      </form>
    </Panel>
  );
}

export function ClientDashboard({ user, tab, keTab }: { user: User; tab: string; keTab: (t: string) => void }) {
  const { bookings } = useStore();
  const [status, setStatus] = useState("semua");
  const milik = useMemo(
    () => bookings.filter((b) => b.userId === user.id).sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [bookings, user.id],
  );
  const hari = hariIni();
  const mendatang = milik
    .filter((b) => menahanJadwal(b.status) && b.tanggal >= hari)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const belanja = milik
    .filter((b) => b.status === "Selesai" || b.status === "Dikonfirmasi")
    .reduce((t, b) => t + b.total, 0);
  const tampil = milik.filter((b) => status === "semua" || b.status === status);
  const aktif = ["ringkasan", "riwayat", "profil"].includes(tab) ? tab : "ringkasan";

  return (
    <Tabs value={aktif} onValueChange={keTab} className="gap-6">
      <TabsList className="h-auto w-full justify-start overflow-x-auto sm:w-fit">
        <TabsTrigger value="ringkasan">Ringkasan</TabsTrigger>
        <TabsTrigger value="riwayat">Riwayat pemesanan</TabsTrigger>
        <TabsTrigger value="profil">Profil</TabsTrigger>
      </TabsList>

      <TabsContent value="ringkasan" className="grid gap-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard ikon={Wallet} label="Total nilai pemesanan" nilai={formatRupiahRingkas(belanja)} ket="Dikonfirmasi + selesai" aksen />
          <StatCard ikon={History} label="Semua pemesanan" nilai={milik.length} />
          <StatCard ikon={CalendarClock} label="Menunggu konfirmasi" nilai={milik.filter((b) => b.status === "Menunggu").length} />
          <StatCard ikon={CalendarCheck} label="Acara mendatang" nilai={mendatang.length} />
        </div>
        <Panel
          judul="Acara mendatang"
          ket="Pemesanan aktif dengan tanggal terdekat."
          aksi={
            <Button asChild>
              <Link to="/cari">
                <Search /> Cari tempat
              </Link>
            </Button>
          }
        >
          {mendatang.length === 0 ? (
            <Kosong>Belum ada acara mendatang. Cari tempat untuk membuat pemesanan baru.</Kosong>
          ) : (
            <ul className="divide-y">
              {mendatang.map((b) => (
                <li key={b.id} className="grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {b.keperluan} <span className="font-mono text-xs text-muted-foreground">{b.kode}</span>
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {b.namaRuangan}, {b.namaTempat} · {formatTanggalPanjang(b.tanggal)}, {b.jamMulai}–{b.jamSelesai}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={b.status} />
                    <TombolBatal b={b} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </TabsContent>

      <TabsContent value="riwayat">
        <Panel
          judul="Riwayat pemesanan"
          ket={`${tampil.length} dari ${milik.length} pemesanan`}
          aksi={
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger aria-label="Filter status riwayat" className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua status</SelectItem>
                {STATUS_PEMESANAN.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        >
          {tampil.length === 0 ? (
            <Kosong>Belum ada pemesanan pada pilihan ini.</Kosong>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Acara</TableHead>
                  <TableHead>Tempat</TableHead>
                  <TableHead>Jadwal</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tampil.map((b) => (
                  <TableRow key={b.id} data-testid={`baris-${b.kode}`}>
                    <TableCell className="font-mono text-xs font-semibold">{b.kode}</TableCell>
                    <TableCell className="min-w-44">
                      <p className="font-medium">{b.keperluan}</p>
                      <p className="text-xs text-muted-foreground">{b.peserta.toLocaleString("id-ID")} orang</p>
                    </TableCell>
                    <TableCell className="min-w-44">
                      <p className="font-medium">{b.namaRuangan}</p>
                      <p className="text-xs text-muted-foreground">{b.namaTempat}</p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <p>{formatTanggal(b.tanggal)}</p>
                      <p className="text-xs text-muted-foreground">
                        {b.jamMulai}–{b.jamSelesai}
                      </p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right font-medium">{formatRupiah(b.total)}</TableCell>
                    <TableCell>
                      <StatusBadge status={b.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <TombolBatal b={b} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Panel>
      </TabsContent>

      <TabsContent value="profil">
        <Profil user={user} />
      </TabsContent>
    </Tabs>
  );
}
