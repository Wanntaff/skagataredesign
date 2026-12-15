"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Image as ImageIcon,
  UploadCloud,
  Search,
  Trash2,
  Copy,
  Check,
  CheckCircle2,
  Eye,
  RefreshCw,
  X,
  Edit3,
} from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  width?: number | null;
  height?: number | null;
  category: string;
  alt?: string | null;
  usageContext?: string | null;
  createdAt: string;
}

const CATEGORIES = [
  { id: "ALL", label: "Semua Kategori" },
  { id: "general", label: "Umum & Brand" },
  { id: "news", label: "Berita & Acara" },
  { id: "major", label: "Konsentrasi Keahlian" },
  { id: "teacher", label: "Guru & SDM" },
  { id: "facility", label: "Bengkel & Fasilitas" },
  { id: "archive", label: "Arsip & Sejarah" },
];

export default function AdminMediaPage() {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState("general");
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadUsage, setUploadUsage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Preview modal state
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);

  // Edit modal state
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      let url = "/api/admin/media";
      const params = new URLSearchParams();
      if (selectedCategory !== "ALL") params.set("category", selectedCategory);
      if (searchQuery) params.set("search", searchQuery);
      if (params.toString()) url += `?${params.toString()}`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.status === "success") {
        setMediaList(data.data || []);
      }
    } catch (err) {
      console.error("Failed to load media items:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, [selectedCategory]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      alert("Silakan pilih file gambar terlebih dahulu.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("category", uploadCategory);
      formData.append("alt", uploadAlt);
      formData.append("usageContext", uploadUsage);

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.status === "success") {
        setToastMessage(`Gambar "${uploadFile.name}" berhasil diunggah.`);
        setTimeout(() => setToastMessage(null), 3500);
        setIsUploadOpen(false);
        setUploadFile(null);
        setUploadAlt("");
        setUploadUsage("");
        fetchMedia();
      } else {
        alert(data.message || "Gagal mengunggah gambar.");
      }
    } catch {
      alert("Terjadi gangguan jaringan saat mengunggah file.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopyUrl = (item: MediaItem) => {
    navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    setToastMessage(`URL ${item.filename} berhasil disalin ke clipboard!`);
    setTimeout(() => {
      setCopiedId(null);
      setToastMessage(null);
    }, 2500);
  };

  const handleDelete = async (item: MediaItem) => {
    if (!window.confirm(`Hapus media "${item.originalName || item.filename}" secara permanen?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/media?id=${item.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.status === "success") {
        setToastMessage("Gambar berhasil dihapus.");
        setTimeout(() => setToastMessage(null), 3500);
        fetchMedia();
      } else {
        alert(data.message || "Gagal menghapus gambar.");
      }
    } catch {
      alert("Terjadi gangguan jaringan saat menghapus gambar.");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const res = await fetch("/api/admin/media", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingItem.id,
          category: editingItem.category,
          alt: editingItem.alt,
          usageContext: editingItem.usageContext,
        }),
      });
      const data = await res.json();
      if (data.status === "success") {
        setToastMessage("Metadata gambar berhasil diperbarui.");
        setTimeout(() => setToastMessage(null), 3500);
        setEditingItem(null);
        fetchMedia();
      } else {
        alert(data.message || "Gagal memperbarui metadata.");
      }
    } catch {
      alert("Terjadi kesalahan jaringan.");
    }
  };

  // Calculations derived purely from loaded media records
  const totalBytes = mediaList.reduce((acc, item) => acc + (item.size || 0), 0);
  const totalKB = Math.round(totalBytes / 1024);
  const totalMB = (totalKB / 1024).toFixed(1);
  const activeCategoryCount = new Set(mediaList.map((item) => item.category).filter(Boolean)).size;
  const altFilledCount = mediaList.filter((item) => Boolean(item.alt && item.alt.trim())).length;
  const formatSummary =
    Array.from(
      new Set(
        mediaList
          .map((item) => {
            const parts = (item.mimeType || "").split("/");
            return (parts[1] || "").replace("+xml", "").toUpperCase();
          })
          .filter(Boolean)
      )
    ).join(" / ") || "-";

  const filteredMedia = mediaList.filter((item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.filename.toLowerCase().includes(q) ||
      item.originalName.toLowerCase().includes(q) ||
      (item.alt && item.alt.toLowerCase().includes(q)) ||
      (item.usageContext && item.usageContext.toLowerCase().includes(q))
    );
  });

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
        eyebrow="Penyimpanan Aset Multimedia"
        title="Media & Galeri Storage"
        description="Kelola seluruh aset visual foto resmi sekolah (berita, 8 jurusan, fasilitas bengkel, guru/SDM, dan arsip bersejarah STM 2 Jetis) dengan kompresi WebP modern."
        actions={
          <>
            <button onClick={fetchMedia} disabled={loading} className="admin-btn-secondary">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[var(--brand-600)]" : ""}`} strokeWidth={1.5} />
              <span>Segarkan</span>
            </button>
            <button onClick={() => setIsUploadOpen(true)} className="admin-btn-primary">
              <UploadCloud className="w-4 h-4" strokeWidth={1.75} />
              <span>Unggah Media Baru</span>
            </button>
          </>
        }
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Total File Media</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-900)]">{mediaList.length}</span>
            <span className="text-[12px] text-[var(--text-secondary)]">File</span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] mt-1.5 block truncate">Tersedia di Server</span>
        </div>

        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Kapasitas Penyimpanan</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-700)]">{totalMB}</span>
            <span className="text-[12px] text-[var(--text-secondary)]">MB Terpakai</span>
          </div>
          <span className="text-[12px] text-[var(--brand-ink)] tabular-nums mt-1.5 block truncate">{totalKB} KB Total Data</span>
        </div>

        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Format Terdaftar</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[22px] sm:text-[24px] tracking-[-0.02em] text-[var(--brand-900)] truncate">
              {formatSummary}
            </span>
          </div>
          <span className="text-[12px] text-[var(--text-secondary)] mt-1.5 block truncate">Dari {mediaList.length} file terindeks</span>
        </div>

        <div className="admin-card p-4 sm:p-5 h-full flex flex-col justify-between min-w-0">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">Kelengkapan Alt &amp; Kategori</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-semibold text-[24px] sm:text-[26px] tracking-[-0.02em] tabular-nums text-[var(--brand-700)]">
              {altFilledCount}/{mediaList.length}
            </span>
          </div>
          <span className="text-[12px] text-[var(--brand-ink)] mt-1.5 block tabular-nums truncate">
            {activeCategoryCount} Kategori terpakai
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="admin-card p-4 rounded-[20px] flex flex-col gap-3">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan nama file, teks alternatif (alt), atau kegunaan..."
            className="admin-input pl-10"
          />
        </div>

        <div className="admin-segmented w-fit max-w-full">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              data-active={selectedCategory === cat.id ? "true" : "false"}
              className="admin-segmented-item"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="admin-card p-16 text-center text-[var(--text-secondary)] text-[14px]">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[var(--brand-600)] mb-2" strokeWidth={1.5} />
          <span>Memuat galeri media...</span>
        </div>
      ) : filteredMedia.length === 0 ? (
        <div className="admin-card p-16 text-center text-[var(--text-secondary)] text-[14px]">
          <ImageIcon className="w-10 h-10 mx-auto text-[var(--text-secondary)]/50 mb-2" strokeWidth={1.5} />
          <span>Belum ada gambar yang ditemukan dalam kategori ini.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredMedia.map((item) => {
            const kbSize = Math.round(item.size / 1024);
            const isCopied = copiedId === item.id;

            return (
              <div
                key={item.id}
                className="admin-card-interactive overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Thumbnail (Clean photo, zero category pill badges overlaid on image) */}
                  <div className="relative aspect-video bg-[var(--surface-secondary)] overflow-hidden border-b border-[var(--hairline)]">
                    <img
                      src={item.url}
                      alt={item.alt || item.filename}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      loading="lazy"
                    />
                    <button
                      onClick={() => setPreviewItem(item)}
                      className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/85 backdrop-blur-md text-[var(--brand-900)] hover:bg-white border border-[var(--hairline)] shadow-[var(--shadow-sm)] flex items-center justify-center transition-colors"
                      title="Lihat Penuh"
                    >
                      <Eye className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  {/* Editorial Body Content */}
                  <div className="p-4 space-y-1.5">
                    <span className="text-[11.5px] font-semibold text-[var(--brand-ink)] block">
                      {item.category}
                    </span>
                    <h4 className="font-semibold text-[14px] text-[var(--brand-900)] truncate" title={item.originalName || item.filename}>
                      {item.originalName || item.filename}
                    </h4>
                    <p className="text-[12px] text-[var(--text-secondary)] truncate" title={item.alt || ""}>
                      {item.alt ? `Alt: ${item.alt}` : "Tidak ada alt text"}
                    </p>
                    {item.usageContext && (
                      <p className="text-[11.5px] text-[var(--brand-700)] bg-[var(--brand-50)] border border-[var(--hairline)] px-2.5 py-0.5 rounded-full truncate inline-block">
                        {item.usageContext}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-[11.5px] text-[var(--text-secondary)] tabular-nums pt-1">
                      <span>{kbSize} KB</span>
                      <span>{item.mimeType.split("/")[1]?.toUpperCase()}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="p-3.5 bg-[var(--surface-secondary)] border-t border-[var(--hairline)] flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleCopyUrl(item)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors ${
                      isCopied
                        ? "bg-[var(--brand-600)] text-white"
                        : "bg-white border border-[var(--hairline-strong)] text-[var(--brand-900)] hover:bg-[var(--brand-50)]"
                    }`}
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5" strokeWidth={1.75} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />}
                    <span>{isCopied ? "Tersalin!" : "Salin URL"}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingItem(item)}
                      className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--brand-700)] hover:bg-white transition-colors"
                      title="Edit Metadata"
                    >
                      <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                      title="Hapus Media"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      {isUploadOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-panel max-w-lg w-full p-6 sm:p-8 max-h-[calc(100dvh-2rem)] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
              <div>
                <h3 className="font-semibold text-[18px] text-[var(--brand-900)]">
                  Unggah Media Gambar Baru
                </h3>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  Format didukung: WebP, PNG, JPG, GIF, SVG (Maks. 5MB)
                </p>
              </div>
              <button
                onClick={() => setIsUploadOpen(false)}
                className="w-9 h-9 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--bg-alt)] flex items-center justify-center text-[var(--text-secondary)]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border border-dashed border-[var(--hairline-strong)] hover:border-[var(--brand-600)] rounded-[18px] p-6 text-center cursor-pointer transition-colors bg-[var(--ivory-50)] hover:bg-[var(--brand-50)]/50"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setUploadFile(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />
                <UploadCloud className="w-8 h-8 mx-auto text-[var(--brand-600)] mb-2" strokeWidth={1.5} />
                {uploadFile ? (
                  <div>
                    <span className="font-semibold text-[13.5px] text-[var(--brand-900)] block">{uploadFile.name}</span>
                    <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                      {Math.round(uploadFile.size / 1024)} KB &bull; Klik untuk mengganti file
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className="font-semibold text-[13.5px] text-[var(--brand-900)] block">
                      Klik atau seret file gambar ke sini
                    </span>
                    <span className="text-[12px] text-[var(--text-secondary)]">
                      Disarankan menggunakan format WebP untuk performa optimal
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="admin-label">Kategori Penempatan *</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="admin-input"
                >
                  <option value="general">Umum &amp; Brand Sekolah</option>
                  <option value="news">Berita &amp; Liputan Acara</option>
                  <option value="major">Konsentrasi Keahlian (8 Jurusan)</option>
                  <option value="teacher">Direktori Guru &amp; SDM</option>
                  <option value="facility">Fasilitas Bengkel &amp; Sarana</option>
                  <option value="archive">Sejarah &amp; Arsip Foto Jadul</option>
                </select>
              </div>

              <div>
                <label className="admin-label">Teks Alternatif (Alt Text SEO) *</label>
                <input
                  type="text"
                  required
                  value={uploadAlt}
                  onChange={(e) => setUploadAlt(e.target.value)}
                  placeholder="Contoh: Siswa Jurusan TJKT praktik merakit fiber optik"
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Konteks Penggunaan (Opsional)</label>
                <input
                  type="text"
                  value={uploadUsage}
                  onChange={(e) => setUploadUsage(e.target.value)}
                  placeholder="Contoh: Banner halaman utama, Cover berita LKS"
                  className="admin-input"
                />
              </div>

              <div className="pt-4 border-t border-[var(--hairline)] flex items-center justify-end gap-2.5">
                <button type="button" onClick={() => setIsUploadOpen(false)} className="admin-btn-secondary">
                  Batal
                </button>
                <button type="submit" disabled={isUploading} className="admin-btn-primary">
                  {isUploading ? "Mengunggah..." : "Unggah Sekarang"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Metadata Modal */}
      {editingItem && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-panel max-w-md w-full p-6 sm:p-8 max-h-[calc(100dvh-2rem)] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
              <h3 className="font-semibold text-[16px] text-[var(--brand-900)]">
                Edit Metadata Media
              </h3>
              <button
                onClick={() => setEditingItem(null)}
                className="w-8 h-8 rounded-full bg-[var(--surface-secondary)] flex items-center justify-center text-[var(--text-secondary)]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="admin-label">Nama File</label>
                <p className="text-[13px] text-[var(--text-secondary)] break-all">{editingItem.filename}</p>
              </div>

              <div>
                <label className="admin-label">Kategori</label>
                <select
                  value={editingItem.category}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className="admin-input"
                >
                  <option value="general">Umum &amp; Brand</option>
                  <option value="news">Berita</option>
                  <option value="major">Jurusan</option>
                  <option value="teacher">Guru &amp; SDM</option>
                  <option value="facility">Fasilitas</option>
                  <option value="archive">Arsip</option>
                </select>
              </div>

              <div>
                <label className="admin-label">Teks Alt</label>
                <input
                  type="text"
                  value={editingItem.alt || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, alt: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Konteks Penggunaan</label>
                <input
                  type="text"
                  value={editingItem.usageContext || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, usageContext: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div className="pt-3 border-t border-[var(--hairline)] flex items-center justify-end gap-2.5">
                <button type="button" onClick={() => setEditingItem(null)} className="admin-btn-secondary">
                  Batal
                </button>
                <button type="submit" className="admin-btn-primary">
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Preview Modal */}
      {previewItem && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-panel max-w-2xl w-full p-5 sm:p-6 max-h-[calc(100dvh-2rem)] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-[14px] text-[var(--brand-900)] truncate max-w-md">
                {previewItem.originalName || previewItem.filename}
              </span>
              <button
                onClick={() => setPreviewItem(null)}
                className="w-8 h-8 rounded-full bg-[var(--surface-secondary)] flex items-center justify-center text-[var(--text-secondary)]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="rounded-[18px] overflow-hidden bg-[var(--surface-secondary)] border border-[var(--hairline)] max-h-[56vh] flex items-center justify-center">
              <img
                src={previewItem.url}
                alt={previewItem.alt || previewItem.filename}
                className="max-h-[56vh] w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[12.5px] text-[var(--text-secondary)] truncate max-w-md">{previewItem.url}</span>
              <button onClick={() => handleCopyUrl(previewItem)} className="admin-btn-primary">
                Salin URL Gambar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
