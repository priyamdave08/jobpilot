"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Plus,
  User,
  Settings,
  FileText,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Applications", icon: LayoutDashboard },
  { href: "/dashboard/applications/new", label: "Add Application", icon: Plus },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/digest", label: "Weekly Digest", icon: FileText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <nav className="w-64 min-h-screen bg-surface-1 border-r border-gold/15 flex flex-col">
      <div className="p-6 border-b border-gold/15">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="font-serif text-2xl font-bold text-gold">JobPilot</span>
        </Link>
        <p className="text-xs text-muted mt-1">Your job search command center</p>
      </div>

      <div className="flex-1 py-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-6 py-2.5 text-sm transition-all duration-250",
                isActive
                  ? "text-gold bg-gold/10 border-r-2 border-gold"
                  : "text-muted hover:text-foreground hover:bg-surface-2"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-gold/15">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-2 py-2 text-sm text-muted hover:text-foreground transition-colors w-full"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </nav>
  );
}
