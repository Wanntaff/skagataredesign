"use client";

import React from "react";
import Link from "next/link";
import { useCMS } from "@/lib/store";
import {
  FacebookIcon,
  TwitterIcon,
  InstagramIcon,
  YoutubeIcon,
  MailIcon,
} from "@/components/ui/SocialIcons";

export default function Footer() {
  const { schoolInfo, socialLinks } = useCMS();

  const profilLinks = [
    { href: "/profil", label: "Data Pokok Sekolah" },
    { href: "/profil/sejarah", label: "Sejarah STM 2 Jetis" },
    { href: "/profil/visi-misi", label: "Visi, Misi & 4 Pilar" },
    { href: "/jurusan", label: "8 Program Keahlian" },
    { href: "/profil/sdm", label: "Pendidik & Tendik" },
    { href: "/profil/fasilitas", label: "Fasilitas Bengkel & Lab" },
  ];

  const layananLinks = [
    { href: "/kabar?category=SPMB", label: "Info SPMB 2026", external: false },
    { href: "/karir", label: "Bursa Kerja Khusus", external: false },
    { href: "http://kelasiber.skagata.sch.id/", label: "LMS Kelasiber", external: true },
    { href: "http://email.smkn3jogja.sch.id/", label: "Email Sekolah", external: true },
    {
      href: schoolInfo.mendengarUrl || "https://kamimendengar.skagata.sch.id/",
      label: "Skagata Mendengar",
      external: true,
    },
    { href: "/layanan", label: "Informasi Publik", external: false },
    {
      href: "https://forms.gle/4ieEgX1dudo8ULyV9",
      label: "Legalisasi Ijazah",
      external: true,
    },
  ];

  const socialButtons = [
    {
      href: socialLinks.facebook,
      label: "Facebook SMKN 3 Yogyakarta",
      external: true,
      icon: FacebookIcon,
    },
    {
      href: socialLinks.twitter,
      label: "X SMKN 3 Yogyakarta",
      external: true,
      icon: TwitterIcon,
    },
    {
      href: socialLinks.instagram,
      label: "Instagram @smkn3jogja",
      external: true,
      icon: InstagramIcon,
    },
    {
      href: socialLinks.youtube,
      label: "YouTube Skagata TV",
      external: true,
      icon: YoutubeIcon,
    },
    {
      href: (socialLinks.email || schoolInfo.email || "").startsWith("mailto:")
        ? (socialLinks.email || `mailto:${schoolInfo.email}`)
        : `mailto:${socialLinks.email || schoolInfo.email}`,
      label: `Email Resmi ${schoolInfo.name || "SMK Negeri 3 Yogyakarta"}`,
      external: false,
      icon: MailIcon,
    },
  ];

  return (
    <footer className="bg-[var(--bg-alt)] text-[var(--text-secondary)] border-t-[0.5px] border-[var(--hairline)] pt-12 sm:pt-16 pb-[calc(88px+env(safe-area-inset-bottom))] md:pb-16 w-full max-w-full">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 w-full">
        <h2 className="sr-only">Informasi Tambahan &amp; Tautan Footer</h2>

        {/* Compact 4-Column Editorial Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b-[0.5px] border-[var(--hairline)]">
          {/* Column 1: Profil */}
          <div className="reveal-up delay-1">
            <h3 className="text-[13px] font-semibold text-[var(--text)] mb-3">
              Profil
            </h3>
            <ul className="space-y-2 text-[13px]">
              {profilLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center min-h-[28px] hover:text-[var(--text)] transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Layanan */}
          <div className="reveal-up delay-2">
            <h3 className="text-[13px] font-semibold text-[var(--text)] mb-3">
              Layanan
            </h3>
            <ul className="space-y-2 text-[13px]">
              {layananLinks.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center min-h-[28px] hover:text-[var(--text)] transition-colors duration-200"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      className="inline-flex items-center min-h-[28px] hover:text-[var(--text)] transition-colors duration-200"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Kontak */}
          <div className="reveal-up delay-3">
            <h3 className="text-[13px] font-semibold text-[var(--text)] mb-3">
              Kontak
            </h3>
            <div className="space-y-2.5 text-[13px] leading-[1.47]">
              <p>{schoolInfo.address}</p>
              <p>
                Telepon:{" "}
                <a
                  href={`tel:${schoolInfo.phone.replace(/[^+\d]/g, "")}`}
                  className="hover:text-[var(--text)] transition-colors"
                >
                  {schoolInfo.phone}
                </a>
                <br />
                Fax: {schoolInfo.fax}
              </p>
              <p>
                <a
                  href={`mailto:${schoolInfo.email}`}
                  className="hover:text-[var(--text)] transition-colors"
                >
                  {schoolInfo.email}
                </a>
              </p>
              <p>
                <a
                  href={schoolInfo.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4"
                >
                  Lihat peta kampus
                </a>
              </p>
            </div>
          </div>

          {/* Column 4: Sosial */}
          <div className="reveal-up delay-4">
            <h3 className="text-[13px] font-semibold text-[var(--text)] mb-3">
              Sosial
            </h3>
            <p className="text-[13px] leading-[1.47] mb-4">
              Kanal komunikasi resmi {schoolInfo.name || "SMK Negeri 3 Yogyakarta"}.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {socialButtons.map((soc) => {
                const Icon = soc.icon;
                return (
                  <a
                    key={soc.label}
                    href={soc.href}
                    target={soc.external ? "_blank" : undefined}
                    rel={soc.external ? "noopener noreferrer" : undefined}
                    aria-label={soc.label}
                    title={soc.label}
                    className="w-11 h-11 rounded-full bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border text-[var(--text)] hover:text-[var(--brand-ink)] flex items-center justify-center transition-colors duration-200"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-6 pr-20 lg:pr-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[var(--text-secondary)]">
          <p>&copy; 2026 {schoolInfo.name || "SMK Negeri 3 Yogyakarta"}. Seluruh hak cipta dilindungi.</p>
          <p>SMK Pusat Keunggulan · Jetis, Daerah Istimewa Yogyakarta</p>
        </div>
      </div>
    </footer>
  );
}
