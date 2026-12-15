import schoolMedia from "./school-media.json";
export interface MajorGalleryItem {
  url: string;
  title: string;
  caption: string;
}

export interface MajorData {
  id: string;
  code: string;
  name: string;
  slug: string;
  colorBadge: string;
  badgeBg: string;
  tagline: string;
  description: string;
  aksara: string;
  coverImage: string;
  gallery: MajorGalleryItem[];
  headOfMajor: string;
  headOfMajorPhoto?: string;
  totalStudents: number;
  accreditation: string;
  competencies: string[];
  careerProspects: string[];
  industryPartners: string[];
  facilities: string[];
  studentWorks: {
    title: string;
    description: string;
    image?: string;
  }[];
}

export interface PostData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: "Berita" | "Pengumuman" | "Artikel" | "SPMB";
  coverImage: string;
  author: string;
  publishedAt: string;
  views: number;
  isFeatured?: boolean;
}

export interface VideoData {
  id: string;
  title: string;
  subtitle: string;
  speaker: string;
  description: string;
  icon: string;
  color: string;
}

export interface ServiceData {
  id: string;
  name: string;
  badge: string;
  description: string;
  url: string;
  icon: string;
  bgGradient: string;
  category: "LMS" | "Nilai" | "Perpustakaan" | "Cloud" | "Aspirasi" | "Data" | "Akademik" | "Administrasi";
}

export interface TeacherStaffData {
  id: string;
  name: string;
  nip: string;
  role: string;
  department: string;
  photo: string;
}

export interface JobData {
  id: string;
  title: string;
  company: string;
  location: string;
  type: "Full-Time" | "Magang Industri" | "Program Karir Jepang";
  deadline: string;
  description: string;
  requirements: string[];
  linkApply: string;
}

export interface CareerSettings {
  badge: string;
  title: string;
  description: string;
  photoUrl: string;
  photoBadge: string;
  photoTitle: string;
}

export const DEFAULT_CAREER_SETTINGS: CareerSettings = {
  badge: "Bursa Kerja Khusus (BKK)",
  title: "Bursa Kerja Khusus SMKN 3 Yogyakarta",
  description:
    "Layanan informasi lowongan kerja, magang industri, dan penyaluran kerja bagi siswa tingkat akhir dan alumni SMK Negeri 3 Yogyakarta, termasuk program magang teknisi ke Jepang.",
  photoUrl: "/media/school/karir-4.webp",
  photoBadge: "Dokumentasi Career Day",
  photoTitle: "Walk-in Interview Bersama Mitra Industri",
};

export interface SchoolInfo {
  name: string;
  nickname: string;
  historicName: string;
  foundedYear: number;
  status: string;
  motto: string;
  address: string;
  phone: string;
  fax: string;
  email: string;
  headmaster: string;
  logoUrl?: string;
  faviconUrl?: string;
  mapsUrl: string;
  embedMaps: string;
  stats: { label: string; value: string; sub: string }[];
  mendengarUrl?: string;
}

export const SCHOOL_INFO: SchoolInfo = {
  name: "SMK Negeri 3 Yogyakarta",
  nickname: "SKAGATA JAYA",
  historicName: "STM 2 Jetis (STM 2 Yogyakarta)",
  foundedYear: 1952,
  status: "SMK Pusat Keunggulan (SMK-PK) D.I. Yogyakarta",
  motto: "Konsisten Mencetak Teknisi Unggul, Berkarakter Taruna & Budaya",
  address: "Jl. Robert Wolter Monginsidi No. 2, Cokrodiningratan, Jetis, Kota Yogyakarta, D.I. Yogyakarta 55233",
  phone: "(0274) 513503",
  fax: "(0274) 554316",
  email: "humas@smkn3jogja.sch.id",
  headmaster: "Widada, S.Pd., M.Pd.",
  logoUrl: "/media/school/logo.webp",
  faviconUrl: "/favicon.ico",
  mapsUrl: "https://maps.google.com/?q=SMK+Negeri+3+Yogyakarta",
  embedMaps: "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d31624.921533353023!2d110.366028!3d-7.777609!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x34bffdcc5d618a71!2sSMK%20Negeri%203%20Jogja!5e0!3m2!1sen!2sid!4v1627018081002!5m2!1sen!2sid",
  mendengarUrl: "https://kamimendengar.skagata.sch.id/",
  stats: [
    { label: "Program Keahlian", value: "8", sub: "Terakreditasi A" },
    { label: "Siswa Aktif", value: "2.000+", sub: "Disiplin & Berkarakter" },
    { label: "Tahun Berdiri", value: "1952", sub: "Berdiri Sejak 1952" },
    { label: "Mitra Industri", value: "120+", sub: "Mitra Dalam & Luar Negeri" },
  ],
};

export const SCHOOL_META_DEFAULTS = {
  metaTitle: "SMK Negeri 3 Yogyakarta | Konsisten Mencetak Teknisi Unggul (STM 2 Jetis)",
  metaDescription:
    "Portal Resmi SMK Negeri 3 Yogyakarta (STM 2 Jetis) - SMK Pusat Keunggulan (SMK-PK) D.I. Yogyakarta. 8 Program Keahlian, Pendidikan Berkarakter Ketarunaan, Budaya Luhur, dan Jejaring Industri Dunia.",
  metaKeywords:
    "SMKN 3 Yogyakarta, STM 2 Jetis, Skagata, SMK Pusat Keunggulan, SMK Jogja, Pendidikan Vokasi, Ketarunaan, SPMB SMKN 3 Jogja",
};

export const PILLARS_DATA = [
  {
    id: "pilar-1",
    pillarNum: "01",
    title: "Ketarunaan (Disiplin & Integritas)",
    subtitle: "Pembinaan Karakter Siswa",
    description:
      "Pendidikan ketarunaan melatih kedisiplinan, ketahanan fisik, kepemimpinan, dan etika kerja agar siswa siap beradaptasi di lingkungan industri dan masyarakat.",
    icon: "Shield",
    accent: "from-emerald-900 to-skagata-900",
    border: "border-emerald-500/40",
    badgeBg: "bg-emerald-500/20 text-emerald-300",
  },
  {
    id: "pilar-2",
    pillarNum: "02",
    title: "Kewirausahaan (TEFA & BLUD)",
    subtitle: "Unit Usaha & Layanan Terapan",
    description:
      "Melalui Teaching Factory (TEFA) dan BLUD Skagata Solutions, siswa terlibat langsung dalam pengerjaan proyek riil dari mitra industri dan masyarakat.",
    icon: "Lightbulb",
    accent: "from-amber-800 to-amber-950",
    border: "border-amber-500/40",
    badgeBg: "bg-amber-500/20 text-amber-300",
  },
  {
    id: "pilar-3",
    pillarNum: "03",
    title: "Teknologi Terkini (Industri 4.0)",
    subtitle: "Standar Kompetensi Kejuruan",
    description:
      "Pembelajaran didukung mesin CNC industri, lab fiber optik, perangkat lunak BIM, studio siaran digital, serta kelas kemitraan industri seperti Modena Technical School.",
    icon: "Cpu",
    accent: "from-cyan-950 to-blue-950",
    border: "border-cyan-500/40",
    badgeBg: "bg-cyan-500/20 text-cyan-300",
  },
  {
    id: "pilar-4",
    pillarNum: "04",
    title: "Budaya Luhur (Keistimewaan DIY)",
    subtitle: "Pelestarian Budaya Lokal",
    description:
      "Menanamkan nilai sopan santun dan tata krama Jawa dalam keseharian, termasuk upacara berbusana adat Gagrag Ngayogyakarta dan kegiatan seni budaya tahunan.",
    icon: "Landmark",
    accent: "from-purple-950 to-slate-950",
    border: "border-purple-500/40",
    badgeBg: "bg-purple-500/20 text-purple-300",
  },
];

export const VIDEOS_DATA: VideoData[] = [
  {
    id: "tJhzVg7Nq4g",
    title: "Profil Resmi SMK Negeri 3 Yogyakarta",
    subtitle: "Profil Resmi Sekolah (Unggulan)",
    speaker: "SMK Pusat Keunggulan DIY",
    description:
      "Gambaran menyeluruh keunggulan bengkel teknik, kurikulum industri, dan kehidupan taruna-taruni STM 2 Jetis Yogyakarta.",
    icon: "Play",
    color: "text-emerald-400 bg-emerald-500/20",
  },
  {
    id: "7OoOmmRb5Ek",
    title: "Pendidikan Karakter Berbasis Ketarunaan (Bagian 1)",
    subtitle: "Pembinaan Disiplin Taruna",
    speaker: "Korps Ketarunaan Skagata",
    description:
      "Dokumentasi pembinaan fisik, mental baja, dan tata laksana apel taruna di lapangan utama kampus sekolah.",
    icon: "Shield",
    color: "text-blue-400 bg-blue-500/20",
  },
  {
    id: "URLFZN5JZUg",
    title: "Pendidikan Karakter Berbasis Ketarunaan (Bagian 2)",
    subtitle: "Kedisiplinan & Baris Berbaris",
    speaker: "Drill Taruna Tangguh",
    description:
      "Lanjutan pembentukan etos kerja disiplin, kerjasama peleton, dan kesiapan fisik prima menghadapi dunia kerja internasional.",
    icon: "Users",
    color: "text-teal-400 bg-teal-500/20",
  },
  {
    id: "o3Kzq2jUre0",
    title: "Sambutan Sri Sultan Hamengkubuwono X",
    subtitle: "Gubernur D.I. Yogyakarta",
    speaker: "Sri Sultan Hamengku Buwono X",
    description:
      "Pesan dan restu Gubernur DIY atas peran historis dan strategis SMKN 3 Jetis dalam mencetak generasi teknisi pembangun bangsa.",
    icon: "Crown",
    color: "text-amber-400 bg-amber-500/20",
  },
  {
    id: "72o_zv3jei4",
    title: "Apresiasi Ditjen Pendidikan Vokasi",
    subtitle: "Kemendikbudristek RI",
    speaker: "Wikan Sakarinto, S.T., M.Sc., Ph.D.",
    description:
      "Pesan penting mengenai link-and-match kurikulum vokasi, teaching factory, dan karakter lulusan SMK yang adaptif terhadap revolusi industri.",
    icon: "Briefcase",
    color: "text-indigo-400 bg-indigo-500/20",
  },
  {
    id: "1paxlaUfE",
    title: "Motivasi dari Sutradara Hanung Bramantyo",
    subtitle: "Sutradara & Tokoh Perfilman Nasional",
    speaker: "Hanung Bramantyo",
    description:
      "Mengapa lulusan SMK unggul: kekuatan praktek kerja nyata, kemandirian profesional di lapangan, dan kebebasan berekspresi.",
    icon: "Film",
    color: "text-rose-400 bg-rose-500/20",
  },
];

