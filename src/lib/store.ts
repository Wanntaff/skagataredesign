"use client";

import { useState, useEffect, useRef } from "react";
import {
  SCHOOL_INFO,
  MAJORS_DATA,
  SERVICES_DATA,
  POSTS_DATA,
  TEACHERS_DATA,
  JOBS_DATA,
  VIDEOS_DATA,
  INITIAL_TIMELINE,
  INITIAL_ARCHIVE_PHOTOS,
  INITIAL_FACILITIES,
  INITIAL_PROFILE,
  INITIAL_SOCIAL_LINKS,
  MajorData,
  PostData,
  ServiceData,
  TeacherStaffData,
  JobData,
  VideoData,
  TimelineItem,
  ArchivePhoto,
  FacilityItem,
  SchoolProfile,
  SocialLinks,
  PortalItem,
  INITIAL_PORTAL_ITEMS,
  TokohQuoteItem,
  INITIAL_TOKOH_QUOTES,
  ChatbotSettings,
  INITIAL_CHATBOT_SETTINGS,
  QuizQuestion,
  INITIAL_QUIZ_QUESTIONS,
  NavMenuItem,
  DEFAULT_NAV_MENUS,
  mergeNavMenuDefaults,
  CareerSettings,
  DEFAULT_CAREER_SETTINGS,
  SCHOOL_META_DEFAULTS,
} from "./data-initial";

export interface AnnouncementBanner {
  enabled: boolean;
  badge: string;
  text: string;
  linkText: string;
  linkUrl: string;
  theme: "emerald" | "amber" | "indigo";
}

export interface CMSState {
  schoolInfo: typeof SCHOOL_INFO;
  majors: MajorData[];
  services: ServiceData[];
  posts: PostData[];
  teachers: TeacherStaffData[];
  jobs: JobData[];
  careerSettings: CareerSettings;
  videos: VideoData[];
  timeline: TimelineItem[];
  archivePhotos: ArchivePhoto[];
  facilities: FacilityItem[];
  profile: SchoolProfile;
  socialLinks: SocialLinks;
  activeVideoId: string;
  announcement: AnnouncementBanner;
  portalItems: PortalItem[];
  tokohQuotes: TokohQuoteItem[];
  chatbotSettings: ChatbotSettings;
  quizQuestions: QuizQuestion[];
  navLinks: NavMenuItem[];
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  updatedAt?: number;
  source?: string;
}

const STORAGE_KEY = "skagata_cms_v3";
let sharedServerState: CMSState | null = null;
let sharedServerRequest: Promise<CMSState | null> | null = null;

const DEFAULT_ANNOUNCEMENT: AnnouncementBanner = {
  enabled: true,
  badge: "INFO RESMI SPMB 2026",
  text: "Penerimaan Peserta Didik Baru (SPMB) SMK Negeri 3 Yogyakarta Tahun Ajaran 2026/2027 telah dibuka secara resmi.",
  linkText: "Pelajari Panduan & Alur Pendaftaran",
  linkUrl: "/kabar?category=SPMB",
  theme: "emerald",
};

export function getDefaultCMSState(): CMSState {
  return {
    schoolInfo: SCHOOL_INFO,
    majors: MAJORS_DATA,
    services: SERVICES_DATA,
    posts: POSTS_DATA,
    teachers: TEACHERS_DATA,
    jobs: JOBS_DATA,
    careerSettings: DEFAULT_CAREER_SETTINGS,
    videos: VIDEOS_DATA,
    timeline: INITIAL_TIMELINE,
    archivePhotos: INITIAL_ARCHIVE_PHOTOS,
    facilities: INITIAL_FACILITIES,
    profile: INITIAL_PROFILE,
    socialLinks: INITIAL_SOCIAL_LINKS,
    activeVideoId: "tJhzVg7Nq4g",
    announcement: DEFAULT_ANNOUNCEMENT,
    portalItems: INITIAL_PORTAL_ITEMS,
    tokohQuotes: INITIAL_TOKOH_QUOTES,
    chatbotSettings: INITIAL_CHATBOT_SETTINGS,
    quizQuestions: INITIAL_QUIZ_QUESTIONS,
    navLinks: DEFAULT_NAV_MENUS,
    metaTitle: SCHOOL_META_DEFAULTS.metaTitle,
    metaDescription: SCHOOL_META_DEFAULTS.metaDescription,
    metaKeywords: SCHOOL_META_DEFAULTS.metaKeywords,
    updatedAt: 0,
    source: "initial_default",
  };
}

