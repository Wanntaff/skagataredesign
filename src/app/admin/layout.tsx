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
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 animate-pulse">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="font-display font-bold text-lg text-slate-100">
          Memverifikasi Otorisasi Sesi...
        </h2>
        <p className="text-xs text-slate-400 mt-1 font-mono">
          SKAGATA Enterprise Security System
        </p>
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

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col antialiased">
      {/* Admin Header: Permanently fixed at top-0 so it never scrolls away */}
      <header className="fixed top-0 inset-x-0 h-16 bg-slate-900 text-white border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between z-40 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden w-9 h-9 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-300"
            aria-label="Toggle Sidebar"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-xs shadow">
              SK
            </div>
            <div>
              <span className="font-display font-bold text-sm text-white block leading-none">
                SKAGATA CMS Portal
              </span>
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3 inline" />
                <span>Terautentikasi ({session.role})</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lihat Web Publik</span>
          </Link>

          {/* User profile & Logout */}
          <div className="flex items-center gap-3 pl-2 border-l border-slate-700 text-xs">
            <div className="hidden sm:flex flex-col text-right">
              <span className="font-semibold text-slate-200 text-xs leading-none">
                {session.name}
              </span>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                {session.email}
              </span>
            </div>

            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs border border-emerald-500/30">
              AD
            </div>

            <button
              onClick={handleLogout}
              title="Keluar / Logout Sesi"
              className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline text-xs font-semibold">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Main Admin Body */}
      <div className="flex flex-1 min-h-[calc(100vh-4rem)] relative">
        {/* Sidebar: Fixed permanently from top-16 to bottom-0 on desktop so it NEVER cuts off or leaves a gap */}
        <aside
          className={`fixed top-0 md:top-16 bottom-0 left-0 w-72 max-w-[85vw] bg-slate-900 text-slate-300 z-50 md:z-30 border-r border-slate-800 p-4 flex flex-col justify-between shrink-0 transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-y-auto ${
            sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
          }`}
        >
          {/* Mobile Drawer Top Bar with Close Button */}
          <div className="flex md:hidden items-center justify-between pb-3 mb-2 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
                SK
              </div>
              <span className="font-display font-bold text-xs text-white">
                Navigasi CMS
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition active:scale-95"
              aria-label="Tutup Menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 flex-1">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                        isActive
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-200"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          isActive ? "bg-emerald-700 text-white" : "bg-emerald-950/80 text-emerald-400 border border-emerald-800/50"
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="pt-4 mt-2 border-t border-slate-800/80 shrink-0">
            <div className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Anti-DDoS & WAF Aktif</span>
              </div>
              <p className="text-[10px] text-slate-500">
                Lalu lintas diawasi secara real-time. Perlindungan cyber aktif 24/7.
              </p>
            </div>
          </div>
        </aside>

        {/* Content Area with md:ml-72 and pt-20 so it sits below fixed header and beside fixed sidebar */}
        <main className="flex-1 md:ml-72 w-full min-w-0 max-w-full p-4 sm:p-8 pt-20 sm:pt-24 bg-slate-100 min-h-screen">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full max-w-6xl mx-auto min-w-0"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