export const MAJORS_DATA: MajorData[] = [
  {
    id: "maj-bp",
    code: "BP",
    name: "Broadcasting & Perfilman",
    slug: "broadcasting-perfilman",
    colorBadge: "bg-red-600 text-white",
    badgeBg: "bg-red-500/10 text-red-500 border-red-200",
    tagline: "Kreativitas Audio-Visual & Studio Siaran Digital",
    aksara: "ꦧꦿꦺꦴꦢ꧀ꦏꦱ꧀ꦠꦶꦁꦭꦤ꧀ꦥꦼꦂꦥ꦳ꦶꦭ꧀ꦩꦤ꧀",
    coverImage: "/media/school/bp-cover.webp",
    headOfMajor: "Tri Wibowo, S.Pd.",
    headOfMajorPhoto: "/media/school/staff-331f777f37.webp",
    totalStudents: 216,
    accreditation: "A (Unggul) - LSP P1 BNSP",
    description:
      "Program Keahlian Broadcasting & Perfilman mendidik taruna dalam tata kelola produksi siaran televisi modern, sinematografi digital, manajemen multi-kamera live streaming, penulisan skenario naskah siaran, tata suara audio studio, dan pengoperasian stasiun digital Skagata TV.",
    gallery: [
      {
        url: "/media/school/bp-cover.webp",
        title: "Studio Broadcast & MCR Skagata TV",
        caption: "Studio kedap suara bertaraf broadcast profesional dengan kamera Cinema 4K dan switcher multi-channel.",
      },
      {
        url: "/media/school/bp-info-1.webp",
        title: "Tata Kamera & Tata Cahaya Studio",
        caption: "Latihan sinematografi studio, pencahayaan 3-point lighting, dan pengoperasian teleprompter.",
      },
      {
        url: "/media/school/workshop-bp-1.webp",
        title: "Editing Suite Workstation",
        caption: "Ruang editing video non-linear berbasis DaVinci Resolve dan Adobe Premiere Pro dengan Apple Mac & RTX Workstation.",
      },
      {
        url: "/media/school/workshop-bp-2.webp",
        title: "Audio Recording & Sound Mixing",
        caption: "Fasilitas rekaman vokal, sulih suara (dubbing), foley effects, dan mastering audio siaran.",
      },
    ],
    competencies: [
      "Produksi Program Siaran TV & Webcast",
      "Kamera Sinematografi & Pencahayaan Studio",
      "Editing Video Non-Linear (Premiere, DaVinci Resolve)",
      "Audio Recording & Sound Engineering Studio",
      "Manajemen Siaran Live Streaming Skagata TV",
      "Desain Motion Graphic & Visual Effects",
    ],
    careerProspects: [
      "Broadcasting Director & Production Assistant",
      "Videografer & Sinematografer Profesional",
      "Video Editor & Motion Designer",
      "Sound Engineer & Teknisi Siaran Radio/TV",
      "Content Creator & Creative Producer Digital Media",
    ],
    industryPartners: [
      "TVRI Stasiun D.I. Yogyakarta",
      "RBTV Kompas Gramedia Group",
      "Dapur Film (Hanung Bramantyo)",
      "ADiTV Yogyakarta",
      "Jawa Pos TV",
    ],
    facilities: [
      "Studio Skagata TV Kedap Suara Standar Broadcast",
      "Ruang Kontrol Siaran (Master Control Room - MCR)",
      "Lab Komputer Editing High-End Apple & PC Workstation",
      "Perangkat Kamera Cinema 4K, Gimbal, & Drone",
    ],
    studentWorks: [
      {
        title: "Film Pendek Budaya Mangajapa",
        description: "Juara Festival Film Pelajar Nasional 2025",
        image: "/media/school/video-profil.webp",
      },
      {
        title: "Live Streaming Upacara Gagrag DIY",
        description: "Liputan multi-kamera ditonton 50.000+ viewers",
        image: "/media/school/hanung.webp",
      },
    ],
  },
  {
    id: "maj-tjkt",
    code: "TJKT",
    name: "Teknik Jaringan Komputer & Telekomunikasi",
    slug: "teknik-jaringan-komputer-telekomunikasi",
    colorBadge: "bg-sky-600 text-white",
    badgeBg: "bg-sky-500/10 text-sky-600 border-sky-200",
    tagline: "Infrastruktur Jaringan Fiber Optik & Cyber Cloud Enterprise",
    aksara: "ꦠꦺꦏ꧀ꦤꦶꦏ꧀ꦗꦫꦶꦔꦤ꧀ꦏꦺꦴꦩ꧀ꦥꦸꦠꦼꦂ",
    coverImage: "/media/school/tjkt-cover.webp",
    headOfMajor: "Siti Rahmawati, S.T., M.Cs.",
    headOfMajorPhoto: "/media/school/staff-fea8149740.webp",
    totalStudents: 288,
    accreditation: "A (Unggul) - MikroTik Academy Certified",
    description:
      "TJKT membekali taruna dengan penguasaan arsitektur jaringan komputer skala enterprise, routing dan switching kelas industri, instalasi dan penyambungan kabel fiber optik mutakhir, administrasi server Linux, cloud computing AWS/Google, serta pertahanan keamanan cyber.",
    gallery: [
      {
        url: "/media/school/tjkt-cover.webp",
        title: "Laboratorium Komputer Jaringan Skagata",
        caption: "Siswa berlatih konfigurasi routing dan switching kelas industri menggunakan perangkat MikroTik dan Cisco.",
      },
      {
        url: "/media/school/tjkt-info-1.webp",
        title: "Server Rack & Data Center Mini",
        caption: "Mini data center sekolah dengan server virtualization Proxmox dan cloud storage internal.",
      },
      {
        url: "/media/school/lks-1.webp",
        title: "Fiber Optic Fusion Splicing & OTDR",
        caption: "Praktek penyambungan kabel serat optik kecepatan tinggi dan pengukuran rugi daya transmisi.",
      },
      {
        url: "/media/school/lks-2.webp",
        title: "Cyber Defense & Penetration Testing",
        caption: "Simulasi pertahanan jaringan terhadap ancaman cyber dan audit keamanan sistem informasi.",
      },
    ],
    competencies: [
      "Routing & Switching Enterprise (MikroTik MTCNA/MTCRE & Cisco CCNA)",
      "Instalasi & Splicing Fiber Optic (OTDR & Fusion Splicer)",
      "Administrasi Server Linux & Windows Server Active Directory",
      "Cloud Infrastructure & Virtualisasi (Proxmox, Docker)",
      "Keamanan Jaringan & Cyber Security Defense",
    ],
    careerProspects: [
      "Network Engineer & Administrator",
      "Fiber Optic Technician Telko",
      "System Administrator & Cloud Support",
      "Cyber Security Specialist",
      "IT Infrastructure Support Officer",
    ],
    industryPartners: [
      "PT Telkom Indonesia Tbk",
      "MikroTik Academy Latvia",
      "PT Citraweb Solusi Teknologi (Citranet)",
      "Biznet Networks",
      "Lintasarta",
    ],
    facilities: [
      "Lab Fiber Optic & Optical Time-Domain Reflectometer (OTDR)",
      "Lab Jaringan Cisco & MikroTik Routerboard Rack",
      "Data Center Server Mini Skagata",
      "Lab Komputer Perakitan & Maintenance Hardware",
    ],
    studentWorks: [
      {
        title: "Implementasi Smart Wi-Fi 6 Kampus Skagata",
        description: "Desain jaringan nirkabel mencakup seluruh komplek sekolah",
        image: "/media/school/tjkt-info-1.webp",
      },
      {
        title: "Sertifikasi Internasional MTCNA 100% Lulus",
        description: "Capaian siswa kelas XI meraih sertifikasi MikroTik Eropa",
        image: "/media/school/lks-3.webp",
      },
    ],
  },
  {
    id: "maj-dpib",
    code: "DPIB",
    name: "Desain Pemodelan & Informasi Bangunan",
    slug: "desain-pemodelan-informasi-bangunan",
    colorBadge: "bg-amber-600 text-white",
    badgeBg: "bg-amber-500/10 text-amber-600 border-amber-200",
    tagline: "Arsitektur Digital 3D BIM & Rancang Bangun Masa Depan",
    aksara: "ꦢꦺꦱꦻꦤ꧀ꦥꦼꦩꦺꦴꦢꦺꦭꦤ꧀ꦧꦔꦸꦤꦤ꧀",
    coverImage: "/media/school/dpib-cover.webp",
    headOfMajor: "Drs. Agus Triyono, M.T.",
    headOfMajorPhoto: "/media/school/staff-632be8be40.webp",
    totalStudents: 216,
    accreditation: "A (Unggul) - Autodesk Certified",
    description:
      "DPIB fokus pada pemodelan digital arsitektur dan struktur konstruksi bangunan menggunakan teknologi Building Information Modeling (BIM), gambar teknik 2D/3D AutoCAD & Revit, kalkulasi estimasi Rencana Anggaran Biaya (RAB), dan visualisasi render fotorealistik.",
    gallery: [
      {
        url: "/media/school/dpib-cover.webp",
        title: "Studio Perancangan Gambar Digital",
        caption: "Ruang kerja perancangan digital berfasilitas workstation grafis canggih dengan software Autodesk Revit dan AutoCAD.",
      },
      {
        url: "/media/school/dpib-info-1.webp",
        title: "BIM 3D Architectural Modeling",
        caption: "Pemodelan terintegrasi struktur beton, MEP (mekanikal elektrikal plumbing), dan fasad gedung bertingkat.",
      },
      {
        url: "/media/school/dpib-info-2.webp",
        title: "Survey Pengukuran Tanah Total Station",
        caption: "Praktek pemetaan lahan kontur dan leveling topografi menggunakan instrumen optik digital modern.",
      },
      {
        url: "/media/school/dpib-info-3.webp",
        title: "Plotting Gambar Kerja Arsitektur A0",
        caption: "Pencetakan gambar kerja konstruksi presisi tinggi untuk review kelayakan rancang bangun.",
      },
    ],
    competencies: [
      "Building Information Modeling (BIM) Autodesk Revit",
      "Perancangan Gambar Kerja 2D/3D AutoCAD",
      "Visualisasi Render 3D Lumion & Enscape",
      "Perhitungan Rencana Anggaran Biaya (RAB) & Bill of Quantity",
      "Survey Pengukuran Lahan dengan Total Station Digital",
    ],
    careerProspects: [
      "BIM Modeler & Coordinator",
      "Drafter Arsitektur & Sipil",
      "Estimator Biaya Konstruksi (Quantity Surveyor)",
      "Surveyor Pengukuran Tanah & Pemetaan",
      "Desainer Visualisasi 3D Interior & Eksterior",
    ],
    industryPartners: [
      "PT Wijaya Karya (Persero) Tbk",
      "PT PP (Persero) Tbk",
      "Ikatan Arsitek Indonesia (IAI) DIY",
      "PT Total Bangun Persada",
      "Perusahaan Kontraktor Konstruksi Jepang",
    ],
    facilities: [
      "Lab Komputer Desain Arsitektur Workstation RTX",
      "Alat Ukur Total Station & Digital Theodolite",
      "Studio Gambar Manual Drafting Table Standard",
      "Printer Plotter Cetak Gambar A0 Berwarna",
    ],
    studentWorks: [
      {
        title: "Desain Maket & 3D BIM Gedung Technopark",
        description: "Model perancangan gedung workshop 3 lantai bersertifikasi",
        image: "/media/school/dpib-info-4.webp",
      },
      {
        title: "Juara LKS CADD Building Bidang Konstruksi",
        description: "Medali Emas LKS Tingkat Provinsi DIY",
        image: "/media/school/dpib-info-1.webp",
      },
    ],
  },
  {
    id: "maj-tkp",
    code: "TKP",
    name: "Teknik Konstruksi & Perumahan",
    slug: "teknik-konstruksi-perumahan",
    colorBadge: "bg-emerald-700 text-white",
    badgeBg: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
    tagline: "Teknologi Beton Bertulang & Manajemen Proyek Konstruksi Hijau",
    aksara: "ꦠꦺꦏ꧀ꦤꦶꦏ꧀ꦏꦺꦴꦤ꧀ꦱ꧀ꦠꦿꦸꦏ꧀ꦱꦶꦭꦤ꧀ꦥꦼꦫꦸꦩꦲꦤ꧀",
    coverImage: "/media/school/tkp-info-1.webp",
    headOfMajor: "Budi Santosa, S.Pd., M.Eng.",
    headOfMajorPhoto: "/media/school/staff-596c0f3b81.webp",
    totalStudents: 144,
    accreditation: "A (Unggul) - BNSP Vokasi Konstruksi",
    description:
      "Program Keahlian Teknik Konstruksi dan Perumahan mencetak pelaksana konstruksi tangguh dalam pekerjaan pondasi, struktur beton bertulang, pekerjaan baja ringan, pemasangan batu bata dan plesteran presisi, plumbing sanitasi modern, serta penerapan Kesehatan & Keselamatan Kerja (K3).",
    gallery: [
      {
        url: "/media/school/tkp-info-1.webp",
        title: "Bengkel Konstruksi Bangunan & Batu",
        caption: "Praktek pembuatan adukan plesteran presisi, pemasangan dinding bata, dan pembesian struktur beton bertulang.",
      },
      {
        url: "/media/school/dpib-info-2.webp",
        title: "Fabrikasi Rangka Atap Baja Ringan",
        caption: "Pemasangan kuda-kuda dan reng truss baja ringan dengan perhitungan sudut kemiringan standar PUPR.",
      },
      {
        url: "/media/school/dpib-info-3.webp",
        title: "Laboratorium Uji Mutu Beton",
        caption: "Pengujian kuat tekan silinder beton umur 7, 14, dan 28 hari menggunakan mesin uji hidrolik berskala.",
      },
      {
        url: "/media/school/dpib-cover.webp",
        title: "Finishing Keramik & Sanitasi Plumbing",
        caption: "Pemasangan ubin granit presisi dan instalasi pipa air bersih-kotor dengan sambungan standar SNI.",
      },
    ],
    competencies: [
      "Pekerjaan Struktur Beton Bertulang & Uji Mutu",
      "Pemasangan Konstruksi Rangka Atap Baja Ringan & Plafon",
      "Instalasi Pemipaan Plumbing Air Bersih & Kotor",
      "Pekerjaan Finishing Keramik, Granit & Cat Gedung",
      "Penerapan Standar Keselamatan dan Kesehatan Kerja (K3) Konstruksi",
    ],
    careerProspects: [
      "Pelaksana Lapangan Proyek Konstruksi (Site Supervisor)",
      "Quality Control (QC) Pekerjaan Beton & Struktur",
      "Teknisi Konstruksi Perumahan & Interior",
      "Mandor / Supervisor Kontraktor Bangunan",
      "Tenaga Kerja Konstruksi Internasional di Jepang",
    ],
    industryPartners: [
      "PT Adhi Karya (Persero) Tbk",
      "PT Waskita Karya (Persero) Tbk",
      "Kementerian PUPR Bapekom Wilayah V Yogyakarta",
      "Perusahaan Konstruksi Prefabrikasi Jepang",
    ],
    facilities: [
      "Bengkel Kerja Batu, Beton, dan Finishing Bangunan Luas",
      "Bengkel Fabrikasi Rangka Baja Ringan & Kayu",
      "Mesin Uji Kuat Tekan Beton Uji Laboratorium",
      "Peralatan Laser Leveling Presisi Konstruksi",
    ],
    studentWorks: [
      {
        title: "Gazebo Taman Budaya Konstruksi Kayu Kamper",
        description: "Proyek TEFA pesanan instansi pemerintah kota",
        image: "/media/school/tkp-info-1.webp",
      },
      {
        title: "Penyaluran Kerja Konstruksi Tokyo 2026",
        description: "Lulusan langsung diberangkatkan kontrak kerja resmi Jepang",
        image: "/media/school/dpib-info-4.webp",
      },
    ],
  },
  {
    id: "maj-te",
    code: "TE",
    name: "Teknik Elektronika",
    slug: "teknik-elektronika",
    colorBadge: "bg-indigo-600 text-white",
    badgeBg: "bg-indigo-500/10 text-indigo-600 border-indigo-200",
    tagline: "Otomasi Industri, Robotika Sensorik & Smart IoT Terintegrasi",
    aksara: "ꦠꦺꦏ꧀ꦤꦶꦏ꧀ꦲꦺꦭꦺꦏ꧀ꦠꦿꦺꦴꦤꦶꦏ",
    coverImage: "/media/school/elektronika-cover.webp",
    headOfMajor: "Ir. Bambang Haryadi, M.T.",
    headOfMajorPhoto: "/media/school/staff-e17146a5fd.webp",
    totalStudents: 288,
    accreditation: "A (Unggul) - Kelas Industri Modena",
    description:
      "Teknik Elektronika SMKN 3 Yogyakarta mendidik taruna dalam rekayasa mikrokontroler Arduino/ESP32, pemrograman PLC industri (Omron/Siemens), perancangan sirkuit PCB otomatis, sistem sensorik robotika, smart home appliances bersama Modena, dan elektronika daya terapan.",
    gallery: [
      {
        url: "/media/school/elektronika-cover.webp",
        title: "Modena Technical School Lab",
        caption: "Pusat pelatihan teknisi perlengkapan rumah tangga pintar (smart home appliances) bersama PT MODENA Indonesia.",
      },
      {
        url: "/media/school/elektronika-info-1.webp",
        title: "Trainer PLC & Otomasi Pabrik",
        caption: "Pemrograman PLC Omron & Siemens untuk mengendalikan conveyor belt pneumatik dan aktuator industri.",
      },
      {
        url: "/media/school/modena-1.webp",
        title: "Robotika Mobile & Automated Guided Vehicle",
        caption: "Riset dan perakitan robot pembawa logistik otonom berbasis sensor ultrasonik dan mikroprosesor.",
      },
      {
        url: "/media/school/modena-2.webp",
        title: "Laboratorium Desain & Soldering PCB",
        caption: "Perancangan skematik dan perakitan komponen elektronika SMD dengan stasiun pemanas digital.",
      },
    ],
    competencies: [
      "Pemrograman Mikrokontroler & Internet of Things (IoT)",
      "Perancangan Sirkuit PCB dengan Software CAD Eagle / Altium",
      "Pemrograman PLC (Programmable Logic Controller) & HMI Industri",
      "Perbaikan & Perawatan Peralatan Audio-Video & Smart Home",
      "Teknologi Robotika Otomasi Pabrik",
    ],
    careerProspects: [
      "Teknisi Otomasi & Robotika Industri Pabrik",
      "IoT Hardware Developer & Firmware Specialist",
      "Service Engineer Home Appliances Modena",
      "Teknisi Instrumentasi & Kontrol Elektronika",
      "Maintenance Technician Industri Manufaktur",
    ],
    industryPartners: [
      "MODENA Indonesia (Modena Technical School)",
      "PT Omron Electronics Indonesia",
      "PT Panasonic Gobel Indonesia",
      "PT Hartono Istana Teknologi (Polytron)",
      "Schneider Electric Indonesia",
    ],
    facilities: [
      "Laboratorium Otomasi PLC & Robotika Industri",
      "Lab Modena Technical School Lengkap Peralatan Uji",
      "Lab Desain PCB & Mesin CNC PCB Milling",
      "Peralatan Ukur Digital Oscilloscope & Logic Analyzer",
    ],
    studentWorks: [
      {
        title: "Smart Energy Monitoring System IoT",
        description: "Perangkat pemantau daya listrik gedung real-time via smartphone",
        image: "/media/school/elektronika-info-1.webp",
      },
      {
        title: "Robot Pengantar Logistik Pabrik AGV",
        description: "Robot otonom pemandu jalur sensorik magnetik",
        image: "/media/school/modena-3.webp",
      },
    ],
  },
  {
    id: "maj-titl",
    code: "TITL",
    name: "Teknik Ketenagalistrikan",
    slug: "teknik-ketenagalistrikan",
    colorBadge: "bg-yellow-600 text-white",
    badgeBg: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
    tagline: "Distribusi Tenaga Listrik Tegangan Menengah & Panel Industri",
    aksara: "ꦠꦺꦏ꧀ꦤꦶꦏ꧀ꦏꦺꦠꦺꦤꦒꦭꦶꦱ꧀ꦠꦿꦶꦏꦤ꧀",
    coverImage: "/media/school/listrik-cover.webp",
    headOfMajor: "Drs. Eko Prasetyo, M.T.",
    headOfMajorPhoto: "/media/school/staff-632be8be40.webp",
    totalStudents: 288,
    accreditation: "A (Unggul) - Sertifikasi Standar PLN & KESDM",
    description:
      "TITL membekali taruna keahlian instalasi penerangan dan tenaga gedung bertingkat, perakitan panel kendali motor listrik 3 fasa, instalasi energi baru terbarukan (Pembangkit Listrik Tenaga Surya - PLTS), keselamatan kerja bahaya arus listrik, serta standarisasi PUIL.",
    gallery: [
      {
        url: "/media/school/listrik-cover.webp",
        title: "Bengkel Panel Distribusi Tenaga 3 Fasa",
        caption: "Instalasi dan pengawatan panel listrik industri, kontaktor magnetik, thermal overload, dan busbar tembaga.",
      },
      {
        url: "/media/school/listrik-info-1.webp",
        title: "Uji Kendali Motor Listrik & Inverter VFD",
        caption: "Pengendalian kecepatan motor induksi 3 fasa menggunakan Variable Frequency Drive dan Smart Relay.",
      },
      {
        url: "/media/school/modena-3.webp",
        title: "Pembangkit Listrik Tenaga Surya (PLTS Rooftop)",
        caption: "Praktek instalasi solar cell on-grid/off-grid, inverter surya, dan pemantauan efisiensi energi terbarukan.",
      },
      {
        url: "/media/school/lks-1.webp",
        title: "Instalasi Penerangan Gedung Sesuai PUIL",
        caption: "Pemasangan instalasi listrik gedung komersial dengan standar proteksi ELCB dan pentanahan grounding.",
      },
    ],
    competencies: [
      "Instalasi Penerangan & Daya Gedung Komersial Sesuai PUIL",
      "Perakitan Panel Kontrol Distribusi Listrik & Motor Listrik 3 Fasa",
      "Otomasi Kontrol Motor Listrik Berbasis Inverter VFD & Smart Relay",
      "Perencanaan & Pemasangan Pembangkit Listrik Tenaga Surya (PLTS Rooftop)",
      "Pemeliharaan Trafo Distribusi & Genset Emergency",
    ],
    careerProspects: [
      "Instalatur Listrik Gedung Bersertifikat Badan Registrasi ESDM",
      "Panel Builder & Kontrol Elektrikal Industri",
      "Teknisi Pembangkit Listrik Tenaga Surya (Solar PV Technician)",
      "Petugas Pemeliharaan Gardu & Jaringan Distribusi PLN",
      "Electrical Maintenance Engineer Gedung Bertingkat",
    ],
    industryPartners: [
      "PT PLN (Persero) Distribusi DIY & Jateng",
      "PT Schneider Electric Manufacturing Batam",
      "PT Legrand Indonesia",
      "Asosiasi Kontraktor Listrik Indonesia (AKLI)",
    ],
    facilities: [
      "Lab Instalasi Tenaga Listrik Industri Berkapasitas 3 Fasa",
      "Instalasi Praktek Panel Surya (PLTS On-Grid & Off-Grid)",
      "Bench Pengujian Motor Induksi 3 Fasa & Soft Starter",
      "Training Box Smart Relay & Inverter Siemens",
    ],
    studentWorks: [
      {
        title: "Instalasi PLTS Rooftop 10 kWp Kampus Skagata",
        description: "Pembangkit surya mandiri menyuplai listrik gedung utama",
        image: "/media/school/listrik-info-1.webp",
      },
      {
        title: "Panel Otomatisasi Pompa Air Terpadu",
        description: "Pesanan unit BLUD dari pengelola perumahan di Yogyakarta",
        image: "/media/school/modena-1.webp",
      },
    ],
  },
  {
    id: "maj-tkro",
    code: "TKRO",
    name: "Teknik Kendaraan Ringan Otomotif",
    slug: "teknik-kendaraan-ringan-otomotif",
    colorBadge: "bg-red-700 text-white",
    badgeBg: "bg-red-500/10 text-red-700 border-red-200",
    tagline: "Teknologi Kendaraan Modern, Sistem Injeksi EFI & Electric Vehicle",
    aksara: "ꦠꦺꦏ꧀ꦤꦶꦏ꧀ꦏꦼꦤ꧀ꦢꦫꦄꦤ꧀ꦫꦶꦔꦤ꧀",
    coverImage: "/media/school/otomotif-cover.webp",
    headOfMajor: "Widodo, M.Pd.",
    headOfMajorPhoto: "/media/school/staff-1a2031617e.webp",
    totalStudents: 288,
    accreditation: "A (Unggul) - Bengkel Resmi TEFA APM",
    description:
      "Teknik Otomotif mendidik taruna menguasai perawatan dan overhaul mesin bensin injeksi EFI, mesin diesel common rail, transmisi manual dan matic, sistem kelistrikan bodi mobil modern, AC digital kendaraan, spooring-balancing, serta dasar teknologi Electric Vehicle (EV).",
    gallery: [
      {
        url: "/media/school/otomotif-cover.webp",
        title: "Bengkel Resmi TEFA Skagata Auto Service",
        caption: "Bengkel mobil standar APM dengan 4 unit car lift hidrolik, melayani tune-up, ganti oli, dan perbaikan umum masyarakat.",
      },
      {
        url: "/media/school/otomotif-info-1.webp",
        title: "Overhaul Mesin Bensin EFI & Common Rail",
        caption: "Bongkar pasang kepala silinder, kalibrasi celah katup, dan pengukuran keausan poros engkol dengan mikrometer.",
      },
      {
        url: "/media/school/karir-1.webp",
        title: "Komputerisasi Spooring 3D & Wheel Balancing",
        caption: "Penyetelan sudut camber, caster, dan toe-in roda kendaraan menggunakan kamera 3D sensorik berakurasi tinggi.",
      },
      {
        url: "/media/school/karir-2.webp",
        title: "Diagnostik Engine Scanner OBD II",
        caption: "Pendeteksian error kode DTC (Diagnostic Trouble Code) dan analisis data live sensor mesin mobil terkini.",
      },
    ],
    competencies: [
      "Diagnostik Kerusakan Engine Management System Menggunakan Scanner",
      "Tune Up & Overhaul Engine Bensin EFI & Diesel Common Rail",
      "Sistem Transmisi Otomatis (CVT & Planetary) & Manual Drive Train",
      "Sistem AC Mobil Digital & Perbaikan Kelistrikan Bodi",
      "Sistem Rem ABS, EPS Steering & Chassis Wheel Alignment (Spooring 3D)",
    ],
    careerProspects: [
      "Teknisi Bengkel Resmi APM (Toyota, Honda, Daihatsu, Suzuki, Mitsubishi)",
      "Service Advisor & Teknisi Diagnostik Otomotif",
      "Teknisi Kendaraan Listrik (EV Service Specialist)",
      "Owner Wirausaha Bengkel Mobil Mandiri",
      "Mekanik Otomotif di Industri Manufaktur Perakitan Mobil",
    ],
    industryPartners: [
      "PT Astra Daihatsu Motor (Kelas Binaan Daihatsu)",
      "PT Nasmoco Toyota D.I. Yogyakarta",
      "PT Sumber Baru Mobil Suzuki",
      "PT Borobudur Oto Mobil Mitsubishi Motors",
      "Perusahaan Perakitan Otomotif Jepang",
    ],
    facilities: [
      "Bengkel TEFA Skagata Auto Service dengan 4 Car Lift Hidrolik",
      "Mesin Scanner Diagnostik Engine OBD II Komprehensif",
      "Alat Spooring 3D & Balancing Roda Komputerisasi",
      "Trainer Sistem AC Mobil R134a & Engine Cut Model",
    ],
    studentWorks: [
      {
        title: "Mobil Listrik Riset Taruna Skagata EV-01",
        description: "Kendaraan prototipe listrik bertenaga baterai lithium",
        image: "/media/school/otomotif-info-1.webp",
      },
      {
        title: "Layanan Service Berkala TEFA Skagata Auto",
        description: "Melayani ratusan mobil konsumen umum setiap bulannya",
        image: "/media/school/karir-3.webp",
      },
    ],
  },
  {
    id: "maj-tp",
    code: "TP",
    name: "Teknik Mesin (Pemesinan)",
    slug: "teknik-pemesinan",
    colorBadge: "bg-slate-800 text-white",
    badgeBg: "bg-slate-500/10 text-slate-800 border-slate-200",
    tagline: "Presisi Tinggi, Pemrograman CNC Machining & Rekayasa Manufaktur",
    aksara: "ꦠꦺꦏ꧀ꦤꦶꦏ꧀ꦥꦼꦩꦼꦱꦶꦤꦤ꧀",
    coverImage: "/media/school/mesin-cover.webp",
    headOfMajor: "Ir. Bambang Haryadi, M.T.",
    headOfMajorPhoto: "/media/school/staff-e17146a5fd.webp",
    totalStudents: 288,
    accreditation: "A (Unggul) - CNC Center Terakreditasi BNSP",
    description:
      "Teknik Pemesinan merupakan salah satu jurusan tertua dan paling prestisius di SMKN 3 Yogyakarta (STM 2 Jetis). Siswa dididik mengoperasikan mesin bubut konvensional presisi mikro, mesin frais horizontal/vertikal, pemrograman CNC Milling & Turning dengan CAD/CAM Mastercam, serta pengelasan SMAW/MIG/TIG.",
    gallery: [
      {
        url: "/media/school/mesin-cover.webp",
        title: "CNC Machining Center & Bengkel Bubut",
        caption: "Fasilitas bengkel manufaktur terbesar dengan 4 unit CNC Milling, 3 CNC Turning, dan 40+ mesin bubut presisi.",
      },
      {
        url: "/media/school/mesin-info-1.webp",
        title: "Pemrograman CNC Mastercam CAD/CAM",
        caption: "Simulasi jalur pahat perkakas (toolpath) dan eksekusi pemesinan kontur 3D presisi toleransi 0.01 mm.",
      },
      {
        url: "/media/school/krida-1.webp",
        title: "Pemesinan Bubut & Frais Konvensional",
        caption: "Pembuatan poros bertingkat, ulir metrik/withworth, roda gigi heliks, dan alur pasak presisi tinggi.",
      },
      {
        url: "/media/school/krida-2.webp",
        title: "Fabrikasi Pengelasan SMAW & TIG Argon",
        caption: "Pengelasan pipa dan pelat posisi 1G, 2G, 3G, hingga 6G dengan uji penetrasi las berstandar industri.",
      },
    ],
    competencies: [
      "Pemrograman & Pengoperasian CNC Milling & Turning (G-Code & Mastercam)",
      "Pemesinan Bubut Konvensional Tingkat Presisi Tinggi (Toleransi Mikro)",
      "Pemesinan Frais / Milling Roda Gigi, Alur & Bidang Rata Kompleks",
      "Pengelasan Busur Listrik SMAW, MIG/MAG, dan TIG Argon",
      "Metrologi Industri & Pengukuran Presisi Menggunakan Mikrometer & CMM",
    ],
    careerProspects: [
      "Programmer & Operator CNC Manufaktur Presisi",
      "Machinist Ahli Bubut & Frais Industri Berat",
      "Welder Bersertifikat Internasional (Pengelasan Pipa & Konstruksi)",
      "Quality Control Inspector Dimensi Komponen Manufaktur",
      "Teknisi Manufaktur Kontrak Kerja di Industri Otomotif/Mesin Jepang",
    ],
    industryPartners: [
      "PT Komatsu Indonesia",
      "PT Astra Otoparts Tbk",
      "PT Mega Andalan Kalasan (MAK)",
      "PT Yogya Presisi Tehnikatama Industri (YPTI)",
      "Perusahaan Industri Manufaktur Logam Jepang",
    ],
    facilities: [
      "CNC Center: 4 Unit CNC Milling & 3 Unit CNC Turning",
      "Bengkel Bubut Konvensional Memiliki 40+ Mesin Bubut Presisi",
      "Bengkel Frais Dilengkapi Mesin Frais Universal",
      "Bengkel Pengelasan Standar Industri Bersekat & Blower Khusus",
    ],
    studentWorks: [
      {
        title: "Komponen Presisi Pesanan Industri YPTI",
        description: "Produksi massal sparepart cetakan injeksi plastik berstandar ISO",
        image: "/media/school/mesin-info-1.webp",
      },
      {
        title: "Medali Emas LKS Nasional CNC Milling",
        description: "Prestasi puncak taruna mesin mewakili D.I. Yogyakarta",
        image: "/media/school/krida-3.webp",
      },
    ],
  },
];

