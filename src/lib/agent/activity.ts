import { createClient } from "@/lib/supabase/server";
import type { AgentActionType } from "@/lib/types";

export async function logAgentActivity(
  userId: string,
  actionType: AgentActionType,
  summary: string,
  detail: Record<string, unknown> | unknown = null,
  applicationId: string | null = null
) {
  const supabase = await createClient();
  await supabase.from("agent_activity").insert({
    user_id: userId,
    application_id: applicationId,
    action_type: actionType,
    summary,
    detail,
  });
}
