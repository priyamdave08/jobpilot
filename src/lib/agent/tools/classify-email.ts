import { callClaudeJSON } from "../claude";

interface EmailClassification {
  type:
    | "application_confirmation"
    | "status_update"
    | "rejection"
    | "interview_request"
    | "irrelevant";
  extracted_data: {
    company?: string;
    role?: string;
    new_status?: string;
    interview_date?: string;
    summary?: string;
  };
}

const SYSTEM_PROMPT = `You are an email classification agent for JobPilot. Classify job-search related emails.

Return JSON with this exact shape:
{
  "type": "application_confirmation"|"status_update"|"rejection"|"interview_request"|"irrelevant",
  "extracted_data": {
    "company": "string|null",
    "role": "string|null",
    "new_status": "string|null",
    "interview_date": "string|null",
    "summary": "one sentence summary"
  }
}`;

export async function classifyEmail(emailText: string): Promise<EmailClassification> {
  return callClaudeJSON<EmailClassification>(
    SYSTEM_PROMPT,
    `Classify this email:\n\n${emailText}`
  );
}

export type { EmailClassification };
