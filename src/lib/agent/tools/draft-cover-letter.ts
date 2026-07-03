import { callClaude } from "../claude";
import type { ParsedProfile } from "@/lib/types";

const SYSTEM_PROMPT = `You are a cover letter drafting agent for JobPilot. Write a professional, personalized cover letter.

Guidelines:
- 3-4 paragraphs, professional but not stiff
- Reference specific skills and achievements from the candidate profile
- Address the specific role and company
- Do not use generic filler phrases
- Return ONLY the cover letter text, no JSON or markdown`;

export async function draftCoverLetter(
  profile: ParsedProfile,
  jobDescription: string,
  company: string,
  role: string
): Promise<string> {
  return callClaude(
    SYSTEM_PROMPT,
    `Company: ${company}\nRole: ${role}\n\nCandidate profile:\n${JSON.stringify(profile, null, 2)}\n\nJob description:\n${jobDescription}`
  );
}
