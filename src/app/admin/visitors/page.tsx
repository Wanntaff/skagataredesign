"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldAlert,
  ShieldCheck,
  UserX,
  Trash2,
  RefreshCw,
  Search,
  Filter,
  AlertTriangle,
  Globe,
  Smartphone,
  Monitor,
  Ban,
  CheckCircle,
  Clock,
  Layers,
  Flame,
  Unlock,
  PlusCircle,
  X,
  ExternalLink,
  Bot,
  Zap,
} from "lucide-react";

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
    <div className="space-y-6 pb-12">
      {/* Toast Alert */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-2xl flex items-center justify-between text-xs font-semibold shadow-md ${
              message.type === "success"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : "bg-rose-50 border border-rose-200 text-rose-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {message.type === "success" ? (
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              )}
              <span>{message.text}</span>
            </div>
            <button
              onClick={() => setMessage(null)}
              className="p-1 rounded-lg hover:bg-black/5 text-slate-500"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center text-white shadow-md shadow-rose-200">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold font-display text-slate-900 leading-tight">
                Pengunjung & Keamanan Siber (WAF)
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Pendeteksi cerdas IP pengunjung asli, intelijen ancaman siber, mitigasi DDoS, dan kontrol daftar blokir.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => fetchData()}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Segarkan</span>
          </button>

          <button
            onClick={() => setIsBlockModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition"
          >
            <Ban className="w-3.5 h-3.5" />
            <span>Tendang / Blokir IP Baru</span>
          </button>

          <button
            onClick={() => setIsConfirmClearOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus Riwayat</span>
          </button>
        </div>
      </div>

      {/* Cyber Defense Banner with Smart Engine */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white p-5 rounded-2xl border border-slate-700 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white font-display">
                Smart Threat Intelligence & WAF Engine
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                PROFILER AKTIF
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Multi-Header Client IP Resolver • Klasifikasi Threat Score (0-100) • Anti-DDoS Rate Limiter • Blokir 403 Instan
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300">
            Daftar IP Terblokir Aktif: <strong className="text-rose-400">{blockedIps.length} IP</strong>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              Total Log Kunjungan
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              {stats.totalVisits}
            </div>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              IP Unik Terdeteksi
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              {stats.uniqueIps}
            </div>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              Lalu Lintas Anomali
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              {stats.suspiciousCount}
            </div>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Ban className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              IP Diblokir Permanen
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5 text-rose-600">
              {blockedIps.length}
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs & Search Filter */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Navigation Bar inside card */}
        <div className="border-b border-slate-200/80 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("visitors")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === "visitors"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <span>Riwayat Pengunjung Asli ({filteredVisitors.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("blocked_list")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === "blocked_list"
                  ? "bg-rose-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Daftar IP Diblokir ({blockedIps.length})</span>
            </button>
          </div>

          {activeTab === "visitors" && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Filter Pills */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl text-[11px] font-semibold text-slate-600">
                <button
                  onClick={() => setActiveFilter("all")}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    activeFilter === "all" ? "bg-white text-slate-900 shadow-xs font-bold" : "hover:text-slate-900"
                  }`}
                >
                  Semua
                </button>
                <button
                  onClick={() => setActiveFilter("suspicious")}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    activeFilter === "suspicious"
                      ? "bg-white text-amber-700 shadow-xs font-bold"
                      : "hover:text-slate-900"
                  }`}
                >
                  Mencurigakan
                </button>
                <button
                  onClick={() => setActiveFilter("blocked")}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    activeFilter === "blocked"
                      ? "bg-white text-rose-700 shadow-xs font-bold"
                      : "hover:text-slate-900"
                  }`}
                >
                  Diblokir
                </button>
                <button
                  onClick={() => setActiveFilter("normal")}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    activeFilter === "normal"
                      ? "bg-white text-emerald-700 shadow-xs font-bold"
                      : "hover:text-slate-900"
                  }`}
                >
                  Normal
                </button>
              </div>

              {/* Search Box */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari IP, url, browser..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 w-44 sm:w-56"
                />
              </div>
            </div>
          )}

          {activeTab === "blocked_list" && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleUnblockAll}
                disabled={blockedIps.length === 0}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-xs"
                title="Buka seluruh riwayat blokir IP dan pulihkan akses"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Buka Semua Blokir IP</span>
              </button>
            </div>
          )}
        </div>

        {/* Tab 1: Visitors Log Table */}
        {activeTab === "visitors" && (
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-500" />
                <span className="text-xs">Memuat data log pengunjung asli...</span>
              </div>
            ) : filteredVisitors.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <UserX className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold text-slate-600">Belum ada catatan pengunjung yang sesuai filter.</p>
                <p className="text-[11px] text-slate-400 mt-1">Kunjungan asli dari pengguna akan muncul di sini secara real-time.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider font-mono">
                    <th className="py-3 px-4">Alamat IP & Status</th>
                    <th className="py-3 px-4">Threat Score & Jaringan</th>
                    <th className="py-3 px-4">Halaman yang Diakses</th>
                    <th className="py-3 px-4">Perangkat & Browser</th>
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4 text-right">Aksi Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {filteredVisitors.map((v) => {
                    const isIpCurrentlyBlocked = v.isBlocked || blockedIps.some((b) => b.ip.trim() === v.ip.trim());

                    return (
                      <tr
                        key={v.id}
                        className={`hover:bg-slate-50/80 transition ${
                          isIpCurrentlyBlocked
                            ? "bg-rose-50/30"
                            : v.isSuspicious
                            ? "bg-amber-50/30"
                            : ""
                        }`}
                      >
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-slate-900 text-xs">
                              {v.ip}
                            </span>
                            {isIpCurrentlyBlocked ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-rose-100 text-rose-700 border border-rose-200">
                                DIBLOKIR
                              </span>
                            ) : v.isSuspicious ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-100 text-amber-800 border border-amber-200">
                                ANOMALI
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                                NORMAL
                              </span>
                            )}
                          </div>
                          {v.suspiciousReason && (
                            <div className="text-[10px] text-amber-700 mt-1 flex items-center gap-1 font-medium">
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              <span>{v.suspiciousReason}</span>
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                (v.threatScore || 0) >= 70
                                  ? "bg-rose-100 text-rose-800 border border-rose-200"
                                  : (v.threatScore || 0) >= 30
                                  ? "bg-amber-100 text-amber-800 border border-amber-200"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              Skor: {v.threatScore || 0}/100
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              {v.networkType || "Internet"}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <span className="font-mono text-[11px] text-slate-700 bg-slate-100 px-2 py-0.5 rounded block max-w-xs truncate">
                            {v.path}
                          </span>
                          {v.referer && (
                            <span className="text-[10px] text-slate-400 block mt-1 truncate max-w-xs">
                              Ref: {v.referer}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                            {v.device === "mobile" ? (
                              <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                            ) : (
                              <Monitor className="w-3.5 h-3.5 text-slate-400" />
                            )}
                            <span>{v.browser}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                            {v.device}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <div className="text-slate-600 font-mono text-[11px]">
                            {new Date(v.createdAt).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })}
                          </div>
                          <div className="text-[10px] text-slate-400">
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
                                onClick={() => handleUnblock(v.ip)}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition flex items-center gap-1"
                                title="Buka Blokir IP"
                              >
                                <Unlock className="w-3 h-3" />
                                <span>Buka Blokir</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleKickAndBlock(v.ip, v.suspiciousReason)}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition flex items-center gap-1"
                                title="Tendang & Blokir IP ini secara instan"
                              >
                                <Ban className="w-3.5 h-3.5" />
                                <span>Tendang & Blokir</span>
                              </button>
                            )}

                            <button
                              onClick={() => handleDeleteSingleLog(v.id)}
                              className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
                              title="Hapus baris log ini"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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
              <div className="p-12 text-center text-slate-400">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
                <p className="text-xs font-semibold text-slate-600">Tidak ada IP yang sedang diblokir.</p>
                <p className="text-[11px] text-slate-400 mt-1">Seluruh pengunjung memiliki akses normal.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider font-mono">
                    <th className="py-3 px-4">Alamat IP Diblokir</th>
                    <th className="py-3 px-4">Alasan Pemblokiran</th>
                    <th className="py-3 px-4">Diblokir Oleh</th>
                    <th className="py-3 px-4">Waktu Blokir</th>
                    <th className="py-3 px-4 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {blockedIps.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-rose-700">
                        {b.ip}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {b.reason}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                        {b.blockedBy}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                        {new Date(b.createdAt).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleUnblock(b.ip)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition inline-flex items-center gap-1"
                        >
                          <Unlock className="w-3 h-3" />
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
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
                    <Ban className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold font-display text-sm text-slate-900">
                    Tendang & Blokir IP Manual
                  </h3>
                </div>
                <button
                  onClick={() => setIsBlockModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleManualBlockSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 font-mono uppercase">
                    Alamat IP Target
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 114.122.38.19 atau 127.0.0.1"
                    value={manualIp}
                    onChange={(e) => setManualIp(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    IP ini akan langsung ditolak seketika pada level middleware (403 Forbidden).
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 font-mono uppercase">
                    Alasan Pemblokiran
                  </label>
                  <textarea
                    rows={2}
                    value={manualReason}
                    onChange={(e) => setManualReason(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsBlockModalOpen(false)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition flex items-center gap-1.5"
                  >
                    <Ban className="w-3.5 h-3.5" />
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
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold font-display text-base text-slate-900">
                Hapus Semua Riwayat?
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-5">
                Tindakan ini akan membersihkan seluruh catatan log pengunjung asli dari server. Daftar IP yang diblokir tetap aman tersimpan.
              </p>

              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setIsConfirmClearOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                >
                  Batal
                </button>
                <button
                  onClick={handleClearAllLogs}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition"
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