export const SERVICES_DATA: ServiceData[] = [
  {
    id: "srv-kelulusan",
    name: "KELULUSAN",
    badge: "Tahun 2026",
    description: "Informasi kelulusan siswa tahun ajaran berjalan.",
    url: "https://kelulusansmk.my.id",
    icon: "GraduationCap",
    bgGradient: "from-emerald-600 to-teal-800",
    category: "Akademik",
  },
  {
    id: "srv-kelasiber",
    name: "KELASIBER",
    badge: "E-Learning",
    description: "LMS berbasis Moodle untuk materi pembelajaran, tugas, dan ujian daring.",
    url: "http://kelasiber.skagata.sch.id",
    icon: "Chalkboard",
    bgGradient: "from-slate-900 to-emerald-950",
    category: "LMS",
  },
  {
    id: "srv-skagatatv",
    name: "SKAGATA TV",
    badge: "Kanal Video",
    description: "Saluran YouTube resmi karya siswa, liputan kegiatan, dan video pembelajaran.",
    url: "https://www.youtube.com/c/SkagataTV/videos",
    icon: "Tv",
    bgGradient: "from-red-600 to-rose-800",
    category: "Data",
  },
  {
    id: "srv-opac",
    name: "OPAC Widura",
    badge: "Perpustakaan",
    description: "Katalog pencarian koleksi buku dan referensi Perpustakaan Widura.",
    url: "http://opac.smkn3jogja.sch.id:5776/",
    icon: "BookOpen",
    bgGradient: "from-amber-600 to-orange-800",
    category: "Perpustakaan",
  },
  {
    id: "srv-dapodik",
    name: "DAPODIK",
    badge: "Kemdikbud",
    description: "Pangkalan Data Pokok Pendidikan untuk data guru, staf, dan siswa.",
    url: "http://sia.smkn3jogja.sch.id:5774",
    icon: "Database",
    bgGradient: "from-blue-600 to-sky-800",
    category: "Data",
  },
  {
    id: "srv-rspk",
    name: "RSPK",
    badge: "Pusat Keunggulan",
    description: "Aplikasi penilaian dan rapor program SMK Pusat Keunggulan.",
    url: "http://sia.smkn3jogja.sch.id:7252",
    icon: "Award",
    bgGradient: "from-teal-600 to-emerald-800",
    category: "Nilai",
  },
  {
    id: "srv-mpd",
    name: "MPD (Penilaian)",
    badge: "Nilai Siswa",
    description: "Sistem penilaian bagi guru dan wali kelas untuk rekapitulasi nilai rapor.",
    url: "http://sia.smkn3jogja.sch.id:3780/",
    icon: "Calculator",
    bgGradient: "from-purple-600 to-indigo-800",
    category: "Nilai",
  },
  {
    id: "srv-paperless",
    name: "PAPERLESS CLOUD",
    badge: "Penyimpanan",
    description: "Penyimpanan berkas administrasi dan dokumen digital sekolah.",
    url: "http://cloud.skagata.sch.id:9070/",
    icon: "Cloud",
    bgGradient: "from-emerald-700 to-green-900",
    category: "Cloud",
  },
];

