import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { draftCoverLetter } from "@/lib/agent/tools/draft-cover-letter";
import { logAgentActivity } from "@/lib/agent/activity";
import type { ParsedProfile } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { applicationId } = await request.json();

    const { data: profile } = await supabase
      .from("profiles")
      .select("parsed_profile")
      .eq("id", user.id)
      .single();

    const { data: application } = await supabase
      .from("applications")
      .select("*")
      .eq("id", applicationId)
      .eq("user_id", user.id)
      .single();

    if (!profile?.parsed_profile || !application) {
      return NextResponse.json({ error: "Profile or application not found" }, { status: 404 });
    }

    const coverLetter = await draftCoverLetter(
      profile.parsed_profile as ParsedProfile,
      application.job_description_raw || "",
      application.company,
      application.role_title
    );

    await supabase
      .from("applications")
      .update({ cover_letter_draft: coverLetter })
      .eq("id", applicationId);

    await logAgentActivity(
      user.id,
      "cover_letter_drafted",
      `Agent drafted cover letter for ${application.company} — ${application.role_title}`,
      { preview: coverLetter.slice(0, 200) },
      applicationId
    );

    return NextResponse.json({ coverLetter });
  } catch (error) {
    console.error("Draft cover letter error:", error);
    return NextResponse.json(
      { error: "Failed to draft cover letter." },
      { status: 500 }
    );
  }
}