function migrateMediaUrl(url?: string): string {
  if (!url) return "";
  if (url.includes("MESIN-2023")) return "/media/school/mesin-cover.webp";
  if (url.includes("BC-2023")) return "/media/school/bp-cover.webp";
  if (url.includes("Job-fair-4")) return "/media/school/karir-4.webp";
  if (url.includes("WhatsApp-Image-2026-08-20")) return "/media/school/festa-1.webp";
  if (url.includes("WhatsApp-Image-2026-08-31")) return "/media/school/budaya-1.webp";
  if (url.includes("kepala-sekolah.jpg") || url.includes("kepala-sekolah.webp")) return "/media/school/staff-331f777f37.webp";
  return url;
}

export function getInitialCMSState(): CMSState {
  const defaults = getDefaultCMSState();
  if (typeof window === "undefined") {
    return defaults;
  }

  try {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      return {
        schoolInfo: { ...SCHOOL_INFO, ...(parsed.schoolInfo || {}) },
        majors: (Array.isArray(parsed.majors) && parsed.majors.length > 0)
          ? parsed.majors
          : MAJORS_DATA,
        services: parsed.services || SERVICES_DATA,
        posts: (parsed.posts || POSTS_DATA).map((p: PostData) => ({
          ...p,
          coverImage: migrateMediaUrl(p.coverImage),
        })),
        teachers: (Array.isArray(parsed.teachers) && parsed.teachers.length > 0)
          ? parsed.teachers
          : TEACHERS_DATA,
        jobs: parsed.jobs || JOBS_DATA,
        careerSettings: parsed.careerSettings
          ? { ...parsed.careerSettings, photoUrl: migrateMediaUrl(parsed.careerSettings.photoUrl) }
          : DEFAULT_CAREER_SETTINGS,
        videos: parsed.videos || VIDEOS_DATA,
        timeline: (parsed.timeline || INITIAL_TIMELINE).map((t: TimelineItem) => ({
          ...t,
          image: t.image ? migrateMediaUrl(t.image) : t.image,
        })),
        archivePhotos: (parsed.archivePhotos || INITIAL_ARCHIVE_PHOTOS).map((a: ArchivePhoto) => ({
          ...a,
          image: migrateMediaUrl(a.image),
        })),
        facilities: (parsed.facilities || INITIAL_FACILITIES).map((f: FacilityItem) => ({
          ...f,
          image: migrateMediaUrl(f.image),
        })),
        profile: {
          ...INITIAL_PROFILE,
          ...(parsed.profile || {}),
          headmasterGreeting: {
            ...INITIAL_PROFILE.headmasterGreeting,
            ...((parsed.profile && parsed.profile.headmasterGreeting) || {}),
            photo:
              (parsed.profile?.headmasterGreeting?.photo?.includes("unsplash.com") ||
               parsed.profile?.headmasterGreeting?.photo?.includes("kepala-sekolah"))
                ? INITIAL_PROFILE.headmasterGreeting.photo
                : (parsed.profile?.headmasterGreeting?.photo || INITIAL_PROFILE.headmasterGreeting.photo),
          },
          identity: {
            ...INITIAL_PROFILE.identity,
            ...((parsed.profile && parsed.profile.identity) || {}),
          },
          historyHero: {
            ...INITIAL_PROFILE.historyHero,
            ...((parsed.profile && parsed.profile.historyHero) || {}),
            image: migrateMediaUrl(
              parsed.profile?.historyHero?.image || INITIAL_PROFILE.historyHero?.image
            ),
          },
        },
        socialLinks: parsed.socialLinks || INITIAL_SOCIAL_LINKS,
        activeVideoId: parsed.activeVideoId || "tJhzVg7Nq4g",
        announcement: parsed.announcement || DEFAULT_ANNOUNCEMENT,
        portalItems: parsed.portalItems || INITIAL_PORTAL_ITEMS,
        tokohQuotes: (parsed.tokohQuotes || INITIAL_TOKOH_QUOTES).map((t: TokohQuoteItem) => {
          const init = INITIAL_TOKOH_QUOTES.find((item) => item.id === t.id);
          if (init && (!t.image || t.image.includes("unsplash.com") || t.image.includes("wikimedia.org") || !t.image.startsWith("/media/school/"))) {
            return { ...t, image: init.image };
          }
          return t;
        }),
        chatbotSettings: {
          ...INITIAL_CHATBOT_SETTINGS,
          ...(parsed.chatbotSettings || {}),
        },
        quizQuestions: parsed.quizQuestions || INITIAL_QUIZ_QUESTIONS,
        navLinks: mergeNavMenuDefaults(parsed.navLinks),
        metaTitle: parsed.metaTitle || defaults.metaTitle,
        metaDescription: parsed.metaDescription || defaults.metaDescription,
        metaKeywords: parsed.metaKeywords || defaults.metaKeywords,
        updatedAt: Number(parsed.updatedAt) || 0,
        source: parsed.source || "local_storage",
      };
    }
  } catch (e) {
    console.error("Failed to load CMS from localStorage", e);
  }

  return defaults;
}

