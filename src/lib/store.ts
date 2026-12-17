import { useSyncExternalStore } from "react";
import { hitungTotal, statusBerikutnya, validasiPemesanan, menahanJadwal } from "./booking-rules";
import { hariIni } from "./format";
import { buatDataAwal } from "./seed";
import type { AppData, Booking, BookingStatus, Result, Room, User, Venue } from "./types";

const KUNCI_DATA = "temuruang:data:v1";
const KUNCI_SESI = "temuruang:sesi:v1";

export interface StoreState extends AppData {
  sessionUserId: string | null;
}

// Dipakai saat render di server dan saat hidrasi, agar keduanya identik.
const STATE_SERVER: StoreState = { ...buatDataAwal("2026-12-17"), sessionUserId: null };

let state: StoreState = STATE_SERVER;
let dimuat = false;
const pendengar = new Set<() => void>();

function dataSah(d: unknown): d is AppData {
  if (!d || typeof d !== "object") return false;
  const o = d as Record<string, unknown>;
  return ["users", "venues", "rooms", "bookings"].every((k) => Array.isArray(o[k]));
}

function bacaDariPenyimpanan(): StoreState {
  let data: AppData | null = null;
  try {
    const mentah = window.localStorage.getItem(KUNCI_DATA);
    const parsed: unknown = mentah ? JSON.parse(mentah) : null;
    if (dataSah(parsed)) data = parsed;
  } catch {
    data = null;
  }
  if (!data) {
    data = buatDataAwal(hariIni());
    try {
      window.localStorage.setItem(KUNCI_DATA, JSON.stringify(data));
    } catch {
      // penyimpanan penuh atau diblokir: data tetap berjalan di memori
    }
  }
  let sessionUserId: string | null = null;
  try {
    sessionUserId = window.localStorage.getItem(KUNCI_SESI);
  } catch {
    sessionUserId = null;
  }
  const pengguna = data.users.find((u) => u.id === sessionUserId);
  if (!pengguna || !pengguna.aktif) sessionUserId = null;
  return { ...data, sessionUserId };
}

function muat() {
  if (dimuat || typeof window === "undefined") return;
  dimuat = true;
  state = bacaDariPenyimpanan();
  window.addEventListener("storage", (e) => {
    if (e.key === KUNCI_DATA || e.key === KUNCI_SESI || e.key === null) {
      state = bacaDariPenyimpanan();
      pendengar.forEach((f) => f());
    }
  });
}

function simpan(berikut: StoreState) {
  state = berikut;
  try {
    const { sessionUserId, ...data } = berikut;
    window.localStorage.setItem(KUNCI_DATA, JSON.stringify(data));
    if (sessionUserId) window.localStorage.setItem(KUNCI_SESI, sessionUserId);
    else window.localStorage.removeItem(KUNCI_SESI);
  } catch {
    // abaikan: perubahan tetap berlaku selama halaman terbuka
  }
  pendengar.forEach((f) => f());
}

function subscribe(f: () => void) {
  pendengar.add(f);
  return () => {
    pendengar.delete(f);
  };
}
function getSnapshot(): StoreState {
  muat();
  return state;
}
function getServerSnapshot(): StoreState {
  return STATE_SERVER;
}

export function useStore(): StoreState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useCurrentUser(): User | null {
  const s = useStore();
  return s.users.find((u) => u.id === s.sessionUserId) ?? null;
}

const ok = <T,>(data: T): Result<T> => ({ ok: true, data });
const gagal = (error: string): { ok: false; error: string } => ({ ok: false, error });

