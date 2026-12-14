"use client";

import React, { useState } from "react";
import { Plus, Trash2, Edit3, Check, X, Laptop, ExternalLink } from "lucide-react";
import { useCMS } from "@/lib/store";
import { ServiceData } from "@/lib/data-initial";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function AdminLayananPage() {
  const { services, updateServices } = useCMS();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    badge: "Sistem Baru",
    description: "",
    url: "https://",
    icon: "Laptop",
    category: "Administrasi" as ServiceData["category"],
  });

  const resetForm = () => {
    setForm({ name: "", badge: "Sistem Baru", description: "", url: "https://", icon: "Laptop", category: "Administrasi" });
    setEditingId(null);
    setIsAdding(false);
  };

  const handleEdit = (s: ServiceData) => {
    setForm({
      name: s.name,
      badge: s.badge,
      description: s.description,
      url: s.url,
      icon: s.icon,
      category: s.category,
    });
    setEditingId(s.id);
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Hapus layanan ini dari seluruh halaman web?")) updateServices(services.filter((service) => service.id !== id));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateServices(services.map((s) => (s.id === editingId ? { ...s, ...form } : s)));
    } else {
      updateServices([
        ...services,
        { id: `service-${Date.now()}`, ...form, bgGradient: "from-emerald-600 to-teal-700" },
      ]);
    }
    resetForm();
  };

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow="Portal Akademik & Layanan Digital"
        title="Manajemen Tautan Portal & Layanan Kampus"
        description="Tambah, ubah, nonaktifkan, atau hapus tautan layanan yang tampil di web publik."
        actions={
          !isAdding && (
            <button onClick={() => setIsAdding(true)} className="admin-btn-primary">
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Tambah Layanan</span>
            </button>
          )
        }
      />

      {/* Edit Modal */}
      {isAdding && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-panel p-6 sm:p-8 max-w-lg w-full max-h-[calc(100dvh-2rem)] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
              <h2 className="font-semibold text-[16px] text-[var(--brand-900)]">
                {editingId ? "Ubah Tautan Portal Layanan" : "Tambah Tautan Portal Layanan"}
              </h2>
              <button
                onClick={resetForm}
                className="text-[var(--text-secondary)] hover:text-[var(--brand-900)] p-1.5 rounded-full hover:bg-[var(--surface-secondary)]"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="admin-label">Nama Layanan</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as ServiceData["category"] })}
                    className="admin-input"
                  >
                    {(["LMS", "Nilai", "Perpustakaan", "Cloud", "Aspirasi", "Data", "Akademik", "Administrasi"] as const).map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="admin-label">Ikon Lucide</label>
                  <input
                    type="text"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="admin-input"
                    placeholder="Laptop"
                  />
                </div>
              </div>

              <div>
                <label className="admin-label">Badge Kategori</label>
                <input
                  type="text"
                  required
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">URL Endpoint Server</label>
                <input
                  type="url"
                  required
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Deskripsi Singkat</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div className="pt-3 border-t border-[var(--hairline)] flex justify-end gap-2.5">
                <button type="button" onClick={resetForm} className="admin-btn-secondary">
                  Batal
                </button>
                <button type="submit" className="admin-btn-primary">
                  <Check className="w-4 h-4" strokeWidth={1.75} />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid of Services */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="admin-card-interactive p-5 sm:p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] font-semibold text-[var(--brand-ink)]">
                  {srv.badge}
                </span>
                <a
                  href={srv.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text-secondary)] hover:text-[var(--brand-700)] p-1.5 rounded-full hover:bg-[var(--surface-secondary)] transition-colors"
                  title="Buka Tautan"
                >
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              </div>

              <h3 className="font-semibold text-[16px] text-[var(--brand-900)] mt-1">{srv.name}</h3>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1.5 line-clamp-2 leading-relaxed">{srv.description}</p>
              <p className="text-[12px] text-[var(--text-secondary)] mt-3 truncate bg-[var(--surface-secondary)] px-3 py-2 rounded-[10px] border border-[var(--hairline)]">
                {srv.url}
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-[var(--hairline)] space-y-2">
              <button
                onClick={() => handleEdit(srv)}
                className="w-full py-2 px-3 bg-[var(--brand-50)] hover:bg-[var(--bg-alt)] text-[var(--brand-700)] rounded-full text-[12.5px] font-semibold transition-colors flex items-center justify-center gap-1.5 border border-[var(--hairline)]"
              >
                <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Ubah URL Layanan</span>
              </button>
              <button
                onClick={() => handleDelete(srv.id)}
                className="admin-btn-danger w-full !min-h-[34px]"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Hapus Layanan</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
