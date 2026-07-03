import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { classifyEmail } from "@/lib/agent/tools/classify-email";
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

    const { emailText, gmailMessageId, receivedAt } = await request.json();

    const classification = await classifyEmail(emailText);

    const { data: emailEvent } = await supabase
      .from("email_events")
      .insert({
        user_id: user.id,
        gmail_message_id: gmailMessageId,
        classified_type: classification.type,
        extracted_data: classification.extracted_data,
        received_at: receivedAt,
      })
      .select()
      .single();

    if (
      classification.extracted_data.company &&
      classification.type !== "irrelevant"
    ) {
      const { data: apps } = await supabase
        .from("applications")
        .select("id, company, role_title, status")
        .eq("user_id", user.id)
        .ilike("company", `%${classification.extracted_data.company}%`);

      if (apps && apps.length === 1) {
        await supabase
          .from("email_events")
          .update({ application_id: apps[0].id, processed: true })
          .eq("id", emailEvent?.id);

        const statusMap: Record<string, string> = {
          rejection: "rejected",
          interview_request: "interview",
          application_confirmation: "applied",
        };
        const newStatus = statusMap[classification.type];
        if (newStatus) {
          await supabase
            .from("applications")
            .update({
              status: newStatus,
              last_status_update: new Date().toISOString(),
            })
            .eq("id", apps[0].id);
        }
      }
    }

    await logAgentActivity(
      user.id,
      "email_classified",
      `Agent classified email as ${classification.type}: ${classification.extracted_data.summary || "no summary"}`,
      classification
    );

    return NextResponse.json({ classification });
  } catch (error) {
    console.error("Classify email error:", error);
    return NextResponse.json(
      { error: "Failed to classify email." },
      { status: 500 }
    );
  }
}
