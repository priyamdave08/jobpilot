"use client";

import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { AgentOutput } from "@/components/agent/AgentOutput";
import { Upload, Plus, Trash2 } from "lucide-react";
import type { ParsedProfile, Skill, Achievement } from "@/lib/types";

export default function ProfilePage() {
  const [profile, setProfile] = useState<ParsedProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [parsing, setParsing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (data) {
      setFullName(data.full_name || "");
      setProfile(data.parsed_profile as ParsedProfile | null);
    }
    setLoading(false);
  }

  async function handleReupload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setParsing(true);
    const formData = new FormData();
    formData.append("file", file);

    const uploadRes = await fetch("/api/resume/upload", { method: "POST", body: formData });
    const uploadData = await uploadRes.json();

    const parseRes = await fetch("/api/agent/parse-resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rawText: uploadData.rawText }),
    });
    const parseData = await parseRes.json();

    if (parseRes.ok) {
      setProfile(parseData.parsedProfile);
    }
    setParsing(false);
  }

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !profile) return;

    await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        parsed_profile: profile,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    setSaving(false);
  }

  function updateSkill(index: number, field: keyof Skill, value: string | number) {
    if (!profile) return;
    const skills = [...profile.skills];
    skills[index] = { ...skills[index], [field]: value };
    setProfile({ ...profile, skills });
  }

  if (loading) return <p className="text-muted">Loading profile...</p>;

  if (!profile) {
    return (
      <div className="card-surface p-12 text-center">
        <h2 className="font-serif text-xl mb-2">No profile yet</h2>
        <p className="text-muted mb-4">Complete onboarding to set up your candidate profile.</p>
        <Button onClick={() => (window.location.href = "/onboarding")}>
          Go to onboarding
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">Your Profile</h1>
          <p className="text-muted mt-1">Edit your structured candidate profile</p>
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={handleReupload}
          />
          <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={parsing}>
            <Upload className="w-4 h-4" />
            {parsing ? "Re-parsing..." : "Re-upload resume"}
          </Button>
        </div>
      </div>

      {parsing && <AgentOutput title="Re-parsing Resume" loading />}

      <Card>
        <CardHeader>
          <CardTitle>Basic info</CardTitle>
        </CardHeader>
        <div>
          <Label>Full name</Label>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          {profile.skills.map((skill, i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={skill.name}
                onChange={(e) => updateSkill(i, "name", e.target.value)}
                className="flex-1"
              />
              <Input
                type="number"
                value={skill.years || ""}
                onChange={(e) => updateSkill(i, "years", parseInt(e.target.value) || 0)}
                className="w-20"
              />
              <button
                onClick={() =>
                  setProfile({
                    ...profile,
                    skills: profile.skills.filter((_, idx) => idx !== i),
                  })
                }
                className="text-muted hover:text-error p-2"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setProfile({
                ...profile,
                skills: [...profile.skills, { name: "", years: 0 }],
              })
            }
          >
            <Plus className="w-4 h-4" /> Add skill
          </Button>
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

      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save changes"}
      </Button>
    </div>
  );
}
