import { tambahHari } from "./format";
import { hitungTotal } from "./booking-rules";
import type { AppData, Booking, BookingStatus, Room, TipeRuangan, User, Venue } from "./types";

export const DEMO_ADMIN = { email: "admin@temuruang.id", password: "admin123" };
export const DEMO_CLIENT = { email: "client@temuruang.id", password: "client123" };

const venues: Venue[] = [
  {
    id: "v-claro",
    nama: "Claro Makassar",
    kategori: "Hotel",
    kecamatan: "Rappocini",
    alamat: "Jl. A. P. Pettarani No. 03, Rappocini",
    deskripsi:
      "Hotel bintang lima di poros Pettarani dengan ballroom berkapasitas ribuan orang. Langganan untuk wisuda, rapat kerja nasional, dan pameran berskala besar.",
    fasilitas: ["Wi-Fi", "Proyektor & Layar", "Sound System", "Katering", "Parkir Luas", "Musala", "AC"],
    rating: 4.7,
    telepon: "(0411) 833 888",
    gambar: "claro",
    unggulan: true,
  },
  {
    id: "v-aswin",
    nama: "Aswin Hotel & Spa",
    kategori: "Hotel",
    kecamatan: "Panakkukang",
    alamat: "Jl. Boulevard No. 9, Panakkukang",
    deskripsi:
      "Hotel bisnis di kawasan Boulevard dengan ruang rapat yang nyaman untuk pelatihan, sosialisasi, dan rapat koordinasi instansi.",
    fasilitas: ["Wi-Fi", "Proyektor & Layar", "Sound System", "Coffee Break", "Parkir", "AC"],
    rating: 4.3,
    telepon: "(0411) 425 888",
    gambar: "aswin",
    unggulan: false,
  },
  {
    id: "v-grandpalace",
    nama: "Grand Palace Hotel",
    kategori: "Hotel",
    kecamatan: "Wajo",
    alamat: "Jl. Tentara Pelajar No. 58–62, Wajo",
    deskripsi:
      "Hotel konvensi di pusat kota dengan aula besar tanpa tiang, cocok untuk seminar, resepsi, dan pertemuan organisasi.",
    fasilitas: ["Wi-Fi", "Proyektor & Layar", "Sound System", "Katering", "Panggung", "Parkir", "AC"],
    rating: 4.2,
    telepon: "(0411) 361 7777",
    gambar: "grand-palace",
    unggulan: false,
  },
  {
    id: "v-hyatt",
    nama: "Hyatt Place Makassar",
    kategori: "Hotel",
    kecamatan: "Ujung Pandang",
    alamat: "Jl. Jenderal Sudirman No. 31, Ujung Pandang",
    deskripsi:
      "Ruang pertemuan modern dengan pemandangan kota di jantung Makassar. Ideal untuk rapat direksi dan workshop skala kecil hingga menengah.",
    fasilitas: ["Wi-Fi Cepat", "Layar LED", "Video Conference", "Coffee Break", "Parkir", "AC"],
    rating: 4.6,
    telepon: "(0411) 369 1234",
    gambar: "hyatt-place",
    unggulan: true,
  },
  {
    id: "v-unhas",
    nama: "Hotel Unhas & Convention",
    kategori: "Kampus",
    kecamatan: "Tamalanrea",
    alamat: "Jl. Perintis Kemerdekaan Km. 10, Kampus Unhas Tamalanrea",
    deskripsi:
      "Berada di dalam kampus Universitas Hasanuddin. Pilihan utama untuk seminar akademik, konferensi ilmiah, dan pelatihan dosen maupun mahasiswa.",
    fasilitas: ["Wi-Fi", "Proyektor & Layar", "Sound System", "Podium", "Katering", "Parkir Luas", "Musala"],
    rating: 4.4,
    telepon: "(0411) 584 888",
    gambar: "hotel-unhas",
    unggulan: true,
  },
  {
    id: "v-swiss",
    nama: "Swiss-Belhotel Makassar",
    kategori: "Hotel",
    kecamatan: "Ujung Pandang",
    alamat: "Jl. Ujung Pandang No. 8, Ujung Pandang",
    deskripsi:
      "Menghadap Selat Makassar dan dekat Benteng Rotterdam. Ruang pertemuan dengan pemandangan laut untuk rapat dan gathering yang berkesan.",
    fasilitas: ["Wi-Fi", "Proyektor & Layar", "Sound System", "Coffee Break", "Pemandangan Laut", "AC"],
    rating: 4.5,
    telepon: "(0411) 365 0000",
    gambar: "swiss-belhotel",
    unggulan: true,
  },
  {
    id: "v-mch-losari",
    nama: "Makassar Creative Hub Losari",
    kategori: "Creative Hub",
    kecamatan: "Ujung Pandang",
    alamat: "Anjungan Pantai Losari, Jl. Penghibur, Ujung Pandang",
    deskripsi:
      "Ruang kreatif publik di kawasan Pantai Losari untuk komunitas, UMKM, dan anak muda. Cocok untuk diskusi, kelas kreatif, dan pemutaran karya.",
    fasilitas: ["Wi-Fi", "Proyektor & Layar", "Sound System", "Papan Tulis", "Area Terbuka", "AC"],
    rating: 4.5,
    telepon: "0811 4100 221",
    gambar: "mch-losari",
    unggulan: true,
  },
  {
    id: "v-mch-nabuka",
    nama: "MCH Nabuka Nusantara",
    kategori: "Creative Hub",
    kecamatan: "Manggala",
    alamat: "Jl. Nipa-Nipa, Manggala",
    deskripsi:
      "Creative hub berbasis komunitas di timur kota. Menyediakan ruang workshop dan kelas untuk pelatihan keterampilan dan kegiatan warga.",
    fasilitas: ["Wi-Fi", "Proyektor & Layar", "Papan Tulis", "Meja Workshop", "Parkir", "AC"],
    rating: 4.3,
    telepon: "0811 4100 235",
    gambar: "mch-nabuka",
    unggulan: false,
  },
  {
    id: "v-aiconnect",
    nama: "AI Connect Makassar",
    kategori: "Coworking & Tech Hub",
    kecamatan: "Panakkukang",
    alamat: "Jl. Urip Sumoharjo, Panakkukang",
    deskripsi:
      "Pusat komunitas teknologi dan kecerdasan buatan. Dilengkapi video wall dan internet cepat untuk meetup, bootcamp, dan demo day.",
    fasilitas: ["Wi-Fi Cepat", "Video Wall", "Video Conference", "Sound System", "Pantry", "AC"],
    rating: 4.6,
    telepon: "0811 4455 120",
    gambar: "ai-connect",
    unggulan: true,
  },
  {
    id: "v-fourpoints",
    nama: "Four Points by Sheraton Makassar",
    kategori: "Hotel",
    kecamatan: "Rappocini",
    alamat: "Jl. Andi Djemma No. 130, Rappocini",
    deskripsi:
      "Ballroom luas tanpa tiang dan deretan ruang rapat fleksibel. Sering dipakai untuk konferensi, rakor, dan peluncuran produk.",
    fasilitas: ["Wi-Fi", "Layar LED", "Sound System", "Katering", "Parkir Luas", "Musala", "AC"],
    rating: 4.6,
    telepon: "(0411) 809 9999",
    gambar: "four-points",
    unggulan: false,
  },
  {
    id: "v-rinra",
    nama: "The Rinra Makassar",
    kategori: "Hotel",
    kecamatan: "Mariso",
    alamat: "Jl. Metro Tanjung Bunga No. 2, Mariso",
    deskripsi:
      "Hotel bergaya kontemporer di tepi Tanjung Bunga, terhubung dengan pusat perbelanjaan. Ruang rapat eksekutif dengan pemandangan teluk.",
    fasilitas: ["Wi-Fi Cepat", "Layar LED", "Video Conference", "Coffee Break", "Parkir", "AC"],
    rating: 4.7,
    telepon: "(0411) 361 8888",
    gambar: "rinra",
    unggulan: false,
  },
  {
    id: "v-aryaduta",
    nama: "Aryaduta Makassar",
    kategori: "Hotel",
    kecamatan: "Ujung Pandang",
    alamat: "Jl. Somba Opu No. 297, Ujung Pandang",
    deskripsi:
      "Hotel tepi pantai di seberang Anjungan Losari. Ruang pertemuan bernuansa klasik dengan cahaya matahari sore dari arah laut.",
    fasilitas: ["Wi-Fi", "Proyektor & Layar", "Sound System", "Katering", "Pemandangan Laut", "AC"],
    rating: 4.4,
    telepon: "(0411) 870 555",
    gambar: "aryaduta",
    unggulan: false,
  },
  {
    id: "v-gammara",
    nama: "Gammara Hotel Makassar",
    kategori: "Hotel",
    kecamatan: "Tamalate",
    alamat: "Jl. Metro Tanjung Bunga No. 1, Tamalate",
    deskripsi:
      "Hotel modern di gerbang kawasan Tanjung Bunga dengan ruang seminar yang hangat untuk pelatihan dan rapat kerja perusahaan.",
    fasilitas: ["Wi-Fi", "Proyektor & Layar", "Sound System", "Coffee Break", "Parkir", "AC"],
    rating: 4.5,
    telepon: "(0411) 811 8111",
    gambar: "gammara",
    unggulan: false,
  },
  {
    id: "v-ccc",
    nama: "Celebes Convention Center",
    kategori: "Convention Center",
    kecamatan: "Tamalate",
    alamat: "Jl. Metro Tanjung Bunga, Tamalate",
    deskripsi:
      "Gedung konvensi terbesar di Sulawesi Selatan untuk pameran, konser, kongres, dan wisuda dengan kapasitas hingga ribuan pengunjung.",
    fasilitas: ["Sound System", "Panggung", "Tata Cahaya", "Parkir Luas", "Ruang VIP", "Musala"],
    rating: 4.3,
    telepon: "(0411) 811 0707",
    gambar: "celebes-cc",
    unggulan: false,
  },
  {
    id: "v-novotel",
    nama: "Novotel Makassar Grand Shayla",
    kategori: "Hotel",
    kecamatan: "Ujung Pandang",
    alamat: "Jl. Chairil Anwar No. 28, Ujung Pandang",
    deskripsi:
      "Hotel kelas atas di pusat kota dengan area pra-fungsi yang lega. Tepat untuk rapat pimpinan, workshop, dan acara perusahaan.",
    fasilitas: ["Wi-Fi Cepat", "Layar LED", "Sound System", "Coffee Break", "Parkir", "AC"],
    rating: 4.6,
    telepon: "(0411) 362 0000",
    gambar: "novotel",
    unggulan: false,
  },
];

