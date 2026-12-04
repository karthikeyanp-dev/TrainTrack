"use client";

import { SmartSuggestionTool } from "@/components/SmartSuggestionTool";
import { AppShell } from "@/components/layout/AppShell";

export default function SuggestionsPage() {
  return (
    <AppShell>
      <h1 className="sr-only">Suggestions</h1>
      <SmartSuggestionTool />
    </AppShell>
  );
}
