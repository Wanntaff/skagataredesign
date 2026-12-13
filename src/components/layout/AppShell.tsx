"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import MobileDrawer from "./MobileDrawer";
import SearchModal from "./SearchModal";
import Footer from "./Footer";
import ScrollRevealObserver from "./ScrollRevealObserver";
import SmoothScrollController from "./SmoothScrollController";
import PageTransition from "./PageTransition";

const SkagataBot = dynamic(() => import("@/components/chat/SkagataBot"), {
  ssr: false,
});

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showBot, setShowBot] = useState(false);
  const [showStickySPMB, setShowStickySPMB] = useState(false);
  const [showTopScrim, setShowTopScrim] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  React.useEffect(() => {
    const syncScrollChrome = () => {
      const y = window.scrollY;
      const isHomeRoute = pathname === "/" || pathname === "/preview-hero";
      const scrimThreshold = isHomeRoute && window.innerWidth >= 900 ? 140 : 14;
      setShowTopScrim(y > scrimThreshold);

      if (pathname !== "/") {
        setShowStickySPMB(true);
        return;
      }
      setShowStickySPMB(y > 420);
    };
    syncScrollChrome();
    window.addEventListener("scroll", syncScrollChrome, { passive: true });
    window.addEventListener("resize", syncScrollChrome, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncScrollChrome);
      window.removeEventListener("resize", syncScrollChrome);
    };
  }, [pathname]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    if ("requestIdleCallback" in window) {
      const handle = (window as any).requestIdleCallback(
        () => setShowBot(true),
        { timeout: 2500 }
      );
      return () => (window as any).cancelIdleCallback(handle);
    } else {
      const timer = setTimeout(() => setShowBot(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  React.useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  const isHome = pathname === "/" || pathname === "/preview-hero";

  return (
    <div className="flex flex-col min-h-screen w-full max-w-full overflow-x-clip bg-[var(--bg)] text-[var(--text)] antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only fixed top-4 left-4 z-[60] px-4 py-2.5 rounded-full bg-[var(--brand-600)] text-white text-[14px] font-semibold shadow-[var(--shadow-float)]"
      >
        Lewati ke konten utama
      </a>

      <ScrollRevealObserver />
      <SmoothScrollController />

      {/* Passive Top Clearance Scrim: melts scrolled headings smoothly behind floating navbar pill */}
      <div
        aria-hidden="true"
        className={`top-nav-scrim ${showTopScrim ? "top-nav-scrim-active" : ""}`}
      />

      <Navbar
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        isDrawerOpen={isDrawerOpen}
        menuButtonRef={menuButtonRef}
        searchButtonRef={searchButtonRef}
      />

      <MobileDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onOpenSearch={() => {
          setIsDrawerOpen(false);
          setIsSearchOpen(true);
        }}
        returnFocusRef={menuButtonRef}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        returnFocusRef={searchButtonRef}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className={`flex-1 flex flex-col w-full max-w-full overflow-x-clip focus:outline-none ${
          isHome ? "" : "pt-24 sm:pt-28"
        }`}
      >
        <PageTransition>{children}</PageTransition>
      </main>

      <Footer />

      {/* Mobile slim sticky SPMB 2026 bar (hidden on homepage so mobile hero "Lembar" uses no sticky bottom CTA bar) */}
      {!isHome && (
        <div
          className={`md:hidden fixed bottom-0 inset-x-0 z-30 liquid-glass-scrolled border-t-[0.5px] border-[var(--glass-border)] px-4 py-1.5 safe-bottom flex items-center justify-between gap-3 transition-all duration-300 ease-apple ${
            showStickySPMB
              ? "translate-y-0 opacity-100"
              : "translate-y-full opacity-0 pointer-events-none"
          }`}
        >
          <div className="min-w-0">
            <span className="text-[13px] font-semibold text-[var(--text)] block truncate leading-tight">
              SPMB 2026 Dibuka
            </span>
            <span className="text-[11px] text-[var(--text-secondary)] block truncate leading-tight mt-0.5">
              Informasi jalur &amp; pendaftaran
            </span>
          </div>
          <Link
            href="/kabar?category=SPMB"
            tabIndex={showStickySPMB ? 0 : -1}
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-[13px] font-semibold shrink-0 transition-colors duration-200 active:scale-[0.98]"
          >
            Info SPMB 2026
          </Link>
        </div>
      )}

      {showBot && <SkagataBot />}
    </div>
  );
}
