import { callClaudeJSON } from "../claude";
import type { ParsedProfile, FitReasoning } from "@/lib/types";

const SYSTEM_PROMPT = `You are a job fit scoring agent for JobPilot. Score how well a candidate profile matches a job description.

Return JSON with this exact shape:
{
  "score": number (0-100),
  "summary": "one sentence summary",
  "matched_skills": ["string"],
  "missing_skills": ["string"],
  "top_bullets_to_lead_with": ["string"],
  "reasoning": "detailed paragraph explaining the score"
}

Score criteria: skills match (40%), experience level (25%), domain relevance (20%), achievements alignment (15%).`;

export async function scoreJobFit(
  profile: ParsedProfile,
  jobDescription: string
): Promise<FitReasoning> {
  return callClaudeJSON<FitReasoning>(
    SYSTEM_PROMPT,
    `Candidate profile:\n${JSON.stringify(profile, null, 2)}\n\nJob description:\n${jobDescription}`
  );
}
