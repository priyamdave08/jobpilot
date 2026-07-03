"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { AgentOutput } from "@/components/agent/AgentOutput";
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  RefreshCw,
  Scissors,
  Mail,
} from "lucide-react";
import type { Application, FitReasoning, TailoringSuggestions } from "@/lib/types";
import {
  cn,
  getFitScoreColor,
  getFitScoreBg,
  formatDate,
  statusLabel,
  isStaleApplication,
} from "@/lib/utils";

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [tailoringLoading, setTailoringLoading] = useState(false);
  const [coverLetterLoading, setCoverLetterLoading] = useState(false);
  const [followupLoading, setFollowupLoading] = useState(false);
  const [followupText, setFollowupText] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    loadApplication();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadApplication() {
    const supabase = createClient();
    const { data } = await supabase
      .from("applications")
      .select("*")
      .eq("id", id)
      .single();
    setApplication(data as Application);
    setLoading(false);
  }

  async function runTailoring() {
    setTailoringLoading(true);
    const res = await fetch("/api/agent/tailor-resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId: id }),
    });
    if (res.ok) await loadApplication();
    setTailoringLoading(false);
  }

  async function runCoverLetter() {
    setCoverLetterLoading(true);
    const res = await fetch("/api/agent/draft-cover-letter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId: id }),
    });
    if (res.ok) await loadApplication();
    setCoverLetterLoading(false);
  }

  async function runFollowup() {
    setFollowupLoading(true);
    const res = await fetch("/api/agent/draft-followup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId: id }),
    });
    const data = await res.json();
    if (res.ok) setFollowupText(data.emailText);
    setFollowupLoading(false);
  }

  function copyText(text: string, label: string) {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  }

  if (loading) {
    return <p className="text-muted">Loading...</p>;
  }

  if (!application) {
    return <p className="text-error">Application not found</p>;
  }

  const fit = application.fit_reasoning as FitReasoning | null;
  const tailoring = application.tailoring_suggestions as TailoringSuggestions | null;
  const stale = isStaleApplication(application.last_status_update);

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-gold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to dashboard
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">{application.company}</h1>
          <p className="text-lg text-muted">{application.role_title}</p>
          <div className="flex items-center gap-3 mt-2 text-sm text-muted">
            <span className="px-2 py-0.5 rounded bg-surface-2">
              {statusLabel(application.status)}
            </span>
            <span>Applied {formatDate(application.date_applied)}</span>
            {application.source_site && <span>via {application.source_site}</span>}
            {stale && <span className="text-warning">Stale (&gt;14 days)</span>}
          </div>
        </div>
        {application.fit_score !== null && (
          <div
            className={cn(
              "text-center px-4 py-3 rounded-xl border",
              getFitScoreBg(application.fit_score)
            )}
          >
            <p className={cn("text-3xl font-bold", getFitScoreColor(application.fit_score))}>
              {application.fit_score}
            </p>
            <p className="text-xs text-muted">Fit score</p>
          </div>
        )}
      </div>

      {application.job_url && (
        <a
          href={application.job_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-gold hover:text-gold-light"
        >
          View job posting <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}

      {fit && (
        <AgentOutput title="Fit Analysis" reasoning={fit.reasoning}>
          <p className="text-sm mb-4">{fit.summary}</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted mb-2">Matched skills</p>
              <div className="flex flex-wrap gap-1">
                {fit.matched_skills?.map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 rounded bg-success/10 text-success border border-success/20">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted mb-2">Missing skills</p>
              <div className="flex flex-wrap gap-1">
                {fit.missing_skills?.map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 rounded bg-error/10 text-error border border-error/20">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {fit.top_bullets_to_lead_with?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-muted mb-2">Lead with these bullets</p>
              <ul className="text-sm space-y-1">
                {fit.top_bullets_to_lead_with.map((b, i) => (
                  <li key={i} className="text-foreground">• {b}</li>
                ))}
              </ul>
            </div>
          )}
        </AgentOutput>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Scissors className="w-5 h-5 text-gold" /> Tailor for this role
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={runTailoring}
            disabled={tailoringLoading}
          >
            <RefreshCw className={cn("w-4 h-4", tailoringLoading && "animate-spin")} />
            {tailoringLoading ? "Generating..." : tailoring ? "Regenerate" : "Generate"}
          </Button>
        </CardHeader>

        {tailoringLoading && <AgentOutput title="Tailoring Suggestions" loading />}

        {tailoring && !tailoringLoading && (
          <AgentOutput title="Tailoring Suggestions" reasoning={tailoring}>
            {tailoring.keyword_gaps?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-muted mb-2">Keyword gaps</p>
                <div className="flex flex-wrap gap-1">
                  {tailoring.keyword_gaps.map((k) => (
                    <span key={k} className="text-xs px-2 py-0.5 rounded bg-warning/10 text-warning border border-warning/20">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {tailoring.reordered_bullets?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-muted mb-2">Suggested bullet order</p>
                <ol className="text-sm space-y-2 list-decimal list-inside">
                  {tailoring.reordered_bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ol>
              </div>
            )}
            {tailoring.phrasing_suggestions?.map((s, i) => (
              <div key={i} className="text-sm border-t border-gold/10 pt-2 mt-2">
                <p className="text-gold">{s.suggested}</p>
                <p className="text-xs text-muted mt-1">{s.reason}</p>
              </div>
            ))}
          </AgentOutput>
        )}
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-gold" /> Cover letter draft
          </CardTitle>
          <div className="flex gap-2">
            {application.cover_letter_draft && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyText(application.cover_letter_draft!, "cover")}
              >
                <Copy className="w-4 h-4" />
                {copied === "cover" ? "Copied!" : "Copy"}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={runCoverLetter}
              disabled={coverLetterLoading}
            >
              {coverLetterLoading ? "Drafting..." : application.cover_letter_draft ? "Regenerate" : "Draft"}
            </Button>
          </div>
        </CardHeader>

        {coverLetterLoading && <AgentOutput title="Cover Letter" loading />}

        {application.cover_letter_draft && !coverLetterLoading && (
          <AgentOutput title="Cover Letter Draft">
            <Textarea
              value={application.cover_letter_draft}
              onChange={async (e) => {
                const supabase = createClient();
                await supabase
                  .from("applications")
                  .update({ cover_letter_draft: e.target.value })
                  .eq("id", id);
                setApplication({ ...application, cover_letter_draft: e.target.value });
              }}
              className="min-h-[300px] font-serif"
            />
          </AgentOutput>
        )}
      </Card>

      {stale && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Follow-up email</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={runFollowup}
              disabled={followupLoading}
            >
              {followupLoading ? "Drafting..." : "Draft follow-up"}
            </Button>
          </CardHeader>
          {followupLoading && <AgentOutput title="Follow-up Email" loading />}
          {followupText && !followupLoading && (
            <AgentOutput title="Follow-up Email Draft">
              <Textarea value={followupText} readOnly className="min-h-[150px]" />
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => copyText(followupText, "followup")}
              >
                <Copy className="w-4 h-4" />
                {copied === "followup" ? "Copied!" : "Copy to clipboard"}
              </Button>
            </AgentOutput>
          )}
        </Card>
      )}

      {application.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <p className="text-sm text-muted">{application.notes}</p>
        </Card>
      )}
    </div>
  );
}
