"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Check,
  RotateCcw,
  Video,
  Bot,
  ArrowRight,
  Globe,
  Image as ImageIcon,
  Menu,
  Eye,
  EyeOff,
  Search,
} from "lucide-react";
import { useCMS } from "@/lib/store";
import { VideoData } from "@/lib/data-initial";
import { FacebookIcon, TwitterIcon, InstagramIcon, YoutubeIcon } from "@/components/ui/SocialIcons";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface NavMenuItem {
  id: string;
  label: string;
  href: string;
  isVisible: boolean;
  order: number;
}

const DEFAULT_NAV_MENUS: NavMenuItem[] = [
  { id: "home", label: "Beranda", href: "/", isVisible: true, order: 1 },
  { id: "profile", label: "Profil", href: "/profil", isVisible: true, order: 2 },
  { id: "majors", label: "8 Konsentrasi Keahlian", href: "/program-keahlian", isVisible: true, order: 3 },
  { id: "news", label: "Kabar & Berita", href: "/kabar", isVisible: true, order: 4 },
  { id: "career", label: "Bursa Kerja (BKK)", href: "/karir", isVisible: true, order: 5 },
  { id: "services", label: "Portal Layanan", href: "/layanan", isVisible: true, order: 6 },
  { id: "quiz", label: "Kuis Rekomendasi Jurusan", href: "/kuis-jurusan", isVisible: true, order: 7 },
];

