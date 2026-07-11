"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Languages,
  BookMarked,
  LogOut,
  UserCog,
  LogIn,
  Star,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const linkClass = (href) =>
    `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
      pathname === href
        ? "bg-surface-raised text-parchment"
        : "text-muted hover:text-parchment"
    }`;

  const mobileLinkClass = (href) =>
    `flex items-center gap-3 rounded-card px-4 py-3 text-base font-medium transition-colors ${
      pathname === href
        ? "bg-surface-raised text-parchment"
        : "text-muted hover:bg-surface hover:text-parchment"
    }`;

  async function handleLogout() {
    setMenuOpen(false);
    setMobileOpen(false);
    await signOut();
    router.push("/");
    router.refresh();
  }

  const initial = user?.email?.[0]?.toUpperCase() ?? "?";

  const navItems = [
    { href: "/", label: "Penerjemah", icon: Languages },
    { href: "/dashboard", label: "Kamus Saya", icon: BookMarked },
    { href: "/reviews", label: "Ulasan", icon: Star },
  ];

  return (
    <header className="relative border-b border-hairline">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-display text-2xl italic tracking-tight text-parchment">
            Lingu
          </span>
          <span className="font-mono text-sm text-tone-slang">Tone</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-3 md:flex">
          <nav className="flex items-center gap-1 rounded-full border border-hairline bg-ink-soft p-1">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={linkClass(href)}>
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </nav>

          {isLoading ? (
            <div className="h-9 w-9 animate-pulse rounded-full bg-hairline" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Menu akun"
                aria-expanded={menuOpen}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-tone-formal/20 font-mono text-sm font-semibold text-tone-formal transition-colors hover:bg-tone-formal/30"
              >
                {initial}
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-12 z-20 w-56 overflow-hidden rounded-card border border-hairline bg-surface-raised shadow-card">
                  <div className="border-b border-hairline px-4 py-3">
                    <p className="truncate font-mono text-xs text-muted">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    href="/account"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-parchment transition-colors hover:bg-surface"
                  >
                    <UserCog size={15} />
                    Kelola Akun
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-tone-slang transition-colors hover:bg-surface"
                  >
                    <LogOut size={15} />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-full bg-tone-formal px-4 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90"
            >
              <LogIn size={15} />
              Masuk
            </Link>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          {!isLoading && user && (
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-tone-formal/20 font-mono text-sm font-semibold text-tone-formal">
              {initial}
            </span>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-parchment transition-colors hover:bg-surface-raised"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="absolute inset-x-0 top-full z-30 border-b border-hairline bg-ink shadow-card md:hidden">
          <nav className="flex flex-col gap-1 px-4 py-3">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={mobileLinkClass(href)}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-hairline px-4 py-3">
            {isLoading ? (
              <div className="h-9 w-full animate-pulse rounded-full bg-hairline" />
            ) : user ? (
              <div>
                <p className="truncate px-4 pb-2 font-mono text-xs text-muted">
                  {user.email}
                </p>
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-card px-4 py-3 text-base font-medium text-parchment transition-colors hover:bg-surface"
                >
                  <UserCog size={18} />
                  Kelola Akun
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-card px-4 py-3 text-left text-base font-medium text-tone-slang transition-colors hover:bg-surface"
                >
                  <LogOut size={18} />
                  Keluar
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-full bg-tone-formal px-4 py-3 text-base font-medium text-ink transition-opacity hover:opacity-90"
              >
                <LogIn size={16} />
                Masuk
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
