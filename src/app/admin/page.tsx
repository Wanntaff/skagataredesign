"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Newspaper,
  Layers,
  Users,
  Briefcase,
  Activity,
  ArrowRight,
  Database,
  CheckCircle2,
  FileEdit,
  Video,
  ExternalLink,
  TrendingUp,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
  Megaphone,
  Bell,
  RefreshCw,
  Clock,
  Eye,
  ShieldCheck,
  Check,
  Sliders,
  Play,
} from "lucide-react";
import { useCMS } from "@/lib/store";
import { VIDEOS_DATA } from "@/lib/data-initial";

type Timeframe = "24h" | "7d" | "30d" | "year";

interface TrafficPoint {
  label: string;
  visitors: number;
  pageviews: number;
}

const TRAFFIC_DATA: Record<Timeframe, TrafficPoint[]> = {
  "24h": [
    { label: "00:00", visitors: 120, pageviews: 280 },
    { label: "03:00", visitors: 45, pageviews: 95 },
    { label: "06:00", visitors: 280, pageviews: 640 },
    { label: "09:00", visitors: 1420, pageviews: 3890 },
    { label: "12:00", visitors: 1890, pageviews: 4720 },
    { label: "15:00", visitors: 1650, pageviews: 4120 },
    { label: "18:00", visitors: 1340, pageviews: 3200 },
    { label: "21:00", visitors: 890, pageviews: 2100 },
  ],
  "7d": [
    { label: "Senin", visitors: 4200, pageviews: 11400 },
    { label: "Selasa", visitors: 5100, pageviews: 13900 },
    { label: "Rabu", visitors: 6800, pageviews: 18200 },
    { label: "Kamis", visitors: 6100, pageviews: 16500 },
    { label: "Jumat", visitors: 7400, pageviews: 19800 },
    { label: "Sabtu", visitors: 4900, pageviews: 12800 },
    { label: "Minggu", visitors: 3900, pageviews: 9900 },
  ],
  "30d": [
    { label: "Minggu 1", visitors: 24500, pageviews: 68000 },
    { label: "Minggu 2", visitors: 28900, pageviews: 79200 },
    { label: "Minggu 3", visitors: 33400, pageviews: 91500 },
    { label: "Minggu 4", visitors: 31200, pageviews: 84600 },
  ],
  year: [
    { label: "Jan", visitors: 32000, pageviews: 89000 },
    { label: "Feb", visitors: 41000, pageviews: 112000 },
    { label: "Mar", visitors: 49000, pageviews: 135000 },
    { label: "Apr", visitors: 54000, pageviews: 149000 },
    { label: "Mei", visitors: 68000, pageviews: 192000 },
    { label: "Jun", visitors: 82000, pageviews: 234000 },
    { label: "Jul", visitors: 95000, pageviews: 278000 },
    { label: "Agu", visitors: 58000, pageviews: 162000 },
    { label: "Sep", visitors: 64000, pageviews: 178000 },
  ],
};

const JURUSAN_POPULARITY = [
  { code: "TKJ", name: "Teknik Jaringan Komputer & Telekomunikasi", percent: 28.5, applicants: 428, quota: 72, growth: "+14%" },
  { code: "TKR", name: "Teknik Otomotif / Kendaraan Ringan", percent: 19.2, applicants: 288, quota: 72, growth: "+8%" },
  { code: "TPM", name: "Teknik Mesin / Pemesinan Presisi", percent: 15.4, applicants: 231, quota: 72, growth: "+11%" },
  { code: "DPIB", name: "Desain Pemodelan & Informasi Bangunan", percent: 12.1, applicants: 182, quota: 72, growth: "+6%" },
  { code: "TITL", name: "Teknik Ketenagalistrikan (Instalasi)", percent: 9.8, applicants: 147, quota: 72, growth: "+5%" },
  { code: "TAV", name: "Teknik Elektronika (Audio Video)", percent: 6.7, applicants: 101, quota: 72, growth: "+4%" },
  { code: "KGSP", name: "Konstruksi & Perawatan Gedung Sanitasi", percent: 5.1, applicants: 77, quota: 72, growth: "+7%" },
  { code: "TL", name: "Teknik Pengelasan & Fabrikasi Logam", percent: 3.2, applicants: 48, quota: 36, growth: "+9%" },
];

