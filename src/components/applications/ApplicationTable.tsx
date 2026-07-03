"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import type { Application } from "@/lib/types";
import {
  cn,
  getFitScoreColor,
  isStaleApplication,
  formatDate,
  statusLabel,
} from "@/lib/utils";

interface ApplicationTableProps {
  applications: Application[];
}

export function ApplicationTable({ applications }: ApplicationTableProps) {
  return (
    <div className="card-surface overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gold/10 text-muted text-left">
            <th className="px-4 py-3 font-medium">Company</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Fit</th>
            <th className="px-4 py-3 font-medium">Source</th>
            <th className="px-4 py-3 font-medium">Applied</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => {
            const stale = isStaleApplication(app.last_status_update);
            return (
              <tr
                key={app.id}
                className="border-b border-gold/5 hover:bg-surface-2/50 transition-colors"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/applications/${app.id}`}
                    className="text-foreground hover:text-gold transition-colors"
                  >
                    {app.company}
                    {stale && (
                      <AlertTriangle className="inline w-3 h-3 text-warning ml-1" />
                    )}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted">{app.role_title}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded bg-surface-2 text-xs">
                    {statusLabel(app.status)}
                  </span>
                </td>
                <td className={cn("px-4 py-3 font-bold", getFitScoreColor(app.fit_score))}>
                  {app.fit_score !== null ? `${app.fit_score}` : "—"}
                </td>
                <td className="px-4 py-3 text-muted">{app.source_site || "—"}</td>
                <td className="px-4 py-3 text-muted">{formatDate(app.date_applied)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