export const POSTS_DATA: PostData[] = [
  {
    id: "post-1",
    title: "SMKN 3 Yogyakarta Perluas Akses Kebekerjaan ke Jepang, Hadirkan Owner Perusahaan Konstruksi",
    slug: "smkn-3-yogyakarta-perluas-akses-kebekerjaan-ke-jepang-hadirkan-owner-perusahaan-konstruksi",
    excerpt: "Memperkuat jembatan penyaluran alumni teknik langsung bekerja di industri konstruksi Tokyo & Osaka, Jepang melalui rekrutmen eksklusif di aula sekolah.",
    content: `
      <p>YOGYAKARTA – SMK Negeri 3 Yogyakarta (STM 2 Jetis) terus memperkokoh reputasinya sebagai SMK Pusat Keunggulan bertaraf global. Bekerja sama dengan konsorsium industri Jepang, sekolah secara resmi menghadirkan owner perusahaan konstruksi kenamaan dari Tokyo dan Osaka untuk melakukan seleksi langsung taruna-taruni tingkat akhir dan alumni.</p>
      <p>Kepala SMKN 3 Yogyakarta, Widodo, M.Pd., menyampaikan bahwa langkah strategis ini selaras dengan program link-and-match Kemendikbudristek untuk mempertemukan lulusan vokasi dengan pasar kerja internasional berstandar tinggi.</p>
      <h3>Kebutuhan Teknisi Bersertifikasi di Jepang</h3>
      <p>Dalam pertemuan tersebut, pihak industri Jepang mengapresiasi tingginya kedisiplinan dan mentalitas taruna SMKN 3 Yogyakarta. Para siswa yang lolos seleksi akan mengikuti pembekalan intensif bahasa Jepang (JLPT N4/N3) serta adaptasi standar K3 konstruksi Jepang sebelum diberangkatkan dengan fasilitas gaji penuh, asuransi, dan jenjang karir terjamin.</p>
      <p>"Karakter ketarunaan yang ditanamkan di SMKN 3 Yogyakarta membuat lulusannya memiliki ketahanan mental prima dan etos kerja yang sangat cocok dengan budaya kerja di Jepang," ujar perwakilan pimpinan industri Jepang.</p>
    `,
    category: "Berita",
    coverImage: "/media/school/jepang-2.webp",
    author: "Tim Humas Skagata",
    publishedAt: "2026-09-08",
    views: 1420,
    isFeatured: true,
  },
  {
    id: "post-2",
    title: "SMKN 3 Yogyakarta Hidupkan Nilai Keistimewaan DIY Lewat Upacara Berbahasa Jawa dan Gagrag Yogyakarta",
    slug: "smkn-3-yogyakarta-hidupkan-nilai-keistimewaan-diy-lewat-upacara-berbahasa-jawa-dan-gagrag-yogyakarta",
    excerpt: "Penanaman karakter luhur sopan santun dan busana adat Mataram Ngayogyakarta bagi ribuan taruna-taruni Skagata memperingati Hari Keistimewaan DIY.",
    content: `
      <p>YOGYAKARTA – Ribuan siswa, guru, dan tenaga kependidikan SMK Negeri 3 Yogyakarta memadati lapangan upacara dengan mengenakan busana adat Gagrag Ngayogyakarta lengkap. Upacara bendera dilaksanakan sepenuhnya menggunakan bahasa Jawa krama inggil sebagai bentuk penghormatan dan pelestarian nilai keistimewaan D.I. Yogyakarta.</p>
      <p>Kepala Sekolah dalam amanatnya menekankan bahwa kemajuan penguasaan teknologi vokasi 4.0 harus berakar kuat pada nilai-nilai budaya dan adab luhur. "Teknisi Skagata tidak hanya cerdas merakit mesin dan memprogram komputer, tetapi juga memiliki tata krama, unggah-ungguh, dan kehalusan budi pekerti khas Yogyakarta," tuturnya.</p>
    `,
    category: "Berita",
    coverImage: "/media/school/budaya-1.webp",
    author: "Tim Publikasi Budaya",
    publishedAt: "2026-08-31",
    views: 980,
  },
  {
    id: "post-3",
    title: "Perkuat Kemitraan Industri, Kelas MODENA Disiapkan Jadi Modena Technical School",
    slug: "perkuat-kemitraan-industri-kelas-modena-disiapkan-jadi-modena-technical-school",
    excerpt: "Program link-and-match menghadirkan sertifikasi kompetensi industri appliances berstandar internasional bagi taruna jurusan elektronika dan ketenagalistrikan.",
    content: `
      <p>YOGYAKARTA – SMK Negeri 3 Yogyakarta menjalin peningkatan kemitraan strategis bersama PT MODENA Indonesia. Ruang kelas dan laboratorium praktek kini resmi ditingkatkan fasilitasnya menjadi 'Modena Technical School', pusat pelatihan teknisi home appliances terlengkap di Jawa Bagian Tengah.</p>
      <p>Melalui kurikulum khusus ini, siswa mempelajari langsung teknologi kompor induksi, smart refrigerator, oven digital, serta sistem pendingin hemat energi, dengan jaminan sertifikasi industri dan peluang rekrutmen kerja langsung di service center Modena seluruh Indonesia.</p>
    `,
    category: "Berita",
    coverImage: "/media/school/modena-2.webp",
    author: "Tim Humas & Hubin",
    publishedAt: "2026-08-19",
    views: 1150,
  },
  {
    id: "post-4",
    title: "FESTA MANGAJAPA, 2.000 Siswa SMKN 3 Yogyakarta Hidupkan Seni dan Budaya di Usia ke-61",
    slug: "festa-mangajapa-2-000-siswa-smkn-3-yogyakarta-hidupkan-seni-dan-budaya-di-usia-ke-61",
    excerpt: "Perayaan HUT Mangajapa menyajikan parade kirab budaya nusantara, pameran inovasi mesin, dan kreasi teknologi karya taruna-taruni.",
    content: `
      <p>YOGYAKARTA – Semarak perayaan ulang tahun Festa Mangajapa di kampus STM 2 Jetis Yogyakarta berlangsung meriah dengan partisipasi lebih dari 2.000 siswa. Berbagai kesenian tradisional dipadukan dengan pameran prototipe teknologi bengkel 8 jurusan, menumbuhkan rasa bangga almamater.</p>
    `,
    category: "Berita",
    coverImage: "/media/school/festa-1.webp",
    author: "OSIS & MPK Skagata",
    publishedAt: "2026-08-20",
    views: 890,
  },
  {
    id: "post-5",
    title: "Pengumuman Hasil Akhir Seleksi Penerimaan Murid Baru (SPMB) SMKN 3 Yogyakarta Tahun 2026",
    slug: "pengumuman-hasil-akhir-seleksi-penerimaan-murid-baru-spmb-smkn-3-yogyakarta-2026",
    excerpt: "Hasil seleksi resmi calon taruna baru jalur zonasi, prestasi, dan afirmasi tahun ajaran 2026/2027 dapat diakses secara transparan beserta panduan daftar ulang.",
    content: `
      <p>Berdasarkan Surat Keputusan Kepala SMK Negeri 3 Yogyakarta tentang Hasil Seleksi Penerimaan Murid Baru (SPMB) Provinsi D.I. Yogyakarta Tahun Pelajaran 2026/2027, diumumkan daftar nama calon taruna-taruni yang dinyatakan DITERIMA pada 8 program keahlian.</p>
      <p>Calon taruna diwajibkan melakukan daftar ulang secara daring dan verifikasi berkas fisik di aula sekolah sesuai jadwal yang ditentukan dengan membawa dokumen kelulusan asli.</p>
    `,
    category: "Pengumuman",
    coverImage: "/media/school/logo.webp",
    author: "Panitia SPMB Skagata",
    publishedAt: "2026-06-26",
    views: 3450,
  },
  {
    id: "post-6",
    title: "SMKN 3 Yogyakarta Jadi Tuan Rumah LKS Tingkat Provinsi DIY: Pacu Semangat Kompetitif Siswa Vokasi",
    slug: "smkn-3-yogyakarta-jadi-tuan-rumah-lks-tingkat-provinsi-diy-pacu-semangat-kompetitif",
    excerpt: "Ajang bergengsi Lomba Keterampilan Siswa (LKS) mempertandingkan keahlian CNC Milling, Welding, Electrical Installation, dan Bricklaying di bengkel modern Skagata.",
    content: `
      <p>YOGYAKARTA – SMK Negeri 3 Yogyakarta kembali dipercaya sebagai tuan rumah penyelenggaraan Lomba Keterampilan Siswa (LKS) SMK Tingkat Provinsi DIY. Bengkel CNC Machining Center dan Laboratorium Elektro Skagata menjadi saksi persaingan ketat para talenta vokasi terbaik se-DIY.</p>
    `,
    category: "Artikel",
    coverImage: "/media/school/lks-1.webp",
    author: "Drs. Eko Prasetyo",
    publishedAt: "2026-04-08",
    views: 740,
  },
  {
    id: "post-7",
    title: "Career Day SMKN 3 Yogyakarta: Jembatani Dunia Pendidikan dengan 40+ Perusahaan Industri Nasional",
    slug: "career-day-smkn-3-yogyakarta-jembatani-dunia-pendidikan-dengan-industri",
    excerpt: "Bursa Kerja Khusus (BKK) menyelenggarakan job fair dan walk-in interview langsung dari industri otomotif, konstruksi sipil, manufaktur logam, dan telekomunikasi.",
    content: `
      <p>YOGYAKARTA – Bursa Kerja Khusus (BKK) SMK Negeri 3 Yogyakarta sukses menghelat Skagata Career Day yang dihadiri oleh 40 lebih mitra industri bonafide. Ratusan alumni dan siswa kelas XII langsung mengikuti proses rekrutmen kerja dan psikotes di tempat.</p>
    `,
    category: "Artikel",
    coverImage: "/media/school/karir-4.webp",
    author: "Koordinator BKK",
    publishedAt: "2025-09-19",
    views: 1280,
  },
];

