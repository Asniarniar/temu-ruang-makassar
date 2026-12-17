import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";

const gaya: Record<BookingStatus, string> = {
  Menunggu: "bg-warning/12 text-warning border-warning/30",
  Dikonfirmasi: "bg-info/10 text-info border-info/25",
  Selesai: "bg-success/10 text-success border-success/25",
  Dibatalkan: "bg-muted text-muted-foreground border-border",
  Ditolak: "bg-destructive/10 text-destructive border-destructive/25",
};

export function StatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        gaya[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}
