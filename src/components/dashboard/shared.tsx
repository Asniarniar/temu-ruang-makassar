import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export function StatCard({
  ikon: Ikon,
  label,
  nilai,
  ket,
  aksen = false,
}: {
  ikon: LucideIcon;
  label: string;
  nilai: string | number;
  ket?: string;
  aksen?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 shadow-soft",
        aksen ? "border-transparent bg-hero text-ink-foreground" : "bg-card",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className={cn("text-sm font-medium", aksen ? "text-ink-foreground/75" : "text-muted-foreground")}>
          {label}
        </p>
        <Ikon className={cn("size-5 shrink-0", aksen ? "text-sunset" : "text-primary")} aria-hidden="true" />
      </div>
      <p className="mt-3 font-display text-3xl font-bold tracking-tight">{nilai}</p>
      {ket && (
        <p className={cn("mt-1 text-xs", aksen ? "text-ink-foreground/70" : "text-muted-foreground")}>{ket}</p>
      )}
    </div>
  );
}

export function Konfirmasi({
  pemicu,
  judul,
  isi,
  labelYa,
  onYa,
  bahaya = true,
}: {
  pemicu: ReactNode;
  judul: string;
  isi: string;
  labelYa: string;
  onYa: () => void;
  bahaya?: boolean;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{pemicu}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{judul}</AlertDialogTitle>
          <AlertDialogDescription>{isi}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Kembali</AlertDialogCancel>
          <AlertDialogAction
            onClick={onYa}
            className={bahaya ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
          >
            {labelYa}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Panel({
  judul,
  ket,
  aksi,
  children,
}: {
  judul: string;
  ket?: string;
  aksi?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-card shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{judul}</h2>
          {ket && <p className="mt-0.5 text-sm text-muted-foreground">{ket}</p>}
        </div>
        {aksi}
      </div>
      {children}
    </section>
  );
}

export function Kosong({ children }: { children: ReactNode }) {
  return <p className="p-10 text-center text-sm text-muted-foreground">{children}</p>;
}

export function GalatForm({ pesan }: { pesan: string | null }) {
  if (!pesan) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
    >
      {pesan}
    </p>
  );
}
