import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Bot, Target, FileText, Mail, BarChart3, Sparkles } from "lucide-react";

const features = [
  {
    icon: Bot,
    title: "Resume Parsing Agent",
    description:
      "Upload once. The agent extracts skills, achievements, and experience into a structured profile you can review and edit.",
  },
  {
    icon: Target,
    title: "Fit Scoring",
    description:
      "Every application gets a 0–100 fit score with transparent reasoning — matched skills, gaps, and what to lead with.",
  },
  {
    icon: FileText,
    title: "Tailoring & Cover Letters",
    description:
      "Per-role resume tailoring suggestions and cover letter drafts. Copy what you want — you're always in control.",
  },
  {
    icon: Mail,
    title: "Gmail Integration",
    description:
      "Optionally connect Gmail. The agent classifies job-related emails and updates application status automatically.",
  },
  {
    icon: BarChart3,
    title: "Weekly Digest",
    description:
      "A Sunday summary of your week: applications sent, interviews, stale apps, and top-fit opportunities.",
  },
  {
    icon: Sparkles,
    title: "Visible Agent Work",
    description:
      "Every agent action is logged and explainable. See reasoning, not just output — the agent is the product.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <header className="border-b border-gold/15">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="font-serif text-2xl font-bold text-gold">JobPilot</span>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/20 text-gold text-sm mb-6">
          <Bot className="w-4 h-4" />
          AI-powered job search
        </div>
        <h1 className="font-serif text-5xl md:text-6xl font-bold text-foreground mb-6 text-balance">
          Your personal job search{" "}
          <span className="text-gold">command center</span>
        </h1>
        <p className="text-lg text-muted max-w-2xl mx-auto mb-10 text-balance">
          Upload your resume once. Log applications as you submit them. An AI
          agent scores fit, suggests tailoring, drafts cover letters, tracks
          status via Gmail, and delivers weekly digests — with every step visible
          and explainable.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/signup">
            <Button size="lg">Start for free</Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg">
              Sign in
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="font-serif text-3xl text-center mb-4">
          The agent is the product
        </h2>
        <p className="text-muted text-center mb-12 max-w-xl mx-auto">
          Not a CRUD app with AI bolted on. Every agent action is a distinct,
          explainable step.
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div key={feature.title} className="card-surface p-6 gold-glow-hover transition-all duration-250">
              <feature.icon className="w-8 h-8 text-gold mb-4" />
              <h3 className="font-serif text-lg mb-2">{feature.title}</h3>
              <p className="text-sm text-muted">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="card-surface p-12 gold-glow">
          <h2 className="font-serif text-3xl mb-4">Ready to pilot your job search?</h2>
          <p className="text-muted mb-8 max-w-md mx-auto">
            Upload your resume, add your first application, and watch the agent
            go to work.
          </p>
          <Link href="/signup">
            <Button size="lg">Create your account</Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-gold/15 py-8 text-center text-sm text-muted">
        <p>JobPilot — Your AI job search command center</p>
      </footer>
    </div>
  );
}
