import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { scoreJobFit } from "@/lib/agent/tools/score-fit";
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
    if (!applicationId) {
      return NextResponse.json({ error: "Application ID required" }, { status: 400 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("parsed_profile")
      .eq("id", user.id)
      .single();

    if (!profile?.parsed_profile) {
      return NextResponse.json(
        { error: "No parsed profile found. Complete onboarding first." },
        { status: 400 }
      );
    }

    const { data: application } = await supabase
      .from("applications")
      .select("*")
      .eq("id", applicationId)
      .eq("user_id", user.id)
      .single();

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const fitResult = await scoreJobFit(
      profile.parsed_profile as ParsedProfile,
      application.job_description_raw || ""
    );

    await supabase
      .from("applications")
      .update({
        fit_score: fitResult.score,
        fit_reasoning: fitResult,
      })
      .eq("id", applicationId);

    await logAgentActivity(
      user.id,
      "fit_scored",
      `Agent scored fit for ${application.company} — ${application.role_title}: ${fitResult.score}/100`,
      fitResult,
      applicationId
    );

    return NextResponse.json({ fitResult });
  } catch (error) {
    console.error("Score fit error:", error);
    return NextResponse.json(
      { error: "Failed to score job fit. Please try again." },
      { status: 500 }
    );
  }
}
