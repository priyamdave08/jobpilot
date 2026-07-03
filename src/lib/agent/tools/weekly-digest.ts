import { callClaudeJSON } from "../claude";
import type { Application } from "@/lib/types";

interface DigestResult {
  summary: string;
  stats: {
    applied_count: number;
    interview_count: number;
    stale_count: number;
    top_fits: { company: string; role: string; score: number }[];
  };
}

const SYSTEM_PROMPT = `You are a weekly digest agent for JobPilot. Generate a motivating weekly job search summary.

Return JSON with this exact shape:
{
  "summary": "2-3 paragraph narrative summary of the week's job search activity, with actionable insights",
  "stats": {
    "applied_count": number,
    "interview_count": number,
    "stale_count": number,
    "top_fits": [{ "company": "string", "role": "string", "score": number }]
  }
}

Compute stats from the provided data. Be encouraging but honest.`;

export async function generateWeeklyDigest(
  applications: Application[],
  activitySummaries: string[]
): Promise<DigestResult> {
  const appData = applications.map((a) => ({
    company: a.company,
    role: a.role_title,
    status: a.status,
    fit_score: a.fit_score,
    date_applied: a.date_applied,
    last_status_update: a.last_status_update,
  }));

  return callClaudeJSON<DigestResult>(
    SYSTEM_PROMPT,
    `Applications:\n${JSON.stringify(appData, null, 2)}\n\nAgent activity this week:\n${activitySummaries.join("\n")}`
  );
}

export type { DigestResult };
