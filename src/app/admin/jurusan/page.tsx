"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Edit3,
  Check,
  X,
  Layers,
  Users,
  Award,
  UserCheck,
  ShieldCheck,
  Camera,
  Sparkles,
  Wrench,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Search,
  Image as ImageIcon,
  Briefcase,
  Building,
  ChevronRight,
  Info,
  GraduationCap,
} from "lucide-react";
import { useCMS } from "@/lib/store";
import { MajorData, MajorGalleryItem } from "@/lib/data-initial";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

const DEFAULT_TEACHER_PHOTO = "/media/school/staff-331f777f37.webp";

interface MajorFormState {
  id: string;
  code: string;
  name: string;
  slug: string;
  colorBadge: string;
  badgeBg: string;
  tagline: string;
  description: string;
  aksara: string;
  coverImage: string;
  totalStudents: number;
  accreditation: string;
  headOfMajor: string;
  headOfMajorPhoto: string;
  gallery: MajorGalleryItem[];
  studentWorks: {
    title: string;
    description: string;
    image?: string;
  }[];
  competencies: string[];
  facilities: string[];
  careerProspects: string[];
  industryPartners: string[];
}

const BADGE_PRESETS = [
  { label: "Merah (TKRO / Otomotif)", badge: "bg-red-700 text-white", bg: "bg-red-500/10 text-red-700 border-red-200" },
  { label: "Cyan (TP / Pemesinan)", badge: "bg-cyan-700 text-white", bg: "bg-cyan-500/10 text-cyan-700 border-cyan-200" },
  { label: "Kuning (TITL / Listrik)", badge: "bg-yellow-500 text-[var(--brand-900)]", bg: "bg-yellow-500/10 text-yellow-800 border-yellow-200" },
  { label: "Indigo (TE / Elektronika)", badge: "bg-indigo-600 text-white", bg: "bg-indigo-500/10 text-indigo-700 border-indigo-200" },
  { label: "Oranye (TKP / Konstruksi)", badge: "bg-orange-600 text-white", bg: "bg-orange-500/10 text-orange-700 border-orange-200" },
  { label: "Teal (DPIB / Arsitektur BIM)", badge: "bg-teal-600 text-white", bg: "bg-teal-500/10 text-teal-700 border-teal-200" },
  { label: "Biru (TJKT / Jaringan)", badge: "bg-blue-600 text-white", bg: "bg-blue-500/10 text-blue-700 border-blue-200" },
  { label: "Amber (BP / Broadcasting)", badge: "bg-amber-600 text-white", badgeBg: "bg-amber-500/10 text-amber-700 border-amber-200" },
  { label: "Emerald (Umum Skagata)", badge: "bg-emerald-600 text-white", bg: "bg-emerald-500/10 text-emerald-700 border-emerald-200" },
];

