"use client";

import { AppShell } from "@/components/layout/AppShell";
import { AccountsTab } from "@/components/accounts/AccountsTab";

export default function AccountsPage() {
  return (
    <AppShell activeTab="accounts">
      <h1 className="sr-only">Accounts</h1>
      <AccountsTab />
    </AppShell>
  );
}
