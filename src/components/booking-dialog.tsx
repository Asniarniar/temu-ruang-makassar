import { Link } from "@tanstack/react-router";
import { CalendarCheck, CircleCheck, Clock } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PILIHAN_JAM, durasiJam, hitungTotal, menahanJadwal } from "@/lib/booking-rules";
import { formatRupiah, formatTanggalPanjang, hariIni, tambahHari } from "@/lib/format";
import { buatPemesanan, useStore } from "@/lib/store";
import type { Booking, Room, Venue } from "@/lib/types";

export function BookingDialog({
  room,
  venue,
  onClose,
}: {
  room: Room;
  venue: Venue;
  onClose: () => void;
}) {
  const { bookings } = useStore();
  const minTanggal = hariIni();
  const [tanggal, setTanggal] = useState(() => tambahHari(hariIni(), 1));
  const [jamMulai, setJamMulai] = useState("09:00");
  const [jamSelesai, setJamSelesai] = useState("12:00");
  const [peserta, setPeserta] = useState("");
  const [keperluan, setKeperluan] = useState("");
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<Booking | null>(null);

  const terisi = useMemo(
    () =>
      bookings
        .filter((b) => b.roomId === room.id && b.tanggal === tanggal && menahanJadwal(b.status))
        .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai)),
    [bookings, room.id, tanggal],
  );
  const durasi = durasiJam(jamMulai, jamSelesai);
  const total = hitungTotal(room.hargaPerJam, jamMulai, jamSelesai);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const hasil = buatPemesanan({
      roomId: room.id,
      tanggal,
      jamMulai,
      jamSelesai,
      peserta: Number(peserta),
      keperluan,
      catatan,
    });
    if (!hasil.ok) {
      setError(hasil.error);
      return;
    }
    setError(null);
    setBerhasil(hasil.data);
    toast.success(`Pemesanan ${hasil.data.kode} berhasil dikirim.`);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        {berhasil ? (
          <div className="py-4 text-center">
            <CircleCheck className="mx-auto size-14 text-success" aria-hidden="true" />
            <DialogHeader className="mt-4 sm:text-center">
              <DialogTitle className="text-2xl">Pemesanan terkirim</DialogTitle>
              <DialogDescription>
                Kode pemesanan <strong className="text-foreground">{berhasil.kode}</strong>. Admin akan
                meninjau dan mengonfirmasi pemesanan Anda.
              </DialogDescription>
            </DialogHeader>
            <dl className="mx-auto mt-6 max-w-sm space-y-2 rounded-xl border bg-muted/50 p-4 text-left text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Ruangan</dt>
                <dd className="text-right font-medium">{berhasil.namaRuangan}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Jadwal</dt>
                <dd className="text-right font-medium">
                  {formatTanggalPanjang(berhasil.tanggal)}, {berhasil.jamMulai}–{berhasil.jamSelesai}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Total</dt>
                <dd className="text-right font-semibold">{formatRupiah(berhasil.total)}</dd>
              </div>
            </dl>
            <DialogFooter className="mt-6 sm:justify-center">
              <Button variant="outline" onClick={onClose}>
                Tutup
              </Button>
              <Button asChild>
                <Link to="/dashboard" search={{ tab: "riwayat" }}>
                  Lihat riwayat pemesanan
                </Link>
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="grid gap-5">
            <DialogHeader>
              <DialogTitle className="text-2xl">Pesan {room.nama}</DialogTitle>
              <DialogDescription>
                {venue.nama} · kapasitas {room.kapasitas.toLocaleString("id-ID")} orang ·{" "}
                {formatRupiah(room.hargaPerJam)}/jam
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <Label htmlFor="pesan-tanggal">Tanggal</Label>
                <Input
                  id="pesan-tanggal"
                  type="date"
                  required
                  min={minTanggal}
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pesan-mulai">Jam mulai</Label>
                <Select value={jamMulai} onValueChange={setJamMulai}>
                  <SelectTrigger id="pesan-mulai">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PILIHAN_JAM.slice(0, -1).map((j) => (
                      <SelectItem key={j} value={j}>
                        {j}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pesan-selesai">Jam selesai</Label>
                <Select value={jamSelesai} onValueChange={setJamSelesai}>
                  <SelectTrigger id="pesan-selesai">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PILIHAN_JAM.slice(1).map((j) => (
                      <SelectItem key={j} value={j}>
                        {j}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="rounded-xl border bg-muted/50 p-3 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                Jadwal terisi pada tanggal ini
              </p>
              {terisi.length === 0 ? (
                <p className="mt-1 text-muted-foreground">Belum ada pemesanan. Semua jam tersedia.</p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {terisi.map((b) => (
                    <li
                      key={b.id}
                      className="rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium"
                    >
                      {b.jamMulai}–{b.jamSelesai}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
              <div className="grid gap-1.5">
                <Label htmlFor="pesan-peserta">Jumlah peserta</Label>
                <Input
                  id="pesan-peserta"
                  type="number"
                  inputMode="numeric"
                  required
                  min={1}
                  max={room.kapasitas}
                  placeholder={`Maks. ${room.kapasitas}`}
                  value={peserta}
                  onChange={(e) => setPeserta(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pesan-keperluan">Keperluan acara</Label>
                <Input
                  id="pesan-keperluan"
                  required
                  maxLength={120}
                  placeholder="mis. Rapat kerja tahunan"
                  value={keperluan}
                  onChange={(e) => setKeperluan(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="pesan-catatan">Catatan untuk pengelola (opsional)</Label>
              <Textarea
                id="pesan-catatan"
                rows={2}
                maxLength={300}
                placeholder="Tata ruang, kebutuhan alat, konsumsi, dan lainnya"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                {error}
              </p>
            )}

            <DialogFooter className="items-center gap-3 border-t pt-4 sm:justify-between">
              <div className="text-sm">
                <p className="text-muted-foreground">
                  Total {durasi > 0 ? `(${durasi} jam)` : ""}
                </p>
                <p className="font-display text-xl font-bold" data-testid="total-pemesanan">
                  {formatRupiah(total)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Batal
                </Button>
                <Button type="submit">
                  <CalendarCheck /> Kirim pemesanan
                </Button>
              </div>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
