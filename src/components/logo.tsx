import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M16 6.2c-4.5 0-7.7 3.4-7.7 7.5 0 5.3 7.7 12 7.7 12s7.7-6.7 7.7-12c0-4.1-3.2-7.5-7.7-7.5z"
        className="fill-background"
      />
      <rect x="12.1" y="10.4" width="7.8" height="6.8" rx="1.7" className="fill-sunset" />
    </svg>
  );
}

export function Logo({ className, terang = false }: { className?: string; terang?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="leading-none">
        <span
          className={cn(
            "block font-display text-lg font-bold tracking-tight",
            terang ? "text-ink-foreground" : "text-foreground",
          )}
        >
          TemuRuang
        </span>
        <span
          className={cn(
            "block text-[10px] font-semibold uppercase tracking-[0.22em]",
            terang ? "text-ink-foreground/70" : "text-muted-foreground",
          )}
        >
          Makassar
        </span>
      </span>
    </span>
  );
}
