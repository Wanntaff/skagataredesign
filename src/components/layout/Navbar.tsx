"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  ChevronDown,
  Menu,
  Check,
  Building2,
  UserCheck,
  History,
  Layers,
  Network,
  Users,
  Wrench,
  BookOpen,
  Award,
  ShieldCheck,
  Briefcase,
  Laptop,
  Mail,
  MessageSquare,
  FileCheck2,
  ClipboardList,
  Newspaper,
  ExternalLink,
} from "lucide-react";
import { useCMS } from "@/lib/store";
import ProgramLogoIcon, { MajorLogoKind } from "@/components/layout/ProgramLogoIcon";

type PanelKey = "profil" | "majors" | "pokja" | "layanan" | null;
type NavKey = "beranda" | "profil" | "majors" | "pokja" | "career" | "layanan" | "news";
type NavMode = "auto" | "hamburger";

const NAV_INDICATOR_TRANSITION =
  "transform 450ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)";

const PANEL_MAX_WIDTH: Record<Exclude<PanelKey, null>, number> = {
  profil: 760,
  majors: 960,
  pokja: 920,
  layanan: 840,
};

function getActiveNavKey(pathname: string | null): NavKey | null {
  if (!pathname) return null;
  if (pathname === "/") return "beranda";
  if (pathname.startsWith("/profil")) return "profil";
  if (
    pathname.startsWith("/jurusan") ||
    pathname.startsWith("/program-keahlian") ||
    pathname.startsWith("/kuis-jurusan")
  ) {
    return "majors";
  }
  if (pathname.startsWith("/karir")) return "career";
  if (pathname.startsWith("/layanan")) return "layanan";
  if (pathname.startsWith("/kabar")) return "news";
  return null;
}

interface NavbarProps {
  onOpenSearch: () => void;
  onOpenDrawer: () => void;
  isDrawerOpen: boolean;
  menuButtonRef: React.RefObject<HTMLButtonElement>;
  searchButtonRef: React.RefObject<HTMLButtonElement>;
}

