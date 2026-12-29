// Token handler for direct browser-to-Blob photo uploads (Vercel refuses request
// bodies over ~4.5 MB, so the file cannot pass through a server action).
import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { requireAdmin } from "@/lib/auth/require-admin";
import { PHOTO_UPLOAD_RULES } from "@/lib/space-photos";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Please sign in as admin to upload photos." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => PHOTO_UPLOAD_RULES,
      onUploadCompleted: async () => undefined,
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Photo upload token failed:", error);
    return NextResponse.json(
      { error: "That photo could not be uploaded. Use a jpg, png or webp under 10 MB." },
      { status: 400 }
    );
  }
}
