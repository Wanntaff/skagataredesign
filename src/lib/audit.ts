import fs from "fs";
import path from "path";
import os from "os";
import { prisma } from "@/lib/prisma";

export interface LogAuditParams {
  actor: string;
  action: "LOGIN" | "LOGOUT" | "CREATE" | "UPDATE" | "DELETE" | "SETTINGS_CHANGE" | "CLEAR_LOGS" | "MEDIA_UPLOAD" | "MEDIA_DELETE";
  entity: "POST" | "MAJOR" | "TEACHER" | "ORG_NODE" | "MEDIA" | "SETTINGS" | "SYSTEM" | "AUTH" | "CAREER" | "SERVICE";
  entityId?: string;
  details?: string;
  ip?: string;
}

interface FallbackAuditItem {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  ip: string | null;
  createdAt: string;
}

const TMP_AUDIT_FILE = path.join(os.tmpdir(), "skagata-audit-log.json");
const MAX_FALLBACK_LOGS = 250;
let memoryAuditLogs: FallbackAuditItem[] | null = null;

function readFallbackAuditLogs(): FallbackAuditItem[] {
  if (memoryAuditLogs) return memoryAuditLogs;
  try {
    if (fs.existsSync(TMP_AUDIT_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(TMP_AUDIT_FILE, "utf-8"));
      if (Array.isArray(parsed)) {
        memoryAuditLogs = parsed;
        return parsed;
      }
    }
  } catch {}
  memoryAuditLogs = [];
  return memoryAuditLogs;
}

function writeFallbackAuditLogs(logs: FallbackAuditItem[]) {
  const capped = logs.slice(0, MAX_FALLBACK_LOGS);
  memoryAuditLogs = capped;
  try {
    fs.writeFileSync(TMP_AUDIT_FILE, JSON.stringify(capped), "utf-8");
  } catch {}
}

export async function logAuditAction(params: LogAuditParams) {
  const fallbackEntry: FallbackAuditItem = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor: params.actor || "System",
    action: params.action,
    entity: params.entity,
    entityId: params.entityId || null,
    details: params.details || null,
    ip: params.ip || null,
    createdAt: new Date().toISOString(),
  };

  try {
    const created = await prisma.auditLog.create({
      data: {
        actor: fallbackEntry.actor,
        action: fallbackEntry.action,
        entity: fallbackEntry.entity,
        entityId: fallbackEntry.entityId,
        details: fallbackEntry.details,
        ip: fallbackEntry.ip,
      },
    });
    return created;
  } catch (err) {
    const existing = readFallbackAuditLogs();
    writeFallbackAuditLogs([fallbackEntry, ...existing]);
    console.warn("Audit log stored in serverless fallback:", err);
    return fallbackEntry;
  }
}

export async function getAuditLogs(options?: {
  limit?: number;
  offset?: number;
  action?: string;
  entity?: string;
}) {
  const limit = options?.limit || 50;
  const offset = options?.offset || 0;

  try {
    const where: any = {};
    if (options?.action && options.action !== "ALL") {
      where.action = options.action;
    }
    if (options?.entity && options.entity !== "ALL") {
      where.entity = options.entity;
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { logs, total, limit, offset };
  } catch {
    let logs = readFallbackAuditLogs();
    if (options?.action && options.action !== "ALL") {
      logs = logs.filter((l) => l.action === options.action);
    }
    if (options?.entity && options.entity !== "ALL") {
      logs = logs.filter((l) => l.entity === options.entity);
    }
    return {
      logs: logs.slice(offset, offset + limit),
      total: logs.length,
      limit,
      offset,
    };
  }
}

export async function clearAllAuditLogs(actorEmail: string, ip?: string) {
  const clearedEntry: FallbackAuditItem = {
    id: `aud-${Date.now()}`,
    actor: actorEmail,
    action: "CLEAR_LOGS",
    entity: "SYSTEM",
    entityId: null,
    details: "Seluruh riwayat log audit sistem telah dibersihkan oleh Administrator.",
    ip: ip || null,
    createdAt: new Date().toISOString(),
  };
  writeFallbackAuditLogs([clearedEntry]);

  try {
    await prisma.auditLog.deleteMany({});
    await prisma.auditLog.create({
      data: {
        actor: clearedEntry.actor,
        action: clearedEntry.action,
        entity: clearedEntry.entity,
        details: clearedEntry.details,
        ip: clearedEntry.ip,
      },
    });
  } catch {}

  return { success: true };
}
