import { Suspense } from "react";
import SettingsContent from "./SettingsContent";

export default function SettingsPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading settings...</p>}>
      <SettingsContent />
    </Suspense>
  );
}