export const TEACHERS_DATA: TeacherStaffData[] = (schoolMedia.teachers && schoolMedia.teachers.length > 0)
  ? (schoolMedia.teachers as TeacherStaffData[])
  : [
      {
        id: "tch-1",
        name: "WIDADA, S.Pd., M.Pd.",
        nip: "19680512 199403 1 008",
        role: "Kepala Sekolah",
        department: "Pendidik",
        photo: "/media/school/staff-331f777f37.webp",
      },
    ];

export const JOBS_DATA: JobData[] = [
  {
    id: "job-1",
    title: "Teknisi Konstruksi Bangunan & Sipil (Tokyo & Osaka, Jepang)",
    company: "Konsorsium Konstruksi Mitra Jepang",
    location: "Tokyo & Osaka, Jepang",
    type: "Program Karir Jepang",
    deadline: "2026-11-30",
    description:
      "Program rekrutmen kerja formal ke Jepang untuk alumni SMKN 3 Yogyakarta program DPIB, TKP, TITL, dan TP. Kontrak kerja 3-5 tahun dengan visa Tokutei Ginou / Gijinkoku.",
    requirements: [
      "Lulusan SMK Negeri 3 Yogyakarta jurusan DPIB, TKP, TITL, TP",
      "Kondisi fisik prima dan sehat jasmani/rohani",
      "Lulus tes wawancara user dan bersedia mengikuti pelatihan bahasa Jepang",
      "Memiliki sertifikat kompetensi keahlian LSP P1",
    ],
    linkApply: "https://smkn3yk.sch.id/telusuri/lowongan",
  },
  {
    id: "job-2",
    title: "Home Appliances Service Specialist",
    company: "PT MODENA Indonesia",
    location: "Yogyakarta & Jawa Tengah",
    type: "Full-Time",
    deadline: "2026-10-31",
    description:
      "Peluang karir langsung bagi lulusan Teknik Elektronika dan Teknik Ketenagalistrikan untuk ditempatkan sebagai teknisi resmi MODENA.",
    requirements: [
      "Lulusan Teknik Elektronika atau Listrik SMKN 3 Yogyakarta",
      "Memahami sirkuit daya, kontrol mikrokontroler, dan sistem pendingin",
      "Memiliki SIM C dan kendaraan pribadi",
      "Komunikatif dan berorientasi pada kepuasan pelanggan",
    ],
    linkApply: "https://smkn3yk.sch.id/telusuri/lowongan",
  },
  {
    id: "job-3",
    title: "Junior Machining & CNC Operator",
    company: "PT Yogya Presisi Tehnikatama Industri (YPTI)",
    location: "Sleman, D.I. Yogyakarta",
    type: "Full-Time",
    deadline: "2026-10-15",
    description:
      "Operator mesin bubut, frais, dan CNC Milling untuk pembuatan mold plastik & komponen presisi tinggi manufaktur aerospace.",
    requirements: [
      "Lulusan Teknik Pemesinan SMKN 3 Yogyakarta",
      "Mampu membaca gambar teknik 2D/3D",
      "Mampu mengoperasikan alat ukur presisi (Mikrometer, Vernier Caliper)",
      "Disiplin, teliti, dan siap bekerja sistem shift",
    ],
    linkApply: "https://smkn3yk.sch.id/telusuri/lowongan",
  },
];

