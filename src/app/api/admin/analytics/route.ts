import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getVisitorRecords } from "@/lib/security";

export const dynamic = "force-dynamic";

function buildAnalyticsBuckets(logs: { ip: string; device: string; path: string; createdAt: string | Date }[]) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

  const totalVisits = logs.length;
  const uniqueVisitors = new Set(logs.map((l) => l.ip)).size;
  const todayLogs = logs.filter((l) => new Date(l.createdAt).getTime() >= todayStart.getTime());
  const activeOnline = logs.filter((l) => new Date(l.createdAt).getTime() >= fiveMinutesAgo.getTime()).length;
  const logs7d = logs.filter((l) => new Date(l.createdAt).getTime() >= sevenDaysAgo.getTime());
  const logsYear = logs.filter((l) => new Date(l.createdAt).getTime() >= yearStart.getTime());

  const devices = { desktop: 0, mobile: 0, tablet: 0 };
  const pathCount = new Map<string, number>();

  for (const log of logs) {
    const dev = (log.device || "desktop").toLowerCase();
    if (dev.includes("mobile") || dev.includes("phone")) devices.mobile += 1;
    else if (dev.includes("tablet")) devices.tablet += 1;
    else devices.desktop += 1;
    pathCount.set(log.path || "/", (pathCount.get(log.path || "/") || 0) + 1);
  }

  const topPages = Array.from(pathCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([path, views]) => ({ path, views }));

  const hours24 = ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"];
  const traffic24h = hours24.map((label, idx) => {
    const startHour = idx * 3;
    const endHour = startHour + 3;
    const inBucket = todayLogs.filter((l) => {
      const h = new Date(l.createdAt).getHours();
      return h >= startHour && h < endHour;
    });
    return {
      label,
      visitors: new Set(inBucket.map((l) => l.ip)).size,
      pageviews: inBucket.length,
    };
  });

  const daysName = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const traffic7d = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    const inDay = logs7d.filter((l) => {
      const time = new Date(l.createdAt).getTime();
      return time >= dayStart.getTime() && time < dayEnd.getTime();
    });
    traffic7d.push({
      label: daysName[d.getDay()],
      visitors: new Set(inDay.map((l) => l.ip)).size,
      pageviews: inDay.length,
    });
  }

  const traffic30d = [
    { label: "Minggu 1", visitors: 0, pageviews: 0 },
    { label: "Minggu 2", visitors: 0, pageviews: 0 },
    { label: "Minggu 3", visitors: 0, pageviews: 0 },
    { label: "Minggu 4", visitors: 0, pageviews: 0 },
  ];
  for (let w = 0; w < 4; w++) {
    const wStart = new Date(now.getTime() - (4 - w) * 7 * 24 * 60 * 60 * 1000);
    const wEnd = new Date(now.getTime() - (3 - w) * 7 * 24 * 60 * 60 * 1000);
    const inWeek = logsYear.filter((l) => {
      const time = new Date(l.createdAt).getTime();
      return time >= wStart.getTime() && time < wEnd.getTime();
    });
    traffic30d[w].visitors = new Set(inWeek.map((l) => l.ip)).size;
    traffic30d[w].pageviews = inWeek.length;
  }

  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const trafficYear = months.map((label, mIdx) => {
    const inMonth = logsYear.filter((l) => new Date(l.createdAt).getMonth() === mIdx);
    return {
      label,
      visitors: new Set(inMonth.map((l) => l.ip)).size,
      pageviews: inMonth.length,
    };
  });

  return {
    status: "success",
    summary: {
      totalVisits,
      uniqueVisitors,
      todayVisits: todayLogs.length,
      activeOnline,
    },
    devices,
    topPages,
    traffic: {
      "24h": traffic24h,
      "7d": traffic7d,
      "30d": traffic30d,
      year: trafficYear,
    },
    timestamp: now.toISOString(),
  };
}

