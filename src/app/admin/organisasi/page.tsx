"use client";

import React, { useState, useEffect } from "react";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  Layers,
  RefreshCw,
  Eye,
  EyeOff,
  X,
} from "lucide-react";

interface OrgNode {
  id: string;
  name: string;
  nip: string | null;
  position: string;
  department: string | null;
  level: number;
  order: number;
  photo: string | null;
  task: string | null;
  parentId: string | null;
  isActive: boolean;
  period: string | null;
}

const LEVEL_NAMES: Record<number, { label: string; badge: string; color: string }> = {
  1: { label: "Level 1: Pucuk Pimpinan & Komite", badge: "Puncak", color: "bg-[var(--brand-50)] text-[var(--brand-700)] border-[var(--hairline)]" },
  2: { label: "Level 2: Wakil Kepala Sekolah & KTU", badge: "Manajemen", color: "bg-[var(--surface-secondary)] text-[var(--brand-900)] border-[var(--hairline)]" },
  3: { label: "Level 3: Ketua Program Keahlian (Kaprogli)", badge: "Vokasi", color: "bg-[var(--surface-secondary)] text-[var(--brand-900)] border-[var(--hairline)]" },
  4: { label: "Level 4: Unit Pelaksana & Koordinator", badge: "Unit", color: "bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--hairline)]" },
};

