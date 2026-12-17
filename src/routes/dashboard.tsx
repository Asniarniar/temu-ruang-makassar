import { Link, createFileRoute, useHydrated } from "@tanstack/react-router";
import { LockKeyhole, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { AdminClient } from "@/components/dashboard/admin-client";
import { AdminPemesanan } from "@/components/dashboard/admin-pemesanan";
import { AdminRingkasan } from "@/components/dashboard/admin-ringkasan";
import { AdminRuangan } from "@/components/dashboard/admin-ruangan";
import { AdminTempat } from "@/components/dashboard/admin-tempat";
import { ClientDashboard } from "@/components/dashboard/client-dashboard";
import { Konfirmasi } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { resetData, useCurrentUser } from "@/lib/store";

export const Route = createFileRoute("/dashboard")({
  validateSearch: (s: Record<string, unknown>): { tab?: string } => {
    const t = s["tab"];
    return typeof t === "string" && t ? { tab: t } : {};
  },
  head: () => ({
    meta: [
      { title: "Dashboard — TemuRuang Makassar" },
      { name: "description", content: "Dashboard admin dan client TemuRuang Makassar." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Dashboard — TemuRuang Makassar" },
      { property: "og:description", content: "Dashboard admin dan client TemuRuang Makassar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const tabAdmin = [
  ["ringkasan", "Ringkasan"],
  ["tempat", "Tempat"],
  ["ruangan", "Ruangan"],
  ["client", "Client"],
  ["pemesanan", "Pemesanan"],
] as const;

function Dashboard() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const keTab = (t: string) => void navigate({ to: ".", search: { tab: t }, replace: true });

  if (!hydrated) {
    return (
      <div className="container-page py-10" aria-busy="true">
        <Skeleton className="h-10 w-72" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-md rounded-3xl border bg-card p-10 text-center shadow-soft">
          <LockKeyhole className="mx-auto size-10 text-primary" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold">Masuk untuk membuka dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Dashboard menampilkan tampilan berbeda untuk admin dan client sesuai hak akses.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/masuk" search={{ redirect: "/dashboard" }}>
                Masuk
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/daftar">Daftar sebagai client</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const admin = user.role === "admin";
  const tabAktif = admin && tabAdmin.some(([v]) => v === tab) ? (tab ?? "ringkasan") : "ringkasan";

  return (
    <div className="container-page py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
            {admin ? "Dashboard Admin" : "Dashboard Client"}
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Halo, {user.nama.split(" ")[0]}</h1>
          <p className="mt-1 text-muted-foreground">
            {admin
              ? "Kelola tempat, ruangan, client, dan pemesanan TemuRuang Makassar."
              : `${user.instansi} · pantau pemesanan dan riwayat acara Anda.`}
          </p>
        </div>
        {admin && (
          <Konfirmasi
            pemicu={
              <Button variant="outline">
                <RotateCcw /> Reset data demo
              </Button>
            }
            judul="Kembalikan data demo?"
            isi="Semua perubahan pada tempat, ruangan, client, dan pemesanan dihapus dan diganti data contoh awal."
            labelYa="Reset data"
            onYa={() => {
              resetData();
              toast.success("Data demo dikembalikan ke kondisi awal.");
            }}
          />
        )}
      </header>

      {admin ? (
        <Tabs value={tabAktif} onValueChange={keTab} className="gap-6">
          <TabsList className="h-auto w-full justify-start overflow-x-auto sm:w-fit">
            {tabAdmin.map(([v, l]) => (
              <TabsTrigger key={v} value={v}>
                {l}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="ringkasan">
            <AdminRingkasan keTab={keTab} />
          </TabsContent>
          <TabsContent value="tempat">
            <AdminTempat />
          </TabsContent>
          <TabsContent value="ruangan">
            <AdminRuangan />
          </TabsContent>
          <TabsContent value="client">
            <AdminClient />
          </TabsContent>
          <TabsContent value="pemesanan">
            <AdminPemesanan />
          </TabsContent>
        </Tabs>
      ) : (
        <ClientDashboard user={user} tab={tab ?? "ringkasan"} keTab={keTab} />
      )}
    </div>
  );
}
