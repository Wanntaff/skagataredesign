"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, ChevronDown, Search, ExternalLink, Check } from "lucide-react";
import { useCMS } from "@/lib/store";

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  returnFocusRef?: React.RefObject<HTMLButtonElement>;
}

export default function MobileDrawer({
  isOpen,
  onClose,
  onOpenSearch,
  returnFocusRef,
}: MobileDrawerProps) {
  const pathname = usePathname();
  const { navLinks, schoolInfo } = useCMS();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const isHomeActive = pathname === "/";
  const isProfilActive = Boolean(pathname?.startsWith("/profil"));
  const isMajorsActive = Boolean(
    pathname?.startsWith("/jurusan") ||
      pathname?.startsWith("/program-keahlian") ||
      pathname?.startsWith("/kuis-jurusan")
  );
  const isCareerActive = Boolean(pathname?.startsWith("/karir"));
  const isLayananActive = Boolean(pathname?.startsWith("/layanan"));
  const isNewsActive = Boolean(pathname?.startsWith("/kabar"));

  const isNavVisible = (id: string) => {
    if (!navLinks || !Array.isArray(navLinks) || navLinks.length === 0) return true;
    const item = navLinks.find((n) => n.id === id);
    return item ? item.isVisible !== false : true;
  };

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const focusTimer = window.setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 40);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
          return;
        }
        if (e.key === "Tab" && sheetRef.current) {
          const focusables = sheetRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = previousOverflow;
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      setExpandedSection(null);
      returnFocusRef?.current?.focus();
    }
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen) return null;

  const toggleGroup = (key: string) => {
    setExpandedSection((prev) => (prev === key ? null : key));
  };

  const renderMobileLabel = (label: string, isActive: boolean) => (
    <span className="inline-flex flex-col items-start">
      <span>{label}</span>
      {isActive && (
        <span
          aria-hidden="true"
          data-mobile-nav-indicator="active"
          className="mt-1.5 block w-[20px] h-[2px] rounded-[2px] nav-indicator-line"
          style={{ backgroundColor: "var(--nav-indicator)" }}
        />
      )}
    </span>
  );

  const topLevelLinkClass = (isActive: boolean) =>
    `flex items-center justify-between min-h-[52px] py-2 border-b-[0.5px] border-white/15 text-[22px] font-medium tracking-[-0.02em] transition-colors duration-200 rounded-[12px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
      isActive ? "text-white" : "text-white/60 hover:text-white"
    }`;

  const topLevelButtonClass = (isActive: boolean, isExpanded: boolean) =>
    `w-full flex items-center justify-between min-h-[52px] py-2 text-[22px] font-medium tracking-[-0.02em] transition-colors duration-200 rounded-[12px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
      isActive || isExpanded ? "text-white" : "text-white/60 hover:text-white"
    }`;

  return (
    <div
      id="mobile-nav-sheet"
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-label="Menu Navigasi Utama"
      className="fixed inset-0 z-50 backdrop-blur-xl text-white flex flex-col overflow-y-auto overscroll-contain safe-top safe-bottom animate-fadeIn"
      style={{ backgroundColor: "rgba(0, 82, 52, 0.96)" }}
    >
      {/* Sheet Header */}
      <div
        className="px-5 py-4 flex items-center justify-between border-b-[0.5px] border-white/15 sticky top-0 z-10 backdrop-blur-xl"
        style={{ backgroundColor: "rgba(0, 82, 52, 0.96)" }}
      >
        <Link
          href="/"
          onClick={onClose}
          className="flex items-center gap-2.5 min-h-[44px] rounded-full px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
        >
          <img
            src={schoolInfo.logoUrl || "/media/school/logo.webp"}
            alt={`Logo ${schoolInfo.name || "SMK Negeri 3 Yogyakarta"}`}
            width={36}
            height={36}
            className="w-9 h-9 object-contain shrink-0 rounded-full ring-1 ring-white/30"
          />
          <span className="flex flex-col justify-center gap-[2px] whitespace-nowrap">
            <span className="text-[16px] font-bold tracking-[0.045em] leading-none text-white">
              SKAGATA
            </span>
            <span className="text-[11px] font-medium tracking-[0.005em] leading-[1.15] text-white/95">
              {schoolInfo.name || "SMK Negeri 3 Yogyakarta"}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-11 h-11 rounded-full flex items-center justify-center text-white/85 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            aria-label="Cari informasi"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center text-white/85 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            aria-label="Tutup menu navigasi"
          >
            <X className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Sheet Navigation Body: Large Apple-style Typography */}
      <nav aria-label="Menu Mobile" className="flex-1 px-6 py-6 space-y-1">
        {isNavVisible("home") && (
          <Link
            href="/"
            aria-current={isHomeActive ? "page" : undefined}
            onClick={onClose}
            className={topLevelLinkClass(isHomeActive)}
          >
            {renderMobileLabel("Beranda", isHomeActive)}
          </Link>
        )}

        {/* Profil Accordion */}
        {isNavVisible("profile") && (
          <div className="border-b-[0.5px] border-white/15">
            <button
              type="button"
              aria-current={isProfilActive ? "page" : undefined}
              aria-expanded={expandedSection === "profil"}
              onClick={() => toggleGroup("profil")}
              className={topLevelButtonClass(
                isProfilActive,
                expandedSection === "profil"
              )}
            >
              {renderMobileLabel("Profil", isProfilActive)}
              <ChevronDown
                className={`w-5 h-5 opacity-80 transition-transform duration-200 ${
                  expandedSection === "profil" ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
            {expandedSection === "profil" && (
              <div className="pb-4 pt-1 pl-2 space-y-1">
                {[
                  { href: "/profil", label: "Data Pokok & Profil Sekolah" },
                  { href: "/profil/sambutan", label: "Sambutan Kepala Sekolah" },
                  { href: "/profil/sejarah", label: "Sejarah STM 2 Jetis 1952" },
                  { href: "/profil/visi-misi", label: "Visi, Misi & 4 Pilar" },
                  { href: "/profil/struktur-organisasi", label: "Struktur Organisasi" },
                  { href: "/profil/sdm", label: "Pendidik & Tenaga Kependidikan" },
                  { href: "/profil/fasilitas", label: "Fasilitas Bengkel & Lab" },
                ].map((sub) => {
                  const isCurrent = pathname === sub.href;
                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={onClose}
                      className={`flex items-center justify-between min-h-[44px] py-1.5 px-2 rounded-[10px] text-[16px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                        isCurrent ? "text-white" : "text-white/85 hover:text-white"
                      }`}
                    >
                      <span>{sub.label}</span>
                      {isCurrent && (
                        <Check
                          className="w-4 h-4 text-white shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Program Keahlian Accordion */}
        {isNavVisible("majors") && (
          <div className="border-b-[0.5px] border-white/15">
            <button
              type="button"
              aria-current={isMajorsActive ? "page" : undefined}
              aria-expanded={expandedSection === "majors"}
              onClick={() => toggleGroup("majors")}
              className={topLevelButtonClass(
                isMajorsActive,
                expandedSection === "majors"
              )}
            >
              {renderMobileLabel("Program Keahlian", isMajorsActive)}
              <ChevronDown
                className={`w-5 h-5 opacity-80 transition-transform duration-200 ${
                  expandedSection === "majors" ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
            {expandedSection === "majors" && (
              <div className="pb-4 pt-1 pl-2 space-y-1">
                <Link
                  href="/jurusan"
                  aria-current={pathname === "/jurusan" ? "page" : undefined}
                  onClick={onClose}
                  className={`flex items-center justify-between min-h-[44px] py-1.5 px-2 rounded-[10px] text-[16px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                    pathname === "/jurusan"
                      ? "text-white"
                      : "text-white/85 hover:text-white"
                  }`}
                >
                  <span>Semua 8 Program Keahlian</span>
                  {pathname === "/jurusan" && (
                    <Check
                      className="w-4 h-4 text-white shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </Link>
                {isNavVisible("quiz") && (
                  <Link
                    href="/kuis-jurusan"
                    aria-current={pathname === "/kuis-jurusan" ? "page" : undefined}
                    onClick={onClose}
                    className={`flex items-center justify-between min-h-[44px] py-1.5 px-2 rounded-[10px] text-[16px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                      pathname === "/kuis-jurusan"
                        ? "text-white"
                        : "text-white/85 hover:text-white"
                    }`}
                  >
                    <span>Kuis Minat Jurusan</span>
                    {pathname === "/kuis-jurusan" && (
                      <Check
                        className="w-4 h-4 text-white shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                )}
                {[
                  { href: "/jurusan/broadcasting-perfilman", label: "Broadcasting & Perfilman" },
                  { href: "/jurusan/teknik-jaringan-komputer-telekomunikasi", label: "Teknik Jaringan Komputer (TJKT)" },
                  { href: "/jurusan/desain-pemodelan-informasi-bangunan", label: "Desain Informasi Bangunan (DPIB)" },
                  { href: "/jurusan/teknik-konstruksi-perumahan", label: "Teknik Konstruksi Perumahan (TKP)" },
                  { href: "/jurusan/teknik-elektronika", label: "Teknik Elektronika (TE)" },
                  { href: "/jurusan/teknik-ketenagalistrikan", label: "Teknik Ketenagalistrikan (TITL)" },
                  { href: "/jurusan/teknik-kendaraan-ringan-otomotif", label: "Teknik Kendaraan Ringan Otomotif" },
                  { href: "/jurusan/teknik-pemesinan", label: "Teknik Pemesinan (TP)" },
                ].map((sub) => {
                  const isCurrent = pathname === sub.href;
                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={onClose}
                      className={`flex items-center justify-between min-h-[44px] py-1.5 px-2 rounded-[10px] text-[16px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                        isCurrent ? "text-white" : "text-white/85 hover:text-white"
                      }`}
                    >
                      <span>{sub.label}</span>
                      {isCurrent && (
                        <Check
                          className="w-4 h-4 text-white shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Pokja & Unit Accordion */}
        {isNavVisible("pokja") && (
          <div className="border-b-[0.5px] border-white/15">
            <button
              type="button"
              aria-expanded={expandedSection === "pokja"}
              onClick={() => toggleGroup("pokja")}
              className={topLevelButtonClass(false, expandedSection === "pokja")}
            >
              {renderMobileLabel("Pokja & Unit", false)}
              <ChevronDown
                className={`w-5 h-5 opacity-80 transition-transform duration-200 ${
                  expandedSection === "pokja" ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
            {expandedSection === "pokja" && (
              <div className="pb-4 pt-1 pl-2 space-y-1">
                {[
                  { href: "http://perpustakaan.smkn3jogja.sch.id/", label: "Perpustakaan Widura", ext: true },
                  { href: "https://bnsp.go.id/detaillsp?id=1008", label: "LSP P1 SMKN 3 Yogyakarta", ext: true },
                  { href: "http://smm.smkn3jogja.sch.id/", label: "Penjaminan Mutu (SPMI)", ext: true },
                  { href: "http://tefa.skagata.sch.id/", label: "BLUD & Teaching Factory", ext: true },
                  { href: "/layanan", label: "Bimbingan & Konseling", ext: false },
                  { href: "/layanan", label: "PLIS! ICT Center", ext: false },
                ].map((sub) =>
                  sub.ext ? (
                    <a
                      key={sub.label}
                      href={sub.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onClose}
                      className="flex items-center justify-between min-h-[44px] py-1.5 px-2 rounded-[10px] text-[16px] font-medium text-white/85 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                    >
                      <span>{sub.label}</span>
                      <ExternalLink className="w-4 h-4 opacity-70" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      key={sub.label}
                      href={sub.href}
                      onClick={onClose}
                      className="flex items-center min-h-[44px] py-1.5 px-2 rounded-[10px] text-[16px] font-medium text-white/85 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                    >
                      {sub.label}
                    </Link>
                  )
                )}
              </div>
            )}
          </div>
        )}

        {isNavVisible("career") && (
          <Link
            href="/karir"
            aria-current={isCareerActive ? "page" : undefined}
            onClick={onClose}
            className={topLevelLinkClass(isCareerActive)}
          >
            {renderMobileLabel("Bursa Kerja", isCareerActive)}
          </Link>
        )}

        {/* Layanan Accordion */}
        {isNavVisible("services") && (
          <div className="border-b-[0.5px] border-white/15">
            <button
              type="button"
              aria-current={isLayananActive ? "page" : undefined}
              aria-expanded={expandedSection === "layanan"}
              onClick={() => toggleGroup("layanan")}
              className={topLevelButtonClass(
                isLayananActive,
                expandedSection === "layanan"
              )}
            >
              {renderMobileLabel("Layanan", isLayananActive)}
              <ChevronDown
                className={`w-5 h-5 opacity-80 transition-transform duration-200 ${
                  expandedSection === "layanan" ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
            {expandedSection === "layanan" && (
              <div className="pb-4 pt-1 pl-2 space-y-1">
                {[
                  { href: "http://kelasiber.skagata.sch.id/", label: "LMS Kelasiber", ext: true },
                  { href: "http://email.smkn3jogja.sch.id/", label: "Email Sekolah", ext: true },
                  { href: schoolInfo?.mendengarUrl || "https://kamimendengar.skagata.sch.id/", label: "Skagata Mendengar", ext: true },
                  { href: "/layanan", label: "Informasi Publik", ext: false },
                  { href: "https://forms.gle/4ieEgX1dudo8ULyV9", label: "Legalisasi Ijazah Daring", ext: true },
                ].map((sub) => {
                  const isCurrent = !sub.ext && pathname === sub.href;
                  return sub.ext ? (
                    <a
                      key={sub.label}
                      href={sub.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onClose}
                      className="flex items-center justify-between min-h-[44px] py-1.5 px-2 rounded-[10px] text-[16px] font-medium text-white/85 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                    >
                      <span>{sub.label}</span>
                      <ExternalLink className="w-4 h-4 opacity-70" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      key={sub.label}
                      href={sub.href}
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={onClose}
                      className={`flex items-center justify-between min-h-[44px] py-1.5 px-2 rounded-[10px] text-[16px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                        isCurrent ? "text-white" : "text-white/85 hover:text-white"
                      }`}
                    >
                      <span>{sub.label}</span>
                      {isCurrent && (
                        <Check
                          className="w-4 h-4 text-white shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {isNavVisible("news") && (
          <Link
            href="/kabar"
            aria-current={isNewsActive ? "page" : undefined}
            onClick={onClose}
            className={topLevelLinkClass(isNewsActive)}
          >
            {renderMobileLabel("Kabar", isNewsActive)}
          </Link>
        )}
      </nav>

      {/* Bottom Primary Action */}
      <div className="px-6 py-5 border-t-[0.5px] border-white/15">
        <Link
          href="/kabar?category=SPMB"
          onClick={onClose}
          className="w-full min-h-[48px] inline-flex items-center justify-center rounded-full bg-white hover:bg-[#E4F5EE] text-[#005A39] text-[15px] font-semibold transition-colors duration-200 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
        >
          Info SPMB 2026
        </Link>
      </div>
    </div>
  );
}
