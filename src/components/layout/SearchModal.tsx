"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Search, X, Layers, BookOpen, Laptop, User, ExternalLink } from "lucide-react";
import { MAJORS_DATA, POSTS_DATA, SERVICES_DATA, TEACHERS_DATA } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLButtonElement>;
}

export default function SearchModal({ isOpen, onClose, returnFocusRef }: SearchModalProps) {
  const { majors, posts, services, teachers } = useCMS();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const t = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
          return;
        }
        if (e.key === "Tab" && dialogRef.current) {
          const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = previous;
      };
    } else {
      setQuery("");
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        returnFocusRef?.current?.focus();
      }
    }
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const majorList = majors && majors.length > 0 ? majors : MAJORS_DATA;
  const postList = posts && posts.length > 0 ? posts : POSTS_DATA;
  const serviceList = services && services.length > 0 ? services : SERVICES_DATA;
  const teacherList = teachers && teachers.length > 0 ? teachers : TEACHERS_DATA;

  const filteredMajors = q
    ? majorList.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.code.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q)
      )
    : [];

  const filteredPosts = q
    ? postList.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q)
      )
    : [];

  const filteredServices = q
    ? serviceList.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
      )
    : [];

  const filteredTeachers = q
    ? teacherList.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.role.toLowerCase().includes(q) ||
          (t.department && t.department.toLowerCase().includes(q))
      )
    : [];

  const hasResults =
    filteredMajors.length > 0 ||
    filteredPosts.length > 0 ||
    filteredServices.length > 0 ||
    filteredTeachers.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start sm:items-center justify-center p-4 pt-12 sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-modal-title"
        className="bg-[var(--surface)] w-full max-w-2xl rounded-[24px] p-5 sm:p-6 shadow-[var(--shadow-float)] hairline-border flex flex-col max-h-[calc(100dvh-3rem)] sm:max-h-[82vh] animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-[0.5px] border-[var(--hairline)]">
          <div className="flex items-center gap-2.5">
            <Search className="w-4 h-4 text-[var(--brand-ink)]" strokeWidth={1.5} aria-hidden="true" />
            <h2 id="search-modal-title" className="font-semibold text-[16px] text-[var(--text)]">
              Pencarian Sekolah
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text)] flex items-center justify-center transition-colors"
            aria-label="Tutup pencarian"
          >
            <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Input */}
        <div className="mt-4 relative">
          <label htmlFor="site-search-input" className="sr-only">
            Cari program keahlian, berita, layanan, atau guru
          </label>
          <input
            id="site-search-input"
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari jurusan, SPMB, berita, layanan, atau guru..."
            className="w-full min-h-[48px] px-4 pl-11 pr-20 bg-[var(--surface-secondary)] hairline-border rounded-[12px] text-[15px] text-[var(--text)] placeholder-[var(--text-secondary)] focus:outline-none"
          />
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" strokeWidth={1.5} aria-hidden="true" />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text)] px-2.5 py-1 rounded-[8px] hover:bg-[var(--hairline)]"
            >
              Hapus
            </button>
          )}
        </div>

        {/* Results Container */}
        <div className="mt-4 overflow-y-auto flex-1 space-y-5 pr-1">
          {!q && (
            <div className="py-5 text-center space-y-3">
              <p className="text-[13px] text-[var(--text-secondary)]">Pencarian populer:</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {["SPMB", "TJKT", "Pemesinan", "Kelasiber", "Widura", "Ketarunaan", "Jepang"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(tag)}
                    className="min-h-[36px] px-3.5 py-1.5 bg-[var(--surface-secondary)] hover:bg-[var(--brand-50)] hover:text-[var(--brand-ink)] rounded-full text-[13px] font-medium text-[var(--text)] hairline-border transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {q && !hasResults && (
            <div className="py-10 text-center text-[var(--text-secondary)] text-[15px]">
              Tidak ditemukan hasil untuk <span className="font-semibold text-[var(--text)]">&ldquo;{query}&rdquo;</span>.
            </div>
          )}

          {filteredMajors.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--brand-ink)] mb-2">
                <Layers className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Program Keahlian ({filteredMajors.length})</span>
              </div>
              <div className="space-y-1">
                {filteredMajors.map((m) => (
                  <Link
                    key={m.id}
                    href={`/jurusan/${m.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between p-3 rounded-[12px] hover:bg-[var(--surface-secondary)] transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[15px] text-[var(--text)] block">
                        {m.name} ({m.code})
                      </span>
                      <p className="text-[13px] text-[var(--text-secondary)] line-clamp-1">{m.tagline}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {filteredPosts.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--brand-ink)] mb-2">
                <BookOpen className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Kabar &amp; Pengumuman ({filteredPosts.length})</span>
              </div>
              <div className="space-y-1">
                {filteredPosts.map((p) => (
                  <Link
                    key={p.id}
                    href={`/kabar/${p.slug}`}
                    onClick={onClose}
                    className="block p-3 rounded-[12px] hover:bg-[var(--surface-secondary)] transition-colors"
                  >
                    <span className="text-[12px] font-semibold text-[var(--brand-ink)]">
                      {p.category}
                    </span>
                    <p className="font-semibold text-[14px] text-[var(--text)] line-clamp-1 mt-0.5">
                      {p.title}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {filteredServices.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--brand-ink)] mb-2">
                <Laptop className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Layanan Digital ({filteredServices.length})</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {filteredServices.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className="p-3 rounded-[12px] bg-[var(--surface-secondary)] hover:bg-[var(--brand-50)] transition-colors flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[14px] text-[var(--text)] block">{s.name}</span>
                      <span className="text-[12px] text-[var(--text-secondary)] line-clamp-1">{s.description}</span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0 mt-1" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {filteredTeachers.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--brand-ink)] mb-2">
                <User className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Pendidik &amp; Tenaga Kependidikan ({filteredTeachers.length})</span>
              </div>
              <div className="space-y-1">
                {filteredTeachers.map((t) => (
                  <Link
                    key={t.id}
                    href="/profil/sdm"
                    onClick={onClose}
                    className="flex items-center justify-between p-2.5 rounded-[12px] hover:bg-[var(--surface-secondary)] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[14px] text-[var(--text)]">{t.name}</p>
                      <p className="text-[13px] text-[var(--text-secondary)]">{t.role}</p>
                    </div>
                    <span className="text-[12px] text-[var(--text-secondary)] tabular-nums shrink-0 pl-3">
                      {t.nip}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t-[0.5px] border-[var(--hairline)] flex items-center justify-between text-[13px] text-[var(--text-secondary)]">
          <span>Tekan Esc untuk menutup</span>
          <Link
            href="/kabar"
            onClick={onClose}
            className="text-[var(--brand-ink)] hover:underline underline-offset-4 font-semibold"
          >
            Semua kabar
          </Link>
        </div>
      </div>
    </div>
  );
}
