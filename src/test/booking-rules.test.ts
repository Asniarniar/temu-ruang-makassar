import { describe, expect, it } from "vitest";

import { cariBentrok, hitungTotal, statusBerikutnya, validasiPemesanan } from "@/lib/booking-rules";
import { buatDataAwal } from "@/lib/seed";
import { saringTempat } from "@/lib/venue-utils";
import type { Booking, Room } from "@/lib/types";

const room: Room = {
  id: "r-x",
  venueId: "v-x",
  nama: "Ruang Uji",
  tipe: "Ruang Rapat",
  kapasitas: 30,
  hargaPerJam: 500_000,
  luas: 50,
  fasilitas: [],
};

const pesanan = (over: Partial<Booking>): Booking => ({
  id: "b-1",
  kode: "TRM-1",
  userId: "u-1",
  venueId: "v-x",
  roomId: "r-x",
  namaTempat: "",
  namaRuangan: "",
  namaPemesan: "",
  tanggal: "2027-01-10",
  jamMulai: "09:00",
  jamSelesai: "12:00",
  peserta: 10,
  keperluan: "Rapat",
  catatan: "",
  total: 0,
  status: "Dikonfirmasi",
  dibuat: "2027-01-01",
  ...over,
});

const minta = (over: Partial<Parameters<typeof validasiPemesanan>[0]> = {}) => ({
  room,
  tanggal: "2027-01-10",
  jamMulai: "13:00",
  jamSelesai: "15:00",
  peserta: 20,
  keperluan: "Rapat kerja",
  ...over,
});

describe("aturan pemesanan", () => {
  it("total = harga per jam x durasi", () => {
    expect(hitungTotal(500_000, "09:00", "12:00")).toBe(1_500_000);
  });

  it("menolak jadwal yang bertumpuk pada ruangan dan tanggal yang sama", () => {
    const ada = [pesanan({})];
    expect(cariBentrok(ada, "r-x", "2027-01-10", "11:00", "13:00")).toBeDefined();
    expect(cariBentrok(ada, "r-x", "2027-01-10", "12:00", "14:00")).toBeUndefined();
    expect(cariBentrok(ada, "r-x", "2027-01-11", "09:00", "12:00")).toBeUndefined();
    expect(validasiPemesanan(minta({ jamMulai: "10:00", jamSelesai: "11:00" }), ada, "2027-01-01")).toMatch(
      /sudah dipesan/,
    );
  });

  it("pemesanan yang dibatalkan atau ditolak tidak menahan jadwal", () => {
    const ada = [pesanan({ status: "Dibatalkan" }), pesanan({ id: "b-2", status: "Ditolak" })];
    expect(cariBentrok(ada, "r-x", "2027-01-10", "09:00", "12:00")).toBeUndefined();
  });

  it("menolak peserta di atas kapasitas, tanggal lewat, dan jam terbalik", () => {
    expect(validasiPemesanan(minta({ peserta: 31 }), [], "2027-01-01")).toMatch(/kapasitas/);
    expect(validasiPemesanan(minta({ tanggal: "2026-12-31" }), [], "2027-01-01")).toMatch(/lewat/);
    expect(validasiPemesanan(minta({ jamMulai: "15:00", jamSelesai: "13:00" }), [], "2027-01-01")).toMatch(
      /Jam selesai/,
    );
    expect(validasiPemesanan(minta(), [], "2027-01-01")).toBeNull();
  });

  it("client hanya boleh membatalkan; status akhir tidak bisa diubah", () => {
    expect(statusBerikutnya("Menunggu", "admin")).toEqual(["Dikonfirmasi", "Ditolak", "Dibatalkan"]);
    expect(statusBerikutnya("Menunggu", "client")).toEqual(["Dibatalkan"]);
    expect(statusBerikutnya("Dikonfirmasi", "admin")).toEqual(["Selesai", "Dibatalkan"]);
    expect(statusBerikutnya("Selesai", "admin")).toEqual([]);
    expect(statusBerikutnya("Ditolak", "client")).toEqual([]);
  });
});

describe("data contoh", () => {
  const data = buatDataAwal("2026-12-17");

  it("memenuhi jumlah minimal: 15 tempat, 20 ruangan, 10 client, 20 pemesanan", () => {
    expect(data.venues.length).toBeGreaterThanOrEqual(15);
    expect(data.rooms.length).toBeGreaterThanOrEqual(20);
    expect(data.users.filter((u) => u.role === "client").length).toBeGreaterThanOrEqual(10);
    expect(data.users.filter((u) => u.role === "admin").length).toBe(1);
    expect(data.bookings.length).toBeGreaterThanOrEqual(20);
  });

  it("tidak memuat pemesanan yang melanggar kapasitas atau saling bentrok", () => {
    for (const b of data.bookings) {
      const r = data.rooms.find((x) => x.id === b.roomId);
      expect(r).toBeDefined();
      expect(b.peserta).toBeLessThanOrEqual(r?.kapasitas ?? 0);
      expect(cariBentrok(data.bookings, b.roomId, b.tanggal, b.jamMulai, b.jamSelesai, b.id)).toBeUndefined();
    }
  });

  it("filter kapasitas dan anggaran hanya meloloskan tempat dengan ruangan yang memenuhi keduanya", () => {
    const hasil = saringTempat(data.venues, data.rooms, { kapasitas: 1000, harga: 6_000_000 });
    expect(hasil.map((v) => v.id)).toEqual(["v-grandpalace"]);
    expect(saringTempat(data.venues, data.rooms, { q: "losari creative" }).map((v) => v.id)).toEqual([
      "v-mch-losari",
    ]);
  });
});
