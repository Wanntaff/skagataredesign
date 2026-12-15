"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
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
  X,
  ShieldCheck,
  ShieldAlert,
  Lock,
  History,
  Wrench,
  GraduationCap,
  Bot,
  Network,
  Image as ImageIcon,
  FileText,
  PanelLeftClose,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { getAdminSession, clearAdminSession, AdminUser } from "@/lib/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [railTooltip, setRailTooltip] = useState<{
    label: string;
    badge?: string;
    shortcut?: string;
    top: number;
  } | null>(null);
  const [session, setSession] = useState<AdminUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    try {
      const saved = localStorage.getItem("skagata_admin_sidebar_collapsed");
      if (saved === "false") {
        setSidebarCollapsed(false);
      } else if (saved === "true") {
        setSidebarCollapsed(true);
      }
    } catch {}
  }, []);

  const handleSchoolLogoClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(true);
      return;
    }
    if (sidebarCollapsed) {
      setSidebarCollapsed(false);
      try {
        localStorage.setItem("skagata_admin_sidebar_collapsed", "false");
      } catch {}
      setRailTooltip(null);
    } else {
      router.push("/admin");
    }
  };

  const closeDesktopSidebar = () => {
    setSidebarCollapsed(true);
    try {
      localStorage.setItem("skagata_admin_sidebar_collapsed", "true");
    } catch {}
    setRailTooltip(null);
  };

  useEffect(() => {
    setProfileMenuOpen(false);
    setSidebarOpen(false);
    setRailTooltip(null);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
        setSidebarOpen(false);
        setRailTooltip(null);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setSidebarCollapsed((prev) => {
          const next = !prev;
          try {
            localStorage.setItem("skagata_admin_sidebar_collapsed", String(next));
          } catch {}
          setRailTooltip(null);
          return next;
        });
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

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
        { label: "Pengaturan Situs & Medsos", href: "/admin/pengaturan", icon: Settings },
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
      {/* Admin Top Header: Clean calm workspace bar clearly separated from the white sidebar column */}
      <header
        className={`fixed top-0 right-0 left-0 h-16 bg-[#F1F7F4]/95 backdrop-blur-md text-[var(--brand-900)] border-b border-[var(--hairline)] px-4 sm:px-6 flex items-center justify-between md:justify-end z-30 transition-[left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarCollapsed ? "md:left-[72px]" : "md:left-[276px]"
        }`}
      >
        {/* Mobile Drawer Trigger via School Logo */}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="md:hidden w-11 h-11 -ml-1 rounded-full flex items-center justify-center hover:bg-[var(--surface)] active:scale-95 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)]"
          aria-label="Buka Sidebar Navigasi"
        >
          <img
            src="/media/school/logo.webp"
            alt="Logo SMK Negeri 3 Yogyakarta"
            width={38}
            height={38}
            className="w-[38px] h-[38px] object-contain shrink-0 rounded-full ring-1 ring-[var(--hairline)] bg-white"
          />
        </button>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--brand-900)] bg-[var(--surface)] hover:bg-[var(--surface-secondary)] px-3.5 h-9 rounded-full border border-[var(--hairline)] shadow-[var(--shadow-sm)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--brand-700)]" strokeWidth={1.6} />
            <span>Lihat Web Publik</span>
          </Link>

          {/* Profile Trigger & Account Dropdown */}
          <div ref={profileMenuRef} className="relative pl-1 sm:pl-2.5 sm:border-l sm:border-[var(--hairline)]">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              aria-label="Menu Akun Pengelola"
              className={`group flex items-center gap-2.5 rounded-full py-1 px-1.5 sm:pl-3 sm:pr-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)] ${
                profileMenuOpen ? "bg-[var(--surface)] shadow-[var(--shadow-sm)]" : "hover:bg-white/80"
              }`}
            >
              <div className="hidden sm:flex flex-col text-right min-w-0">
                <span className="font-semibold text-[var(--brand-900)] text-[13px] leading-tight truncate max-w-[180px]">
                  {session.name}
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] leading-tight mt-0.5 truncate max-w-[180px]">
                  {session.email}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="w-9 h-9 rounded-full bg-[var(--brand-600)] text-white flex items-center justify-center font-semibold text-[12px] shadow-sm shrink-0"
              >
                {initials}
              </div>

              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--text-secondary)] transition-transform duration-200 shrink-0 ${
                  profileMenuOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.75}
              />
            </button>

            <AnimatePresence>
              {profileMenuOpen && (
                <motion.div
                  role="menu"
                  aria-label="Opsi Akun Pengelola"
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 top-[calc(100%+10px)] w-72 bg-[var(--surface)] text-[var(--text)] rounded-[20px] border border-[var(--hairline)] shadow-[var(--shadow-float)] p-1.5 z-50 origin-top-right"
                >
                  {/* Account Identity Summary */}
                  <div className="px-3.5 py-3 flex items-center gap-3">
                    <div
                      aria-hidden="true"
                      className="w-10 h-10 rounded-full bg-[var(--brand-50)] border border-[var(--hairline)] text-[var(--brand-700)] flex items-center justify-center font-semibold text-[13px] shrink-0"
                    >
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-semibold text-[var(--brand-900)] truncate leading-tight">
                        {session.name}
                      </p>
                      <p className="text-[12px] text-[var(--text-secondary)] truncate mt-0.5 leading-tight">
                        {session.email}
                      </p>
                      <span className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-[var(--brand-ink)] bg-[var(--brand-50)] px-2 py-0.5 rounded-full">
                        <ShieldCheck className="w-3 h-3" strokeWidth={1.75} />
                        <span>{session.role}</span>
                      </span>
                    </div>
                  </div>

                  <div className="my-1 border-t border-[var(--hairline)]" />

                  <div className="space-y-0.5">
                    <Link
                      href="/admin/pengaturan"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-[13px] font-medium text-[var(--brand-900)] hover:bg-[var(--surface-secondary)] transition-colors"
                    >
                      <Settings className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                      <span>Pengaturan Situs &amp; Akun</span>
                    </Link>

                    <Link
                      href="/admin/audit-log"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-[13px] font-medium text-[var(--brand-900)] hover:bg-[var(--surface-secondary)] transition-colors"
                    >
                      <FileText className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                      <span>Log Aktivitas Sistem</span>
                    </Link>

                    <Link
                      href="/"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="sm:hidden flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-[13px] font-medium text-[var(--brand-900)] hover:bg-[var(--surface-secondary)] transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                      <span>Lihat Web Publik</span>
                    </Link>
                  </div>

                  <div className="my-1 border-t border-[var(--hairline)]" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-[13px] font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                    <span>Keluar dari Portal</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Mobile Backdrop Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-[#0F2E22]/45 backdrop-blur-sm z-40 md:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Collapsed Rail Floating Tooltip (rendered outside scrollable aside so never clipped) */}
      {sidebarCollapsed && railTooltip && (
        <div
          role="tooltip"
          style={{ top: railTooltip.top }}
          className="hidden md:flex fixed left-[80px] -translate-y-1/2 z-50 pointer-events-none items-center gap-2 px-3 py-1.5 rounded-[10px] bg-[var(--brand-900)] text-white text-[12px] font-medium shadow-[var(--shadow-float)] whitespace-nowrap"
        >
          <span>{railTooltip.label}</span>
          {railTooltip.shortcut && (
            <kbd className="px-1.5 py-0.5 rounded-[5px] bg-white/15 text-white/90 text-[10px] font-semibold tracking-wide">
              {railTooltip.shortcut}
            </kbd>
          )}
          {railTooltip.badge && (
            <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[10.5px] font-semibold">
              {railTooltip.badge}
            </span>
          )}
        </div>
      )}

      {/* Main Admin Body */}
      <div className="flex flex-1 min-h-screen relative">
        {/* Enterprise Full-Height Sidebar: top-0 to bottom-0, seamless smooth width reveal */}
        <aside
          aria-label="Sidebar Utama Pengelola"
          className={`fixed inset-y-0 left-0 bg-[var(--surface)] text-[var(--text)] z-50 md:z-40 border-r border-[var(--hairline)] flex flex-col shrink-0 overflow-hidden transition-[width,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sidebarCollapsed ? "w-72 max-w-[85vw] md:w-[72px]" : "w-72 max-w-[85vw] md:w-[276px]"
          } ${
            sidebarOpen ? "translate-x-0 shadow-[var(--shadow-float)]" : "-translate-x-full md:translate-x-0"
          }`}
        >
          {/* Sidebar Own 64px Top Header: Uniform crisp surface matching full sidebar panel */}
          <div className="h-16 bg-[var(--surface)] border-b border-[var(--hairline)] flex items-center justify-between pl-[14px] pr-3 shrink-0">
            <button
              type="button"
              onClick={handleSchoolLogoClick}
              onMouseEnter={(e) => {
                if (sidebarCollapsed) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setRailTooltip({
                    label: "Buka Sidebar",
                    shortcut: "Ctrl+B",
                    top: rect.top + rect.height / 2,
                  });
                }
              }}
              onMouseLeave={() => setRailTooltip(null)}
              onFocus={(e) => {
                if (sidebarCollapsed) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setRailTooltip({
                    label: "Buka Sidebar",
                    shortcut: "Ctrl+B",
                    top: rect.top + rect.height / 2,
                  });
                }
              }}
              onBlur={() => setRailTooltip(null)}
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 hover:bg-[var(--surface-secondary)] active:scale-95 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)]"
              aria-label={sidebarCollapsed ? "Buka Sidebar Navigasi" : "Dashboard Overview"}
              aria-expanded={!sidebarCollapsed}
              title={sidebarCollapsed ? "Buka Sidebar (Ctrl+B)" : "Overview Analytics"}
            >
              <img
                src="/media/school/logo.webp"
                alt="Logo SMK Negeri 3 Yogyakarta"
                width={38}
                height={38}
                className="w-[38px] h-[38px] object-contain shrink-0 rounded-full ring-1 ring-[var(--hairline)]"
              />
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden w-8 h-8 rounded-[9px] bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--hairline)] text-[var(--brand-900)] flex items-center justify-center shrink-0 transition-colors"
              aria-label="Tutup Sidebar"
            >
              <X className="w-4 h-4" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={closeDesktopSidebar}
              tabIndex={sidebarCollapsed ? -1 : 0}
              className={`hidden md:inline-flex w-8 h-8 rounded-[9px] bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--hairline)] text-[var(--brand-900)] items-center justify-center shrink-0 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)] ${
                sidebarCollapsed ? "opacity-0 pointer-events-none scale-90" : "opacity-100 scale-100"
              }`}
              aria-label="Tutup Sidebar"
              title="Tutup Sidebar (Ctrl+B)"
            >
              <PanelLeftClose className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>

          <nav aria-label="Navigasi Pengelola CMS" className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar px-4 py-2 space-y-1">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-0.5">
                <div className="relative h-5 flex items-center">
                  <span
                    aria-hidden="true"
                    className={`hidden md:block absolute left-1/2 -translate-x-1/2 w-6 h-[1px] bg-[var(--hairline)] transition-opacity duration-200 ${
                      sidebarCollapsed ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                  />
                  <span
                    className={`pl-[11px] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] whitespace-nowrap transition-opacity duration-200 ${
                      sidebarCollapsed
                        ? "opacity-100 md:opacity-0 md:pointer-events-none"
                        : "opacity-100"
                    }`}
                  >
                    {group.title}
                  </span>
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      aria-label={item.label}
                      onClick={() => setSidebarOpen(false)}
                      onMouseEnter={(e) => {
                        if (sidebarCollapsed) {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setRailTooltip({
                            label: item.label,
                            badge: item.badge,
                            top: rect.top + rect.height / 2,
                          });
                        }
                      }}
                      onMouseLeave={() => setRailTooltip(null)}
                      onFocus={(e) => {
                        if (sidebarCollapsed) {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setRailTooltip({
                            label: item.label,
                            badge: item.badge,
                            top: rect.top + rect.height / 2,
                          });
                        }
                      }}
                      onBlur={() => setRailTooltip(null)}
                      className={`group relative flex items-center h-[34px] w-full pl-[11px] pr-2.5 rounded-[11px] text-[13px] overflow-hidden transition-colors duration-150 ${
                        isActive
                          ? "bg-[var(--brand-600)] text-white font-semibold shadow-[0_2px_10px_rgba(0,110,69,0.22)]"
                          : "text-[var(--text-secondary)] font-medium hover:bg-[var(--surface-secondary)] hover:text-[var(--brand-900)]"
                      }`}
                    >
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 transition-colors duration-150 ${
                          isActive
                            ? "text-white"
                            : "text-[var(--text-secondary)] group-hover:text-[var(--brand-900)]"
                        }`}
                        strokeWidth={1.65}
                      />
                      <span
                        className={`ml-2.5 truncate whitespace-nowrap transition-opacity duration-200 ${
                          sidebarCollapsed ? "opacity-100 md:opacity-0" : "opacity-100"
                        }`}
                      >
                        {item.label}
                      </span>
                      {item.badge ? (
                        <>
                          <span
                            className={`ml-auto text-[10.5px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 transition-opacity duration-200 ${
                              sidebarCollapsed ? "opacity-100 md:opacity-0" : "opacity-100"
                            } ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-[var(--surface-secondary)] text-[var(--brand-ink)]"
                            }`}
                          >
                            {item.badge}
                          </span>
                          {sidebarCollapsed && (
                            <span
                              aria-hidden="true"
                              className={`hidden md:block absolute bottom-1 right-1.5 w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-white" : "bg-[var(--brand-600)]"
                              }`}
                            />
                          )}
                        </>
                      ) : (
                        isActive && (
                          <span
                            aria-hidden="true"
                            className={`ml-auto w-1.5 h-1.5 rounded-full bg-white shrink-0 transition-opacity duration-200 ${
                              sidebarCollapsed ? "opacity-100 md:opacity-0" : "opacity-100"
                            }`}
                          />
                        )
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Compact Single-Row Status Footer aligned seamlessly with sidebar icons */}
          <div
            onMouseEnter={(e) => {
              if (sidebarCollapsed) {
                const rect = e.currentTarget.getBoundingClientRect();
                setRailTooltip({
                  label: "Proteksi Keamanan Sesi Aktif",
                  top: rect.top + rect.height / 2,
                });
              }
            }}
            onMouseLeave={() => setRailTooltip(null)}
            className="h-11 px-4 border-t border-[var(--hairline)] flex items-center shrink-0 overflow-hidden"
          >
            <div className="flex items-center w-full pl-[11px] pr-0.5 min-w-0">
              <ShieldCheck className="w-[18px] h-[18px] shrink-0 text-[var(--brand-600)]" strokeWidth={1.7} />
              <span
                className={`ml-2.5 text-[12px] font-semibold text-[var(--brand-700)] whitespace-nowrap transition-opacity duration-200 ${
                  sidebarCollapsed ? "opacity-100 md:opacity-0" : "opacity-100"
                }`}
              >
                Keamanan Sesi
              </span>
              <span
                className={`ml-auto text-[10.5px] font-medium text-[var(--text-secondary)] bg-[var(--surface-secondary)] px-1.5 py-0.5 rounded-[6px] border border-[var(--hairline)] whitespace-nowrap transition-opacity duration-200 ${
                  sidebarCollapsed ? "opacity-100 md:opacity-0" : "opacity-100"
                }`}
              >
                Aktif
              </span>
            </div>
          </div>
        </aside>

        {/* Content Area matched cleanly to public landing page --bg */}
        <main
          className={`flex-1 w-full min-w-0 max-w-full p-4 sm:p-8 pt-20 sm:pt-24 bg-[var(--bg)] min-h-screen transition-[margin-left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sidebarCollapsed ? "md:ml-[72px]" : "md:ml-[276px]"
          }`}
        >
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
