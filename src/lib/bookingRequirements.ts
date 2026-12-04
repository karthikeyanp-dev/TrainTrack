import type { Booking, PreparedAccount } from "@/types/booking";

// Group members normally share the same rows. Bookings prepared separately
// can contain additional accounts or different preparation details for one ID.
export function mergeGroupPreparedAccounts(members: Pick<Booking, "preparedAccounts">[]): PreparedAccount[] {
  const merged: PreparedAccount[] = [];
  const maxCopies = new Map<string, number>();
  for (const member of members) {
    const memberCopies = new Map<string, number>();
    for (const account of member.preparedAccounts ?? []) {
      const key = JSON.stringify([
        account.username, account.password, account.handlingBy ?? "",
        account.isMasterAdded, account.isWalletLoaded, account.walletAmount,
      ]);
      const copies = (memberCopies.get(key) ?? 0) + 1;
      memberCopies.set(key, copies);
      if (copies > (maxCopies.get(key) ?? 0)) {
        merged.push(account);
        maxCopies.set(key, copies);
      }
    }
  }
  return merged;
}
