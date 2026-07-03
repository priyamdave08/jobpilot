import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { generateWeeklyDigest } from "@/lib/agent/tools/weekly-digest";
import type { Application } from "@/lib/types";
import { startOfWeek, format } from "date-fns";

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
    const weekStart = format(startOfWeek(new Date()), "yyyy-MM-dd");

    const { data: users } = await supabase
      .from("profiles")
      .select("id");

    if (!users) {
      return NextResponse.json({ message: "No users found" });
    }

    const results = [];

    for (const user of users) {
      const { data: applications } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", user.id);

      const { data: activities } = await supabase
        .from("agent_activity")
        .select("summary")
        .eq("user_id", user.id)
        .gte("created_at", weekStart);

      if (!applications?.length) continue;

      const digest = await generateWeeklyDigest(
        applications as Application[],
        activities?.map((a) => a.summary) || []
      );

      await supabase.from("digests").insert({
        user_id: user.id,
        week_start: weekStart,
        summary: digest.summary,
        stats: digest.stats,
      });

      await supabase.from("agent_activity").insert({
        user_id: user.id,
        action_type: "digest_generated",
        summary: `Agent generated weekly digest: ${digest.stats.applied_count} applications tracked`,
        detail: digest.stats,
      });

      results.push({ userId: user.id, stats: digest.stats });
    }

    return NextResponse.json({ processed: results.length, results });
  } catch (error) {
    console.error("Weekly digest cron error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
