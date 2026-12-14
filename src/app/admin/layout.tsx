"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Newspaper,
  Layers,
  Users,
  Briefcase,
  Laptop,
  Settings,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ShieldAlert,
  Lock,
  History,
  Wrench,
  GraduationCap,
  Bot,
  Compass,
  Network,
  Image as ImageIcon,
  FileText,
} from "lucide-react";
import { getAdminSession, clearAdminSession, AdminUser } from "@/lib/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [session, setSession] = useState<AdminUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setIsCheckingAuth(false);
      return;
    }

    const cached = getAdminSession();
    if (cached) {
      setSession(cached);
    }

    // Verify session with server HttpOnly cookie
    fetch("/api/auth/session")
      .then((res) => {
        if (!res.ok) throw new Error("Unauthenticated");
        return res.json();
      })
      .then((data) => {
        if (data.status === "authenticated" && data.user) {
          setSession(data.user);
        } else {
          router.replace(`/admin/login?redirect=${encodeURIComponent(pathname)}`);
        }
      })
      .catch(() => {
        if (!cached) {
          router.replace(`/admin/login?redirect=${encodeURIComponent(pathname)}`);
        }
      })
      .finally(() => {
        setIsCheckingAuth(false);
      });

    const handleAuthChange = () => {
      const updated = getAdminSession();
      if (!updated && !pathname.startsWith("/admin/login")) {
        router.replace("/admin/login");
      } else {
        setSession(updated);
      }
    };

    window.addEventListener("skagata_auth_changed", handleAuthChange);
    return () => window.removeEventListener("skagata_auth_changed", handleAuthChange);
  }, [pathname, isLoginPage, router]);

  // If on login page, render children directly without admin chrome
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Loading state while verifying credentials
  if (isCheckingAuth || !session) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col items-center justify-center p-6 antialiased">
        <div className="admin-card px-8 py-9 max-w-sm w-full text-center flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-[var(--brand-50)] border border-[var(--hairline)] p-2 flex items-center justify-center mb-4">
            <img
              src="/media/school/logo.webp"
              alt="Logo SMK Negeri 3 Yogyakarta"
              className="w-full h-full object-contain"
            />
          </div>
          <p className="text-[13px] font-semibold text-[var(--brand-ink)]">
            Portal Pengelola SKAGATA
          </p>
          <span
            aria-hidden="true"
            className="block w-6 h-[2px] rounded-full bg-[var(--gold-500)] my-2"
          />
          <h2 className="font-semibold text-[18px] tracking-[-0.02em] text-[var(--brand-900)]">
            Memverifikasi Otorisasi Sesi...
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1.5 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[var(--brand-ink)]" strokeWidth={1.5} />
            <span>Menyiapkan ruang kerja CMS resmi</span>
          </p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar dari sesi Administrator SKAGATA?")) {
      clearAdminSession();
      router.replace("/admin/login");
    }
  };

  const navGroups = [
    {
      title: "Utama & Keamanan",
      items: [
        { label: "Overview Analytics", href: "/admin", icon: LayoutDashboard },
        { label: "Pengunjung & Keamanan IP", href: "/admin/visitors", icon: ShieldAlert, badge: "WAF" },
      ],
    },
    {
      title: "Akademik & Kejuruan",
      items: [
        { label: "Kelola 8 Jurusan", href: "/admin/jurusan", icon: Layers },
        { label: "Direktori Guru & SDM", href: "/admin/sdm", icon: Users },
        { label: "Profil & Visi Misi", href: "/admin/profil", icon: GraduationCap },
        { label: "Sejarah & Galeri Arsip", href: "/admin/sejarah", icon: History },
        { label: "Fasilitas & Sarana", href: "/admin/fasilitas", icon: Wrench },
      ],
    },
    {
      title: "Informasi & Konten Publik",
      items: [
        { label: "Kelola Berita & Kabar", href: "/admin/berita", icon: Newspaper },
        { label: "Media & Storage", href: "/admin/media", icon: ImageIcon },
        { label: "Struktur Organisasi", href: "/admin/organisasi", icon: Network },
        { label: "Bursa Kerja (BKK)", href: "/admin/karir", icon: Briefcase },
        { label: "Layanan & Portal", href: "/admin/layanan", icon: Laptop },
      ],
    },
    {
      title: "Sistem & Konfigurasi",
      items: [
        { label: "AI Bot & Kuis Jurusan", href: "/admin/ai-chatbot", icon: Bot },
        { label: "Log Audit Sistem", href: "/admin/audit-log", icon: FileText },
        { label: "Pengaturan & 5 Medsos", href: "/admin/pengaturan", icon: Settings },
      ],
    },
  ];

  const initials = (session.name || "AD")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "AD";

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col antialiased">
      {/* Admin Header: Emerald Liquid Glass bar matching public landing navbar */}
      <header className="fixed top-0 inset-x-0 h-16 liquid-glass-nav liquid-glass-nav-scrolled border-b border-white/20 text-white px-4 sm:px-6 flex items-center justify-between z-40 shadow-[var(--shadow-sm)]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            aria-label="Toggle Sidebar"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>

          <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
            <img
              src="/media/school/logo.webp"
              alt="Logo SMK Negeri 3 Yogyakarta"
              width={36}
              height={36}
              className="w-9 h-9 object-contain shrink-0 rounded-full ring-1 ring-white/30"
            />
            <div className="min-w-0">
              <span className="font-bold text-[15px] tracking-[0.04em] text-white block leading-none">
                SKAGATA
              </span>
              <span className="text-[11px] font-medium text-white/90 flex items-center gap-1 mt-0.5 truncate">
                <ShieldCheck className="w-3 h-3 inline shrink-0" strokeWidth={1.75} />
                <span className="truncate">Portal Pengelola ({session.role})</span>
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white bg-white/15 hover:bg-white/25 px-3.5 h-9 rounded-full border border-white/20 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Lihat Web Publik</span>
          </Link>

          {/* User profile & Logout */}
          <div className="flex items-center gap-2.5 pl-2.5 border-l border-white/20">
            <div className="hidden sm:flex flex-col text-right">
              <span className="font-semibold text-white text-[13px] leading-tight">
                {session.name}
              </span>
              <span className="text-[11px] text-white/80 leading-tight mt-0.5">
                {session.email}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-full bg-white text-[var(--brand-700)] flex items-center justify-center font-semibold text-[12px] shadow-sm shrink-0"
            >
              {initials}
            </div>

            <button
              onClick={handleLogout}
              title="Keluar / Logout Sesi"
              className="h-9 px-3 rounded-full text-white/90 hover:text-white hover:bg-white/15 transition-colors inline-flex items-center gap-1.5 text-[13px] font-medium"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              <span className="hidden md:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-[#0F2E22]/45 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Main Admin Body */}
      <div className="flex flex-1 min-h-[calc(100vh-4rem)] relative">
        {/* Sidebar: Crisp Frost surface matching public card hierarchy */}
        <aside
          className={`fixed top-0 md:top-16 bottom-0 left-0 w-72 max-w-[85vw] bg-[var(--surface)] text-[var(--text)] z-50 md:z-30 border-r border-[var(--hairline)] p-4 flex flex-col justify-between shrink-0 transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-y-auto ${
            sidebarOpen ? "translate-x-0 shadow-[var(--shadow-float)]" : "-translate-x-full md:translate-x-0"
          }`}
        >
          {/* Mobile Drawer Top Bar with Close Button */}
          <div className="flex md:hidden items-center justify-between pb-3 mb-3 border-b border-[var(--hairline)] shrink-0">
            <div className="flex items-center gap-2.5">
              <img
                src="/media/school/logo.webp"
                alt="Logo SMK Negeri 3 Yogyakarta"
                width={28}
                height={28}
                className="w-7 h-7 object-contain rounded-full"
              />
              <span className="font-semibold text-[14px] text-[var(--brand-900)]">
                Navigasi Pengelola
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="w-9 h-9 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--bg-alt)] text-[var(--brand-900)] flex items-center justify-center transition-colors"
              aria-label="Tutup Menu"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <nav aria-label="Navigasi Pengelola CMS" className="space-y-5 flex-1 pt-1">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <div className="px-3 py-1 text-[12px] font-semibold text-[var(--text-secondary)]">
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setSidebarOpen(false)}
                      className={`relative flex items-center justify-between px-3 py-2.5 rounded-[12px] text-[13.5px] transition-colors duration-150 ${
                        isActive
                          ? "bg-[var(--brand-50)] text-[var(--brand-700)] font-semibold"
                          : "text-[var(--text-secondary)] font-medium hover:bg-[var(--surface-secondary)] hover:text-[var(--brand-900)]"
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-2.5 bottom-2.5 w-[2.5px] rounded-full bg-[var(--brand-600)]"
                        />
                      )}
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? "text-[var(--brand-600)]" : "text-[var(--text-secondary)]"
                          }`}
                          strokeWidth={1.5}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            isActive
                              ? "bg-white text-[var(--brand-700)] border border-[var(--hairline)]"
                              : "bg-[var(--surface-secondary)] text-[var(--brand-ink)]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="pt-4 mt-4 border-t border-[var(--hairline)] shrink-0">
            <div className="p-3.5 bg-[var(--surface-secondary)] rounded-[16px] border border-[var(--hairline)] space-y-1">
              <div className="flex items-center gap-1.5 text-[var(--brand-700)] text-[12px] font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>Proteksi Sesi &amp; WAF Aktif</span>
              </div>
              <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed">
                Audit aktivitas dan penyaringan lalu lintas berjalan otomatis 24/7.
              </p>
            </div>
          </div>
        </aside>

        {/* Content Area matched cleanly to public landing page --bg */}
        <main className="flex-1 md:ml-72 w-full min-w-0 max-w-full p-4 sm:p-8 pt-20 sm:pt-24 bg-[var(--bg)] min-h-screen">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-6xl mx-auto min-w-0"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
