"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { AgentActivityFeed } from "@/components/agent/AgentActivityFeed";
import { ApplicationBoard } from "@/components/applications/ApplicationBoard";
import { ApplicationTable } from "@/components/applications/ApplicationTable";
import { LayoutGrid, List, Plus } from "lucide-react";
import type { Application, AgentActivity } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [activities, setActivities] = useState<AgentActivity[]>([]);
  const [view, setView] = useState<"board" | "table">("board");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const [appsRes, actRes] = await Promise.all([
      supabase
        .from("applications")
        .select("*")
        .eq("user_id", user.id)
        .order("date_applied", { ascending: false }),
      supabase
        .from("agent_activity")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    setApplications((appsRes.data as Application[]) || []);
    setActivities((actRes.data as AgentActivity[]) || []);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold">Applications</h1>
          <p className="text-muted mt-1">
            {applications.length} application{applications.length !== 1 ? "s" : ""} tracked
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex border border-gold/20 rounded-lg overflow-hidden">
            <button
              onClick={() => setView("board")}
              className={cn(
                "p-2 transition-colors",
                view === "board" ? "bg-gold/10 text-gold" : "text-muted hover:text-foreground"
              )}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView("table")}
              className={cn(
                "p-2 transition-colors",
                view === "table" ? "bg-gold/10 text-gold" : "text-muted hover:text-foreground"
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <Link href="/dashboard/applications/new">
            <Button>
              <Plus className="w-4 h-4" /> Add Application
            </Button>
          </Link>
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="card-surface p-12 text-center mb-8">
          <h2 className="font-serif text-xl mb-2">No applications yet</h2>
          <p className="text-muted mb-6 max-w-md mx-auto">
            Start logging the jobs you&apos;ve applied to. The AI agent will score each one against your profile.
          </p>
          <Link href="/dashboard/applications/new">
            <Button>Add your first application</Button>
          </Link>
        </div>
      ) : view === "board" ? (
        <ApplicationBoard applications={applications} />
      ) : (
        <ApplicationTable applications={applications} />
      )}

      <div className="mt-8">
        <AgentActivityFeed activities={activities} />
      </div>
    </div>
  );
}