export interface TimelineItem {
  id: string;
  year: string;
  title: string;
  badge: string;
  description: string;
  image?: string;
}

export interface ArchivePhoto {
  id: string;
  title: string;
  caption: string;
  year: string;
  image: string;
  tag: string;
}

export interface FacilityItem {
  id: string;
  title: string;
  category: string;
  image: string;
  desc: string;
  equipment?: string[];
}

export interface SchoolIdentityData {
  namaSekolah: string;
  npsn: string;
  bentukSekolah: string;
  statusSekolah: string;
  alamat: string;
  statusKepemilikan: string;
  nomorTelpon: string;
  nomorFax: string;
  email: string;
  website: string;
  sertifikasiIso: string;
  aksesInternet: string;
  kompetensiKeahlian: string[];
  akreditasi: string;
  jumlahRombel: string;
  jumlahGuru: string;
  jumlahTendik: string;
}

export interface HistoryHeroData {
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  imageTag: string;
  imageCaption: string;
}

export interface SchoolProfile {
  headmasterGreeting: {
    title: string;
    subtitle: string;
    photo: string;
    content: string[];
  };
  vision: string;
  missions: string[];
  goals: string[];
  ketarunaanValues: {
    number: number;
    title: string;
    desc: string;
  }[];
  identity: SchoolIdentityData;
  historyHero: HistoryHeroData;
}

export interface SocialLinks {
  facebook: string;
  twitter: string;
  instagram: string;
  youtube: string;
  email: string;
}

export const INITIAL_TIMELINE: TimelineItem[] = [
  {
    id: "hist-1",
    year: "1952",
    title: "Cikal Bakal Berdirinya STM 2 Jetis (STM 2 Yogyakarta)",
    badge: "Tonggak Sejarah",
    description:
      "Didirikan sebagai salah satu Sekolah Menengah Teknik Negeri pertama di Yogyakarta dan Indonesia. Berlokasi di Jalan Robert Wolter Monginsidi No. 2 Jetis, sekitar 1 km utara Tugu Yogyakarta. Awalnya memfokuskan pendidikan pada keahlian mesin bubut dan konstruksi bangunan guna mengisi tenaga teknik pasca-kemerdekaan.",
    image: "/media/school/festa-1.webp",
  },
  {
    id: "hist-2",
    year: "1970 - 1985",
    title: "Era Ekspansi Jurusan Listrik, Elektronika, dan Otomotif",
    badge: "Perluasan Kampus",
    description:
      "Seiring berkembangnya industrialisasi nasional, STM 2 Jetis memperluas fasilitas bengkel kerja terpadu. Dibangun laboratorium instalasi listrik tenaga, bengkel motor bakar otomotif, dan perbengkelan fabrikasi logam yang menjadi rujukan sekolah teknik se-Indonesia.",
  },
  {
    id: "hist-3",
    year: "1997",
    title: "Transformasi Nomenklatur Menjadi SMK Negeri 3 Yogyakarta",
    badge: "Era Modernisasi",
    description:
      "Berdasarkan kebijakan nasional Depdikbud, nama STM 2 Jetis secara resmi berganti nama menjadi SMK Negeri 3 Yogyakarta (dikenal akrab dengan singkatan SKAGATA). Tetap mempertahankan julukan legendaris STM 2 Jetis sebagai identitas almamater yang disegani.",
  },
  {
    id: "hist-4",
    year: "2010 - 2018",
    title: "Pionir Pendidikan Karakter Berbasis Ketarunaan & Skagata TV",
    badge: "Inovasi Karakter",
    description:
      "Menjadi sekolah kejuruan perintis di D.I. Yogyakarta yang menerapkan sistem pembinaan karakter berbasis ketarunaan (semi-militer humanis) bersama institusi TNI/Polri untuk membangun kedisiplinan dan integritas taruna. Di era ini pula studio penyiaran Skagata TV dan jurusan Multimedia/Broadcasting resmi didirikan.",
  },
  {
    id: "hist-5",
    year: "2020 - 2023",
    title: "Penetapan Sebagai SMK Pusat Keunggulan (SMK-PK)",
    badge: "Pusat Keunggulan",
    description:
      "Ditetapkan oleh Kemendikbudristek sebagai SMK Pusat Keunggulan (Center of Excellence). Memperoleh revitalisasi bengkel CNC Machining Center modern, sertifikasi kelembagaan LSP P1 BNSP, serta pendirian BLUD Skagata Solutions untuk Teaching Factory bernilai ekonomis mandiri.",
  },
  {
    id: "hist-6",
    year: "2024 - 2026",
    title: "Kelas Industri Modena & Penyaluran Karir ke Jepang",
    badge: "Kiprah Global",
    description:
      "Meresmikan Modena Technical School sebagai kelas industri home appliances pertama di Jateng-DIY, menjalin kemitraan internasional penyaluran langsung teknisi konstruksi dan manufaktur ke Tokyo & Osaka Jepang, serta mentransformasikan seluruh operasional kampus menjadi Paperless Smart Campus.",
  },
];

export const INITIAL_ARCHIVE_PHOTOS: ArchivePhoto[] = [
  {
    id: "arc-1",
    title: "Gedung Heritage Pintu Masuk STM 2 Jetis",
    caption: "Pintu gerbang utama bergaya arsitektur kolonial tropis di Jl. RW Monginsidi No. 2 Yogyakarta.",
    year: "Era 1960",
    image: "/media/school/festa-1.webp",
    tag: "Arsitektur Heritage",
  },
  {
    id: "arc-2",
    title: "Praktek Perbengkelan Pemesinan & CNC",
    caption: "Taruna mengoperasikan mesin bubut dan permesinan presisi di bengkel teknik STM 2 Jetis.",
    year: "Era Vokasi",
    image: "/media/school/elektronika-cover.webp",
    tag: "Praktik Bengkel",
  },
  {
    id: "arc-3",
    title: "Upacara Adat Gagrag Ngayogyakarta Taruna",
    caption: "Tradisi busana adat Mataram Ngayogyakarta dan kedisiplinan taruna di Lapangan Utama Jetis.",
    year: "Keistimewaan",
    image: "/media/school/budaya-1.webp",
    tag: "Ketarunaan & Budaya",
  },
  {
    id: "arc-4",
    title: "Kemitraan Kelas Industri Modena & DUDIKA",
    caption: "Penandatanganan kerja sama magang, sertifikasi industri, dan rekrutmen kerja alumni Skagata.",
    year: "Era Modern",
    image: "/media/school/modena-2.webp",
    tag: "Kerjasama Industri",
  },
];

export const INITIAL_FACILITIES: FacilityItem[] = [
  {
    id: "fac-1",
    title: "Bengkel CNC Machining Center 5-Axis",
    category: "Pemesinan",
    image: "/media/school/mesin-cover.webp",
    desc: "Bengkel standar industri dirgantara dengan 12 unit mesin CNC Milling & Turning Fanuc/Siemens, mesin bubut presisi tinggi, dan mesin gerinda datar.",
    equipment: ["CNC Milling 5-Axis", "CNC Turning Lathe", "Surface Grinding", "CMM Inspection Tool"],
  },
  {
    id: "fac-2",
    title: "Studio Skagata TV & Sound Stage Broadcast",
    category: "Broadcasting",
    image: "/media/school/bp-cover.webp",
    desc: "Studio rekaman akustik berstandar siaran TV digital, switcher multicam 4K Blackmagic Design, lighting grid DMX, dan lab editing DaVinci Resolve.",
    equipment: ["Kamera 4K Broadcast", "Blackmagic ATEM Switcher", "Teleprompter Pro", "Soundproofing Studio"],
  },
  {
    id: "fac-3",
    title: "Lab Fiber Optic & Cloud Computing Center",
    category: "Jaringan",
    image: "/media/school/tjkt-cover.webp",
    desc: "Laboratorium berstandar MikroTik Certified Training Partner Eropa, alat sambung Fusion Splicer, alat ukur OTDR, rack server, dan mini data center.",
    equipment: ["MikroTik Routerboard CCR", "Fusion Splicer Fiber Optic", "OTDR Anritsu", "Mini Server Rack"],
  },
  {
    id: "fac-4",
    title: "Modena Technical School & Otomasi Industri",
    category: "Elektronika",
    image: "/media/school/elektronika-cover.webp",
    desc: "Laboratorium perakitan home appliances modern bersama PT MODENA Indonesia, trainer PLC Omron/Siemens, dan trainer robotika otonom.",
    equipment: ["Trainer Home Appliances MODENA", "PLC Omron Sysmac", "Trainer Robotika Autonomous", "Oscilloscope Digital"],
  },
  {
    id: "fac-5",
    title: "Bengkel TEFA Skagata Auto Service & Spooring 3D",
    category: "Otomotif",
    image: "/media/school/otomotif-cover.webp",
    desc: "Dilengkapi 4 unit car lift hidrolik, alat spooring 3D komputerisasi, tyre changer, engine scanner OBD II, dan unit uji emisi gas buang.",
    equipment: ["4 Car Lift Hidrolik", "Kamera Sensor Spooring 3D", "Engine Scanner OBD II", "Gas Analyzer Emisi"],
  },
  {
    id: "fac-6",
    title: "Perpustakaan Widura Digital Library",
    category: "Fasilitas Umum",
    image: "/media/school/tjkt-cover.webp",
    desc: "Katalog online OPAC Widura, ruang baca ber-AC yang nyaman, ribuan koleksi buku referensi vokasi teknik, dan akses e-journal ilmiah.",
    equipment: ["Katalog OPAC Komputer", "Akses Jurnal Ilmiah Online", "Ruang Diskusi Ber-AC", "10.000+ Judul Buku Teknik"],
  },
];

