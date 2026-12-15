"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Briefcase,
  Building2,
  MapPin,
  Camera,
  Globe2,
  ExternalLink,
} from "lucide-react";
import { useCMS } from "@/lib/store";
import { JobData, CareerSettings, DEFAULT_CAREER_SETTINGS } from "@/lib/data-initial";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function AdminKarirPage() {
  const { jobs, updateJobs, careerSettings, updateCareerSettings } = useCMS();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const heroFormRef = useRef<HTMLFormElement>(null);
  const jobFormRef = useRef<HTMLDivElement>(null);

  // Hero Banner & Photo State
  const [isEditingHero, setIsEditingHero] = useState(false);
  const [heroForm, setHeroForm] = useState<CareerSettings>(careerSettings || DEFAULT_CAREER_SETTINGS);
  const [heroToast, setHeroToast] = useState(false);

  useEffect(() => {
    if (careerSettings) {
      setHeroForm(careerSettings);
    }
  }, [careerSettings]);

  // Job Listing Form State
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "Yogyakarta",
    type: "Full-Time" as "Full-Time" | "Magang Industri" | "Program Karir Jepang",
    deadline: "2026-12-31",
    description: "",
    requirements: "Lulusan SMKN 3 Yogyakarta\nSehat jasmani dan rohani\nMemiliki sertifikat kompetensi LSP P1",
    linkApply: "https://smkn3yk.sch.id/telusuri/lowongan",
  });

  const resetForm = () => {
    setForm({
      title: "",
      company: "",
      location: "Yogyakarta",
      type: "Full-Time",
      deadline: "2026-12-31",
      description: "",
      requirements: "Lulusan SMKN 3 Yogyakarta\nSehat jasmani dan rohani\nMemiliki sertifikat kompetensi LSP P1",
      linkApply: "https://smkn3yk.sch.id/telusuri/lowongan",
    });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (j: JobData) => {
    setForm({
      title: j.title,
      company: j.company,
      location: j.location,
      type: j.type,
      deadline: j.deadline,
      description: j.description,
      requirements: j.requirements.join("\n"),
      linkApply: j.linkApply,
    });
    setEditingId(j.id);
    setIsAdding(true);
    requestAnimationFrame(() => {
      jobFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Hapus informasi lowongan kerja ini?")) {
      updateJobs(jobs.filter((j) => j.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const reqArray = form.requirements.split("\n").filter((r) => r.trim());

    if (editingId) {
      updateJobs(
        jobs.map((j) =>
          j.id === editingId
            ? {
                ...j,
                ...form,
                requirements: reqArray,
              }
            : j
        )
      );
    } else {
      const newJob: JobData = {
        id: `job-${Date.now()}`,
        title: form.title,
        company: form.company,
        location: form.location,
        type: form.type,
        deadline: form.deadline,
        description: form.description,
        requirements: reqArray,
        linkApply: form.linkApply,
      };
      updateJobs([newJob, ...jobs]);
    }
    resetForm();
  };

  const handleSaveHero = (e: React.FormEvent) => {
    e.preventDefault();
    updateCareerSettings(heroForm);
    setHeroToast(true);
    setIsEditingHero(false);
    setTimeout(() => setHeroToast(false), 3500);
  };

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow="Pusat Karir & Bursa Kerja"
        title="Bursa Kerja Khusus (BKK) & Rekrutmen"
        description="Kelola banner header BKK, foto dokumentasi Career Day, lowongan kerja mitra industri, walk-in interview, dan rekrutmen Jepang."
        actions={
          <>
            <Link href="/karir" target="_blank" className="admin-btn-secondary">
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Lihat Halaman /karir</span>
            </Link>
            {!isAdding && (
              <button onClick={() => setIsAdding(true)} className="admin-btn-primary">
                <Plus className="w-4 h-4" strokeWidth={1.75} />
                <span>Tambah Lowongan</span>
              </button>
            )}
          </>
        }
      />

      {heroToast && (
        <div className="p-4 bg-[var(--brand-50)] border border-[var(--hairline-strong)] text-[var(--brand-700)] rounded-[16px] text-[13px] font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-[var(--brand-600)] shrink-0" strokeWidth={1.75} />
          <span>Pengaturan banner hero dan foto Career Day BKK berhasil disimpan dan langsung tayang!</span>
        </div>
      )}

      {/* SECTION: HERO BANNER & FOTO DOKUMENTASI CAREER DAY */}
      <div className="admin-card overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[var(--hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--surface-secondary)]">
          <div>
            <h2 className="font-semibold text-[16px] text-[var(--brand-900)] flex items-center gap-2">
              <Camera className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.5} />
              <span>Banner Header &amp; Foto Dokumentasi Career Day</span>
            </h2>
            <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
              Kelola teks judul banner, tagline, deskripsi, dan foto kegiatan Career Day yang tampil di halaman publik /karir.
            </p>
          </div>

          <button
            onClick={() => {
              const next = !isEditingHero;
              setIsEditingHero(next);
              if (next) {
                requestAnimationFrame(() => {
                  heroFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                });
              }
            }}
            className="admin-btn-secondary shrink-0 w-fit"
          >
            <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{isEditingHero ? "Tutup Editor Banner" : "Edit Foto & Konten Banner"}</span>
          </button>
        </div>

        {/* Live Preview of BKK Hero Banner */}
        <div className="p-5 sm:p-6">
          <div className="bg-[var(--surface-secondary)] rounded-[24px] p-6 sm:p-8 text-[var(--text)] border border-[var(--hairline)] overflow-hidden">
            <div className="grid md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-2.5">
                <p className="text-[13px] font-semibold text-[var(--brand-700)]">
                  {heroForm.badge}
                </p>
                <span aria-hidden="true" className="block w-6 h-[2px] rounded-full bg-[var(--gold-500)]" />
                <h3 className="font-semibold text-[20px] sm:text-[24px] tracking-[-0.02em] leading-tight text-[var(--brand-900)] pt-1">
                  {heroForm.title}
                </h3>
                <p className="text-[var(--text-secondary)] text-[13.5px] leading-relaxed max-w-xl">
                  {heroForm.description}
                </p>
              </div>

              <div className="md:col-span-4">
                <div className="rounded-[18px] overflow-hidden border border-[var(--hairline)] bg-[var(--surface)]">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={heroForm.photoUrl}
                      alt={heroForm.photoTitle || "Foto Career Day"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 border-t border-[var(--hairline)]">
                    <span className="text-[11px] text-[var(--brand-700)] font-semibold block">
                      {heroForm.photoBadge}
                    </span>
                    <p className="text-[12.5px] text-[var(--brand-900)] font-medium truncate mt-0.5">{heroForm.photoTitle}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Banner Edit Form */}
        {isEditingHero && (
          <form ref={heroFormRef} onSubmit={handleSaveHero} className="scroll-mt-24 p-5 sm:p-6 border-t border-[var(--hairline)] bg-[var(--ivory-50)] space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Tagline Banner</label>
                <input
                  type="text"
                  required
                  value={heroForm.badge}
                  onChange={(e) => setHeroForm({ ...heroForm, badge: e.target.value })}
                  placeholder="Contoh: Skagata Career Center & Rekrutmen Jepang"
                  className="admin-input bg-white"
                />
              </div>

              <div>
                <label className="admin-label">Judul Utama Banner BKK</label>
                <input
                  type="text"
                  required
                  value={heroForm.title}
                  onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                  placeholder="Contoh: Bursa Kerja Khusus (BKK) SMKN 3 Yogyakarta"
                  className="admin-input font-semibold bg-white"
                />
              </div>
            </div>

            <div>
              <label className="admin-label">Deskripsi Banner</label>
              <textarea
                rows={2}
                required
                value={heroForm.description}
                onChange={(e) => setHeroForm({ ...heroForm, description: e.target.value })}
                placeholder="Deskripsi peran BKK dalam menyalurkan alumni ke industri..."
                className="admin-input bg-white leading-relaxed"
              />
            </div>

            <div className="admin-card p-4 space-y-3 rounded-[18px]">
              <ImageUploadInput
                label="Foto Dokumentasi Career Day / Job Fair"
                value={heroForm.photoUrl}
                onChange={(url) => setHeroForm({ ...heroForm, photoUrl: url })}
                placeholder="https://... atau pilih / unggah file dari komputer/HP"
                helperText="Pilih foto langsung dari laptop/HP atau pilih dari preset dokumentasi sekolah."
                presets={[
                  {
                    label: "Job Fair Gong Ceremony (Asli)",
                    url: "/media/school/karir-4.webp",
                  },
                  { label: "Dokumentasi Karir 1", url: "/media/school/karir-1.webp" },
                  { label: "Dokumentasi Karir 2", url: "/media/school/karir-2.webp" },
                  { label: "Bengkel Otomotif TEFA", url: "/media/school/otomotif-cover.webp" },
                ]}
              />

              <div className="grid sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="admin-label">Label Foto</label>
                  <input
                    type="text"
                    required
                    value={heroForm.photoBadge}
                    onChange={(e) => setHeroForm({ ...heroForm, photoBadge: e.target.value })}
                    placeholder="Dokumentasi Career Day"
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label">Keterangan Foto</label>
                  <input
                    type="text"
                    required
                    value={heroForm.photoTitle}
                    onChange={(e) => setHeroForm({ ...heroForm, photoTitle: e.target.value })}
                    placeholder="Walk-in Interview Bersama 40+ Mitra Industri"
                    className="admin-input"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingHero(false)}
                className="admin-btn-secondary"
              >
                Batal
              </button>
              <button type="submit" className="admin-btn-primary">
                <Check className="w-4 h-4" strokeWidth={1.75} />
                <span>Simpan Banner &amp; Foto BKK</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Form Add / Edit Lowongan */}
      {isAdding && (
        <div ref={jobFormRef} className="admin-card p-6 sm:p-8 scroll-mt-24">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)] mb-5">
            <h2 className="font-semibold text-[16px] text-[var(--brand-900)]">
              {editingId ? "Edit Lowongan" : "Tambah Lowongan BKK Baru"}
            </h2>
            <button
              onClick={resetForm}
              className="text-[var(--text-secondary)] hover:text-[var(--brand-900)] p-1.5 rounded-full hover:bg-[var(--surface-secondary)]"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Posisi Lowongan</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Contoh: Teknisi CNC Milling..."
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Nama Perusahaan Mitra</label>
                <input
                  type="text"
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="PT..."
                  className="admin-input"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="admin-label">Tipe Lowongan</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as any })}
                  className="admin-input"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Program Karir Jepang">Program Karir Jepang</option>
                  <option value="Magang Industri">Magang Industri</option>
                </select>
              </div>

              <div>
                <label className="admin-label">Lokasi Penempatan</label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Batas Pendaftaran</label>
                <input
                  type="date"
                  required
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  className="admin-input tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="admin-label">Deskripsi Singkat Pekerjaan</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Kualifikasi (1 baris per syarat)</label>
              <textarea
                rows={3}
                required
                value={form.requirements}
                onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                className="admin-input"
              />
            </div>

            <div className="pt-3 border-t border-[var(--hairline)] flex justify-end gap-2.5">
              <button type="button" onClick={resetForm} className="admin-btn-secondary">
                Batal
              </button>
              <button type="submit" className="admin-btn-primary">
                <Check className="w-4 h-4" strokeWidth={1.75} />
                <span>Simpan Lowongan</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List Lowongan */}
      <div className="admin-card p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
          <h2 className="font-semibold text-[16px] text-[var(--brand-900)] tabular-nums">
            Daftar Lowongan Kerja BKK Terpublikasi ({jobs.length})
          </h2>
          <span className="text-[12.5px] text-[var(--text-secondary)] font-medium">
            Diperbarui secara live ke publik
          </span>
        </div>

        <div className="space-y-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="admin-subcard p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--hairline-strong)] transition-colors"
            >
              <div>
                <span
                  className={`text-[12px] font-semibold ${
                    job.type === "Program Karir Jepang"
                      ? "text-[#B91C1C]"
                      : "text-[var(--brand-ink)]"
                  }`}
                >
                  {job.type}
                </span>
                <h3 className="font-semibold text-[15px] text-[var(--brand-900)] mt-0.5">
                  {job.title}
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] tabular-nums mt-0.5">
                  {job.company} &bull; {job.location} &bull; Batas: {job.deadline}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleEdit(job)}
                  className="admin-btn-secondary !min-h-[34px] !px-3.5 text-[12px]"
                  title="Edit Lowongan"
                >
                  <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(job.id)}
                  className="p-2 text-[var(--text-secondary)] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-full transition-colors"
                  title="Hapus Lowongan"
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