export default function AdminOrganisasiPage() {
  const [nodes, setNodes] = useState<OrgNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterLevel, setFilterLevel] = useState<number | 0>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<OrgNode | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    nip: "",
    position: "",
    department: "",
    level: 1,
    order: 0,
    photo: "",
    task: "",
    isActive: true,
    period: "2025/2026",
  });

  const fetchNodes = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/organization");
      const json = await res.json();
      if (json.status === "success") {
        setNodes(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load organization nodes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNodes();
  }, []);

  const openCreateModal = () => {
    setEditingNode(null);
    setFormData({
      name: "",
      nip: "",
      position: "",
      department: "",
      level: 2,
      order: nodes.length + 1,
      photo: "",
      task: "",
      isActive: true,
      period: "2025/2026",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (node: OrgNode) => {
    setEditingNode(node);
    setFormData({
      name: node.name,
      nip: node.nip || "",
      position: node.position,
      department: node.department || "",
      level: node.level,
      order: node.order,
      photo: node.photo || "",
      task: node.task || "",
      isActive: node.isActive,
      period: node.period || "2025/2026",
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = "/api/admin/organization";
      const method = editingNode ? "PUT" : "POST";
      const payload = editingNode ? { id: editingNode.id, ...formData } : formData;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (resData.status === "success") {
        setToastMessage(
          editingNode
            ? "Data posisi organisasi berhasil diperbarui."
            : "Posisi baru berhasil ditambahkan ke bagan organisasi."
        );
        setTimeout(() => setToastMessage(null), 3500);
        setIsModalOpen(false);
        fetchNodes();
      } else {
        alert(resData.message || "Gagal menyimpan perubahan.");
      }
    } catch {
      alert("Terjadi gangguan jaringan saat menyimpan data.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Hapus jabatan/posisi "${name}" dari struktur organisasi?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/organization?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.status === "success") {
        setToastMessage(`Posisi "${name}" berhasil dihapus.`);
        setTimeout(() => setToastMessage(null), 3500);
        fetchNodes();
      } else {
        alert(data.message || "Gagal menghapus data.");
      }
    } catch {
      alert("Terjadi kesalahan jaringan.");
    }
  };

  const handleToggleStatus = async (node: OrgNode) => {
    try {
      const res = await fetch("/api/admin/organization", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: node.id,
          isActive: !node.isActive,
        }),
      });
      if (res.ok) {
        setNodes((prev) =>
          prev.map((n) => (n.id === node.id ? { ...n, isActive: !n.isActive } : n))
        );
      }
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  const filteredNodes = nodes.filter((node) => {
    const matchLevel = filterLevel === 0 || node.level === filterLevel;
    const matchSearch =
      !searchQuery ||
      node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (node.department && node.department.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchLevel && matchSearch;
  });

  return (
    <div className="admin-page space-y-6">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[var(--brand-700)] text-white px-5 py-3 rounded-full shadow-[var(--shadow-float)] border border-white/20 flex items-center gap-2.5 text-[13px] font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>{toastMessage}</span>
        </div>
      )}

      <AdminPageHeader
        eyebrow="Tata Kelola & Organisasi Sekolah"
        title="Bagan Struktur Organisasi SKAGATA"
        description="Kelola hierarki pejabat sekolah secara terstruktur (Kepala Sekolah, Komite, 4 Wakasek, KTU, 8 Kepala Program Keahlian, dan Koordinator Unit Khusus) yang terhubung ke laman profil publik."
        actions={
          <>
            <button onClick={fetchNodes} disabled={loading} className="admin-btn-secondary">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[var(--brand-600)]" : ""}`} strokeWidth={1.5} />
              <span>Segarkan</span>
            </button>
            <button onClick={openCreateModal} className="admin-btn-primary">
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Tambah Posisi Pejabat</span>
            </button>
          </>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Total Posisi Bagan</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-900)]">{nodes.length}</span>
            <span className="text-[12px] text-[var(--text-secondary)]">Pejabat</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] mt-1.5 block truncate">Tersimpan di DB</span>
        </div>

        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Pimpinan &amp; Wakasek</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-700)]">
              {nodes.filter((n) => n.level <= 2).length}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Posisi</span>
          </div>
          <span className="text-[12px] text-[var(--brand-ink)] mt-1.5 block truncate">Level 1 &amp; 2 Manajerial</span>
        </div>

        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Ketua Jurusan (Kaprogli)</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-900)]">
              {nodes.filter((n) => n.level === 3).length}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Konsentrasi</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] mt-1.5 block truncate">Level 3 Vokasi</span>
        </div>

        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Unit Pelaksana Khusus</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-900)]">
              {nodes.filter((n) => n.level === 4).length}
            </span>
            <span className="text-[12px] text-[var(--text-secondary)]">Unit</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] mt-1.5 block truncate">BKK, Perpustakaan, Taruna</span>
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
            placeholder="Cari berdasarkan nama pejabat, jabatan, atau divisi..."
            className="admin-input pl-10"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-[var(--text-secondary)] text-[13px] font-medium">
            <Layers className="w-4 h-4" strokeWidth={1.5} />
            <span>Tingkat Level:</span>
          </div>
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(Number(e.target.value))}
            className="admin-input !w-auto min-w-[210px]"
          >
            <option value={0}>Semua Hierarki Level</option>
            <option value={1}>Level 1: Pucuk Pimpinan &amp; Komite</option>
            <option value={2}>Level 2: Wakasek &amp; KTU</option>
            <option value={3}>Level 3: Kaprogli Kejuruan</option>
            <option value={4}>Level 4: Unit Pelaksana Khusus</option>
          </select>
        </div>
      </div>

      {/* Grouped Organization Hierarchy List */}
      {loading ? (
        <div className="admin-card p-16 text-center text-[var(--text-secondary)] text-[14px]">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[var(--brand-600)] mb-2" strokeWidth={1.5} />
          <span>Memuat data struktur organisasi...</span>
        </div>
      ) : filteredNodes.length === 0 ? (
        <div className="admin-card p-16 text-center text-[var(--text-secondary)] text-[14px]">
          <Layers className="w-10 h-10 mx-auto text-[var(--text-secondary)]/50 mb-2" strokeWidth={1.5} />
          <span>Tidak ada posisi organisasi yang cocok dengan pencarian.</span>
        </div>
      ) : (
        <div className="space-y-6">
          {[1, 2, 3, 4]
            .filter((lvl) => filterLevel === 0 || filterLevel === lvl)
            .map((lvl) => {
              const levelNodes = filteredNodes.filter((n) => n.level === lvl);
              if (levelNodes.length === 0) return null;

              const lvlMeta = LEVEL_NAMES[lvl];

              return (
                <div key={lvl} className="admin-card p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
                    <div className="flex items-center gap-2.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${lvlMeta.color}`}>
                        {lvlMeta.badge}
                      </span>
                      <h2 className="font-semibold text-[16px] text-[var(--brand-900)]">
                        {lvlMeta.label}
                      </h2>
                    </div>
                    <span className="text-[12.5px] text-[var(--text-secondary)] tabular-nums">
                      {levelNodes.length} Posisi
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {levelNodes.map((node) => (
                      <div
                        key={node.id}
                        className={`p-4 rounded-[18px] border transition-colors flex flex-col justify-between ${
                          node.isActive
                            ? "bg-[var(--surface-secondary)] border-[var(--hairline)] hover:border-[var(--brand-600)]/40"
                            : "bg-[var(--surface-secondary)]/50 border-[var(--hairline)] opacity-60"
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {node.photo ? (
                                <img
                                  src={node.photo}
                                  alt={node.name}
                                  className="w-12 h-12 rounded-[12px] object-cover border border-[var(--hairline)] shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-[12px] bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--hairline)] flex items-center justify-center font-semibold text-[13px] shrink-0">
                                  {node.name.slice(0, 2).toUpperCase()}
                                </div>
                              )}

                              <div className="min-w-0">
                                <span className="text-[11.5px] font-semibold text-[var(--brand-ink)] block truncate">
                                  {node.department || "SKAGATA"}
                                </span>
                                <h3 className="font-semibold text-[14.5px] text-[var(--brand-900)] leading-snug">
                                  {node.position}
                                </h3>
                              </div>
                            </div>

                            <span className="text-[11px] tabular-nums bg-white px-2.5 py-0.5 rounded-full border border-[var(--hairline)] text-[var(--text-secondary)] shrink-0">
                              Urut {node.order}
                            </span>
                          </div>

                          <div>
                            <p className="text-[13.5px] font-semibold text-[var(--brand-900)]">{node.name}</p>
                            <p className="text-[12px] text-[var(--text-secondary)] tabular-nums mt-0.5">
                              {node.nip ? `NIP: ${node.nip}` : "NIP: -"}
                            </p>
                            {node.task && (
                              <p className="text-[12.5px] text-[var(--text-secondary)] mt-2 line-clamp-2 bg-white p-2.5 rounded-[10px] border border-[var(--hairline)]">
                                {node.task}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[var(--hairline)] flex items-center justify-between text-[12px]">
                          <button
                            onClick={() => handleToggleStatus(node)}
                            className={`flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1 rounded-full transition-colors ${
                              node.isActive
                                ? "text-[var(--brand-700)] bg-[var(--brand-50)] border border-[var(--hairline)] hover:bg-white"
                                : "text-[var(--text-secondary)] bg-white border border-[var(--hairline)]"
                            }`}
                          >
                            {node.isActive ? <Eye className="w-3.5 h-3.5" strokeWidth={1.5} /> : <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />}
                            <span>{node.isActive ? "Aktif di Web" : "Disembunyikan"}</span>
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditModal(node)}
                              className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--brand-700)] hover:bg-white transition-colors"
                              title="Edit Data Posisi"
                            >
                              <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                            <button
                              onClick={() => handleDelete(node.id, node.name)}
                              className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                              title="Hapus Posisi"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* Modal Dialog Form */}
      {isModalOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-panel max-w-xl w-full p-6 sm:p-8 max-h-[calc(100dvh-2rem)] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
              <div>
                <h3 className="font-semibold text-[18px] text-[var(--brand-900)]">
                  {editingNode ? "Edit Posisi Struktur Organisasi" : "Tambah Posisi Pejabat Baru"}
                </h3>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  Perubahan akan langsung tercermin pada bagan hierarki profil publik.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--bg-alt)] flex items-center justify-center text-[var(--text-secondary)]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label">Nama Pejabat &amp; Gelar *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Contoh: Drs. Agus Triyono, M.T."
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label">NIP / Identitas Pegawai</label>
                  <input
                    type="text"
                    value={formData.nip}
                    onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                    placeholder="Contoh: 19680512 199403 1 008"
                    className="admin-input tabular-nums"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label">Jabatan Struktural *</label>
                  <input
                    type="text"
                    required
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="Contoh: Wakil Kepala Sekolah Bidang Kurikulum"
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label">Bagian / Divisi / Konsentrasi</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="Contoh: Kurikulum & Akademik"
                    className="admin-input"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="admin-label">Tingkat Hierarki (Level) *</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: Number(e.target.value) })}
                    className="admin-input"
                  >
                    <option value={1}>Level 1: Pucuk Pimpinan &amp; Komite</option>
                    <option value={2}>Level 2: Wakasek &amp; KTU</option>
                    <option value={3}>Level 3: Kaprogli Kejuruan</option>
                    <option value={4}>Level 4: Unit Pelaksana Khusus</option>
                  </select>
                </div>

                <div>
                  <label className="admin-label">Nomor Urut Tampil</label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) })}
                    className="admin-input tabular-nums"
                  />
                </div>

                <div>
                  <label className="admin-label">Periode Jabatan</label>
                  <input
                    type="text"
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    placeholder="2025/2026"
                    className="admin-input tabular-nums"
                  />
                </div>
              </div>

              <ImageUploadInput
                label="Foto Pejabat Struktural (Opsional)"
                value={formData.photo}
                onChange={(url) => setFormData({ ...formData, photo: url })}
                placeholder="/media/school/staff-331f777f37.webp atau unggah dari penyimpanan komputer"
                helperText="Pilih foto dari penyimpanan laptop / HP atau pilih dari galeri media sekolah."
                presets={[
                  { label: "Kepala Sekolah / Pimpinan", url: "/media/school/staff-331f777f37.webp" },
                  { label: "Gedung Kampus Skagata", url: "/media/school/gerbang.webp" },
                ]}
              />

              <div>
                <label className="admin-label">Uraian Tugas Pokok &amp; Fungsi (Tupoksi)</label>
                <textarea
                  rows={3}
                  value={formData.task}
                  onChange={(e) => setFormData({ ...formData, task: e.target.value })}
                  placeholder="Ringkasan mandat, tanggung jawab utama, dan fokus kerja bidang ini..."
                  className="admin-input"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[var(--brand-600)] rounded"
                />
                <label htmlFor="isActiveToggle" className="text-[13px] font-semibold text-[var(--brand-900)] cursor-pointer">
                  Tampilkan posisi ini di bagan publik website
                </label>
              </div>

              <div className="pt-4 border-t border-[var(--hairline)] flex items-center justify-end gap-2.5">
                <button type="button" onClick={() => setIsModalOpen(false)} className="admin-btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={submitting} className="admin-btn-primary">
                  {submitting ? "Menyimpan..." : editingNode ? "Simpan Perubahan" : "Tambahkan Posisi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
