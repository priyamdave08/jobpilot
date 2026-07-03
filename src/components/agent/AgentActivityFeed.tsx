"use client";

import { Bot, Clock } from "lucide-react";
import type { AgentActivity } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface AgentActivityFeedProps {
  activities: AgentActivity[];
}

const actionIcons: Record<string, string> = {
  resume_parsed: "📄",
  fit_scored: "🎯",
  tailoring_suggested: "✂️",
  cover_letter_drafted: "✉️",
  email_classified: "📧",
  digest_generated: "📊",
  follow_up_suggested: "🔄",
};

export function AgentActivityFeed({ activities }: AgentActivityFeedProps) {
  if (activities.length === 0) {
    return (
      <div className="card-surface p-6 text-center">
        <Bot className="w-8 h-8 text-gold/50 mx-auto mb-3" />
        <p className="text-muted text-sm">
          No agent activity yet. Upload your resume or add an application to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="card-surface">
      <div className="flex items-center gap-2 mb-4 px-6 pt-6">
        <Bot className="w-5 h-5 text-gold" />
        <h3 className="font-serif text-lg">Agent Activity</h3>
      </div>
      <div className="divide-y divide-gold/10 max-h-[500px] overflow-y-auto">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="px-6 py-3 hover:bg-surface-2/50 transition-colors"
          >
            <div className="flex items-start gap-3">
              <span className="text-lg mt-0.5">
                {actionIcons[activity.action_type] || "🤖"}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground">{activity.summary}</p>
                <div className="flex items-center gap-1 mt-1 text-xs text-muted">
                  <Clock className="w-3 h-3" />
                  {formatDate(activity.created_at)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