export function saveCMSState(state: CMSState, syncToServer = true) {
  if (typeof window !== "undefined") {
    const updatedState: CMSState = {
      ...state,
      updatedAt: Date.now(),
      source: "client_saved",
    };
    // Keep every CMS consumer in the same tab on one in-memory snapshot.
    sharedServerState = updatedState;
    sharedServerRequest = Promise.resolve(updatedState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedState));
      window.dispatchEvent(new Event("skagata_cms_updated"));
    } catch (e) {
      console.error("Failed to save CMS to localStorage", e);
    }

    if (syncToServer) {
      // Persist to Server Database (Prisma Postgres / Vercel Lambda) with keepalive
      fetch("/api/cms", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: updatedState }),
      }).catch((err) => {
        console.warn("Failed to sync CMS state to server database:", err);
      });
    }
  }
}

function fetchSharedCMSState(): Promise<CMSState | null> {
  if (sharedServerState) return Promise.resolve(sharedServerState);
  if (sharedServerRequest) return sharedServerRequest;

  sharedServerRequest = fetch(`/api/cms?t=${Date.now()}`, {
    cache: "no-store",
    headers: { "Cache-Control": "no-cache" },
  })
    .then((res) => res.json())
    .then((resData) => {
      if (!resData || resData.status !== "success" || !resData.data) return null;
      const base = getInitialCMSState();

      const isDefault = resData.source === "initial_default";
      const serverUpdatedAt = Number(resData.updatedAt || resData.data.updatedAt) || (isDefault ? 0 : 1);

      const serverState: CMSState = {
        ...base,
        ...resData.data,
        schoolInfo: { ...base.schoolInfo, ...(resData.data.schoolInfo || {}) },
        metaTitle: resData.data.metaTitle || base.metaTitle,
        metaDescription: resData.data.metaDescription || base.metaDescription,
        metaKeywords: resData.data.metaKeywords || base.metaKeywords,
        updatedAt: serverUpdatedAt,
        source: resData.source,
        teachers: (Array.isArray(resData.data.teachers) && resData.data.teachers.length > 0)
          ? resData.data.teachers
          : base.teachers,
        majors: (Array.isArray(resData.data.majors) && resData.data.majors.length > 0)
          ? resData.data.majors
          : base.majors,
        careerSettings: resData.data.careerSettings || base.careerSettings || DEFAULT_CAREER_SETTINGS,
        tokohQuotes: resData.data.tokohQuotes || base.tokohQuotes,
        navLinks: mergeNavMenuDefaults(resData.data.navLinks),
        profile: {
          ...base.profile,
          ...(resData.data.profile || {}),
          headmasterGreeting: {
            ...base.profile.headmasterGreeting,
            ...((resData.data.profile && resData.data.profile.headmasterGreeting) || {}),
          },
          identity: { ...base.profile.identity, ...((resData.data.profile && resData.data.profile.identity) || {}) },
          historyHero: { ...base.profile.historyHero, ...((resData.data.profile && resData.data.profile.historyHero) || {}) },
        },
        chatbotSettings: { ...base.chatbotSettings, ...(resData.data.chatbotSettings || {}) },
      };

      sharedServerState = serverState;
      return serverState;
    })
    .catch((err) => {
      console.warn("Server CMS sync skipped, using local cache:", err);
      return null;
    });

  return sharedServerRequest;
}

