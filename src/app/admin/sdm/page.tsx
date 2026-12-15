"use client";

import React, { useState, useMemo, useRef } from "react";
import { Plus, Trash2, Edit3, Check, X, Users, UserCheck, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { useCMS } from "@/lib/store";
import { TeacherStaffData } from "@/lib/data-initial";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

const DEFAULT_PHOTO = "/media/school/staff-331f777f37.webp";
const ITEMS_PER_PAGE = 25;

export default function AdminSDMPage() {
  const { teachers, updateTeachers } = useCMS();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const formRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    name: "",
    nip: "",
    role: "Guru Produktif",
    department: "Teknik Pemesinan",
    photo: DEFAULT_PHOTO,
  });

  const departments = useMemo(() => {
    const set = new Set<string>();
    teachers.forEach((t) => {
      if (t.department) set.add(t.department);
    });
    return ["Semua", ...Array.from(set).sort()];
  }, [teachers]);

  const filteredTeachers = useMemo(() => {
    return teachers.filter((t) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.nip.toLowerCase().includes(q) ||
        t.role.toLowerCase().includes(q);

      const matchesDept = selectedDept === "Semua" || t.department === selectedDept;

      return matchesSearch && matchesDept;
    });
  }, [teachers, searchQuery, selectedDept]);

  const totalPages = Math.max(1, Math.ceil(filteredTeachers.length / ITEMS_PER_PAGE));
  const displayedTeachers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTeachers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTeachers, currentPage]);

  const resetForm = () => {
    setForm({
      name: "",
      nip: "",
      role: "Guru Produktif",
      department: "Teknik Pemesinan",
      photo: DEFAULT_PHOTO,
    });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (t: TeacherStaffData) => {
    setForm({
      name: t.name,
      nip: t.nip,
      role: t.role,
      department: t.department,
      photo: t.photo || DEFAULT_PHOTO,
    });
    setEditingId(t.id);
    setIsAdding(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus data pendidik ini?")) {
      updateTeachers(teachers.filter((t) => t.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateTeachers(
        teachers.map((t) => (t.id === editingId ? { ...t, ...form } : t))
      );
    } else {
      const newTeacher: TeacherStaffData = {
        id: `tch-${Date.now()}`,
        ...form,
      };
      updateTeachers([newTeacher, ...teachers]);
    }
    resetForm();
  };

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow={`Direktori Kepegawaian · ${teachers.length} Data Resmi`}
        title="Direktori Guru & Tenaga Kependidikan"
        description="Kelola data kepala sekolah, wakil kepala sekolah, kepala program keahlian, guru produktif, normatif-adaptif, dan staf tendik."
        actions={
          !isAdding && (
            <button onClick={() => setIsAdding(true)} className="admin-btn-primary">
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Tambah Data Pendidik</span>
            </button>
          )
        }
      />

      {/* Form Add / Edit */}
      {isAdding && (
        <div ref={formRef} className="admin-card p-6 sm:p-8 scroll-mt-24">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)] mb-5">
            <h2 className="font-semibold text-[16px] text-[var(--brand-900)]">
              {editingId ? "Edit Data Pendidik" : "Tambah Pendidik Baru"}
            </h2>
            <button
              onClick={resetForm}
              className="text-[var(--text-secondary)] hover:text-[var(--brand-900)] p-1.5 rounded-full hover:bg-[var(--surface-secondary)] transition-colors"
              aria-label="Tutup form"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Nama Lengkap &amp; Gelar</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Drs. Bambang Sutrisno, M.T."
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">NIP (Nomor Induk Pegawai)</label>
                <input
                  type="text"
                  required
                  value={form.nip}
                  onChange={(e) => setForm({ ...form, nip: e.target.value })}
                  placeholder="19xxxxxxxxxxxxxx atau -"
                  className="admin-input tabular-nums"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Jabatan / Peran</label>
                <input
                  type="text"
                  required
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="Guru Produktif / Wakasek / Staf Tata Usaha"
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Unit / Jurusan / Bagian</label>
                <input
                  type="text"
                  required
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="Contoh: Broadcasting & Perfilman, Normatif Adaptif, Tata Usaha"
                  className="admin-input"
                />
              </div>
            </div>

            <div className="pt-1">
              <ImageUploadInput
                label="Foto Profil Guru / Tenaga Kependidikan"
                value={form.photo}
                onChange={(newUrl) => setForm({ ...form, photo: newUrl })}
                helperText="Pilih foto lokal sekolah atau unggah pasfoto resmi guru/staf."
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
      )}

      {/* Filter and Search Bar */}
      <div className="admin-card p-4 flex flex-col sm:flex-row items-center gap-3 rounded-[20px]">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari berdasarkan nama guru, NIP, atau jabatan..."
            className="admin-input pl-10 pr-9"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery("");
                setCurrentPage(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--brand-900)]"
              aria-label="Hapus pencarian"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-[var(--text-secondary)] shrink-0" strokeWidth={1.5} />
          <select
            value={selectedDept}
            onChange={(e) => {
              setSelectedDept(e.target.value);
              setCurrentPage(1);
            }}
            className="admin-input w-full sm:w-56 truncate"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Total Found & Status */}
      <div className="flex items-center justify-between text-[13px] text-[var(--text-secondary)] px-1 tabular-nums">
        <span>
          Menampilkan <strong className="text-[var(--brand-900)]">{displayedTeachers.length}</strong> dari <strong className="text-[var(--brand-900)]">{filteredTeachers.length}</strong> data pendidik
          {selectedDept !== "Semua" ? ` di "${selectedDept}"` : ""}
          {searchQuery ? ` untuk pencarian "${searchQuery}"` : ""}
        </span>
        <span>Halaman {currentPage} dari {totalPages}</span>
      </div>

      {/* Teachers List */}
      {displayedTeachers.length === 0 ? (
        <div className="admin-card p-12 text-center">
          <Users className="w-10 h-10 text-[var(--text-secondary)]/50 mx-auto mb-3" strokeWidth={1.5} />
          <h3 className="font-semibold text-[var(--brand-900)] text-[15px]">Tidak ditemukan data pendidik</h3>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">Coba ganti kata kunci pencarian atau reset filter departemen.</p>
        </div>
      ) : (
        <div className="admin-card overflow-hidden divide-y divide-[var(--hairline)]">
          {displayedTeachers.map((teacher) => (
            <div
              key={teacher.id}
              className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[var(--surface-secondary)]/60 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-14 rounded-[12px] overflow-hidden bg-[var(--surface-secondary)] flex-shrink-0 border border-[var(--hairline)]">
                  <img
                    src={teacher.photo || DEFAULT_PHOTO}
                    alt={teacher.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = DEFAULT_PHOTO;
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-[12px] font-semibold text-[var(--brand-ink)] block truncate max-w-[240px]">
                    {teacher.department}
                  </span>
                  <h3 className="font-semibold text-[15px] text-[var(--brand-900)] mt-0.5 truncate">
                    {teacher.name}
                  </h3>
                  <p className="text-[13px] text-[var(--text-secondary)] tabular-nums truncate">
                    {teacher.role} &bull; NIP: {teacher.nip}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleEdit(teacher)}
                  className="p-2.5 text-[var(--text-secondary)] hover:text-[var(--brand-700)] rounded-full hover:bg-[var(--brand-50)] transition-colors"
                  title="Edit Data Pendidik"
                >
                  <Edit3 className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => handleDelete(teacher.id)}
                  className="p-2.5 text-[var(--text-secondary)] hover:text-[#B91C1C] rounded-full hover:bg-[#FEF2F2] transition-colors"
                  title="Hapus Data Pendidik"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2 pb-6">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="w-9 h-9 rounded-full bg-[var(--surface)] border border-[var(--hairline-strong)] text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center"
            aria-label="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <div className="flex items-center gap-1 text-[13px] tabular-nums">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
              .map((p, idx, arr) => {
                const prev = arr[idx - 1];
                const showEllipsis = prev && p - prev > 1;
                return (
                  <React.Fragment key={p}>
                    {showEllipsis && <span className="px-1 text-[var(--text-secondary)]">...</span>}
                    <button
                      onClick={() => setCurrentPage(p)}
                      className={`w-9 h-9 rounded-full font-semibold transition-colors ${
                        currentPage === p
                          ? "bg-[var(--brand-600)] text-white shadow-sm"
                          : "bg-[var(--surface)] border border-[var(--hairline)] text-[var(--text)] hover:bg-[var(--surface-secondary)]"
                      }`}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                );
              })}
          </div>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="w-9 h-9 rounded-full bg-[var(--surface)] border border-[var(--hairline-strong)] text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center"
            aria-label="Next Page"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}