export default function AdminJurusanPage() {
  const { majors, updateMajors, teachers } = useCMS();
  const [editingMajor, setEditingMajor] = useState<MajorData | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [activeTab, setActiveTab] = useState<"info" | "gallery" | "works" | "curriculum" | "headmaster">("info");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Array item temp inputs
  const [newCompetency, setNewCompetency] = useState("");
  const [newFacility, setNewFacility] = useState("");
  const [newCareer, setNewCareer] = useState("");
  const [newPartner, setNewPartner] = useState("");

  const [form, setForm] = useState<MajorFormState>({
    id: "",
    code: "",
    name: "",
    slug: "",
    colorBadge: "bg-emerald-600 text-white",
    badgeBg: "bg-emerald-50 text-emerald-800",
    tagline: "",
    description: "",
    aksara: "",
    coverImage: "/media/school/otomotif-cover.webp",
    totalStudents: 288,
    accreditation: "A (Unggul) - Bengkel Resmi TEFA APM",
    headOfMajor: "",
    headOfMajorPhoto: DEFAULT_TEACHER_PHOTO,
    gallery: [],
    studentWorks: [],
    competencies: [],
    facilities: [],
    careerProspects: [],
    industryPartners: [],
  });

  const handleEditClick = (major: MajorData) => {
    setIsCreating(false);
    setEditingMajor(major);
    setActiveTab("info");
    setForm({
      id: major.id,
      code: major.code,
      name: major.name,
      slug: major.slug,
      colorBadge: major.colorBadge || "bg-emerald-600 text-white",
      badgeBg: major.badgeBg || "bg-emerald-50 text-emerald-800",
      tagline: major.tagline || "",
      description: major.description || "",
      aksara: major.aksara || "",
      coverImage: major.coverImage || "/media/school/otomotif-cover.webp",
      totalStudents: Number(major.totalStudents) || 0,
      accreditation: major.accreditation || "A (Unggul)",
      headOfMajor: major.headOfMajor || "",
      headOfMajorPhoto: major.headOfMajorPhoto || DEFAULT_TEACHER_PHOTO,
      gallery: Array.isArray(major.gallery) ? [...major.gallery] : [],
      studentWorks: Array.isArray(major.studentWorks) ? [...major.studentWorks] : [],
      competencies: Array.isArray(major.competencies) ? [...major.competencies] : [],
      facilities: Array.isArray(major.facilities) ? [...major.facilities] : [],
      careerProspects: Array.isArray(major.careerProspects) ? [...major.careerProspects] : [],
      industryPartners: Array.isArray(major.industryPartners) ? [...major.industryPartners] : [],
    });
  };

  const handleCreateClick = () => {
    setIsCreating(true);
    const newId = `major-${Date.now()}`;
    const emptyMajor: MajorFormState = {
      id: newId,
      code: "BARU",
      name: "",
      slug: "",
      colorBadge: "bg-emerald-600 text-white",
      badgeBg: "bg-emerald-50 text-emerald-800",
      tagline: "",
      description: "",
      aksara: "",
      coverImage: "/media/school/otomotif-cover.webp",
      totalStudents: 100,
      accreditation: "A (Unggul)",
      headOfMajor: "",
      headOfMajorPhoto: DEFAULT_TEACHER_PHOTO,
      gallery: [],
      studentWorks: [],
      competencies: [],
      facilities: [],
      careerProspects: [],
      industryPartners: [],
    };
    setEditingMajor(emptyMajor as any);
    setForm(emptyMajor);
    setActiveTab("info");
  };

  const handleQuickSelectTeacher = (teacherId: string) => {
    if (!teacherId) return;
    const selected = teachers.find((t) => t.id === teacherId);
    if (selected) {
      setForm((prev) => ({
        ...prev,
        headOfMajor: selected.name,
        headOfMajorPhoto: selected.photo || DEFAULT_TEACHER_PHOTO,
      }));
    }
  };

  // Gallery CRUD Handlers
  const handleAddGalleryItem = () => {
    const newItem: MajorGalleryItem = {
      url: form.coverImage || "/media/school/otomotif-cover.webp",
      title: `Foto Fasilitas / Bengkel ${form.code || "Jurusan"} #${form.gallery.length + 1}`,
      caption: "Dokumentasi kegiatan praktik kejuruan taruna berstandar industri.",
    };
    setForm((prev) => ({
      ...prev,
      gallery: [...prev.gallery, newItem],
    }));
  };

  const handleUpdateGalleryItem = (index: number, field: keyof MajorGalleryItem, val: string) => {
    setForm((prev) => {
      const updated = [...prev.gallery];
      updated[index] = { ...updated[index], [field]: val };
      return { ...prev, gallery: updated };
    });
  };

  const handleDeleteGalleryItem = (index: number) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index),
    }));
  };

  const handleMoveGalleryItem = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= form.gallery.length) return;
    setForm((prev) => {
      const copy = [...prev.gallery];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return { ...prev, gallery: copy };
    });
  };

  // Student Works CRUD Handlers
  const handleAddWorkItem = () => {
    setForm((prev) => ({
      ...prev,
      studentWorks: [
        ...prev.studentWorks,
        {
          title: `Produk & Inovasi Taruna #${prev.studentWorks.length + 1}`,
          description: "Karya inovatif taruna berbasis pembelajaran Teaching Factory.",
          image: form.coverImage || "/media/school/otomotif-info-1.webp",
        },
      ],
    }));
  };

  const handleUpdateWorkItem = (index: number, field: "title" | "description" | "image", val: string) => {
    setForm((prev) => {
      const updated = [...prev.studentWorks];
      updated[index] = { ...updated[index], [field]: val };
      return { ...prev, studentWorks: updated };
    });
  };

  const handleDeleteWorkItem = (index: number) => {
    setForm((prev) => ({
      ...prev,
      studentWorks: prev.studentWorks.filter((_, i) => i !== index),
    }));
  };

  // Array Field Handlers (Competencies, Facilities, Careers, Partners)
  const handleAddCompetency = () => {
    if (!newCompetency.trim()) return;
    setForm((prev) => ({
      ...prev,
      competencies: [...prev.competencies, newCompetency.trim()],
    }));
    setNewCompetency("");
  };

  const handleDeleteCompetency = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      competencies: prev.competencies.filter((_, i) => i !== idx),
    }));
  };

  const handleAddFacility = () => {
    if (!newFacility.trim()) return;
    setForm((prev) => ({
      ...prev,
      facilities: [...prev.facilities, newFacility.trim()],
    }));
    setNewFacility("");
  };

  const handleDeleteFacility = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.filter((_, i) => i !== idx),
    }));
  };

  const handleAddCareer = () => {
    if (!newCareer.trim()) return;
    setForm((prev) => ({
      ...prev,
      careerProspects: [...prev.careerProspects, newCareer.trim()],
    }));
    setNewCareer("");
  };

  const handleDeleteCareer = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      careerProspects: prev.careerProspects.filter((_, i) => i !== idx),
    }));
  };

  const handleAddPartner = () => {
    if (!newPartner.trim()) return;
    setForm((prev) => ({
      ...prev,
      industryPartners: [...prev.industryPartners, newPartner.trim()],
    }));
    setNewPartner("");
  };

  const handleDeletePartner = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      industryPartners: prev.industryPartners.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert("Nama konsentrasi keahlian wajib diisi!");
      return;
    }

    const calculatedSlug =
      form.slug.trim() ||
      form.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const calculatedCode =
      form.code.trim().toUpperCase() ||
      calculatedSlug
        .split("-")
        .map((p) => p[0])
        .join("")
        .slice(0, 5)
        .toUpperCase() ||
      "JUR";

    const payload: MajorData = {
      id: form.id || `major-${Date.now()}`,
      code: calculatedCode,
      name: form.name.trim(),
      slug: calculatedSlug,
      colorBadge: form.colorBadge,
      badgeBg: form.badgeBg,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      aksara: form.aksara.trim(),
      coverImage: form.coverImage,
      totalStudents: Number(form.totalStudents) || 0,
      accreditation: form.accreditation.trim(),
      headOfMajor: form.headOfMajor.trim(),
      headOfMajorPhoto: form.headOfMajorPhoto,
      gallery: form.gallery,
      studentWorks: form.studentWorks,
      competencies: form.competencies,
      facilities: form.facilities,
      careerProspects: form.careerProspects,
      industryPartners: form.industryPartners,
    };

    let updatedList: MajorData[];
    if (isCreating) {
      updatedList = [...majors, payload];
    } else {
      updatedList = majors.map((m) => (m.id === payload.id ? payload : m));
    }

    updateMajors(updatedList);
    setEditingMajor(null);
    setIsCreating(false);

    setToastMessage(`Program keahlian "${payload.name}" berhasil disimpan dan langsung tayang ke publik!`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleDelete = (id: string, name: string) => {
    if (majors.length <= 1) {
      alert("Minimal harus ada 1 program keahlian di sistem.");
      return;
    }
    if (confirm(`Apakah Anda yakin ingin menghapus jurusan "${name}" dari seluruh sistem dan website publik?`)) {
      updateMajors(majors.filter((major) => major.id !== id));
      setToastMessage(`Jurusan "${name}" berhasil dihapus.`);
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  // Filter list
  const filteredMajors = majors.filter((m) => {
    const q = searchQuery.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.code.toLowerCase().includes(q) ||
      (m.tagline && m.tagline.toLowerCase().includes(q)) ||
      (m.headOfMajor && m.headOfMajor.toLowerCase().includes(q))
    );
  });

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow="Manajemen Akademik & Vokasi"
        title="Program Keahlian & Galeri Bengkel"
        description="Kelola data 8 jurusan: cover bengkel, galeri foto praktik, karya inovasi taruna, kurikulum kompetensi, fasilitas lab, dan profil guru pengampu."
        actions={
          <button onClick={handleCreateClick} className="admin-btn-primary">
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            <span>Tambah Jurusan Baru</span>
          </button>
        }
      />

      {toastMessage && (
        <div className="p-4 bg-[var(--brand-50)] border border-[var(--hairline-strong)] text-[var(--brand-700)] rounded-[16px] text-[13px] font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-[var(--brand-600)] shrink-0" strokeWidth={1.75} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="admin-card p-4 rounded-[20px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Cari jurusan berdasarkan nama, kode (TKRO, TP, dll), atau guru..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-input pl-10"
          />
        </div>
        <div className="text-[13px] text-[var(--text-secondary)] tabular-nums">
          Menampilkan <strong className="text-[var(--brand-900)]">{filteredMajors.length}</strong> dari {majors.length} Konsentrasi Keahlian
        </div>
      </div>

      {/* Grid Jurusan Cards (Editorial clean photo, metadata in caption below) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredMajors.map((major) => (
          <div
            key={major.id}
            className="admin-card-interactive p-4 sm:p-5 flex flex-col justify-between group"
          >
            <div>
              {/* Clean Photo Cover (no pill badges or gradient scrim) */}
              <div className="aspect-[3/2] rounded-[16px] overflow-hidden bg-[var(--surface-secondary)] mb-3.5 border border-[var(--hairline)]">
                <img
                  src={major.coverImage}
                  alt={major.name}
                  className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
              </div>

              {/* Eyebrow & Code */}
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[12px] font-semibold text-[var(--brand-ink)]">
                  {major.code}
                </span>
                <span className="text-[11.5px] text-[var(--text-secondary)] tabular-nums">
                  {major.gallery?.length || 0} Galeri &bull; {major.studentWorks?.length || 0} Karya
                </span>
              </div>

              {/* Major Info */}
              <h3 className="font-semibold text-[15px] text-[var(--brand-900)] leading-snug tracking-[-0.015em]">
                {major.name}
              </h3>
              {major.aksara && (
                <span className="text-[12px] text-[var(--brand-ink)] font-serif block mt-0.5">
                  {major.aksara}
                </span>
              )}
              <p className="text-[12.5px] text-[var(--text-secondary)] mt-1.5 line-clamp-2 leading-relaxed">
                {major.tagline}
              </p>

              {/* Accredit & Students */}
              <div className="mt-3 flex items-center justify-between gap-2 text-[12px] border-t border-[var(--hairline)] pt-2.5 text-[var(--text-secondary)]">
                <span className="truncate max-w-[140px]">{major.accreditation}</span>
                <span className="text-[var(--brand-700)] font-semibold tabular-nums shrink-0">
                  {major.totalStudents} Taruna
                </span>
              </div>

              {/* Head of Major */}
              <div className="mt-3 flex items-center gap-2.5 bg-[var(--surface-secondary)] p-2.5 rounded-[12px] border border-[var(--hairline)]">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-white border border-[var(--hairline)] shrink-0">
                  <img
                    src={major.headOfMajorPhoto || DEFAULT_TEACHER_PHOTO}
                    alt={major.headOfMajor || "Guru"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10.5px] text-[var(--text-secondary)] font-medium block leading-none">
                    Ketua Konsentrasi
                  </span>
                  <span className="text-[12px] font-semibold text-[var(--brand-900)] truncate block mt-1" title={major.headOfMajor}>
                    {major.headOfMajor || "Belum ditentukan"}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 space-y-2 pt-3 border-t border-[var(--hairline)]">
              <button
                onClick={() => handleEditClick(major)}
                className="w-full py-2 px-3 bg-[var(--brand-50)] hover:bg-[var(--bg-alt)] text-[var(--brand-700)] rounded-full text-[12.5px] font-semibold transition-colors flex items-center justify-center gap-1.5 border border-[var(--hairline)]"
              >
                <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Edit Lengkap &amp; Foto ({major.gallery?.length || 0})</span>
              </button>

              <div className="flex gap-2">
                <Link
                  href={`/jurusan/${major.slug}`}
                  target="_blank"
                  className="admin-btn-secondary flex-1 !min-h-[34px] text-[12px]"
                >
                  <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                  <span>Lihat Web</span>
                </Link>
                <button
                  onClick={() => handleDelete(major.id, major.name)}
                  className="admin-btn-danger !min-h-[34px] !px-3"
                  title="Hapus Jurusan"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comprehensive Edit / Create Modal */}
      {editingMajor && (
        <div className="admin-modal-backdrop p-2 sm:p-4 md:p-6">
          <div className="admin-modal-panel max-w-4xl w-full h-[94dvh] sm:h-auto sm:max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[var(--hairline)] bg-[var(--ivory-50)] flex items-center justify-between shrink-0 gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="text-[12px] font-semibold px-2.5 py-1 rounded-full bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--hairline)] shrink-0">
                  {form.code || "JUR"}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold text-[16px] text-[var(--brand-900)] truncate">
                    {isCreating ? "Tambah Program Keahlian Baru" : `Edit: ${form.name || editingMajor.name}`}
                  </h2>
                  <p className="text-[11.5px] text-[var(--text-secondary)] truncate">
                    ID: {form.id} &bull; /jurusan/{form.slug || "otomatis"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setEditingMajor(null); setIsCreating(false); }}
                className="text-[var(--text-secondary)] hover:text-[var(--brand-900)] p-2 rounded-full hover:bg-[var(--surface-secondary)] transition-colors shrink-0"
                aria-label="Tutup Modal"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="px-4 py-2.5 border-b border-[var(--hairline)] bg-[var(--surface)] overflow-x-auto shrink-0 no-scrollbar">
              <div className="admin-segmented">
                <button
                  type="button"
                  onClick={() => setActiveTab("info")}
                  data-active={activeTab === "info" ? "true" : "false"}
                  className="admin-segmented-item inline-flex items-center gap-1.5"
                >
                  <Info className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Info &amp; Cover Bengkel</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("gallery")}
                  data-active={activeTab === "gallery" ? "true" : "false"}
                  className="admin-segmented-item inline-flex items-center gap-1.5 tabular-nums"
                >
                  <Camera className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Galeri Bengkel ({form.gallery.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("works")}
                  data-active={activeTab === "works" ? "true" : "false"}
                  className="admin-segmented-item inline-flex items-center gap-1.5 tabular-nums"
                >
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Karya &amp; Inovasi ({form.studentWorks.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("curriculum")}
                  data-active={activeTab === "curriculum" ? "true" : "false"}
                  className="admin-segmented-item inline-flex items-center gap-1.5"
                >
                  <Wrench className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Kompetensi &amp; Fasilitas</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("headmaster")}
                  data-active={activeTab === "headmaster" ? "true" : "false"}
                  className="admin-segmented-item inline-flex items-center gap-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Ketua Konsentrasi</span>
                </button>
              </div>
            </div>

            {/* Form Body */}
            <form id="major-modal-form" onSubmit={handleSave} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* TAB 1: INFO & COVER */}
              {activeTab === "info" && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-8">
                      <label className="admin-label">
                        Nama Konsentrasi Keahlian *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Contoh: Teknik Kendaraan Ringan Otomotif"
                        className="admin-input"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label className="admin-label">
                        Kode Singkatan (e.g. TKRO) *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                        placeholder="TKRO"
                        className="admin-input font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="admin-label">
                        Aksara Jawa Tradisional
                      </label>
                      <input
                        type="text"
                        value={form.aksara}
                        onChange={(e) => setForm({ ...form, aksara: e.target.value })}
                        placeholder="ꦠꦺꦏ꧀ꦤꦶꦏ꧀ꦏꦼꦤ꧀ꦢꦫꦄꦤ꧀ꦫꦶꦔꦤ꧀"
                        className="admin-input font-serif"
                      />
                    </div>

                    <div>
                      <label className="admin-label">
                        Status Akreditasi &amp; Sertifikasi
                      </label>
                      <input
                        type="text"
                        required
                        value={form.accreditation}
                        onChange={(e) => setForm({ ...form, accreditation: e.target.value })}
                        placeholder="A (Unggul) - Bengkel Resmi TEFA APM"
                        className="admin-input"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="admin-label">
                        Jumlah Taruna Aktif
                      </label>
                      <input
                        type="number"
                        required
                        value={form.totalStudents}
                        onChange={(e) => setForm({ ...form, totalStudents: Number(e.target.value) })}
                        className="admin-input tabular-nums"
                      />
                    </div>

                    <div>
                      <label className="admin-label">
                        Pilihan Warna Badge Jurusan
                      </label>
                      <select
                        value={form.colorBadge}
                        onChange={(e) => {
                          const preset = BADGE_PRESETS.find((p) => p.badge === e.target.value);
                          setForm({
                            ...form,
                            colorBadge: e.target.value,
                            badgeBg: preset?.bg || form.badgeBg,
                          });
                        }}
                        className="admin-input"
                      >
                        {BADGE_PRESETS.map((p) => (
                          <option key={p.badge} value={p.badge}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="admin-label">
                      Tagline Keunggulan Jurusan
                    </label>
                    <input
                      type="text"
                      required
                      value={form.tagline}
                      onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                      placeholder="Teknologi Kendaraan Modern, Sistem Injeksi EFI & Electric Vehicle"
                      className="admin-input"
                    />
                  </div>

                  {/* Foto Cover Utama Bengkel Jurusan */}
                  <div className="admin-subcard p-4 space-y-2">
                    <ImageUploadInput
                      label="Foto Utama / Cover Bengkel Jurusan"
                      value={form.coverImage}
                      onChange={(url) => setForm({ ...form, coverImage: url })}
                      placeholder="/media/school/otomotif-cover.webp atau unggah dari penyimpanan komputer"
                      helperText="Unggah foto suasana bengkel kejuruan dari penyimpanan laptop/HP. Gambar ini tampil di hero showcase halaman jurusan."
                      presets={[
                        { label: "Bengkel Otomotif Skagata (TKRO)", url: "/media/school/otomotif-cover.webp" },
                        { label: "Bengkel Pemesinan CNC (TP)", url: "/media/school/pemesinan-cover.webp" },
                        { label: "Lab Komputer & Fiber Optik (TJKT)", url: "/media/school/tjkt-cover.webp" },
                        { label: "Studio Broadcasting (BP)", url: "/media/school/broadcasting-cover.webp" },
                        { label: "Lab Instalasi Listrik (TITL)", url: "/media/school/titl-cover.webp" },
                        { label: "Studio Gambar BIM (DPIB)", url: "/media/school/dpib-cover.webp" },
                        { label: "Workshop Konstruksi Kayu/Baja (TKP)", url: "/media/school/tkp-cover.webp" },
                        { label: "Lab Elektronika & IoT (TE)", url: "/media/school/te-cover.webp" },
                      ]}
                    />
                  </div>

                  <div>
                    <label className="admin-label">
                      Deskripsi Lengkap Program Keahlian
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Deskripsikan kurikulum, keunggulan teknis, fasilitas peralatan, dan profil lulusan..."
                      className="admin-input leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: GALERI BENGKEL & FASILITAS (FOTO) */}
              {activeTab === "gallery" && (
                <div className="space-y-4">
                  <div className="admin-subcard p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-[var(--brand-900)] text-[14px] flex items-center gap-2">
                        <Camera className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.5} />
                        <span>Galeri Foto Bengkel &amp; Laboratorium Kejuruan</span>
                      </h3>
                      <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                        Kelola dokumentasi sarana dan peralatan praktik di {form.name || form.code}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddGalleryItem}
                      className="admin-btn-primary shrink-0"
                    >
                      <Plus className="w-4 h-4" strokeWidth={1.75} />
                      <span>Tambah Foto Galeri</span>
                    </button>
                  </div>

                  {form.gallery.length === 0 ? (
                    <div className="p-8 text-center admin-subcard border-dashed text-[var(--text-secondary)]">
                      <Camera className="w-8 h-8 mx-auto text-[var(--text-secondary)]/60 mb-2" strokeWidth={1.5} />
                      <p className="font-semibold text-[13.5px] text-[var(--brand-900)]">Belum ada foto galeri di bengkel ini.</p>
                      <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                        Klik tombol &ldquo;Tambah Foto Galeri&rdquo; di atas untuk menambahkan dokumentasi sarana.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {form.gallery.map((item, idx) => (
                        <div
                          key={idx}
                          className="admin-card p-4 sm:p-5 rounded-[18px] space-y-3"
                        >
                          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2.5">
                            <span className="font-semibold text-[13.5px] text-[var(--brand-900)] flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--hairline)] flex items-center justify-center text-[11px] tabular-nums">
                                {idx + 1}
                              </span>
                              <span>Foto #{idx + 1}: {item.title || "Tanpa Judul"}</span>
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveGalleryItem(idx, "up")}
                                className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--brand-900)] disabled:opacity-30 rounded-full hover:bg-[var(--surface-secondary)]"
                                title="Pindah ke atas"
                              >
                                <ArrowUp className="w-4 h-4" strokeWidth={1.5} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === form.gallery.length - 1}
                                onClick={() => handleMoveGalleryItem(idx, "down")}
                                className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--brand-900)] disabled:opacity-30 rounded-full hover:bg-[var(--surface-secondary)]"
                                title="Pindah ke bawah"
                              >
                                <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteGalleryItem(idx)}
                                className="p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-full ml-1.5"
                                title="Hapus foto dari galeri"
                              >
                                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className="admin-label">Judul / Nama Fasilitas</label>
                              <input
                                type="text"
                                required
                                value={item.title}
                                onChange={(e) => handleUpdateGalleryItem(idx, "title", e.target.value)}
                                placeholder="Contoh: Bengkel Resmi TEFA Skagata Auto Service"
                                className="admin-input"
                              />
                            </div>

                            <div>
                              <label className="admin-label">Keterangan / Deskripsi Singkat</label>
                              <input
                                type="text"
                                required
                                value={item.caption}
                                onChange={(e) => handleUpdateGalleryItem(idx, "caption", e.target.value)}
                                placeholder="Contoh: Bengkel mobil standar APM dengan 4 car lift hidrolik..."
                                className="admin-input"
                              />
                            </div>
                          </div>

                          <ImageUploadInput
                            label="Pilih / Unggah File Foto dari Perangkat"
                            value={item.url}
                            onChange={(newUrl) => handleUpdateGalleryItem(idx, "url", newUrl)}
                            placeholder="/media/school/... atau unggah dari komputer/HP"
                            helperText="Pilih foto langsung dari laptop atau galeri media sekolah."
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: KARYA & INOVASI TARUNA */}
              {activeTab === "works" && (
                <div className="space-y-4">
                  <div className="admin-subcard p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-[var(--brand-900)] text-[14px] flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.5} />
                        <span>Karya, Inovasi &amp; Prestasi Taruna</span>
                      </h3>
                      <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                        Tampilkan produk teaching factory, mobil riset, atau prototipe buatan taruna {form.name || form.code}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddWorkItem}
                      className="admin-btn-primary shrink-0"
                    >
                      <Plus className="w-4 h-4" strokeWidth={1.75} />
                      <span>Tambah Karya Taruna</span>
                    </button>
                  </div>

                  {form.studentWorks.length === 0 ? (
                    <div className="p-8 text-center admin-subcard border-dashed text-[var(--text-secondary)]">
                      <Sparkles className="w-8 h-8 mx-auto text-[var(--text-secondary)]/60 mb-2" strokeWidth={1.5} />
                      <p className="font-semibold text-[13.5px] text-[var(--brand-900)]">Belum ada karya inovasi taruna yang didaftarkan.</p>
                      <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                        Klik tombol &ldquo;Tambah Karya Taruna&rdquo; untuk menambahkan produk buatan taruna.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {form.studentWorks.map((work, idx) => (
                        <div
                          key={idx}
                          className="admin-card p-4 sm:p-5 rounded-[18px] space-y-3"
                        >
                          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2.5">
                            <span className="font-semibold text-[13.5px] text-[var(--brand-900)] flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--hairline)] flex items-center justify-center text-[11px] tabular-nums">
                                {idx + 1}
                              </span>
                              <span>Karya #{idx + 1}: {work.title || "Tanpa Judul"}</span>
                            </span>

                            <button
                              type="button"
                              onClick={() => handleDeleteWorkItem(idx)}
                              className="p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-full"
                              title="Hapus karya"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className="admin-label">Judul Karya / Inovasi</label>
                              <input
                                type="text"
                                required
                                value={work.title}
                                onChange={(e) => handleUpdateWorkItem(idx, "title", e.target.value)}
                                placeholder="Contoh: Mobil Listrik Riset Taruna Skagata EV-01"
                                className="admin-input"
                              />
                            </div>

                            <div>
                              <label className="admin-label">Deskripsi Hasil Karya / Produk</label>
                              <input
                                type="text"
                                required
                                value={work.description}
                                onChange={(e) => handleUpdateWorkItem(idx, "description", e.target.value)}
                                placeholder="Contoh: Kendaraan prototipe listrik bertenaga baterai lithium..."
                                className="admin-input"
                              />
                            </div>
                          </div>

                          <ImageUploadInput
                            label="Foto Produk / Karya Taruna (Opsional)"
                            value={work.image || ""}
                            onChange={(newUrl) => handleUpdateWorkItem(idx, "image", newUrl)}
                            placeholder="/media/school/... atau unggah dari laptop/HP"
                            helperText="Unggah foto prototipe produk atau dokumentasi uji coba taruna."
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: KURIKULUM, FASILITAS & KEMITRAAN */}
              {activeTab === "curriculum" && (
                <div className="space-y-4">
                  {/* 1. Kompetensi Utama */}
                  <div className="admin-subcard p-4 space-y-3">
                    <h3 className="font-semibold text-[var(--brand-900)] text-[14px] flex items-center gap-2 tabular-nums">
                      <Check className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.75} />
                      <span>Kompetensi Utama yang Dipelajari ({form.competencies.length})</span>
                    </h3>
                    <div className="space-y-2">
                      {form.competencies.map((comp, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 p-2.5 bg-white rounded-[12px] border border-[var(--hairline)] text-[13px] text-[var(--text)]"
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-[var(--brand-50)] text-[var(--brand-700)] text-[11px] font-semibold tabular-nums flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span>{comp}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteCompetency(idx)}
                            className="text-[var(--text-secondary)] hover:text-[#B91C1C] p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={newCompetency}
                        onChange={(e) => setNewCompetency(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddCompetency(); } }}
                        placeholder="Ketik kompetensi baru lalu tekan Enter..."
                        className="admin-input flex-1 bg-white"
                      />
                      <button type="button" onClick={handleAddCompetency} className="admin-btn-secondary shrink-0">
                        + Tambah
                      </button>
                    </div>
                  </div>

                  {/* 2. Fasilitas Bengkel */}
                  <div className="admin-subcard p-4 space-y-3">
                    <h3 className="font-semibold text-[var(--brand-900)] text-[14px] flex items-center gap-2 tabular-nums">
                      <Wrench className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.5} />
                      <span>Fasilitas Bengkel &amp; Laboratorium Kejuruan ({form.facilities.length})</span>
                    </h3>
                    <div className="space-y-2">
                      {form.facilities.map((fac, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 p-2.5 bg-white rounded-[12px] border border-[var(--hairline)] text-[13px] text-[var(--text)]"
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-[var(--brand-600)] shrink-0" />
                            <span>{fac}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteFacility(idx)}
                            className="text-[var(--text-secondary)] hover:text-[#B91C1C] p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={newFacility}
                        onChange={(e) => setNewFacility(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddFacility(); } }}
                        placeholder="Ketik fasilitas baru lalu tekan Enter..."
                        className="admin-input flex-1 bg-white"
                      />
                      <button type="button" onClick={handleAddFacility} className="admin-btn-secondary shrink-0">
                        + Tambah
                      </button>
                    </div>
                  </div>

                  {/* 3. Prospek Karir & Mitra */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="admin-subcard p-4 space-y-2.5">
                      <h4 className="font-semibold text-[var(--brand-900)] text-[13px] flex items-center gap-1.5 tabular-nums">
                        <Briefcase className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.5} />
                        <span>Prospek Karir &amp; Profesi ({form.careerProspects.length})</span>
                      </h4>
                      <div className="space-y-1.5 max-h-36 overflow-y-auto">
                        {form.careerProspects.map((car, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-white rounded-[10px] border border-[var(--hairline)] text-[12.5px] text-[var(--text)]">
                            <span>{car}</span>
                            <button type="button" onClick={() => handleDeleteCareer(idx)} className="text-[var(--text-secondary)] hover:text-[#B91C1C]">
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-1.5 pt-1">
                        <input
                          type="text"
                          value={newCareer}
                          onChange={(e) => setNewCareer(e.target.value)}
                          placeholder="Karir baru..."
                          className="admin-input flex-1 bg-white !min-h-[36px] text-[12.5px]"
                        />
                        <button type="button" onClick={handleAddCareer} className="admin-btn-secondary !min-h-[36px] !px-3 shrink-0">
                          +
                        </button>
                      </div>
                    </div>

                    <div className="admin-subcard p-4 space-y-2.5">
                      <h4 className="font-semibold text-[var(--brand-900)] text-[13px] flex items-center gap-1.5 tabular-nums">
                        <Building className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.5} />
                        <span>Mitra Industri DUDIKA ({form.industryPartners.length})</span>
                      </h4>
                      <div className="space-y-1.5 max-h-36 overflow-y-auto">
                        {form.industryPartners.map((ptn, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-white rounded-[10px] border border-[var(--hairline)] text-[12.5px] text-[var(--text)]">
                            <span>{ptn}</span>
                            <button type="button" onClick={() => handleDeletePartner(idx)} className="text-[var(--text-secondary)] hover:text-[#B91C1C]">
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-1.5 pt-1">
                        <input
                          type="text"
                          value={newPartner}
                          onChange={(e) => setNewPartner(e.target.value)}
                          placeholder="Mitra baru (e.g. PT Toyota Astra)..."
                          className="admin-input flex-1 bg-white !min-h-[36px] text-[12.5px]"
                        />
                        <button type="button" onClick={handleAddPartner} className="admin-btn-secondary !min-h-[36px] !px-3 shrink-0">
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: KETUA / GURU JURUSAN */}
              {activeTab === "headmaster" && (
                <div className="space-y-4">
                  <div className="admin-subcard p-4 sm:p-5 space-y-4">
                    <div className="flex items-center gap-2 text-[var(--brand-700)]">
                      <UserCheck className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.5} />
                      <span className="font-semibold text-[14px]">
                        Ketua Konsentrasi Keahlian / Guru Pengampu
                      </span>
                    </div>
                    <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                      Data ini ditampilkan pada kartu profil pimpinan konsentrasi di halaman detail jurusan. Anda dapat memilih cepat dari {teachers.length} guru sekolah atau mengisinya secara manual.
                    </p>

                    <div>
                      <label className="admin-label">
                        Pilih Cepat dari Direktori Guru ({teachers.length} Guru Terdaftar)
                      </label>
                      <select
                        onChange={(e) => handleQuickSelectTeacher(e.target.value)}
                        defaultValue=""
                        className="admin-input bg-white"
                      >
                        <option value="" disabled>-- Pilih Guru untuk Isi Otomatis Nama &amp; Foto --</option>
                        {teachers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.role} - {t.department})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4 pt-1">
                      <div>
                        <label className="admin-label">
                          Nama Guru / Ketua Konsentrasi *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.headOfMajor}
                          onChange={(e) => setForm({ ...form, headOfMajor: e.target.value })}
                          placeholder="Contoh: Widodo, M.Pd."
                          className="admin-input bg-white"
                        />
                      </div>

                      <ImageUploadInput
                        label="Pasfoto Guru / Ketua Konsentrasi"
                        value={form.headOfMajorPhoto}
                        onChange={(newUrl) => setForm({ ...form, headOfMajorPhoto: newUrl })}
                        placeholder="/media/school/staff-... atau unggah dari laptop/HP"
                        helperText="Unggah pasfoto guru dari penyimpanan atau pilih dari direktori."
                      />
                    </div>
                  </div>
                </div>
              )}
            </form>

            {/* Modal Sticky Footer */}
            <div className="px-4 py-3.5 sm:px-6 border-t border-[var(--hairline)] bg-[var(--ivory-50)] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <span className="text-[12px] text-[var(--text-secondary)] hidden sm:block">
                Semua perubahan langsung disimpan ke database dan sinkron dengan halaman publik.
              </span>
              <div className="flex gap-2.5 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => { setEditingMajor(null); setIsCreating(false); }}
                  className="admin-btn-secondary flex-1 sm:flex-initial"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  form="major-modal-form"
                  className="admin-btn-primary flex-1 sm:flex-initial"
                >
                  <Check className="w-4 h-4" strokeWidth={1.75} />
                  <span>Simpan Seluruh Perubahan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
