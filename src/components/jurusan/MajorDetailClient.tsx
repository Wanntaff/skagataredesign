"use client";

import React from "react";
import Link from "next/link";
import {
  ChevronRight,
  Award,
  CheckCircle,
  Briefcase,
  Building,
  Wrench,
  FileSignature,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { MajorData } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";
import MajorGalleryLightbox from "@/components/jurusan/MajorGalleryLightbox";
import ProgramPhotoCard from "@/components/ui/ProgramPhotoCard";
import Eyebrow from "@/components/ui/Eyebrow";
import FactList, { FactItem } from "@/components/ui/FactList";
import InlineLink from "@/components/ui/InlineLink";
import Tag from "@/components/ui/Tag";

const DEFAULT_TEACHER_PHOTO = "/media/school/staff-331f777f37.webp";

function splitAccreditationFacts(accreditation: string): {
  accreditationValue: string;
  certValue: string;
  certLabel: string;
} {
  const parts = accreditation.split(" - ").map((s) => s.trim());
  const accreditationValue = parts[0] || "A (Unggul)";
  const rawCert = parts[1] || "LSP P1 BNSP";
  if (rawCert.endsWith(" Certified")) {
    return {
      accreditationValue,
      certValue: rawCert.replace(/\s+Certified$/, ""),
      certLabel: "Certified",
    };
  }
  return {
    accreditationValue,
    certValue: rawCert,
    certLabel: "Sertifikasi keahlian",
  };
}

interface MajorDetailClientProps {
  initialMajor: MajorData;
  slug: string;
}

export default function MajorDetailClient({ initialMajor, slug }: MajorDetailClientProps) {
  const { majors, teachers } = useCMS();

  // Dynamically resolve major from active CMS store with fallback to initial static data
  const major = majors.find((m) => m.slug === slug) || initialMajor;
  const { accreditationValue, certValue, certLabel } = splitAccreditationFacts(
    major.accreditation || ""
  );
  const galleryCount = major.gallery?.length || 0;

  const heroFacts: FactItem[] = [
    { value: accreditationValue, label: "Akreditasi" },
    { value: String(major.totalStudents), label: "Taruna aktif" },
    { value: certValue, label: certLabel },
    { value: "LSP P1 BNSP & DUDIKA", label: "Uji kompetensi" },
  ];

  // Filter teachers belonging to this major's department
  const majorTeachers = teachers.filter((t) => {
    const dept = (t.department || "").toLowerCase();
    const role = (t.role || "").toLowerCase();
    const mName = major.name.toLowerCase();
    const mCode = major.code.toLowerCase();
    return (
      dept.includes(mName) ||
      dept.includes(mCode) ||
      role.includes(mName) ||
      role.includes(mCode)
    );
  });

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-16 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-skagata-700 dark:hover:text-emerald-400 transition-colors">Beranda</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/jurusan" className="hover:text-skagata-700 dark:hover:text-emerald-400 transition-colors">8 Program Keahlian</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">{major.name}</span>
        </nav>

        {/* Hero Showcase with Authentic Workshop Photo */}
        <section className="bg-[var(--surface-dark)] rounded-[28px] p-6 sm:p-8 lg:p-12 text-[var(--text-dark)] shadow-[var(--shadow-card)] mb-12 border-[0.5px] border-[var(--hairline-dark)] reveal-up">
          <div className="grid lg:grid-cols-12 gap-8 lg:items-center">
            {/* Left Col: Eyebrow, Title & Description */}
            <div className="lg:col-span-7 min-w-0">
              <div className="flex flex-wrap items-baseline gap-3 mb-3">
                <Eyebrow surface="dark" as="span" className="mb-0">
                  {`Program ${major.code}`}
                </Eyebrow>
                {major.aksara && (
                  <span
                    lang="jv"
                    className="font-aksara text-[var(--text-2-dark)] text-[17px] sm:text-[18px]"
                  >
                    {major.aksara}
                  </span>
                )}
              </div>

              <h1 className="font-display font-semibold text-3xl sm:text-4xl lg:text-5xl leading-[1.08] text-[var(--text-dark)] tracking-[-0.025em]">
                {major.name}
              </h1>

              <p className="mt-4 text-[var(--text-2-dark)] text-[15px] sm:text-[17px] leading-[1.47] font-normal max-w-[60ch]">
                {major.tagline} &mdash; {major.description}
              </p>
            </div>

            {/* Right Col: Editorial Program Photo Card */}
            <div className="lg:col-span-5">
              {/* Photo replacement art direction (TJKT): modern network lab, natural window light, students mid-task, candid, shallow depth of field, 3:2, min 1800px wide, no CRT monitors, warm consistent grade. */}
              <ProgramPhotoCard
                src={major.coverImage}
                alt={
                  slug === "teknik-jaringan-komputer-telekomunikasi"
                    ? "Siswa Teknik Jaringan Komputer berdiskusi di depan laptop di laboratorium"
                    : `Siswa ${major.name} mengikuti kegiatan praktik kejuruan`
                }
                eyebrow="Suasana praktik kejuruan"
                title={major.name}
                meta="STM 2 Jetis · Sejak 1952"
                artDirection={
                  slug === "teknik-jaringan-komputer-telekomunikasi"
                    ? "Photo: modern network lab, natural window light, students mid-task, candid, shallow depth of field, 3:2, minimum 1800px wide, no CRT monitors, warm consistent grade."
                    : `Photo: ${major.name} workshop in natural daylight, candid students working with modern tools, 3:2, min 1800px wide.`
                }
                priority
                reveal={false}
              />
            </div>
          </div>

          <FactList
            items={heroFacts}
            surface="dark"
            reveal={false}
            className="mt-8 lg:mt-10"
          />

          {galleryCount > 0 && (
            <div className="mt-4">
              <InlineLink href="#galeri-bengkel" surface="dark">
                {`Jelajahi ${galleryCount} galeri bengkel`}
              </InlineLink>
            </div>
          )}
        </section>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left Column: Competencies, Gallery, Facilities, Works, Teachers */}
          <div className="lg:col-span-8 space-y-8">
            {/* 1. Kompetensi Keahlian */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-card reveal-left delay-1">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-5">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                  Kompetensi Utama yang Dipelajari
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 border-t-[0.5px] border-[var(--hairline)]">
                {(major.competencies || []).map((comp, idx) => (
                  <div
                    key={idx}
                    className="py-3 sm:odd:pr-5 sm:even:pl-5 border-b-[0.5px] border-[var(--hairline)] flex items-baseline gap-2.5 text-[14px] text-[var(--text)] leading-relaxed"
                  >
                    <span className="text-[13px] font-semibold text-[var(--brand-700)] tabular-nums shrink-0">
                      {idx + 1}.
                    </span>
                    <span>{comp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. DEDICATED AUTHENTIC WORKSHOP GALLERY LIGHTBOX */}
            {major.gallery && major.gallery.length > 0 && (
              <div id="galeri-bengkel" className="scroll-mt-24">
                <MajorGalleryLightbox
                  gallery={major.gallery}
                  majorName={major.name}
                  majorCode={major.code}
                />
              </div>
            )}

            {/* 3. Sarana & Fasilitas Bengkel */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-card reveal-left delay-2">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-5">
                <Wrench className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                  Fasilitas Bengkel & Laboratorium Kejuruan
                </h2>
              </div>
              <ul className="space-y-3">
                {(major.facilities || []).map((fac, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition"
                  >
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                    <span className="leading-relaxed">{fac}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Karya Unggulan Taruna dengan Gambar */}
            {major.studentWorks && major.studentWorks.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-card reveal-left delay-3">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-5">
                  <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                    Karya, Inovasi & Prestasi Taruna
                  </h2>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {major.studentWorks.map((work, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex flex-col justify-between shadow-subtle hover:shadow-card transition duration-300"
                    >
                      {work.image && (
                        <div className="h-36 w-full overflow-hidden bg-slate-900">
                          <img
                            src={work.image}
                            alt={work.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="font-display font-bold text-sm text-slate-900 dark:text-white block">
                            {work.title}
                          </span>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                            {work.description}
                          </p>
                        </div>
                        <span className="text-[12px] text-[var(--brand-ink)] font-semibold mt-3 block">
                          Karya Praktik Riil
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. DAFTAR TIM GURU & PENDIDIK KEJURUAN */}
            {majorTeachers.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-card reveal-left delay-4">
                <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-[var(--hairline)]">
                  <h2 className="font-display font-semibold text-xl text-[var(--text)]">
                    Tim Guru & Pendidik {major.name}
                  </h2>
                  <span className="text-[14px] text-[var(--text-2)] font-medium tabular-nums shrink-0">
                    {majorTeachers.length} guru pengampu
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {majorTeachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center gap-3.5 hover:bg-emerald-50/30 dark:hover:bg-slate-800 shadow-subtle transition duration-300"
                    >
                      <div className="w-12 h-14 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700">
                        <img
                          src={teacher.photo || DEFAULT_TEACHER_PHOTO}
                          alt={teacher.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-display font-bold text-xs text-slate-900 dark:text-white truncate" title={teacher.name}>
                          {teacher.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{teacher.role}</p>
                        <p className="text-[12px] text-[var(--text-2)] tabular-nums mt-0.5">
                          {teacher.nip && teacher.nip !== "-" ? `NIP ${teacher.nip}` : "SMKN 3 Yogyakarta"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Head of Major, Career & DUDIKA Partners */}
          <div className="lg:col-span-4 space-y-6 reveal-right delay-2">
            {/* Profil Ketua Konsentrasi */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-card text-center">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden mx-auto shadow-subtle border-2 border-emerald-500/30 mb-3 bg-slate-100 dark:bg-slate-800">
                <img
                  src={
                    major.headOfMajorPhoto ||
                    DEFAULT_TEACHER_PHOTO
                  }
                  alt={major.headOfMajor || "Ketua Konsentrasi"}
                  className="w-full h-full object-cover"
                />
              </div>

              <Eyebrow as="span" className="mb-1.5">
                Ketua konsentrasi keahlian
              </Eyebrow>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mt-2" title={major.headOfMajor}>
                {major.headOfMajor || "Belum Ditentukan"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-normal">
                Program Keahlian {major.name}
              </p>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-around text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Asesor BNSP</span>
                </div>
                <div className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Instruktur Vokasi</span>
                </div>
              </div>
            </div>

            {/* Prospek Karir */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-card">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-4">
                <Briefcase className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  Prospek Karir & Profesi
                </h3>
              </div>
              <ul className="space-y-2.5">
                {(major.careerProspects || []).map((cp, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-700"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span>{cp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mitra Industri DUDIKA */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-card">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-4">
                <Building className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  Mitra Industri (DUDIKA)
                </h3>
              </div>
              <div className="space-y-2">
                {(major.industryPartners || []).map((partner, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between"
                  >
                    <span>{partner}</span>
                    <Tag>Mitra MoU</Tag>
                  </div>
                ))}
              </div>
            </div>

            {/* SPMB Call to Action */}
            <div className="bg-[var(--surface-dark)] text-[var(--text-dark)] rounded-3xl p-6 shadow-[var(--shadow-card)] text-center space-y-3 border-[0.5px] border-[var(--hairline-dark)]">
              <Eyebrow surface="dark" className="mb-1">
                Tertarik bergabung?
              </Eyebrow>
              <h4 className="font-display font-semibold text-lg text-[var(--text-dark)]">
                Daftar SPMB 2026 di {major.name}
              </h4>
              <p className="text-[14px] text-[var(--text-2-dark)] leading-relaxed">
                Pilih konsentrasi {major.code} pada jalur seleksi zonasi, prestasi, atau afirmasi D.I. Yogyakarta.
              </p>
              <Link
                href="/kabar?category=SPMB"
                className="w-full min-h-[44px] px-4 py-2.5 bg-white hover:bg-[var(--brand-50)] text-[var(--brand-700)] font-semibold rounded-full text-[14px] transition-colors flex items-center justify-center gap-2 shadow-[var(--shadow-sm)]"
              >
                <FileSignature className="w-4 h-4 text-[var(--brand-700)]" strokeWidth={1.5} />
                <span>Info Syarat & Berkas Pendaftaran</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
