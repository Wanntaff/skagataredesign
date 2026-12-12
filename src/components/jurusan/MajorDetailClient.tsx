"use client";

import React from "react";
import Link from "next/link";
import {
  ChevronRight,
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
import IndexList from "@/components/ui/IndexList";
import FacilityTour, { FacilityTourItem } from "@/components/ui/FacilityTour";

const DEFAULT_TEACHER_PHOTO = "/media/school/staff-331f777f37.webp";

function buildFacilitySlotMeta(majorCode: string, title: string): {
  photoSlot: string;
  artDirection: string;
} {
  const slugified = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return {
    photoSlot: `${majorCode.toLowerCase()}-${slugified}`,
    artDirection: `Photo slot (${majorCode}): real wide-room photograph of "${title}", students mid-task, natural window light, candid, 4:3, min 1600px wide, no CRT monitors or text overlays.`,
  };
}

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

  // Authentic facility photos currently fail the >=1600px/no-CRT/no-poster bar across programs,
  // so FacilityTour automatically selects clean typographic `index` mode with documented slots.
  const facilityItems: FacilityTourItem[] = (major.facilities || []).map((title) => {
    const slotMeta = buildFacilitySlotMeta(major.code, title);
    return {
      title,
      photoSlot: slotMeta.photoSlot,
      artDirection: slotMeta.artDirection,
    };
  });

  return (
    <div className="bg-[var(--mint-50)] transition-colors duration-300">
      <div className="pt-12 lg:pt-16 pb-16 lg:pb-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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
            <div className="bg-[var(--surface)] rounded-3xl p-6 sm:p-8 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)] reveal-left delay-1">
              <h2 className="font-display font-semibold text-xl text-[var(--brand-900)] mb-5">
                Kompetensi Utama yang Dipelajari
              </h2>
              <IndexList
                columns={2}
                density="compact"
                reveal={false}
                items={(major.competencies || []).map((comp) => ({ title: comp }))}
              />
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

            {/* 3. Karya Unggulan Taruna dengan Gambar */}
            {major.studentWorks && major.studentWorks.length > 0 && (
              <div className="bg-[var(--surface)] rounded-3xl p-6 sm:p-8 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)] reveal-left delay-3">
                <h2 className="font-display font-semibold text-xl text-[var(--brand-900)] mb-5">
                  Karya, Inovasi &amp; Prestasi Taruna
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {major.studentWorks.map((work, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl overflow-hidden border-[0.5px] border-[var(--hairline)] bg-[var(--mint-50)] flex flex-col justify-between shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-card)] transition duration-300"
                    >
                      {work.image && (
                        <div className="h-36 w-full overflow-hidden bg-[var(--bg-alt)]">
                          <img
                            src={work.image}
                            alt={work.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="font-display font-semibold text-[15px] text-[var(--brand-900)] block">
                            {work.title}
                          </span>
                          <p className="text-[13px] text-[var(--text-2)] mt-1 leading-relaxed">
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

            {/* 4. DAFTAR TIM GURU & PENDIDIK KEJURUAN */}
            {majorTeachers.length > 0 && (
              <div className="bg-[var(--surface)] rounded-3xl p-6 sm:p-8 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)] reveal-left delay-4">
                <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b-[0.5px] border-[var(--hairline)]">
                  <h2 className="font-display font-semibold text-xl text-[var(--brand-900)]">
                    Tim Guru &amp; Pendidik {major.name}
                  </h2>
                  <span className="text-[14px] text-[var(--text-2)] font-medium tabular-nums shrink-0">
                    {majorTeachers.length} guru pengampu
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {majorTeachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="p-3.5 rounded-2xl bg-[var(--mint-50)] border-[0.5px] border-[var(--hairline)] flex items-center gap-3.5 transition duration-300"
                    >
                      <div className="w-12 h-14 rounded-xl overflow-hidden bg-[var(--bg-alt)] shrink-0 border-[0.5px] border-[var(--hairline)]">
                        <img
                          src={teacher.photo || DEFAULT_TEACHER_PHOTO}
                          alt={teacher.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-display font-semibold text-[14px] text-[var(--brand-900)] truncate" title={teacher.name}>
                          {teacher.name}
                        </h4>
                        <p className="text-[12px] text-[var(--text-2)] truncate mt-0.5">{teacher.role}</p>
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
            <div className="bg-[var(--surface)] rounded-3xl p-6 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)] text-center">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden mx-auto shadow-[var(--shadow-sm)] border-[0.5px] border-[var(--hairline)] mb-3 bg-[var(--bg-alt)]">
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
              <h3 className="font-display font-semibold text-base text-[var(--brand-900)] mt-2" title={major.headOfMajor}>
                {major.headOfMajor || "Belum Ditentukan"}
              </h3>
              <p className="text-[13px] text-[var(--text-2)] mt-0.5 font-normal">
                Program Keahlian {major.name}
              </p>

              <div className="mt-4 pt-4 border-t-[0.5px] border-[var(--hairline)] flex items-center justify-around text-[12px] text-[var(--text-2)]">
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.5} />
                  <span>Asesor BNSP</span>
                </div>
                <div className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4 text-[var(--brand-600)]" strokeWidth={1.5} />
                  <span>Instruktur Vokasi</span>
                </div>
              </div>
            </div>

            {/* Prospek Karir */}
            <div className="bg-[var(--surface)] rounded-3xl p-6 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)]">
              <h3 className="font-display font-semibold text-base text-[var(--brand-900)] mb-4">
                Prospek Karir &amp; Profesi
              </h3>
              <IndexList
                columns={1}
                density="compact"
                reveal={false}
                items={(major.careerProspects || []).map((cp) => ({ title: cp }))}
              />
            </div>

            {/* Mitra Industri DUDIKA */}
            <div className="bg-[var(--surface)] rounded-3xl p-6 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)]">
              <h3 className="font-display font-semibold text-base text-[var(--brand-900)] mb-4">
                Mitra Industri (DUDIKA)
              </h3>
              <IndexList
                columns={1}
                density="compact"
                reveal={false}
                items={(major.industryPartners || []).map((partner) => ({
                  title: partner,
                  trailing: <Tag>Mitra MoU</Tag>,
                }))}
              />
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

      {/* Standalone Guided Tour / Typographic Index Section for Facilities */}
      <FacilityTour
        id="fasilitas-bengkel"
        headingId="fasilitas-heading"
        background="ivory"
        heading="Fasilitas Bengkel & Laboratorium Kejuruan"
        items={facilityItems}
      />
    </div>
  );
}
