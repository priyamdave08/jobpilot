import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { draftFollowupEmail } from "@/lib/agent/tools/draft-followup";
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

    const { applicationId } = await request.json();

    const { data: application } = await supabase
      .from("applications")
      .select("company, role_title, date_applied, status")
      .eq("id", applicationId)
      .eq("user_id", user.id)
      .single();

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const emailText = await draftFollowupEmail(application);

    await logAgentActivity(
      user.id,
      "follow_up_suggested",
      `Agent drafted follow-up email for ${application.company}`,
      { preview: emailText.slice(0, 200) },
      applicationId
    );

    return NextResponse.json({ emailText });
  } catch (error) {
    console.error("Draft followup error:", error);
    return NextResponse.json(
      { error: "Failed to draft follow-up email." },
      { status: 500 }
    );
  }
}
