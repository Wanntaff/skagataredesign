import { NextResponse } from "next/server";
import { getOrgNodes } from "@/lib/organization-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const nodes = await getOrgNodes(true);

    return NextResponse.json(
      {
        status: "success",
        count: nodes.length,
        data: nodes,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (error: any) {
    console.error("GET /api/organization error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}