type RoomRow = [string, string, string, TipeRuangan, number, number, number, string[]];
const dasar = ["AC", "Wi-Fi", "Proyektor"];
const roomRows: RoomRow[] = [
  ["r-01", "v-claro", "Phinisi Ballroom", "Ballroom", 3000, 12_500_000, 3200, ["Panggung", "Sound System", "Layar LED", "Tata Cahaya"]],
  ["r-02", "v-claro", "Toraja Room", "Ruang Seminar", 300, 2_400_000, 420, [...dasar, "Sound System"]],
  ["r-03", "v-claro", "Mamasa Meeting Room", "Ruang Rapat", 40, 650_000, 80, [...dasar, "Papan Tulis"]],
  ["r-04", "v-aswin", "Latimojong Room", "Ruang Seminar", 150, 1_200_000, 220, [...dasar, "Sound System"]],
  ["r-05", "v-aswin", "Bawakaraeng Meeting Room", "Ruang Rapat", 30, 450_000, 60, [...dasar, "Papan Tulis"]],
  ["r-06", "v-grandpalace", "Grand Ballroom", "Ballroom", 1000, 5_500_000, 1100, ["Panggung", "Sound System", "Proyektor", "AC"]],
  ["r-07", "v-grandpalace", "Palace Meeting Room", "Ruang Rapat", 50, 600_000, 90, dasar],
  ["r-08", "v-hyatt", "Sudirman Boardroom", "Ruang Rapat", 16, 550_000, 45, ["AC", "Wi-Fi Cepat", "Layar LED", "Video Conference"]],
  ["r-09", "v-hyatt", "Karebosi Function Room", "Ruang Seminar", 120, 1_600_000, 180, [...dasar, "Sound System"]],
  ["r-10", "v-unhas", "Auditorium Prof. Amiruddin", "Auditorium", 500, 2_800_000, 650, ["Panggung", "Sound System", "Proyektor", "Podium", "AC"]],
  ["r-11", "v-unhas", "Ruang Seminar Tamalanrea", "Ruang Seminar", 100, 850_000, 150, [...dasar, "Sound System"]],
  ["r-12", "v-unhas", "Ruang Kelas Ipteks", "Ruang Kelas", 40, 350_000, 70, [...dasar, "Papan Tulis"]],
  ["r-13", "v-swiss", "Rotterdam Sea View Room", "Ruang Seminar", 200, 2_000_000, 280, [...dasar, "Sound System", "Pemandangan Laut"]],
  ["r-14", "v-swiss", "Paotere Meeting Room", "Ruang Rapat", 25, 500_000, 55, dasar],
  ["r-15", "v-mch-losari", "Ruang Senja", "Ruang Kreatif", 80, 300_000, 140, [...dasar, "Sound System", "Panggung Kecil"]],
  ["r-16", "v-mch-losari", "Studio Anging Mammiri", "Ruang Kelas", 25, 150_000, 45, [...dasar, "Papan Tulis"]],
  ["r-17", "v-mch-nabuka", "Ruang Workshop Nabuka", "Ruang Kreatif", 50, 200_000, 100, [...dasar, "Meja Workshop"]],
  ["r-18", "v-mch-nabuka", "Kelas Nusantara", "Ruang Kelas", 20, 100_000, 40, ["AC", "Wi-Fi", "Papan Tulis"]],
  ["r-19", "v-aiconnect", "Demo Day Hall", "Ruang Seminar", 120, 750_000, 190, ["AC", "Wi-Fi Cepat", "Video Wall", "Sound System"]],
  ["r-20", "v-aiconnect", "Neural Meeting Pod", "Ruang Rapat", 10, 175_000, 22, ["AC", "Wi-Fi Cepat", "Layar LED", "Video Conference"]],
  ["r-21", "v-aiconnect", "Area Coworking Terbuka", "Coworking", 40, 250_000, 120, ["AC", "Wi-Fi Cepat", "Pantry"]],
  ["r-22", "v-fourpoints", "Sandeq Ballroom", "Ballroom", 1500, 8_000_000, 1700, ["Panggung", "Sound System", "Layar LED", "Tata Cahaya"]],
  ["r-23", "v-fourpoints", "Lontara Meeting Room", "Ruang Rapat", 35, 600_000, 70, [...dasar, "Papan Tulis"]],
  ["r-24", "v-rinra", "Tanjung Bunga Boardroom", "Ruang Rapat", 20, 700_000, 50, ["AC", "Wi-Fi Cepat", "Layar LED", "Video Conference"]],
  ["r-25", "v-rinra", "Rinra Function Hall", "Ruang Seminar", 250, 2_600_000, 340, [...dasar, "Sound System"]],
  ["r-26", "v-aryaduta", "Somba Opu Room", "Ruang Seminar", 180, 1_500_000, 250, [...dasar, "Sound System", "Pemandangan Laut"]],
  ["r-27", "v-aryaduta", "Losari Meeting Room", "Ruang Rapat", 30, 475_000, 60, dasar],
  ["r-28", "v-gammara", "Gammara Seminar Room", "Ruang Seminar", 160, 1_400_000, 230, [...dasar, "Sound System"]],
  ["r-29", "v-gammara", "Baji Meeting Room", "Ruang Rapat", 24, 425_000, 48, dasar],
  ["r-30", "v-ccc", "Main Hall Celebes", "Auditorium", 5000, 15_000_000, 5600, ["Panggung", "Sound System", "Tata Cahaya", "Ruang VIP"]],
  ["r-31", "v-ccc", "Ruang Sidang Tanjung", "Ruang Seminar", 400, 3_000_000, 520, ["AC", "Sound System", "Proyektor", "Podium"]],
  ["r-32", "v-novotel", "Shayla Grand Room", "Ruang Seminar", 220, 2_200_000, 300, [...dasar, "Sound System"]],
  ["r-33", "v-novotel", "Chairil Executive Room", "Ruang Rapat", 18, 575_000, 46, ["AC", "Wi-Fi Cepat", "Layar LED", "Video Conference"]],
];
const rooms: Room[] = roomRows.map(([id, venueId, nama, tipe, kapasitas, hargaPerJam, luas, fasilitas]) => ({
  id,
  venueId,
  nama,
  tipe,
  kapasitas,
  hargaPerJam,
  luas,
  fasilitas,
}));

