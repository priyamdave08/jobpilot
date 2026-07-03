import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseResume } from "@/lib/agent/tools/parse-resume";
import { logAgentActivity } from "@/lib/agent/activity";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { rawText } = await request.json();
    if (!rawText) {
      return NextResponse.json({ error: "No resume text provided" }, { status: 400 });
    }

    const parsedProfile = await parseResume(rawText);

    await logAgentActivity(
      user.id,
      "resume_parsed",
      "Agent parsed your resume into a structured profile",
      { skills_count: parsedProfile.skills.length, titles: parsedProfile.titles }
    );

    return NextResponse.json({ parsedProfile });
  } catch (error) {
    console.error("Parse resume error:", error);
    return NextResponse.json(
      { error: "Failed to parse resume. Please try again." },
      { status: 500 }
    );
  }
}
