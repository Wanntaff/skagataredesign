"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, Calendar, ChevronRight, ArrowRight, Eye } from "lucide-react";
import { POSTS_DATA } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";
import { formatDate } from "@/lib/utils";

function KabarContent() {
  const { posts } = useCMS();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "Semua";

  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (searchParams.get("category")) {
      setActiveCategory(searchParams.get("category")!);
    }
  }, [searchParams]);

  const categories = ["Semua", "Berita", "Pengumuman", "Artikel", "SPMB"];

  const postList = posts && posts.length > 0 ? posts : POSTS_DATA;

  const filteredPosts = postList.filter((post) => {
    const matchesCat = activeCategory === "Semua" || post.category === activeCategory;
    const matchesQuery =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-20 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">Kabar & Publikasi</span>
        </nav>

        {/* Title Header */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200/90 dark:border-slate-800 shadow-sm mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="font-serif text-emerald-600 dark:text-emerald-400 text-xl block mb-1">
                ꦧꦺꦫꦶꦠꦭꦤ꧀ꦥꦺꦔꦸꦩꦸꦩꦤ꧀
              </span>
              <h1 className="font-display font-black text-2xl sm:text-4xl text-slate-900 dark:text-white tracking-tight leading-tight">
                Pusat Kabar & Publikasi Resmi
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1 leading-relaxed font-normal">
                Informasi aktual kegiatan sekolah, kemitraan DUDIKA, SPMB 2026, dan artikel vokasi SMKN 3 Yogyakarta.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kabar atau pengumuman..."
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 pl-10 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-900 dark:text-white transition"
              />
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-xs px-4 py-2 rounded-xl font-bold transition-all duration-200 flex items-center gap-1.5 ${
                  activeCategory === cat
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Posts Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="relative aspect-[3/2] bg-[var(--bg-alt)] overflow-hidden">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-apple motion-reduce:transform-none"
                    onError={(e) => {
                      e.currentTarget.src = "/media/school/kegiatan-1.webp";
                    }}
                  />
                </div>

                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <span className="text-[13px] font-semibold text-[var(--brand-ink)]">
                      {post.category}
                    </span>
                    <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[var(--brand-ink)]" />
                        <span>{formatDate(post.publishedAt)}</span>
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        <span>{post.views} pembaca</span>
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white leading-snug group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    <Link href={`/kabar/${post.slug}`}>{post.title}</Link>
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed font-normal">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <Link
                  href={`/kabar/${post.slug}`}
                  className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400 group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors"
                >
                  <span>Baca Selengkapnya</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-12 text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
            Tidak ditemukan artikel atau pengumuman yang cocok dengan filter pencarian Anda.
          </div>
        )}
      </div>
    </div>
  );
}

export default function KabarPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Memuat kabar...</div>}>
      <KabarContent />
    </Suspense>
  );
}
