"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AgentOutput } from "@/components/agent/AgentOutput";
import { Upload, Plus, Trash2 } from "lucide-react";
import type { ParsedProfile, Skill, Education, Achievement } from "@/lib/types";

export default function OnboardingPage() {
  const [step, setStep] = useState<"upload" | "review">("upload");
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [rawText, setRawText] = useState("");
  const [profile, setProfile] = useState<ParsedProfile | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRawText(data.rawText);
      await parseResume(data.rawText);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    }
  }

  async function parseResume(text: string) {
    setParsing(true);
    setError("");
    try {
      const res = await fetch("/api/agent/parse-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProfile(data.parsedProfile);
      setStep("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Parsing failed");
    } finally {
      setParsing(false);
    }
  }

  async function handleSave() {
    if (!profile) return;
    setSaving(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        parsed_profile: profile,
        resume_raw_text: rawText,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    router.push("/dashboard");
  }

  function updateSkill(index: number, field: keyof Skill, value: string | number) {
    if (!profile) return;
    const skills = [...profile.skills];
    skills[index] = { ...skills[index], [field]: value };
    setProfile({ ...profile, skills });
  }

  function addSkill() {
    if (!profile) return;
    setProfile({
      ...profile,
      skills: [...profile.skills, { name: "", years: 0, evidence: "" }],
    });
  }

  function removeSkill(index: number) {
    if (!profile) return;
    setProfile({
      ...profile,
      skills: profile.skills.filter((_, i) => i !== index),
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl font-bold text-gold mb-2">JobPilot</h1>
          <p className="text-muted">Let&apos;s set up your candidate profile</p>
        </div>

        {step === "upload" && (
          <Card>
            <CardHeader>
              <CardTitle>Upload your resume</CardTitle>
              <CardDescription>
                PDF or DOCX. The agent will parse it into a structured profile for you to review.
              </CardDescription>
            </CardHeader>

            <div
              className="border-2 border-dashed border-gold/20 rounded-xl p-12 text-center cursor-pointer hover:border-gold/40 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="w-10 h-10 text-gold/50 mx-auto mb-4" />
              <p className="text-foreground mb-1">Click to upload resume</p>
              <p className="text-sm text-muted">PDF or DOCX, max 10MB</p>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>

            <div className="mt-4">
              <Label>Or paste resume text</Label>
              <Textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste your resume text here..."
                className="mt-1"
              />
              {rawText && (
                <Button
                  className="mt-3"
                  onClick={() => parseResume(rawText)}
                  disabled={parsing}
                >
                  {parsing ? "Agent is parsing..." : "Parse with AI Agent"}
                </Button>
              )}
            </div>

            {parsing && (
              <div className="mt-6">
                <AgentOutput title="Parsing Resume" loading />
              </div>
            )}

            {error && <p className="text-sm text-error mt-4">{error}</p>}
          </Card>
        )}

        {step === "review" && profile && (
          <div className="space-y-6">
            <AgentOutput title="Parsed Profile" reasoning={profile}>
              <p className="text-sm text-muted mb-4">
                Review and edit the extracted data before saving. The agent got you started — you have the final say.
              </p>
            </AgentOutput>

            <Card>
              <CardHeader>
                <CardTitle>Skills</CardTitle>
              </CardHeader>
              <div className="space-y-3">
                {profile.skills.map((skill, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <Input
                      value={skill.name}
                      onChange={(e) => updateSkill(i, "name", e.target.value)}
                      placeholder="Skill name"
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      value={skill.years || ""}
                      onChange={(e) => updateSkill(i, "years", parseInt(e.target.value) || 0)}
                      placeholder="Years"
                      className="w-20"
                    />
                    <button onClick={() => removeSkill(i)} className="text-muted hover:text-error p-2">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addSkill}>
                  <Plus className="w-4 h-4" /> Add skill
                </Button>
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Titles & Seniority</CardTitle>
              </CardHeader>
              <div className="space-y-3">
                <div>
                  <Label>Job titles</Label>
                  <Input
                    value={profile.titles.join(", ")}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        titles: e.target.value.split(",").map((t) => t.trim()),
                      })
                    }
                  />
                </div>
                <div>
                  <Label>Seniority level</Label>
                  <select
                    value={profile.seniority_level}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        seniority_level: e.target.value as ParsedProfile["seniority_level"],
                      })
                    }
                    className="flex h-10 w-full rounded-lg border border-gold/20 bg-surface-2 px-3 py-2 text-sm"
                  >
                    <option value="entry">Entry</option>
                    <option value="mid">Mid</option>
                    <option value="senior">Senior</option>
                    <option value="executive">Executive</option>
                  </select>
                </div>
                <div>
                  <Label>Domains</Label>
                  <Input
                    value={profile.domains.join(", ")}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        domains: e.target.value.split(",").map((d) => d.trim()),
                      })
                    }
                  />
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Education</CardTitle>
              </CardHeader>
              <div className="space-y-3">
                {profile.education.map((edu: Education, i: number) => (
                  <div key={i} className="grid grid-cols-2 gap-2">
                    <Input
                      value={edu.school}
                      placeholder="School"
                      onChange={(e) => {
                        const education = [...profile.education];
                        education[i] = { ...edu, school: e.target.value };
                        setProfile({ ...profile, education });
                      }}
                    />
                    <Input
                      value={edu.degree}
                      placeholder="Degree"
                      onChange={(e) => {
                        const education = [...profile.education];
                        education[i] = { ...edu, degree: e.target.value };
                        setProfile({ ...profile, education });
                      }}
                    />
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Achievements</CardTitle>
              </CardHeader>
              <div className="space-y-2">
                {profile.achievements.map((ach: Achievement, i: number) => (
                  <Textarea
                    key={i}
                    value={ach.text}
                    onChange={(e) => {
                      const achievements = [...profile.achievements];
                      achievements[i] = { ...ach, text: e.target.value };
                      setProfile({ ...profile, achievements });
                    }}
                  />
                ))}
              </div>
            </Card>

            {error && <p className="text-sm text-error">{error}</p>}

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep("upload")}>
                Back
              </Button>
              <Button onClick={handleSave} disabled={saving} className="flex-1">
                {saving ? "Saving..." : "Save profile & go to dashboard"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
