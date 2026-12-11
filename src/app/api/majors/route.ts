import { NextResponse } from "next/server";
import { MAJORS_DATA } from "@/lib/data-initial";
import { getServerCMSData } from "@/lib/server-cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data } = await getServerCMSData();
    if (data && Array.isArray(data.majors) && data.majors.length > 0) {
      return NextResponse.json({
        status: "success",
        total: data.majors.length,
        data: data.majors,
      });
    }
  } catch (e) {
    // fallback
  }

  return NextResponse.json({
    status: "success",
    total: MAJORS_DATA.length,
    data: MAJORS_DATA,
  });
}