export default function Navbar({
  onOpenSearch,
  onOpenDrawer,
  isDrawerOpen,
  menuButtonRef,
  searchButtonRef,
}: NavbarProps) {
  const pathname = usePathname();
  const { navLinks, schoolInfo } = useCMS();
  const [openPanel, setOpenPanel] = useState<PanelKey>(null);
  const [hoveredKey, setHoveredKey] = useState<NavKey | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastScrollThreshold, setIsPastScrollThreshold] = useState(false);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [isFocusWithinNav, setIsFocusWithinNav] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(false);
  const [activeProgressDot, setActiveProgressDot] = useState(0);
  const [capsuleBounds, setCapsuleBounds] = useState<{
    full: number;
    compact: number;
    dotsOffsetX: number;
  } | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [navMode, setNavMode] = useState<NavMode>("auto");
  const [indicatorY, setIndicatorY] = useState<number>(37);
  const [panelLeft, setPanelLeft] = useState<number | null>(null);
  const [activeIndicator, setActiveIndicator] = useState<{
    x: number;
    measured: boolean;
    animate: boolean;
  }>({ x: 0, measured: false, animate: false });
  const [hoverIndicator, setHoverIndicator] = useState<{
    x: number;
    visible: boolean;
  }>({ x: 0, visible: false });

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const collapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openPanelRef = useRef<PanelKey>(null);
  const hoverOpenedRef = useRef<{ key: PanelKey; at: number }>({ key: null, at: 0 });
  const navContainerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const brandLinkRef = useRef<HTMLAnchorElement>(null);
  const brandTextRef = useRef<HTMLSpanElement>(null);
  const navListRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Partial<Record<NavKey, HTMLSpanElement | null>>>({});
  const triggerRefs = useRef<Partial<Record<Exclude<PanelKey, null>, HTMLButtonElement | null>>>({});
  const panelInnerRef = useRef<HTMLDivElement>(null);
  const hasMeasuredRef = useRef(false);
  const prevActiveKeyRef = useRef<NavKey | null>(null);
  const lastEnvSigRef = useRef<string>("");

  const activeKey = getActiveNavKey(pathname);

  const closePanel = useCallback(() => {
    openPanelRef.current = null;
    hoverOpenedRef.current = { key: null, at: 0 };
    setOpenPanel(null);
  }, []);

  const setLabelRef = useCallback(
    (key: NavKey) => (el: HTMLSpanElement | null) => {
      labelRefs.current[key] = el;
    },
    []
  );

  const setTriggerRef = useCallback(
    (key: Exclude<PanelKey, null>) => (el: HTMLButtonElement | null) => {
      triggerRefs.current[key] = el;
    },
    []
  );

  const measureLabelMetrics = useCallback(
    (key: NavKey, width: number): { x: number; y: number } | null => {
      const navEl = navListRef.current;
      const labelEl = labelRefs.current[key];
      if (!navEl || !labelEl) return null;
      const navRect = navEl.getBoundingClientRect();
      const labelRect = labelEl.getBoundingClientRect();
      if (navRect.width === 0 || labelRect.width === 0) return null;

      const x = labelRect.left - navRect.left + (labelRect.width - width) / 2;
      let y = labelRect.bottom - navRect.top + 6;
      const barRect = barRef.current?.getBoundingClientRect();
      if (barRect && barRect.height > 0) {
        const maxTopInNav = barRect.bottom - 10 - 2 - navRect.top;
        y = Math.min(y, maxTopInNav);
      }
      return { x, y };
    },
    []
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    if (!activeKey) {
      prevActiveKeyRef.current = null;
      return;
    }

    const metrics = measureLabelMetrics(activeKey, 20);
    if (!metrics) return;

    const shouldAnimate =
      hasMeasuredRef.current &&
      prevActiveKeyRef.current !== null &&
      prevActiveKeyRef.current !== activeKey &&
      !prefersReducedMotion;

    hasMeasuredRef.current = true;
    prevActiveKeyRef.current = activeKey;

    setIndicatorY((prevY) => (Math.abs(prevY - metrics.y) < 0.25 ? prevY : metrics.y));
    setActiveIndicator((prev) => {
      if (
        prev.measured &&
        Math.abs(prev.x - metrics.x) < 0.25 &&
        prev.animate === shouldAnimate
      ) {
        return prev;
      }
      return { x: metrics.x, measured: true, animate: shouldAnimate };
    });
  }, [activeKey, navMode, prefersReducedMotion, measureLabelMetrics, navLinks]);

  const evaluateNavSafety = useCallback(() => {
    const barEl = barRef.current;
    const navEl = navListRef.current;
    if (!barEl || typeof window === "undefined") return;

    const vw = window.innerWidth;
    const isDesktop = vw >= 1224;
    setIsDesktopViewport(isDesktop);
    const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const envSig = `${vw}|${rootPx.toFixed(2)}`;

    if (lastEnvSigRef.current !== envSig) {
      lastEnvSigRef.current = envSig;
      if (navMode !== "auto") {
        setNavMode("auto");
        return;
      }
    }

    const resolvedVisual: "full" | "hamburger" =
      navMode === "hamburger" || (navMode === "auto" && !isDesktop)
        ? "hamburger"
        : "full";

    if (resolvedVisual !== "hamburger" && navEl && navEl.offsetParent !== null) {
      const containerEl = navContainerRef.current;
      const containerW = containerEl ? containerEl.clientWidth : barEl.clientWidth;
      const cs = getComputedStyle(barEl);
      const minBrandGap = parseFloat(cs.getPropertyValue("--nav-gap-min-brand")) || 40;
      const minActionsGap = parseFloat(cs.getPropertyValue("--nav-gap-min-actions")) || 32;
      const inset = parseFloat(cs.getPropertyValue("--nav-inset")) || 12;

      const brandW = brandLinkRef.current?.getBoundingClientRect().width || 0;
      const navW = navEl.scrollWidth;
      const actionsW = actionsRef.current?.getBoundingClientRect().width || 0;
      const dotsSlotW = 54;
      const dotsReserveGap = 28;
      const computedCompact = Math.min(
        containerW,
        Math.ceil(inset * 2 + brandW + dotsReserveGap * 2 + dotsSlotW + actionsW)
      );
      const dotsOffsetX = Math.round(((brandW - actionsW) / 2) * 10) / 10;
      setCapsuleBounds((prev) =>
        prev &&
        Math.abs(prev.full - containerW) < 1 &&
        Math.abs(prev.compact - computedCompact) < 1 &&
        Math.abs(prev.dotsOffsetX - dotsOffsetX) < 0.5
          ? prev
          : { full: containerW, compact: computedCompact, dotsOffsetX }
      );

      const navItems = Array.from(navEl.querySelectorAll<HTMLElement>("a, button"));
      const navOverflows =
        navW > Math.max(0, containerW - inset * 2) ||
        navItems.some((item) => {
          const sp = item.querySelector("span");
          return sp ? sp.getBoundingClientRect().height > rootPx * 1.65 : false;
        });

      const availBrandGap = containerW / 2 - navW / 2 - inset - brandW;
      const availActionsGap = containerW / 2 - navW / 2 - inset - actionsW;
      const brandTooClose = availBrandGap < minBrandGap - 1;
      const actionsTooClose = availActionsGap < minActionsGap - 1;
      const colCollides = availBrandGap < 0 || availActionsGap < 0;

      if (navOverflows || brandTooClose || actionsTooClose || colCollides) {
        closePanel();
        setNavMode("hamburger");
        return;
      }

      if (activeKey) {
        const metrics = measureLabelMetrics(activeKey, 20);
        if (metrics) {
          setIndicatorY((prevY) => (Math.abs(prevY - metrics.y) < 0.25 ? prevY : metrics.y));
          setActiveIndicator((prev) =>
            Math.abs(prev.x - metrics.x) < 0.25 && prev.measured
              ? prev
              : { x: metrics.x, measured: true, animate: false }
          );
        }
      }
    }
  }, [navMode, activeKey, closePanel, measureLabelMetrics]);

  useLayoutEffect(() => {
    evaluateNavSafety();
  }, [evaluateNavSafety, navLinks]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => evaluateNavSafety());
      if (navContainerRef.current) ro.observe(navContainerRef.current);
      if (navListRef.current) ro.observe(navListRef.current);
      if (document.documentElement) ro.observe(document.documentElement);
    }

    const onResize = () => evaluateNavSafety();
    window.addEventListener("resize", onResize, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => evaluateNavSafety()).catch(() => {});
    }

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [evaluateNavSafety]);

  useLayoutEffect(() => {
    if (!openPanel) {
      setPanelLeft(null);
      return;
    }

    const updatePanelPos = () => {
      const containerEl = navContainerRef.current;
      const triggerEl = triggerRefs.current[openPanel];
      const panelEl = panelInnerRef.current;
      if (!containerEl || !triggerEl || !panelEl) return;

      const cRect = containerEl.getBoundingClientRect();
      const tRect = triggerEl.getBoundingClientRect();
      const panelWidth = panelEl.offsetWidth || panelEl.getBoundingClientRect().width;
      const viewportMargin = 24;
      const triggerCenter = tRect.left + tRect.width / 2;
      const idealLeft = triggerCenter - panelWidth / 2;
      const minLeft = viewportMargin;
      const maxLeft = Math.max(viewportMargin, window.innerWidth - viewportMargin - panelWidth);
      const clampedLeft = Math.max(minLeft, Math.min(maxLeft, idealLeft));
      setPanelLeft(clampedLeft - cRect.left);
    };

    updatePanelPos();
    window.addEventListener("resize", updatePanelPos, { passive: true });
    return () => window.removeEventListener("resize", updatePanelPos);
  }, [openPanel, navMode]);

  useLayoutEffect(() => {
    if (!hoveredKey || hoveredKey === activeKey || openPanel === hoveredKey) {
      setHoverIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const metrics = measureLabelMetrics(hoveredKey, 12);
    if (!metrics) {
      setHoverIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    setHoverIndicator({ x: metrics.x, visible: true });
  }, [hoveredKey, activeKey, openPanel, navMode, measureLabelMetrics]);

  const isNavVisible = (id: string) => {
    if (!navLinks || !Array.isArray(navLinks) || navLinks.length === 0) return true;
    const item = navLinks.find((n) => n.id === id);
    return item ? item.isVisible !== false : true;
  };

  useEffect(() => {
    const syncScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 12);
      setIsPastScrollThreshold((prev) => {
        if (y > 130) return true;
        if (y < 70) return false;
        return prev;
      });
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.max(0, Math.min(1, y / maxScroll));
      const dotIdx = Math.min(4, Math.floor(ratio * 4.999));
      setActiveProgressDot((prev) => (prev === dotIdx ? prev : dotIdx));
    };
    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
      if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
    };
  }, [pathname]);

  useEffect(() => {
    closePanel();
  }, [pathname, closePanel]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openPanelRef.current) {
        closePanel();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(e.target as Node)
      ) {
        closePanel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [closePanel]);

  const scheduleClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => closePanel(), 160);
  };

  const openPanelWithCancel = (key: PanelKey) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    if (openPanelRef.current !== key) {
      hoverOpenedRef.current = { key, at: Date.now() };
    }
    openPanelRef.current = key;
    setOpenPanel(key);
  };

  const togglePanel = (key: PanelKey) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    // Avoid closing a panel immediately when pointer hover + click fire sequentially
    if (
      hoverOpenedRef.current.key === key &&
      Date.now() - hoverOpenedRef.current.at < 500
    ) {
      hoverOpenedRef.current = { key: null, at: 0 };
      openPanelRef.current = key;
      setOpenPanel(key);
      return;
    }
    hoverOpenedRef.current = { key: null, at: 0 };
    const next = openPanelRef.current === key ? null : key;
    openPanelRef.current = next;
    setOpenPanel(next);
  };

  const profileItems = [
    { href: "/profil", label: "Data Pokok & Profil", desc: "NPSN, akreditasi, rombel & data resmi", icon: Building2 },
    { href: "/profil/sambutan", label: "Sambutan Kepala Sekolah", desc: "Arahan pimpinan & visi pendidikan", icon: UserCheck },
    { href: "/profil/sejarah", label: "Sejarah STM 2 Jetis", desc: "Perjalanan sejak berdiri tahun 1952", icon: History },
    { href: "/profil/visi-misi", label: "Visi, Misi & 4 Pilar", desc: "Ketarunaan, wirausaha, teknologi & budaya", icon: Layers },
    { href: "/profil/struktur-organisasi", label: "Struktur Organisasi", desc: "Tata kelola & manajemen sekolah", icon: Network },
    { href: "/profil/sdm", label: "Pendidik & Tenaga Kependidikan", desc: "Direktori guru & staf aktif", icon: Users },
    { href: "/profil/fasilitas", label: "Fasilitas Bengkel & Lab", desc: "Sarana praktik standar industri", icon: Wrench },
  ];

  const majorItems: {
    href: string;
    label: string;
    sub: string;
    kind: MajorLogoKind;
    logoSrc: string;
  }[] = [
    { href: "/jurusan/broadcasting-perfilman", label: "Broadcasting & Perfilman", sub: "Studio Skagata TV", kind: "bp", logoSrc: "/media/majors/bp.webp" },
    { href: "/jurusan/teknik-jaringan-komputer-telekomunikasi", label: "Teknik Jaringan Komputer", sub: "Fiber Optik & Cloud", kind: "tjkt", logoSrc: "/media/majors/tjkt.webp" },
    { href: "/jurusan/desain-pemodelan-informasi-bangunan", label: "Desain Informasi Bangunan", sub: "Arsitektur 3D BIM", kind: "dpib", logoSrc: "/media/majors/dpib.webp" },
    { href: "/jurusan/teknik-konstruksi-perumahan", label: "Konstruksi & Perumahan", sub: "Struktur Bangunan", kind: "tkp", logoSrc: "/media/majors/tkp.webp" },
    { href: "/jurusan/teknik-elektronika", label: "Teknik Elektronika", sub: "Kelas Industri Modena", kind: "te", logoSrc: "/media/majors/te.webp" },
    { href: "/jurusan/teknik-ketenagalistrikan", label: "Teknik Ketenagalistrikan", sub: "Tenaga & Panel Surya", kind: "tkl", logoSrc: "/media/majors/tkl.webp" },
    { href: "/jurusan/teknik-kendaraan-ringan-otomotif", label: "Kendaraan Ringan Otomotif", sub: "Injeksi EFI & Kendaraan Listrik", kind: "tkr", logoSrc: "/media/majors/tkr.webp" },
    { href: "/jurusan/teknik-pemesinan", label: "Teknik Pemesinan", sub: "Pusat Pemesinan CNC", kind: "tp", logoSrc: "/media/majors/tp.webp" },
  ];

  const pokjaItems = [
    { href: "http://perpustakaan.smkn3jogja.sch.id/", label: "Perpustakaan Widura", desc: "Katalog OPAC & literasi digital", external: true, icon: BookOpen },
    { href: "https://bnsp.go.id/detaillsp?id=1008", label: "LSP P1 SMKN 3 Yogyakarta", desc: "Sertifikasi kompetensi BNSP", external: true, icon: Award },
    { href: "http://smm.smkn3jogja.sch.id/", label: "Penjaminan Mutu", desc: "SPMI & audit mutu internal", external: true, icon: ShieldCheck },
    { href: "http://tefa.skagata.sch.id/", label: "BLUD & Teaching Factory", desc: "Unit produksi & layanan terapan", external: true, icon: Briefcase },
    { href: "/layanan", label: "Bimbingan & Konseling", desc: "Konsultasi studi & karir siswa", external: false, icon: Users },
    { href: "/layanan", label: "PLIS! ICT Center", desc: "Layanan jaringan & infrastruktur digital", external: false, icon: Laptop },
    { href: "/profil/visi-misi", label: "Kesiswaan & Ketarunaan", desc: "Pembinaan disiplin & karakter taruna", external: false, icon: Layers },
    { href: "/kabar", label: "OSIS Skagata", desc: "Kegiatan & organisasi kesiswaan", external: false, icon: Newspaper },
  ];

  const layananItems = [
    { href: "http://kelasiber.skagata.sch.id/", label: "LMS Kelasiber", desc: "Platform e-learning & ujian daring", external: true, icon: Laptop },
    { href: "http://email.smkn3jogja.sch.id/", label: "Email Sekolah", desc: "Surel resmi domain @smkn3jogja.sch.id", external: true, icon: Mail },
    { href: schoolInfo?.mendengarUrl || "https://kamimendengar.skagata.sch.id/", label: "Skagata Mendengar", desc: "Kanal aspirasi & pengaduan resmi", external: true, icon: MessageSquare },
    { href: "/layanan", label: "Informasi Publik & Regulasi", desc: "Daftar layanan & keterbukaan informasi", external: false, icon: FileCheck2 },
    { href: "https://forms.gle/4ieEgX1dudo8ULyV9", label: "Legalisasi Ijazah Daring", desc: "Permohonan legalisasi untuk alumni", external: true, icon: Award },
    { href: "http://kelasiber.skagata.sch.id/", label: "Daftar Ulang XI & XII", desc: "Registrasi berkala peserta didik", external: true, icon: ClipboardList },
    { href: "/kabar?category=SPMB", label: "Daftar Ulang Siswa Baru", desc: "Panduan & berkas SPMB 2026", external: false, icon: ClipboardList },
  ];

  const linkBaseClass = (highlighted: boolean) =>
    `min-h-[44px] inline-flex items-center rounded-full text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
      highlighted ? "text-white" : "text-[var(--nav-link-muted)] hover:text-white"
    }`;

  const linkPadStyle = {
    paddingLeft: "var(--nav-link-px)",
    paddingRight: "var(--nav-link-px)",
  };

  const isDesktopCompact =
    navMode === "auto" &&
    isDesktopViewport &&
    !prefersReducedMotion &&
    isPastScrollThreshold &&
    !isPointerInside &&
    !isFocusWithinNav &&
    openPanel === null;

  const isMobileScrolled =
    (!isDesktopViewport || navMode === "hamburger") && isScrolled;

  const isActiveIndicatorVisible =
    activeKey !== null &&
    activeIndicator.measured &&
    openPanel !== activeKey &&
    !isDesktopCompact;

  const handleContainerPointerEnter = () => {
    if (collapseTimerRef.current) {
      clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    setIsPointerInside(true);
  };

  const handleContainerPointerLeave = () => {
    if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
    collapseTimerRef.current = setTimeout(() => {
      setIsPointerInside(false);
    }, 180);
  };

  const handleContainerFocusCapture = () => {
    if (collapseTimerRef.current) {
      clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    setIsFocusWithinNav(true);
  };

  const handleContainerBlurCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    const nextTarget = e.relatedTarget as Node | null;
    if (!nextTarget || !navContainerRef.current?.contains(nextTarget)) {
      setIsFocusWithinNav(false);
    }
  };

  return (
    <header
      className="fixed inset-x-0 z-40 pointer-events-none"
      style={{ top: "var(--nav-top)" }}
    >
      <div
        ref={navContainerRef}
        onMouseEnter={handleContainerPointerEnter}
        onMouseLeave={handleContainerPointerLeave}
        onFocusCapture={handleContainerFocusCapture}
        onBlurCapture={handleContainerBlurCapture}
        className={`nav-layout-anchor relative mx-auto ${
          isDesktopCompact ? "pointer-events-none" : "pointer-events-auto"
        }`}
        style={{ width: "min(var(--nav-max), calc(100% - 32px))" }}
      >
        <div
          ref={barRef}
          data-nav-mode={navMode}
          data-nav-compact={isDesktopCompact ? "true" : "false"}
          data-nav-mobile-scrolled={isMobileScrolled ? "true" : "false"}
          style={{
            maxWidth:
              isDesktopViewport && navMode === "auto" && capsuleBounds
                ? `${isDesktopCompact ? capsuleBounds.compact : capsuleBounds.full}px`
                : "100%",
          }}
          className={`nav-bar-pill pointer-events-auto rounded-full ${
            isScrolled
              ? "liquid-glass-nav liquid-glass-nav-scrolled shadow-[var(--shadow-float)]"
              : "liquid-glass-nav shadow-[var(--shadow-sm)]"
          }`}
        >
          {/* Left Column: 40px Logo Emblem + Two-Tier Brand Lockup */}
          <Link
            ref={brandLinkRef}
            href="/"
            className="nav-brand-col inline-flex items-center gap-[10px] min-w-0 min-h-[44px] rounded-full text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <img
              src={schoolInfo.logoUrl || "/media/school/logo.webp"}
              alt={`Logo ${schoolInfo.name || "SMK Negeri 3 Yogyakarta"}`}
              width={40}
              height={40}
              className="w-[40px] h-[40px] object-contain shrink-0 rounded-full ring-1 ring-white/30"
            />
            <span
              ref={brandTextRef}
              className="nav-brand-lockup whitespace-nowrap text-white"
            >
              <span className="nav-brand-primary">SKAGATA</span>
              <span className="nav-brand-sub">{schoolInfo.name || "SMK Negeri 3 Yogyakarta"}</span>
            </span>
          </Link>

          {/* Center Column: Desktop Primary Navigation (uniform 24px gap via 12px padding) */}
          <nav
            ref={navListRef}
            aria-label="Navigasi Utama"
            onMouseLeave={() => setHoveredKey(null)}
            className="nav-desktop-links relative items-center gap-0"
          >
            {/* Shared sliding indicator (20px x 2px, transform-only) */}
            <span
              aria-hidden="true"
              data-nav-indicator="active"
              className="pointer-events-none nav-indicator-line"
              style={{
                position: "absolute",
                top: `${indicatorY}px`,
                left: 0,
                width: "20px",
                height: "2px",
                borderRadius: "2px",
                backgroundColor: "var(--nav-indicator)",
                transform: `translate3d(${activeIndicator.x}px, 0, 0)`,
                opacity: isActiveIndicatorVisible ? 1 : 0,
                transition:
                  activeIndicator.animate && !prefersReducedMotion
                    ? NAV_INDICATOR_TRANSITION
                    : "none",
              }}
            />

            {/* Shared hover preview indicator (12px x 2px at 40% opacity on non-active link) */}
            <span
              aria-hidden="true"
              data-nav-indicator="hover"
              className="pointer-events-none nav-indicator-line"
              style={{
                position: "absolute",
                top: `${indicatorY}px`,
                left: 0,
                width: "12px",
                height: "2px",
                borderRadius: "2px",
                backgroundColor: "var(--nav-indicator)",
                transform: `translate3d(${hoverIndicator.x}px, 0, 0)`,
                opacity: hoverIndicator.visible ? 0.4 : 0,
                transition: prefersReducedMotion
                  ? "none"
                  : "opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />

            {isNavVisible("home") && (
              <Link
                href="/"
                aria-current={activeKey === "beranda" ? "page" : undefined}
                onMouseEnter={() => setHoveredKey("beranda")}
                onMouseLeave={() =>
                  setHoveredKey((prev) => (prev === "beranda" ? null : prev))
                }
                style={linkPadStyle}
                className={linkBaseClass(activeKey === "beranda")}
              >
                <span ref={setLabelRef("beranda")}>Beranda</span>
              </Link>
            )}

            {isNavVisible("profile") && (
              <div
                onMouseEnter={() => {
                  setHoveredKey("profil");
                  openPanelWithCancel("profil");
                }}
                onMouseLeave={() => {
                  setHoveredKey((prev) => (prev === "profil" ? null : prev));
                  scheduleClose();
                }}
              >
                <button
                  ref={setTriggerRef("profil")}
                  type="button"
                  aria-current={activeKey === "profil" ? "page" : undefined}
                  aria-expanded={openPanel === "profil"}
                  aria-controls="nav-panel-profil"
                  aria-haspopup="true"
                  onClick={() => togglePanel("profil")}
                  style={linkPadStyle}
                  className={linkBaseClass(
                    activeKey === "profil" || openPanel === "profil"
                  )}
                >
                  <span ref={setLabelRef("profil")}>Profil</span>
                  <ChevronDown
                    className={`ml-[4px] w-3 h-3 shrink-0 transition-[transform,opacity] duration-200 ${
                      openPanel === "profil" ? "rotate-180 opacity-100" : "opacity-60"
                    }`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}

            {isNavVisible("majors") && (
              <div
                onMouseEnter={() => {
                  setHoveredKey("majors");
                  openPanelWithCancel("majors");
                }}
                onMouseLeave={() => {
                  setHoveredKey((prev) => (prev === "majors" ? null : prev));
                  scheduleClose();
                }}
              >
                <button
                  ref={setTriggerRef("majors")}
                  type="button"
                  aria-current={activeKey === "majors" ? "page" : undefined}
                  aria-expanded={openPanel === "majors"}
                  aria-controls="nav-panel-majors"
                  aria-haspopup="true"
                  onClick={() => togglePanel("majors")}
                  style={linkPadStyle}
                  className={linkBaseClass(
                    activeKey === "majors" || openPanel === "majors"
                  )}
                >
                  <span ref={setLabelRef("majors")}>Program Keahlian</span>
                  <ChevronDown
                    className={`ml-[4px] w-3 h-3 shrink-0 transition-[transform,opacity] duration-200 ${
                      openPanel === "majors" ? "rotate-180 opacity-100" : "opacity-60"
                    }`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}

            {isNavVisible("pokja") && (
              <div
                onMouseEnter={() => {
                  setHoveredKey("pokja");
                  openPanelWithCancel("pokja");
                }}
                onMouseLeave={() => {
                  setHoveredKey((prev) => (prev === "pokja" ? null : prev));
                  scheduleClose();
                }}
              >
                <button
                  ref={setTriggerRef("pokja")}
                  type="button"
                  aria-current={activeKey === "pokja" ? "page" : undefined}
                  aria-expanded={openPanel === "pokja"}
                  aria-controls="nav-panel-pokja"
                  aria-haspopup="true"
                  onClick={() => togglePanel("pokja")}
                  style={linkPadStyle}
                  className={linkBaseClass(
                    activeKey === "pokja" || openPanel === "pokja"
                  )}
                >
                  <span ref={setLabelRef("pokja")}>Pokja &amp; Unit</span>
                  <ChevronDown
                    className={`ml-[4px] w-3 h-3 shrink-0 transition-[transform,opacity] duration-200 ${
                      openPanel === "pokja" ? "rotate-180 opacity-100" : "opacity-60"
                    }`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}

            {isNavVisible("career") && (
              <Link
                href="/karir"
                aria-current={activeKey === "career" ? "page" : undefined}
                onMouseEnter={() => setHoveredKey("career")}
                onMouseLeave={() =>
                  setHoveredKey((prev) => (prev === "career" ? null : prev))
                }
                style={linkPadStyle}
                className={linkBaseClass(activeKey === "career")}
              >
                <span ref={setLabelRef("career")}>Bursa Kerja</span>
              </Link>
            )}

            {isNavVisible("services") && (
              <div
                onMouseEnter={() => {
                  setHoveredKey("layanan");
                  openPanelWithCancel("layanan");
                }}
                onMouseLeave={() => {
                  setHoveredKey((prev) => (prev === "layanan" ? null : prev));
                  scheduleClose();
                }}
              >
                <button
                  ref={setTriggerRef("layanan")}
                  type="button"
                  aria-current={activeKey === "layanan" ? "page" : undefined}
                  aria-expanded={openPanel === "layanan"}
                  aria-controls="nav-panel-layanan"
                  aria-haspopup="true"
                  onClick={() => togglePanel("layanan")}
                  style={linkPadStyle}
                  className={linkBaseClass(
                    activeKey === "layanan" || openPanel === "layanan"
                  )}
                >
                  <span ref={setLabelRef("layanan")}>Layanan</span>
                  <ChevronDown
                    className={`ml-[4px] w-3 h-3 shrink-0 transition-[transform,opacity] duration-200 ${
                      openPanel === "layanan" ? "rotate-180 opacity-100" : "opacity-60"
                    }`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}

            {isNavVisible("news") && (
              <Link
                href="/kabar"
                aria-current={activeKey === "news" ? "page" : undefined}
                onMouseEnter={() => setHoveredKey("news")}
                onMouseLeave={() =>
                  setHoveredKey((prev) => (prev === "news" ? null : prev))
                }
                style={linkPadStyle}
                className={linkBaseClass(activeKey === "news")}
              >
                <span ref={setLabelRef("news")}>Kabar</span>
              </Link>
            )}
          </nav>

          {/* Compact Scroll Orientation Dots (visible only when scrolled desktop capsule contracts) */}
          <div
            aria-hidden="true"
            className="nav-compact-dots"
            style={{
              left: capsuleBounds
                ? `calc(50% + ${capsuleBounds.dotsOffsetX}px)`
                : "50%",
            }}
          >
            {[0, 1, 2, 3, 4].map((dotIdx) => (
              <span
                key={dotIdx}
                data-active={activeProgressDot === dotIdx ? "true" : "false"}
                className="nav-compact-dot"
              />
            ))}
          </div>

          {/* Right Column: Actions (40px Search + 12px + 40px SPMB Pill | Hamburger 40px) */}
          <div ref={actionsRef} className="nav-actions-col flex items-center shrink-0">
            <button
              ref={searchButtonRef}
              type="button"
              onClick={onOpenSearch}
              className="w-[40px] h-[40px] rounded-full text-white opacity-[0.78] hover:opacity-100 flex items-center justify-center shrink-0 transition-opacity duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
              title="Pencarian cepat (Ctrl+K)"
              aria-label="Cari informasi sekolah"
            >
              <Search className="w-[24px] h-[24px]" strokeWidth={1.5} aria-hidden="true" />
            </button>

            <Link
              href="/kabar?category=SPMB"
              className="nav-desktop-spmb items-center justify-center h-[40px] px-[18px] rounded-full bg-white hover:bg-[#E4F5EE] text-[var(--brand-700)] text-[0.9375rem] font-semibold whitespace-nowrap transition-colors duration-200 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              SPMB 2026
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={onOpenDrawer}
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-nav-sheet"
              aria-label="Buka menu navigasi"
              className="nav-mobile-menu-btn w-[40px] h-[40px] rounded-full items-center justify-center shrink-0 text-white opacity-[0.78] hover:opacity-100 transition-opacity duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <Menu className="w-[24px] h-[24px]" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Floating Glass Mega-Panels (12px below bar, centered on trigger, 24px viewport safe edge + hover bridge) */}
        {openPanel && (
          <div
            onMouseEnter={() => openPanelWithCancel(openPanel)}
            onMouseLeave={scheduleClose}
            style={{
              top: "calc(100% + 12px)",
              left: panelLeft !== null ? `${panelLeft}px` : "50%",
              transform: panelLeft !== null ? undefined : "translateX(-50%)",
              width: `min(${PANEL_MAX_WIDTH[openPanel]}px, calc(100vw - 48px))`,
            }}
            className="nav-desktop-panel-wrap absolute z-50"
          >
            <div
              aria-hidden="true"
              className="absolute -top-[14px] inset-x-0 h-[14px]"
            />
            <div
              ref={panelInnerRef}
              id={`nav-panel-${openPanel}`}
              className="liquid-glass liquid-glass-scrolled rounded-[24px] shadow-[var(--shadow-float)] p-6 animate-fadeIn w-full"
            >
              {openPanel === "profil" && (
                <div>
                  <div className="flex items-center justify-between pb-4 mb-4 border-b-[0.5px] border-[var(--hairline)]">
                    <div>
                      <span className="text-[13px] font-semibold text-[var(--brand-ink)] block">
                        Profil Institusi
                      </span>
                      <span className="text-[13px] text-[var(--text-secondary)]">
                        Identitas resmi SMK Negeri 3 Yogyakarta sejak 1952
                      </span>
                    </div>
                    <Link
                      href="/profil"
                      onClick={closePanel}
                      className="text-[13px] font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4"
                    >
                      Lihat Data Pokok
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {profileItems.map((item) => {
                      const Icon = item.icon;
                      const isCurrent = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={isCurrent ? "page" : undefined}
                          onClick={closePanel}
                          className="group flex items-start gap-3 p-3 rounded-[12px] hover:bg-[var(--sage-100)] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)] focus-visible:outline-offset-2"
                        >
                          <span className="w-9 h-9 rounded-[10px] bg-[var(--brand-50)] text-[var(--brand-ink)] flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span
                              className={`text-[14px] font-semibold transition-colors block ${
                                isCurrent
                                  ? "text-[var(--brand-700)]"
                                  : "text-[var(--text)] group-hover:text-[var(--brand-700)]"
                              }`}
                            >
                              {item.label}
                            </span>
                            <span className="text-[12px] text-[var(--text-secondary)] block leading-snug mt-0.5">
                              {item.desc}
                            </span>
                          </div>
                          {isCurrent && (
                            <Check
                              className="w-4 h-4 text-[var(--brand-600)] shrink-0 mt-1"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {openPanel === "majors" && (
                <div>
                  <div className="flex items-center justify-between pb-4 mb-4 border-b-[0.5px] border-[var(--hairline)]">
                    <div>
                      <span className="text-[13px] font-semibold text-[var(--brand-ink)] block">
                        8 Program Keahlian
                      </span>
                      <span className="text-[13px] text-[var(--text-secondary)]">
                        Konsentrasi keahlian rekayasa, teknologi &amp; industri kreatif
                      </span>
                    </div>
                    <div className="flex items-center gap-5">
                      {isNavVisible("quiz") && (
                        <Link
                          href="/kuis-jurusan"
                          onClick={closePanel}
                          className="text-[13px] font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4"
                        >
                          Kuis Minat Jurusan
                        </Link>
                      )}
                      <Link
                        href="/jurusan"
                        onClick={closePanel}
                        className="text-[13px] font-semibold text-[var(--text)] hover:text-[var(--brand-ink)] hover:underline underline-offset-4"
                      >
                        Komparasi Semua Jurusan
                      </Link>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {majorItems.map((item) => {
                      const isCurrent = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={isCurrent ? "page" : undefined}
                          onClick={closePanel}
                          className="group flex items-center gap-3 p-2.5 rounded-[12px] hover:bg-[var(--sage-100)] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)] focus-visible:outline-offset-2"
                        >
                          <ProgramLogoIcon
                            kind={item.kind}
                            src={item.logoSrc}
                            className="w-12 h-12 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="text-[13px] font-semibold text-[var(--text)] group-hover:text-[var(--brand-700)] transition-colors block leading-snug">
                              {item.label}
                            </span>
                            <span className="text-[12px] text-[var(--text-secondary)] block mt-0.5 leading-snug">
                              {item.sub}
                            </span>
                          </div>
                          {isCurrent && (
                            <Check
                              className="w-4 h-4 text-[var(--brand-600)] shrink-0"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {openPanel === "pokja" && (
                <div>
                  <div className="flex items-center justify-between pb-4 mb-4 border-b-[0.5px] border-[var(--hairline)]">
                    <div>
                      <span className="text-[13px] font-semibold text-[var(--brand-ink)] block">
                        Pokja &amp; Unit Penunjang
                      </span>
                      <span className="text-[13px] text-[var(--text-secondary)]">
                        Lembaga sertifikasi, perpustakaan, unit usaha &amp; pembinaan
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                    {pokjaItems.map((item) => {
                      const Icon = item.icon;
                      const isCurrent =
                        !item.external &&
                        item.href !== "/layanan" &&
                        pathname === item.href;
                      const body = (
                        <>
                          <span className="w-8 h-8 rounded-[10px] bg-[var(--brand-50)] text-[var(--brand-ink)] flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span
                              className={`text-[13px] font-semibold transition-colors inline-flex items-center gap-1 leading-snug ${
                                isCurrent
                                  ? "text-[var(--brand-700)]"
                                  : "text-[var(--text)] group-hover:text-[var(--brand-700)]"
                              }`}
                            >
                              <span>{item.label}</span>
                              {item.external && (
                                <ExternalLink className="w-3 h-3 opacity-60 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                              )}
                            </span>
                            <span className="text-[12px] text-[var(--text-secondary)] block mt-0.5 leading-snug">
                              {item.desc}
                            </span>
                          </div>
                          {isCurrent && (
                            <Check
                              className="w-4 h-4 text-[var(--brand-600)] shrink-0 mt-1"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          )}
                        </>
                      );

                      return item.external ? (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={closePanel}
                          className="group flex items-start gap-3 p-3 rounded-[12px] hover:bg-[var(--sage-100)] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)] focus-visible:outline-offset-2"
                        >
                          {body}
                        </a>
                      ) : (
                        <Link
                          key={item.label}
                          href={item.href}
                          aria-current={isCurrent ? "page" : undefined}
                          onClick={closePanel}
                          className="group flex items-start gap-3 p-3 rounded-[12px] hover:bg-[var(--sage-100)] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)] focus-visible:outline-offset-2"
                        >
                          {body}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {openPanel === "layanan" && (
                <div>
                  <div className="flex items-center justify-between pb-4 mb-4 border-b-[0.5px] border-[var(--hairline)]">
                    <div>
                      <span className="text-[13px] font-semibold text-[var(--brand-ink)] block">
                        Layanan Digital &amp; Informasi
                      </span>
                      <span className="text-[13px] text-[var(--text-secondary)]">
                        Portal akademik, surel resmi, pengaduan &amp; administrasi sekolah
                      </span>
                    </div>
                    <Link
                      href="/layanan"
                      onClick={closePanel}
                      className="text-[13px] font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4"
                    >
                      Semua Layanan Publik
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                    {layananItems.map((item) => {
                      const Icon = item.icon;
                      const isCurrent = !item.external && pathname === item.href;
                      const body = (
                        <>
                          <span className="w-9 h-9 rounded-[10px] bg-[var(--brand-50)] text-[var(--brand-ink)] flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span
                              className={`text-[14px] font-semibold transition-colors inline-flex items-center gap-1 leading-snug ${
                                isCurrent
                                  ? "text-[var(--brand-700)]"
                                  : "text-[var(--text)] group-hover:text-[var(--brand-700)]"
                              }`}
                            >
                              <span>{item.label}</span>
                              {item.external && (
                                <ExternalLink className="w-3 h-3 opacity-60 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                              )}
                            </span>
                            <span className="text-[12px] text-[var(--text-secondary)] block mt-0.5 leading-snug">
                              {item.desc}
                            </span>
                          </div>
                          {isCurrent && (
                            <Check
                              className="w-4 h-4 text-[var(--brand-600)] shrink-0 mt-1"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          )}
                        </>
                      );

                      return item.external ? (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={closePanel}
                          className="group flex items-start gap-3 p-3 rounded-[12px] hover:bg-[var(--sage-100)] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)] focus-visible:outline-offset-2"
                        >
                          {body}
                        </a>
                      ) : (
                        <Link
                          key={item.label}
                          href={item.href}
                          aria-current={isCurrent ? "page" : undefined}
                          onClick={closePanel}
                          className="group flex items-start gap-3 p-3 rounded-[12px] hover:bg-[var(--sage-100)] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-600)] focus-visible:outline-offset-2"
                        >
                          {body}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
