"use client";

import { useState } from "react";
import { Bot, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface AgentOutputProps {
  title: string;
  children?: React.ReactNode;
  reasoning?: unknown;
  loading?: boolean;
  className?: string;
}

export function AgentOutput({
  title,
  children,
  reasoning,
  loading,
  className,
}: AgentOutputProps) {
  const [showReasoning, setShowReasoning] = useState(false);

  const reasoningText =
    typeof reasoning === "string"
      ? reasoning
      : reasoning
        ? JSON.stringify(reasoning, null, 2)
        : null;

  return (
    <div
      className={cn(
        "card-surface agent-border pl-5 relative",
        loading && "animate-pulse",
        className
      )}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gold/10 border border-gold/20">
          <Bot className="w-3.5 h-3.5 text-gold" />
          <span className="text-xs font-medium text-gold">AI Agent</span>
        </div>
        <h4 className="font-serif text-lg text-foreground">{title}</h4>
      </div>

      {loading ? (
        <div className="space-y-2">
          <div className="h-4 bg-surface-2 rounded w-3/4" />
          <div className="h-4 bg-surface-2 rounded w-1/2" />
          <p className="text-sm text-muted mt-2">Agent is working...</p>
        </div>
      ) : (
        children
      )}

      {reasoningText && !loading && (
        <div className="mt-4 border-t border-gold/10 pt-3">
          <button
            onClick={() => setShowReasoning(!showReasoning)}
            className="flex items-center gap-1 text-xs text-muted hover:text-gold transition-colors"
          >
            {showReasoning ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            {showReasoning ? "Hide reasoning" : "Show reasoning"}
          </button>
          {showReasoning && (
            <pre className="mt-2 text-xs text-muted bg-surface-2 rounded-lg p-3 overflow-auto max-h-48 whitespace-pre-wrap">
              {reasoningText}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
