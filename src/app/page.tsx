import HeroSection from "@/components/home/HeroSection";
import { resolveHeroPhoto } from "@/lib/heroMedia.server";
import KetarunaanCards from "@/components/home/KetarunaanCards";
import PillarStack from "@/components/home/PillarStack";
import MajorsGrid from "@/components/home/MajorsGrid";
import VideoTheater from "@/components/home/VideoTheater";
import DigitalBento from "@/components/home/DigitalBento";
import NewsCarousel from "@/components/home/NewsCarousel";
import CareerBanner from "@/components/home/CareerBanner";
import TokohQuotes from "@/components/home/TokohQuotes";

export default function HomePage() {
  const heroPhotoConfig = resolveHeroPhoto();

  return (
    <>
      {/* 1. Hero "Formasi" + Cover Sheet wrapping Section 2 (#portal-ketarunaan) */}
      <HeroSection photoConfig={heroPhotoConfig}>
        {/* 2. Quick Links Bento Grid inside Cover Sheet */}
        <KetarunaanCards />
      </HeroSection>

      {/* 3. 4 Pilar Pendidikan (--bg) */}
      <PillarStack />

      {/* 4. 8 Konsentrasi Keahlian (--bg-alt) */}
      <MajorsGrid />

      {/* 5. Galeri Video & Carousel (white / dark --bg) */}
      <VideoTheater />

      {/* 6. Portal Layanan Digital (--bg-alt) */}
      <DigitalBento />

      {/* 7. Kabar & Pengumuman Sekolah (--bg) */}
      <NewsCarousel />

      {/* 8. Bursa Kerja Khusus (white / dark --bg-alt) */}
      <CareerBanner />

      {/* 9. Pesan & Apresiasi Tokoh (Sole Dark Keynote Section before Footer) */}
      <TokohQuotes />
    </>
  );
}
