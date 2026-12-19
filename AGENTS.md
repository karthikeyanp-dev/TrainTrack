# AGENTS.md

## Project

TrainTrack is a Next.js 15 static-export app for train booking operations. The frontend is TypeScript + React 18 + Tailwind + Radix/shadcn UI. Data is handled client-side through Firebase Firestore, with Genkit used for AI-powered suggestions.

## Working Rules

- Treat this as a client-rendered app. New pages and interactive app surfaces should usually use "use client".
- Preserve static export compatibility. `next.config.mjs` uses `output: "export"` and `trailingSlash: true`.
- Keep raw Firestore access inside `src/lib/`. Hooks in `src/hooks/` should wrap those clients, not duplicate database logic.
- Keep shared domain types in `src/types/`.
- Prefer existing UI primitives from `src/components/ui/` before introducing new component patterns.
- Respect the `@/*` path alias to `src/*`.

## Useful Paths

- `src/app/` app routes and page entry points
- `src/components/bookings/` booking UI and forms
- `src/components/accounts/` account management UI
- `src/components/layout/` shell and search components
- `src/hooks/useBookings.ts` booking queries and realtime subscription
- `src/hooks/useAccounts.ts` account queries and stats
- `src/hooks/useHandlers.ts` handler queries and stats
- `src/lib/firestoreClient.ts` booking and booking-group Firestore operations
- `src/lib/accountsClient.ts` account Firestore operations
- `src/lib/handlersClient.ts` handler Firestore operations
- `src/lib/firebase.ts` Firebase initialization
- `src/ai/` Genkit setup and flows

## Commands

- `npm run dev` starts Next.js on port `9020`
- `npm run genkit:dev` starts the Genkit dev server
- `npm run genkit:watch` starts Genkit with reload
- `npm run build` creates the static export
- `npm run typecheck` runs TypeScript checks

## Current Repo State

- `git pull --ff-only` reported `Already up to date.` on April 3, 2026.
- `npm.cmd run typecheck` passes.
- `npm.cmd run lint` passes (exit 0) after migrating from `next lint`/`.eslintrc.json` to the ESLint CLI with flat config (`eslint.config.mjs`, `eslint .`). It reports 152 warnings (`@typescript-eslint/no-explicit-any`, `no-unused-vars`, and new react-hooks Compiler rules are downgraded to warnings); warnings do not fail the command.

## Implementation Notes

