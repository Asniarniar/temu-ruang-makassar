import { Building2, CalendarClock, DoorOpen, Users, Wallet } from "lucide-react";

import { ubahStatus } from "@/components/dashboard/admin-pemesanan";
import { Kosong, Panel, StatCard } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { formatRupiah, formatRupiahRingkas, formatTanggal } from "@/lib/format";
import { useStore } from "@/lib/store";
import { STATUS_PEMESANAN, type BookingStatus } from "@/lib/types";

const warna: Record<BookingStatus, string> = {
  Menunggu: "bg-warning",
  Dikonfirmasi: "bg-info",
  Selesai: "bg-success",
  Dibatalkan: "bg-muted-foreground/50",
  Ditolak: "bg-destructive",
};

export function AdminRingkasan({ keTab }: { keTab: (t: string) => void }) {
  const { venues, rooms, users, bookings } = useStore();
  const clients = users.filter((u) => u.role === "client");
  const menunggu = bookings
    .filter((b) => b.status === "Menunggu")
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const pendapatan = bookings
    .filter((b) => b.status === "Selesai" || b.status === "Dikonfirmasi")
    .reduce((t, b) => t + b.total, 0);
  const perStatus = STATUS_PEMESANAN.map((s) => ({
    status: s,
    jumlah: bookings.filter((b) => b.status === s).length,
  }));
  const terbanyak = Math.max(1, ...perStatus.map((p) => p.jumlah));
  const populer = venues
    .map((v) => ({ v, jumlah: bookings.filter((b) => b.venueId === v.id).length }))
    .filter((x) => x.jumlah > 0)
    .sort((a, b) => b.jumlah - a.jumlah)
    .slice(0, 5);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard ikon={Wallet} label="Nilai pemesanan" nilai={formatRupiahRingkas(pendapatan)} ket="Dikonfirmasi + selesai" aksen />
        <StatCard ikon={Building2} label="Tempat" nilai={venues.length} ket="terdaftar" />
        <StatCard ikon={DoorOpen} label="Ruangan" nilai={rooms.length} ket="siap dipesan" />
        <StatCard ikon={Users} label="Client" nilai={clients.length} ket={`${clients.filter((c) => c.aktif).length} aktif`} />
        <StatCard ikon={CalendarClock} label="Menunggu" nilai={menunggu.length} ket="perlu ditinjau" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel
          judul="Perlu ditinjau"
          ket="Pemesanan berstatus Menunggu, diurutkan dari tanggal terdekat."
          aksi={
            <Button variant="outline" size="sm" onClick={() => keTab("pemesanan")}>
              Semua pemesanan
            </Button>
          }
        >
          {menunggu.length === 0 ? (
            <Kosong>Semua pemesanan sudah ditinjau.</Kosong>
          ) : (
            <ul className="divide-y">
              {menunggu.slice(0, 6).map((b) => (
                <li key={b.id} className="grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {b.namaRuangan} <span className="text-muted-foreground">· {b.namaTempat}</span>
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {b.kode} · {b.namaPemesan} · {formatTanggal(b.tanggal)}, {b.jamMulai}–{b.jamSelesai} ·{" "}
                      {formatRupiah(b.total)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => ubahStatus(b, "Dikonfirmasi")} aria-label={`Konfirmasi ${b.kode}`}>
                      Konfirmasi
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => ubahStatus(b, "Ditolak")} aria-label={`Tolak ${b.kode}`}>
                      Tolak
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="grid gap-6">
          <Panel judul="Status pemesanan" ket={`${bookings.length} pemesanan tercatat`}>
            <ul className="grid gap-3 p-5">
              {perStatus.map((p) => (
                <li key={p.status} className="grid grid-cols-[7rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
                  <span className="text-muted-foreground">{p.status}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <span
                      className={`block h-full rounded-full ${warna[p.status]}`}
                      style={{ width: `${(p.jumlah / terbanyak) * 100}%` }}
                    />
                  </span>
                  <span className="text-right font-semibold tabular-nums">{p.jumlah}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel judul="Tempat paling sering dipesan">
            {populer.length === 0 ? (
              <Kosong>Belum ada pemesanan.</Kosong>
            ) : (
              <ol className="divide-y">
                {populer.map(({ v, jumlah }, i) => (
                  <li key={v.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 text-sm">
                    <span className="font-display font-bold text-muted-foreground">{i + 1}</span>
                    <span className="truncate font-medium">{v.nama}</span>
                    <span className="text-muted-foreground">{jumlah} pemesanan</span>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
