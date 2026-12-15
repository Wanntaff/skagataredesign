"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  Image as ImageIcon,
  Link as LinkIcon,
  Trash2,
  Check,
  FolderOpen,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

interface MediaLibraryItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  size: number;
  category: string;
  alt?: string | null;
}

interface ImageUploadInputProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  required?: boolean;
  placeholder?: string;
  helperText?: string;
  presets?: { label: string; url: string }[];
  previewFit?: "cover" | "contain";
}

export default function ImageUploadInput({
  label = "Foto / Gambar",
  value,
  onChange,
  required = false,
  placeholder = "https://... atau unggah dari penyimpanan",
  helperText = "Format didukung: WebP, PNG, JPG, GIF, SVG. Maksimal 5 MB.",
  presets,
  previewFit = "cover",
}: ImageUploadInputProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "gallery" | "url">("upload");
  const [urlInput, setUrlInput] = useState(value || "");
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Media Library state
  const [mediaItems, setMediaItems] = useState<MediaLibraryItem[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [gallerySearch, setGallerySearch] = useState("");

  useEffect(() => {
    setUrlInput(value || "");
  }, [value]);

  const loadMediaLibrary = async () => {
    setLoadingMedia(true);
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      if (data.status === "success" && Array.isArray(data.data)) {
        setMediaItems(data.data);
      }
    } catch (err) {
      console.warn("Failed to load media library:", err);
    } finally {
      setLoadingMedia(false);
    }
  };

  const handleTabChange = (tab: "upload" | "gallery" | "url") => {
    setActiveTab(tab);
    if (tab === "gallery" && mediaItems.length === 0) {
      loadMediaLibrary();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Harap pilih file gambar yang valid (WebP, PNG, JPG, atau GIF).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran file melebihi batas 5MB. Silakan pilih gambar yang lebih ringan.");
      return;
    }

    setIsUploading(true);
    setFileName(file.name);

    try {
      // 1. Try uploading to server Media Storage (/api/admin/media)
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", "general");
      formData.append("alt", file.name);
      formData.append("usageContext", label);

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (data.status === "success" && data.data?.url) {
          onChange(data.data.url);
          setUrlInput(data.data.url);
          setIsUploading(false);
          return;
        }
      }

      // 2. Fallback to FileReader data URL if server storage returns non-success
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          onChange(result);
          setUrlInput(result);
        }
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      // Fallback
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          onChange(result);
          setUrlInput(result);
        }
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyUrl = () => {
    if (urlInput.trim()) {
      onChange(urlInput.trim());
      setFileName("");
    }
  };

  const handleSelectFromGallery = (item: MediaLibraryItem) => {
    onChange(item.url);
    setUrlInput(item.url);
    setFileName(item.originalName || item.filename);
  };

  const handleClear = () => {
    onChange("");
    setUrlInput("");
    setFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const defaultPresets = presets || [
    {
      label: "Logo Resmi SKAGATA",
      url: "/media/school/logo.webp",
    },
    {
      label: "Foto Kepala Sekolah",
      url: "/media/school/staff-331f777f37.webp",
    },
    {
      label: "Gerbang STM 2 Jetis",
      url: "/media/school/gerbang.webp",
    },
    {
      label: "Video Profil Utama",
      url: "/media/school/video-profil.webp",
    },
    {
      label: "Studio Skagata TV",
      url: "/media/school/bp-cover.webp",
    },
    {
      label: "Lab Jaringan TJKT",
      url: "/media/school/tjkt-cover.webp",
    },
  ];

  const filteredGallery = mediaItems.filter((item) => {
    if (!gallerySearch) return true;
    const q = gallerySearch.toLowerCase();
    return (
      item.filename.toLowerCase().includes(q) ||
      item.originalName.toLowerCase().includes(q) ||
      (item.alt && item.alt.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-2.5 min-w-0">
      <div className="flex flex-col gap-2 min-w-0">
        <label className="text-[13px] font-semibold text-[var(--brand-900)] flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-[var(--brand-600)] shrink-0" strokeWidth={1.5} />
          <span className="truncate">{label}</span>
          {required && <span className="text-[#B91C1C] font-semibold">*</span>}
        </label>

        {/* Tab Switcher */}
        <div className="admin-segmented !grid grid-cols-3 w-full max-w-[340px]">
          <button
            type="button"
            onClick={() => handleTabChange("upload")}
            data-active={activeTab === "upload" ? "true" : "false"}
            title="Unggah gambar dari perangkat"
            className="admin-segmented-item !min-h-[30px] !px-2 text-[12px] inline-flex items-center justify-center gap-1.5 min-w-0"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span className="truncate">Unggah</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("gallery")}
            data-active={activeTab === "gallery" ? "true" : "false"}
            title="Pilih dari Galeri Media Server"
            className="admin-segmented-item !min-h-[30px] !px-2 text-[12px] inline-flex items-center justify-center gap-1.5 min-w-0"
          >
            <FolderOpen className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span className="truncate">Galeri</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("url")}
            data-active={activeTab === "url" ? "true" : "false"}
            title="Masukkan tautan URL gambar"
            className="admin-segmented-item !min-h-[30px] !px-2 text-[12px] inline-flex items-center justify-center gap-1.5 min-w-0"
          >
            <LinkIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span className="truncate">URL</span>
          </button>
        </div>
      </div>

      {/* Mode 1: Local File Upload to Server Storage */}
      {activeTab === "upload" && (
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            id={`file-input-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
          />

          <div
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`border border-dashed rounded-[18px] p-5 transition-colors text-center cursor-pointer group ${
              isUploading
                ? "border-[var(--brand-600)] bg-[var(--brand-50)] cursor-wait"
                : "border-[var(--hairline-strong)] hover:border-[var(--brand-600)] bg-[var(--ivory-50)] hover:bg-[var(--brand-50)]/60"
            }`}
          >
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="w-10 h-10 rounded-full bg-white border border-[var(--hairline)] group-hover:border-[var(--brand-600)] text-[var(--text-secondary)] group-hover:text-[var(--brand-600)] flex items-center justify-center transition-colors shadow-[var(--shadow-sm)]">
                {isUploading ? (
                  <RefreshCw className="w-5 h-5 text-[var(--brand-600)] animate-spin" strokeWidth={1.5} />
                ) : (
                  <Upload className="w-5 h-5" strokeWidth={1.5} />
                )}
              </div>
              <div className="text-[var(--brand-900)] font-semibold text-[13px]">
                {isUploading
                  ? "Mengunggah foto ke penyimpanan server..."
                  : "Klik untuk memilih foto dari penyimpanan laptop / HP"}
              </div>
              <p className="text-[12px] text-[var(--text-secondary)]">
                {fileName ? `File terpilih: ${fileName}` : helperText}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Media Storage Gallery Picker */}
      {activeTab === "gallery" && (
        <div className="admin-subcard p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
              <input
                type="text"
                value={gallerySearch}
                onChange={(e) => setGallerySearch(e.target.value)}
                placeholder="Cari foto di galeri..."
                className="admin-input pl-9 !min-h-[36px] text-[12.5px] bg-white"
              />
            </div>
            <button
              type="button"
              onClick={loadMediaLibrary}
              disabled={loadingMedia}
              className="admin-btn-secondary !min-h-[36px] !px-3"
              title="Segarkan galeri"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingMedia ? "animate-spin" : ""}`} strokeWidth={1.5} />
            </button>
          </div>

          {loadingMedia ? (
            <div className="py-6 text-center text-[var(--text-secondary)] text-[13px] flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-[var(--brand-600)]" strokeWidth={1.5} />
              <span>Memuat galeri media...</span>
            </div>
          ) : filteredGallery.length === 0 ? (
            <div className="py-6 text-center text-[var(--text-secondary)] text-[13px]">
              <p>Belum ada foto yang cocok di galeri penyimpanan.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 max-h-48 overflow-y-auto p-1">
              {filteredGallery.map((item) => {
                const isSelected = value === item.url;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectFromGallery(item)}
                    className={`relative aspect-square rounded-[12px] overflow-hidden border-2 transition group text-left ${
                      isSelected
                        ? "border-[var(--brand-600)] ring-2 ring-[var(--brand-600)]/25"
                        : "border-[var(--hairline)] hover:border-[var(--brand-600)]"
                    }`}
                    title={item.originalName || item.filename}
                  >
                    <img
                      src={item.url}
                      alt={item.alt || item.filename}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                    {isSelected && (
                      <div className="absolute inset-0 bg-[var(--brand-600)]/45 flex items-center justify-center text-white">
                        <Check className="w-4 h-4" strokeWidth={2} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Mode 3: Direct URL Input */}
      {activeTab === "url" && (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={placeholder}
            className="admin-input flex-1 text-[13px]"
          />
          <button
            type="button"
            onClick={handleApplyUrl}
            className="admin-btn-primary !min-h-[40px] shrink-0"
          >
            <Check className="w-4 h-4" strokeWidth={1.75} />
            <span>Terapkan</span>
          </button>
        </div>
      )}

      {/* Preset Quick Selection Buttons */}
      <div className="space-y-1.5">
        <span className="text-[12px] font-semibold text-[var(--text-secondary)] block">
          Pilihan cepat aset resmi sekolah
        </span>
        <div className="flex flex-wrap gap-1.5">
          {defaultPresets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                onChange(p.url);
                setUrlInput(p.url);
                setFileName("");
              }}
              className="text-[12px] px-3 py-1 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--brand-50)] text-[var(--text)] hover:text-[var(--brand-700)] border border-[var(--hairline)] transition-colors font-medium"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Image Preview & Delete Action */}
      {value && (
        <div className="relative mt-2 p-2.5 rounded-[16px] bg-white border border-[var(--hairline)] shadow-[var(--shadow-sm)] flex items-center gap-3 overflow-hidden">
          <div
            className={`w-20 h-16 rounded-[12px] bg-[var(--surface-secondary)] overflow-hidden flex-shrink-0 border border-[var(--hairline)] ${
              previewFit === "contain" ? "p-1.5 flex items-center justify-center bg-white" : ""
            }`}
          >
            <img
              src={value}
              alt="Pratinjau Foto"
              className={`w-full h-full ${previewFit === "contain" ? "object-contain" : "object-cover"}`}
              onError={(e) => {
                (e.target as HTMLElement).style.display = "none";
              }}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[var(--brand-700)] font-semibold text-[13px]">
              <Check className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.75} />
              <span>Foto Terpasang</span>
            </div>
            <p className="text-[11.5px] text-[var(--text-secondary)] truncate mt-0.5">
              {value.startsWith("data:") ? `DataURL Base64 (${value.slice(0, 32)}...)` : value}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClear}
            title="Hapus foto ini"
            className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors flex-shrink-0"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}
