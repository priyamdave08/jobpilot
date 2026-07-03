import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { google } from "googleapis";
import { classifyEmail } from "@/lib/agent/tools/classify-email";

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = getServiceClient();

    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, gmail_refresh_token")
      .eq("gmail_connected", true)
      .not("gmail_refresh_token", "is", null);

    if (!profiles?.length) {
      return NextResponse.json({ message: "No Gmail-connected users" });
    }

    const results = [];

    for (const profile of profiles) {
      try {
        const oauth2Client = new google.auth.OAuth2(
          process.env.GOOGLE_CLIENT_ID,
          process.env.GOOGLE_CLIENT_SECRET,
          process.env.GOOGLE_REDIRECT_URI
        );

        oauth2Client.setCredentials({
          refresh_token: profile.gmail_refresh_token,
        });

        const gmail = google.gmail({ version: "v1", auth: oauth2Client });

        const response = await gmail.users.messages.list({
          userId: "me",
          q: "subject:(application OR interview OR offer OR rejection OR position) newer_than:1d",
          maxResults: 10,
        });

        const messages = response.data.messages || [];

        for (const msg of messages) {
          const { data: existing } = await supabase
            .from("email_events")
            .select("id")
            .eq("gmail_message_id", msg.id!)
            .single();

          if (existing) continue;

          const fullMsg = await gmail.users.messages.get({
            userId: "me",
            id: msg.id!,
            format: "full",
          });

          const body = extractEmailBody(fullMsg.data as Parameters<typeof extractEmailBody>[0]);
          const headers = fullMsg.data.payload?.headers || [];
          const dateHeader = headers.find((h) => h.name === "Date");

          const classification = await classifyEmail(body);

          await supabase.from("email_events").insert({
            user_id: profile.id,
            gmail_message_id: msg.id,
            classified_type: classification.type,
            extracted_data: classification.extracted_data,
            received_at: dateHeader?.value,
          });

          if (
            classification.extracted_data.company &&
            classification.type !== "irrelevant"
          ) {
            const { data: apps } = await supabase
              .from("applications")
              .select("id, company, status")
              .eq("user_id", profile.id)
              .ilike("company", `%${classification.extracted_data.company}%`);

            if (apps && apps.length === 1) {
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

          await supabase.from("agent_activity").insert({
            user_id: profile.id,
            action_type: "email_classified",
            summary: `Agent classified email as ${classification.type}`,
            detail: classification,
          });

          results.push({ userId: profile.id, messageId: msg.id });
        }
      } catch (err) {
        console.error(`Gmail poll error for user ${profile.id}:`, err);
      }
    }

    return NextResponse.json({ processed: results.length, results });
  } catch (error) {
    console.error("Gmail poll cron error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}

function extractEmailBody(message: {
  payload?: {
    body?: { data?: string };
    parts?: { mimeType?: string; body?: { data?: string } }[];
  };
}): string {
  const payload = message.payload;
  if (!payload) return "";

  if (payload.body?.data) {
    return Buffer.from(payload.body.data, "base64").toString("utf-8");
  }

  if (payload.parts) {
    for (const part of payload.parts) {
      if (part.mimeType === "text/plain" && part.body?.data) {
        return Buffer.from(part.body.data, "base64").toString("utf-8");
      }
    }
  }

  return "";
}