export async function GET() {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

    const [
      totalVisits,
      todayVisits,
      activeOnline,
      rawDevices,
      rawTopPages,
      allLogsYear,
      allLogs24h,
      distinctIpsResult,
    ] = await Promise.all([
      prisma.visitorLog.count(),
      prisma.visitorLog.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.visitorLog.count({ where: { createdAt: { gte: fiveMinutesAgo } } }),
      prisma.visitorLog.groupBy({
        by: ["device"],
        _count: { id: true },
      }),
      prisma.visitorLog.groupBy({
        by: ["path"],
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 12,
      }),
      prisma.visitorLog.findMany({
        where: { createdAt: { gte: yearStart } },
        select: { createdAt: true, ip: true },
      }),
      prisma.visitorLog.findMany({
        where: { createdAt: { gte: todayStart } },
        select: { createdAt: true, ip: true },
      }),
      prisma.visitorLog.groupBy({
        by: ["ip"],
      }),
    ]);

    const uniqueVisitors = distinctIpsResult.length;

    const devices = { desktop: 0, mobile: 0, tablet: 0 };
    rawDevices.forEach((d) => {
      const dev = (d.device || "desktop").toLowerCase();
      if (dev.includes("mobile") || dev.includes("phone")) devices.mobile += d._count.id;
      else if (dev.includes("tablet")) devices.tablet += d._count.id;
      else devices.desktop += d._count.id;
    });

    const topPages = rawTopPages.map((p) => ({
      path: p.path,
      views: p._count.id,
    }));

    const hours24 = ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"];
    const traffic24h = hours24.map((label, idx) => {
      const startHour = idx * 3;
      const endHour = startHour + 3;
      const inBucket = allLogs24h.filter((l) => {
        const h = new Date(l.createdAt).getHours();
        return h >= startHour && h < endHour;
      });
      return {
        label,
        visitors: new Set(inBucket.map((l) => l.ip)).size,
        pageviews: inBucket.length,
      };
    });

    const daysName = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const traffic7d: { label: string; visitors: number; pageviews: number }[] = [];
    const logs7d = allLogsYear.filter((l) => new Date(l.createdAt).getTime() >= sevenDaysAgo.getTime());
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
      const inDay = logs7d.filter((l) => {
        const time = new Date(l.createdAt).getTime();
        return time >= dayStart.getTime() && time < dayEnd.getTime();
      });
      traffic7d.push({
        label: daysName[d.getDay()],
        visitors: new Set(inDay.map((l) => l.ip)).size,
        pageviews: inDay.length,
      });
    }

    const traffic30d = [
      { label: "Minggu 1", visitors: 0, pageviews: 0 },
      { label: "Minggu 2", visitors: 0, pageviews: 0 },
      { label: "Minggu 3", visitors: 0, pageviews: 0 },
      { label: "Minggu 4", visitors: 0, pageviews: 0 },
    ];
    for (let w = 0; w < 4; w++) {
      const wStart = new Date(now.getTime() - (4 - w) * 7 * 24 * 60 * 60 * 1000);
      const wEnd = new Date(now.getTime() - (3 - w) * 7 * 24 * 60 * 60 * 1000);
      const inWeek = allLogsYear.filter((l) => {
        const time = new Date(l.createdAt).getTime();
        return time >= wStart.getTime() && time < wEnd.getTime();
      });
      traffic30d[w].visitors = new Set(inWeek.map((l) => l.ip)).size;
      traffic30d[w].pageviews = inWeek.length;
    }

    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const trafficYear = months.map((label, mIdx) => {
      const inMonth = allLogsYear.filter((l) => new Date(l.createdAt).getMonth() === mIdx);
      return {
        label,
        visitors: new Set(inMonth.map((l) => l.ip)).size,
        pageviews: inMonth.length,
      };
    });

    return NextResponse.json({
      status: "success",
      summary: {
        totalVisits,
        uniqueVisitors,
        todayVisits,
        activeOnline,
      },
      devices,
      topPages,
      traffic: {
        "24h": traffic24h,
        "7d": traffic7d,
        "30d": traffic30d,
        year: trafficYear,
      },
      timestamp: now.toISOString(),
    });
  } catch (dbErr) {
    try {
      const { visitors } = await getVisitorRecords("all", "");
      return NextResponse.json(buildAnalyticsBuckets(visitors));
    } catch {
      return NextResponse.json(buildAnalyticsBuckets([]));
    }
  }
}
