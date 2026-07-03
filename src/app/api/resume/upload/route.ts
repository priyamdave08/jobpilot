import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { extractResumeText } from "@/lib/resume-parser";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const rawText = await extractResumeText(buffer, file.type);

    const filePath = `${user.id}/${Date.now()}_${file.name}`;
    await supabase.storage.from("resumes").upload(filePath, buffer, {
      contentType: file.type,
    });

    await supabase
      .from("profiles")
      .update({
        resume_file_url: filePath,
        resume_raw_text: rawText,
      })
      .eq("id", user.id);

    return NextResponse.json({ rawText, filePath });
  } catch (error) {
    console.error("Resume upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    );
  }
}
