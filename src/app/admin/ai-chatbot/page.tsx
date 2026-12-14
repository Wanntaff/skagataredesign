"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Sparkles,
  KeyRound,
  Check,
  Eye,
  EyeOff,
  RotateCcw,
  Send,
  ExternalLink,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Compass,
} from "lucide-react";
import { useCMS } from "@/lib/store";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function AdminAiChatbotPage() {
  const { chatbotSettings, updateChatbotSettings, quizQuestions, updatedAt: cmsUpdatedAt } = useCMS();
  const syncedAtRef = useRef<number>(-1);

  const [form, setForm] = useState({
    enabled: chatbotSettings?.enabled ?? true,
    provider: (chatbotSettings?.provider || "gemini") as "gemini" | "groq" | "openrouter",
    apiKey: chatbotSettings?.apiKey || "",
    groqApiKey: chatbotSettings?.groqApiKey || "",
    openRouterApiKey: chatbotSettings?.openRouterApiKey || "",
    model: chatbotSettings?.model || "gemini-1.5-flash",
    botName: chatbotSettings?.botName || "Skagata Bot AI",
    greeting:
      chatbotSettings?.greeting ||
      "Halo! Saya Skagata Bot AI, asisten virtual resmi SMK Negeri 3 Yogyakarta. Ada yang bisa saya bantu terkait 8 Jurusan, SPMB, Ketarunaan, atau Layanan Sekolah?",
    systemPrompt:
      chatbotSettings?.systemPrompt ||
      "Anda adalah Skagata Bot AI, asisten kecerdasan buatan resmi SMK Negeri 3 Yogyakarta (STM 2 Jetis). Berikan jawaban yang ramah, sopan, akurat, informatif, dan menjunjung tinggi nilai budaya Yogyakarta serta disiplin ketarunaan. Sekolah memiliki 8 jurusan: Broadcasting & Perfilman, TJKT, DPIB, TKP, Teknik Elektronika, Teknik Ketenagalistrikan, Teknik Otomotif, dan Teknik Mesin. NPSN sekolah 20404181, beralamat di Jl. Robert Wolter Monginsidi No. 2, Cokrodiningratan, Jetis, Yogyakarta. Berikan jawaban terstruktur dengan poin-poin yang mudah dibaca.",
    quickPrompts: chatbotSettings?.quickPrompts || [
      "Rekomendasi Jurusan yang Cocok",
      "Syarat & Alur Pendaftaran SPMB",
      "Apa saja 8 Jurusan Keahlian?",
      "Bagaimana Sistem Ketarunaan?",
      "Alamat & Kontak Resmi Sekolah",
      "Program Magang Kerja ke Jepang",
    ],
  });

  const [showApiKey, setShowApiKey] = useState(false);
  const [newPrompt, setNewPrompt] = useState("");
  const [customModelInput, setCustomModelInput] = useState("");
  const [savedMessage, setSavedMessage] = useState(false);
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "failed">("idle");
  const [testResult, setTestResult] = useState("");

  // Live tester state inside admin
  const [previewInput, setPreviewInput] = useState("");
  const [previewMessages, setPreviewMessages] = useState<Array<{ sender: "user" | "bot"; text: string; source?: string }>>([
    {
      sender: "bot",
      text: form.greeting,
      source: "preview",
    },
  ]);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    const ver = Number(cmsUpdatedAt) || 0;
    if (ver > 0 && ver !== syncedAtRef.current && chatbotSettings) {
      syncedAtRef.current = ver;
      setForm({
        enabled: chatbotSettings.enabled ?? true,
        provider: (chatbotSettings.provider || "gemini") as "gemini" | "groq" | "openrouter",
        apiKey: chatbotSettings.apiKey || "",
        groqApiKey: chatbotSettings.groqApiKey || "",
        openRouterApiKey: chatbotSettings.openRouterApiKey || "",
        model: chatbotSettings.model || "gemini-1.5-flash",
        botName: chatbotSettings.botName || "Skagata Bot AI",
        greeting: chatbotSettings.greeting || "",
        systemPrompt: chatbotSettings.systemPrompt || "",
        quickPrompts: chatbotSettings.quickPrompts || [],
      });
      setPreviewMessages((prev) =>
        prev.length === 1 && prev[0].source === "preview"
          ? [{ sender: "bot", text: chatbotSettings.greeting || prev[0].text, source: "preview" }]
          : prev
      );
    }
  }, [cmsUpdatedAt, chatbotSettings]);

  // Sync default model when provider changes if model isn't matching
  const handleProviderChange = (newProvider: "gemini" | "groq" | "openrouter") => {
    let defaultModel = form.model;
    if (newProvider === "gemini" && (!form.model.includes("gemini") || form.model.includes("/"))) {
      defaultModel = "gemini-1.5-flash";
    } else if (newProvider === "groq" && (!form.model.includes("llama") && !form.model.includes("mixtral") && !form.model.includes("gemma"))) {
      defaultModel = "llama-3.3-70b-versatile";
    } else if (newProvider === "openrouter" && !form.model.includes("/") && !form.model.includes(":")) {
      defaultModel = "google/gemini-2.0-flash-exp:free";
    }
    setForm({ ...form, provider: newProvider, model: defaultModel });
    setTestResult("");
    setTestStatus("idle");
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateChatbotSettings(form);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  const handleTestConnection = async () => {
    setTestStatus("testing");
    setTestResult("");

    // Provider specific validation
    if (form.provider === "gemini") {
      const key = form.apiKey.trim();
      if (!key) {
        setTestStatus("failed");
        setTestResult("Google AI Studio API Key masih kosong. Masukkan kunci Anda (diawali 'AIzaSy...').");
        return;
      }
      if (key.startsWith("AQ.") || key.startsWith("ya29.")) {
        setTestStatus("failed");
        setTestResult(
          "Perhatian: Kunci diawali 'AQ.' (Token Sesi/Cloud), bukan Google AI Studio API Key resmi. Buat kunci resmi gratis di https://aistudio.google.com/app/apikey (diawali 'AIzaSy...')."
        );
        return;
      }
    } else if (form.provider === "groq") {
      const key = form.groqApiKey.trim();
      if (!key) {
        setTestStatus("failed");
        setTestResult("Groq API Key masih kosong. Buat API Key gratis di https://console.groq.com/keys (diawali 'gsk_...').");
        return;
      }
    } else if (form.provider === "openrouter") {
      const key = form.openRouterApiKey.trim();
      if (!key) {
        setTestStatus("failed");
        setTestResult("OpenRouter API Key masih kosong. Buat API Key gratis di https://openrouter.ai/keys (diawali 'sk-or-...').");
        return;
      }
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Halo, tolong berikan satu kalimat perkenalan singkat tentang SMKN 3 Yogyakarta.",
          provider: form.provider,
          apiKey: form.apiKey,
          groqApiKey: form.groqApiKey,
          openRouterApiKey: form.openRouterApiKey,
          model: form.model,
          systemPrompt: form.systemPrompt,
        }),
      });

      const data = await res.json();
      if (data.source === form.provider || (data.source === "gemini" && form.provider === "gemini")) {
        setTestStatus("success");
        setTestResult(`Koneksi Berhasil! Provider ${form.provider.toUpperCase()} (Model: ${data.model || form.model}) merespons: "${data.reply.slice(0, 120)}..."`);
      } else {
        setTestStatus("failed");
        if (data.apiError) {
          setTestResult(`Gagal terhubung ke ${form.provider.toUpperCase()}: ${data.apiError}`);
        } else {
          setTestResult(`API Key ditolak oleh penyedia ${form.provider.toUpperCase()}. Sistem otomatis mengaktifkan Internal Knowledge Engine.`);
        }
      }
    } catch (err: any) {
      setTestStatus("failed");
      setTestResult("Terjadi kesalahan jaringan saat menghubungi API.");
    }
  };

  const handleAddPrompt = () => {
    if (!newPrompt.trim()) return;
    setForm({
      ...form,
      quickPrompts: [...form.quickPrompts, newPrompt.trim()],
    });
    setNewPrompt("");
  };

  const handleRemovePrompt = (idxToRemove: number) => {
    setForm({
      ...form,
      quickPrompts: form.quickPrompts.filter((_, idx) => idx !== idxToRemove),
    });
  };

  const handleLivePreviewSend = async () => {
    if (!previewInput.trim() || previewLoading) return;
    const query = previewInput.trim();
    setPreviewMessages((prev) => [...prev, { sender: "user", text: query }]);
    setPreviewInput("");
    setPreviewLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          provider: form.provider,
          apiKey: form.apiKey,
          groqApiKey: form.groqApiKey,
          openRouterApiKey: form.openRouterApiKey,
          model: form.model,
          systemPrompt: form.systemPrompt,
        }),
      });

      const data = await res.json();
      setPreviewMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: data.reply,
          source: data.source,
        },
      ]);
    } catch (err) {
      setPreviewMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Gagal terhubung ke API.",
          source: "error",
        },
      ]);
    } finally {
      setPreviewLoading(false);
    }
  };

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow="Kecerdasan buatan &middot; Google Gemini API"
        title="AI Assistant (Skagata Bot) & Kuis Jurusan"
        description="Pengelolaan kunci Google AI Studio gratis, model bahasa, kepribadian AI, pesan sambutan, dan monitoring kuis jurusan."
        actions={
          <button
            type="button"
            onClick={() => handleSave()}
            className="admin-btn-primary"
          >
            <Check className="w-4 h-4" strokeWidth={1.75} />
            <span>Simpan Perubahan</span>
          </button>
        }
      />

      {savedMessage && (
        <div className="p-4 rounded-2xl bg-[var(--brand-50)] border border-[var(--brand-600)]/25 text-[var(--brand-900)] text-[13px] font-medium flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[var(--brand-ink)] shrink-0" strokeWidth={1.75} />
          <span>Pengaturan AI Chatbot berhasil disimpan dan langsung aktif di seluruh website.</span>
        </div>
      )}

      {/* Guide Banner for Active AI Provider */}
      <div className="p-6 sm:p-7 bg-[var(--surface-dark)] text-[var(--text-dark)] rounded-[24px] border border-[var(--hairline-dark)] shadow-sm space-y-3.5">
        <div className="flex items-center gap-2 text-[var(--brand-400)] font-semibold text-[13px]">
          <Sparkles className="w-4 h-4" strokeWidth={1.5} />
          <span>
            Panduan Mendapatkan API Key Gratis (
            {form.provider === "gemini"
              ? "Google AI Studio"
              : form.provider === "groq"
              ? "Groq Cloud"
              : "OpenRouter"}
            ):
          </span>
        </div>

        {form.provider === "gemini" && (
          <ol className="text-[13px] text-[var(--text-secondary-dark)] space-y-1.5 list-decimal pl-5 leading-relaxed">
            <li>
              Kunjungi portal Google AI Studio:{" "}
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--brand-400)] font-semibold underline hover:opacity-90 inline-flex items-center gap-1"
              >
                <span>https://aistudio.google.com/app/apikey</span>
                <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
              </a>
            </li>
            <li>
              Masuk dengan akun Google / Gmail Anda lalu klik{" "}
              <strong className="text-white">&quot;Create API key&quot;</strong>.
            </li>
            <li>
              Salin kode API Key yang didapat (diawali dengan <code className="text-white">AIzaSy...</code>) dan tempelkan pada kolom di bawah.
            </li>
          </ol>
        )}

        {form.provider === "groq" && (
          <ol className="text-[13px] text-[var(--text-secondary-dark)] space-y-1.5 list-decimal pl-5 leading-relaxed">
            <li>
              Kunjungi portal resmi Groq Console:{" "}
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--brand-400)] font-semibold underline hover:opacity-90 inline-flex items-center gap-1"
              >
                <span>https://console.groq.com/keys</span>
                <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
              </a>
            </li>
            <li>
              Masuk dengan akun Google/GitHub Anda, lalu klik tombol{" "}
              <strong className="text-white">&quot;Create API Key&quot;</strong>.
            </li>
            <li>
              Salin kode API Key yang didapat (diawali dengan <code className="text-white">gsk_...</code>) dan tempelkan pada kolom di bawah.
            </li>
          </ol>
        )}

        {form.provider === "openrouter" && (
          <ol className="text-[13px] text-[var(--text-secondary-dark)] space-y-1.5 list-decimal pl-5 leading-relaxed">
            <li>
              Kunjungi portal OpenRouter:{" "}
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--brand-400)] font-semibold underline hover:opacity-90 inline-flex items-center gap-1"
              >
                <span>https://openrouter.ai/keys</span>
                <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
              </a>
            </li>
            <li>
              Daftar/Masuk lalu klik <strong className="text-white">&quot;Create Key&quot;</strong>.
            </li>
            <li>
              Salin kode API Key yang didapat (diawali dengan <code className="text-white">sk-or-...</code>) dan tempelkan pada formulir di bawah. Model berakhiran <code className="text-white">:free</code> 100% gratis digunakan.
            </li>
          </ol>
        )}

        <p className="text-[12px] text-[var(--text-secondary-dark)] bg-white/5 p-3 rounded-xl border border-white/10 leading-relaxed">
          <strong className="text-white">Keandalan Sistem:</strong> Jika API Key belum diisi atau kuota habis, website{" "}
          <strong className="text-white">tetap berfungsi lancar</strong> karena otomatis beralih ke Knowledge Engine internal otentik SMKN 3 Yogyakarta.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Settings Form */}
        <div className="lg:col-span-7 min-w-0 space-y-6">
          <div className="admin-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--hairline)]">
              <h2 className="text-[17px] font-semibold text-[var(--brand-900)]">
                Penyedia Kecerdasan Buatan (AI Engine)
              </h2>
              <label className="flex items-center gap-2 cursor-pointer text-[13px] font-medium text-[var(--brand-900)]">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="rounded border-[var(--hairline-strong)] text-[var(--brand-600)] focus:ring-[var(--brand-600)] w-4 h-4"
                />
                <span>Aktifkan Chatbot di Web</span>
              </label>
            </div>

            {/* Provider Selector Tabs */}
            <div className="space-y-2">
              <label className="admin-label">
                Pilih Engine AI yang Digunakan di Chatbot:
              </label>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {[
                  {
                    id: "gemini",
                    name: "Google Gemini",
                    desc: "Google AI Studio",
                    badge: "Resmi Google",
                  },
                  {
                    id: "groq",
                    name: "Groq Cloud",
                    desc: "Ultra-Fast Llama 3",
                    badge: "Kecepatan Tinggi",
                  },
                  {
                    id: "openrouter",
                    name: "OpenRouter",
                    desc: "Multi-Model Hub",
                    badge: "Model Gratis",
                  },
                ].map((p) => {
                  const selected = form.provider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleProviderChange(p.id as "gemini" | "groq" | "openrouter")}
                      className={`p-3.5 rounded-2xl border text-left transition ${
                        selected
                          ? "bg-[var(--brand-50)] border-[var(--brand-600)] text-[var(--brand-900)] shadow-sm"
                          : "bg-[var(--surface-secondary)] border-[var(--hairline)] text-[var(--text)] hover:border-[var(--hairline-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[var(--brand-900)]">{p.name}</span>
                        {selected && (
                          <Check className="w-3.5 h-3.5 text-[var(--brand-ink)] shrink-0" strokeWidth={1.75} />
                        )}
                      </div>
                      <span className="text-[12px] text-[var(--text-secondary)] block mt-0.5">{p.desc}</span>
                      <span className="inline-block mt-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--hairline)] text-[var(--text-secondary)]">
                        {p.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* API Key Input based on selected provider */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="admin-label mb-0 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[var(--brand-ink)]" strokeWidth={1.5} />
                  <span>
                    {form.provider === "gemini"
                      ? "Google AI Studio API Key"
                      : form.provider === "groq"
                      ? "Groq Cloud API Key"
                      : "OpenRouter API Key"}
                  </span>
                </label>
                <span className="text-[12px] text-[var(--text-secondary)]">Tersimpan di database CMS</span>
              </div>

              <div className="relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={
                    form.provider === "gemini"
                      ? form.apiKey
                      : form.provider === "groq"
                      ? form.groqApiKey
                      : form.openRouterApiKey
                  }
                  onChange={(e) => {
                    if (form.provider === "gemini") setForm({ ...form, apiKey: e.target.value });
                    else if (form.provider === "groq") setForm({ ...form, groqApiKey: e.target.value });
                    else setForm({ ...form, openRouterApiKey: e.target.value });
                  }}
                  placeholder={
                    form.provider === "gemini"
                      ? "Contoh: AIzaSyD..."
                      : form.provider === "groq"
                      ? "Contoh: gsk_..."
                      : "Contoh: sk-or-v1-..."
                  }
                  className="admin-input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  aria-label={showApiKey ? "Sembunyikan API Key" : "Tampilkan API Key"}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-secondary)] hover:text-[var(--brand-900)]"
                >
                  {showApiKey ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>

              {/* Test Button & Result */}
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testStatus === "testing"}
                  className="admin-btn-secondary"
                >
                  <Cpu className="w-4 h-4 text-[var(--brand-ink)]" strokeWidth={1.5} />
                  <span>
                    {testStatus === "testing"
                      ? "Menguji Koneksi..."
                      : `Uji Koneksi ${form.provider.toUpperCase()}`}
                  </span>
                </button>

                {((form.provider === "gemini" && form.apiKey) ||
                  (form.provider === "groq" && form.groqApiKey) ||
                  (form.provider === "openrouter" && form.openRouterApiKey)) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (form.provider === "gemini") setForm({ ...form, apiKey: "" });
                      else if (form.provider === "groq") setForm({ ...form, groqApiKey: "" });
                      else setForm({ ...form, openRouterApiKey: "" });
                    }}
                    className="admin-btn-danger"
                  >
                    Hapus Kunci
                  </button>
                )}
              </div>

              {testResult && (
                <div
                  className={`p-3.5 rounded-2xl text-[13px] mt-2 flex items-start gap-2.5 ${
                    testStatus === "success"
                      ? "bg-[var(--brand-50)] text-[var(--brand-900)] border border-[var(--brand-600)]/25"
                      : "bg-[#FEF3C7] text-[#78350F] border border-[#F59E0B]/35"
                  }`}
                >
                  {testStatus === "success" ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--brand-ink)] shrink-0 mt-0.5" strokeWidth={1.5} />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" strokeWidth={1.5} />
                  )}
                  <span className="leading-relaxed">{testResult}</span>
                </div>
              )}
            </div>

            {/* Model Selector Adapts to Provider */}
            <div className="space-y-2 pt-1">
              <label className="admin-label">
                Pilihan Model ({form.provider.toUpperCase()})
              </label>

              {form.provider === "gemini" && (
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {[
                    { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash", desc: "Cepat & Ringan (Rekomendasi)" },
                    { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash", desc: "Generasi Terbaru Google" },
                    { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro", desc: "Penalaran Lengkap" },
                  ].map((mod) => {
                    const selected = form.model === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => setForm({ ...form, model: mod.id })}
                        className={`p-3 rounded-2xl border text-left transition ${
                          selected
                            ? "bg-[var(--brand-50)] border-[var(--brand-600)] text-[var(--brand-900)] shadow-sm"
                            : "bg-[var(--surface-secondary)] border-[var(--hairline)] text-[var(--text)] hover:border-[var(--hairline-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-semibold text-[13px]">{mod.name}</span>
                          {selected && <Check className="w-3.5 h-3.5 text-[var(--brand-ink)] shrink-0" strokeWidth={1.75} />}
                        </div>
                        <span className="text-[12px] text-[var(--text-secondary)] font-normal block mt-1">{mod.desc}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {form.provider === "groq" && (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {[
                    { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B", desc: "Sangat Cerdas & Cepat (Paling Disukai)" },
                    { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B Instant", desc: "Kecepatan Respon Tertinggi" },
                    { id: "mixtral-8x7b-32768", name: "Mixtral 8x7B", desc: "Model MoE Konteks 32k" },
                    { id: "gemma2-9b-it", name: "Gemma 2 9B", desc: "Model Google di Server Groq" },
                  ].map((mod) => {
                    const selected = form.model === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => setForm({ ...form, model: mod.id })}
                        className={`p-3 rounded-2xl border text-left transition ${
                          selected
                            ? "bg-[var(--brand-50)] border-[var(--brand-600)] text-[var(--brand-900)] shadow-sm"
                            : "bg-[var(--surface-secondary)] border-[var(--hairline)] text-[var(--text)] hover:border-[var(--hairline-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-semibold text-[13px]">{mod.name}</span>
                          {selected && <Check className="w-3.5 h-3.5 text-[var(--brand-ink)] shrink-0" strokeWidth={1.75} />}
                        </div>
                        <span className="text-[12px] text-[var(--text-secondary)] font-normal block mt-1">{mod.desc}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {form.provider === "openrouter" && (
                <div className="space-y-2.5">
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {[
                      { id: "google/gemini-2.0-flash-exp:free", name: "Gemini 2.0 Flash Exp", desc: "100% Gratis di OpenRouter" },
                      { id: "meta-llama/llama-3.3-70b-instruct:free", name: "Llama 3.3 70B Instruct", desc: "100% Gratis di OpenRouter" },
                      { id: "deepseek/deepseek-chat", name: "DeepSeek V3", desc: "Sangat Terjangkau & Cerdas" },
                      { id: "mistralai/mistral-7b-instruct:free", name: "Mistral 7B Instruct", desc: "Model Cepat Gratis" },
                    ].map((mod) => {
                      const selected = form.model === mod.id;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => setForm({ ...form, model: mod.id })}
                          className={`p-3 rounded-2xl border text-left transition ${
                            selected
                              ? "bg-[var(--brand-50)] border-[var(--brand-600)] text-[var(--brand-900)] shadow-sm"
                              : "bg-[var(--surface-secondary)] border-[var(--hairline)] text-[var(--text)] hover:border-[var(--hairline-strong)]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-semibold text-[13px]">{mod.name}</span>
                            {selected && <Check className="w-3.5 h-3.5 text-[var(--brand-ink)] shrink-0" strokeWidth={1.75} />}
                          </div>
                          <span className="text-[12px] text-[var(--text-secondary)] font-normal block mt-1">{mod.desc}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom OpenRouter model input */}
                  <div className="pt-1">
                    <input
                      type="text"
                      value={form.model}
                      onChange={(e) => setForm({ ...form, model: e.target.value })}
                      placeholder="Atau ketik model OpenRouter kustom (contoh: qwen/qwen-2.5-72b-instruct)..."
                      className="admin-input"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Bot Name & Greeting */}
            <div className="space-y-4 pt-2">
              <div>
                <label className="admin-label">Nama Tampilan Bot</label>
                <input
                  type="text"
                  value={form.botName}
                  onChange={(e) => setForm({ ...form, botName: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Pesan Pembuka (Greeting Sambutan)</label>
                <textarea
                  rows={2}
                  value={form.greeting}
                  onChange={(e) => setForm({ ...form, greeting: e.target.value })}
                  className="admin-input leading-relaxed"
                />
              </div>

              <div>
                <label className="admin-label">System Prompt (Instruksi &amp; Persona Bot)</label>
                <textarea
                  rows={4}
                  value={form.systemPrompt}
                  onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })}
                  className="admin-input leading-relaxed"
                />
              </div>
            </div>

            {/* Quick Prompts Chips Management */}
            <div className="pt-4 border-t border-[var(--hairline)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="admin-label mb-0">
                  Pilihan Tombol Pintas Pertanyaan Cepat (Quick Chips)
                </label>
                <span className="text-[12px] font-medium text-[var(--text-secondary)] tabular-nums">
                  {form.quickPrompts.length} Aktif
                </span>
              </div>

              <div className="space-y-2">
                {form.quickPrompts.map((prompt, idx) => (
                  <div
                    key={idx}
                    className="admin-subcard flex items-center justify-between gap-2 px-3.5 py-2.5 text-[13px]"
                  >
                    <span className="truncate text-[var(--brand-900)] font-medium">{prompt}</span>
                    <button
                      type="button"
                      onClick={() => handleRemovePrompt(idx)}
                      className="text-[var(--text-secondary)] hover:text-[#B91C1C] transition p-1 rounded-lg"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder="Tambah prompt cepat baru (contoh: Beasiswa Prestasi Skagata)..."
                  className="admin-input flex-1"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddPrompt();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddPrompt}
                  className="admin-btn-primary shrink-0"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.75} />
                  <span>Tambah</span>
                </button>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => handleSave()}
                className="admin-btn-primary"
              >
                <Check className="w-4 h-4" strokeWidth={1.75} />
                <span>Simpan Pengaturan AI</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Live Chatbot Simulator & Kuis Quick Access */}
        <div className="lg:col-span-5 min-w-0 space-y-6">
          {/* Live Simulator */}
          <div className="admin-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-lg overflow-hidden shrink-0">
                  <img
                    src="/media/school/logo.webp"
                    alt="SMKN 3 Yogyakarta"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="font-semibold text-[15px] text-[var(--brand-900)]">
                  Live Preview Chat Simulator
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  setPreviewMessages([
                    { sender: "bot", text: form.greeting, source: "preview" },
                  ])
                }
                className="text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--brand-900)] flex items-center gap-1 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Reset</span>
              </button>
            </div>

            {/* Chat Box */}
            <div className="h-[340px] bg-[var(--surface-secondary)] rounded-2xl border border-[var(--hairline)] p-3.5 overflow-y-auto space-y-3">
              {previewMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex gap-2 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.sender === "bot" && (
                    <div className="w-6 h-6 rounded-lg bg-[var(--surface)] p-0.5 border border-[var(--hairline)] flex items-center justify-center shrink-0 mt-0.5 overflow-hidden">
                      <img
                        src="/media/school/logo.webp"
                        alt="SMKN 3"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl ${
                      m.sender === "user"
                        ? "bg-[var(--brand-600)] text-white"
                        : "bg-[var(--surface)] text-[var(--text)] border border-[var(--hairline)]"
                    }`}
                  >
                    <p className="text-[13px] leading-relaxed whitespace-pre-wrap">
                      {m.text}
                    </p>
                    {m.source && (
                      <span
                        className={`text-[11px] block mt-1 ${
                          m.sender === "user" ? "text-white/75" : "text-[var(--text-secondary)]"
                        }`}
                      >
                        Sumber: {m.source}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {previewLoading && (
                <div className="flex gap-2 justify-start">
                  <div className="w-6 h-6 rounded-lg bg-[var(--surface)] p-0.5 border border-[var(--hairline)] flex items-center justify-center shrink-0 mt-0.5 overflow-hidden">
                    <img
                      src="/media/school/logo.webp"
                      alt="SMKN 3"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="bg-[var(--surface)] p-3 rounded-2xl border border-[var(--hairline)] text-[var(--text-secondary)] text-[12px] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-600)] animate-pulse" />
                    <span>AI sedang berpikir...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Simulator Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={previewInput}
                onChange={(e) => setPreviewInput(e.target.value)}
                placeholder="Ketik pertanyaan untuk uji bot..."
                disabled={previewLoading}
                className="admin-input flex-1"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleLivePreviewSend();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleLivePreviewSend}
                disabled={!previewInput.trim() || previewLoading}
                aria-label="Kirim pesan uji"
                className="admin-btn-primary px-3.5 shrink-0"
              >
                <Send className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Kuis Jurusan Summary Card */}
          <div className="admin-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--hairline)]">
              <div className="flex items-center gap-2 text-[var(--brand-900)]">
                <Compass className="w-4 h-4 text-[var(--brand-ink)]" strokeWidth={1.5} />
                <h3 className="font-semibold text-[15px]">
                  Kuis Rekomendasi Jurusan
                </h3>
              </div>
              <span className="text-[12px] font-medium text-[var(--brand-ink)] tabular-nums">
                5 Pertanyaan
              </span>
            </div>

            <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
              Kuis Smart Major Matcher membantu calon taruna baru menemukan 1 dari 8 jurusan terbaik berdasarkan minat dan kepribadiannya.
            </p>

            <div className="space-y-2">
              {quizQuestions?.slice(0, 3).map((q, idx) => (
                <div key={q.id} className="admin-subcard p-3">
                  <span className="font-semibold text-[var(--brand-900)] block text-[13px] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}. {q.question}
                  </span>
                  <span className="text-[12px] text-[var(--text-secondary)] mt-0.5 block tabular-nums">
                    {q.options.length} opsi pilihan jawaban
                  </span>
                </div>
              ))}
            </div>

            <Link
              href="/kuis-jurusan"
              target="_blank"
              className="admin-btn-secondary w-full"
            >
              <span>Uji Coba Halaman Kuis Publik</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
