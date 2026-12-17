export type Role = "admin" | "client";

export interface User {
  id: string;
  nama: string;
  email: string;
  password: string;
  role: Role;
  telepon: string;
  instansi: string;
  aktif: boolean;
  bergabung: string;
}

export const KATEGORI_TEMPAT = [
  "Hotel",
  "Creative Hub",
  "Coworking & Tech Hub",
  "Convention Center",
  "Kampus",
] as const;
export type KategoriTempat = (typeof KATEGORI_TEMPAT)[number];

export interface Venue {
  id: string;
  nama: string;
  kategori: KategoriTempat;
  kecamatan: string;
  alamat: string;
  deskripsi: string;
  fasilitas: string[];
  rating: number;
  telepon: string;
  gambar: string;
  unggulan: boolean;
}

export const TIPE_RUANGAN = [
  "Ballroom",
  "Ruang Rapat",
  "Ruang Seminar",
  "Auditorium",
  "Ruang Kelas",
  "Ruang Kreatif",
  "Coworking",
] as const;
export type TipeRuangan = (typeof TIPE_RUANGAN)[number];

export interface Room {
  id: string;
  venueId: string;
  nama: string;
  tipe: TipeRuangan;
  kapasitas: number;
  hargaPerJam: number;
  luas: number;
  fasilitas: string[];
}

export const STATUS_PEMESANAN = [
  "Menunggu",
  "Dikonfirmasi",
  "Selesai",
  "Dibatalkan",
  "Ditolak",
] as const;
export type BookingStatus = (typeof STATUS_PEMESANAN)[number];

export interface Booking {
  id: string;
  kode: string;
  userId: string;
  venueId: string;
  roomId: string;
  namaTempat: string;
  namaRuangan: string;
  namaPemesan: string;
  tanggal: string;
  jamMulai: string;
  jamSelesai: string;
  peserta: number;
  keperluan: string;
  catatan: string;
  total: number;
  status: BookingStatus;
  dibuat: string;
}

export interface AppData {
  users: User[];
  venues: Venue[];
  rooms: Room[];
  bookings: Booking[];
}

export type Result<T = undefined> = { ok: true; data: T } | { ok: false; error: string };
