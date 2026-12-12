"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Trophy,
  Share2,
  RotateCcw,
  BookOpen,
  GraduationCap,
  Briefcase,
  ChevronRight,
  Check,
  Compass,
} from "lucide-react";
import { useCMS } from "@/lib/store";
import { QuizOption } from "@/lib/data-initial";
import Eyebrow from "@/components/ui/Eyebrow";
import InlineLink from "@/components/ui/InlineLink";
import Tag from "@/components/ui/Tag";

// Retained as an unrendered internal identifier so CMS/internal keys stay traceable without cluttering the UI.
const _QUIZ_FEATURE_KEY = "Smart Vocational Career Matcher";
// Optional plain supporting line under the heading (OFF by default pending school confirmation).
const SHOW_QUIZ_SUPPORT_LINE = false;

export default function KuisJurusanPage() {
  const { majors, quizQuestions } = useCMS();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, QuizOption>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [copied, setCopied] = useState(false);
  const quizContainerRef = useRef<HTMLDivElement>(null);

  const handleStartQuiz = () => {
    const el = quizContainerRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    const firstBtn = el.querySelector<HTMLButtonElement>("button");
    firstBtn?.focus({ preventScroll: true });
  };

  const questions = quizQuestions || [];
  const currentQ = questions[currentStep];

  const handleSelectOption = (option: QuizOption) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentStep]: option,
    }));
  };

  const handleNext = () => {
    if (!selectedAnswers[currentStep]) return;
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setCurrentStep(0);
    setIsCompleted(false);
  };

  // Major key mapping to actual MajorData slugs
  const majorKeyMap: Record<string, string> = {
    broadcasting: "broadcasting-perfilman",
    tjkt: "teknik-jaringan-komputer-telekomunikasi",
    dpib: "desain-pemodelan-informasi-bangunan",
    tkp: "teknik-konstruksi-perumahan",
    elektronika: "teknik-elektronika",
    ketenagalistrikan: "teknik-ketenagalistrikan",
    otomotif: "teknik-otomotif",
    mesin: "teknik-mesin",
  };

  // Calculate scores
  const scoreBoard: Record<string, number> = {
    broadcasting: 10,
    tjkt: 10,
    dpib: 10,
    tkp: 10,
    elektronika: 10,
    ketenagalistrikan: 10,
    otomotif: 10,
    mesin: 10,
  };

  Object.values(selectedAnswers).forEach((ans) => {
    if (ans.primaryMajor && scoreBoard[ans.primaryMajor] !== undefined) {
      scoreBoard[ans.primaryMajor] += 18;
    }
    if (ans.secondaryMajor && scoreBoard[ans.secondaryMajor] !== undefined) {
      scoreBoard[ans.secondaryMajor] += 8;
    }
  });

  // Sort majors by score
  const sortedScores = Object.entries(scoreBoard).sort((a, b) => b[1] - a[1]);

  const topKey = sortedScores[0]?.[0] || "broadcasting";
  const runnerUpKey = sortedScores[1]?.[0] || "tjkt";

  const topSlug = majorKeyMap[topKey];
  const runnerUpSlug = majorKeyMap[runnerUpKey];

  const topMajor = majors.find((m) => m.slug === topSlug) || majors[0];
  const runnerUpMajor = majors.find((m) => m.slug === runnerUpSlug) || majors[1];

  // Calculated percentage
  const maxPossible = 10 + 5 * 18; // 100
  const topPercentage = Math.min(98, Math.round((sortedScores[0][1] / maxPossible) * 100));
  const runnerUpPercentage = Math.min(88, Math.round((sortedScores[1][1] / maxPossible) * 100));

  const handleShare = () => {
    const shareText = `Hasil Kuis Rekomendasi Jurusan SMKN 3 Yogyakarta: Saya ${topPercentage}% cocok dengan Jurusan ${topMajor.name}! Coba kuisnya di ${window.location.href}`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-[13px] text-[var(--text-2)]">
          <Link
            href="/"
            className="hover:text-[var(--brand-ink)] inline-flex items-center gap-1.5 min-h-[44px] font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* Page Header (Typography as Container — no pill eyebrows or English taglines) */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <Eyebrow className="mb-0">
            Kuis orientasi karir &amp; minat siswa baru
          </Eyebrow>

          <h1 className="font-display font-semibold text-3xl sm:text-5xl text-[var(--text)] tracking-[-0.025em] leading-[1.08]">
            Kuis Rekomendasi Jurusan Skagata
          </h1>

          <p className="text-[15px] sm:text-[17px] text-[var(--text-2)] max-w-[60ch] mx-auto leading-[1.47] font-normal">
            Bingung menentukan 1 dari 8 jurusan unggulan di SMK Negeri 3 Yogyakarta (STM 2 Jetis)? Jawab 5 pertanyaan santai di bawah ini untuk menemukan keahlian masa depan yang paling cocok dengan potensimu.
          </p>

          {SHOW_QUIZ_SUPPORT_LINE && (
            <p className="text-[15px] text-[var(--text-2)] max-w-[54ch] mx-auto leading-[1.47]">
              Temukan jurusan yang paling cocok dengan minat dan bakatmu.
            </p>
          )}

          {!isCompleted && (
            <div className="pt-1">
              <button
                type="button"
                onClick={handleStartQuiz}
                className="inline-flex items-center justify-center min-h-[44px] px-7 py-2.5 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-[15px] font-semibold transition-colors duration-200 active:scale-[0.98]"
              >
                Mulai kuis
              </button>
            </div>
          )}
        </div>

        {/* Quiz Container or Results */}
        {!isCompleted ? (
          <div
            ref={quizContainerRef}
            id="quiz-card"
            className="bg-[var(--surface)] rounded-[28px] border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)] p-6 sm:p-8 lg:p-10 space-y-8 scroll-mt-24"
          >
            {/* Progress Bar Header */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[13px] font-semibold text-[var(--text-2)]">
                <span className="text-[var(--brand-700)]">
                  Pertanyaan {currentStep + 1} dari {questions.length}
                </span>
                <span className="tabular-nums">
                  {Math.round(((currentStep + 1) / questions.length) * 100)}% Selesai
                </span>
              </div>

              <div className="w-full h-2 bg-[var(--bg-alt)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--brand-600)] rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${((currentStep + 1) / questions.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Question Text */}
            <div className="space-y-1.5">
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-white">
                {currentQ?.question}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentQ?.subtitle}
              </p>
            </div>

            {/* Options Grid */}
            <div className="grid gap-3.5 sm:gap-4">
              {currentQ?.options.map((option) => {
                const isSelected = selectedAnswers[currentStep]?.id === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectOption(option)}
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                      isSelected
                        ? "bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500 shadow-md shadow-emerald-500/10 ring-2 ring-emerald-500/20"
                        : "bg-slate-50/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-400 dark:border-slate-600 bg-white dark:bg-slate-900"
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-transparent" />
                      )}
                    </div>

                    <div className="flex-1 space-y-1">
                      <p
                        className={`text-xs sm:text-sm font-semibold leading-relaxed ${
                          isSelected
                            ? "text-emerald-950 dark:text-emerald-100 font-bold"
                            : "text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {option.text}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                        {option.explanation}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Navigation Footer */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStep === 0}
                className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none text-xs font-semibold transition flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={!selectedAnswers[currentStep]}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white disabled:opacity-40 disabled:pointer-events-none text-xs font-bold transition shadow-lg shadow-emerald-950/20 flex items-center gap-2 btn-bounce"
              >
                <span>
                  {currentStep === questions.length - 1
                    ? "Lihat Hasil Rekomendasi"
                    : "Pertanyaan Selanjutnya"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* RESULT SCREEN */
          <div className="space-y-8 animate-fade-in-up">
            {/* Top Match Hero Card */}
            <div className="bg-[var(--surface-dark)] text-[var(--text-dark)] rounded-[28px] p-6 sm:p-10 border-[0.5px] border-[var(--hairline-dark)] shadow-[var(--shadow-card)] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-[0.5px] border-[var(--hairline-dark)] pb-6">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--brand-600)] text-white flex items-center justify-center shrink-0">
                    <Trophy className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <div>
                    <Eyebrow surface="dark" className="mb-1">
                      Rekomendasi utama
                    </Eyebrow>
                    <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[var(--text-dark)] leading-[1.12]">
                      {topMajor.name}
                    </h2>
                  </div>
                </div>

                <div className="text-left sm:text-right border-t-[0.5px] sm:border-t-0 sm:border-l-[0.5px] border-[var(--hairline-dark)] pt-4 sm:pt-0 sm:pl-6 shrink-0">
                  <span className="font-display font-semibold text-[clamp(28px,3.2vw,36px)] leading-[1.05] text-[var(--text-dark)] tabular-nums block">
                    {topPercentage}%
                  </span>
                  <span className="text-[13px] text-[var(--text-2-dark)] mt-1 block">
                    Tingkat kecocokan
                  </span>
                </div>
              </div>

              {/* Tagline & Aksara */}
              <div className="space-y-1">
                <p className="text-[15px] font-medium text-[var(--text-dark)]">
                  {topMajor.tagline}
                </p>
                {topMajor.aksara && (
                  <p lang="jv" className="font-aksara text-[var(--text-2-dark)] text-[14px]">
                    {topMajor.aksara}
                  </p>
                )}
              </div>

              {/* Explanation */}
              <div className="border-t-[0.5px] border-[var(--hairline-dark)] pt-5 space-y-2">
                <h3 className="font-display font-semibold text-[15px] text-[var(--text-dark)] flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[var(--brand-400-dark)]" strokeWidth={1.5} />
                  <span>Mengapa Jurusan Ini Tepat Untukmu?</span>
                </h3>
                <p className="text-[14px] text-[var(--text-2-dark)] leading-relaxed max-w-[64ch]">
                  Berdasarkan jawaban kuis kamu, kamu memiliki ketertarikan kuat pada{" "}
                  <strong className="text-[var(--text-dark)] font-semibold">{topMajor.name}</strong>. Gaya berpikir analitis dan orientasi praktikmu selaras dengan kurikulum industri dan peluang karir jurusan ini.
                </p>
              </div>

              {/* Career & Industry Grid */}
              <div className="grid sm:grid-cols-2 gap-6 pt-4 border-t-[0.5px] border-[var(--hairline-dark)]">
                <div className="space-y-2.5">
                  <span className="font-semibold text-[var(--text-dark)] flex items-center gap-1.5 text-[14px]">
                    <Briefcase className="w-4 h-4 text-[var(--brand-400-dark)]" strokeWidth={1.5} />
                    <span>Peluang profesi unggulan</span>
                  </span>
                  <ul className="space-y-1.5 text-[var(--text-2-dark)] text-[14px]">
                    {topMajor.careerProspects.slice(0, 4).map((prospect, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand-400-dark)] shrink-0" strokeWidth={1.5} />
                        <span>{prospect}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <span className="font-semibold text-[var(--text-dark)] flex items-center gap-1.5 text-[14px]">
                    <GraduationCap className="w-4 h-4 text-[var(--brand-400-dark)]" strokeWidth={1.5} />
                    <span>Mitra industri DUDIKA</span>
                  </span>
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {topMajor.industryPartners.slice(0, 4).map((partner, idx) => (
                      <Tag key={idx} surface="dark">
                        {partner}
                      </Tag>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t-[0.5px] border-[var(--hairline-dark)] flex flex-wrap items-center gap-3">
                <Link
                  href={`/jurusan/${topMajor.slug}`}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-[var(--brand-50)] text-[var(--brand-700)] font-semibold text-[14px] transition-colors inline-flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4" strokeWidth={1.5} />
                  <span>Pelajari Kurikulum {topMajor.name}</span>
                </Link>

                <Link
                  href="/kabar?category=SPMB"
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--tag-dark-bg)] hover:bg-[var(--brand-700)] text-[var(--text-dark)] font-semibold text-[14px] transition-colors inline-flex items-center gap-2"
                >
                  <span>Info SPMB 2026</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>

                <button
                  type="button"
                  onClick={handleShare}
                  className="min-h-[44px] px-4 py-2.5 rounded-full text-[var(--text-2-dark)] hover:text-[var(--text-dark)] font-medium text-[14px] transition-colors inline-flex items-center gap-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[var(--brand-400-dark)]" strokeWidth={1.5} />
                      <span>Hasil disalin</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" strokeWidth={1.5} />
                      <span>Bagikan hasil</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Runner-Up Major Card */}
            <div className="bg-[var(--surface)] rounded-[28px] border-[0.5px] border-[var(--hairline)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-[0.5px] border-[var(--hairline)] pb-4">
                <div>
                  <Eyebrow className="mb-1">
                    Rekomendasi alternatif
                  </Eyebrow>
                  <h3 className="font-display font-semibold text-xl text-[var(--text)]">
                    {runnerUpMajor.name}
                  </h3>
                </div>

                <div className="sm:text-right">
                  <span className="font-semibold text-[22px] leading-none text-[var(--text)] tabular-nums block">
                    {runnerUpPercentage}%
                  </span>
                  <span className="text-[13px] text-[var(--text-2)]">
                    Tingkat kecocokan
                  </span>
                </div>
              </div>

              <p className="text-[15px] text-[var(--text-2)] leading-relaxed">
                Jurusan ini selaras dengan minat kedua kamu dan menjadi pilihan cadangan yang kuat di SPMB 2026 SMKN 3 Yogyakarta.
              </p>

              <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                <InlineLink href={`/jurusan/${runnerUpMajor.slug}`}>
                  Lihat detail {runnerUpMajor.name}
                </InlineLink>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[44px] px-3 text-[14px] text-[var(--text-2)] hover:text-[var(--text)] font-medium inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
                  <span>Ulangi kuis</span>
                </button>
              </div>
            </div>

            {/* Full 8 Major Affinity Comparison Chart */}
            <div className="bg-[var(--surface)] rounded-[28px] border-[0.5px] border-[var(--hairline)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-5">
              <div>
                <h3 className="font-display font-semibold text-lg text-[var(--text)]">
                  Perbandingan Skor Kesesuaian 8 Jurusan
                </h3>
                <p className="text-[14px] text-[var(--text-2)] mt-1">
                  Distribusi kecocokan minat dan potensi vokasimu di seluruh program keahlian Skagata:
                </p>
              </div>

              <div className="space-y-3.5">
                {sortedScores.map(([key, score], idx) => {
                  const mSlug = majorKeyMap[key];
                  const majorObj = majors.find((m) => m.slug === mSlug);
                  if (!majorObj) return null;

                  const percent = Math.min(98, Math.round((score / maxPossible) * 100));

                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[14px] gap-4">
                        <Link
                          href={`/jurusan/${majorObj.slug}`}
                          className="font-medium text-[var(--text)] hover:text-[var(--brand-700)] truncate transition-colors"
                        >
                          {majorObj.name}
                        </Link>
                        <span className="text-[14px] font-semibold text-[var(--text-2)] tabular-nums shrink-0">
                          {percent}%
                        </span>
                      </div>

                      <div className="w-full h-2 bg-[var(--bg-alt)] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            idx === 0
                              ? "bg-[var(--brand-600)]"
                              : idx === 1
                              ? "bg-[var(--brand-400)]"
                              : "bg-[var(--hairline-strong)]"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
