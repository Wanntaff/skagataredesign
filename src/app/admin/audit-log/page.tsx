"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  RefreshCw,
  Trash2,
  Filter,
  CheckCircle2,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface AuditLogItem {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  ip: string | null;
  createdAt: string;
}

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAction, setSelectedAction] = useState("ALL");
  const [selectedEntity, setSelectedEntity] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const limit = 25;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const offset = (page - 1) * limit;
      let url = `/api/admin/audit-log?limit=${limit}&offset=${offset}`;
      if (selectedAction !== "ALL") url += `&action=${encodeURIComponent(selectedAction)}`;
      if (selectedEntity !== "ALL") url += `&entity=${encodeURIComponent(selectedEntity)}`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.status === "success") {
        setLogs(data.logs || []);
        setTotal(data.total || 0);
      }
    } catch (err) {
      console.error("Failed to load audit logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, selectedAction, selectedEntity]);

  const handleClearLogs = async () => {
    const confirmClear = window.confirm(
      "PERINGATAN KEAMANAN:\n\nApakah Anda yakin ingin MENGHAPUS SEMUA riwayat log audit sistem?\nTindakan ini permanen dan akan dicatat sebagai event audit baru."
    );
    if (!confirmClear) return;

    setIsClearing(true);
    try {
      const res = await fetch("/api/admin/audit-log", { method: "DELETE" });
      const data = await res.json();
      if (data.status === "success") {
        setToastMessage("Seluruh riwayat log audit telah dibersihkan.");
        setTimeout(() => setToastMessage(null), 3500);
        fetchLogs();
      } else {
        alert(data.message || "Gagal membersihkan log audit.");
      }
    } catch {
      alert("Terjadi kesalahan jaringan saat membersihkan log.");
    } finally {
      setIsClearing(false);
    }
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case "LOGIN":
      case "CREATE":
        return "bg-[var(--brand-50)] text-[var(--brand-700)] border-[var(--hairline)]";
      case "LOGOUT":
      case "UPDATE":
      case "SETTINGS_CHANGE":
        return "bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--hairline)]";
      case "DELETE":
      case "MEDIA_DELETE":
      case "CLEAR_LOGS":
        return "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]";
      default:
        return "bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--hairline)]";
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      log.actor.toLowerCase().includes(q) ||
      (log.details && log.details.toLowerCase().includes(q)) ||
      log.action.toLowerCase().includes(q) ||
      log.entity.toLowerCase().includes(q) ||
      (log.ip && log.ip.includes(q))
    );
  });

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="admin-page space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[var(--brand-700)] text-white px-5 py-3 rounded-full shadow-[var(--shadow-float)] border border-white/20 flex items-center gap-2.5 text-[13px] font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>{toastMessage}</span>
        </div>
      )}

      <AdminPageHeader
        eyebrow="Riwayat Sistem"
        title="Log Audit &amp; Aktivitas Admin"
        description="Catatan aktivitas login, perubahan konten, unggah media, serta pengaturan website."
        actions={
          <>
            <button onClick={fetchLogs} disabled={loading} className="admin-btn-secondary">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[var(--brand-600)]" : ""}`} strokeWidth={1.5} />
              <span>Segarkan</span>
            </button>
            <button
              onClick={handleClearLogs}
              disabled={isClearing || logs.length === 0}
              className="admin-btn-danger"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Bersihkan Log</span>
            </button>
          </>
        }
      />

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Total Log Terekam</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-900)]">{total}</span>
            <span className="text-[12px] text-[var(--text-secondary)]">Entri</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] mt-1.5 block tabular-nums truncate">Ditampilkan: {logs.length} entri</span>
        </div>

        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Sesi Login</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-700)]">
              {logs.filter((l) => l.action === "LOGIN").length}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Sesi</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] mt-1.5 block truncate">Riwayat masuk akun</span>
        </div>

        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Perubahan Data</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-900)]">
              {logs.filter((l) => ["CREATE", "UPDATE", "SETTINGS_CHANGE"].includes(l.action)).length}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Modifikasi</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] mt-1.5 block truncate">Tambah &amp; perbarui</span>
        </div>

        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Aksi Penghapusan</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[#B91C1C]">
              {logs.filter((l) => ["DELETE", "MEDIA_DELETE", "CLEAR_LOGS"].includes(l.action)).length}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Aksi</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] mt-1.5 block truncate">Hapus data &amp; media</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="admin-card p-4 rounded-[20px] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan operator, rincian aktivitas, atau alamat IP..."
            className="admin-input pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-[var(--text-secondary)] text-[13px] font-medium">
            <Filter className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Filter Aksi:</span>
          </div>
          <select
            value={selectedAction}
            onChange={(e) => {
              setSelectedAction(e.target.value);
              setPage(1);
            }}
            className="admin-input !w-auto min-w-[140px]"
          >
            <option value="ALL">Semua Aksi</option>
            <option value="LOGIN">LOGIN</option>
            <option value="LOGOUT">LOGOUT</option>
            <option value="CREATE">CREATE</option>
            <option value="UPDATE">UPDATE</option>
            <option value="DELETE">DELETE</option>
            <option value="SETTINGS_CHANGE">PENGATURAN</option>
            <option value="CLEAR_LOGS">CLEAR LOGS</option>
          </select>

          <select
            value={selectedEntity}
            onChange={(e) => {
              setSelectedEntity(e.target.value);
              setPage(1);
            }}
            className="admin-input !w-auto min-w-[160px]"
          >
            <option value="ALL">Semua Entitas</option>
            <option value="AUTH">AUTH</option>
            <option value="POST">BERITA &amp; KABAR</option>
            <option value="MAJOR">JURUSAN</option>
            <option value="ORG_NODE">STRUKTUR ORGANISASI</option>
            <option value="TEACHER">SDM &amp; GURU</option>
            <option value="MEDIA">MEDIA</option>
            <option value="SETTINGS">PENGATURAN</option>
            <option value="SYSTEM">SISTEM</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[var(--surface-secondary)] border-b border-[var(--hairline)] text-[var(--text-secondary)] font-semibold text-[12px]">
                <th className="py-3.5 px-4 whitespace-nowrap">Waktu (WIB)</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Operator</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Aksi</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Entitas</th>
                <th className="py-3.5 px-4">Rincian Perubahan</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Alamat IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[var(--text-secondary)]">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[var(--brand-600)] mb-2" strokeWidth={1.5} />
                    <span>Memuat log audit sistem...</span>
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[var(--text-secondary)]">
                    <Clock className="w-8 h-8 mx-auto text-[var(--text-secondary)]/50 mb-2" strokeWidth={1.5} />
                    <span>Belum ada catatan log audit yang cocok dengan filter.</span>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const date = new Date(log.createdAt);
                  const timeFormatted = date.toLocaleString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  });

                  return (
                    <tr key={log.id} className="hover:bg-[var(--surface-secondary)]/60 transition-colors">
                      <td className="py-3.5 px-4 whitespace-nowrap text-[var(--text-secondary)] tabular-nums text-[12px]">
                        {timeFormatted}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[var(--brand-900)]">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-[var(--text-secondary)] flex-shrink-0" strokeWidth={1.5} />
                          <span className="truncate max-w-[140px]">{log.actor}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getActionBadge(
                            log.action
                          )}`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-[12.5px] text-[var(--text)]">
                        {log.entity}
                        {log.entityId && (
                          <span className="text-[11px] text-[var(--text-secondary)] tabular-nums block truncate max-w-[110px]">
                            #{log.entityId}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text)] max-w-xs break-words">
                        {log.details || "-"}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap tabular-nums text-[12.5px] text-[var(--text-secondary)]">
                        {log.ip || "127.0.0.1"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-[var(--hairline)] bg-[var(--surface-secondary)] flex flex-wrap items-center justify-between gap-3 text-[13px] text-[var(--text-secondary)] tabular-nums">
          <span>
            Menampilkan halaman {page} dari {totalPages} ({total} total log)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="w-8 h-8 rounded-full border border-[var(--hairline-strong)] bg-white disabled:opacity-40 hover:bg-[var(--brand-50)] transition-colors inline-flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <span className="font-semibold text-[var(--brand-900)] px-2">{page}</span>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page >= totalPages}
              className="w-8 h-8 rounded-full border border-[var(--hairline-strong)] bg-white disabled:opacity-40 hover:bg-[var(--brand-50)] transition-colors inline-flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
