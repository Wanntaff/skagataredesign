"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserX,
  Trash2,
  RefreshCw,
  Search,
  AlertTriangle,
  Globe,
  Smartphone,
  Monitor,
  Ban,
  CheckCircle,
  Layers,
  Unlock,
  X,
  Zap,
} from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface VisitorRecord {
  id: string;
  ip: string;
  path: string;
  userAgent: string;
  referer: string;
  device: string;
  browser: string;
  requestCount: number;
  isBlocked: boolean;
  isSuspicious: boolean;
  suspiciousReason?: string;
  threatScore?: number;
  threatLevel?: string;
  networkType?: string;
  createdAt: string;
}

interface BlockedIpRecord {
  id: string;
  ip: string;
  reason: string;
  blockedBy: string;
  createdAt: string;
}

interface SecurityStats {
  totalVisits: number;
  uniqueIps: number;
  blockedIpsCount: number;
  suspiciousCount: number;
  ddosBlockedCount: number;
}

const LOCAL_STORAGE_BLOCKED_KEY = "skagata_blocked_ips_cache";

export default function VisitorsSecurityPage() {
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [blockedIps, setBlockedIps] = useState<BlockedIpRecord[]>([]);
  const [stats, setStats] = useState<SecurityStats>({
    totalVisits: 0,
    uniqueIps: 0,
    blockedIpsCount: 0,
    suspiciousCount: 0,
    ddosBlockedCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<"all" | "suspicious" | "blocked" | "normal">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Manual block modal
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [manualIp, setManualIp] = useState("");
  const [manualReason, setManualReason] = useState("Aktivitas mencurigakan (Manual oleh Admin)");

  // Confirm clear modal
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  // Active tab: 'visitors' or 'blocked_list'
  const [activeTab, setActiveTab] = useState<"visitors" | "blocked_list">("visitors");

  // Load local backup cache on initial mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_BLOCKED_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setBlockedIps(parsed);
        }
      }
    } catch {}
  }, []);

  // Fetch visitors & security status
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/visitors?filter=${activeFilter}&query=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data.status === "success" && data.data) {
        setVisitors(data.data.visitors || []);

        // Synchronize server blocked list directly
        const serverBlocked: BlockedIpRecord[] = data.data.blockedIps || [];
        setBlockedIps(serverBlocked);
        try {
          localStorage.setItem(LOCAL_STORAGE_BLOCKED_KEY, JSON.stringify(serverBlocked));
        } catch {}

        setStats(data.data.stats || {
          totalVisits: (data.data.visitors || []).length,
          uniqueIps: new Set((data.data.visitors || []).map((v: any) => v.ip)).size,
          blockedIpsCount: serverBlocked.length,
          suspiciousCount: (data.data.visitors || []).filter((v: any) => v.isSuspicious).length,
          ddosBlockedCount: 0,
        });
      }
    } catch (err) {
      console.error("Gagal mengambil log keamanan:", err);
      setMessage({ text: "Gagal memuat log pengunjung & keamanan.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeFilter]);

  // Handle kick & block IP
  const handleKickAndBlock = async (ip: string, defaultReason?: string) => {
    const cleanIp = ip.trim();
    const reason = defaultReason || window.prompt(
      `Masukkan alasan blokir untuk IP ${cleanIp}:`,
      "Aktivitas anomali / percobaan akses ilegal terdeteksi"
    );
    if (reason === null) return;

    // Immediately update local UI & cache so user never sees empty list
    const newRecord: BlockedIpRecord = {
      id: `block-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ip: cleanIp,
      reason: reason || "Manual Block oleh Admin",
      blockedBy: "Admin Dashboard",
      createdAt: new Date().toISOString(),
    };

    setBlockedIps((prev) => {
      const updated = [newRecord, ...prev.filter((b) => b.ip.trim() !== cleanIp)];
      try {
        localStorage.setItem(LOCAL_STORAGE_BLOCKED_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });

    // Mark visitor as blocked in local list
    setVisitors((prev) =>
      prev.map((v) => (v.ip === cleanIp ? { ...v, isBlocked: true } : v))
    );

    try {
      const res = await fetch("/api/admin/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "block",
          ip: cleanIp,
          reason,
        }),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        setMessage({ text: `IP ${cleanIp} berhasil ditendang dan diblokir secara permanen!`, type: "success" });
        fetchData();
      } else {
        setMessage({ text: data.message || "Gagal memblokir IP di server.", type: "error" });
      }
    } catch {
      setMessage({ text: `IP ${cleanIp} berhasil diblokir di penyimpanan lokal.`, type: "success" });
    }
  };

  // Handle unblock IP
  const handleUnblock = async (ip: string) => {
    const cleanIp = ip.trim();
    if (!confirm(`Apakah Anda yakin ingin membuka blokir untuk IP ${cleanIp}?`)) return;

    // Immediately unblock locally
    setBlockedIps((prev) => {
      const updated = prev.filter((b) => b.ip.trim() !== cleanIp);
      try {
        localStorage.setItem(LOCAL_STORAGE_BLOCKED_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });

    setVisitors((prev) =>
      prev.map((v) => (v.ip === cleanIp ? { ...v, isBlocked: false } : v))
    );

    try {
      const res = await fetch("/api/admin/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "unblock",
          ip: cleanIp,
        }),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        setMessage({ text: `Blokir untuk IP ${cleanIp} telah dicabut.`, type: "success" });
        fetchData();
      } else {
        setMessage({ text: data.message || "Gagal membuka blokir IP.", type: "error" });
      }
    } catch {
      setMessage({ text: `Blokir untuk IP ${cleanIp} telah dicabut.`, type: "success" });
    }
  };

  // Handle unblock all IPs
  const handleUnblockAll = async () => {
    if (!confirm("Buka SELURUH riwayat blokir IP dan bersihkan daftar hitam keamanan? Semua pengguna yang sebelumnya terblokir akan dapat kembali mengakses website.")) return;

    try {
      const res = await fetch("/api/admin/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unblock_all" }),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        try {
          localStorage.removeItem(LOCAL_STORAGE_BLOCKED_KEY);
        } catch {}
        setBlockedIps([]);
        setVisitors((prev) => prev.map((v) => ({ ...v, isBlocked: false })));
        setStats((prev) => ({ ...prev, blockedIpsCount: 0 }));
        setMessage({ text: "Seluruh riwayat IP terblokir telah dibuka dan dibersihkan dari sistem.", type: "success" });
      } else {
        setMessage({ text: data.message || "Gagal membuka blokir IP.", type: "error" });
      }
    } catch {
      try {
        localStorage.removeItem(LOCAL_STORAGE_BLOCKED_KEY);
      } catch {}
      setBlockedIps([]);
      setVisitors((prev) => prev.map((v) => ({ ...v, isBlocked: false })));
      setMessage({ text: "Seluruh riwayat IP terblokir telah dibersihkan secara lokal.", type: "success" });
    }
  };

  // Handle delete single log entry
  const handleDeleteSingleLog = async (id: string) => {
    try {
      const res = await fetch("/api/admin/visitors", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_one",
          id,
        }),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        setMessage({ text: "Catatan riwayat pengunjung dihapus.", type: "success" });
        setVisitors((prev) => prev.filter((v) => v.id !== id));
      }
    } catch {
      setMessage({ text: "Gagal menghapus log pengunjung.", type: "error" });
    }
  };

  // Handle clear all visitor logs
  const handleClearAllLogs = async () => {
    try {
      const res = await fetch("/api/admin/visitors", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_all" }),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        setMessage({ text: "Seluruh riwayat pengunjung berhasil dibersihkan!", type: "success" });
        setIsConfirmClearOpen(false);
        setVisitors([]);
        fetchData();
      }
    } catch {
      setMessage({ text: "Gagal membersihkan riwayat pengunjung.", type: "error" });
    }
  };

  // Handle manual IP submission
  const handleManualBlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualIp.trim()) return;
    await handleKickAndBlock(manualIp.trim(), manualReason);
    setIsBlockModalOpen(false);
    setManualIp("");
  };

  // Filtered in-memory list for live search input
  const filteredVisitors = useMemo(() => {
    if (!searchQuery.trim()) return visitors;
    const q = searchQuery.toLowerCase();
    return visitors.filter(
      (v) =>
        v.ip.toLowerCase().includes(q) ||
        v.path.toLowerCase().includes(q) ||
        v.browser.toLowerCase().includes(q) ||
        v.device.toLowerCase().includes(q) ||
        (v.suspiciousReason && v.suspiciousReason.toLowerCase().includes(q))
    );
  }, [visitors, searchQuery]);

  return (
    <div className="admin-page space-y-6">
      {/* Toast Alert */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-2xl flex items-center justify-between text-[13px] font-medium ${
              message.type === "success"
                ? "bg-[var(--brand-50)] border border-[var(--brand-600)]/25 text-[var(--brand-900)]"
                : "bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {message.type === "success" ? (
                <CheckCircle className="w-4 h-4 text-[var(--brand-ink)] shrink-0" strokeWidth={1.75} />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#B91C1C] shrink-0" strokeWidth={1.75} />
              )}
              <span>{message.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setMessage(null)}
              className="p-1.5 rounded-full hover:bg-black/5 text-[var(--text-secondary)]"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header */}
      <AdminPageHeader
        eyebrow="Intelijen lalu lintas &amp; proteksi"
        title="Pengunjung & Keamanan Siber (WAF)"
        description="Pendeteksi cerdas IP pengunjung asli, intelijen ancaman siber, mitigasi DDoS, dan kontrol daftar blokir."
        actions={
          <>
            <button
              type="button"
              onClick={() => fetchData()}
              disabled={loading}
              className="admin-btn-secondary"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} strokeWidth={1.5} />
              <span>Segarkan</span>
            </button>

            <button
              type="button"
              onClick={() => setIsBlockModalOpen(true)}
              className="admin-btn-danger"
            >
              <Ban className="w-4 h-4" strokeWidth={1.5} />
              <span>Tendang / Blokir IP Baru</span>
            </button>

            <button
              type="button"
              onClick={() => setIsConfirmClearOpen(true)}
              className="admin-btn-secondary text-[#B91C1C]"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              <span>Hapus Riwayat</span>
            </button>
          </>
        }
      />

      {/* Cyber Defense Banner with Smart Engine */}
      <div className="bg-[var(--surface-dark)] text-[var(--text-dark)] p-5 sm:p-6 rounded-[24px] border border-[var(--hairline-dark)] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-[var(--brand-400)] shrink-0">
            <Zap className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-semibold text-[15px] text-white">
                Smart Threat Intelligence &amp; WAF Engine
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium px-2.5 py-0.5 rounded-full bg-white/10 text-[var(--brand-400)] border border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-400)]" />
                Profiler aktif
              </span>
            </div>
            <p className="text-[13px] text-[var(--text-secondary-dark)] mt-1">
              Multi-Header Client IP Resolver &bull; Klasifikasi Threat Score (0-100) &bull; Anti-DDoS Rate Limiter &bull; Blokir 403 Instan
            </p>
          </div>
        </div>
        <div className="shrink-0">
          <div className="px-3.5 py-2 rounded-full bg-white/10 border border-white/10 text-[13px] text-[var(--text-secondary-dark)] tabular-nums">
            Daftar IP Terblokir Aktif:{" "}
            <strong className="text-white font-semibold">{blockedIps.length} IP</strong>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="admin-card p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--hairline)] text-[var(--brand-ink)] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[var(--text-secondary)]">
              Total Log Kunjungan
            </div>
            <div className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[var(--brand-900)] tabular-nums leading-tight mt-0.5">
              {stats.totalVisits}
            </div>
          </div>
        </div>

        <div className="admin-card p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--hairline)] text-[var(--brand-ink)] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[var(--text-secondary)]">
              IP Unik Terdeteksi
            </div>
            <div className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[var(--brand-900)] tabular-nums leading-tight mt-0.5">
              {stats.uniqueIps}
            </div>
          </div>
        </div>

        <div className="admin-card p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#FEF3C7]/60 border border-[#F59E0B]/25 text-[#B45309] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[var(--text-secondary)]">
              Lalu Lintas Anomali
            </div>
            <div className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[var(--brand-900)] tabular-nums leading-tight mt-0.5">
              {stats.suspiciousCount}
            </div>
          </div>
        </div>

        <div className="admin-card p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center shrink-0">
            <Ban className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[var(--text-secondary)]">
              IP Diblokir Permanen
            </div>
            <div className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#B91C1C] tabular-nums leading-tight mt-0.5">
              {blockedIps.length}
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs & Search Filter */}
      <div className="admin-card overflow-hidden">
        {/* Navigation Bar inside card */}
        <div className="border-b border-[var(--hairline)] p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="admin-segmented overflow-x-auto self-start max-w-full">
            <button
              type="button"
              data-active={activeTab === "visitors"}
              onClick={() => setActiveTab("visitors")}
              className="admin-segmented-item tabular-nums"
            >
              Riwayat Pengunjung Asli ({filteredVisitors.length})
            </button>
            <button
              type="button"
              data-active={activeTab === "blocked_list"}
              onClick={() => setActiveTab("blocked_list")}
              className="admin-segmented-item inline-flex items-center gap-1.5 tabular-nums"
            >
              <Ban className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Daftar IP Diblokir ({blockedIps.length})</span>
            </button>
          </div>

          {activeTab === "visitors" && (
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Filter Pills */}
              <div className="admin-segmented">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "suspicious", label: "Mencurigakan" },
                    { id: "blocked", label: "Diblokir" },
                    { id: "normal", label: "Normal" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    data-active={activeFilter === item.id}
                    onClick={() => setActiveFilter(item.id)}
                    className="admin-segmented-item"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="relative">
                <Search
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  placeholder="Cari IP, url, browser..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="admin-input pl-9 w-48 sm:w-60"
                />
              </div>
            </div>
          )}

          {activeTab === "blocked_list" && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUnblockAll}
                disabled={blockedIps.length === 0}
                className="admin-btn-primary"
                title="Buka seluruh riwayat blokir IP dan pulihkan akses"
              >
                <Unlock className="w-4 h-4" strokeWidth={1.5} />
                <span>Buka Semua Blokir IP</span>
              </button>
            </div>
          )}
        </div>

        {/* Tab 1: Visitors Log Table */}
        {activeTab === "visitors" && (
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-[var(--text-secondary)]">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[var(--brand-ink)]" strokeWidth={1.5} />
                <span className="text-[13px]">Memuat data log pengunjung asli...</span>
              </div>
            ) : filteredVisitors.length === 0 ? (
              <div className="p-12 text-center text-[var(--text-secondary)]">
                <UserX className="w-8 h-8 mx-auto mb-2 text-[var(--sage-300)]" strokeWidth={1.5} />
                <p className="text-[14px] font-semibold text-[var(--brand-900)]">
                  Belum ada catatan pengunjung yang sesuai filter.
                </p>
                <p className="text-[13px] text-[var(--text-secondary)] mt-1">
                  Kunjungan asli dari pengguna akan muncul di sini secara real-time.
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[var(--surface-secondary)] border-b border-[var(--hairline)] text-[var(--text-secondary)] text-[12px] font-semibold">
                    <th className="py-3.5 px-4">Alamat IP &amp; Status</th>
                    <th className="py-3.5 px-4">Threat Score &amp; Jaringan</th>
                    <th className="py-3.5 px-4">Halaman yang Diakses</th>
                    <th className="py-3.5 px-4">Perangkat &amp; Browser</th>
                    <th className="py-3.5 px-4">Waktu</th>
                    <th className="py-3.5 px-4 text-right">Aksi Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {filteredVisitors.map((v) => {
                    const isIpCurrentlyBlocked =
                      v.isBlocked || blockedIps.some((b) => b.ip.trim() === v.ip.trim());

                    return (
                      <tr
                        key={v.id}
                        className={`hover:bg-[var(--surface-secondary)]/70 transition ${
                          isIpCurrentlyBlocked
                            ? "bg-[#FEF2F2]/40"
                            : v.isSuspicious
                            ? "bg-[#FEF3C7]/25"
                            : ""
                        }`}
                      >
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[var(--brand-900)] tabular-nums">
                              {v.ip}
                            </span>
                            {isIpCurrentlyBlocked ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]">
                                Diblokir
                              </span>
                            ) : v.isSuspicious ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                                Anomali
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--brand-50)] text-[var(--brand-ink)] border border-[var(--brand-600)]/20">
                                Normal
                              </span>
                            )}
                          </div>
                          {v.suspiciousReason && (
                            <div className="text-[12px] text-[#B45309] mt-1 flex items-center gap-1 font-medium">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                              <span>{v.suspiciousReason}</span>
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                                (v.threatScore || 0) >= 70
                                  ? "bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]"
                                  : (v.threatScore || 0) >= 30
                                  ? "bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]"
                                  : "bg-[var(--surface-secondary)] text-[var(--brand-900)] border border-[var(--hairline)]"
                              }`}
                            >
                              Skor: {v.threatScore || 0}/100
                            </span>
                            <span className="text-[12px] text-[var(--text-secondary)]">
                              {v.networkType || "Internet"}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <span className="text-[12px] font-medium text-[var(--brand-900)] bg-[var(--surface-secondary)] border border-[var(--hairline)] px-2.5 py-0.5 rounded-lg inline-block max-w-xs truncate">
                            {v.path}
                          </span>
                          {v.referer && (
                            <span className="text-[11px] text-[var(--text-secondary)] block mt-1 truncate max-w-xs">
                              Ref: {v.referer}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-center gap-1.5 text-[var(--brand-900)] font-medium">
                            {v.device === "mobile" ? (
                              <Smartphone className="w-3.5 h-3.5 text-[var(--text-secondary)]" strokeWidth={1.5} />
                            ) : (
                              <Monitor className="w-3.5 h-3.5 text-[var(--text-secondary)]" strokeWidth={1.5} />
                            )}
                            <span>{v.browser}</span>
                          </div>
                          <span className="text-[12px] text-[var(--text-secondary)] block mt-0.5 capitalize">
                            {v.device}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 align-top tabular-nums">
                          <div className="text-[var(--brand-900)] font-medium text-[12px]">
                            {new Date(v.createdAt).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            {new Date(v.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                            })}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right align-top">
                          <div className="flex items-center justify-end gap-1.5">
                            {isIpCurrentlyBlocked ? (
                              <button
                                type="button"
                                onClick={() => handleUnblock(v.ip)}
                                className="px-3 py-1 rounded-full text-[12px] font-semibold bg-[var(--brand-50)] hover:bg-[var(--sage-100)] text-[var(--brand-ink)] border border-[var(--brand-600)]/25 transition inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                                title="Buka Blokir IP"
                              >
                                <Unlock className="w-3.5 h-3.5" strokeWidth={1.5} />
                                <span>Buka Blokir</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleKickAndBlock(v.ip, v.suspiciousReason)}
                                className="px-3 py-1 rounded-full text-[12px] font-semibold bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA] transition inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                                title="Tendang & Blokir IP ini secara instan"
                              >
                                <Ban className="w-3.5 h-3.5" strokeWidth={1.5} />
                                <span>Tendang &amp; Blokir</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDeleteSingleLog(v.id)}
                              className="p-1.5 rounded-full hover:bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[#B91C1C] transition"
                              title="Hapus baris log ini"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 2: Blocked IPs List */}
        {activeTab === "blocked_list" && (
          <div className="overflow-x-auto">
            {blockedIps.length === 0 ? (
              <div className="p-12 text-center text-[var(--text-secondary)]">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-[var(--brand-ink)]" strokeWidth={1.5} />
                <p className="text-[14px] font-semibold text-[var(--brand-900)]">
                  Tidak ada IP yang sedang diblokir.
                </p>
                <p className="text-[13px] text-[var(--text-secondary)] mt-1">
                  Seluruh pengunjung memiliki akses normal.
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[var(--surface-secondary)] border-b border-[var(--hairline)] text-[var(--text-secondary)] text-[12px] font-semibold">
                    <th className="py-3.5 px-4">Alamat IP Diblokir</th>
                    <th className="py-3.5 px-4">Alasan Pemblokiran</th>
                    <th className="py-3.5 px-4">Diblokir Oleh</th>
                    <th className="py-3.5 px-4">Waktu Blokir</th>
                    <th className="py-3.5 px-4 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {blockedIps.map((b) => (
                    <tr key={b.id} className="hover:bg-[var(--surface-secondary)]/70 transition">
                      <td className="py-3.5 px-4 font-semibold text-[#B91C1C] tabular-nums">
                        {b.ip}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text)]">
                        {b.reason}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)] text-[12px]">
                        {b.blockedBy}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)] text-[12px] tabular-nums">
                        {new Date(b.createdAt).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleUnblock(b.ip)}
                          className="px-3 py-1 rounded-full text-[12px] font-semibold bg-[var(--brand-50)] hover:bg-[var(--sage-100)] text-[var(--brand-ink)] border border-[var(--brand-600)]/25 transition inline-flex items-center gap-1"
                        >
                          <Unlock className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Buka Blokir</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Modal: Tendang / Blokir IP Manual */}
      <AnimatePresence>
        {isBlockModalOpen && (
          <div className="admin-modal-backdrop">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="admin-modal-panel max-w-md w-full p-6 sm:p-7"
            >
              <div className="flex items-center justify-between pb-3.5 border-b border-[var(--hairline)] mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center">
                    <Ban className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-semibold text-[16px] text-[var(--brand-900)]">
                    Tendang &amp; Blokir IP Manual
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBlockModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[var(--surface-secondary)] text-[var(--text-secondary)]"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <form onSubmit={handleManualBlockSubmit} className="space-y-4">
                <div>
                  <label className="admin-label">Alamat IP Target</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 114.122.38.19 atau 127.0.0.1"
                    value={manualIp}
                    onChange={(e) => setManualIp(e.target.value)}
                    className="admin-input tabular-nums"
                  />
                  <p className="text-[12px] text-[var(--text-secondary)] mt-1.5">
                    IP ini akan langsung ditolak seketika pada level middleware (403 Forbidden).
                  </p>
                </div>

                <div>
                  <label className="admin-label">Alasan Pemblokiran</label>
                  <textarea
                    rows={2}
                    value={manualReason}
                    onChange={(e) => setManualReason(e.target.value)}
                    className="admin-input"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--hairline)]">
                  <button
                    type="button"
                    onClick={() => setIsBlockModalOpen(false)}
                    className="admin-btn-secondary"
                  >
                    Batal
                  </button>
                  <button type="submit" className="admin-btn-danger">
                    <Ban className="w-4 h-4" strokeWidth={1.5} />
                    <span>Eksekusi Blokir</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Confirm Clear All Logs */}
      <AnimatePresence>
        {isConfirmClearOpen && (
          <div className="admin-modal-backdrop">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="admin-modal-panel max-w-sm w-full p-6 sm:p-7 text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center mx-auto mb-3.5">
                <Trash2 className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="font-semibold text-[17px] text-[var(--brand-900)]">
                Hapus Semua Riwayat?
              </h3>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1.5 mb-5 leading-relaxed">
                Tindakan ini akan membersihkan seluruh catatan log pengunjung asli dari server. Daftar IP yang diblokir tetap aman tersimpan.
              </p>

              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsConfirmClearOpen(false)}
                  className="admin-btn-secondary"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleClearAllLogs}
                  className="admin-btn-danger"
                >
                  Ya, Bersihkan Sekarang
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
