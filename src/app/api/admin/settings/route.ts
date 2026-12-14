import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth-server";
import { logAuditAction } from "@/lib/audit";
import { getServerCMSData, saveServerCMSData } from "@/lib/server-cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    let settings = null;
    try {
      settings = await prisma.siteSetting.findUnique({
        where: { id: "default" },
      });

      if (!settings) {
        settings = await prisma.siteSetting.create({
          data: { id: "default" },
        });
      }
    } catch {
      const { data } = await getServerCMSData();
      const s = data.schoolInfo || {};
      const soc = data.socialLinks || {};
      settings = {
        id: "default",
        schoolName: s.name || "SMK Negeri 3 Yogyakarta",
        tagline: s.motto || "Konsisten Mencetak Teknisi Unggul, Berkarakter Taruna & Budaya",
        phone: s.phone || "(0274) 513503",
        email: s.email || "humas@smkn3jogja.sch.id",
        address: s.address || "Jl. Robert Wolter Monginsidi No. 2, Yogyakarta",
        headmaster: s.headmaster || "Widada, S.Pd., M.Pd.",
        logoUrl: s.logoUrl || "/media/school/logo.webp",
        faviconUrl: s.faviconUrl || "/favicon.ico",
        mendengarUrl: s.mendengarUrl || "https://kamimendengar.skagata.sch.id/",
        metaTitle: data.metaTitle || "SMK Negeri 3 Yogyakarta | STM 2 Jetis Unggul & Berkarakter",
        metaDescription: data.metaDescription || "Website resmi SMK Negeri 3 Yogyakarta (STM 2 Jetis).",
        metaKeywords: data.metaKeywords || "SMK Negeri 3 Yogyakarta, STM 2 Jetis",
        socialFacebook: soc.facebook || "",
        socialTwitter: soc.twitter || "",
        socialInstagram: soc.instagram || "",
        socialYoutube: soc.youtube || "",
        activeVideoId: data.activeVideoId || "tJhzVg7Nq4g",
        navLinks: data.navLinks ? JSON.stringify(data.navLinks) : null,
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

    let updated: any = null;
    try {
      updated = await prisma.siteSetting.upsert({
        where: { id: "default" },
        update: {
          schoolName: body.schoolName,
          tagline: body.tagline,
          phone: body.phone,
          email: body.email,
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
          navLinks: body.navLinks ? JSON.stringify(body.navLinks) : undefined,
        },
        create: {
          id: "default",
          schoolName: body.schoolName || "SMK Negeri 3 Yogyakarta",
          tagline: body.tagline || "Konsisten Mencetak Teknisi Unggul, Berkarakter Taruna & Budaya",
          phone: body.phone || "(0274) 513503",
          email: body.email || "humas@smkn3jogja.sch.id",
          address: body.address || "Jl. R.W. Monginsidi No. 2, Jetis, Yogyakarta (STM 2 Jetis)",
          headmaster: body.headmaster || "Widada, S.Pd., M.Pd.",
          logoUrl: body.logoUrl || "/media/school/logo.webp",
          faviconUrl: body.faviconUrl || "/favicon.ico",
          metaTitle: body.metaTitle || "SMK Negeri 3 Yogyakarta | STM 2 Jetis Unggul & Berkarakter",
          metaDescription: body.metaDescription || "Website resmi SMK Negeri 3 Yogyakarta (STM 2 Jetis).",
          metaKeywords: body.metaKeywords || "SMK Negeri 3 Yogyakarta, STM 2 Jetis",
          socialInstagram: body.socialInstagram || "https://www.instagram.com/smkn3jogja",
          socialYoutube: body.socialYoutube || "https://www.youtube.com/@smknegeri3yogyakarta",
          socialTiktok: body.socialTiktok || "https://www.tiktok.com/@smkn3jogja",
          socialFacebook: body.socialFacebook || "https://www.facebook.com/smkn3jogja",
          socialTwitter: body.socialTwitter || "https://twitter.com/smkn3jogja",
          activeVideoId: body.activeVideoId || "tJhzVg7Nq4g",
          spmbActive: body.spmbActive !== false,
          spmbUrl: body.spmbUrl || "https://smkn3jogja.sch.id/pengumuman/",
          navLinks: body.navLinks ? JSON.stringify(body.navLinks) : null,
        },
      });
    } catch {
      const { data: cms } = await getServerCMSData();
      cms.schoolInfo = {
        ...(cms.schoolInfo || {}),
        name: body.schoolName || cms.schoolInfo?.name,
        motto: body.tagline || cms.schoolInfo?.motto,
        phone: body.phone || cms.schoolInfo?.phone,
        email: body.email || cms.schoolInfo?.email,
        address: body.address || cms.schoolInfo?.address,
        headmaster: body.headmaster || cms.schoolInfo?.headmaster,
        logoUrl: body.logoUrl || cms.schoolInfo?.logoUrl,
        faviconUrl: body.faviconUrl || cms.schoolInfo?.faviconUrl,
        mendengarUrl: body.mendengarUrl || cms.schoolInfo?.mendengarUrl,
      };
      cms.socialLinks = {
        ...(cms.socialLinks || {}),
        facebook: body.socialFacebook ?? cms.socialLinks?.facebook,
        twitter: body.socialTwitter ?? cms.socialLinks?.twitter,
        instagram: body.socialInstagram ?? cms.socialLinks?.instagram,
        youtube: body.socialYoutube ?? cms.socialLinks?.youtube,
      };
      if (Array.isArray(body.navLinks)) cms.navLinks = body.navLinks;
      if (body.activeVideoId) cms.activeVideoId = body.activeVideoId;
      cms.metaTitle = body.metaTitle || cms.metaTitle;
      cms.metaDescription = body.metaDescription || cms.metaDescription;
      cms.metaKeywords = body.metaKeywords || cms.metaKeywords;
      await saveServerCMSData(cms);
      updated = body;
    }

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
