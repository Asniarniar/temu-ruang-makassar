import type { Booking, BookingStatus, Role, Room } from "./types";

export const JAM_BUKA = 7;
export const JAM_TUTUP = 22;

/** Pilihan jam dari 07:00 sampai 22:00. */
export const PILIHAN_JAM: string[] = Array.from({ length: JAM_TUTUP - JAM_BUKA + 1 }, (_, i) =>
  `${String(JAM_BUKA + i).padStart(2, "0")}:00`,
);

function keMenit(jam: string): number {
  const [h, m] = jam.split(":");
  return Number(h ?? 0) * 60 + Number(m ?? 0);
}

export function durasiJam(jamMulai: string, jamSelesai: string): number {
  return (keMenit(jamSelesai) - keMenit(jamMulai)) / 60;
}

/** Total biaya = harga per jam x durasi (jam). */
export function hitungTotal(hargaPerJam: number, jamMulai: string, jamSelesai: string): number {
  const d = durasiJam(jamMulai, jamSelesai);
  return d > 0 ? Math.round(hargaPerJam * d) : 0;
}

const STATUS_AKTIF: BookingStatus[] = ["Menunggu", "Dikonfirmasi"];

/** Pemesanan yang masih menahan jadwal ruangan. */
export function menahanJadwal(status: BookingStatus): boolean {
  return STATUS_AKTIF.includes(status);
}

export function cariBentrok(
  bookings: Booking[],
  roomId: string,
  tanggal: string,
  jamMulai: string,
  jamSelesai: string,
  kecualiId?: string,
): Booking | undefined {
  const a1 = keMenit(jamMulai);
  const a2 = keMenit(jamSelesai);
  return bookings.find(
    (b) =>
      b.id !== kecualiId &&
      b.roomId === roomId &&
      b.tanggal === tanggal &&
      menahanJadwal(b.status) &&
      a1 < keMenit(b.jamSelesai) &&
      keMenit(b.jamMulai) < a2,
  );
}

export interface PermintaanPemesanan {
  room: Room;
  tanggal: string;
  jamMulai: string;
  jamSelesai: string;
  peserta: number;
  keperluan: string;
}

/** Mengembalikan pesan kesalahan, atau null bila pemesanan sah. */
export function validasiPemesanan(
  p: PermintaanPemesanan,
  bookings: Booking[],
  hariIni: string,
): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.tanggal)) return "Pilih tanggal pemesanan.";
  if (p.tanggal < hariIni) return "Tanggal pemesanan tidak boleh sudah lewat.";
  if (!PILIHAN_JAM.includes(p.jamMulai) || !PILIHAN_JAM.includes(p.jamSelesai))
    return "Jam pemesanan harus antara 07:00 dan 22:00.";
  if (durasiJam(p.jamMulai, p.jamSelesai) < 1) return "Jam selesai harus setelah jam mulai.";
  if (!Number.isInteger(p.peserta) || p.peserta < 1) return "Jumlah peserta minimal 1 orang.";
  if (p.peserta > p.room.kapasitas)
    return `Jumlah peserta melebihi kapasitas ruangan (${p.room.kapasitas} orang).`;
  if (p.keperluan.trim().length < 3) return "Isi keperluan acara.";
  const bentrok = cariBentrok(bookings, p.room.id, p.tanggal, p.jamMulai, p.jamSelesai);
  if (bentrok)
    return `Ruangan sudah dipesan pada ${bentrok.jamMulai}–${bentrok.jamSelesai}. Pilih jam lain.`;
  return null;
}

const TRANSISI_ADMIN: Record<BookingStatus, BookingStatus[]> = {
  Menunggu: ["Dikonfirmasi", "Ditolak", "Dibatalkan"],
  Dikonfirmasi: ["Selesai", "Dibatalkan"],
  Selesai: [],
  Dibatalkan: [],
  Ditolak: [],
};

/** Status berikutnya yang boleh dipilih. Client hanya boleh membatalkan. */
export function statusBerikutnya(status: BookingStatus, role: Role): BookingStatus[] {
  const semua = TRANSISI_ADMIN[status];
  return role === "admin" ? semua : semua.filter((s) => s === "Dibatalkan");
}
