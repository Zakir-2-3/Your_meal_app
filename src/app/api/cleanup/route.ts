import { NextRequest, NextResponse } from "next/server";

import { cleanupOldUsers } from "@/lib/user/cleanupOldUsers";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");

  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await cleanupOldUsers();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Cleanup error:", error);
    return NextResponse.json({ error: "Cleaning failed" }, { status: 500 });
  }
}
