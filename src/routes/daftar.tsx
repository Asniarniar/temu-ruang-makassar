import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { daftar } from "@/lib/store";

export const Route = createFileRoute("/daftar")({
  head: () => ({
    meta: [
      { title: "Daftar Akun Client — TemuRuang Makassar" },
      { name: "description", content: "Buat akun client untuk memesan tempat pertemuan di Makassar." },
      { property: "og:title", content: "Daftar Akun Client — TemuRuang Makassar" },
      { property: "og:description", content: "Buat akun client untuk memesan tempat pertemuan di Makassar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Daftar,
});

function Daftar() {
  const navigate = useNavigate();
  const [f, setF] = useState({ nama: "", email: "", telepon: "", instansi: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const isi = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const hasil = daftar(f);
    if (!hasil.ok) {
      setError(hasil.error);
      return;
    }
    toast.success("Akun berhasil dibuat. Selamat datang!");
    void navigate({ to: "/dashboard" });
  };

  return (
    <AuthShell judul="Daftar akun client" ket="Gratis. Setelah mendaftar Anda langsung bisa memesan ruangan.">
      <form onSubmit={onSubmit} className="mt-8 grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="d-nama">Nama lengkap</Label>
          <Input id="d-nama" required autoComplete="name" value={f.nama} onChange={isi("nama")} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="d-email">Email</Label>
          <Input id="d-email" type="email" required autoComplete="email" value={f.email} onChange={isi("email")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="d-telepon">Nomor telepon</Label>
            <Input id="d-telepon" type="tel" required autoComplete="tel" value={f.telepon} onChange={isi("telepon")} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="d-instansi">Instansi (opsional)</Label>
            <Input id="d-instansi" autoComplete="organization" value={f.instansi} onChange={isi("instansi")} />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="d-sandi">Kata sandi</Label>
          <Input
            id="d-sandi"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={f.password}
            onChange={isi("password")}
          />
          <p className="text-xs text-muted-foreground">Minimal 6 karakter.</p>
        </div>
        {error && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg">
          Buat akun
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link to="/masuk" className="font-semibold text-primary hover:underline">
          Masuk
        </Link>
      </p>
    </AuthShell>
  );
}