- Firestore timestamp values should be converted to ISO strings before use in client components.
- The app is deployed to Firebase Hosting from the static `out/` directory.
- `next.config.mjs` currently ignores TypeScript and ESLint errors during build, so do not assume a successful production build means the codebase is clean.
- **Payment tracking**: Bookings have `paymentReceived` and `amountSettled` fields for tracking customer payments and handler settlements. Use `isEligibleForPaymentTracking()` helper to filter bookings created/updated after March 6, 2026.
- **Group bookings**: Bookings can be grouped using `bookingGroups/` collection. Group operations include creation, status updates, and record editing. Ungrouping splits one group `bookingRecords` doc into individual records while preserving the original `createdAt` timestamp to keep date-bucketed counts stable.
- **Train names**: Booking records now include `trainName` field for better identification.
- **Upgrade preferred**: Booking records now include `upgradePreferred` field to indicate if an upgrade is preferred.
- **Booking count deduplication**: Both `accountsClient.ts` (`getAccountStats`) and `handlersClient.ts` (`getHandlerStatsForHandlers`) deduplicate booking records using the same priority: `bookingTransactionId` → `groupId` → document ID. A group booking always counts as 1, even after ungrouping.
- **Ungroup Firestore safety**: `ungroupBookings()` in `firestoreClient.ts` separates new-record creation (`addDoc`) from existing-record updates (`updateDoc`). `deleteField()` is only used in update paths — never in `addDoc()`, which Firestore rejects.
- **Ungroup booked-details sharing**: When ungrouping a Booked group, `ungroupBookings()` shares booked details across all individual bookings and splits the amount proportionally by passenger count. If a group record (`groupId` on the record) exists it is split; otherwise, if some bookings carry individual records (booked via the card inside a group or before grouping), those details are propagated to the rest of the group with the combined amount redistributed.
- **Booking date tracking**: Booking records now store `bookingDate` (`YYYY-MM-DD`) — the "Book by" date from the source booking — for accurate stats queries. Both `saveBookingRecord()` and `saveGroupBookingRecords()` fetch and store this date. Account stats and dashboard filtering use `bookingDate` instead of `createdAt` for current-month calculations; older records without `bookingDate` fall back to `createdAt`. The `lastBookedDate` on accounts is updated using the actual `bookingDate`, not today's date.
- **Booking Requirements account picker**: `BookingRequirementsSheet` lists accounts in the Accounts tab’s default order with wallet and booking stats, plus a booking context strip (category/class, route, passenger count). When reopening a booking that already has saved accounts, those accounts are pinned into a **Selected Accounts** section at the top and remaining available accounts appear under **Other Accounts** below; newly selected accounts during an open session stay in place so the list does not jump while picking. Selected rows render with a full solid palette-tinted surface and expand for handler, master and wallet toggle pills. The picker uses `usePendingBookings()` to hide usernames assigned to other pending bookings and blocks saving a new selection if a live conflict appears. Group requirements exclude all members from the conflict check and save in one batch. The group picker starts with accounts from every member, including hidden members, and retains separate rows when preparation details differ.
- **Account card UI**: The Accounts tab renders the shared `AccountCard` component (`src/components/accounts/AccountCard.tsx`) for both the verified and non-verified grids. The card is header band (username, verified tick, edit/delete, live "Taken" badge) + bordered credentials strip + two stat tiles (this month / last month) + "Last Booked" footer. Username and password rows are one-click copy buttons: clicking selects the text and writes it to the clipboard, showing a green check for ~1.4s. Copying a password puts the real value on the clipboard even while the row still displays the masked bullets; the eye toggle reveals it on screen.
- **Taken account badge**: Account cards in the Accounts tab show a "Taken" badge when that username is in `preparedAccounts` of a booking with status `Requested`. It is derived live in `AccountsTab` from `usePendingBookings()` and is not stored on the account. The badge clears when the ID is removed, or when the booking leaves `Requested` (Booked, Missed, failed, or cancelled). The Accounts tab search bar also has an All / Taken / Not Taken filter (default All) that filters both verified and non-verified account groups by the same taken state; it hides on the Handlers tab.
- **Search bar in sidebar**: `SearchBarClient` is embedded in the desktop sidebar navigation (wrapped in `Suspense`) for searching across accounts and bookings.
- Existing repo guidance also lives in `CLAUDE.md`; keep both files aligned if architecture or workflows change.
- **Design system**: typography is Geist/Geist Mono via `next/font/google`; colors are semantic HSL variables in `src/app/globals.css` consumed through Tailwind (`bg-background`, `bg-card`, `bg-secondary`/`bg-muted`, `bg-accent` for neutral hover, `border-border-strong`). Radii: `rounded-sm` badges, `rounded-md` controls, `rounded-lg` cards, `rounded-xl` dialogs/sheets. Elevation uses `shadow-elevation-1..5` (never `shadow-sm/md/lg/xl`). Control heights use `h-control`, `h-control-lg`, `h-control-sm`, `min-h-touch`. Do not reintroduce `rounded-2xl`, `slate-*`, or `bg-white` surfaces.
- **Color palettes**: the curated set is Amber, Indigo, Emerald, Ocean, Graphite, Pink in that order, with **Amber as the default** (`src/components/theme/palettes.ts`). Amber lives on `:root`/`.dark`; the other five are `html[data-palette='…']` / `html.dark[data-palette='…']` overrides in `globals.css`. The palette is applied through `data-palette` on `<html>` and stored under `traintrack-palette`; the pre-hydration script in `src/app/layout.tsx` derives its allow-list and default from `PALETTES`/`DEFAULT_PALETTE`, so adding a palette needs no bootstrap edit. It normalizes retired (`sunset`/`rose`/`violet`), missing, and unknown values to `amber` before first paint, and `PaletteProvider` prefers storage over the DOM attribute on mount so a remounted tab cannot write a stale palette back. Light/dark/system stays independent via `next-themes`.
- **Booking appearance**: `src/components/bookings/bookingAppearance.ts` is the single source for status and booking-category hues (General amber, Tatkal SL/UR/2S green, Tatkal AC blue, plus canonical status colors) and for `getStatusSummaryTone()` used by aggregate summaries. These must stay palette-invariant — never use `primary`/`accent`/`chart-*` tokens for booking semantics. Whole-card tints remain part of the client-facing contract. Route headings, detail icon chips, day-of-week labels and Created/Updated labels are **theme-driven** through `--route` (`text-route`, `bg-route/10`), which resolves to `--primary` in light and `--primary-bright` in dark; the former fixed gold `#dfa92a`/`#AB945E` is retired. `--primary-bright` is only for always-dark hero surfaces; use `--chart-6` for the brand-tinted General chart series so it stays legible on light cards.