export const INITIAL_PROFILE: SchoolProfile = {
  headmasterGreeting: {
    title: "Sambutan Kepala Sekolah",
    subtitle: "Widada, S.Pd, M.Pd — Kepala SMK Negeri 3 Yogyakarta",
    photo: "/media/school/staff-331f777f37.webp",
    content: [
      "Assalamualaikum Warrahmatullahi Wabarakatuh, Salam sejahtera bagi kita semua.",
      "Era revolusi Industri 4.0 menuju ke 5.0 dengan ditandainya kemajuan ilmu pengetahuan dan teknologi digital yang pesat serta perubahannya dalam hitungan detik akan berimbas pada aspek kehidupan masyarakat, karenanya harus ada upaya sungguh-sungguh untuk mengantisipasinya dan mengikutinya.",
      "Dunia pendidikan mempunyai tanggung jawab yang besar untuk menyiapkan sumber daya manusia yang mumpuni, kompetitif dan unggul sehingga mampu hidup dengan perubahan yang ada tetap menjaga nilai-nilai kearifan budaya lokal.",
      "Pendidikan investasi masa depan, sekolah sebagai sarana untuk mengembangkan minat, bakat dan potensi serta membekali karakter, pengetahuan dan keterampilan untuk menyongsong permasalahan kekinian. Mari kita Kerja keras, kerja cerdas, kerja tuntas, kerja berkualitas dan kerja ikhlas untuk mensukseskan masa depan peserta didik.",
      "Wassalamualaikum Warrahmatullahi Wabarakatuh.",
    ],
  },
  vision: "Terwujudnya tamatan yang beriman, unggul, berbudaya, berwawasan lingkungan, berjiwa wirausaha, dan berdaya saing.",
  missions: [
    "Melaksanakan pendidikan dan kegiatan keagamaan sesuai dengan ajaran yang dianut guna membentuk insan beriman dan bertaqwa.",
    "Melaksanakan kegiatan pembelajaran berbasis teknologi informasi dan industri modern secara adaptif.",
    "Mengoptimalkan pembimbingan kegiatan akademik dan non-akademik berstandar sertifikasi nasional dan internasional (LSP P1 BNSP).",
    "Mewujudkan lingkungan belajar yang berkarakter ketarunaan dan berbudaya luhur khas Yogyakarta (adiluhung).",
    "Melaksanakan pembelajaran berbasis wirausaha mandiri melalui inkubasi bisnis (Teaching Factory & BLUD Skagata Solutions).",
    "Mengembangkan kepedulian terhadap kelestarian fungsi lingkungan hidup sekolah (Adiwiyata Mandiri).",
  ],
  goals: [
    "Terserapnya lebih dari 85% tamatan di dunia kerja nasional dan multinasional.",
    "100% siswa memiliki sertifikasi kompetensi dari Lembaga Sertifikasi Profesi (LSP P1 BNSP).",
    "Peningkatan jumlah lulusan yang berwirausaha mandiri dan melanjutkan studi ke perguruan tinggi terkemuka.",
  ],
  ketarunaanValues: [
    { number: 1, title: "Disiplin & Integritas", desc: "Ketepatan waktu dan komitmen moral dalam setiap perbuatan." },
    { number: 2, title: "Tanggung Jawab", desc: "Menjalankan tugas amanah teknis dengan ketelitian maksimal." },
    { number: 3, title: "Kejujuran", desc: "Transparansi dan kebenaran data dalam setiap karya teknik." },
    { number: 4, title: "Jiwa Korsa", desc: "Solidaritas persaudaraan dan kebersamaan antar-almamater." },
    { number: 5, title: "Kreativitas & Inovasi", desc: "Kecerdasan solutif memecahkan masalah rekayasa industri." },
    { number: 6, title: "Kepedulian Lingkungan", desc: "Budaya K3 (Kesehatan & Keselamatan Kerja) serta 5R/5S." },
    { number: 7, title: "Nasionalisme", desc: "Kecintaan mendalam kepada Tanah Air Indonesia dan budaya bangsa." },
  ],
  identity: {
    namaSekolah: "SMK Negeri 3 Yogyakarta",
    npsn: "20404181",
    bentukSekolah: "SMK",
    statusSekolah: "Negeri",
    alamat: "Jl. RW. Monginsidi No. 2 RT 17 RW 4 Cokrodiningratan Jetis Yogyakarta 55233",
    statusKepemilikan: "Pemerintah Daerah",
    nomorTelpon: "0274513503",
    nomorFax: "0274582322",
    email: "humas@smkn3jogja.sch.id",
    website: "https://smkn3jogja.sch.id",
    sertifikasiIso: "9001:2015",
    aksesInternet: "Fiber Optik",
    kompetensiKeahlian: [
      "Broadcasting & Perfilman",
      "Teknik Jaringan Komputer & Telekomunikasi",
      "Desain Pemodelan & Informasi Bangunan",
      "Teknik Konstruksi & Perumahan",
      "Teknik Elektronika",
      "Teknik Ketenagalistrikan",
      "Teknik Otomotif",
      "Teknik Mesin",
    ],
    akreditasi: "A",
    jumlahRombel: "60 kelas",
    jumlahGuru: "148 orang",
    jumlahTendik: "39 orang",
  },
  historyHero: {
    badge: "Rekam Jejak Kejuruan Sejak 1952",
    title: "Perjalanan Sejarah SMK Negeri 3 Yogyakarta (STM 2 Jetis)",
    subtitle:
      "Menelusuri lebih dari tujuh dekade dedikasi tanpa henti dalam mencetak ratusan ribu teknisi handal, insinyur, akademisi, dan pemimpin industri yang mewarnai pembangunan infrastruktur dan manufaktur Indonesia.",
    image: "/media/school/festa-1.webp",
    imageTag: "Arsip Tradisi Skagata",
    imageCaption: "Semarak Perayaan 61 Tahun Festa Mangajapa",
  },
};

export const INITIAL_SOCIAL_LINKS: SocialLinks = {
  facebook: "https://web.facebook.com/smkn3yogyakarta",
  twitter: "https://twitter.com/smkn3jogja",
  instagram: "https://www.instagram.com/smkn3jogja/",
  youtube: "https://www.youtube.com/c/SkagataTV",
  email: "mailto:humas@smkn3jogja.sch.id",
};

export interface PortalItem {
  id: string;
  type: "sejarah" | "visi-misi" | "prestasi" | "kerjasama";
  title: string;
  subtitle: string;
  link: string;
}

export const INITIAL_PORTAL_ITEMS: PortalItem[] = [
  {
    id: "sejarah",
    type: "sejarah",
    title: "Sejarah",
    subtitle: "SMKN 3 Yogyakarta",
    link: "/profil/sejarah",
  },
  {
    id: "visi-misi",
    type: "visi-misi",
    title: "Visi Misi",
    subtitle: "SMKN 3 Yogyakarta",
    link: "/profil/visi-misi",
  },
  {
    id: "prestasi",
    type: "prestasi",
    title: "Prestasi",
    subtitle: "Guru, Tendik, & Siswa",
    link: "/kabar?category=Berita",
  },
  {
    id: "kerjasama",
    type: "kerjasama",
    title: "Kerjasama",
    subtitle: "DUDIKA",
    link: "/karir",
  },
];

export interface TokohQuoteItem {
  id: string;
  name: string;
  title: string;
  organization: string;
  badge: string;
  quote: string;
  image: string;
}

export const INITIAL_TOKOH_QUOTES: TokohQuoteItem[] = [
  {
    id: "sultan",
    name: "Sri Sultan Hamengku Buwono X",
    title: "Gubernur Daerah Istimewa Yogyakarta",
    organization: "Kasultanan Ngayogyakarta Hadiningrat",
    badge: "Amanat Pemimpin DIY",
    quote:
      "Pendidikan kejuruan di Daerah Istimewa Yogyakarta memegang peranan krusial sebagai kawah candradimuka generasi muda. Lulusan SMK dituntut tidak hanya menguasai kecakapan teknologi industri modern, melainkan juga memiliki keluhuran budi pekerti, kepemimpinan berkarakter ketarunaan, serta komitmen menjaga peradaban dan nilai budaya adiluhung Yogyakarta.",
    image: "/media/school/sultan.webp",
  },
  {
    id: "wikan",
    name: "Wikan Sakarinto, S.T., M.Sc., Ph.D.",
    title: "Dirjen Pendidikan Vokasi Kemendikbudristek (2020–2022)",
    organization: "Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI",
    badge: "Apresiasi Ditjen Vokasi",
    quote:
      "SMK Negeri 3 Yogyakarta adalah perwujudan nyata konsep 'Link and Match 8+i' yang paripurna. Dengan mengawinkan kurikulum industri global, pembelajaran berbasis proyek riil (TEFA & BLUD), sertifikasi kompetensi bertaraf internasional, serta kedisiplinan ketarunaan, tamatan Skagata menjadi incaran utama dunia kerja nasional maupun mancanegara.",
    image: "/media/school/wikan.webp",
  },
  {
    id: "hanung",
    name: "Hanung Bramantyo",
    title: "Sutradara Film Nasional & Tokoh Industri Kreatif",
    organization: "Dapur Film Indonesia",
    badge: "Inspirasi Sineas Nasional",
    quote:
      "Ruang kreasi perfilman dan teknologi broadcasting di SMK Negeri 3 Yogyakarta membuktikan bahwa anak-anak muda mampu melahirkan karya sinematik berkualitas tinggi dengan teknologi modern tanpa tercerabut dari akar kearifan lokal. Yogyakarta adalah panggung cerita nusantara, dan Skagata adalah salah satu pabrik talenta kreatif terdepannya.",
    image: "/media/school/hanung.webp",
  },
];

export type AIProvider = "gemini" | "groq" | "openrouter";

export interface ChatbotSettings {
  enabled: boolean;
  provider: AIProvider;
  apiKey: string; // Google AI Studio (Gemini)
  groqApiKey: string; // Groq Cloud
  openRouterApiKey: string; // OpenRouter
  model: string;
  botName: string;
  greeting: string;
  systemPrompt: string;
  quickPrompts: string[];
}

