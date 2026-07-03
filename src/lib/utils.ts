import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { differenceInDays, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getFitScoreColor(score: number | null): string {
  if (score === null) return "text-muted";
  if (score >= 80) return "text-success";
  if (score >= 60) return "text-gold";
  if (score >= 40) return "text-warning";
  return "text-error";
}

export function getFitScoreBg(score: number | null): string {
  if (score === null) return "bg-surface-2";
  if (score >= 80) return "bg-success/10 border-success/30";
  if (score >= 60) return "bg-gold/10 border-gold/30";
  if (score >= 40) return "bg-warning/10 border-warning/30";
  return "bg-error/10 border-error/30";
}

export function isStaleApplication(lastStatusUpdate: string): boolean {
  return differenceInDays(new Date(), parseISO(lastStatusUpdate)) > 14;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function statusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