type UserRow = [string, string, string, string, string, number, boolean?];
const clientRows: UserRow[] = [
  ["u-c01", "Andi Tenri Ola", "client@temuruang.id", "0812-4211-7788", "PT Bosowa Berlian Motor", -210],
  ["u-c02", "Muhammad Fadli Rahman", "fadli.rahman@mail.id", "0813-5566-1020", "Dinas Kominfo Kota Makassar", -190],
  ["u-c03", "Nurul Hidayah Syam", "nurul.syam@mail.id", "0852-9911-4432", "Universitas Hasanuddin", -175],
  ["u-c04", "Rezky Aulia Putri", "rezky.aulia@mail.id", "0821-8877-3301", "Komunitas Makassar Digital Valley", -160],
  ["u-c05", "Irwan Daeng Ngalle", "irwan.ngalle@mail.id", "0811-4433-908", "Bank Sulselbar", -140],
  ["u-c06", "Sitti Rahmawati", "sitti.rahma@mail.id", "0853-4120-6677", "Himpunan Pengusaha Muda Sulsel", -120],
  ["u-c07", "Ahmad Syaiful Bahri", "syaiful.bahri@mail.id", "0822-9090-1415", "Universitas Negeri Makassar", -95],
  ["u-c08", "Dewi Sartika Latief", "dewi.latief@mail.id", "0812-4000-5521", "Kalla Group", -80],
  ["u-c09", "Baso Arifuddin", "baso.arif@mail.id", "0813-4242-6060", "Pelindo Regional 4", -60],
  ["u-c10", "Fitriani Mustari", "fitri.mustari@mail.id", "0857-9666-2104", "Startup Lontara Labs", -45],
  ["u-c11", "Haerul Anwar", "haerul.anwar@mail.id", "0823-4567-1188", "Dinas Pariwisata Sulsel", -30],
  ["u-c12", "Wahyuni Tahir", "wahyuni.tahir@mail.id", "0851-5633-7745", "Telkom Witel Makassar", -12, false],
];

