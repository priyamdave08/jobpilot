import { callClaudeJSON } from "../claude";
import type { ParsedProfile, TailoringSuggestions } from "@/lib/types";

const SYSTEM_PROMPT = `You are a resume tailoring agent for JobPilot. Suggest how to tailor a resume for a specific job.

Return JSON with this exact shape:
{
  "reordered_bullets": ["string - achievement bullets reordered/prioritized for this role"],
  "keyword_gaps": ["string - keywords from JD missing from resume"],
  "phrasing_suggestions": [{ "original": "string|null", "suggested": "string", "reason": "string" }]
}`;

export async function suggestResumeTailoring(
  profile: ParsedProfile,
  jobDescription: string
): Promise<TailoringSuggestions> {
  return callClaudeJSON<TailoringSuggestions>(
    SYSTEM_PROMPT,
    `Candidate profile:\n${JSON.stringify(profile, null, 2)}\n\nJob description:\n${jobDescription}`
  );
}
