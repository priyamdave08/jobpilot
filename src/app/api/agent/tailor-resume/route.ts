import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { suggestResumeTailoring } from "@/lib/agent/tools/tailor-resume";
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

    const suggestions = await suggestResumeTailoring(
      profile.parsed_profile as ParsedProfile,
      application.job_description_raw || ""
    );

    await supabase
      .from("applications")
      .update({ tailoring_suggestions: suggestions })
      .eq("id", applicationId);

    await logAgentActivity(
      user.id,
      "tailoring_suggested",
      `Agent suggested resume tailoring for ${application.company}`,
      suggestions,
      applicationId
    );

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Tailor resume error:", error);
    return NextResponse.json(
      { error: "Failed to generate tailoring suggestions." },
      { status: 500 }
    );
  }
}