type BookingRow = [string, string, number, string, string, number, string, BookingStatus, string?];
// [user, ruangan, selisih hari dari hari ini, mulai, selesai, peserta, keperluan, status, catatan]
const bookingRows: BookingRow[] = [
  ["u-c01", "r-03", -52, "09:00", "12:00", 32, "Rapat Evaluasi Penjualan Triwulan", "Selesai"],
  ["u-c02", "r-04", -47, "08:00", "16:00", 120, "Sosialisasi Layanan Smart City", "Selesai"],
  ["u-c03", "r-10", -41, "08:00", "13:00", 420, "Seminar Nasional Kesehatan Masyarakat", "Selesai", "Butuh 4 mikrofon nirkabel."],
  ["u-c04", "r-19", -36, "13:00", "17:00", 95, "Meetup Komunitas Developer Makassar", "Selesai"],
  ["u-c05", "r-08", -33, "10:00", "12:00", 14, "Rapat Direksi Bulanan", "Selesai"],
  ["u-c06", "r-13", -28, "14:00", "18:00", 160, "Temu Pengusaha Muda Sulsel", "Selesai"],
  ["u-c07", "r-11", -24, "09:00", "15:00", 85, "Pelatihan Penulisan Jurnal Ilmiah", "Selesai"],
  ["u-c08", "r-22", -20, "18:00", "22:00", 1100, "Malam Apresiasi Karyawan", "Selesai", "Tata meja bundar."],
  ["u-c09", "r-24", -17, "09:00", "11:00", 18, "Rapat Koordinasi Operasional", "Dibatalkan"],
  ["u-c10", "r-20", -14, "15:00", "17:00", 8, "Presentasi Investor", "Selesai"],
  ["u-c01", "r-09", -11, "09:00", "14:00", 90, "Pelatihan Tenaga Penjual", "Selesai"],
  ["u-c11", "r-15", -9, "16:00", "19:00", 70, "Diskusi Publik Wisata Bahari", "Selesai"],
  ["u-c04", "r-17", -7, "10:00", "14:00", 45, "Workshop Desain Produk UMKM", "Ditolak", "Ruangan dipakai kegiatan internal."],
  ["u-c03", "r-12", -4, "13:00", "16:00", 35, "Kelas Metodologi Penelitian", "Selesai"],
  ["u-c06", "r-27", -2, "10:00", "12:00", 22, "Rapat Pengurus", "Dibatalkan"],
  ["u-c01", "r-08", 2, "13:00", "16:00", 12, "Rapat Perencanaan Tahunan", "Dikonfirmasi"],
  ["u-c02", "r-31", 3, "08:00", "15:00", 350, "Rapat Kerja Daerah", "Dikonfirmasi", "Mohon disediakan podium dan bendera."],
  ["u-c05", "r-25", 5, "09:00", "13:00", 200, "Sosialisasi Produk Tabungan", "Menunggu"],
  ["u-c07", "r-10", 6, "08:00", "12:00", 450, "Kuliah Umum Pendidikan Vokasi", "Dikonfirmasi"],
  ["u-c08", "r-01", 9, "17:00", "22:00", 2400, "Gala Dinner Akhir Tahun", "Menunggu", "Panggung utama dan tata cahaya."],
  ["u-c09", "r-14", 10, "10:00", "12:00", 20, "Rapat Tim Proyek Pelabuhan", "Menunggu"],
  ["u-c10", "r-19", 12, "13:00", "18:00", 110, "Demo Day Lontara Labs", "Dikonfirmasi"],
  ["u-c01", "r-13", 15, "09:00", "12:00", 150, "Peluncuran Produk Baru", "Menunggu"],
  ["u-c11", "r-16", 18, "14:00", "17:00", 24, "Kelas Fotografi Destinasi", "Menunggu"],
  ["u-c04", "r-21", 21, "09:00", "17:00", 38, "Hackathon Mini 8 Jam", "Dikonfirmasi"],
];

