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
  const [railTooltip, setRailTooltip] = useState<{ label: string; badge?: string; top: number } | null>(null);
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
      <header className="fixed top-0 inset-x-0 h-16 liquid-glass-nav liquid-glass-nav-scrolled border-b border-white/20 text-white pr-4 sm:pr-6 pl-0 flex items-center justify-between z-40 shadow-[var(--shadow-sm)]">
        <div className="flex items-center min-w-0">
          {/* School Logo Rail Trigger: Opens sidebar on click */}
          <div
            className={`w-16 md:w-[72px] h-16 flex items-center justify-center shrink-0 transition-colors ${
              sidebarCollapsed ? "md:border-r md:border-white/15" : ""
            }`}
          >
            <button
              type="button"
              onClick={handleSchoolLogoClick}
              onMouseEnter={(e) => {
                if (sidebarCollapsed) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setRailTooltip({
                    label: "Buka Sidebar",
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
                    top: rect.top + rect.height / 2,
                  });
                }
              }}
              onBlur={() => setRailTooltip(null)}
              className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              aria-label={sidebarCollapsed ? "Buka Sidebar Navigasi" : "Ke Overview Analytics"}
              aria-expanded={!sidebarCollapsed || sidebarOpen}
              title={sidebarCollapsed ? "Buka Sidebar" : "Overview Analytics"}
            >
              <img
                src="/media/school/logo.webp"
                alt="Logo SMK Negeri 3 Yogyakarta"
                width={38}
                height={38}
                className="w-[38px] h-[38px] object-contain shrink-0 rounded-full ring-1 ring-white/35"
              />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium text-white bg-white/15 hover:bg-white/25 px-3.5 h-9 rounded-full border border-white/20 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Lihat Web Publik</span>
          </Link>

          {/* Profile Trigger & Account Dropdown */}
          <div ref={profileMenuRef} className="relative pl-1 sm:pl-2.5 sm:border-l sm:border-white/20">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              aria-label="Menu Akun Pengelola"
              className={`group flex items-center gap-2.5 rounded-full py-1 px-1.5 sm:pl-3 sm:pr-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                profileMenuOpen ? "bg-white/20" : "hover:bg-white/15"
              }`}
            >
              <div className="hidden sm:flex flex-col text-right min-w-0">
                <span className="font-semibold text-white text-[13px] leading-tight truncate max-w-[180px]">
                  {session.name}
                </span>
                <span className="text-[11px] text-white/80 leading-tight mt-0.5 truncate max-w-[180px]">
                  {session.email}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="w-9 h-9 rounded-full bg-white text-[var(--brand-700)] flex items-center justify-center font-semibold text-[12px] shadow-sm shrink-0"
              >
                {initials}
              </div>

              <ChevronDown
                className={`w-3.5 h-3.5 text-white/85 transition-transform duration-200 shrink-0 ${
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
          className="hidden md:flex fixed left-[82px] -translate-y-1/2 z-50 pointer-events-none items-center gap-2 px-3 py-1.5 rounded-[10px] bg-[var(--brand-900)] text-white text-[12.5px] font-medium shadow-[var(--shadow-float)] whitespace-nowrap"
        >
          <span>{railTooltip.label}</span>
          {railTooltip.badge && (
            <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[10.5px] font-semibold">
              {railTooltip.badge}
            </span>
          )}
        </div>
      )}

      {/* Main Admin Body */}
      <div className="flex flex-1 min-h-[calc(100vh-4rem)] relative">
        {/* Sidebar: Scrollbar-free Frost surface with smooth desktop rail collapse */}
        <aside
          aria-label="Sidebar Utama Pengelola"
          className={`fixed top-0 md:top-16 bottom-0 left-0 bg-[var(--surface)] text-[var(--text)] z-50 md:z-30 border-r border-[var(--hairline)] flex flex-col justify-between shrink-0 overflow-y-auto no-scrollbar transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sidebarCollapsed ? "w-72 max-w-[85vw] md:w-[72px] p-3 md:px-2.5 md:py-3" : "w-72 max-w-[85vw] md:w-[264px] p-3.5"
          } ${
            sidebarOpen ? "translate-x-0 shadow-[var(--shadow-float)]" : "-translate-x-full md:translate-x-0"
          }`}
        >
          {/* Top Bar inside Opened Sidebar (Desktop expanded + Mobile drawer) */}
          <div
            className={`flex items-center justify-between pb-2.5 mb-2.5 border-b border-[var(--hairline)] shrink-0 ${
              sidebarCollapsed ? "md:hidden" : ""
            }`}
          >
            <span className="px-1 text-[12px] font-semibold text-[var(--brand-900)]">
              Menu Navigasi
            </span>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden inline-flex items-center gap-1.5 px-2.5 h-8 rounded-[10px] bg-[var(--surface-secondary)] hover:bg-[var(--bg-alt)] text-[var(--brand-900)] text-[12px] font-medium transition-colors"
              aria-label="Tutup Sidebar"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Tutup</span>
            </button>
            <button
              type="button"
              onClick={closeDesktopSidebar}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 h-8 rounded-[10px] bg-[var(--surface-secondary)] hover:bg-[var(--bg-alt)] text-[var(--brand-900)] text-[12px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)]"
              aria-label="Tutup Sidebar"
              title="Tutup Sidebar"
            >
              <PanelLeftClose className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Tutup</span>
            </button>
          </div>

          <nav aria-label="Navigasi Pengelola CMS" className="space-y-2.5 flex-1">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-0.5">
                {sidebarCollapsed ? (
                  gIdx > 0 && (
                    <div
                      aria-hidden="true"
                      className="hidden md:block mx-auto w-6 h-[1px] bg-[var(--hairline)] my-2"
                    />
                  )
                ) : null}
                <div
                  className={`px-3 pt-1 pb-0.5 text-[11px] font-semibold text-[var(--text-secondary)] truncate ${
                    sidebarCollapsed ? "md:hidden" : ""
                  }`}
                >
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
                      className={`relative flex items-center h-[35px] rounded-[10px] text-[13px] transition-colors duration-150 ${
                        sidebarCollapsed
                          ? "justify-between px-3 md:justify-center md:px-0 md:w-10 md:h-9 md:rounded-[11px] md:mx-auto"
                          : "justify-between px-3"
                      } ${
                        isActive
                          ? sidebarCollapsed
                            ? "bg-[var(--brand-50)] text-[var(--brand-700)] md:bg-[var(--brand-600)] md:text-white md:shadow-[0_4px_12px_rgba(0,110,69,0.24)] font-semibold"
                            : "bg-[var(--brand-50)] text-[var(--brand-700)] font-semibold"
                          : "text-[var(--text-secondary)] font-medium hover:bg-[var(--surface-secondary)] hover:text-[var(--brand-900)]"
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-2 bottom-2 w-[2.5px] rounded-full bg-[var(--brand-600)] ${
                            sidebarCollapsed ? "md:hidden" : ""
                          }`}
                        />
                      )}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-[17px] h-[17px] shrink-0 ${
                            isActive
                              ? sidebarCollapsed
                                ? "text-[var(--brand-600)] md:text-white"
                                : "text-[var(--brand-600)]"
                              : "text-[var(--text-secondary)]"
                          }`}
                          strokeWidth={1.6}
                        />
                        <span
                          className={`truncate whitespace-nowrap ${
                            sidebarCollapsed ? "md:hidden" : ""
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      {item.badge && (
                        <>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                              sidebarCollapsed ? "md:hidden" : ""
                            } ${
                              isActive
                                ? "bg-white text-[var(--brand-700)] border border-[var(--hairline)]"
                                : "bg-[var(--surface-secondary)] text-[var(--brand-ink)]"
                            }`}
                          >
                            {item.badge}
                          </span>
                          {sidebarCollapsed && (
                            <span
                              aria-hidden="true"
                              className={`hidden md:block absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-white" : "bg-[var(--brand-600)]"
                              }`}
                            />
                          )}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="pt-3 mt-3 border-t border-[var(--hairline)] shrink-0">
            {sidebarCollapsed ? (
              <div
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setRailTooltip({
                    label: "Proteksi Sesi & WAF Aktif (24/7)",
                    top: rect.top + rect.height / 2,
                  });
                }}
                onMouseLeave={() => setRailTooltip(null)}
                className="hidden md:flex w-11 h-9 mx-auto rounded-[10px] bg-[var(--surface-secondary)] border border-[var(--hairline)] items-center justify-center text-[var(--brand-700)]"
              >
                <ShieldCheck className="w-4 h-4" strokeWidth={1.6} />
              </div>
            ) : null}
            <div
              className={`px-3 py-2.5 bg-[var(--surface-secondary)] rounded-[14px] border border-[var(--hairline)] space-y-0.5 ${
                sidebarCollapsed ? "md:hidden" : ""
              }`}
            >
              <div className="flex items-center gap-1.5 text-[var(--brand-700)] text-[12px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                <span>Proteksi Sesi &amp; WAF Aktif</span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
                Audit aktivitas dan penyaringan lalu lintas berjalan otomatis 24/7.
              </p>
            </div>
          </div>
        </aside>

        {/* Content Area matched cleanly to public landing page --bg */}
        <main
          className={`flex-1 w-full min-w-0 max-w-full p-4 sm:p-8 pt-20 sm:pt-24 bg-[var(--bg)] min-h-screen transition-[margin-left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sidebarCollapsed ? "md:ml-[72px]" : "md:ml-[264px]"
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
