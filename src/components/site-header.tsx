import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { inisial } from "@/lib/format";
import { keluar, useCurrentUser } from "@/lib/store";

const tautan = [
  { to: "/", label: "Beranda" },
  { to: "/cari", label: "Cari Tempat" },
  { to: "/dashboard", label: "Dashboard" },
] as const;

export function SiteHeader() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [buka, setBuka] = useState(false);

  const onKeluar = () => {
    keluar();
    setBuka(false);
    toast.success("Anda telah keluar.");
    void navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="TemuRuang Makassar, ke beranda" className="shrink-0 rounded-lg">
          <Logo />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {tautan.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              activeOptions={{ exact: t.to === "/" }}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground"
              activeProps={{ className: "bg-secondary text-secondary-foreground" }}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden min-w-40 justify-end md:flex">
            {!hydrated ? (
              <div className="h-9 w-40" aria-hidden="true" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2.5 rounded-full border bg-card py-1 pl-1 pr-3 text-left transition-colors hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
                    aria-label={`Menu akun ${user.nama}`}
                  >
                    <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {inisial(user.nama)}
                    </span>
                    <span className="max-w-32 truncate text-sm font-medium">{user.nama}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <span className="block truncate">{user.nama}</span>
                    <span className="block text-xs font-normal text-muted-foreground">
                      {user.role === "admin" ? "Admin" : "Client"} · {user.email}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard">
                      <LayoutDashboard /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={onKeluar}>
                    <LogOut /> Keluar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" className="rounded-full">
                  <Link to="/masuk">Masuk</Link>
                </Button>
                <Button asChild className="rounded-full">
                  <Link to="/daftar">Daftar</Link>
                </Button>
              </div>
            )}
          </div>

          <Sheet open={buka} onOpenChange={setBuka}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Buka menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="text-left">Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Navigasi seluler" className="mt-2 flex flex-col gap-1 px-4">
                {tautan.map((t) => (
                  <Link
                    key={t.to}
                    to={t.to}
                    onClick={() => setBuka(false)}
                    activeOptions={{ exact: t.to === "/" }}
                    className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground hover:bg-secondary"
                    activeProps={{ className: "bg-secondary text-secondary-foreground" }}
                  >
                    {t.label}
                  </Link>
                ))}
                <div className="mt-4 border-t pt-4">
                  {hydrated && user ? (
                    <>
                      <p className="truncate px-3 text-sm font-semibold">{user.nama}</p>
                      <p className="truncate px-3 text-xs text-muted-foreground">
                        {user.role === "admin" ? "Admin" : "Client"} · {user.email}
                      </p>
                      <Button variant="outline" className="mt-3 w-full" onClick={onKeluar}>
                        <LogOut /> Keluar
                      </Button>
                    </>
                  ) : (
                    <div className="grid gap-2">
                      <Button asChild variant="outline">
                        <Link to="/masuk" onClick={() => setBuka(false)}>
                          Masuk
                        </Link>
                      </Button>
                      <Button asChild>
                        <Link to="/daftar" onClick={() => setBuka(false)}>
                          Daftar
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
