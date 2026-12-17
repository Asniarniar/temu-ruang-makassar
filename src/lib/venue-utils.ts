import type { Room, Venue } from "./types";

export interface RingkasanTempat {
  jumlahRuangan: number;
  hargaMulai: number;
  kapasitasMaks: number;
}

export function ringkasTempat(venue: Venue, rooms: Room[]): RingkasanTempat {
  const milik = rooms.filter((r) => r.venueId === venue.id);
  return {
    jumlahRuangan: milik.length,
    hargaMulai: milik.reduce((m, r) => Math.min(m, r.hargaPerJam), Number.POSITIVE_INFINITY),
    kapasitasMaks: milik.reduce((m, r) => Math.max(m, r.kapasitas), 0),
  };
}

export interface FilterTempat {
  q?: string;
  kategori?: string;
  kecamatan?: string;
  kapasitas?: number;
  harga?: number;
  urut?: string;
}

/** Tempat lolos bila cocok dengan kata kunci dan punya ruangan yang memenuhi kapasitas serta anggaran. */
export function saringTempat(venues: Venue[], rooms: Room[], f: FilterTempat): Venue[] {
  const q = f.q?.trim().toLowerCase() ?? "";
  const hasil = venues.filter((v) => {
    if (f.kategori && v.kategori !== f.kategori) return false;
    if (f.kecamatan && v.kecamatan !== f.kecamatan) return false;
    const milik = rooms.filter((r) => r.venueId === v.id);
    if (q) {
      const teks = [v.nama, v.kategori, v.kecamatan, v.alamat, ...v.fasilitas, ...milik.map((r) => `${r.nama} ${r.tipe}`)]
        .join(" ")
        .toLowerCase();
      if (!q.split(/\s+/).every((kata) => teks.includes(kata))) return false;
    }
    if (f.kapasitas !== undefined || f.harga !== undefined) {
      const cocok = milik.some(
        (r) =>
          (f.kapasitas === undefined || r.kapasitas >= f.kapasitas) &&
          (f.harga === undefined || r.hargaPerJam <= f.harga),
      );
      if (!cocok) return false;
    }
    return true;
  });
  const ringkas = (v: Venue) => ringkasTempat(v, rooms);
  switch (f.urut) {
    case "harga":
      return hasil.sort((a, b) => ringkas(a).hargaMulai - ringkas(b).hargaMulai);
    case "kapasitas":
      return hasil.sort((a, b) => ringkas(b).kapasitasMaks - ringkas(a).kapasitasMaks);
    case "nama":
      return hasil.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
    default:
      return hasil.sort((a, b) => b.rating - a.rating);
  }
}
