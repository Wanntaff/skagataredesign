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
import {
  VideoData,
  NavMenuItem,
  SCHOOL_INFO,
  SCHOOL_META_DEFAULTS,
  INITIAL_SOCIAL_LINKS,
  mergeNavMenuDefaults,
} from "@/lib/data-initial";
import { FacebookIcon, TwitterIcon, InstagramIcon, YoutubeIcon } from "@/components/ui/SocialIcons";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function AdminPengaturanPage() {
  const {
    schoolInfo,
    socialLinks,
    activeVideoId,
    videos,
    navLinks: cmsNavLinks,
    metaTitle: cmsMetaTitle,
    metaDescription: cmsMetaDescription,
    metaKeywords: cmsMetaKeywords,
    updatedAt: cmsUpdatedAt,
    updateNavLinks,
    updateSiteSettings,
    setActiveVideoId,
    updateVideos,
    resetToDefaults,
  } = useCMS();

  const syncedAtRef = useRef<number>(-1);
  const isDirtyRef = useRef<boolean>(false);

  const [form, setForm] = useState({
    name: schoolInfo.name,
    motto: schoolInfo.motto,
    phone: schoolInfo.phone,
    fax: schoolInfo.fax,
    email: schoolInfo.email,
    address: schoolInfo.address,
    mapsUrl: schoolInfo.mapsUrl || SCHOOL_INFO.mapsUrl,
    headmaster: schoolInfo.headmaster,
    logoUrl: schoolInfo.logoUrl || "/media/school/logo.webp",
    faviconUrl: schoolInfo.faviconUrl || "/favicon.ico",
    mendengarUrl: schoolInfo.mendengarUrl || "https://kamimendengar.skagata.sch.id/",
    metaTitle: cmsMetaTitle || SCHOOL_META_DEFAULTS.metaTitle,
    metaDescription: cmsMetaDescription || SCHOOL_META_DEFAULTS.metaDescription,
    metaKeywords: cmsMetaKeywords || SCHOOL_META_DEFAULTS.metaKeywords,
  });

  const [socials, setSocials] = useState({
    facebook: socialLinks.facebook,
    twitter: socialLinks.twitter,
    instagram: socialLinks.instagram,
    youtube: socialLinks.youtube,
    email: socialLinks.email,
  });

  const [navMenus, setNavMenus] = useState<NavMenuItem[]>(() => mergeNavMenuDefaults(cmsNavLinks));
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
          const rawMail = d.email || socialLinks.email || SCHOOL_INFO.email;
          const mailHref = rawMail.startsWith("mailto:") ? rawMail : `mailto:${rawMail}`;

          if (!isDirtyRef.current) {
            setForm((prev) => ({
              ...prev,
              name: d.schoolName || prev.name,
              motto: d.tagline || prev.motto,
              phone: d.phone || prev.phone,
              fax: d.fax || prev.fax,
              email: d.email || prev.email,
              address: d.address || prev.address,
              mapsUrl: d.mapsUrl || prev.mapsUrl,
              headmaster: d.headmaster || prev.headmaster,
              logoUrl: d.logoUrl || prev.logoUrl,
              faviconUrl: d.faviconUrl || prev.faviconUrl,
              mendengarUrl: d.mendengarUrl || prev.mendengarUrl,
              metaTitle: d.metaTitle || prev.metaTitle,
              metaDescription: d.metaDescription || prev.metaDescription,
              metaKeywords: d.metaKeywords || prev.metaKeywords,
            }));

            setSocials({
              facebook: d.socialFacebook || socialLinks.facebook,
              twitter: d.socialTwitter || socialLinks.twitter,
              instagram: d.socialInstagram || socialLinks.instagram,
              youtube: d.socialYoutube || socialLinks.youtube,
              email: mailHref,
            });
          }

          if (d.navLinks) {
            try {
              const parsed = JSON.parse(d.navLinks);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setNavMenus(mergeNavMenuDefaults(parsed));
              }
            } catch {}
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (cmsNavLinks && Array.isArray(cmsNavLinks) && cmsNavLinks.length > 0) {
      setNavMenus(mergeNavMenuDefaults(cmsNavLinks));
    }
  }, [cmsNavLinks]);

  useEffect(() => {
    const ver = Number(cmsUpdatedAt) || 0;
    if (ver > 0 && ver !== syncedAtRef.current) {
      syncedAtRef.current = ver;
      if (isDirtyRef.current) return;
      setForm((prev) => ({
        ...prev,
        name: schoolInfo.name || prev.name,
        motto: schoolInfo.motto || prev.motto,
        phone: schoolInfo.phone || prev.phone,
        fax: schoolInfo.fax || prev.fax,
        email: schoolInfo.email || prev.email,
        address: schoolInfo.address || prev.address,
        mapsUrl: schoolInfo.mapsUrl || prev.mapsUrl,
        headmaster: schoolInfo.headmaster || prev.headmaster,
        logoUrl: schoolInfo.logoUrl || prev.logoUrl,
        faviconUrl: schoolInfo.faviconUrl || prev.faviconUrl,
        mendengarUrl: schoolInfo.mendengarUrl || prev.mendengarUrl,
        metaTitle: cmsMetaTitle || prev.metaTitle,
        metaDescription: cmsMetaDescription || prev.metaDescription,
        metaKeywords: cmsMetaKeywords || prev.metaKeywords,
      }));
      setSocials(socialLinks);
    }
  }, [cmsUpdatedAt, schoolInfo, socialLinks, cmsMetaTitle, cmsMetaDescription, cmsMetaKeywords]);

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

    const cleanMailHref = form.email.startsWith("mailto:")
      ? form.email
      : `mailto:${form.email}`;
    const syncedSocials = { ...socials, email: cleanMailHref };
    const normalizedMenus = mergeNavMenuDefaults(navMenus);

    // 1. Update client CMS store atomically (server persisted via /api/admin/settings below)
    updateSiteSettings(
      {
        schoolInfo: {
          name: form.name,
          motto: form.motto,
          phone: form.phone,
          fax: form.fax,
          email: form.email,
          address: form.address,
          mapsUrl: form.mapsUrl,
          headmaster: form.headmaster,
          logoUrl: form.logoUrl,
          faviconUrl: form.faviconUrl,
          mendengarUrl: form.mendengarUrl,
        },
        socialLinks: syncedSocials,
        navLinks: normalizedMenus,
        metaTitle: form.metaTitle,
        metaDescription: form.metaDescription,
        metaKeywords: form.metaKeywords,
      },
      { syncServer: false }
    );
    setSocials(syncedSocials);

    // 2. Persist to server SiteSetting & unified CMS store
    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolName: form.name,
          tagline: form.motto,
          phone: form.phone,
          fax: form.fax,
          email: form.email,
          address: form.address,
          mapsUrl: form.mapsUrl,
          headmaster: form.headmaster,
          logoUrl: form.logoUrl,
          faviconUrl: form.faviconUrl,
          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
          metaKeywords: form.metaKeywords,
          socialFacebook: syncedSocials.facebook,
          socialTwitter: syncedSocials.twitter,
          socialInstagram: syncedSocials.instagram,
          socialYoutube: syncedSocials.youtube,
          mendengarUrl: form.mendengarUrl,
          activeVideoId,
          navLinks: normalizedMenus,
        }),
      });
      if (response.ok) {
        isDirtyRef.current = false;
      }
    } catch (err) {
      console.warn("Failed to persist settings to server API:", err);
    }

    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  const handleReset = async () => {
    if (confirm("Reset seluruh data konten ke data otentik awal SMKN 3 Yogyakarta?")) {
      isDirtyRef.current = false;
      resetToDefaults();
      setForm({
        name: SCHOOL_INFO.name,
        motto: SCHOOL_INFO.motto,
        phone: SCHOOL_INFO.phone,
        fax: SCHOOL_INFO.fax,
        email: SCHOOL_INFO.email,
        address: SCHOOL_INFO.address,
        mapsUrl: SCHOOL_INFO.mapsUrl,
        headmaster: SCHOOL_INFO.headmaster,
        logoUrl: SCHOOL_INFO.logoUrl || "/media/school/logo.webp",
        faviconUrl: SCHOOL_INFO.faviconUrl || "/favicon.ico",
        mendengarUrl: SCHOOL_INFO.mendengarUrl || "https://kamimendengar.skagata.sch.id/",
        metaTitle: SCHOOL_META_DEFAULTS.metaTitle,
        metaDescription: SCHOOL_META_DEFAULTS.metaDescription,
        metaKeywords: SCHOOL_META_DEFAULTS.metaKeywords,
      });
      setSocials(INITIAL_SOCIAL_LINKS);
      setNavMenus(mergeNavMenuDefaults(null));
      try {
        await fetch("/api/admin/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            schoolName: SCHOOL_INFO.name,
            tagline: SCHOOL_INFO.motto,
            phone: SCHOOL_INFO.phone,
            fax: SCHOOL_INFO.fax,
            email: SCHOOL_INFO.email,
            address: SCHOOL_INFO.address,
            mapsUrl: SCHOOL_INFO.mapsUrl,
            headmaster: SCHOOL_INFO.headmaster,
            logoUrl: SCHOOL_INFO.logoUrl,
            faviconUrl: SCHOOL_INFO.faviconUrl,
            mendengarUrl: SCHOOL_INFO.mendengarUrl,
            metaTitle: SCHOOL_META_DEFAULTS.metaTitle,
            metaDescription: SCHOOL_META_DEFAULTS.metaDescription,
            metaKeywords: SCHOOL_META_DEFAULTS.metaKeywords,
            socialFacebook: INITIAL_SOCIAL_LINKS.facebook,
            socialTwitter: INITIAL_SOCIAL_LINKS.twitter,
            socialInstagram: INITIAL_SOCIAL_LINKS.instagram,
            socialYoutube: INITIAL_SOCIAL_LINKS.youtube,
            activeVideoId: "tJhzVg7Nq4g",
            navLinks: mergeNavMenuDefaults(null),
          }),
        });
      } catch {}
      alert("Konten berhasil di-reset ke data asli sekolah.");
    }
  };

  const toggleNavVisibility = (id: string) => {
    const updated = navMenus.map((item) =>
      item.id === id ? { ...item, isVisible: !item.isVisible } : item
    );
    setNavMenus(updated);
    updateNavLinks(updated);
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
          <form onChange={() => { isDirtyRef.current = true; }} onSubmit={handleSave} className="space-y-6">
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
                  onChange={(url) => {
                    isDirtyRef.current = true;
                    setForm({ ...form, logoUrl: url });
                  }}
                  placeholder="/media/school/logo.webp"
                  helperText="Format: WebP, PNG, atau SVG. Digunakan pada navbar utama & drawer HP."
                  previewFit="contain"
                  presets={[
                    { label: "Logo Skagata Asli (WebP)", url: "/media/school/logo.webp" },
                    { label: "Logo Skagata Compact (480px)", url: "/media/school/logo-480.webp" },
                  ]}
                />

                <ImageUploadInput
                  label="Favicon Website"
                  value={form.faviconUrl}
                  onChange={(url) => {
                    isDirtyRef.current = true;
                    setForm({ ...form, faviconUrl: url });
                  }}
                  placeholder="/favicon.ico"
                  helperText="Format: ICO atau PNG 32x32 / 64x64 piksel untuk tab browser."
                  previewFit="contain"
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

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="admin-label mb-0">Tautan Peta Kampus (Google Maps)</label>
                  <a
                    href={form.mapsUrl || SCHOOL_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[12px] text-[var(--brand-ink)] hover:underline font-semibold inline-flex items-center gap-1"
                  >
                    <span>Uji Buka Peta</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                </div>
                <input
                  type="url"
                  required
                  value={form.mapsUrl}
                  onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
                  placeholder={SCHOOL_INFO.mapsUrl}
                  className="admin-input"
                />
                <p className="text-[12px] text-[var(--text-secondary)] mt-1.5">
                  Terhubung ke tautan &quot;Lihat peta kampus&quot; di Footer website publik.
                </p>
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
                  Tautan ini tersinkronisasi ke menu Layanan (Navbar &amp; Drawer HP), halaman Layanan Publik, dan Footer.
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
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--hairline)]">
                <h2 className="text-[17px] font-semibold text-[var(--brand-900)] flex items-center gap-2.5">
                  <Menu className="w-4 h-4 text-[var(--brand-ink)]" strokeWidth={1.5} />
                  <span>Visibilitas Menu Navigasi Website</span>
                </h2>
                <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Navbar desktop &amp; menu HP
                </span>
              </div>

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

            {/* Section 4: Official Social Media Links */}
            <div className="admin-card p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--hairline)]">
                <h2 className="text-[17px] font-semibold text-[var(--brand-900)]">
                  Kanal Media Sosial Resmi Sekolah
                </h2>
                <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Tampil di Footer (ikon email memakai Alamat Email Resmi)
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
              Pilih video aktif untuk pemutar Skagata Cinema dan tombol Putar video profil di halaman beranda:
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