/** Membangun data contoh. Tanggal pemesanan dihitung relatif terhadap `hariIni` (YYYY-MM-DD). */
export function buatDataAwal(hariIni: string): AppData {
  const admin: User = {
    id: "u-admin",
    nama: "Administrator TemuRuang",
    email: DEMO_ADMIN.email,
    password: DEMO_ADMIN.password,
    role: "admin",
    telepon: "0411-555-0100",
    instansi: "TemuRuang Makassar",
    aktif: true,
    bergabung: tambahHari(hariIni, -365),
  };
  const clients: User[] = clientRows.map(([id, nama, email, telepon, instansi, selisih, aktif]) => ({
    id,
    nama,
    email,
    password: "client123",
    role: "client",
    telepon,
    instansi,
    aktif: aktif ?? true,
    bergabung: tambahHari(hariIni, selisih),
  }));
  const users = [admin, ...clients];

  const bookings: Booking[] = bookingRows.flatMap(
    ([userId, roomId, selisih, jamMulai, jamSelesai, peserta, keperluan, status, catatan], i) => {
      const room = rooms.find((r) => r.id === roomId);
      const venue = venues.find((v) => v.id === room?.venueId);
      const user = users.find((u) => u.id === userId);
      if (!room || !venue || !user) return [];
      return [
        {
          id: `b-${String(i + 1).padStart(3, "0")}`,
          kode: `TRM-${String(1001 + i)}`,
          userId,
          venueId: venue.id,
          roomId,
          namaTempat: venue.nama,
          namaRuangan: room.nama,
          namaPemesan: user.nama,
          tanggal: tambahHari(hariIni, selisih),
          jamMulai,
          jamSelesai,
          peserta,
          keperluan,
          catatan: catatan ?? "",
          total: hitungTotal(room.hargaPerJam, jamMulai, jamSelesai),
          status,
          dibuat: tambahHari(hariIni, selisih - 6),
        },
      ];
    },
  );

  return {
    users,
    venues: venues.map((v) => ({ ...v, fasilitas: [...v.fasilitas] })),
    rooms: rooms.map((r) => ({ ...r, fasilitas: [...r.fasilitas] })),
    bookings,
  };
}
