import claro from "@/assets/venues/claro.jpg";
import aswin from "@/assets/venues/aswin.jpg";
import grandPalace from "@/assets/venues/grand-palace.jpg";
import hyattPlace from "@/assets/venues/hyatt-place.jpg";
import hotelUnhas from "@/assets/venues/hotel-unhas.jpg";
import swissBelhotel from "@/assets/venues/swiss-belhotel.jpg";
import mchLosari from "@/assets/venues/mch-losari.jpg";
import mchNabuka from "@/assets/venues/mch-nabuka.jpg";
import aiConnect from "@/assets/venues/ai-connect.jpg";
import fourPoints from "@/assets/venues/four-points.jpg";
import rinra from "@/assets/venues/rinra.jpg";
import aryaduta from "@/assets/venues/aryaduta.jpg";
import gammara from "@/assets/venues/gammara.jpg";
import celebesCc from "@/assets/venues/celebes-cc.jpg";
import novotel from "@/assets/venues/novotel.jpg";

export const PILIHAN_GAMBAR: { key: string; label: string; src: string }[] = [
  { key: "claro", label: "Ballroom megah", src: claro },
  { key: "aswin", label: "Ruang rapat modern", src: aswin },
  { key: "grand-palace", label: "Aula konvensi", src: grandPalace },
  { key: "hyatt-place", label: "Ruang rapat pemandangan kota", src: hyattPlace },
  { key: "hotel-unhas", label: "Auditorium kampus", src: hotelUnhas },
  { key: "swiss-belhotel", label: "Ruang pemandangan laut", src: swissBelhotel },
  { key: "mch-losari", label: "Ruang kreatif", src: mchLosari },
  { key: "mch-nabuka", label: "Ruang workshop komunitas", src: mchNabuka },
  { key: "ai-connect", label: "Tech hub", src: aiConnect },
  { key: "four-points", label: "Ballroom konferensi", src: fourPoints },
  { key: "rinra", label: "Boardroom eksekutif", src: rinra },
  { key: "aryaduta", label: "Ruang tepi pantai", src: aryaduta },
  { key: "gammara", label: "Ruang seminar hangat", src: gammara },
  { key: "celebes-cc", label: "Gedung konvensi", src: celebesCc },
  { key: "novotel", label: "Area pertemuan elegan", src: novotel },
];

const peta = new Map(PILIHAN_GAMBAR.map((g) => [g.key, g.src]));

export function gambarTempat(key: string): string {
  return peta.get(key) ?? aswin;
}
