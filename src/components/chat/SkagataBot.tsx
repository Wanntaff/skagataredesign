"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { X, Send, RotateCcw, ExternalLink } from "lucide-react";
import { useCMS } from "@/lib/store";
import SkagataPetCompanion from "./SkagataPetCompanion";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  source?: "gemini" | "knowledge_engine" | "error_fallback";
}

export default function SkagataBot() {
  const { chatbotSettings } = useCMS();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
        return;
      }
      if (e.key === "Tab" && sheetRef.current) {
        const focusables = sheetRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (messages.length === 0 && chatbotSettings?.greeting) {
      setMessages([
        {
          id: "welcome-1",
          sender: "bot",
          text: chatbotSettings.greeting,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          source: "knowledge_engine",
        },
      ]);
    }
  }, [chatbotSettings?.greeting, messages.length]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      const t = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(t);
    }
  }, [isOpen, messages, isTyping]);

  if (chatbotSettings && chatbotSettings.enabled === false) {
    return null;
  }

  const handleSend = async (userText?: string) => {
    const query = (userText || input).trim();
    if (!query || isTyping) return;

    const userMessage: ChatMessage = {
      id: "user-" + Date.now(),
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const historyPayload = messages.slice(-5).map((m) => ({
        role: m.sender === "user" ? ("user" as const) : ("model" as const),
        text: m.text,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          history: historyPayload,
          provider: chatbotSettings?.provider || "gemini",
          apiKey: chatbotSettings?.apiKey || "",
          groqApiKey: chatbotSettings?.groqApiKey || "",
          openRouterApiKey: chatbotSettings?.openRouterApiKey || "",
          model: chatbotSettings?.model || "",
          systemPrompt: chatbotSettings?.systemPrompt || "",
        }),
      });

      const data = await res.json();
      const replyText =
        data.reply ||
        "Terima kasih atas pertanyaannya. Silakan hubungi sekolah langsung di (0274) 513503.";

      const botMessage: ChatMessage = {
        id: "bot-" + Date.now(),
        sender: "bot",
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        source: data.source || "knowledge_engine",
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: "bot-" + Date.now(),
          sender: "bot",
          text: "Maaf, koneksi terganggu. Silakan coba lagi atau hubungi Telepon (0274) 513503.",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          source: "error_fallback",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: "welcome-" + Date.now(),
        sender: "bot",
        text:
          chatbotSettings?.greeting ||
          "Halo! Saya Si Gata, asisten virtual resmi SMK Negeri 3 Yogyakarta. Ada yang bisa dibantu?",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        source: "knowledge_engine",
      },
    ]);
  };

  const renderBoldText = (str: string, keyPrefix: string) => {
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={`${keyPrefix}-t-${idx}`}>{part}</span>;
    });
  };

  const renderFormattedText = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, lineIdx) => {
      const linkRegex = /\[(.*?)\]\((.*?)\)/g;
      let processedLine: React.ReactNode[] = [];
      let lastIndex = 0;
      let match;

      while ((match = linkRegex.exec(line)) !== null) {
        const [fullMatch, label, url] = match;
        const beforeText = line.substring(lastIndex, match.index);
        if (beforeText) {
          processedLine.push(renderBoldText(beforeText, `${lineIdx}-b-${lastIndex}`));
        }
        const isInternal = url.startsWith("/");
        processedLine.push(
          isInternal ? (
            <Link
              key={`${lineIdx}-l-${match.index}`}
              href={url}
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-1 font-semibold text-[var(--brand-ink)] underline underline-offset-4"
            >
              <span>{label}</span>
              <ExternalLink className="w-3 h-3 inline" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          ) : (
            <a
              key={`${lineIdx}-l-${match.index}`}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--brand-ink)] underline underline-offset-4"
            >
              <span>{label}</span>
              <ExternalLink className="w-3 h-3 inline" strokeWidth={1.5} aria-hidden="true" />
            </a>
          )
        );
        lastIndex = match.index + fullMatch.length;
      }

      if (lastIndex < line.length) {
        processedLine.push(renderBoldText(line.substring(lastIndex), `${lineIdx}-end`));
      }
      if (processedLine.length === 0) {
        processedLine = [renderBoldText(line, `${lineIdx}-full`)];
      }

      const isBullet = line.trim().startsWith("•") || line.trim().startsWith("-");
      return (
        <div
          key={lineIdx}
          className={`${isBullet ? "pl-2.5 my-0.5" : "my-0.5"} leading-[1.47]`}
        >
          {processedLine}
        </div>
      );
    });
  };

  const quickPrompts = chatbotSettings?.quickPrompts || [
    "Rekomendasi Jurusan",
    "Alur SPMB 2026",
    "8 Program Keahlian",
    "Kontak Resmi Sekolah",
  ];

  const botTitle = chatbotSettings?.botName || "Si Gata";

  return (
    <>
      {!isOpen && (
        <SkagataPetCompanion
          onOpenChat={() => setIsOpen(true)}
          botName={botTitle}
        />
      )}

      {isOpen && (
        <div
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="skagata-chat-title"
          className="fixed right-3 left-3 sm:left-auto sm:right-6 bottom-[calc(12px+env(safe-area-inset-bottom))] sm:bottom-6 z-50 sm:w-[390px] max-h-[min(82dvh,600px)] h-[min(580px,82dvh)] rounded-[28px] liquid-glass liquid-glass-scrolled shadow-[var(--shadow-float)] flex flex-col overflow-hidden animate-fadeIn"
        >
          {/* Sheet Header */}
          <div className="px-5 py-4 border-b-[0.5px] border-[var(--hairline)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/media/school/logo.webp"
                alt="Logo SMKN 3 Yogyakarta"
                width={32}
                height={32}
                className="w-8 h-8 object-contain shrink-0"
              />
              <div className="min-w-0">
                <h2
                  id="skagata-chat-title"
                  className="font-semibold text-[15px] text-[var(--text)] leading-tight truncate"
                >
                  {botTitle}
                </h2>
                <p className="text-[12px] text-[var(--text-secondary)] truncate">
                  Asisten Informasi SMKN 3 Yogyakarta
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Mulai percakapan baru"
                title="Mulai ulang obrolan"
                className="w-11 h-11 rounded-full hover:bg-[var(--hairline)] text-[var(--text-secondary)] hover:text-[var(--text)] flex items-center justify-center transition-colors"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup asisten obrolan"
                className="w-11 h-11 rounded-full hover:bg-[var(--hairline)] text-[var(--text-secondary)] hover:text-[var(--text)] flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-[14px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-[18px] px-4 py-2.5 ${
                    msg.sender === "user"
                      ? "bg-[var(--brand-600)] text-white"
                      : "bg-[var(--surface)] hairline-border text-[var(--text)]"
                  }`}
                >
                  <div>
                    {msg.sender === "bot"
                      ? renderFormattedText(msg.text)
                      : msg.text}
                  </div>
                  <div
                    className={`mt-1 text-[11px] text-right ${
                      msg.sender === "user"
                        ? "text-white/75"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="rounded-[18px] px-4 py-3 bg-[var(--surface)] hairline-border text-[13px] text-[var(--text-secondary)]">
                  Menulis jawaban...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Chips */}
          <div className="px-4 py-2 border-t-[0.5px] border-[var(--hairline)] flex items-center gap-2 overflow-x-auto hide-scrollbar">
            {quickPrompts.slice(0, 4).map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(chip)}
                disabled={isTyping}
                className="min-h-[40px] sm:min-h-[36px] px-3 py-1 rounded-full bg-[var(--surface)] hairline-border text-[12px] font-medium text-[var(--text)] hover:text-[var(--brand-ink)] whitespace-nowrap shrink-0 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t-[0.5px] border-[var(--hairline)] flex items-center gap-2"
          >
            <label htmlFor="skagata-chat-input" className="sr-only">
              Ketik pertanyaan seputar SMK Negeri 3 Yogyakarta
            </label>
            <input
              id="skagata-chat-input"
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaan..."
              disabled={isTyping}
              className="flex-1 min-h-[44px] px-4 bg-[var(--surface)] hairline-border rounded-full text-[14px] text-[var(--text)] placeholder-[var(--text-secondary)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Kirim pesan"
              className="w-11 h-11 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-700)] disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
