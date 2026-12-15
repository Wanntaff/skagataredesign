import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth-server";
import { logAuditAction } from "@/lib/audit";
import { getServerCMSData, saveServerCMSData } from "@/lib/server-cms";
import {
  SCHOOL_INFO,
  SCHOOL_META_DEFAULTS,
  INITIAL_SOCIAL_LINKS,
  mergeNavMenuDefaults,
} from "@/lib/data-initial";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: cms, source: cmsSource, updatedAt: cmsUpdatedAt } = await getServerCMSData();
    const s = { ...SCHOOL_INFO, ...(cms.schoolInfo || {}) };
    const soc = { ...INITIAL_SOCIAL_LINKS, ...(cms.socialLinks || {}) };
    const normalizedNavLinks = mergeNavMenuDefaults(cms.navLinks);

    let settings: any = null;
    try {
      let dbSettings = await prisma.siteSetting.findUnique({
        where: { id: "default" },
      });

      if (!dbSettings) {
        dbSettings = await prisma.siteSetting.create({
          data: {
            id: "default",
            schoolName: s.name,
            tagline: s.motto,
            phone: s.phone,
            email: s.email,
            address: s.address,
            headmaster: s.headmaster,
            logoUrl: s.logoUrl || "/media/school/logo.webp",
            faviconUrl: s.faviconUrl || "/favicon.ico",
            metaTitle: cms.metaTitle || SCHOOL_META_DEFAULTS.metaTitle,
            metaDescription: cms.metaDescription || SCHOOL_META_DEFAULTS.metaDescription,
            metaKeywords: cms.metaKeywords || SCHOOL_META_DEFAULTS.metaKeywords,
            socialInstagram: soc.instagram,
            socialYoutube: soc.youtube,
            socialFacebook: soc.facebook,
            socialTwitter: soc.twitter,
            activeVideoId: cms.activeVideoId || "tJhzVg7Nq4g",
            navLinks: JSON.stringify(normalizedNavLinks),
          },
        });
      }

      const dbUpdatedAt = dbSettings.updatedAt ? new Date(dbSettings.updatedAt).getTime() : 0;
      const preferCms = cmsSource !== "initial_default" && cmsUpdatedAt >= dbUpdatedAt;

      settings = {
        ...dbSettings,
        schoolName: preferCms ? s.name : (dbSettings.schoolName || s.name),
        tagline: preferCms ? s.motto : (dbSettings.tagline || s.motto),
        phone: preferCms ? s.phone : (dbSettings.phone || s.phone),
        fax: s.fax,
        email: preferCms ? s.email : (dbSettings.email || s.email),
        address: preferCms ? s.address : (dbSettings.address || s.address),
        mapsUrl: s.mapsUrl,
        headmaster: preferCms ? s.headmaster : (dbSettings.headmaster || s.headmaster),
        logoUrl: preferCms ? (s.logoUrl || "/media/school/logo.webp") : (dbSettings.logoUrl || s.logoUrl),
        faviconUrl: preferCms ? (s.faviconUrl || "/favicon.ico") : (dbSettings.faviconUrl || s.faviconUrl),
        mendengarUrl: s.mendengarUrl || "https://kamimendengar.skagata.sch.id/",
        metaTitle: preferCms ? (cms.metaTitle || SCHOOL_META_DEFAULTS.metaTitle) : (dbSettings.metaTitle || SCHOOL_META_DEFAULTS.metaTitle),
        metaDescription: preferCms ? (cms.metaDescription || SCHOOL_META_DEFAULTS.metaDescription) : (dbSettings.metaDescription || SCHOOL_META_DEFAULTS.metaDescription),
        metaKeywords: preferCms ? (cms.metaKeywords || SCHOOL_META_DEFAULTS.metaKeywords) : (dbSettings.metaKeywords || SCHOOL_META_DEFAULTS.metaKeywords),
        socialFacebook: preferCms ? soc.facebook : (dbSettings.socialFacebook || soc.facebook),
        socialTwitter: preferCms ? soc.twitter : (dbSettings.socialTwitter || soc.twitter),
        socialInstagram: preferCms ? soc.instagram : (dbSettings.socialInstagram || soc.instagram),
        socialYoutube: preferCms ? soc.youtube : (dbSettings.socialYoutube || soc.youtube),
        activeVideoId: preferCms ? (cms.activeVideoId || "tJhzVg7Nq4g") : (dbSettings.activeVideoId || cms.activeVideoId || "tJhzVg7Nq4g"),
        navLinks: JSON.stringify(
          preferCms
            ? normalizedNavLinks
            : mergeNavMenuDefaults(dbSettings.navLinks ? JSON.parse(dbSettings.navLinks) : normalizedNavLinks)
        ),
      };
    } catch {
      settings = {
        id: "default",
        schoolName: s.name,
        tagline: s.motto,
        phone: s.phone,
        fax: s.fax,
        email: s.email,
        address: s.address,
        mapsUrl: s.mapsUrl,
        headmaster: s.headmaster,
        logoUrl: s.logoUrl || "/media/school/logo.webp",
        faviconUrl: s.faviconUrl || "/favicon.ico",
        mendengarUrl: s.mendengarUrl || "https://kamimendengar.skagata.sch.id/",
        metaTitle: cms.metaTitle || SCHOOL_META_DEFAULTS.metaTitle,
        metaDescription: cms.metaDescription || SCHOOL_META_DEFAULTS.metaDescription,
        metaKeywords: cms.metaKeywords || SCHOOL_META_DEFAULTS.metaKeywords,
        socialFacebook: soc.facebook || "",
        socialTwitter: soc.twitter || "",
        socialInstagram: soc.instagram || "",
        socialYoutube: soc.youtube || "",
        activeVideoId: cms.activeVideoId || "tJhzVg7Nq4g",
        navLinks: JSON.stringify(normalizedNavLinks),
      };
    }

    return NextResponse.json({
      status: "success",
      data: settings,
    });
  } catch (error: any) {
    console.error("GET /api/admin/settings error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { status: "error", message: "Akses tidak diizinkan." },
        { status: 401 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "127.0.0.1";
    const body = await req.json();

    const normalizedNav = Array.isArray(body.navLinks)
      ? mergeNavMenuDefaults(body.navLinks)
      : undefined;

    // 1. Always synchronize unified CMS store so landing page, navbar, footer & SEO read the latest state
    const { data: cms } = await getServerCMSData();
    const resolvedEmail = body.email ?? cms.schoolInfo?.email ?? SCHOOL_INFO.email;
    const mailtoHref = String(resolvedEmail).startsWith("mailto:")
      ? String(resolvedEmail)
      : `mailto:${resolvedEmail}`;

    cms.schoolInfo = {
      ...SCHOOL_INFO,
      ...(cms.schoolInfo || {}),
      name: body.schoolName ?? cms.schoolInfo?.name ?? SCHOOL_INFO.name,
      motto: body.tagline ?? cms.schoolInfo?.motto ?? SCHOOL_INFO.motto,
      phone: body.phone ?? cms.schoolInfo?.phone ?? SCHOOL_INFO.phone,
      fax: body.fax ?? cms.schoolInfo?.fax ?? SCHOOL_INFO.fax,
      email: resolvedEmail,
      address: body.address ?? cms.schoolInfo?.address ?? SCHOOL_INFO.address,
      mapsUrl: body.mapsUrl ?? cms.schoolInfo?.mapsUrl ?? SCHOOL_INFO.mapsUrl,
      headmaster: body.headmaster ?? cms.schoolInfo?.headmaster ?? SCHOOL_INFO.headmaster,
      logoUrl: body.logoUrl ?? cms.schoolInfo?.logoUrl ?? SCHOOL_INFO.logoUrl,
      faviconUrl: body.faviconUrl ?? cms.schoolInfo?.faviconUrl ?? SCHOOL_INFO.faviconUrl,
      mendengarUrl: body.mendengarUrl ?? cms.schoolInfo?.mendengarUrl ?? SCHOOL_INFO.mendengarUrl,
    };
    cms.socialLinks = {
      ...INITIAL_SOCIAL_LINKS,
      ...(cms.socialLinks || {}),
      facebook: body.socialFacebook ?? cms.socialLinks?.facebook ?? INITIAL_SOCIAL_LINKS.facebook,
      twitter: body.socialTwitter ?? cms.socialLinks?.twitter ?? INITIAL_SOCIAL_LINKS.twitter,
      instagram: body.socialInstagram ?? cms.socialLinks?.instagram ?? INITIAL_SOCIAL_LINKS.instagram,
      youtube: body.socialYoutube ?? cms.socialLinks?.youtube ?? INITIAL_SOCIAL_LINKS.youtube,
      email: mailtoHref,
    };
    if (normalizedNav) cms.navLinks = normalizedNav;
    if (body.activeVideoId) cms.activeVideoId = body.activeVideoId;
    cms.metaTitle = body.metaTitle ?? cms.metaTitle ?? SCHOOL_META_DEFAULTS.metaTitle;
    cms.metaDescription = body.metaDescription ?? cms.metaDescription ?? SCHOOL_META_DEFAULTS.metaDescription;
    cms.metaKeywords = body.metaKeywords ?? cms.metaKeywords ?? SCHOOL_META_DEFAULTS.metaKeywords;
    cms.updatedAt = Date.now();
    await saveServerCMSData(cms);

    // 2. Best-effort sync to SiteSetting relational table
    let updated: any = null;
    try {
      updated = await prisma.siteSetting.upsert({
        where: { id: "default" },
        update: {
          schoolName: body.schoolName,
          tagline: body.tagline,
          phone: body.phone,
          email: resolvedEmail,
          address: body.address,
          headmaster: body.headmaster,
          logoUrl: body.logoUrl,
          faviconUrl: body.faviconUrl,
          metaTitle: body.metaTitle,
          metaDescription: body.metaDescription,
          metaKeywords: body.metaKeywords,
          socialInstagram: body.socialInstagram,
          socialYoutube: body.socialYoutube,
          socialTiktok: body.socialTiktok,
          socialFacebook: body.socialFacebook,
          socialTwitter: body.socialTwitter,
          activeVideoId: body.activeVideoId,
          spmbActive: body.spmbActive !== undefined ? Boolean(body.spmbActive) : undefined,
          spmbUrl: body.spmbUrl,
          navLinks: normalizedNav ? JSON.stringify(normalizedNav) : undefined,
        },
        create: {
          id: "default",
          schoolName: cms.schoolInfo.name,
          tagline: cms.schoolInfo.motto,
          phone: cms.schoolInfo.phone,
          email: cms.schoolInfo.email,
          address: cms.schoolInfo.address,
          headmaster: cms.schoolInfo.headmaster,
          logoUrl: cms.schoolInfo.logoUrl || "/media/school/logo.webp",
          faviconUrl: cms.schoolInfo.faviconUrl || "/favicon.ico",
          metaTitle: cms.metaTitle,
          metaDescription: cms.metaDescription,
          metaKeywords: cms.metaKeywords,
          socialInstagram: cms.socialLinks.instagram,
          socialYoutube: cms.socialLinks.youtube,
          socialTiktok: "https://www.tiktok.com/@smkn3jogja",
          socialFacebook: cms.socialLinks.facebook,
          socialTwitter: cms.socialLinks.twitter,
          activeVideoId: cms.activeVideoId || "tJhzVg7Nq4g",
          spmbActive: body.spmbActive !== false,
          spmbUrl: body.spmbUrl || "https://smkn3jogja.sch.id/pengumuman/",
          navLinks: normalizedNav ? JSON.stringify(normalizedNav) : JSON.stringify(mergeNavMenuDefaults(cms.navLinks)),
        },
      });
    } catch {
      updated = body;
    }

    updated = {
      ...(typeof updated === "object" && updated ? updated : {}),
      fax: cms.schoolInfo.fax,
      mapsUrl: cms.schoolInfo.mapsUrl,
      mendengarUrl: cms.schoolInfo.mendengarUrl,
    };

    await logAuditAction({
      actor: session.email,
      action: "SETTINGS_CHANGE",
      entity: "SETTINGS",
      details: "Memperbarui konfigurasi identitas situs, SEO, dan media sosial",
      ip,
    });

    return NextResponse.json({
      status: "success",
      message: "Pengaturan situs berhasil disimpan ke database.",
      data: updated,
    });
  } catch (error: any) {
    console.error("POST /api/admin/settings error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}
