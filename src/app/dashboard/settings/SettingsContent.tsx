"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Mail, Check, X } from "lucide-react";

export default function SettingsContent() {
  const searchParams = useSearchParams();
  const [gmailConnected, setGmailConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    const res = await fetch("/api/profile");
    if (res.ok) {
      const data = await res.json();
      setGmailConnected(data.gmail_connected);
    }
    setLoading(false);
  }

  async function disconnectGmail() {
    await fetch("/api/gmail/disconnect", { method: "POST" });
    setGmailConnected(false);
  }

  const gmailStatus = searchParams.get("gmail");
  const gmailError = searchParams.get("error");

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Settings</h1>
        <p className="text-muted mt-1">Manage integrations and account preferences</p>
      </div>

      {gmailStatus === "connected" && (
        <div className="p-3 rounded-lg bg-success/10 border border-success/20 text-success text-sm">
          Gmail connected successfully!
        </div>
      )}
      {gmailError && (
        <div className="p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm">
          Gmail connection failed. Please try again.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-gold" /> Gmail Integration
          </CardTitle>
          <CardDescription>
            Connect Gmail to let the agent automatically classify job-related emails and update application status.
            Read-only access — we never store your password.
          </CardDescription>
        </CardHeader>

        {loading ? (
          <p className="text-muted text-sm">Loading...</p>
        ) : gmailConnected ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-success">
              <Check className="w-4 h-4" />
              <span className="text-sm">Gmail connected</span>
            </div>
            <Button variant="destructive" size="sm" onClick={disconnectGmail}>
              <X className="w-4 h-4" /> Disconnect
            </Button>
          </div>
        ) : (
          <a href="/api/gmail/connect">
            <Button variant="outline">
              <Mail className="w-4 h-4" /> Connect Gmail
            </Button>
          </a>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Agent Preferences</CardTitle>
          <CardDescription>
            The AI agent runs automatically when you add applications, and on scheduled cron jobs for Gmail polling and weekly digests.
          </CardDescription>
        </CardHeader>
        <div className="text-sm text-muted space-y-2">
          <p>• Fit scoring runs on every new application</p>
          <p>• Gmail polling runs every 4 hours (when connected)</p>
          <p>• Weekly digest generates every Sunday at 4 AM UTC</p>
        </div>
      </Card>
    </div>
  );
}