export function useCMS() {
  // Always initialize with SSR-identical defaults so React hydration never mismatches cached localStorage.
  const [state, setState] = useState<CMSState>(getDefaultCMSState);
  const stateRef = useRef<CMSState>(state);
  stateRef.current = state;

  const commitState = (builder: (prev: CMSState) => CMSState, syncToServer = true) => {
    const next = builder(stateRef.current);
    stateRef.current = next;
    setState(next);
    saveCMSState(next, syncToServer);
  };

  useEffect(() => {
    // 1. Hydrate localStorage cache strictly post-hydration
    setState(getInitialCMSState());

    // 2. Fetch latest server database state without competing with initial LCP & critical resources
    if (typeof window !== "undefined") {
      const isAdmin = window.location.pathname.startsWith("/admin");
      const delay = isAdmin ? 150 : 650;
      const timer = setTimeout(() => {
        fetchSharedCMSState().then((serverState) => {
          if (!serverState) return;

          const localState = getInitialCMSState();
          const localUpdatedAt = Number(localState.updatedAt) || 0;
          const serverUpdatedAt = Number(serverState.updatedAt) || 0;

          // GUARD 1: If server returns empty initial default template, but user already has local edits:
          if (serverState.source === "initial_default" && localUpdatedAt > 0) {
            console.info("CMS: Keeping user local edits and seeding database server...");
            saveCMSState(localState);
            return;
          }

          // GUARD 2: If local edits are newer than server snapshot:
          if (localUpdatedAt > 0 && localUpdatedAt > serverUpdatedAt) {
            console.info("CMS: Local edits are newer than server. Syncing to database...");
            saveCMSState(localState);
            return;
          }

          // Otherwise, server state is newer or local is unedited. Apply server state!
          setState(serverState);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(serverState));
          } catch (e) {
            // ignore quota error
          }
        });
      }, delay);
    }

    const handleUpdate = () => {
      const next = getInitialCMSState();
      sharedServerState = next;
      setState(next);
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        handleUpdate();
      }
    };
    window.addEventListener("skagata_cms_updated", handleUpdate);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("skagata_cms_updated", handleUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const updatePosts = (newPosts: PostData[]) => {
    const next = { ...state, posts: newPosts };
    setState(next);
    saveCMSState(next);
  };

  const updateMajors = (newMajors: MajorData[]) => {
    const next = { ...state, majors: newMajors };
    setState(next);
    saveCMSState(next);
  };

  const updateTeachers = (newTeachers: TeacherStaffData[]) => {
    const next = { ...state, teachers: newTeachers };
    setState(next);
    saveCMSState(next);
  };

  const updateJobs = (newJobs: JobData[]) => {
    const next = { ...state, jobs: newJobs };
    setState(next);
    saveCMSState(next);
  };

  const updateVideos = (newVideos: VideoData[]) => {
    const next = { ...state, videos: newVideos };
    setState(next);
    saveCMSState(next);
  };

  const updateServices = (newServices: ServiceData[]) => {
    const next = { ...state, services: newServices };
    setState(next);
    saveCMSState(next);
  };

  const updateTimeline = (newTimeline: TimelineItem[]) => {
    const next = { ...state, timeline: newTimeline };
    setState(next);
    saveCMSState(next);
  };

  const updateArchivePhotos = (newPhotos: ArchivePhoto[]) => {
    const next = { ...state, archivePhotos: newPhotos };
    setState(next);
    saveCMSState(next);
  };

  const updateFacilities = (newFacilities: FacilityItem[]) => {
    const next = { ...state, facilities: newFacilities };
    setState(next);
    saveCMSState(next);
  };

  const updateProfile = (newProfile: Partial<SchoolProfile>) => {
    const next = { ...state, profile: { ...state.profile, ...newProfile } };
    setState(next);
    saveCMSState(next);
  };

  const updateSocialLinks = (newLinks: Partial<SocialLinks>) => {
    commitState((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, ...newLinks },
    }));
  };

  const updateSchoolInfo = (newInfo: Partial<typeof SCHOOL_INFO>) => {
    commitState((prev) => ({
      ...prev,
      schoolInfo: { ...prev.schoolInfo, ...newInfo },
    }));
  };

  const updateMetaSettings = (newMeta: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string;
  }) => {
    commitState((prev) => ({
      ...prev,
      metaTitle: newMeta.metaTitle ?? prev.metaTitle,
      metaDescription: newMeta.metaDescription ?? prev.metaDescription,
      metaKeywords: newMeta.metaKeywords ?? prev.metaKeywords,
    }));
  };

  const updateSiteSettings = (
    patch: {
      schoolInfo?: Partial<typeof SCHOOL_INFO>;
      socialLinks?: Partial<SocialLinks>;
      navLinks?: NavMenuItem[];
      metaTitle?: string;
      metaDescription?: string;
      metaKeywords?: string;
      activeVideoId?: string;
    },
    options?: { syncServer?: boolean }
  ) => {
    commitState(
      (prev) => ({
        ...prev,
        schoolInfo: patch.schoolInfo ? { ...prev.schoolInfo, ...patch.schoolInfo } : prev.schoolInfo,
        socialLinks: patch.socialLinks ? { ...prev.socialLinks, ...patch.socialLinks } : prev.socialLinks,
        navLinks: patch.navLinks ?? prev.navLinks,
        metaTitle: patch.metaTitle ?? prev.metaTitle,
        metaDescription: patch.metaDescription ?? prev.metaDescription,
        metaKeywords: patch.metaKeywords ?? prev.metaKeywords,
        activeVideoId: patch.activeVideoId ?? prev.activeVideoId,
      }),
      options?.syncServer !== false
    );
  };

  const setActiveVideoId = (videoId: string) => {
    commitState((prev) => ({ ...prev, activeVideoId: videoId }));
  };

  const updateAnnouncement = (newAnnouncement: AnnouncementBanner) => {
    const next = { ...state, announcement: newAnnouncement };
    setState(next);
    saveCMSState(next);
  };

  const updatePortalItems = (newItems: PortalItem[]) => {
    const next = { ...state, portalItems: newItems };
    setState(next);
    saveCMSState(next);
  };

  const updateTokohQuotes = (newQuotes: TokohQuoteItem[]) => {
    const next = { ...state, tokohQuotes: newQuotes };
    setState(next);
    saveCMSState(next);
  };

  const updateChatbotSettings = (newSettings: Partial<ChatbotSettings>) => {
    const next = {
      ...state,
      chatbotSettings: { ...state.chatbotSettings, ...newSettings },
    };
    setState(next);
    saveCMSState(next);
  };

  const updateQuizQuestions = (newQuestions: QuizQuestion[]) => {
    const next = { ...state, quizQuestions: newQuestions };
    setState(next);
    saveCMSState(next);
  };

  const updateNavLinks = (newLinks: NavMenuItem[]) => {
    commitState((prev) => ({ ...prev, navLinks: newLinks }));
  };

  const updateCareerSettings = (newSettings: CareerSettings) => {
    const next = { ...state, careerSettings: newSettings };
    setState(next);
    saveCMSState(next);
  };

  const resetToDefaults = () => {
    const next: CMSState = {
      schoolInfo: SCHOOL_INFO,
      majors: MAJORS_DATA,
      services: SERVICES_DATA,
      posts: POSTS_DATA,
      teachers: TEACHERS_DATA,
      jobs: JOBS_DATA,
      careerSettings: DEFAULT_CAREER_SETTINGS,
      videos: VIDEOS_DATA,
      timeline: INITIAL_TIMELINE,
      archivePhotos: INITIAL_ARCHIVE_PHOTOS,
      facilities: INITIAL_FACILITIES,
      profile: INITIAL_PROFILE,
      socialLinks: INITIAL_SOCIAL_LINKS,
      activeVideoId: "tJhzVg7Nq4g",
      announcement: DEFAULT_ANNOUNCEMENT,
      portalItems: INITIAL_PORTAL_ITEMS,
      tokohQuotes: INITIAL_TOKOH_QUOTES,
      chatbotSettings: INITIAL_CHATBOT_SETTINGS,
      quizQuestions: INITIAL_QUIZ_QUESTIONS,
      navLinks: DEFAULT_NAV_MENUS,
      metaTitle: SCHOOL_META_DEFAULTS.metaTitle,
      metaDescription: SCHOOL_META_DEFAULTS.metaDescription,
      metaKeywords: SCHOOL_META_DEFAULTS.metaKeywords,
    };
    setState(next);
    saveCMSState(next);
  };

  return {
    ...state,
    updatePosts,
    updateMajors,
    updateTeachers,
    updateJobs,
    updateCareerSettings,
    updateVideos,
    updateServices,
    updateTimeline,
    updateArchivePhotos,
    updateFacilities,
    updateProfile,
    updateSocialLinks,
    updateSchoolInfo,
    updateMetaSettings,
    updateSiteSettings,
    updateAnnouncement,
    updatePortalItems,
    updateTokohQuotes,
    updateChatbotSettings,
    updateQuizQuestions,
    updateNavLinks,
    setActiveVideoId,
    resetToDefaults,
  };
}
