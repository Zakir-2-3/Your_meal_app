import { NextRequest, NextResponse } from "next/server";

import { deleteUserWithAssets } from "@/lib/user/deleteUserWithAssets";

export async function DELETE(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email required" }, { status: 400 });
    }

    // Вызываем единую функцию удаления
    await deleteUserWithAssets(email);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Delete account server error:", err.message || err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
