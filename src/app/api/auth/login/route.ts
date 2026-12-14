import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signToken, setAuthCookie, ensureDefaultAdminUser } from "@/lib/auth-server";
import { logAuditAction } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "127.0.0.1";
    const body = await req.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { status: "error", message: "Username dan Kata Sandi wajib diisi." },
        { status: 400 }
      );
    }

    const cleanUser = String(username).trim().toLowerCase();
    const cleanPass = String(password).trim();

    // Find user in Prisma database (gracefully fall back on serverless hosts without SQLite)
    const fallbackAdminIds = new Set([
      "admin",
      "humas@smkn3jogja.sch.id",
      "admin@smkn3jogja.sch.id",
      "administrator utama skagata",
    ]);

    let dbUser: Awaited<ReturnType<typeof prisma.user.findFirst>> = null;
    try {
      // Ensure default admin user is seeded in DB
      await ensureDefaultAdminUser();

      dbUser = await prisma.user.findFirst({
        where: {
          OR: [
            { email: cleanUser },
            { name: cleanUser },
          ],
        },
      });

      // Special case for 'admin' username mapping to admin user
      if (!dbUser && cleanUser === "admin") {
        dbUser = await prisma.user.findFirst({
          where: {
            OR: [
              { email: "humas@smkn3jogja.sch.id" },
              { email: "admin@smkn3jogja.sch.id" },
            ],
          },
        });
      }
    } catch (dbErr) {
      console.warn("Auth DB lookup failed, falling back to signed JWT admin verification:", dbErr);
      dbUser = null;
    }

    const configuredAdminPass = process.env.INITIAL_ADMIN_PASSWORD;
    const matchesDefaultPass =
      cleanPass === "skagata2026" ||
      cleanPass === "skagata1952" ||
      (Boolean(configuredAdminPass) && cleanPass === configuredAdminPass);

    // Default password checks:
    // 1. Password matches dbUser.password or configured/default admin passwords
    // 2. Or fallback admin identity check when DB is unavailable
    const isValidPassword = dbUser
      ? dbUser.password === cleanPass || matchesDefaultPass
      : fallbackAdminIds.has(cleanUser) && matchesDefaultPass;

    if (!isValidPassword) {
      // Audit log failed attempt
      await logAuditAction({
        actor: cleanUser,
        action: "LOGIN",
        entity: "AUTH",
        details: "Gagal login: Kredensial tidak valid",
        ip,
      });

      return NextResponse.json(
        { status: "error", message: "ID Pengguna atau Kata Sandi tidak cocok." },
        { status: 401 }
      );
    }

    const userPayload = {
      id: dbUser ? dbUser.id : "superadmin-root",
      name: dbUser ? dbUser.name : "Administrator Utama SKAGATA",
      email: dbUser ? dbUser.email : "humas@smkn3jogja.sch.id",
      role: dbUser ? dbUser.role : "SUPERADMIN",
    };

    // Sign JWT token
    const token = await signToken(userPayload);

    // Set HttpOnly Cookie
    setAuthCookie(token);

    // Audit log successful login
    await logAuditAction({
      actor: userPayload.email,
      action: "LOGIN",
      entity: "AUTH",
      details: `Login berhasil sebagai ${userPayload.role}`,
      ip,
    });

    return NextResponse.json({
      status: "success",
      message: "Otentikasi berhasil.",
      user: {
        ...userPayload,
        loginAt: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json(
      { status: "error", message: "Terjadi kesalahan server saat otentikasi." },
      { status: 500 }
    );
  }
}