export default function AdminPengaturanPage() {
  const {
    schoolInfo,
    socialLinks,
    activeVideoId,
    videos,
    navLinks: cmsNavLinks,
    updatedAt: cmsUpdatedAt,
    updateSchoolInfo,
    updateSocialLinks,
    updateNavLinks,
    setActiveVideoId,
    updateVideos,
    resetToDefaults,
  } = useCMS();

  const syncedAtRef = useRef<number>(-1);

  const [form, setForm] = useState({
    name: schoolInfo.name,
    motto: schoolInfo.motto,
    phone: schoolInfo.phone,
    fax: schoolInfo.fax,
    email: schoolInfo.email,
    address: schoolInfo.address,
    headmaster: schoolInfo.headmaster,
    logoUrl: "/media/school/logo.webp",
    faviconUrl: "/favicon.ico",
    mendengarUrl: schoolInfo.mendengarUrl || "https://kamimendengar.skagata.sch.id/",
    metaTitle: "SMK Negeri 3 Yogyakarta | STM 2 Jetis Unggul & Berkarakter",
    metaDescription: "Website resmi SMK Negeri 3 Yogyakarta (STM 2 Jetis). Konsisten mencetak teknisi unggul berstandar industri dengan 8 konsentrasi keahlian.",
    metaKeywords: "SMK Negeri 3 Yogyakarta, STM 2 Jetis, SMKN 3 Jogja, SMK Vokasi Yogyakarta, Sekolah Kejuruan Teknik",
  });

  const [socials, setSocials] = useState({
    facebook: socialLinks.facebook,
    twitter: socialLinks.twitter,
    instagram: socialLinks.instagram,
    youtube: socialLinks.youtube,
    email: socialLinks.email,
  });

  const [navMenus, setNavMenus] = useState<NavMenuItem[]>(DEFAULT_NAV_MENUS);
  const [savedMessage, setSavedMessage] = useState(false);
  const [videoForm, setVideoForm] = useState<VideoData>({
    id: "",
    title: "",
    subtitle: "",
    speaker: "",
    description: "",
    icon: "Play",
    color: "text-emerald-400 bg-emerald-500/20",
  });
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const videoFormRef = useRef<HTMLFormElement>(null);

  // Load database settings on mount
  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((res) => {
        if (res.status === "success" && res.data) {
          const d = res.data;
          setForm((prev) => ({
            ...prev,
            name: d.schoolName || prev.name,
            motto: d.tagline || prev.motto,
            phone: d.phone || prev.phone,
            email: d.email || prev.email,
            address: d.address || prev.address,
            headmaster: d.headmaster || prev.headmaster,
            logoUrl: d.logoUrl || prev.logoUrl,
            faviconUrl: d.faviconUrl || prev.faviconUrl,
            metaTitle: d.metaTitle || prev.metaTitle,
            metaDescription: d.metaDescription || prev.metaDescription,
            metaKeywords: d.metaKeywords || prev.metaKeywords,
          }));

          setSocials({
            facebook: d.socialFacebook || socialLinks.facebook,
            twitter: d.socialTwitter || socialLinks.twitter,
            instagram: d.socialInstagram || socialLinks.instagram,
            youtube: d.socialYoutube || socialLinks.youtube,
            email: d.email || socialLinks.email,
          });

          if (d.navLinks) {
            try {
              const parsed = JSON.parse(d.navLinks);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setNavMenus(parsed);
              }
            } catch {}
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (cmsNavLinks && Array.isArray(cmsNavLinks) && cmsNavLinks.length > 0) {
      setNavMenus(cmsNavLinks);
    }
  }, [cmsNavLinks]);

  useEffect(() => {
    const ver = Number(cmsUpdatedAt) || 0;
    if (ver > 0 && ver !== syncedAtRef.current) {
      syncedAtRef.current = ver;
      setForm((prev) => ({
        ...prev,
        name: schoolInfo.name || prev.name,
        motto: schoolInfo.motto || prev.motto,
        phone: schoolInfo.phone || prev.phone,
        fax: schoolInfo.fax || prev.fax,
        email: schoolInfo.email || prev.email,
        address: schoolInfo.address || prev.address,
        headmaster: schoolInfo.headmaster || prev.headmaster,
        logoUrl: schoolInfo.logoUrl || prev.logoUrl,
        faviconUrl: schoolInfo.faviconUrl || prev.faviconUrl,
        mendengarUrl: schoolInfo.mendengarUrl || prev.mendengarUrl,
      }));
      setSocials(socialLinks);
    }
  }, [cmsUpdatedAt, schoolInfo, socialLinks]);

  const resetVideoForm = () => {
    setVideoForm({
      id: "",
      title: "",
      subtitle: "",
      speaker: "",
      description: "",
      icon: "Play",
      color: "text-emerald-400 bg-emerald-500/20",
    });
    setEditingVideoId(null);
  };

  const saveVideo = (event: React.FormEvent) => {
    event.preventDefault();
    const id = editingVideoId || videoForm.id.trim() || `video-${Date.now()}`;
    const payload = { ...videoForm, id };
    updateVideos(
      editingVideoId
        ? videos.map((video) => (video.id === editingVideoId ? payload : video))
        : [...videos, payload]
    );
    if (!activeVideoId) setActiveVideoId(id);
    resetVideoForm();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Update client CMS store
    updateSchoolInfo({
      name: form.name,
      motto: form.motto,
      phone: form.phone,
      fax: form.fax,
      email: form.email,
      address: form.address,
      headmaster: form.headmaster,
      logoUrl: form.logoUrl,
      faviconUrl: form.faviconUrl,
      mendengarUrl: form.mendengarUrl,
    });
    updateSocialLinks(socials);
    updateNavLinks(navMenus);

    // 2. Persist to server SiteSetting model in PostgreSQL
    try {
      await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolName: form.name,
          tagline: form.motto,
          phone: form.phone,
          email: form.email,
          address: form.address,
          headmaster: form.headmaster,
          logoUrl: form.logoUrl,
          faviconUrl: form.faviconUrl,
          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
          metaKeywords: form.metaKeywords,
          socialFacebook: socials.facebook,
          socialTwitter: socials.twitter,
          socialInstagram: socials.instagram,
          socialYoutube: socials.youtube,
          mendengarUrl: form.mendengarUrl,
          activeVideoId,
          navLinks: navMenus,
        }),
      });
    } catch (err) {
      console.warn("Failed to persist settings to server API:", err);
    }

    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  const handleReset = () => {
    if (confirm("Reset seluruh data konten ke data otentik awal SMKN 3 Yogyakarta?")) {
      resetToDefaults();
      alert("Konten berhasil di-reset ke data asli sekolah.");
    }
  };

  const toggleNavVisibility = (id: string) => {
    setNavMenus((prev) => {
      const updated = prev.map((item) => (item.id === id ? { ...item, isVisible: !item.isVisible } : item));
      updateNavLinks(updated);
      return updated;
    });
  };

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow="Konfigurasi & identitas sistem"
        title="Pengaturan Situs & Konten Global"
        description="Konfigurasi identitas sekolah, branding logo, SEO meta tags, navigasi menu, media sosial resmi, dan video cinema aktif."
        actions={
          <button type="button" onClick={handleReset} className="admin-btn-danger">
            <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
            <span>Reset Data Default</span>
          </button>
        }
      />

      {savedMessage && (
        <div className="p-4 rounded-2xl bg-[var(--brand-50)] border border-[var(--brand-600)]/25 text-[var(--brand-900)] text-[13px] font-medium flex items-center gap-2.5">
          <Check className="w-4 h-4 text-[var(--brand-ink)] shrink-0" strokeWidth={1.75} />
          <span>Pengaturan situs dan navigasi berhasil disimpan ke database produksi.</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Main Settings Form */}
        <div className="lg:col-span-8 min-w-0 space-y-6">
          <form onSubmit={handleSave} className="space-y-6">
            {/* Section 1: Identitas & Logo */}
            <div className="admin-card p-6 sm:p-8 space-y-5">
              <h2 className="text-[17px] font-semibold text-[var(--brand-900)] pb-3 border-b border-[var(--hairline)] flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-[var(--brand-ink)]" strokeWidth={1.5} />
                <span>Identitas Sekolah &amp; Branding</span>
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label">Nama Resmi Sekolah</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label">Nama Kepala Sekolah</label>
                  <input
                    type="text"
                    required
                    value={form.headmaster}
                    onChange={(e) => setForm({ ...form, headmaster: e.target.value })}
                    className="admin-input"
                  />
                </div>
              </div>

              <div>
                <label className="admin-label">Tagline &amp; Motto Sekolah</label>
                <input
                  type="text"
                  required
                  value={form.motto}
                  onChange={(e) => setForm({ ...form, motto: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <ImageUploadInput
                  label="Logo Resmi Sekolah"
                  value={form.logoUrl}
                  onChange={(url) => setForm({ ...form, logoUrl: url })}
                  placeholder="/media/school/logo.webp atau unggah dari penyimpanan komputer"
                  helperText="Format: WebP, PNG, SVG (transparan disarankan). Digunakan pada header & navbar."
                  presets={[
                    { label: "Logo Skagata Asli (WebP)", url: "/media/school/logo.webp" },
                    { label: "Logo Skagata Compact (480px)", url: "/media/school/logo-480.webp" },
                  ]}
                />

                <ImageUploadInput
                  label="Favicon Website"
                  value={form.faviconUrl}
                  onChange={(url) => setForm({ ...form, faviconUrl: url })}
                  placeholder="/favicon.ico atau unggah dari penyimpanan komputer"
                  helperText="Format: ICO atau PNG 32x32 / 64x64 piksel untuk tab browser."
                  presets={[
                    { label: "Favicon Skagata Asli", url: "/favicon.ico" },
                  ]}
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="admin-label">Nomor Telepon</label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="admin-input tabular-nums"
                  />
                </div>

                <div>
                  <label className="admin-label">Nomor Fax</label>
                  <input
                    type="text"
                    value={form.fax}
                    onChange={(e) => setForm({ ...form, fax: e.target.value })}
                    className="admin-input tabular-nums"
                  />
                </div>

                <div>
                  <label className="admin-label">Alamat Email Resmi</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="admin-input"
                  />
                </div>
              </div>

              <div>
                <label className="admin-label">Alamat Kampus</label>
                <textarea
                  rows={2}
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div className="pt-4 border-t border-[var(--hairline)]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="admin-label mb-0">
                    URL Tautan &quot;Skagata Mendengar&quot; (WBS / Saluran Aspirasi &amp; Pengaduan)
                  </label>
                  <a
                    href={form.mendengarUrl || "https://kamimendengar.skagata.sch.id/"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[12px] text-[var(--brand-ink)] hover:underline font-semibold inline-flex items-center gap-1"
                  >
                    <span>Uji Buka Tautan</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                </div>
                <input
                  type="url"
                  required
                  value={form.mendengarUrl || ""}
                  onChange={(e) => setForm({ ...form, mendengarUrl: e.target.value })}
                  placeholder="https://kamimendengar.skagata.sch.id/"
                  className="admin-input"
                />
                <p className="text-[12px] text-[var(--text-secondary)] mt-1.5">
                  Tautan ini otomatis tersinkronisasi ke tombol oranye di Hero Beranda, Topbar, Navbar, Drawer HP, Footer, dan Layanan Publik.
                </p>
              </div>
            </div>

            {/* Section 2: SEO Meta Defaults */}
            <div className="admin-card p-6 sm:p-8 space-y-5">
              <h2 className="text-[17px] font-semibold text-[var(--brand-900)] pb-3 border-b border-[var(--hairline)] flex items-center gap-2.5">
                <Search className="w-4 h-4 text-[var(--brand-ink)]" strokeWidth={1.5} />
                <span>SEO &amp; Meta Tags Penelusuran Mesin Pencari</span>
              </h2>

              <div>
                <label className="admin-label">Default Meta Title</label>
                <input
                  type="text"
                  required
                  value={form.metaTitle}
                  onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Default Meta Description</label>
                <textarea
                  rows={2}
                  required
                  value={form.metaDescription}
                  onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Kata Kunci Penelusuran (Keywords)</label>
                <input
                  type="text"
                  required
                  value={form.metaKeywords}
                  onChange={(e) => setForm({ ...form, metaKeywords: e.target.value })}
                  className="admin-input"
                />
              </div>
            </div>

            {/* Section 3: Navigation Menu Visibility */}
            <div className="admin-card p-6 sm:p-8 space-y-5">
              <h2 className="text-[17px] font-semibold text-[var(--brand-900)] pb-3 border-b border-[var(--hairline)] flex items-center gap-2.5">
                <Menu className="w-4 h-4 text-[var(--brand-ink)]" strokeWidth={1.5} />
                <span>Visibilitas Menu Navigasi Website</span>
              </h2>

              <div className="space-y-2.5">
                {navMenus.map((item, index) => (
                  <div
                    key={item.id}
                    className="admin-subcard flex items-center justify-between gap-3 p-3.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-[var(--surface)] border border-[var(--hairline)] text-[var(--brand-900)] font-semibold tabular-nums flex items-center justify-center text-[12px] shrink-0">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="font-semibold text-[14px] text-[var(--brand-900)] block truncate">
                          {item.label}
                        </span>
                        <span className="text-[12px] text-[var(--text-secondary)] block truncate">
                          {item.href}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleNavVisibility(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 min-h-[34px] rounded-full font-semibold text-[12px] transition shrink-0 ${
                        item.isVisible
                          ? "bg-[var(--brand-50)] text-[var(--brand-ink)] border border-[var(--brand-600)]/25"
                          : "bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--hairline-strong)]"
                      }`}
                    >
                      {item.isVisible ? (
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                      )}
                      <span>{item.isVisible ? "Aktif di Navbar" : "Disembunyikan"}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: 5 Official Social Media Links */}
            <div className="admin-card p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--hairline)]">
                <h2 className="text-[17px] font-semibold text-[var(--brand-900)]">
                  5 Kanal Media Sosial Resmi Sekolah
                </h2>
                <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Tampil di footer &amp; portal layanan
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label flex items-center gap-1.5">
                    <FacebookIcon className="w-3.5 h-3.5 text-[var(--brand-ink)]" />
                    <span>Facebook URL</span>
                  </label>
                  <input
                    type="url"
                    value={socials.facebook}
                    onChange={(e) => setSocials({ ...socials, facebook: e.target.value })}
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label flex items-center gap-1.5">
                    <TwitterIcon className="w-3.5 h-3.5 text-[var(--brand-ink)]" />
                    <span>Twitter / X URL</span>
                  </label>
                  <input
                    type="url"
                    value={socials.twitter}
                    onChange={(e) => setSocials({ ...socials, twitter: e.target.value })}
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label flex items-center gap-1.5">
                    <InstagramIcon className="w-3.5 h-3.5 text-[var(--brand-ink)]" />
                    <span>Instagram URL</span>
                  </label>
                  <input
                    type="url"
                    value={socials.instagram}
                    onChange={(e) => setSocials({ ...socials, instagram: e.target.value })}
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label flex items-center gap-1.5">
                    <YoutubeIcon className="w-3.5 h-3.5 text-[var(--brand-ink)]" />
                    <span>YouTube Channel URL</span>
                  </label>
                  <input
                    type="url"
                    value={socials.youtube}
                    onChange={(e) => setSocials({ ...socials, youtube: e.target.value })}
                    className="admin-input"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="admin-btn-primary">
                <Check className="w-4 h-4" strokeWidth={1.75} />
                <span>Simpan Seluruh Pengaturan Situs</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: AI Assistant & Cinema Controller */}
        <div className="lg:col-span-4 min-w-0 space-y-6">
          {/* AI Chatbot Card */}
          <div className="admin-card p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[var(--brand-700)]">
              <Bot className="w-5 h-5" strokeWidth={1.5} />
              <h3 className="text-[16px] font-semibold text-[var(--brand-900)]">
                AI Assistant (Skagata Bot)
              </h3>
            </div>
            <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
              Konfigurasi API Key Google AI Studio (Gemini), model AI, gaya bahasa bot, dan kuis rekomendasi jurusan.
            </p>
            <Link
              href="/admin/ai-chatbot"
              className="admin-btn-primary w-full justify-between"
            >
              <span>Kelola AI &amp; Kuis Jurusan</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>

          {/* Media Management Quick Link Card */}
          <div className="admin-card p-6 space-y-3">
            <div className="flex items-center gap-2 text-[var(--brand-900)] font-semibold text-[15px]">
              <ImageIcon className="w-4 h-4 text-[var(--brand-ink)]" strokeWidth={1.5} />
              <span>Media &amp; Galeri Storage</span>
            </div>
            <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
              Kelola dan unggah gambar logo, kepala sekolah, fasilitas, dan banner dengan kompresi WebP otomatis.
            </p>
            <Link
              href="/admin/media"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--brand-ink)] hover:underline pt-1"
            >
              <span>Buka Galeri Media</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>

          {/* Video Cinema Controller */}
          <div className="admin-card p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Video className="w-4 h-4 text-[var(--brand-ink)]" strokeWidth={1.5} />
              <h3 className="text-[16px] font-semibold text-[var(--brand-900)]">
                Pemutar Skagata Cinema
              </h3>
            </div>

            <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
              Pilih video default yang langsung dimainkan saat pengunjung membuka halaman beranda:
            </p>

            <div className="space-y-2">
              {videos.map((vid) => {
                const isActive = activeVideoId === vid.id;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setActiveVideoId(vid.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-2xl border transition flex items-center justify-between gap-2 text-[13px] ${
                      isActive
                        ? "bg-[var(--brand-50)] border-[var(--brand-600)] text-[var(--brand-900)] font-semibold"
                        : "bg-[var(--surface-secondary)] border-[var(--hairline)] text-[var(--text)] hover:border-[var(--hairline-strong)]"
                    }`}
                  >
                    <span className="truncate">{vid.title}</span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--brand-ink)] shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={2} />
                        <span>Aktif</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <form ref={videoFormRef} onSubmit={saveVideo} className="scroll-mt-24 border-t border-[var(--hairline)] pt-4 space-y-3">
              <p className="font-semibold text-[14px] text-[var(--brand-900)]">
                {editingVideoId ? "Edit video" : "Tambah video"}
              </p>
              <input
                required
                value={videoForm.id}
                disabled={!!editingVideoId}
                onChange={(e) => setVideoForm({ ...videoForm, id: e.target.value })}
                placeholder="ID YouTube (contoh: tJhzVg7Nq4g)"
                className="admin-input disabled:opacity-60"
              />
              <input
                required
                value={videoForm.title}
                onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                placeholder="Judul video"
                className="admin-input"
              />
              <input
                value={videoForm.subtitle}
                onChange={(e) => setVideoForm({ ...videoForm, subtitle: e.target.value })}
                placeholder="Subjudul"
                className="admin-input"
              />
              <textarea
                required
                rows={2}
                value={videoForm.description}
                onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                placeholder="Deskripsi video"
                className="admin-input"
              />
              <div className="flex gap-2">
                <button type="submit" className="admin-btn-primary flex-1">
                  {editingVideoId ? "Simpan Video" : "Tambah Video"}
                </button>
                {editingVideoId && (
                  <button
                    type="button"
                    onClick={resetVideoForm}
                    className="admin-btn-secondary"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-1.5 pt-2 border-t border-[var(--hairline)]">
              {videos.map((video) => (
                <div
                  key={`${video.id}-actions`}
                  className="flex items-center gap-2 py-1 text-[12px]"
                >
                  <span className="truncate flex-1 text-[var(--text-secondary)]">{video.id}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingVideoId(video.id);
                      setVideoForm(video);
                      requestAnimationFrame(() => {
                        videoFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                      });
                    }}
                    className="px-2.5 py-1 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--sage-100)] text-[var(--brand-900)] font-medium transition"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (videos.length > 1 && confirm("Hapus video ini?")) {
                        updateVideos(videos.filter((item) => item.id !== video.id));
                        if (activeVideoId === video.id) {
                          setActiveVideoId(videos.find((item) => item.id !== video.id)?.id || "");
                        }
                      }
                    }}
                    className="px-2.5 py-1 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] font-medium transition"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
