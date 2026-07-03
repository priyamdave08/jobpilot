"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AgentOutput } from "@/components/agent/AgentOutput";
import { BarChart3 } from "lucide-react";
import type { Digest } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function DigestPage() {
  const [digests, setDigests] = useState<Digest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDigests();
  }, []);

  async function loadDigests() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("digests")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setDigests((data as Digest[]) || []);
    setLoading(false);
  }

  if (loading) return <p className="text-muted">Loading digests...</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Weekly Digests</h1>
        <p className="text-muted mt-1">AI-generated summaries of your job search week</p>
      </div>

      {digests.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <BarChart3 className="w-10 h-10 text-gold/50 mx-auto mb-4" />
          <h2 className="font-serif text-xl mb-2">No digests yet</h2>
          <p className="text-muted max-w-md mx-auto">
            Weekly digests are generated every Sunday. Add some applications and check back next week.
          </p>
        </div>
      ) : (
        digests.map((digest) => (
          <AgentOutput
            key={digest.id}
            title={`Week of ${formatDate(digest.week_start)}`}
            reasoning={digest.stats}
          >
            <p className="text-sm whitespace-pre-wrap mb-4">{digest.summary}</p>
            {digest.stats && (
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-surface-2 rounded-lg">
                  <p className="text-2xl font-bold text-gold">{digest.stats.applied_count}</p>
                  <p className="text-xs text-muted">Applied</p>
                </div>
                <div className="text-center p-3 bg-surface-2 rounded-lg">
                  <p className="text-2xl font-bold text-success">{digest.stats.interview_count}</p>
                  <p className="text-xs text-muted">Interviews</p>
                </div>
                <div className="text-center p-3 bg-surface-2 rounded-lg">
                  <p className="text-2xl font-bold text-warning">{digest.stats.stale_count}</p>
                  <p className="text-xs text-muted">Stale</p>
                </div>
              </div>
            )}
          </AgentOutput>
        ))
      )}
    </div>
  );
}