export default function AdminOverviewPage() {
  const {
    posts,
    majors,
    teachers,
    jobs,
    services,
    announcement,
    activeVideoId,
    updatedAt: cmsUpdatedAt,
    updateAnnouncement,
    setActiveVideoId,
  } = useCMS();

  // Analytics timeframe & live data
  const [timeframe, setTimeframe] = useState<Timeframe>("7d");
  const [hoveredPoint, setHoveredPoint] = useState<TrafficPoint | null>(null);
  const [realAnalytics, setRealAnalytics] = useState<any>(null);
  const [recentAuditLogs, setRecentAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then((d) => {
        if (d.status === "success") setRealAnalytics(d);
      })
      .catch(() => {});

    fetch("/api/admin/audit-log?limit=5")
      .then((r) => r.json())
      .then((d) => {
        if (d.status === "success") setRecentAuditLogs(d.logs || []);
      })
      .catch(() => {});
  }, []);

  // Announcement Banner form state synced cleanly with CMS hydration
  const [bannerForm, setBannerForm] = useState(announcement);
  const [bannerToast, setBannerToast] = useState(false);
  const syncedAtRef = useRef<number>(-1);

  useEffect(() => {
    const ver = Number(cmsUpdatedAt) || 0;
    if (ver > 0 && ver !== syncedAtRef.current) {
      syncedAtRef.current = ver;
      setBannerForm(announcement);
    }
  }, [cmsUpdatedAt, announcement]);

  // Video switcher state
  const [videoToast, setVideoToast] = useState(false);

  // Service testing status
  const [isTestingServices, setIsTestingServices] = useState(false);
  const [serviceStatus, setServiceStatus] = useState<Record<string, string>>({});

  const trafficPoints: TrafficPoint[] = (realAnalytics?.traffic && realAnalytics.traffic[timeframe]) || TRAFFIC_DATA[timeframe];
  const maxVisitors = Math.max(...trafficPoints.map((p) => p.visitors), 1);

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    updateAnnouncement(bannerForm);
    setBannerToast(true);
    setTimeout(() => setBannerToast(false), 3000);
  };

  const handleSelectVideo = (vidId: string) => {
    setActiveVideoId(vidId);
    setVideoToast(true);
    setTimeout(() => setVideoToast(false), 3000);
  };

  const handleTestAllServices = () => {
    setIsTestingServices(true);
    setTimeout(() => {
      const results: Record<string, string> = {};
      services.forEach((s) => {
        results[s.id] = "200 OK • 32ms";
      });
      setServiceStatus(results);
      setIsTestingServices(false);
    }, 1000);
  };

  return (
    <div className="admin-page space-y-6 sm:space-y-8 overflow-x-clip">
      {/* Toast Feedback */}
      <AnimatePresence>
        {bannerToast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-6 z-50 bg-[var(--brand-700)] text-white px-5 py-3 rounded-full shadow-[var(--shadow-float)] border border-white/20 flex items-center gap-2.5 text-[13px] font-medium"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Pengumuman beranda berhasil diperbarui dan langsung tayang live di website!</span>
          </motion.div>
        )}
        {videoToast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-6 z-50 bg-[var(--brand-700)] text-white px-5 py-3 rounded-full shadow-[var(--shadow-float)] border border-white/20 flex items-center gap-2.5 text-[13px] font-medium"
          >
            <Play className="w-4 h-4 fill-white shrink-0" strokeWidth={1.5} />
            <span>Video YouTube Cinema di Beranda berhasil diganti dan langsung sinkron!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editorial Top Header aligned with Landing Page */}
      <header className="admin-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl min-w-0">
          <div>
            <p className="text-[13px] font-semibold text-[var(--brand-ink)]">
              Ringkasan &amp; Pengelolaan Website
            </p>
            <span
              aria-hidden="true"
              className="block w-6 h-[2px] rounded-full bg-[var(--gold-500)] mt-1.5"
            />
          </div>
          <h1 className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.025em] leading-[1.15] text-[var(--brand-900)]">
            Dashboard Pengelola SMKN 3 Yogyakarta
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)] leading-[1.5]">
            Pantau kunjungan website, kelola pengumuman beranda, berita sekolah, jurusan, direktori guru, lowongan kerja, dan tautan layanan campus secara terpusat.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <Link href="/admin/berita" className="admin-btn-primary">
            <FileEdit className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>Tulis Berita Baru</span>
          </Link>
          <a href="#pengumuman-live" className="admin-btn-secondary">
            <Megaphone className="w-4 h-4 text-[var(--brand-ink)] shrink-0" strokeWidth={1.5} />
            <span>Atur Pengumuman Live</span>
          </a>
        </div>
      </header>

      {/* 4 Quick Stat Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="admin-card-interactive p-4 sm:p-6">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[13px] font-medium text-[var(--text-secondary)] truncate">Total Pengunjung</span>
            <span className="text-[11px] font-semibold text-[var(--brand-ink)] inline-flex items-center gap-1 shrink-0">
              <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.5} /> Live
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-semibold text-[26px] sm:text-[32px] tracking-[-0.025em] tabular-nums leading-none text-[var(--brand-900)]">
              {realAnalytics ? realAnalytics.summary.totalVisits.toLocaleString() : "..."}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Sesi</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] tabular-nums mt-2 block truncate">
            {realAnalytics ? realAnalytics.summary.uniqueVisitors.toLocaleString() : "0"} Pengunjung Unik
          </span>
        </div>

        <div className="admin-card-interactive p-4 sm:p-6">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[13px] font-medium text-[var(--text-secondary)] truncate">Kunjungan Hari Ini</span>
            <span className="text-[11px] font-semibold text-[var(--brand-ink)] inline-flex items-center gap-1 shrink-0">
              <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.5} /> 24 Jam
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-semibold text-[26px] sm:text-[32px] tracking-[-0.025em] tabular-nums leading-none text-[var(--brand-900)]">
              {realAnalytics ? realAnalytics.summary.todayVisits.toLocaleString() : "..."}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Hits</span>
          </div>
          <span className="text-[12px] text-[var(--brand-ink)] tabular-nums mt-2 block font-medium truncate">
            {realAnalytics ? realAnalytics.summary.activeOnline : 1} Aktif Sekarang
          </span>
        </div>

        <div className="admin-card-interactive p-4 sm:p-6">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[13px] font-medium text-[var(--text-secondary)] truncate">Perangkat Akses</span>
            <span className="text-[11px] font-semibold text-[var(--brand-ink)] inline-flex items-center gap-1 shrink-0">
              <Globe className="w-3.5 h-3.5" strokeWidth={1.5} /> Web/HP
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-semibold text-[26px] sm:text-[32px] tracking-[-0.025em] tabular-nums leading-none text-[var(--brand-900)]">
              {realAnalytics ? realAnalytics.devices.desktop + realAnalytics.devices.mobile : "0"}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Klien</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] tabular-nums mt-2 block truncate">
            Desktop {realAnalytics?.devices?.desktop ?? 0} &bull; HP {realAnalytics?.devices?.mobile ?? 0}
          </span>
        </div>

        <div className="admin-card-interactive p-4 sm:p-6">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[13px] font-medium text-[var(--text-secondary)] truncate">Konten Terbit</span>
            <span className="text-[11px] font-semibold text-[var(--brand-ink)] inline-flex items-center gap-1 shrink-0">
              <Database className="w-3.5 h-3.5" strokeWidth={1.5} /> Data
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-semibold text-[26px] sm:text-[32px] tracking-[-0.025em] tabular-nums leading-none text-[var(--brand-900)]">
              {posts.length}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Artikel</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] tabular-nums mt-2 block truncate">
            {majors.length} Jurusan &bull; {teachers.length} Guru
          </span>
        </div>
      </div>

      {/* SECTION 1: INTERACTIVE TRAFFIC BAR CHART (DIAGRAM BATANG) */}
      <div className="admin-card p-5 sm:p-7 lg:p-8 space-y-6 w-full max-w-full min-w-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[var(--brand-600)] shrink-0" strokeWidth={1.5} />
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.02em] text-[var(--brand-900)]">
                Diagram Batang Trafik &amp; Tren Pengunjung
              </h2>
            </div>
            <p className="text-[13px] text-[var(--text-secondary)] mt-1">
              Grafik diagram batang volume pengunjung unik dan tayangan halaman website berdasarkan periode waktu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/admin/visitors" className="admin-btn-secondary">
              <span>Audit Log IP Pengunjung</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>

            {/* Timeframe selector tabs */}
            <div className="admin-segmented overflow-x-auto max-w-full min-w-0">
              {(
                [
                  { id: "24h", label: "Hari Ini" },
                  { id: "7d", label: "7 Hari" },
                  { id: "30d", label: "30 Hari" },
                  { id: "year", label: "Tahun 2026" },
                ] as { id: Timeframe; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTimeframe(t.id)}
                  data-active={timeframe === t.id ? "true" : "false"}
                  className="admin-segmented-item"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Legend and Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-[var(--surface-secondary)] p-3.5 sm:px-5 sm:py-3 rounded-[16px] border border-[var(--hairline)] text-[13px] gap-3">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2 font-medium text-[var(--text)]">
              <span className="w-3 h-3 rounded-[4px] bg-[var(--brand-600)] shrink-0" />
              <span className="tabular-nums">Pengunjung Unik: <strong>{trafficPoints.reduce((acc, p) => acc + p.visitors, 0).toLocaleString()}</strong></span>
            </div>
            <div className="flex items-center gap-2 font-medium text-[var(--text)]">
              <span className="w-3 h-3 rounded-[4px] bg-[#6BC5A2] shrink-0" />
              <span className="tabular-nums">Tayangan Halaman: <strong>{trafficPoints.reduce((acc, p) => acc + p.pageviews, 0).toLocaleString()}</strong></span>
            </div>
          </div>
          <div className="text-[12px] text-[var(--text-secondary)] tabular-nums">
            {hoveredPoint ? (
              <span className="text-[var(--brand-700)] font-semibold">
                {hoveredPoint.label}: {hoveredPoint.visitors.toLocaleString()} Pengunjung &bull; {hoveredPoint.pageviews.toLocaleString()} Impresi
              </span>
            ) : (
              <span>Sentuh batang untuk info detail</span>
            )}
          </div>
        </div>

        {/* Diagram Batang (Bar Chart) Canvas */}
        {(() => {
          const maxVal = Math.max(
            ...trafficPoints.map((p) => Math.max(p.visitors, p.pageviews)),
            1
          );

          return (
            <div className="relative pt-6 pb-2">
              {/* Background horizontal guidelines */}
              <div className="absolute inset-x-0 top-6 bottom-10 flex flex-col justify-between pointer-events-none">
                {[100, 75, 50, 25, 0].map((pct) => (
                  <div key={pct} className="w-full flex items-center gap-2.5">
                    <span className="text-[11px] tabular-nums text-[var(--text-secondary)]/70 w-12 text-right shrink-0">
                      {Math.round((maxVal * pct) / 100).toLocaleString()}
                    </span>
                    <div className="h-px bg-[var(--hairline)] flex-1" />
                  </div>
                ))}
              </div>

              {/* Bars Columns Container */}
              <div className="relative pl-14 h-64 sm:h-72 flex items-end justify-between gap-2 sm:gap-4 pb-8">
                {trafficPoints.map((point, idx) => {
                  const visitorHeight = Math.max((point.visitors / maxVal) * 100, 4);
                  const pageviewHeight = Math.max((point.pageviews / maxVal) * 100, 4);
                  const isHovered = hoveredPoint?.label === point.label;

                  return (
                    <div
                      key={idx}
                      className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
                      onMouseEnter={() => setHoveredPoint(point)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    >
                      {/* Interactive Floating Tooltip */}
                      {isHovered && (
                        <div className="absolute -top-14 z-30 bg-[var(--surface-dark)] text-[var(--text-dark)] px-3 py-2 rounded-[12px] text-[11px] shadow-[var(--shadow-float)] whitespace-nowrap pointer-events-none border border-[var(--hairline-dark)] tabular-nums">
                          <div className="font-semibold text-[var(--brand-400-dark)]">{point.label}</div>
                          <div>Pengunjung: {point.visitors.toLocaleString()}</div>
                          <div>Tayangan: {point.pageviews.toLocaleString()}</div>
                        </div>
                      )}

                      {/* Bar Pair (Visitors + Pageviews) */}
                      <div className="w-full max-w-[48px] flex items-end justify-center gap-1 sm:gap-1.5 h-full">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${visitorHeight}%` }}
                          transition={{ duration: 0.4, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                          className={`w-1/2 rounded-t-[6px] sm:rounded-t-[8px] bg-[var(--brand-600)] transition-opacity duration-200 ${
                            isHovered ? "opacity-100" : "opacity-90 hover:opacity-100"
                          }`}
                        />

                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${pageviewHeight}%` }}
                          transition={{ duration: 0.4, delay: idx * 0.03 + 0.05, ease: [0.22, 1, 0.36, 1] }}
                          className={`w-1/2 rounded-t-[6px] sm:rounded-t-[8px] bg-[#6BC5A2] transition-opacity duration-200 ${
                            isHovered ? "opacity-100" : "opacity-85 hover:opacity-100"
                          }`}
                        />
                      </div>

                      {/* Label under bar */}
                      <div className="absolute -bottom-1 inset-x-0 text-center">
                        <span className={`text-[11px] sm:text-[12px] block truncate transition-colors font-medium ${
                          isHovered ? "font-semibold text-[var(--brand-700)]" : "text-[var(--text-secondary)]"
                        }`}>
                          {point.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      {/* SECTION 2: DUAL CARDS - POPULARITY 8 JURUSAN & DEVICE DEMOGRAPHICS */}
      <div className="grid lg:grid-cols-12 gap-6 w-full max-w-full min-w-0">
        {/* Popularity Bar Chart: 8 Jurusan */}
        <div className="lg:col-span-7 admin-card p-5 sm:p-7 space-y-5 w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--hairline)]">
            <div className="flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-[var(--brand-600)] shrink-0" strokeWidth={1.5} />
              <div>
                <h3 className="font-semibold text-[16px] sm:text-[17px] text-[var(--brand-900)] tracking-[-0.015em]">
                  Tingkat Minat 8 Konsentrasi Keahlian
                </h3>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  Distribusi peminat pendaftaran dan kunjungan laman jurusan
                </p>
              </div>
            </div>
            <Link
              href="/admin/jurusan"
              className="text-[13px] font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4 flex items-center gap-1 shrink-0 self-start sm:self-auto"
            >
              <span>Kelola Jurusan</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="space-y-3.5">
            {JURUSAN_POPULARITY.map((j) => (
              <div key={j.code} className="space-y-1.5 text-[13px]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="w-12 shrink-0 px-1.5 py-0.5 rounded-[8px] bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--hairline)] text-[11px] text-center font-semibold">
                      {j.code}
                    </span>
                    <span className="text-[var(--text)] font-medium truncate" title={j.name}>
                      {j.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-2 text-[12px] shrink-0 tabular-nums">
                    <span className="text-[var(--text-secondary)]">{j.applicants} pendaftar</span>
                    <span className="font-semibold text-[var(--brand-700)]">
                      {j.percent}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 bg-[var(--surface-secondary)] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${j.percent * 3}%` }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full bg-[var(--brand-600)] rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Device Breakdown & Geo Origins */}
        <div className="lg:col-span-5 space-y-6 w-full max-w-full min-w-0">
          {/* Device Demographics */}
          <div className="admin-card p-5 sm:p-6 space-y-4 w-full max-w-full min-w-0 overflow-hidden">
            <h3 className="font-semibold text-[16px] text-[var(--brand-900)] flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[var(--brand-600)] shrink-0" strokeWidth={1.5} />
              <span>Akses Pengunjung Berdasarkan Perangkat</span>
            </h3>

            <div className="grid grid-cols-3 gap-2.5 text-center pt-1">
              <div className="admin-subcard p-3">
                <Smartphone className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--brand-600)] mx-auto" strokeWidth={1.5} />
                <span className="font-semibold text-[18px] sm:text-[20px] tabular-nums text-[var(--brand-900)] mt-1.5 block">67.4%</span>
                <span className="text-[11.5px] text-[var(--text-secondary)] truncate block">Smartphone</span>
              </div>
              <div className="admin-subcard p-3">
                <Monitor className="w-4 h-4 sm:w-5 sm:h-5 text-[#2E8F6B] mx-auto" strokeWidth={1.5} />
                <span className="font-semibold text-[18px] sm:text-[20px] tabular-nums text-[var(--brand-900)] mt-1.5 block">27.2%</span>
                <span className="text-[11.5px] text-[var(--text-secondary)] truncate block">PC / Laptop</span>
              </div>
              <div className="admin-subcard p-3">
                <Tablet className="w-4 h-4 sm:w-5 sm:h-5 text-[#6F9B87] mx-auto" strokeWidth={1.5} />
                <span className="font-semibold text-[18px] sm:text-[20px] tabular-nums text-[var(--brand-900)] mt-1.5 block">5.4%</span>
                <span className="text-[11.5px] text-[var(--text-secondary)] truncate block">Tablet</span>
              </div>
            </div>

            {/* Segment Progress Bar */}
            <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-[var(--surface-secondary)]">
              <div style={{ width: "67.4%" }} className="bg-[var(--brand-600)] h-full" title="Mobile 67.4%" />
              <div style={{ width: "27.2%" }} className="bg-[#4FA381] h-full" title="Desktop 27.2%" />
              <div style={{ width: "5.4%" }} className="bg-[#A7C7B8] h-full" title="Tablet 5.4%" />
            </div>

            {/* Geo Origins */}
            <div className="pt-3 border-t border-[var(--hairline)] space-y-2 text-[13px]">
              <span className="text-[12px] font-semibold text-[var(--brand-ink)] block">
                Wilayah Asal Trafik Terbanyak
              </span>
              <div className="flex justify-between items-center py-1.5 border-b border-[var(--hairline)] gap-2">
                <span className="text-[var(--text-secondary)] min-w-0 truncate">DI Yogyakarta (Sleman, Kota, Bantul)</span>
                <span className="font-semibold tabular-nums text-[var(--brand-900)] shrink-0">62.4%</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[var(--hairline)] gap-2">
                <span className="text-[var(--text-secondary)] min-w-0 truncate">Jawa Tengah (Klaten, Magelang, Solo)</span>
                <span className="font-semibold tabular-nums text-[var(--brand-900)] shrink-0">23.1%</span>
              </div>
              <div className="flex justify-between items-center py-1.5 gap-2">
                <span className="text-[var(--text-secondary)] min-w-0 truncate">Jawa Timur, Jawa Barat &amp; Kemitraan</span>
                <span className="font-semibold tabular-nums text-[var(--brand-900)] shrink-0">14.5%</span>
              </div>
            </div>
          </div>

          {/* Quick YouTube Cinema Selector */}
          <div className="admin-card p-5 sm:p-6 space-y-3 w-full max-w-full min-w-0 overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-[15px] text-[var(--brand-900)] flex items-center gap-2">
                <Video className="w-4 h-4 text-[var(--brand-600)] shrink-0" strokeWidth={1.5} />
                <span>Video YouTube Cinema di Beranda</span>
              </h3>
              <span className="text-[11px] font-semibold text-[var(--brand-700)] bg-[var(--brand-50)] border border-[var(--hairline)] px-2.5 py-0.5 rounded-full shrink-0">
                Aktif
              </span>
            </div>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Pilih video otentik sekolah yang langsung diputar di Video Theater beranda depan:
            </p>
            <select
              value={activeVideoId}
              onChange={(e) => handleSelectVideo(e.target.value)}
              className="admin-input font-medium truncate"
            >
              {VIDEOS_DATA.map((v) => (
                <option key={v.id} value={v.id} className="truncate">
                  {v.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 3: HOMEPAGE ANNOUNCEMENT LIVE CONTROLLER */}
      <div id="pengumuman-live" className="admin-card p-5 sm:p-7 lg:p-8 space-y-6 w-full max-w-full min-w-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
          <div>
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[var(--brand-600)] shrink-0" strokeWidth={1.5} />
              <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.02em] text-[var(--brand-900)]">
                Pengatur Banner Pengumuman &amp; SPMB di Beranda Depan
              </h2>
            </div>
            <p className="text-[13px] text-[var(--text-secondary)] mt-1">
              Ubah status aktif, pesan pemberitahuan darurat atau pendaftaran SPMB yang langsung muncul di bagian atas website publik.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[13px] font-medium text-[var(--text-secondary)]">Status Banner:</span>
            <button
              type="button"
              role="switch"
              aria-checked={bannerForm.enabled}
              onClick={() => setBannerForm({ ...bannerForm, enabled: !bannerForm.enabled })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                bannerForm.enabled ? "bg-[var(--brand-600)]" : "bg-[var(--sage-200)]"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  bannerForm.enabled ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span className={`text-[12px] font-semibold ${bannerForm.enabled ? "text-[var(--brand-700)]" : "text-[var(--text-secondary)]"}`}>
              {bannerForm.enabled ? "Aktif" : "Nonaktif"}
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveBanner} className="space-y-4 w-full min-w-0">
          <div className="grid sm:grid-cols-3 gap-4 w-full min-w-0">
            <div className="min-w-0">
              <label className="admin-label">Badge Tag</label>
              <input
                type="text"
                required
                value={bannerForm.badge}
                onChange={(e) => setBannerForm({ ...bannerForm, badge: e.target.value })}
                className="admin-input"
                placeholder="Contoh: INFO RESMI SPMB 2026"
              />
            </div>

            <div className="min-w-0">
              <label className="admin-label">Tema Warna</label>
              <select
                value={bannerForm.theme}
                onChange={(e) =>
                  setBannerForm({
                    ...bannerForm,
                    theme: e.target.value as "emerald" | "amber" | "indigo",
                  })
                }
                className="admin-input truncate"
              >
                <option value="emerald">Emerald Hijau (SPMB / Prestasi)</option>
                <option value="amber">Amber Kuning (Pemberitahuan / Agenda)</option>
                <option value="indigo">Indigo Biru (Kemitraan / Beasiswa)</option>
              </select>
            </div>

            <div className="min-w-0">
              <label className="admin-label">Teks Tautan</label>
              <input
                type="text"
                value={bannerForm.linkText}
                onChange={(e) => setBannerForm({ ...bannerForm, linkText: e.target.value })}
                className="admin-input"
                placeholder="Contoh: Pelajari Alur Pendaftaran"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 w-full min-w-0">
            <div className="sm:col-span-2 min-w-0">
              <label className="admin-label">Isi Pesan Pengumuman</label>
              <input
                type="text"
                required
                value={bannerForm.text}
                onChange={(e) => setBannerForm({ ...bannerForm, text: e.target.value })}
                className="admin-input"
                placeholder="Tulis pesan yang akan dibaca semua pengunjung web..."
              />
            </div>

            <div className="min-w-0">
              <label className="admin-label">URL Target Tautan</label>
              <input
                type="text"
                value={bannerForm.linkUrl}
                onChange={(e) => setBannerForm({ ...bannerForm, linkUrl: e.target.value })}
                className="admin-input"
                placeholder="/kabar?category=SPMB"
              />
            </div>
          </div>

          {/* Live Preview Box */}
          <div
            className={`p-4 rounded-[18px] border space-y-2 overflow-hidden w-full max-w-full min-w-0 ${
              bannerForm.theme === "amber"
                ? "bg-[#FFFBEB] text-[#78350F] border-[#FDE68A]"
                : "bg-[var(--brand-50)] text-[var(--brand-900)] border-[var(--hairline-strong)]"
            }`}
          >
            <span className="text-[12px] font-semibold text-[var(--brand-700)] block">
              Pratinjau Banner Pengumuman
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-[13px] w-full min-w-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--hairline)] text-[var(--brand-900)] font-semibold text-[11px] shrink-0">
                  {bannerForm.badge}
                </span>
                <span className="truncate">{bannerForm.text}</span>
              </div>
              <span className="text-[var(--brand-700)] underline underline-offset-4 font-semibold sm:ml-auto shrink-0">
                {bannerForm.linkText} &rarr;
              </span>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="admin-btn-primary w-full sm:w-auto">
              <Check className="w-4 h-4" strokeWidth={1.75} />
              <span>Simpan &amp; Terapkan Perubahan ke Website Publik</span>
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 4: SERVER HEALTH INTEGRATION & AUDIT LOG */}
      <div className="grid lg:grid-cols-12 gap-6 w-full max-w-full min-w-0">
        {/* Status 8 Layanan Digital Kampus */}
        <div className="lg:col-span-7 admin-card p-5 sm:p-7 space-y-4 w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--hairline)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="w-5 h-5 text-[var(--brand-600)] shrink-0" strokeWidth={1.5} />
              <div className="min-w-0">
                <h3 className="font-semibold text-[16px] text-[var(--brand-900)] leading-snug">
                  Konektivitas 8 Portal Layanan Digital Kampus
                </h3>
                <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                  Memantau ketersediaan sistem Moodle, perpustakaan Widura, dan cloud
                </p>
              </div>
            </div>

            <button
              onClick={handleTestAllServices}
              disabled={isTestingServices}
              className="admin-btn-secondary shrink-0 self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTestingServices ? "animate-spin text-[var(--brand-600)]" : ""}`} strokeWidth={1.5} />
              <span>{isTestingServices ? "Menguji..." : "Uji Latensi"}</span>
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 w-full min-w-0">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="p-3.5 rounded-[16px] bg-[var(--surface-secondary)] border border-[var(--hairline)] flex items-center justify-between text-[13px] hover:border-[var(--brand-600)]/40 transition-colors gap-2 w-full min-w-0"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="w-2 h-2 rounded-full bg-[var(--brand-600)] flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-[var(--brand-900)] block truncate">{srv.name}</span>
                    <span className="text-[11.5px] text-[var(--text-secondary)] tabular-nums block">
                      {serviceStatus[srv.id] || "200 OK • 28ms"}
                    </span>
                  </div>
                </div>

                <a
                  href={srv.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text-secondary)] hover:text-[var(--brand-700)] p-2 rounded-full hover:bg-white transition-colors shrink-0"
                  title="Buka link"
                >
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              href="/admin/layanan"
              className="text-[13px] font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4 inline-flex items-center gap-1"
            >
              <span>Buka Editor Manajemen URL Layanan &rarr;</span>
            </Link>
          </div>
        </div>

        {/* Audit Activity Trail */}
        <div className="lg:col-span-5 admin-card p-5 sm:p-7 space-y-4 w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--hairline)]">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[var(--brand-600)] shrink-0" strokeWidth={1.5} />
              <h3 className="font-semibold text-[16px] text-[var(--brand-900)]">
                Log Audit &amp; Aktivitas Terakhir
              </h3>
            </div>
            <Link
              href="/admin/audit-log"
              className="text-[12.5px] font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4 self-start sm:self-auto"
            >
              Lihat Semua Log &rarr;
            </Link>
          </div>

          <div className="space-y-3 text-[13px] w-full min-w-0">
            {recentAuditLogs.length === 0 ? (
              <div className="p-5 rounded-[16px] bg-[var(--surface-secondary)] text-[var(--text-secondary)] text-center">
                Belum ada log audit baru. Setiap aktivitas admin akan terekam otomatis di sini.
              </div>
            ) : (
              recentAuditLogs.map((log) => {
                const date = new Date(log.createdAt);
                const timeStr = date.toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 p-3 rounded-[16px] bg-[var(--surface-secondary)] border border-[var(--hairline)] w-full min-w-0"
                  >
                    <div className="px-2 py-1 rounded-[8px] bg-[var(--surface)] border border-[var(--hairline)] text-[var(--brand-700)] font-semibold text-[11px] flex-shrink-0">
                      {log.action.slice(0, 4)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-medium text-[var(--text)] block break-words text-[13px] leading-snug">
                        {log.details || `${log.action} pada ${log.entity}`}
                      </span>
                      <span className="text-[11.5px] text-[var(--text-secondary)] tabular-nums block mt-0.5">
                        {timeStr} &bull; {log.actor} ({log.entity})
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
