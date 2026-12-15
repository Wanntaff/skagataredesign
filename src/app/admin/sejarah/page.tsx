"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  History,
  Plus,
  Trash2,
  Edit2,
  Check,
  Calendar,
  Image as ImageIcon,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useCMS } from "@/lib/store";
import { TimelineItem, ArchivePhoto } from "@/lib/data-initial";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function AdminSejarahPage() {
  const { timeline, archivePhotos, profile, updatedAt: cmsUpdatedAt, updateTimeline, updateArchivePhotos, updateProfile } = useCMS();
  const [activeTab, setActiveTab] = useState<"header" | "timeline" | "archive">("header");
  const [savedMessage, setSavedMessage] = useState("");
  const syncedAtRef = useRef<number>(-1);
  const timelineFormRef = useRef<HTMLDivElement>(null);
  const photoFormRef = useRef<HTMLDivElement>(null);

  // Hero Header Editing State
  const [headerForm, setHeaderForm] = useState({
    badge: profile.historyHero?.badge || "Rekam Jejak Kejuruan Sejak 1952",
    title: profile.historyHero?.title || "Perjalanan Sejarah SMK Negeri 3 Yogyakarta (STM 2 Jetis)",
    subtitle:
      profile.historyHero?.subtitle ||
      "Menelusuri lebih dari tujuh dekade dedikasi tanpa henti dalam mencetak ratusan ribu teknisi handal, insinyur, akademisi, dan pemimpin industri yang mewarnai pembangunan infrastruktur dan manufaktur Indonesia.",
    image:
      profile.historyHero?.image ||
      "/media/school/festa-1.webp",
    imageTag: profile.historyHero?.imageTag || "Arsip Tradisi Skagata",
    imageCaption: profile.historyHero?.imageCaption || "Semarak Perayaan 61 Tahun Festa Mangajapa",
  });

  useEffect(() => {
    const ver = Number(cmsUpdatedAt) || 0;
    if (ver > 0 && ver !== syncedAtRef.current && profile.historyHero) {
      syncedAtRef.current = ver;
      setHeaderForm({
        badge: profile.historyHero.badge || "Rekam Jejak Kejuruan Sejak 1952",
        title: profile.historyHero.title || "Perjalanan Sejarah SMK Negeri 3 Yogyakarta (STM 2 Jetis)",
        subtitle: profile.historyHero.subtitle || "",
        image: profile.historyHero.image || "",
        imageTag: profile.historyHero.imageTag || "Arsip Tradisi Skagata",
        imageCaption: profile.historyHero.imageCaption || "",
      });
    }
  }, [cmsUpdatedAt, profile.historyHero]);

  // Timeline Editing State
  const [editingItem, setEditingItem] = useState<TimelineItem | null>(null);
  const [isAddingTimeline, setIsAddingTimeline] = useState(false);
  const [timelineForm, setTimelineForm] = useState<TimelineItem>({
    id: "",
    year: "",
    title: "",
    badge: "Tonggak Sejarah",
    description: "",
    image: "",
  });

  // Archive Photos Editing State
  const [editingPhoto, setEditingPhoto] = useState<ArchivePhoto | null>(null);
  const [isAddingPhoto, setIsAddingPhoto] = useState(false);
  const [photoForm, setPhotoForm] = useState<ArchivePhoto>({
    id: "",
    title: "",
    caption: "",
    year: "Era 1970",
    image: "",
    tag: "Arsip Tradisi",
  });

  const notifySaved = (msg: string) => {
    setSavedMessage(msg);
    setTimeout(() => setSavedMessage(""), 3000);
  };

  const handleSaveHeader = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      historyHero: headerForm,
    });
    notifySaved("Foto utama & Header Halaman Sejarah berhasil disimpan!");
  };

  // Timeline Handlers
  const handleStartAddTimeline = () => {
    setEditingItem(null);
    setTimelineForm({
      id: "hist-" + Date.now(),
      year: "2026",
      title: "",
      badge: "Inovasi Baru",
      description: "",
      image: "",
    });
    setIsAddingTimeline(true);
  };

  const handleStartEditTimeline = (item: TimelineItem) => {
    setEditingItem(item);
    setTimelineForm(item);
    setIsAddingTimeline(true);
    requestAnimationFrame(() => {
      timelineFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleSaveTimeline = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      const updated = timeline.map((t) => (t.id === editingItem.id ? timelineForm : t));
      updateTimeline(updated);
      notifySaved("Tonggak sejarah berhasil diperbarui!");
    } else {
      updateTimeline([...timeline, timelineForm]);
      notifySaved("Tonggak sejarah baru berhasil ditambahkan!");
    }
    setIsAddingTimeline(false);
    setEditingItem(null);
  };

  const handleDeleteTimeline = (id: string) => {
    if (confirm("Hapus tonggak sejarah ini dari rekam jejak sekolah?")) {
      updateTimeline(timeline.filter((t) => t.id !== id));
      notifySaved("Item tonggak sejarah berhasil dihapus.");
    }
  };

  // Archive Photos Handlers
  const handleStartAddPhoto = () => {
    setEditingPhoto(null);
    setPhotoForm({
      id: "arc-" + Date.now(),
      title: "",
      caption: "",
      year: "Era 1980",
      image: "",
      tag: "Tradisi Ketarunaan",
    });
    setIsAddingPhoto(true);
  };

  const handleStartEditPhoto = (photo: ArchivePhoto) => {
    setEditingPhoto(photo);
    setPhotoForm(photo);
    setIsAddingPhoto(true);
    requestAnimationFrame(() => {
      photoFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleSavePhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPhoto) {
      const updated = archivePhotos.map((p) => (p.id === editingPhoto.id ? photoForm : p));
      updateArchivePhotos(updated);
      notifySaved("Foto arsip bersejarah berhasil diperbarui!");
    } else {
      updateArchivePhotos([...archivePhotos, photoForm]);
      notifySaved("Foto arsip baru berhasil ditambahkan ke galeri!");
    }
    setIsAddingPhoto(false);
    setEditingPhoto(null);
  };

  const handleDeletePhoto = (id: string) => {
    if (confirm("Hapus foto arsip ini dari galeri sejarah?")) {
      updateArchivePhotos(archivePhotos.filter((p) => p.id !== id));
      notifySaved("Foto arsip berhasil dihapus.");
    }
  };

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow="Manajemen Kilas Balik & Heritage"
        title="Kelola Sejarah & Galeri Foto Arsip"
        description="Ubah narasi kronologi sejak 1952, foto arsip bangunan kuno, serta dokumentasi rekam jejak STM 2 Jetis."
        actions={
          <Link href="/profil/sejarah" target="_blank" className="admin-btn-secondary">
            <span>Lihat Halaman Publik</span>
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        }
      />

      {savedMessage && (
        <div className="p-4 bg-[var(--brand-50)] border border-[var(--hairline-strong)] text-[var(--brand-700)] rounded-[16px] text-[13px] font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-[var(--brand-600)] shrink-0" strokeWidth={1.75} />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="admin-segmented overflow-x-auto max-w-full">
        <button
          onClick={() => {
            setActiveTab("header");
            setIsAddingTimeline(false);
            setIsAddingPhoto(false);
          }}
          data-active={activeTab === "header" ? "true" : "false"}
          className="admin-segmented-item inline-flex items-center gap-2"
        >
          <History className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Foto &amp; Header Utama</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("timeline");
            setIsAddingTimeline(false);
          }}
          data-active={activeTab === "timeline" ? "true" : "false"}
          className="admin-segmented-item inline-flex items-center gap-2 tabular-nums"
        >
          <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Tonggak Garis Waktu ({timeline.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("archive");
            setIsAddingPhoto(false);
          }}
          data-active={activeTab === "archive" ? "true" : "false"}
          className="admin-segmented-item inline-flex items-center gap-2 tabular-nums"
        >
          <ImageIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Galeri Foto Arsip Lama ({archivePhotos.length})</span>
        </button>
      </div>

      {/* TAB 0: FOTO & HEADER UTAMA SEJARAH */}
      {activeTab === "header" && (
        <div className="space-y-6">
          {/* Live Preview Card */}
          <div className="bg-[var(--surface-secondary)] rounded-[24px] p-6 sm:p-8 text-[var(--text)] border border-[var(--hairline)] overflow-hidden">
            <p className="text-[12px] font-semibold text-[var(--brand-700)] mb-4">
              Pratinjau Header Halaman Sejarah Publik
            </p>
            <div className="grid md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-2.5">
                <p className="text-[13px] font-semibold text-[var(--brand-700)]">
                  {headerForm.badge}
                </p>
                <span aria-hidden="true" className="block w-6 h-[2px] rounded-full bg-[var(--gold-500)]" />
                <h3 className="font-semibold text-[22px] sm:text-[26px] tracking-[-0.02em] text-[var(--brand-900)] leading-tight pt-1">
                  {headerForm.title}
                </h3>
                <p className="text-[var(--text-secondary)] text-[14px] leading-relaxed">
                  {headerForm.subtitle}
                </p>
              </div>
              <div className="md:col-span-5">
                <div className="rounded-[20px] overflow-hidden border border-[var(--hairline)] bg-[var(--surface)]">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={headerForm.image}
                      alt={headerForm.imageCaption}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 border-t border-[var(--hairline)]">
                    <span className="text-[11.5px] text-[var(--brand-700)] font-semibold block">
                      {headerForm.imageTag}
                    </span>
                    <p className="text-[13px] text-[var(--brand-900)] font-medium mt-0.5">
                      {headerForm.imageCaption}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Edit Header */}
          <form onSubmit={handleSaveHeader} className="admin-card p-6 sm:p-8 space-y-5">
            <h3 className="font-semibold text-[16px] text-[var(--brand-900)] border-b border-[var(--hairline)] pb-3">
              Formulir Ubah Foto Utama &amp; Konten Header Sejarah
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Judul Header Sejarah</label>
                <input
                  type="text"
                  value={headerForm.title}
                  onChange={(e) => setHeaderForm({ ...headerForm, title: e.target.value })}
                  required
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Label Kategori Atas</label>
                <input
                  type="text"
                  value={headerForm.badge}
                  onChange={(e) => setHeaderForm({ ...headerForm, badge: e.target.value })}
                  required
                  className="admin-input"
                />
              </div>
            </div>

            <div>
              <label className="admin-label">Subjudul / Narasi Ringkas Sejarah</label>
              <textarea
                rows={3}
                value={headerForm.subtitle}
                onChange={(e) => setHeaderForm({ ...headerForm, subtitle: e.target.value })}
                required
                className="admin-input leading-relaxed"
              />
            </div>

            <div className="pt-1">
              <ImageUploadInput
                value={headerForm.image}
                onChange={(val) => setHeaderForm({ ...headerForm, image: val })}
                label="Foto Utama Sejarah STM 2 Jetis"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="admin-label">Label Kategori Foto</label>
                <input
                  type="text"
                  value={headerForm.imageTag}
                  onChange={(e) => setHeaderForm({ ...headerForm, imageTag: e.target.value })}
                  required
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Keterangan / Kepsen Foto</label>
                <input
                  type="text"
                  value={headerForm.imageCaption}
                  onChange={(e) => setHeaderForm({ ...headerForm, imageCaption: e.target.value })}
                  required
                  className="admin-input"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--hairline)] flex justify-end">
              <button type="submit" className="admin-btn-primary">
                <Check className="w-4 h-4" strokeWidth={1.75} />
                <span>Simpan Header &amp; Foto Utama Sejarah</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 1: TIMELINE */}
      {activeTab === "timeline" && (
        <div className="space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="font-semibold text-[18px] text-[var(--brand-900)]">
              Daftar Periode &amp; Tonggak Sejarah
            </h2>
            {!isAddingTimeline && (
              <button onClick={handleStartAddTimeline} className="admin-btn-primary">
                <Plus className="w-4 h-4" strokeWidth={1.75} />
                <span>Tambah Tonggak Sejarah</span>
              </button>
            )}
          </div>

          {isAddingTimeline && (
            <div ref={timelineFormRef} className="admin-card p-6 sm:p-8 space-y-5 scroll-mt-24">
              <div className="flex justify-between items-center pb-3 border-b border-[var(--hairline)]">
                <h3 className="font-semibold text-[16px] text-[var(--brand-900)]">
                  {editingItem ? "Edit Tonggak Sejarah" : "Tambah Tonggak Sejarah Baru"}
                </h3>
                <button
                  onClick={() => setIsAddingTimeline(false)}
                  className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--brand-900)]"
                >
                  Batal
                </button>
              </div>

              <form onSubmit={handleSaveTimeline} className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="admin-label">Tahun / Rentang Periode</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: 1952 atau 2010 - 2018"
                      value={timelineForm.year}
                      onChange={(e) => setTimelineForm({ ...timelineForm, year: e.target.value })}
                      className="admin-input tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="admin-label">Kategori Era</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Tonggak Sejarah, Inovasi Karakter"
                      value={timelineForm.badge}
                      onChange={(e) => setTimelineForm({ ...timelineForm, badge: e.target.value })}
                      className="admin-input"
                    />
                  </div>

                  <div>
                    <label className="admin-label">Judul Peristiwa</label>
                    <input
                      type="text"
                      required
                      placeholder="Judul era perkembangan..."
                      value={timelineForm.title}
                      onChange={(e) => setTimelineForm({ ...timelineForm, title: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-label">Narasi / Deskripsi Sejarah Lengkap</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Jelaskan detail peristiwa bersejarah pada masa tersebut..."
                    value={timelineForm.description}
                    onChange={(e) =>
                      setTimelineForm({ ...timelineForm, description: e.target.value })
                    }
                    className="admin-input leading-relaxed"
                  />
                </div>

                <ImageUploadInput
                  label="Foto Ilustrasi Era Ini (Opsional)"
                  value={timelineForm.image || ""}
                  onChange={(url) => setTimelineForm({ ...timelineForm, image: url })}
                  placeholder="https://... atau upload foto dari komputer"
                  helperText="Foto akan tampil sebagai kartu sorotan era terkait."
                />

                <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--hairline)]">
                  <button
                    type="button"
                    onClick={() => setIsAddingTimeline(false)}
                    className="admin-btn-secondary"
                  >
                    Batal
                  </button>
                  <button type="submit" className="admin-btn-primary">
                    Simpan Tonggak Sejarah
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* List Timeline Cards */}
          <div className="space-y-3">
            {timeline.map((item, idx) => (
              <div
                key={item.id}
                className="admin-card-interactive p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[20px]"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-[12px] bg-[var(--brand-50)] border border-[var(--hairline)] text-[var(--brand-700)] font-semibold tabular-nums flex items-center justify-center flex-shrink-0 text-[13px]">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold tabular-nums text-[12px] bg-[var(--brand-600)] text-white px-2.5 py-0.5 rounded-full">
                        {item.year}
                      </span>
                      <span className="text-[12px] font-semibold text-[var(--brand-ink)]">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-semibold text-[15px] text-[var(--brand-900)] mt-1">
                      {item.title}
                    </h3>
                    <p className="text-[13px] text-[var(--text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                  <button
                    onClick={() => handleStartEditTimeline(item)}
                    className="admin-btn-secondary !min-h-[34px] !px-3.5 text-[12px]"
                    title="Edit Item Ini"
                  >
                    <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteTimeline(item.id)}
                    className="admin-btn-danger !min-h-[34px] !px-3.5 text-[12px]"
                    title="Hapus Item"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ARCHIVE PHOTOS */}
      {activeTab === "archive" && (
        <div className="space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="font-semibold text-[18px] text-[var(--brand-900)]">
              Koleksi Foto Arsip &amp; Gedung Heritage
            </h2>
            {!isAddingPhoto && (
              <button onClick={handleStartAddPhoto} className="admin-btn-primary">
                <Plus className="w-4 h-4" strokeWidth={1.75} />
                <span>Upload Foto Arsip Baru</span>
              </button>
            )}
          </div>

          {isAddingPhoto && (
            <div ref={photoFormRef} className="admin-card p-6 sm:p-8 space-y-5 scroll-mt-24">
              <div className="flex justify-between items-center pb-3 border-b border-[var(--hairline)]">
                <h3 className="font-semibold text-[16px] text-[var(--brand-900)]">
                  {editingPhoto ? "Edit Foto Arsip" : "Upload Foto Arsip Bersejarah"}
                </h3>
                <button
                  onClick={() => setIsAddingPhoto(false)}
                  className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--brand-900)]"
                >
                  Batal
                </button>
              </div>

              <form onSubmit={handleSavePhoto} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="admin-label">Judul Foto / Dokumen</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Gedung Heritage Pintu Masuk STM 2"
                      value={photoForm.title}
                      onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                      className="admin-input"
                    />
                  </div>

                  <div>
                    <label className="admin-label">Era / Tahun Dokumentasi</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Era 1960 atau 1975"
                      value={photoForm.year}
                      onChange={(e) => setPhotoForm({ ...photoForm, year: e.target.value })}
                      className="admin-input tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="admin-label">Kategori Arsip</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Arsitektur Heritage, Praktik Bengkel"
                      value={photoForm.tag}
                      onChange={(e) => setPhotoForm({ ...photoForm, tag: e.target.value })}
                      className="admin-input"
                    />
                  </div>

                  <div>
                    <label className="admin-label">Keterangan / Caption Foto</label>
                    <input
                      type="text"
                      required
                      placeholder="Deskripsi singkat momen bersejarah dalam foto..."
                      value={photoForm.caption}
                      onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                </div>

                <ImageUploadInput
                  label="File Foto Arsip (Bisa Upload dari Komputer / URL)"
                  value={photoForm.image}
                  onChange={(url) => setPhotoForm({ ...photoForm, image: url })}
                  required
                  placeholder="https://... atau unggah foto dari komputer"
                  helperText="Gunakan resolusi terbaik. Mendukung upload foto arsip kuno langsung dari harddisk."
                />

                <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--hairline)]">
                  <button
                    type="button"
                    onClick={() => setIsAddingPhoto(false)}
                    className="admin-btn-secondary"
                  >
                    Batal
                  </button>
                  <button type="submit" className="admin-btn-primary">
                    Simpan Foto Arsip
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Grid Foto Arsip (Editorial archive variant: gold micro-line & era metadata cleanly below photo) */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {archivePhotos.map((photo) => (
              <div
                key={photo.id}
                className="admin-card-interactive overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[4/3] bg-[var(--surface-secondary)] overflow-hidden">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[12px] font-semibold text-[var(--brand-ink)]">
                      {photo.tag}
                    </p>
                    <span
                      aria-hidden="true"
                      className="block w-6 h-[2px] rounded-full bg-[var(--gold-500)] my-1.5"
                    />
                    <h3 className="font-semibold text-[16px] text-[var(--brand-900)]">
                      {photo.title}
                    </h3>
                    <p className="text-[13px] text-[var(--text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                      {photo.caption}
                    </p>
                    <p className="text-[12px] text-[var(--text-secondary)] tabular-nums mt-2">
                      Arsip Skagata &bull; {photo.year}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 mt-4 border-t border-[var(--hairline)]">
                    <button
                      onClick={() => handleStartEditPhoto(photo)}
                      className="admin-btn-secondary !min-h-[34px] !px-3.5 text-[12px]"
                    >
                      <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeletePhoto(photo.id)}
                      className="admin-btn-danger !min-h-[34px] !px-3.5 text-[12px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
