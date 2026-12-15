import type { Metadata, Viewport } from "next";
import { Inter, Source_Serif_4, Noto_Sans_Javanese } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { VisitorTracker } from "@/components/analytics/VisitorTracker";
import { isIpBlocked } from "@/lib/security";
import { extractSmartIp } from "@/lib/ip-detector";
import { resolveHeroPhoto } from "@/lib/heroMedia.server";
import { getServerCMSData } from "@/lib/server-cms";
import { SCHOOL_INFO, SCHOOL_META_DEFAULTS } from "@/lib/data-initial";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-serif",
  display: "swap",
  preload: false,
});

const notoJavanese = Noto_Sans_Javanese({
  subsets: ["javanese"],
  weight: ["400", "600"],
  variable: "--font-aksara",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  let schoolName = SCHOOL_INFO.name;
  let faviconUrl = SCHOOL_INFO.faviconUrl || "/favicon.ico";
  let logoUrl = SCHOOL_INFO.logoUrl || "/media/school/logo.webp";
  let metaTitle = SCHOOL_META_DEFAULTS.metaTitle;
  let metaDescription = SCHOOL_META_DEFAULTS.metaDescription;
  let metaKeywordsRaw = SCHOOL_META_DEFAULTS.metaKeywords;

  try {
    const { data } = await getServerCMSData();
    if (data?.schoolInfo?.name) schoolName = data.schoolInfo.name;
    if (data?.schoolInfo?.faviconUrl) faviconUrl = data.schoolInfo.faviconUrl;
    if (data?.schoolInfo?.logoUrl) logoUrl = data.schoolInfo.logoUrl;
    if (data?.metaTitle) metaTitle = data.metaTitle;
    if (data?.metaDescription) metaDescription = data.metaDescription;
    if (data?.metaKeywords) metaKeywordsRaw = data.metaKeywords;
  } catch {
    // Fallback gracefully to authentic school metadata defaults
  }

  const keywords = String(metaKeywordsRaw)
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  return {
    title: metaTitle,
    description: metaDescription,
    keywords,
    authors: [{ name: `Tim ICT & Humas ${schoolName}` }],
    icons: {
      icon: faviconUrl,
      apple: logoUrl,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Server-side IP Blacklist Enforcement
  try {
    const headerList = headers();
    const clientIp = extractSmartIp(headerList);
    const cookieHeader = headerList.get("cookie") || "";
    const isAdmin = cookieHeader.includes("skagata_admin_token");

    if (!isAdmin && isIpBlocked(clientIp)) {
      return (
        <html lang="id">
          <head>
            <title>Akses Ditolak – SKAGATA Security Shield</title>
            <meta name="viewport" content="width=device-width, initial-scale=1" />
          </head>
          <body style={{ margin: 0, background: "#000000", color: "#F5F5F7", fontFamily: "-apple-system, BlinkMacSystemFont, system-ui, sans-serif", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "1.5rem", boxSizing: "border-box" }}>
            <div style={{ maxWidth: "32rem", width: "100%", background: "#1C1C1E", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "1.5rem", padding: "2.5rem", textAlign: "center" }}>
              <h1 style={{ fontSize: "1.35rem", fontWeight: 600, margin: "0 0 0.5rem", color: "#F5F5F7" }}>Akses Ditolak</h1>
              <p style={{ fontSize: "0.9rem", color: "#A1A1A6", lineHeight: 1.5, margin: "0 0 1.5rem" }}>
                Alamat IP Anda diblokir oleh sistem keamanan <strong>SMK Negeri 3 Yogyakarta</strong> karena aktivitas mencurigakan.
              </p>
              <div style={{ background: "#2C2C2E", borderRadius: "0.75rem", padding: "1rem", fontSize: "0.85rem", textAlign: "left", marginBottom: "1.25rem", color: "#F5F5F7" }}>
                <div>Status: 403 Forbidden</div>
                <div style={{ marginTop: "0.25rem" }}>IP: {clientIp}</div>
                <div style={{ marginTop: "0.25rem" }}>Waktu: {new Date().toLocaleString("id-ID")}</div>
              </div>
              <div style={{ fontSize: "0.8rem", color: "#A1A1A6" }}>
                Hubungi tim ICT SMKN 3 Yogyakarta di ict@skagata.sch.id jika ini kekeliruan.
              </div>
            </div>
          </body>
        </html>
      );
    }
  } catch {}

  const heroPhoto = resolveHeroPhoto();

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`scroll-smooth w-full max-w-full ${inter.variable} ${sourceSerif4.variable} ${notoJavanese.variable}`}
    >
      <head>
        {heroPhoto?.portrait ? (
          <>
            <link
              rel="preload"
              as="image"
              media="(max-width: 599px)"
              href={heroPhoto.portrait.src}
              imageSrcSet={heroPhoto.portrait.avifSrcset || heroPhoto.portrait.srcset}
              imageSizes="100vw"
              type={heroPhoto.portrait.avifSrcset ? "image/avif" : undefined}
              fetchPriority="high"
            />
            {heroPhoto.src && (
              <link
                rel="preload"
                as="image"
                media="(min-width: 600px)"
                href={heroPhoto.src}
                imageSrcSet={heroPhoto.srcset}
                imageSizes="(min-width: 900px) calc(100vw - 48px), 100vw"
                fetchPriority="high"
              />
            )}
          </>
        ) : (
          heroPhoto?.src && (
            <link
              rel="preload"
              as="image"
              href={heroPhoto.src}
              imageSrcSet={heroPhoto.srcset}
              imageSizes="(min-width: 900px) calc(100vw - 48px), 100vw"
              fetchPriority="high"
            />
          )
        )}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';localStorage.removeItem('skagata_theme');}catch(e){}})();`,
          }}
        />
        {heroPhoto?.motion?.intro !== false && (
          <script
            dangerouslySetInnerHTML={{
              __html: `try{var d=document.documentElement,c=navigator.connection,n=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0],r=matchMedia("(prefers-reduced-motion:reduce)").matches,k="skagata_hero_intro",p=location.pathname;d.classList.add("js");if((p=="/"||p=="/preview-hero")&&(!n||n.type!="back_forward")&&!r&&!(c&&c.saveData)&&!scrollY&&!/[?&]p=/.test(location.search)&&!sessionStorage.getItem(k)){d.classList.add("intro");sessionStorage.setItem(k,1)}}catch(e){}`,
            }}
          />
        )}
      </head>
      <body className="font-sans antialiased w-full max-w-full bg-[var(--bg)] text-[var(--text)] selection:bg-[var(--brand-600)] selection:text-white">
        <ThemeProvider>
          <VisitorTracker />
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
