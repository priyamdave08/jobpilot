export interface Skill {
  name: string;
  years?: number;
  evidence?: string;
}

export interface Education {
  school: string;
  degree: string;
  field?: string;
  grad_year?: number;
}

export interface Achievement {
  text: string;
  metric?: string;
  source_job?: string;
}

export interface ParsedProfile {
  skills: Skill[];
  titles: string[];
  education: Education[];
  achievements: Achievement[];
  domains: string[];
  seniority_level: "entry" | "mid" | "senior" | "executive";
  certifications: string[];
}

export type ApplicationStatus =
  | "applied"
  | "viewed"
  | "interview"
  | "rejected"
  | "offer"
  | "withdrawn";

export type SourceSite = "LinkedIn" | "Indeed" | "Dice" | "Other";

export interface FitReasoning {
  score: number;
  summary: string;
  matched_skills: string[];
  missing_skills: string[];
  top_bullets_to_lead_with: string[];
  reasoning: string;
}

export interface TailoringSuggestions {
  reordered_bullets: string[];
  keyword_gaps: string[];
  phrasing_suggestions: { original?: string; suggested: string; reason: string }[];
}

export interface Profile {
  id: string;
  full_name: string | null;
  resume_file_url: string | null;
  resume_raw_text: string | null;
  parsed_profile: ParsedProfile | null;
  gmail_connected: boolean;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  user_id: string;
  company: string;
  role_title: string;
  source_site: SourceSite | null;
  job_url: string | null;
  job_description_raw: string | null;
  status: ApplicationStatus;
  date_applied: string;
  last_status_update: string;
  fit_score: number | null;
  fit_reasoning: FitReasoning | null;
  tailoring_suggestions: TailoringSuggestions | null;
  cover_letter_draft: string | null;
  notes: string | null;
  created_at: string;
}

export interface AgentActivity {
  id: string;
  user_id: string;
  application_id: string | null;
  action_type: string;
  summary: string;
  detail: Record<string, unknown> | null;
  created_at: string;
}

export interface EmailEvent {
  id: string;
  user_id: string;
  application_id: string | null;
  gmail_message_id: string;
  classified_type: string;
  extracted_data: Record<string, unknown> | null;
  processed: boolean;
  received_at: string | null;
  created_at: string;
}

export interface Digest {
  id: string;
  user_id: string;
  week_start: string;
  summary: string;
  stats: {
    applied_count: number;
    interview_count: number;
    stale_count: number;
    top_fits: { company: string; role: string; score: number }[];
  };
  created_at: string;
}

export type AgentActionType =
  | "resume_parsed"
  | "fit_scored"
  | "tailoring_suggested"
  | "cover_letter_drafted"
  | "email_classified"
  | "digest_generated"
  | "follow_up_suggested";