function idBaru(awalan: string): string {
  return `${awalan}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

function penggunaSesi(): User | null {
  const s = getSnapshot();
  return s.users.find((u) => u.id === s.sessionUserId) ?? null;
}
function wajibAdmin(): string | null {
  return penggunaSesi()?.role === "admin" ? null : "Hanya admin yang dapat melakukan tindakan ini.";
}
const emailSah = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

function batalkanAktif(bookings: Booking[], cocok: (b: Booking) => boolean): Booking[] {
  return bookings.map((b) =>
    cocok(b) && menahanJadwal(b.status) ? { ...b, status: "Dibatalkan" as const } : b,
  );
}

// ---------- Akun ----------

export function masuk(email: string, password: string): Result<User> {
  const s = getSnapshot();
  const u = s.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u || u.password !== password) return gagal("Email atau kata sandi salah.");
  if (!u.aktif) return gagal("Akun Anda dinonaktifkan. Hubungi admin TemuRuang.");
  simpan({ ...s, sessionUserId: u.id });
  return ok(u);
}

export function keluar() {
  simpan({ ...getSnapshot(), sessionUserId: null });
}

export interface DataAkun {
  nama: string;
  email: string;
  password: string;
  telepon: string;
  instansi: string;
}

function periksaAkun(d: DataAkun, users: User[], kecualiId?: string): string | null {
  if (d.nama.trim().length < 3) return "Nama lengkap minimal 3 karakter.";
  if (!emailSah(d.email.trim())) return "Format email tidak valid.";
  if (d.password.length < 6) return "Kata sandi minimal 6 karakter.";
  if (d.telepon.trim().length < 8) return "Nomor telepon tidak valid.";
  const dipakai = users.some(
    (u) => u.id !== kecualiId && u.email.toLowerCase() === d.email.trim().toLowerCase(),
  );
  return dipakai ? "Email sudah terdaftar." : null;
}

export function daftar(d: DataAkun): Result<User> {
  const s = getSnapshot();
  const salah = periksaAkun(d, s.users);
  if (salah) return gagal(salah);
  const u: User = {
    id: idBaru("u"),
    nama: d.nama.trim(),
    email: d.email.trim().toLowerCase(),
    password: d.password,
    role: "client",
    telepon: d.telepon.trim(),
    instansi: d.instansi.trim() || "Perorangan",
    aktif: true,
    bergabung: hariIni(),
  };
  simpan({ ...s, users: [...s.users, u], sessionUserId: u.id });
  return ok(u);
}

export function perbaruiProfil(d: { nama: string; telepon: string; instansi: string }): Result {
  const s = getSnapshot();
  const saya = penggunaSesi();
  if (!saya) return gagal("Silakan masuk terlebih dahulu.");
  if (d.nama.trim().length < 3) return gagal("Nama lengkap minimal 3 karakter.");
  if (d.telepon.trim().length < 8) return gagal("Nomor telepon tidak valid.");
  simpan({
    ...s,
    users: s.users.map((u) =>
      u.id === saya.id
        ? { ...u, nama: d.nama.trim(), telepon: d.telepon.trim(), instansi: d.instansi.trim() }
        : u,
    ),
  });
  return ok(undefined);
}

// ---------- Client (admin) ----------

export function simpanClient(d: DataAkun, id?: string): Result {
  const tolak = wajibAdmin();
  if (tolak) return gagal(tolak);
  const s = getSnapshot();
  const salah = periksaAkun(d, s.users, id);
  if (salah) return gagal(salah);
  const isi = {
    nama: d.nama.trim(),
    email: d.email.trim().toLowerCase(),
    password: d.password,
    telepon: d.telepon.trim(),
    instansi: d.instansi.trim() || "Perorangan",
  };
  if (id) {
    simpan({ ...s, users: s.users.map((u) => (u.id === id ? { ...u, ...isi } : u)) });
  } else {
    const u: User = { id: idBaru("u"), ...isi, role: "client", aktif: true, bergabung: hariIni() };
    simpan({ ...s, users: [...s.users, u] });
  }
  return ok(undefined);
}

export function aturAktifClient(id: string, aktif: boolean): Result {
  const tolak = wajibAdmin();
  if (tolak) return gagal(tolak);
  const s = getSnapshot();
  simpan({ ...s, users: s.users.map((u) => (u.id === id && u.role === "client" ? { ...u, aktif } : u)) });
  return ok(undefined);
}

export function hapusClient(id: string): Result {
  const tolak = wajibAdmin();
  if (tolak) return gagal(tolak);
  const s = getSnapshot();
  simpan({
    ...s,
    users: s.users.filter((u) => !(u.id === id && u.role === "client")),
    bookings: batalkanAktif(s.bookings, (b) => b.userId === id),
  });
  return ok(undefined);
}

// ---------- Tempat & ruangan (admin) ----------

export type DataTempat = Omit<Venue, "id">;

function periksaTempat(d: DataTempat): string | null {
  if (d.nama.trim().length < 3) return "Nama tempat minimal 3 karakter.";
  if (!d.kecamatan.trim()) return "Isi kecamatan.";
  if (d.alamat.trim().length < 5) return "Isi alamat lengkap.";
  if (d.deskripsi.trim().length < 10) return "Deskripsi minimal 10 karakter.";
  if (!(d.rating >= 1 && d.rating <= 5)) return "Rating harus antara 1 dan 5.";
  return null;
}

export function simpanTempat(d: DataTempat, id?: string): Result {
  const tolak = wajibAdmin();
  if (tolak) return gagal(tolak);
  const salah = periksaTempat(d);
  if (salah) return gagal(salah);
  const s = getSnapshot();
  const isi = { ...d, nama: d.nama.trim(), alamat: d.alamat.trim(), deskripsi: d.deskripsi.trim() };
  if (id) {
    simpan({
      ...s,
      venues: s.venues.map((v) => (v.id === id ? { ...isi, id } : v)),
      bookings: s.bookings.map((b) => (b.venueId === id ? { ...b, namaTempat: isi.nama } : b)),
    });
  } else {
    simpan({ ...s, venues: [{ ...isi, id: idBaru("v") }, ...s.venues] });
  }
  return ok(undefined);
}

export function hapusTempat(id: string): Result {
  const tolak = wajibAdmin();
  if (tolak) return gagal(tolak);
  const s = getSnapshot();
  simpan({
    ...s,
    venues: s.venues.filter((v) => v.id !== id),
    rooms: s.rooms.filter((r) => r.venueId !== id),
    bookings: batalkanAktif(s.bookings, (b) => b.venueId === id),
  });
  return ok(undefined);
}

export type DataRuangan = Omit<Room, "id">;

export function simpanRuangan(d: DataRuangan, id?: string): Result {
  const tolak = wajibAdmin();
  if (tolak) return gagal(tolak);
  const s = getSnapshot();
  if (!s.venues.some((v) => v.id === d.venueId)) return gagal("Pilih tempat untuk ruangan ini.");
  if (d.nama.trim().length < 3) return gagal("Nama ruangan minimal 3 karakter.");
  if (!Number.isInteger(d.kapasitas) || d.kapasitas < 1) return gagal("Kapasitas minimal 1 orang.");
  if (!(d.hargaPerJam >= 0)) return gagal("Harga per jam tidak valid.");
  if (!(d.luas > 0)) return gagal("Luas ruangan tidak valid.");
  const isi = { ...d, nama: d.nama.trim() };
  if (id) {
    simpan({
      ...s,
      rooms: s.rooms.map((r) => (r.id === id ? { ...isi, id } : r)),
      bookings: s.bookings.map((b) => (b.roomId === id ? { ...b, namaRuangan: isi.nama } : b)),
    });
  } else {
    simpan({ ...s, rooms: [{ ...isi, id: idBaru("r") }, ...s.rooms] });
  }
  return ok(undefined);
}

export function hapusRuangan(id: string): Result {
  const tolak = wajibAdmin();
  if (tolak) return gagal(tolak);
  const s = getSnapshot();
  simpan({
    ...s,
    rooms: s.rooms.filter((r) => r.id !== id),
    bookings: batalkanAktif(s.bookings, (b) => b.roomId === id),
  });
  return ok(undefined);
}

// ---------- Pemesanan ----------

export interface DataPemesanan {
  roomId: string;
  tanggal: string;
  jamMulai: string;
  jamSelesai: string;
  peserta: number;
  keperluan: string;
  catatan: string;
}

export function buatPemesanan(d: DataPemesanan): Result<Booking> {
  const s = getSnapshot();
  const saya = penggunaSesi();
  if (!saya) return gagal("Silakan masuk untuk memesan.");
  if (saya.role !== "client") return gagal("Pemesanan hanya dapat dibuat oleh akun client.");
  const room = s.rooms.find((r) => r.id === d.roomId);
  const venue = s.venues.find((v) => v.id === room?.venueId);
  if (!room || !venue) return gagal("Ruangan tidak ditemukan.");
  const salah = validasiPemesanan({ room, ...d }, s.bookings, hariIni());
  if (salah) return gagal(salah);
  const nomor = s.bookings.reduce((m, b) => Math.max(m, Number(b.kode.replace(/\D/g, "")) || 0), 1000);
  const b: Booking = {
    id: idBaru("b"),
    kode: `TRM-${nomor + 1}`,
    userId: saya.id,
    venueId: venue.id,
    roomId: room.id,
    namaTempat: venue.nama,
    namaRuangan: room.nama,
    namaPemesan: saya.nama,
    tanggal: d.tanggal,
    jamMulai: d.jamMulai,
    jamSelesai: d.jamSelesai,
    peserta: d.peserta,
    keperluan: d.keperluan.trim(),
    catatan: d.catatan.trim(),
    total: hitungTotal(room.hargaPerJam, d.jamMulai, d.jamSelesai),
    status: "Menunggu",
    dibuat: hariIni(),
  };
  simpan({ ...s, bookings: [b, ...s.bookings] });
  return ok(b);
}

export function ubahStatusPemesanan(id: string, status: BookingStatus): Result {
  const s = getSnapshot();
  const saya = penggunaSesi();
  if (!saya) return gagal("Silakan masuk terlebih dahulu.");
  const b = s.bookings.find((x) => x.id === id);
  if (!b) return gagal("Pemesanan tidak ditemukan.");
  if (saya.role === "client" && b.userId !== saya.id) return gagal("Ini bukan pemesanan Anda.");
  if (!statusBerikutnya(b.status, saya.role).includes(status))
    return gagal(`Pemesanan berstatus ${b.status} tidak dapat diubah menjadi ${status}.`);
  simpan({ ...s, bookings: s.bookings.map((x) => (x.id === id ? { ...x, status } : x)) });
  return ok(undefined);
}

export function resetData(): Result {
  const tolak = wajibAdmin();
  if (tolak) return gagal(tolak);
  const s = getSnapshot();
  simpan({ ...buatDataAwal(hariIni()), sessionUserId: s.sessionUserId });
  return ok(undefined);
}
