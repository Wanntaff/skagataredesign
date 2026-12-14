"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  GraduationCap,
  Check,
  Plus,
  Trash2,
  ExternalLink,
  Shield,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useCMS } from "@/lib/store";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { SchoolIdentityData, PortalItem, TokohQuoteItem } from "@/lib/data-initial";

export default function AdminProfilPage() {
  const {
    profile,
    updateProfile,
    portalItems,
    updatePortalItems,
    tokohQuotes,
    updateTokohQuotes,
    updatedAt: cmsUpdatedAt,
  } = useCMS();
  const syncedAtRef = useRef<number>(-1);
  const [activeTab, setActiveTab] = useState<
    "identitas" | "sambutan" | "visi" | "ketarunaan" | "portal" | "tokoh"
  >("identitas");
  const [savedMessage, setSavedMessage] = useState("");

  // Portal & Tokoh Quotes State
  const [portalForm, setPortalForm] = useState<PortalItem[]>(portalItems);
  const [tokohForm, setTokohForm] = useState<TokohQuoteItem[]>(tokohQuotes);

  // Identitas & Data Pokok State
  const [identityForm, setIdentityForm] = useState<SchoolIdentityData>({
    namaSekolah: profile.identity?.namaSekolah || "SMK Negeri 3 Yogyakarta",
    npsn: profile.identity?.npsn || "20404181",
    bentukSekolah: profile.identity?.bentukSekolah || "SMK",
    statusSekolah: profile.identity?.statusSekolah || "Negeri",
    alamat:
      profile.identity?.alamat ||
      "Jl. RW. Monginsidi No. 2 RT 17 RW 4 Cokrodiningratan Jetis Yogyakarta 55233",
    statusKepemilikan: profile.identity?.statusKepemilikan || "Pemerintah Daerah",
    nomorTelpon: profile.identity?.nomorTelpon || "0274513503",
    nomorFax: profile.identity?.nomorFax || "0274582322",
    email: profile.identity?.email || "humas@smkn3jogja.sch.id",
    website: profile.identity?.website || "https://smkn3jogja.sch.id",
    sertifikasiIso: profile.identity?.sertifikasiIso || "9001:2015",
    aksesInternet: profile.identity?.aksesInternet || "Fiber Optik",
    kompetensiKeahlian: profile.identity?.kompetensiKeahlian || [
      "Broadcasting & Perfilman",
      "Teknik Jaringan Komputer & Telekomunikasi",
      "Desain Pemodelan & Informasi Bangunan",
      "Teknik Konstruksi & Perumahan",
      "Teknik Elektronika",
      "Teknik Ketenagalistrikan",
      "Teknik Otomotif",
      "Teknik Mesin",
    ],
    akreditasi: profile.identity?.akreditasi || "A",
    jumlahRombel: profile.identity?.jumlahRombel || "60 kelas",
    jumlahGuru: profile.identity?.jumlahGuru || "148 orang",
    jumlahTendik: profile.identity?.jumlahTendik || "39 orang",
  });

  // Sambutan State
  const [sambutanForm, setSambutanForm] = useState({
    title: profile.headmasterGreeting.title,
    subtitle: profile.headmasterGreeting.subtitle,
    photo: profile.headmasterGreeting.photo,
    content: [...profile.headmasterGreeting.content],
  });

  // Visi Misi State
  const [visi, setVisi] = useState(profile.vision);
  const [missions, setMissions] = useState([...profile.missions]);
  const [newMission, setNewMission] = useState("");

  // Ketarunaan State
  const [ketarunaan, setKetarunaan] = useState([...profile.ketarunaanValues]);

  useEffect(() => {
    const ver = Number(cmsUpdatedAt) || 0;
    if (ver > 0 && ver !== syncedAtRef.current) {
      syncedAtRef.current = ver;
      setPortalForm(portalItems);
      setTokohForm(tokohQuotes);
      if (profile.identity) setIdentityForm(profile.identity);
      setSambutanForm({
        title: profile.headmasterGreeting.title,
        subtitle: profile.headmasterGreeting.subtitle,
        photo: profile.headmasterGreeting.photo,
        content: [...profile.headmasterGreeting.content],
      });
      setVisi(profile.vision);
      setMissions([...profile.missions]);
      setKetarunaan([...profile.ketarunaanValues]);
    }
  }, [cmsUpdatedAt, profile, portalItems, tokohQuotes]);

  const notifySaved = (msg: string) => {
    setSavedMessage(msg);
    setTimeout(() => setSavedMessage(""), 3000);
  };

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      identity: identityForm,
    });
    notifySaved("Data Pokok & Identitas Resmi Sekolah berhasil disimpan!");
  };

  const handleSaveSambutan = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      headmasterGreeting: sambutanForm,
    });
    notifySaved("Sambutan Kepala Sekolah berhasil diperbarui!");
  };

  const handleSaveVisiMisi = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      vision: visi,
      missions: missions,
    });
    notifySaved("Visi & Misi sekolah berhasil diperbarui!");
  };

  const handleSaveKetarunaan = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ketarunaanValues: ketarunaan,
    });
    notifySaved("7 Nilai Karakter Ketarunaan berhasil diperbarui!");
  };

  const handleSavePortal = (e: React.FormEvent) => {
    e.preventDefault();
    updatePortalItems(portalForm);
    notifySaved("4 Portal Gerbang Utama berhasil diperbarui!");
  };

  const handleSaveTokoh = (e: React.FormEvent) => {
    e.preventDefault();
    updateTokohQuotes(tokohForm);
    notifySaved("Kutipan Tokoh Nasional berhasil diperbarui!");
  };

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow="Manajemen Profil & Filosofi Sekolah"
        title="Kelola Profil, Visi Misi & Sambutan"
        description="Ubah kata sambutan kepala sekolah, rumusan visi dan misi, data pokok resmi, serta 7 nilai luhur pendidikan ketarunaan."
        actions={
          <>
            <Link href="/profil" target="_blank" className="admin-btn-primary">
              <span>Lihat Halaman Profil</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
            <Link href="/profil/visi-misi" target="_blank" className="admin-btn-secondary">
              <span>Lihat Visi Misi</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
            <Link href="/profil/sambutan" target="_blank" className="admin-btn-secondary">
              <span>Lihat Sambutan</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </>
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
        {(
          [
            { id: "identitas", label: "Data Pokok & Identitas" },
            { id: "sambutan", label: "Sambutan Kepala Sekolah" },
            { id: "visi", label: "Visi & Misi Sekolah" },
            { id: "ketarunaan", label: "7 Nilai Ketarunaan" },
            { id: "portal", label: "4 Portal Gerbang" },
            { id: "tokoh", label: "Pesan Tokoh (VIP)" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            data-active={activeTab === tab.id ? "true" : "false"}
            className="admin-segmented-item"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 0: DATA POKOK & IDENTITAS */}
      {activeTab === "identitas" && (
        <form onSubmit={handleSaveIdentity} className="admin-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
            <div>
              <h2 className="font-semibold text-[18px] text-[var(--brand-900)]">
                Formulir Data Pokok Pendidikan &amp; Profil Resmi Sekolah
              </h2>
              <p className="text-[var(--text-secondary)] text-[13px] mt-0.5">
                Data ini tampil pada tabel profil publik saat pengunjung membuka menu Profil.
              </p>
            </div>
            <span className="bg-[var(--brand-50)] text-[var(--brand-700)] font-semibold text-[12px] px-3 py-1 rounded-full border border-[var(--hairline)]">
              Dapodik &amp; BAN-S/M
            </span>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="admin-label">Nama Sekolah</label>
              <input
                type="text"
                required
                value={identityForm.namaSekolah}
                onChange={(e) => setIdentityForm({ ...identityForm, namaSekolah: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">NPSN</label>
              <input
                type="text"
                required
                value={identityForm.npsn}
                onChange={(e) => setIdentityForm({ ...identityForm, npsn: e.target.value })}
                className="admin-input tabular-nums"
              />
            </div>

            <div>
              <label className="admin-label">Bentuk Sekolah</label>
              <input
                type="text"
                required
                value={identityForm.bentukSekolah}
                onChange={(e) => setIdentityForm({ ...identityForm, bentukSekolah: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Status Sekolah</label>
              <input
                type="text"
                required
                value={identityForm.statusSekolah}
                onChange={(e) => setIdentityForm({ ...identityForm, statusSekolah: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="admin-label">Status Kepemilikan</label>
              <input
                type="text"
                required
                value={identityForm.statusKepemilikan}
                onChange={(e) => setIdentityForm({ ...identityForm, statusKepemilikan: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Nomor Telpon</label>
              <input
                type="text"
                required
                value={identityForm.nomorTelpon}
                onChange={(e) => setIdentityForm({ ...identityForm, nomorTelpon: e.target.value })}
                className="admin-input tabular-nums"
              />
            </div>

            <div>
              <label className="admin-label">Nomor Fax</label>
              <input
                type="text"
                required
                value={identityForm.nomorFax}
                onChange={(e) => setIdentityForm({ ...identityForm, nomorFax: e.target.value })}
                className="admin-input tabular-nums"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="admin-label">Email Sekolah</label>
              <input
                type="email"
                required
                value={identityForm.email}
                onChange={(e) => setIdentityForm({ ...identityForm, email: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Website Resmi</label>
              <input
                type="url"
                required
                value={identityForm.website}
                onChange={(e) => setIdentityForm({ ...identityForm, website: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Sertifikasi ISO</label>
              <input
                type="text"
                required
                value={identityForm.sertifikasiIso}
                onChange={(e) => setIdentityForm({ ...identityForm, sertifikasiIso: e.target.value })}
                className="admin-input tabular-nums"
              />
            </div>

            <div>
              <label className="admin-label">Akses Internet</label>
              <input
                type="text"
                required
                value={identityForm.aksesInternet}
                onChange={(e) => setIdentityForm({ ...identityForm, aksesInternet: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="admin-label">Akreditasi</label>
              <input
                type="text"
                required
                value={identityForm.akreditasi}
                onChange={(e) => setIdentityForm({ ...identityForm, akreditasi: e.target.value })}
                className="admin-input font-semibold"
              />
            </div>

            <div>
              <label className="admin-label">Jumlah Rombel</label>
              <input
                type="text"
                required
                value={identityForm.jumlahRombel}
                onChange={(e) => setIdentityForm({ ...identityForm, jumlahRombel: e.target.value })}
                className="admin-input tabular-nums"
              />
            </div>

            <div>
              <label className="admin-label">Jumlah Guru</label>
              <input
                type="text"
                required
                value={identityForm.jumlahGuru}
                onChange={(e) => setIdentityForm({ ...identityForm, jumlahGuru: e.target.value })}
                className="admin-input tabular-nums"
              />
            </div>

            <div>
              <label className="admin-label">Jumlah Tendik (Staf)</label>
              <input
                type="text"
                required
                value={identityForm.jumlahTendik}
                onChange={(e) => setIdentityForm({ ...identityForm, jumlahTendik: e.target.value })}
                className="admin-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="admin-label">Alamat Lengkap Sekolah</label>
            <textarea
              rows={2}
              required
              value={identityForm.alamat}
              onChange={(e) => setIdentityForm({ ...identityForm, alamat: e.target.value })}
              className="admin-input"
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-[var(--hairline)]">
            <button type="submit" className="admin-btn-primary">
              <Check className="w-4 h-4" strokeWidth={1.75} />
              <span>Simpan Data Pokok Sekolah</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: SAMBUTAN */}
      {activeTab === "sambutan" && (
        <form onSubmit={handleSaveSambutan} className="admin-card p-6 sm:p-8 space-y-5">
          <h2 className="font-semibold text-[18px] text-[var(--brand-900)] pb-3 border-b border-[var(--hairline)]">
            Form Sambutan Kepala Sekolah
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Judul Sambutan</label>
              <input
                type="text"
                required
                value={sambutanForm.title}
                onChange={(e) => setSambutanForm({ ...sambutanForm, title: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Nama &amp; Gelar Kepala Sekolah</label>
              <input
                type="text"
                required
                value={sambutanForm.subtitle}
                onChange={(e) => setSambutanForm({ ...sambutanForm, subtitle: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>

          <ImageUploadInput
            label="Foto Resmi Kepala Sekolah"
            value={sambutanForm.photo}
            onChange={(url) => setSambutanForm({ ...sambutanForm, photo: url })}
            placeholder="https://... atau unggah foto dari komputer"
            helperText="Unggah foto formal kepala sekolah berseragam resmi."
          />

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="admin-label !mb-0">Paragraf Isi Sambutan</label>
              <button
                type="button"
                onClick={() =>
                  setSambutanForm({
                    ...sambutanForm,
                    content: [...sambutanForm.content, ""],
                  })
                }
                className="text-[13px] text-[var(--brand-ink)] hover:underline font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Tambah Paragraf</span>
              </button>
            </div>

            {sambutanForm.content.map((p, idx) => (
              <div key={idx} className="flex gap-2.5 items-start">
                <span className="w-7 h-7 rounded-[8px] bg-[var(--surface-secondary)] border border-[var(--hairline)] flex items-center justify-center tabular-nums font-semibold text-[12px] text-[var(--text-secondary)] flex-shrink-0 mt-1">
                  {idx + 1}
                </span>
                <textarea
                  rows={3}
                  value={p}
                  onChange={(e) => {
                    const next = [...sambutanForm.content];
                    next[idx] = e.target.value;
                    setSambutanForm({ ...sambutanForm, content: next });
                  }}
                  className="admin-input flex-1 leading-relaxed"
                />
                {sambutanForm.content.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = sambutanForm.content.filter((_, i) => i !== idx);
                      setSambutanForm({ ...sambutanForm, content: next });
                    }}
                    className="p-2 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-full flex-shrink-0 mt-1"
                    title="Hapus Paragraf"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[var(--hairline)] flex justify-end">
            <button type="submit" className="admin-btn-primary">
              Simpan Perubahan Sambutan
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: VISI MISI */}
      {activeTab === "visi" && (
        <form onSubmit={handleSaveVisiMisi} className="admin-card p-6 sm:p-8 space-y-6">
          <h2 className="font-semibold text-[18px] text-[var(--brand-900)] pb-3 border-b border-[var(--hairline)]">
            Rumusan Visi &amp; Misi Resmi
          </h2>

          <div>
            <label className="admin-label">Pernyataan Visi Sekolah</label>
            <textarea
              rows={3}
              required
              value={visi}
              onChange={(e) => setVisi(e.target.value)}
              className="admin-input leading-relaxed"
            />
          </div>

          <div className="space-y-3">
            <label className="admin-label !mb-0">Daftar Butir Misi Sekolah</label>

            {missions.map((m, idx) => (
              <div key={idx} className="flex gap-2.5 items-start">
                <span className="w-7 h-7 rounded-[8px] bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--hairline)] flex items-center justify-center tabular-nums font-semibold text-[12px] flex-shrink-0 mt-1">
                  {idx + 1}
                </span>
                <textarea
                  rows={2}
                  value={m}
                  onChange={(e) => {
                    const next = [...missions];
                    next[idx] = e.target.value;
                    setMissions(next);
                  }}
                  className="admin-input flex-1 leading-relaxed"
                />
                <button
                  type="button"
                  onClick={() => setMissions(missions.filter((_, i) => i !== idx))}
                  className="p-2 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-full flex-shrink-0 mt-1"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            ))}

            <div className="flex gap-2.5 pt-2">
              <input
                type="text"
                placeholder="Tulis butir misi baru..."
                value={newMission}
                onChange={(e) => setNewMission(e.target.value)}
                className="admin-input flex-1"
              />
              <button
                type="button"
                onClick={() => {
                  if (newMission.trim()) {
                    setMissions([...missions, newMission.trim()]);
                    setNewMission("");
                  }
                }}
                className="admin-btn-secondary shrink-0"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>Tambah Misi</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--hairline)] flex justify-end">
            <button type="submit" className="admin-btn-primary">
              Simpan Visi &amp; Misi
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: KETARUNAAN */}
      {activeTab === "ketarunaan" && (
        <form onSubmit={handleSaveKetarunaan} className="admin-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--hairline)]">
            <div>
              <h2 className="font-semibold text-[18px] text-[var(--brand-900)]">
                7 Nilai Karakter Luhur Ketarunaan
              </h2>
              <p className="text-[var(--text-secondary)] text-[13px] mt-0.5">
                Pilar pembinaan mental, moral, dan kedisiplinan taruna SMKN 3 Yogyakarta.
              </p>
            </div>
            <span className="text-[var(--brand-700)] bg-[var(--brand-50)] border border-[var(--hairline)] px-3 py-1 rounded-full text-[12px] font-semibold">
              7 Nilai Pokok
            </span>
          </div>

          <div className="space-y-4">
            {ketarunaan.map((val, idx) => (
              <div key={val.number} className="admin-subcard p-4 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-[8px] bg-[var(--brand-600)] text-white tabular-nums font-semibold flex items-center justify-center text-[12px] shrink-0">
                    {val.number}
                  </span>
                  <input
                    type="text"
                    required
                    value={val.title}
                    onChange={(e) => {
                      const next = [...ketarunaan];
                      next[idx].title = e.target.value;
                      setKetarunaan(next);
                    }}
                    className="admin-input flex-1 font-semibold bg-white"
                  />
                </div>

                <textarea
                  rows={2}
                  required
                  value={val.desc}
                  onChange={(e) => {
                    const next = [...ketarunaan];
                    next[idx].desc = e.target.value;
                    setKetarunaan(next);
                  }}
                  className="admin-input bg-white leading-relaxed"
                />
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[var(--hairline)] flex justify-end">
            <button type="submit" className="admin-btn-primary">
              Simpan 7 Nilai Ketarunaan
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: 4 PORTAL GERBANG UTAMA */}
      {activeTab === "portal" && (
        <form onSubmit={handleSavePortal} className="admin-card p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-semibold text-[18px] text-[var(--brand-900)]">
              Kelola 4 Portal Gerbang Utama (Di Bawah Hero Beranda)
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
              Atur judul, subjudul, dan tautan halaman untuk 4 gerbang ikon SVG yang muncul di beranda utama.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {portalForm.map((item, idx) => (
              <div key={item.id} className="admin-subcard p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[var(--brand-ink)]">
                    Portal {idx + 1} &bull; {item.type}
                  </span>
                  <span className="text-[11.5px] text-[var(--text-secondary)] tabular-nums">
                    ID: {item.id}
                  </span>
                </div>

                <div>
                  <label className="admin-label">Judul Portal</label>
                  <input
                    type="text"
                    required
                    value={item.title}
                    onChange={(e) => {
                      const next = [...portalForm];
                      next[idx].title = e.target.value;
                      setPortalForm(next);
                    }}
                    className="admin-input font-semibold bg-white"
                  />
                </div>

                <div>
                  <label className="admin-label">Subjudul / Keterangan</label>
                  <input
                    type="text"
                    required
                    value={item.subtitle}
                    onChange={(e) => {
                      const next = [...portalForm];
                      next[idx].subtitle = e.target.value;
                      setPortalForm(next);
                    }}
                    className="admin-input bg-white"
                  />
                </div>

                <div>
                  <label className="admin-label">Tautan Tujuan (URL)</label>
                  <input
                    type="text"
                    required
                    value={item.link}
                    onChange={(e) => {
                      const next = [...portalForm];
                      next[idx].link = e.target.value;
                      setPortalForm(next);
                    }}
                    className="admin-input bg-white text-[var(--brand-ink)]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[var(--hairline)] flex justify-end">
            <button type="submit" className="admin-btn-primary">
              Simpan 4 Portal Gerbang
            </button>
          </div>
        </form>
      )}

      {/* TAB 5: PESAN TOKOH NASIONAL (VIP QUOTES) */}
      {activeTab === "tokoh" && (
        <form onSubmit={handleSaveTokoh} className="admin-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-[18px] text-[var(--brand-900)]">
                Kelola Pesan &amp; Sambutan Tokoh (VIP Quotes)
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                Kutipan resmi dari para tokoh bangsa yang ditampilkan di seksi Sambutan Tokoh beranda.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const newId = `tokoh_${Date.now()}`;
                setTokohForm([
                  ...tokohForm,
                  {
                    id: newId,
                    name: "Nama Tokoh Baru",
                    title: "Jabatan Tokoh",
                    organization: "Instansi / Lembaga",
                    badge: "Pesan Inspiratif",
                    quote: "Kutipan sambutan atau apresiasi tokoh terhadap SMKN 3 Yogyakarta...",
                    image: "/media/school/staff-331f777f37.webp",
                  },
                ]);
              }}
              className="admin-btn-secondary shrink-0"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Tambah Tokoh Baru</span>
            </button>
          </div>

          <div className="space-y-5">
            {tokohForm.map((tokoh, idx) => (
              <div key={tokoh.id} className="admin-subcard p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
                  <span className="text-[12.5px] font-semibold text-[var(--brand-ink)]">
                    Tokoh #{idx + 1}
                  </span>

                  {tokohForm.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Hapus kutipan ${tokoh.name}?`)) {
                          setTokohForm(tokohForm.filter((_, i) => i !== idx));
                        }
                      }}
                      className="text-[12.5px] text-[#B91C1C] hover:underline flex items-center gap-1 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="admin-label">Nama Lengkap Tokoh</label>
                    <input
                      type="text"
                      required
                      value={tokoh.name}
                      onChange={(e) => {
                        const next = [...tokohForm];
                        next[idx].name = e.target.value;
                        setTokohForm(next);
                      }}
                      className="admin-input font-semibold bg-white"
                    />
                  </div>

                  <div>
                    <label className="admin-label">Lencana / Kategori (Contoh: Amanat Pemimpin DIY)</label>
                    <input
                      type="text"
                      required
                      value={tokoh.badge}
                      onChange={(e) => {
                        const next = [...tokohForm];
                        next[idx].badge = e.target.value;
                        setTokohForm(next);
                      }}
                      className="admin-input bg-white"
                    />
                  </div>

                  <div>
                    <label className="admin-label">Jabatan Resmi</label>
                    <input
                      type="text"
                      required
                      value={tokoh.title}
                      onChange={(e) => {
                        const next = [...tokohForm];
                        next[idx].title = e.target.value;
                        setTokohForm(next);
                      }}
                      className="admin-input bg-white"
                    />
                  </div>

                  <div>
                    <label className="admin-label">Instansi / Organisasi</label>
                    <input
                      type="text"
                      required
                      value={tokoh.organization}
                      onChange={(e) => {
                        const next = [...tokohForm];
                        next[idx].organization = e.target.value;
                        setTokohForm(next);
                      }}
                      className="admin-input bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-label">Isi Pesan / Kutipan Sambutan</label>
                  <textarea
                    rows={3}
                    required
                    value={tokoh.quote}
                    onChange={(e) => {
                      const next = [...tokohForm];
                      next[idx].quote = e.target.value;
                      setTokohForm(next);
                    }}
                    className="admin-input bg-white leading-relaxed"
                  />
                </div>

                <ImageUploadInput
                  value={tokoh.image}
                  onChange={(val) => {
                    const next = [...tokohForm];
                    next[idx].image = val;
                    setTokohForm(next);
                  }}
                  label="Foto Tokoh"
                  helperText="Unggah foto profil tokoh (dari file atau URL)"
                />
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[var(--hairline)] flex justify-end">
            <button type="submit" className="admin-btn-primary">
              Simpan Pesan Tokoh
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
