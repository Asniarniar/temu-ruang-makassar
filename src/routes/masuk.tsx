import { Link, createFileRoute, useRouter } from "@tanstack/react-router";
import { ShieldCheck, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_ADMIN, DEMO_CLIENT } from "@/lib/seed";
import { masuk } from "@/lib/store";

export const Route = createFileRoute("/masuk")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string } => {
    const r = s["redirect"];
    return typeof r === "string" && r.startsWith("/") && !r.startsWith("//") ? { redirect: r } : {};
  },
  head: () => ({
    meta: [
      { title: "Masuk — TemuRuang Makassar" },
      { name: "description", content: "Masuk ke akun TemuRuang Makassar sebagai admin atau client." },
      { property: "og:title", content: "Masuk — TemuRuang Makassar" },
      { property: "og:description", content: "Masuk ke akun TemuRuang Makassar sebagai admin atau client." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Masuk,
});

function Masuk() {
  const { redirect } = Route.useSearch();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const coba = (e: string, p: string) => {
    const hasil = masuk(e, p);
    if (!hasil.ok) {
      setError(hasil.error);
      return;
    }
    toast.success(`Selamat datang, ${hasil.data.nama}.`);
    if (redirect) router.history.push(redirect);
    else void router.navigate({ to: "/dashboard" });
  };

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    coba(email, password);
  };

  return (
    <AuthShell judul="Masuk" ket="Gunakan akun Anda atau salah satu akun demo di bawah.">
      <form onSubmit={onSubmit} className="mt-8 grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="masuk-email">Email</Label>
          <Input
            id="masuk-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="masuk-sandi">Kata sandi</Label>
          <Input
            id="masuk-sandi"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg">
          Masuk
        </Button>
      </form>

      <div className="mt-8 rounded-2xl border bg-card p-5 shadow-soft">
        <p className="text-sm font-semibold">Akun demo</p>
        <p className="mt-1 text-xs text-muted-foreground">Klik untuk langsung masuk.</p>
        <div className="mt-4 grid gap-3">
          <button
            type="button"
            onClick={() => coba(DEMO_ADMIN.email, DEMO_ADMIN.password)}
            className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-3 text-left transition hover:border-primary/50 hover:bg-secondary/60 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">Masuk sebagai Admin</span>
              <span className="block truncate text-xs text-muted-foreground">
                {DEMO_ADMIN.email} · {DEMO_ADMIN.password}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => coba(DEMO_CLIENT.email, DEMO_CLIENT.password)}
            className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-3 text-left transition hover:border-primary/50 hover:bg-secondary/60 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span className="grid size-10 place-items-center rounded-lg bg-sunset text-sunset-foreground">
              <UserRound className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">Masuk sebagai Client</span>
              <span className="block truncate text-xs text-muted-foreground">
                {DEMO_CLIENT.email} · {DEMO_CLIENT.password}
              </span>
            </span>
          </button>
        </div>
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link to="/daftar" className="font-semibold text-primary hover:underline">
          Daftar sebagai client
        </Link>
      </p>
    </AuthShell>
  );
}