export const INITIAL_CHATBOT_SETTINGS: ChatbotSettings = {
  enabled: true,
  provider: "gemini",
  apiKey: "",
  groqApiKey: "",
  openRouterApiKey: "",
  model: "gemini-1.5-flash",
  botName: "Skagata Bot AI",
  greeting:
    "Halo! Saya Skagata Bot AI, asisten virtual resmi SMK Negeri 3 Yogyakarta (STM 2 Jetis). Ada yang bisa saya bantu terkait 8 Jurusan Keahlian, Informasi Pendaftaran SPMB 2026, Pendidikan Ketarunaan, atau Layanan Sekolah?",
  systemPrompt:
    "Anda adalah Skagata Bot AI, asisten kecerdasan buatan resmi SMK Negeri 3 Yogyakarta (STM 2 Jetis). Berikan jawaban yang ramah, sopan, akurat, informatif, dan menjunjung tinggi nilai budaya Yogyakarta serta disiplin ketarunaan. Sekolah memiliki 8 jurusan: Broadcasting & Perfilman, TJKT, DPIB, TKP, Teknik Elektronika, Teknik Ketenagalistrikan, Teknik Otomotif, dan Teknik Mesin. NPSN sekolah 20404181, beralamat di Jl. Robert Wolter Monginsidi No. 2, Cokrodiningratan, Jetis, Yogyakarta. Berikan jawaban terstruktur dengan poin-poin yang mudah dibaca.",
  quickPrompts: [
    "Rekomendasi Jurusan yang Cocok",
    "Syarat & Alur Pendaftaran SPMB",
    "Apa saja 8 Jurusan Keahlian?",
    "Bagaimana Sistem Ketarunaan?",
    "Alamat & Kontak Resmi Sekolah",
    "Program Magang Kerja ke Jepang",
  ],
};

export interface QuizOption {
  id: string;
  text: string;
  primaryMajor: string;
  secondaryMajor?: string;
  explanation: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  subtitle: string;
  options: QuizOption[];
}

export const INITIAL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Aktivitas apa yang paling membuatmu lupa waktu saat punya waktu luang?",
    subtitle: "Pilih kegiatan yang paling menggambarkan ketertarikan alamimu sehari-hari.",
    options: [
      {
        id: "1a",
        text: "Membuat video pendek, foto estetik, editing konten Reels/TikTok, atau mendesain grafis visual.",
        primaryMajor: "broadcasting",
        secondaryMajor: "tjkt",
        explanation: "Kamu memiliki bakat ekspresi visual, rasa estetika tajam, dan jiwa pencerita audio visual.",
      },
      {
        id: "1b",
        text: "Mengutak-atik laptop/komputer, setting WiFi/jaringan rumah, penasaran cara kerja internet, atau coding pemula.",
        primaryMajor: "tjkt",
        secondaryMajor: "elektronika",
        explanation: "Kamu memiliki rasa ingin tahu tinggi terhadap infrastruktur digital, konektivitas, dan komputasi modern.",
      },
      {
        id: "1c",
        text: "Menggambar denah rumah impian, sketsa gedung estetik, miniatur 3D, atau mengagumi konstruksi jembatan.",
        primaryMajor: "dpib",
        secondaryMajor: "tkp",
        explanation: "Kamu dikaruniai daya spasial yang kuat, presisi arsitektural, dan visi rancang bangun fisik.",
      },
      {
        id: "1d",
        text: "Membongkar mesin sepeda motor/mobil, merakit sirkuit komponen elektronik, atau menyolder dan mengelas besi.",
        primaryMajor: "otomotif",
        secondaryMajor: "mesin",
        explanation: "Kamu adalah tipe praktisi handal yang menyukai ketangkasan tangan, mekanika gerak, dan rekayasa fisik.",
      },
    ],
  },
  {
    id: 2,
    question: "Mata pelajaran atau bidang yang paling kamu nikmati selama di SMP?",
    subtitle: "Pilih mata pelajaran yang terasa paling menantang sekaligus memuaskan bagimu.",
    options: [
      {
        id: "2a",
        text: "Seni Budaya, Bahasa, Sinematografi, Desain Grafis, atau Public Speaking & Wawancara.",
        primaryMajor: "broadcasting",
        secondaryMajor: "tjkt",
        explanation: "Kreativitas seni dan komunikasi publik adalah kekuatan intimu.",
      },
      {
        id: "2b",
        text: "Informatika / TIK, Logika Matematika, Algoritma, dan Analisis Data.",
        primaryMajor: "tjkt",
        secondaryMajor: "elektronika",
        explanation: "Kemampuan logika analitis dan pemikiran terstruktur adalah modal utama di era industri 4.0.",
      },
      {
        id: "2c",
        text: "Matematika Geometri, Menggambar Bangunan / Mistar, dan Fisika Bangunan.",
        primaryMajor: "dpib",
        secondaryMajor: "tkp",
        explanation: "Pemahaman geometri bidang dan mekanika struktur membuatmu unggul dalam rekayasa sipil.",
      },
      {
        id: "2d",
        text: "Fisika Listrik/Magnet, Kerja Bengkel Praktek, dan Mesin Perkakas.",
        primaryMajor: "ketenagalistrikan",
        secondaryMajor: "mesin",
        explanation: "Penguasaan energi, kelistrikan, dan permesinan manufaktur menjadi passion teknismu.",
      },
    ],
  },
  {
    id: 3,
    question: "Lingkungan kerja impian seperti apa yang paling kamu bayangkan di masa depan?",
    subtitle: "Bayangkan suasana tempat kamu berkarya dan mendapatkan penghasilan terbaik.",
    options: [
      {
        id: "3a",
        text: "Studio produksi film profesional, stasiun televisi nasional, agensi periklanan, atau shooting di berbagai lokasi eksotis.",
        primaryMajor: "broadcasting",
        secondaryMajor: "tjkt",
        explanation: "Dunia hiburan kreatif dan broadcast pertelevisian yang dinamis dan berkelas.",
      },
      {
        id: "3b",
        text: "Ruang Server Data Center ber-AC sejuk, tech startup unicorn, perusahaan ISP telekomunikasi, atau remote working global.",
        primaryMajor: "tjkt",
        secondaryMajor: "elektronika",
        explanation: "Jantung infrastruktur digital dunia yang menjamin internet dan komputasi tetap stabil tanpa henti.",
      },
      {
        id: "3c",
        text: "Studio konsultan arsitektur bergengsi, proyek konstruksi gedung megah, atau kantor kontraktor properti.",
        primaryMajor: "dpib",
        secondaryMajor: "tkp",
        explanation: "Menciptakan skyline kota dan bangunan ikonik yang berdiri kokoh puluhan tahun.",
      },
      {
        id: "3d",
        text: "Pabrik manufaktur otomotif/alat berat modern (Daihatsu, Toyota, Jepang), bengkel resmi, atau pembangkit energi PLN.",
        primaryMajor: "mesin",
        secondaryMajor: "otomotif",
        explanation: "Pusat industri manufaktur presisi dunia dengan standar keteknikan dan keselamatan internasional.",
      },
    ],
  },
  {
    id: 4,
    question: "Ketika melihat inovasi teknologi terbaru, aspek mana yang paling membuatmu penasaran?",
    subtitle: "Pilih sudut pandang yang secara otomatis muncul di pikiranmu.",
    options: [
      {
        id: "4a",
        text: "Bagaimana cara merekam, menyunting sudut kamera, dan mengemas cerita audio visualnya agar memikat jutaan penonton.",
        primaryMajor: "broadcasting",
        secondaryMajor: "tjkt",
        explanation: "Fokus pada storytelling visual dan kekuatan penyampaian pesan ke publik.",
      },
      {
        id: "4b",
        text: "Bagaimana sistem keamanannya, protokol jaringannya, routing data awan (cloud), dan kecerdasan buatannya.",
        primaryMajor: "tjkt",
        secondaryMajor: "elektronika",
        explanation: "Fokus pada cyber security, otomasi server, dan transmisi data berkecepatan tinggi.",
      },
      {
        id: "4c",
        text: "Bagaimana desain 3D bangunannya direncanakan menggunakan software BIM/CAD sebelum dibangun fisik.",
        primaryMajor: "dpib",
        secondaryMajor: "tkp",
        explanation: "Fokus pada digital modeling, efisiensi material, dan estetika struktur.",
      },
      {
        id: "4d",
        text: "Bagaimana sensor micro-controller, motor servo penggerak, sistem tenaga listrik, dan gir mesinnya bekerja serasi.",
        primaryMajor: "elektronika",
        secondaryMajor: "ketenagalistrikan",
        explanation: "Fokus pada integrasi mekatronika, otomasi industri, dan efisiensi konversi daya energi.",
      },
    ],
  },
  {
    id: 5,
    question: "Apa tujuan karir terbesarmu setelah lulus dari kawah candradimuka Skagata?",
    subtitle: "Visi masa depan yang ingin kamu capai bersama gelar teknisi unggul.",
    options: [
      {
        id: "5a",
        text: "Menjadi Sutradara/Director of Photography, Editor Film, atau Produser Konten Multimedia ternama.",
        primaryMajor: "broadcasting",
        secondaryMajor: "tjkt",
        explanation: "Mencetak karya audio visual legendaris yang menginspirasi banyak orang.",
      },
      {
        id: "5b",
        text: "Menjadi Network Architect, Cloud Engineer, atau Cyber Security Specialist bersertifikasi Cisco/MikroTik.",
        primaryMajor: "tjkt",
        secondaryMajor: "elektronika",
        explanation: "Menjadi arsitek jaringan tulang punggung telekomunikasi skala nasional maupun global.",
      },
      {
        id: "5c",
        text: "Menjadi Perancang Arsitektur (BIM Modeler), Quantity Surveyor, atau Kontraktor Pengusaha Bangunan.",
        primaryMajor: "dpib",
        secondaryMajor: "tkp",
        explanation: "Membangun peradaban fisik dengan tata ruang yang ramah lingkungan dan aman bencana.",
      },
      {
        id: "5d",
        text: "Bekerja sebagai Teknisi Ahli di Jepang/Multinasional, Teknisi Otomotif & Alat Berat, atau Teknisi BUMN PLN.",
        primaryMajor: "otomotif",
        secondaryMajor: "mesin",
        explanation: "Menjadi ujung tombak industri keteknikan dunia dengan etos kerja ketarunaan berstandar Jepang.",
      },
    ],
  },
];

export interface NavMenuItem {
  id: string;
  label: string;
  href: string;
  isVisible: boolean;
  order: number;
}

export const DEFAULT_NAV_MENUS: NavMenuItem[] = [
  { id: "home", label: "Beranda", href: "/", isVisible: true, order: 1 },
  { id: "profile", label: "Profil", href: "/profil", isVisible: true, order: 2 },
  { id: "majors", label: "Program Keahlian", href: "/program-keahlian", isVisible: true, order: 3 },
  { id: "pokja", label: "Pokja & Unit", href: "/layanan", isVisible: true, order: 4 },
  { id: "career", label: "Bursa Kerja", href: "/karir", isVisible: true, order: 5 },
  { id: "services", label: "Layanan", href: "/layanan", isVisible: true, order: 6 },
  { id: "news", label: "Kabar", href: "/kabar", isVisible: true, order: 7 },
  { id: "quiz", label: "Kuis Rekomendasi Jurusan", href: "/kuis-jurusan", isVisible: true, order: 8 },
];

export function mergeNavMenuDefaults(saved?: NavMenuItem[] | null): NavMenuItem[] {
  if (!Array.isArray(saved) || saved.length === 0) {
    return DEFAULT_NAV_MENUS;
  }
  const savedById = new Map(saved.map((item) => [item.id, item]));
  return DEFAULT_NAV_MENUS.map((def) => {
    const existing = savedById.get(def.id);
    if (!existing) return def;
    return {
      ...def,
      isVisible: existing.isVisible !== false,
    };
  });
}


