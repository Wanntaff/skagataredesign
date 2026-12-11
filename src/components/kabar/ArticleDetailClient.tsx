"use client";

import React from "react";
import Link from "next/link";
import {
  ChevronRight,
  Calendar,
  Eye,
  User,
  Share2,
  ArrowLeft,
} from "lucide-react";
import { PostData } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";
import { formatDate } from "@/lib/utils";

interface ArticleDetailClientProps {
  initialPost: PostData;
  slug: string;
}

export default function ArticleDetailClient({ initialPost, slug }: ArticleDetailClientProps) {
  const { posts } = useCMS();

  // Dynamic lookup from CMS posts with fallback to initial static post
  const post = (posts && posts.length > 0 ? posts.find((p) => p.slug === slug) : null) || initialPost;
  const postList = posts && posts.length > 0 ? posts : [initialPost];
  const relatedPosts = postList.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-16 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-skagata-700 dark:hover:text-emerald-400 transition-colors">Beranda</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/kabar" className="hover:text-skagata-700 dark:hover:text-emerald-400 transition-colors">Kabar</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">{post.title}</span>
        </nav>

        {/* Article Container */}
        <article className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 lg:p-12 border border-slate-200 dark:border-slate-800 shadow-card overflow-hidden">
          {/* Category Badge & Meta */}
          <div className="space-y-4">
            <span className="bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-subtle inline-block">
              {post.category}
            </span>

            <h1 className="font-display font-black text-3xl sm:text-4xl text-slate-900 dark:text-white leading-tight">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                <User className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{post.author}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatDate(post.publishedAt)}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                <span>{post.views} pembaca</span>
              </span>
            </div>
          </div>

          {/* Featured Cover Image */}
          <div className="my-8 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-card border border-slate-200/60 dark:border-slate-700/60">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full max-h-[460px] object-cover"
            />
          </div>

          {/* Excerpt Lead */}
          <div className="p-4 sm:p-5 bg-emerald-50/60 dark:bg-emerald-950/40 rounded-2xl border-l-4 border-emerald-600 text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium mb-8">
            {post.excerpt}
          </div>

          {/* Body Content */}
          <div
            className="prose prose-slate dark:prose-invert max-w-prose mx-auto text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed space-y-4 font-normal"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Share & Actions */}
          <div className="mt-12 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <Share2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Bagikan kabar resmi ini ke rekan dan jejaring Anda</span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(post.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-subtle"
              >
                WhatsApp
              </a>
              <a
                href="https://web.facebook.com/smkn3yogyakarta"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-subtle"
              >
                Facebook
              </a>
            </div>
          </div>
        </article>

        {/* Back Link */}
        <div className="mt-8 flex items-center justify-between">
          <Link
            href="/kabar"
            className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Pusat Kabar</span>
          </Link>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="mt-12 space-y-4">
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              Kabar Terkait Lainnya
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/kabar/${rel.slug}`}
                  className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-card hover:border-emerald-500/50 hover:shadow-elevated transition duration-300 flex items-center gap-4 group"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0 border border-slate-200 dark:border-slate-700">
                    <img
                      src={rel.coverImage}
                      alt={rel.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="overflow-hidden flex-1">
                    <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">
                      {rel.category}
                    </span>
                    <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white line-clamp-2 mt-0.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {rel.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-mono">{formatDate(rel.publishedAt)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
