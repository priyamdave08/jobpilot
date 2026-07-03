"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import type { Application } from "@/lib/types";
import {
  cn,
  getFitScoreColor,
  getFitScoreBg,
  isStaleApplication,
  formatDate,
} from "@/lib/utils";

const columns = [
  { status: "applied", label: "Applied" },
  { status: "viewed", label: "Viewed" },
  { status: "interview", label: "Interview" },
  { status: "offer", label: "Offer" },
  { status: "rejected", label: "Rejected" },
];

interface ApplicationBoardProps {
  applications: Application[];
}

export function ApplicationBoard({ applications }: ApplicationBoardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {columns.map((col) => {
        const colApps = applications.filter((a) => a.status === col.status);
        return (
          <div key={col.status} className="bg-surface-1 rounded-xl border border-gold/10 p-3">
            <h3 className="text-sm font-medium text-muted mb-3 px-1">
              {col.label}
              <span className="ml-1.5 text-xs bg-surface-2 px-1.5 py-0.5 rounded">
                {colApps.length}
              </span>
            </h3>
            <div className="space-y-2">
              {colApps.map((app) => (
                <ApplicationCard key={app.id} application={app} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ApplicationCard({ application }: { application: Application }) {
  const stale = isStaleApplication(application.last_status_update);

  return (
    <Link href={`/dashboard/applications/${application.id}`}>
      <div className="card-surface p-3 hover:gold-glow transition-all duration-250 cursor-pointer">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{application.company}</p>
            <p className="text-xs text-muted truncate">{application.role_title}</p>
          </div>
          {application.fit_score !== null && (
            <span
              className={cn(
                "text-xs font-bold px-1.5 py-0.5 rounded border shrink-0",
                getFitScoreBg(application.fit_score),
                getFitScoreColor(application.fit_score)
              )}
            >
              {application.fit_score}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-muted">{formatDate(application.date_applied)}</span>
          {stale && (
            <span className="flex items-center gap-0.5 text-xs text-warning">
              <AlertTriangle className="w-3 h-3" /> Stale
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export { ApplicationCard };
