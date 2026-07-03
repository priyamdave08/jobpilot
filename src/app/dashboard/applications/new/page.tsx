"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea, Select } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AgentOutput } from "@/components/agent/AgentOutput";

export default function NewApplicationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    company: "",
    role_title: "",
    source_site: "LinkedIn",
    job_url: "",
    job_description_raw: "",
    date_applied: new Date().toISOString().split("T")[0],
    status: "applied",
    notes: "",
  });

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data: application, error: insertError } = await supabase
      .from("applications")
      .insert({ ...form, user_id: user.id })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setScoring(true);
    try {
      await fetch("/api/agent/score-fit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: application.id }),
      });
    } catch {
      // Fit scoring failed but application was saved
    }

    router.push(`/dashboard/applications/${application.id}`);
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl font-bold mb-2">Add Application</h1>
      <p className="text-muted mb-8">
        Log a job you&apos;ve applied to. The agent will automatically score fit against your profile.
      </p>

      <Card>
        <CardHeader>
          <CardTitle>Application details</CardTitle>
          <CardDescription>Fill in what you know — paste the full job description for best fit scoring.</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Company *</Label>
              <Input
                value={form.company}
                onChange={(e) => update("company", e.target.value)}
                required
              />
            </div>
            <div>
              <Label>Role title *</Label>
              <Input
                value={form.role_title}
                onChange={(e) => update("role_title", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Source site</Label>
              <Select
                value={form.source_site}
                onChange={(e) => update("source_site", e.target.value)}
              >
                <option value="LinkedIn">LinkedIn</option>
                <option value="Indeed">Indeed</option>
                <option value="Dice">Dice</option>
                <option value="Other">Other</option>
              </Select>
            </div>
            <div>
              <Label>Date applied *</Label>
              <Input
                type="date"
                value={form.date_applied}
                onChange={(e) => update("date_applied", e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Label>Job URL</Label>
            <Input
              value={form.job_url}
              onChange={(e) => update("job_url", e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div>
            <Label>Job description</Label>
            <Textarea
              value={form.job_description_raw}
              onChange={(e) => update("job_description_raw", e.target.value)}
              placeholder="Paste the full job description here for accurate fit scoring..."
              className="min-h-[200px]"
            />
          </div>

          <div>
            <Label>Notes</Label>
            <Textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Any personal notes..."
            />
          </div>

          {error && <p className="text-sm text-error">{error}</p>}

          {scoring && (
            <AgentOutput title="Scoring Job Fit" loading />
          )}

          <Button type="submit" disabled={loading || scoring} className="w-full">
            {loading ? "Saving..." : scoring ? "Agent is scoring fit..." : "Add & score fit"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
