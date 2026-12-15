"use client";

import React, { useState, useRef } from "react";
import { Plus, Trash2, Edit3, Check, X, Newspaper, Calendar, Eye } from "lucide-react";
import { useCMS } from "@/lib/store";
import { PostData } from "@/lib/data-initial";
import { formatDate } from "@/lib/utils";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function AdminBeritaPage() {
  const { posts, updatePosts } = useCMS();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    category: "Berita" as "Berita" | "Pengumuman" | "Artikel" | "SPMB",
    excerpt: "",
    content: "",
    coverImage: "",
    author: "Humas SMKN 3 Yogyakarta",
  });

  const resetForm = () => {
    setForm({
      title: "",
      slug: "",
      category: "Berita",
      excerpt: "",
      content: "",
      coverImage: "",
      author: "Humas SMKN 3 Yogyakarta",
    });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEditClick = (post: PostData) => {
    setForm({
      title: post.title,
      slug: post.slug,
      category: post.category,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage,
      author: post.author,
    });
    setEditingId(post.id);
    setIsAdding(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleDeleteClick = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus artikel ini?")) {
      updatePosts(posts.filter((p) => p.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      // update
      const updated = posts.map((p) =>
        p.id === editingId
          ? {
              ...p,
              ...form,
            }
          : p
      );
      updatePosts(updated);
    } else {
      // create
      const newPost: PostData = {
        id: `post-${Date.now()}`,
        title: form.title,
        slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category: form.category,
        excerpt: form.excerpt,
        content: form.content,
        coverImage:
          form.coverImage ||
          "/media/school/jepang-2.webp",
        author: form.author,
        publishedAt: new Date().toISOString().split("T")[0],
        views: 1,
      };
      updatePosts([newPost, ...posts]);
    }

    resetForm();
  };

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow="Informasi & Publikasi"
        title="Manajemen Berita & Publikasi"
        description="Kelola publikasi berita, rilis pengumuman resmi, artikel opini guru, dan informasi SPMB."
        actions={
          !isAdding && (
            <button onClick={() => setIsAdding(true)} className="admin-btn-primary">
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Tambah Artikel Baru</span>
            </button>
          )
        }
      />

      {/* Form Add / Edit */}
      {isAdding && (
        <div ref={formRef} className="admin-card p-6 sm:p-8 scroll-mt-24">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)] mb-5">
            <h2 className="font-semibold text-[16px] text-[var(--brand-900)]">
              {editingId ? "Edit Artikel" : "Buat Publikasi Baru"}
            </h2>
            <button
              onClick={resetForm}
              className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--brand-900)] inline-flex items-center gap-1"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
              <span>Batal</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Judul Artikel</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm({
                      ...form,
                      title,
                      slug: form.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                    });
                  }}
                  placeholder="Masukkan judul berita..."
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Slug URL</label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="contoh-judul-artikel"
                  className="admin-input"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="admin-label">Kategori</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                  className="admin-input"
                >
                  <option value="Berita">Berita</option>
                  <option value="Pengumuman">Pengumuman</option>
                  <option value="Artikel">Artikel</option>
                  <option value="SPMB">SPMB</option>
                </select>
              </div>

              <div>
                <label className="admin-label">Penulis / Author</label>
                <input
                  type="text"
                  required
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="pt-1">
              <ImageUploadInput
                label="Cover Gambar Berita / Artikel"
                value={form.coverImage}
                onChange={(newUrl) => setForm({ ...form, coverImage: newUrl })}
                helperText="Pilih foto dokumentasi acara, workshop, atau prestasi dari komputer."
              />
            </div>

            <div>
              <label className="admin-label">Ringkasan / Excerpt</label>
              <textarea
                rows={2}
                required
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                placeholder="Ringkasan singkat yang muncul di kartu listing..."
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Konten Lengkap (HTML Didukung)</label>
              <textarea
                rows={6}
                required
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Tuliskan isi artikel lengkap..."
                className="admin-input leading-relaxed"
              />
            </div>

            <div className="pt-3 border-t border-[var(--hairline)] flex justify-end gap-2.5">
              <button type="button" onClick={resetForm} className="admin-btn-secondary">
                Batal
              </button>
              <button type="submit" className="admin-btn-primary">
                <Check className="w-4 h-4" strokeWidth={1.75} />
                <span>{editingId ? "Simpan Perubahan" : "Terbitkan Artikel"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table Listing */}
      <div className="admin-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--hairline)] bg-[var(--surface-secondary)] flex items-center justify-between text-[13px] font-semibold text-[var(--text-secondary)] tabular-nums">
          <span>Daftar Seluruh Artikel ({posts.length})</span>
          <span>Tindakan Cepat</span>
        </div>

        <div className="divide-y divide-[var(--hairline)]">
          {posts.map((post) => (
            <div
              key={post.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--surface-secondary)]/60 transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-16 h-14 rounded-[12px] overflow-hidden bg-[var(--surface-secondary)] border border-[var(--hairline)] flex-shrink-0">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[12px] font-semibold text-[var(--brand-ink)]">
                      {post.category}
                    </span>
                    <span className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                      &bull; {formatDate(post.publishedAt)}
                    </span>
                  </div>
                  <h3 className="font-semibold text-[15px] text-[var(--brand-900)] mt-0.5 leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-[13px] text-[var(--text-secondary)] line-clamp-1 mt-0.5">{post.excerpt}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                <button
                  onClick={() => handleEditClick(post)}
                  className="p-2.5 text-[var(--text-secondary)] hover:text-[var(--brand-700)] hover:bg-[var(--brand-50)] rounded-full transition-colors"
                  title="Edit artikel"
                >
                  <Edit3 className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => handleDeleteClick(post.id)}
                  className="p-2.5 text-[var(--text-secondary)] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-full transition-colors"
                  title="Hapus artikel"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
