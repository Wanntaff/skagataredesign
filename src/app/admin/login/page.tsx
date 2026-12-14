"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, User, ArrowRight, ArrowLeft, KeyRound, Eye, EyeOff, AlertCircle } from "lucide-react";
import { authenticateAdmin, getAdminSession } from "@/lib/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If already logged in, redirect directly to admin overview
    const session = getAdminSession();
    if (session) {
      router.replace("/admin");
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await authenticateAdmin(username, password);
      if (res.success) {
        const params = new URLSearchParams(window.location.search);
        const redirect = params.get("redirect") || "/admin";
        router.push(redirect);
      } else {
        setErrorMsg(res.error || "Gagal masuk. Periksa kembali nama pengguna dan kata sandi Anda.");
        setLoading(false);
      }
    } catch {
      setErrorMsg("Terjadi gangguan saat memverifikasi akses ke server.");
      setLoading(false);
    }
  };


  return (
    <div
      className="min-h-screen text-[var(--text)] flex flex-col justify-between p-4 sm:p-8 antialiased"
      style={{
        background:
          "linear-gradient(180deg, var(--mint-50) 0%, var(--ivory-50) 60%, var(--mint-50) 100%)",
      }}
    >
      {/* Top Bar */}
      <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-3">
        <Link href="/" className="admin-btn-secondary">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Kembali ke Website Utama</span>
        </Link>

        <span className="text-[13px] font-medium text-[var(--brand-ink)] inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
          <span>Enkripsi Sesi Aktif</span>
        </span>
      </div>

      {/* Main Login Card */}
      <div className="max-w-md w-full mx-auto my-auto py-8">
        <div className="admin-card rounded-[28px] shadow-[var(--shadow-card)] p-7 sm:p-10 space-y-7">
          {/* Header & Crest */}
          <div className="text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-[var(--brand-50)] border border-[var(--hairline)] p-2 flex items-center justify-center mb-4">
              <img
                src="/media/school/logo.webp"
                alt="Logo SMKN 3 Yogyakarta"
                className="w-full h-full object-contain"
              />
            </div>
            <p className="text-[13px] font-semibold text-[var(--brand-ink)]">
              Portal Pengelola Resmi
            </p>
            <span
              aria-hidden="true"
              className="block w-6 h-[2px] rounded-full bg-[var(--gold-500)] mt-1.5 mb-3"
            />
            <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.025em] leading-[1.15] text-[var(--brand-900)]">
              Otentikasi Admin SKAGATA
            </h1>
            <p className="text-[14px] text-[var(--text-secondary)] mt-2 max-w-[34ch] leading-[1.45]">
              Akses khusus pengelola web resmi SMK Negeri 3 Yogyakarta (STM 2 Jetis)
            </p>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 rounded-[14px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-username" className="admin-label">
                Username / Email Petugas
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-secondary)]">
                  <User className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <input
                  id="admin-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nama pengguna atau email resmi"
                  className="admin-input pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="admin-label">
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-secondary)]">
                  <Lock className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="admin-input pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-[var(--text-secondary)] hover:text-[var(--brand-900)] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="admin-btn-primary w-full min-h-[46px]"
              >
                {loading ? (
                  <span>Memverifikasi Akses...</span>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" strokeWidth={1.5} />
                    <span>Masuk ke Dashboard CMS</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Security Note */}
          <div className="pt-4 border-t border-[var(--hairline)] text-[12px] text-[var(--text-secondary)] text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--brand-ink)] shrink-0" strokeWidth={1.5} />
            <span>Sistem dilindungi otorisasi role berbasis token internal</span>
          </div>
        </div>
      </div>

      {/* Footer copyright */}
      <div className="text-center text-[var(--text-secondary)] text-[12px]">
        &copy; 2026 SMK Negeri 3 Yogyakarta. All rights reserved.
      </div>
    </div>
  );
}
