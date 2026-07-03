import { callClaude } from "../claude";
import type { Application } from "@/lib/types";

const SYSTEM_PROMPT = `You are a follow-up email drafting agent for JobPilot. Write a brief, professional follow-up email for a stale job application.

Guidelines:
- Keep it under 150 words
- Professional and courteous, not desperate
- Reference the specific role and company
- Ask about application status politely
- Return ONLY the email text (subject line on first line prefixed with "Subject: ")`;

export async function draftFollowupEmail(
  application: Pick<Application, "company" | "role_title" | "date_applied" | "status">
): Promise<string> {
  return callClaude(
    SYSTEM_PROMPT,
    `Application details:\nCompany: ${application.company}\nRole: ${application.role_title}\nApplied: ${application.date_applied}\nStatus: ${application.status}`
  );
}
