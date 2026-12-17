import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Kosong, Panel } from "@/components/dashboard/shared";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { statusBerikutnya } from "@/lib/booking-rules";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { ubahStatusPemesanan, useStore } from "@/lib/store";
import { STATUS_PEMESANAN, type Booking, type BookingStatus } from "@/lib/types";

const kataKerja: Record<BookingStatus, string> = {
  Menunggu: "Kembalikan ke Menunggu",
  Dikonfirmasi: "Konfirmasi",
  Selesai: "Tandai selesai",
  Dibatalkan: "Batalkan",
  Ditolak: "Tolak",
};

export function ubahStatus(b: Booking, status: BookingStatus) {
  const hasil = ubahStatusPemesanan(b.id, status);
  if (hasil.ok) toast.success(`${b.kode} kini berstatus ${status}.`);
  else toast.error(hasil.error);
}

export function AksiStatus({ booking }: { booking: Booking }) {
  const pilihan = statusBerikutnya(booking.status, "admin");
  if (pilihan.length === 0) return <span className="text-xs text-muted-foreground">Final</span>;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`Ubah status ${booking.kode}`}>
          Ubah status <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{booking.kode}</DropdownMenuLabel>
        {pilihan.map((s) => (
          <DropdownMenuItem key={s} onSelect={() => ubahStatus(booking, s)}>
            {kataKerja[s]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AdminPemesanan() {
  const { bookings } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("semua");

  const daftar = useMemo(() => {
    const k = q.trim().toLowerCase();
    return bookings
      .filter((b) => status === "semua" || b.status === status)
      .filter(
        (b) =>
          !k ||
          [b.kode, b.namaPemesan, b.namaTempat, b.namaRuangan, b.keperluan].join(" ").toLowerCase().includes(k),
      )
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [bookings, q, status]);

  return (
    <Panel
      judul="Kelola pemesanan"
      ket={`${daftar.length} dari ${bookings.length} pemesanan`}
      aksi={
        <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-[16rem_11rem]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              aria-label="Cari pemesanan"
              placeholder="Kode, pemesan, atau tempat"
              className="pl-9"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger aria-label="Filter status pemesanan" className="w-full">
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
        </div>
      }
    >
      {daftar.length === 0 ? (
        <Kosong>Tidak ada pemesanan yang cocok.</Kosong>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Pemesan & acara</TableHead>
              <TableHead>Tempat</TableHead>
              <TableHead>Jadwal</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {daftar.map((b) => (
              <TableRow key={b.id} data-testid={`baris-${b.kode}`}>
                <TableCell className="font-mono text-xs font-semibold">{b.kode}</TableCell>
                <TableCell className="min-w-48">
                  <p className="font-medium">{b.namaPemesan}</p>
                  <p className="text-xs text-muted-foreground">
                    {b.keperluan} · {b.peserta.toLocaleString("id-ID")} orang
                  </p>
                  {b.catatan && <p className="mt-1 text-xs italic text-muted-foreground">“{b.catatan}”</p>}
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
                  <AksiStatus booking={b} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Panel>
  );
}
