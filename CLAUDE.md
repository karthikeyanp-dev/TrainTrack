# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TrainTrack is a Next.js 15 train booking management application with Firebase Firestore backend and Genkit AI integration. It uses Client-Side Rendering (CSR) with Firestore client SDK, TypeScript, and a mobile-first design with Tailwind CSS and Radix UI (shadcn/ui). The app is deployed as a static site to Firebase Hosting.

## Development Commands

```bash
# Start Next.js development server on port 9020 (use this for development)
npm run dev

# Build static export for production (only needed for deployment)
npm run build

# Start Genkit AI development server (run in separate terminal)
npm run genkit:dev

# Start Genkit with auto-reload on changes
npm run genkit:watch

# Run ESLint
npm run lint

# Type checking (no build)
npm run typecheck
```

## Architecture

### Client-Side Rendering (CSR) with Static Export

- **Static export** - Next.js configured with `output: 'export'` for static site generation
- **Client components** - All pages and components use `"use client"` directive
- **Direct Firestore access** - Uses Firestore client SDK for real-time data fetching
- **React Query** - Data fetching and caching with `@tanstack/react-query`
- **Query parameter routing** - Edit booking uses `src/app/bookings/edit/page.tsx` with `?id=` query param (compatible with static export)

### Data Fetching Pattern

The project is on the Firebase **Spark (free) plan and cannot be upgraded**: 50,000 document reads/day. All reads of whole collections therefore go through shared stores in `src/lib/dataStores.ts`, never through ad-hoc `getDocs()`/`onSnapshot()` calls in components or hooks.

**Shared stores (`src/lib/dataStores.ts`, engines in `src/lib/sync/`):**
- `bookingsStore`, `bookingRecordsStore` — `SyncedCollection`: the collection is read in full **once per device**, mirrored in IndexedDB, and afterwards a single listener on `where("updatedAt", ">", lastSync)` fetches only changed documents. A return visit costs a handful of reads instead of one per document.
- `accountsStore`, `handlersStore` — `LiveCollection`: one real-time listener per collection, started on first use and kept for the session (small collections).
- Stores are module singletons that outlive page navigation; every hook/component shares them.

**Rules that keep the device cache correct (must hold for every change to `bookings` / `bookingRecords`):**
1. Every write sets `updatedAt: serverTimestamp()` — a write without it never reaches other devices.
2. Delete with `deleteSyncedDoc()` (`src/lib/sync/tombstones.ts`), never `deleteDoc()`. It deletes the document and writes a `tombstone_<id>` document (`{ deleted: true, deletedId, updatedAt }`) into the same collection so other devices drop it. Tombstones are permanent and are filtered out by the stores; anything reading these collections raw must skip `deleted === true`.
3. Do not add `getDocs(collection(...))` or per-card queries; read from the stores (`getBookings()`, `getBookingRecordByBookingId()`, `getAccounts()`, `getHandlers()` and the stats functions already do).

**Safety nets:** on each app start the local document count is compared with a server `count()` (1 read per 1,000 docs) and the collection is re-read in full on a mismatch (catches documents deleted in the Firebase console). Documents *edited* in the console are not noticed — use "Re-download all data" (sidebar footer / mobile menu), which calls `resyncAllData()`. `SyncStatusBanner` in `AppShell` shows when live sync is down (e.g. quota exhausted) while the app keeps showing cached data.

**Custom hooks in `src/hooks/`:**
- `useBookings.ts` - Real-time bookings from `bookingsStore`; also exports `usePendingBookings()`, `useBookingDates()` (both derived, no extra listener). `usePendingBookings()` is also used by `BookingRequirementsSheet` to compute account assignment conflicts.
- `useBookingRecords.ts` - `useBookingRecord(bookingId)` and `useBookingRecordLookup()`: booked details for cards, from `bookingRecordsStore` (no per-card queries).
- `useAccounts.ts` / `useHandlers.ts` - Real-time accounts / handlers from the live stores.
- `useDataSync.ts` - Sync error state, retry, and manual re-download.

**Firestore operations in `src/lib/`** (all raw Firestore calls live here, not in hooks):
- `firestoreClient.ts` - All booking CRUD, status updates, group operations, booking records, cancellations/refunds
- `cancellations.ts` - Pure (no Firestore) helpers for cancellations, refund state and legacy normalisation
- `accountsClient.ts` - Account CRUD, wallet tracking, monthly stats
- `handlersClient.ts` - Handler CRUD, booking assignment stats, and per-handler payment totals
- `firestoreErrors.ts` - `describeFirestoreError()` explains the daily-quota error to the user

**Important patterns:**
- Firestore client methods: `collection()`, `doc()`, `addDoc()`, `updateDoc()`; point reads/queries only inside write paths (e.g. `saveBookingRecord`, transactions) where an authoritative server value is needed
- React Query is only used for mutations; `queryClient.invalidateQueries(...)` calls are harmless leftovers (the stores update themselves)
- Optional fields cleaned up with `deleteField()` on update (not set to `null`). **Never use `deleteField()` inside `addDoc()` calls** — Firestore only allows it in `updateDoc()` or `set()` with merge.
- Firestore Timestamp conversion to ISO strings for client compatibility
- **Payment tracking**: Booking records include `paymentReceived` and `amountSettled` fields; filter by eligibility date using helper function
- **Group bookings**: Use `createBookingGroup()`, `updateBookingGroupStatus()`, `saveGroupBookingRecords()` from `firestoreClient.ts`
- **Ungrouping bookings**: `ungroupBookings()` splits one group `bookingRecords` doc into individual records. It preserves the original group record's `createdAt` timestamp so date/month-bucketed counts remain stable. The function separates creation (`addDoc` with clean data) from updates (`updateDoc` with `deleteField()` for `groupId`, `bookingIds`, optionally `trainName`). Amounts are split proportionally by passenger count. The split always covers **every** member in the `bookingGroups` doc, not just the bookings passed in (a group card can show only some members, e.g. after one is fully cancelled and moves to Refunds, or under a search): passed-in bookings are used as-is and the rest are point-read, with a failed read aborting the ungroup. `BookingGroupCard` passes all members from the bookings store so this normally costs no extra reads. Members whose booking document no longer exists are skipped.
- **Ungroup with individual booked details**: If no group record exists but some bookings in the group have their own individual `bookingRecords` (e.g. booked via the booking card inside a group, or booked before grouping), `ungroupBookings()` falls back to sharing those records' details across ALL bookings: the combined `amountCharged` is split proportionally by passenger count, and `bookedBy`/`bookedAccountUsername`/`methodUsed`/`bookingTransactionId`/`trainName`/`bookingDate` are copied to every booking (updating existing records, creating missing ones with the source record's `createdAt`).
- **Handler payment totals & settlement**: `getHandlerStatsForHandlers()` also sums `amountCharged` per handler split by `methodUsed` into `paymentTotals: { wallet, upi, others, total }`. UPI totals are what the business owes the handler (the handler paid from their own UPI app); Wallet totals came out of the IRCTC account balance. Only records with `createdAt >= HANDLER_PAYMENT_TRACKING_START_DATE` (exported from `handlersClient.ts`, currently Sept 11, 2026) are counted, so bookings settled before the feature existed are ignored. Unlike booking counts, amounts are **not** de-duplicated: an intact group record holds the full group amount in one doc while an ungrouped group holds proportional slices across several docs, so summing every record is correct in both cases. Outstanding debt is `getHandlerOutstanding()` = (`upi` + `others`) − `handler.settledAmount`; Wallet is excluded because it is funded by the business's own IRCTC balance. `recordHandlerSettlement()` adds to the handler doc's running `settledAmount` and stamps `lastSettledDate` (accepts a negative amount to reverse a mis-entry, and refuses to take the total below zero). There is no per-settlement history — only the running total. Because totals are derived from `bookingRecords`, editing or deleting booked details adjusts them automatically (records are always updated in place, never duplicated, and `createdAt` is never reset on edit, so a pre-cutoff record stays excluded). Deleting records after a settlement can drive outstanding negative; the card then shows "Overpaid". `settledAmount` is never auto-adjusted.
- **Booking Breakdown settled state**: `getHandlerBookingBreakdown()` marks each row `settled` (with `settledOn` = that settlement's `date`) when a `type: "settlement"` entry in `handler.payments` was recorded (`payment.createdAt`) at or after the booking record's `createdAt`. Settlements are full-balance, so one settles everything booked before it; later bookings stay outstanding until the next one. This is derived, not stored on `bookingRecords`, so deleting a settlement payment un-settles its bookings. NA deductions do not settle bookings. Outstanding rows are always listed; settled rows only from the current and previous month. `HandlerBookingsDialog` lists outstanding rows first, then settled rows greyed out with a "Settled" badge (toggle to hide), and its summary totals cover outstanding rows only.
- **Group record coverage never shrinks**: updating an existing group record keeps every id already in its `bookingIds` (the caller's ids come first, so the primary `bookingId` is unchanged). `BookingGroupCard`'s "Edit Booked Details" passes `recordMembers`: the shown bookings plus any member the group record covers but the tab hides (e.g. fully cancelled and moved to Refunds). That keeps the saved `passengerCount` right and makes the delete guard see the hidden members' cancellations. Marking a group Booked still passes only the shown bookings, since only those change status.
- **Stray individual records on group save**: `saveGroupBookingRecords()` deletes any non-group `bookingRecords` belonging to member bookings before writing the group record (via `deleteBookingRecord()`, sequentially, so wallet refunds are applied and don't race). Without this a booking that got its own booked details before being grouped would leave a record that both double-counts the amount and shadows the group record in `getBookingRecordByBookingId()`.
- **Cancellations & refunds**: A booking carries a `cancellations` array (`BookingCancellation[]`, `src/types/booking.ts`). Each entry covers some passengers (partial) or all of them (full) and tracks two refund legs: `irctcRefund` (IRCTC → IRCTC wallet / handler / other; `Pending | Received | No Refund`) and `customerRefund` (business → customer; `Pending | Paid | Not Applicable`). Rules:
  - Cancelled passengers are **never removed** from `passengers[]`; cancellation is an overlay keyed by the passenger's stable `pid` (assigned lazily on first cancellation; named `pid` because `useFieldArray` reserves `id`). `BookingForm` carries `pid` through edits and `updateBookingById()` refuses to drop a cancelled passenger. It reads, checks and writes in one `runTransaction` so a cancellation committed from another device in between forces a retry instead of having its freshly assigned `pid`s overwritten.
  - There is **no "partially cancelled" status**: the booking stays `Booked` while anyone is travelling (derived via `isPartiallyCancelled()`) and flips to `CNF & Cancelled` automatically when the last passenger is cancelled. Undoing that cancellation returns it to `Booked`.
  - Pure helpers live in `src/lib/cancellations.ts` (`getCancellations`, `getActivePassengers`, `hasOpenRefund`, `getRefundTotals`, `suggestFareShare`, …). Always read through `getCancellations()` — it also synthesises a single legacy entry for pre-feature bookings (`refundDetails` present → refund received; `CNF & Cancelled` / `Booking Failed (Paid)` without it → IRCTC refund pending). The legacy entry is written to `cancellations` (and `refundDetails` deleted) the first time it is edited; there is no migration script.
  - Writes are in `firestoreClient.ts` and all use `runTransaction`: `cancelBookingPassengers()` (one or several bookings — a group PNR splits amounts by passengers cancelled per booking), `updateBookingCancellation()`, `deleteBookingCancellation()` (undo), `clearBookingCancellations()`.
  - **Wallet rule**: a refund of a real cancellation that is `Received` by an IRCTC wallet is added to that account's `walletAmount`, and the amount applied is stored on the entry as `irctcRefund.walletCredited`. Edits apply only the difference and undo reverses exactly that amount. A `failed-payment` entry never changes a wallet (the app never deducted it). The Wallet recipient is only offered when the booking record's `methodUsed` is `Wallet`.
  - **Revert / delete guards**: reverting to `Requested` calls `clearBookingCancellations()` before `deleteBookingRecord()` (the record delete returns the full fare to the wallet, so a refund left in place would be counted twice). Deleting booked details from `BookingRecordForm` is blocked while the booking has cancellations.
  - Booking records are **not** modified by a cancellation: commission is kept, handler payment totals and outstanding are unchanged (the refund recipient is display-only), and account booking counts still include the ticket.
  - **Fare share divisor**: the suggested fare (and `BookingGroupCard`'s per-booking split) divides the record's fare by `countTicketPassengers()` — every passenger in a group record's `bookingIds`, looked up from the bookings store — not by the bookings currently shown. A group card on Completed/Upcoming (or a search) can show only some members, e.g. after one is fully cancelled and moves to Refunds.
  - UI: `CancelPassengersDialog` (pick passengers + expected refund; also used in group mode from `BookingGroupCard`), `RefundStatusDialog` (update one leg), `CancellationsPanel` (per-entry block on `BookingCard`). Selecting `CNF & Cancelled` on a `Booked` booking opens the cancel dialog with everyone ticked. The Refunds tab lists every booking with `hasOpenRefund()`; a fully cancelled / failed-paid booking stays out of Completed until both legs are closed, while a partially cancelled one appears in Completed, Upcoming and Refunds.
- **Passenger date of birth**: `Passenger.dob` (optional, stored `YYYY-MM-DD`, shown/typed `DD-MM-YYYY`) is what gets copied into the IRCTC form, which only accepts `dd-mm-yyyy`. All date logic is in `src/lib/dob.ts`. In `BookingForm`, typing an age generates a random DOB (born in current year − age, on or before today's day/month, so the computed age is exact; dates with a birthday in the next 120 days are excluded) unless the existing DOB already gives that age; picking or typing a DOB (`DobInput`) overwrites the age. The form field holds the `DD-MM-YYYY` text and converts on submit. Opening a booking saved without a DOB generates one in the form (persisted only on save); a duplicated booking keeps the DOB and recalculates the age from it. `BookingCard` shows the DOB as a `select-all` value.
- **Booking count deduplication**: Both `getAccountStats()` (accountsClient) and `getHandlerStatsForHandlers()` (handlersClient) use the same deduplication strategy when counting bookings: first by `bookingTransactionId`, then by `groupId`, then by document ID. This ensures a group booking always counts as 1 — even after ungrouping into individual records.
- **Booking date tracking**: Both `saveBookingRecord()` and `saveGroupBookingRecords()` fetch the source booking's `bookingDate` (the "Book by" date) and store it in the booking record. Account stats (`getAccountStats`) and dashboard month-bucketing filter by `bookingDate` instead of `createdAt` for accuracy; older records without `bookingDate` fall back to `createdAt`. The `lastBookedDate` on accounts is set from the booking's `bookingDate`, not today's date.
- **Account assignment conflict prevention**: `BookingRequirementsSheet` uses `usePendingBookings()` to compute `excludedUsernames` — a `Set<string>` of account usernames already assigned to other pending bookings' `preparedAccounts`. This set is passed to `AccountSelect` via its `excludedUsernames` prop, which hides those accounts from the dropdown unless they're the currently selected value. This prevents duplicate account assignments across pending bookings in real-time (via Firestore `onSnapshot`), and works for both individual and group booking modes. In group mode, all bookings in the group plus the current booking are excluded from the conflict check.
- **Taken account badge**: Account cards in the Accounts tab show a "Taken" badge when that username is in `preparedAccounts` of a booking with status `Requested`. It is derived live in `AccountsTab` from `usePendingBookings()` and is not stored on the account. The badge clears when the ID is removed, or when the booking leaves `Requested` (Booked, Missed, failed, or cancelled). The Accounts tab search bar also has an All / Taken / Not Taken filter (default All) that filters both verified and non-verified account groups by the same taken state; it hides on the Handlers tab.
- **Account card UI**: The Accounts tab renders the shared `AccountCard` component (`src/components/accounts/AccountCard.tsx`) for both the verified and non-verified grids. The card is header band (username, verified tick, edit/delete, live "Taken" badge) + bordered credentials strip + two stat tiles (this month / last month) + "Last Booked" footer. Username and password rows are one-click copy buttons: clicking selects the text and writes it to the clipboard, showing a green check for ~1.4s. Copying a password puts the real value on the clipboard even while the row still displays the masked bullets; the eye toggle reveals it on screen.

### Firebase Integration

**Initialization**: `src/lib/firebase.ts` uses singleton pattern with validation logging

**Collections:**
- `bookings/` - Main booking records
- `irctcAccounts/` - IRCTC credentials and wallet tracking
- `bookingRecords/` - Completion/payment records
- `handlers/` - Handler/agent names
- `bookingGroups/` - Group booking metadata (links multiple bookings)

**Data conversion:** Always convert Firestore Timestamps to ISO strings when reading data, as Timestamps cannot be serialized for client components. Use `toISOStringSafe()` from `firestoreClient.ts` for safe conversion with error logging.

**Legacy class mapping:** `normalizeClassType()` in `firestoreClient.ts` maps old class names (e.g., `"CC w Food"` → `"CC"`) using `LEGACY_CLASS_MAP` from `src/types/booking.ts`. Always use this when reading `classType` from Firestore.

### Genkit AI Setup

- Configuration in `src/ai/genkit.ts` with Google AI plugin
- Model: `googleai/gemini-2.0-flash`
- Flow: `smart-destination-suggestion.ts` suggests destinations from booking history
- Dev server entry: `src/ai/dev.ts`

### Form Handling

All forms use React Hook Form + Zod + Firestore client SDK:

1. Define Zod schema for validation
2. Use `useForm` with zodResolver
3. On submit, call Firestore client methods directly (addDoc, updateDoc)
4. React Query mutations invalidate cache automatically
5. Handle success/error with toast notifications

**Key forms:**
- `BookingForm.tsx` - Complex form with dynamic passenger array, prepared accounts sheet
- `BookingRecordForm.tsx` - Simple completion recording

### Type System

All types defined in `src/types/`:

- `booking.ts` - `BookingStatus`, `TrainClass`, `Passenger`, `PreparedAccount`, `RefundDetails` (legacy, read-only), `BookingCancellation` + refund leg types, `Booking`, `BookingGroup`, `LEGACY_CLASS_MAP`
  - `Booking` includes `paymentReceived` and `amountSettled` fields for payment tracking
  - `Booking` includes `trainName` field for train identification
  - `Booking` includes `upgradePreferred` boolean to track if an upgrade is preferred
  - `BookingGroup` for grouping multiple bookings together
- `account.ts` - `IrctcAccount` interface
- `bookingRecord.ts` - `BookingRecord`, `PaymentMethod` enum (`"Wallet" | "UPI" | "Others"`)
  - `BookingRecord` includes `bookingDate` field (`YYYY-MM-DD`) storing the "Book by" date for accurate stats
  - `BookingRecord` includes `trainName` and `bookingTransactionId` fields
- `handler.ts` - `Handler` interface (includes `settledAmount` and `lastSettledDate` for handler repayment tracking)

### UI Components

**shadcn/ui components** in `src/components/ui/` - 34 pre-built components including button, card, dialog, form, input, select, textarea, accordion, tabs, toast, etc.

**Custom components:**
- `layout/AppShell.tsx` - Main wrapper with header, FAB, bottom nav
- `bookings/*` - Booking-specific components with infinite scroll pattern
- `accounts/*` - Account management views; `AccountSelect` accepts `excludedUsernames?: Set<string>` to filter out accounts already assigned to other pending bookings

### Styling

- **Tailwind CSS** with custom theme in `tailwind.config.ts`
- **Dark mode** via next-themes (class-based)
- **CSS variables** for theming (HSL color system)
- **Path alias**: `@/*` maps to `src/*`

## Key Patterns & Conventions

### Date Handling

Firestore stores dates as Timestamp objects. Always convert on read:

```typescript
journeyDate: booking.journeyDate?.toDate?.()?.toISOString() || booking.journeyDate
```

### Adding New Features

1. **Define type** in `src/types/`
2. **Create custom hook** in `src/hooks/` using React Query and Firestore client SDK
3. **Build component** in `src/components/`
4. **Create/update page** in `src/app/` with `"use client"` directive
5. Use React Query mutations to invalidate cache after data changes

### Search Implementation

The search bar (`SearchBarClient.tsx`) passes query to home page via URL params (`?search=term`). Client-side filtering happens in the page component, not the React Query hook — the hook returns all data unfiltered.

### Infinite Scroll Pattern

Completed bookings use date-based grouping with `DateGroupHeading.tsx`. The `BookingList.tsx` component handles intersection observer for lazy loading.

## Environment Variables

Required in `.env` or `.env.local`:

```
GEMINI_API_KEY=<your_key>

NEXT_PUBLIC_FIREBASE_API_KEY=<key>
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=<domain>
NEXT_PUBLIC_FIREBASE_PROJECT_ID=<project_id>
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=<bucket>
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=<sender_id>
NEXT_PUBLIC_FIREBASE_APP_ID=<app_id>
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=<measurement_id>

# Optional: Named Firestore database
NEXT_PUBLIC_FIREBASE_DATABASE_ID=<database_id>
```

Note: `NEXT_PUBLIC_` prefixed variables are exposed to the browser.

## Deployment

### Firebase Hosting (Static Export)

Deployed via GitHub Actions (`.github/workflows/cloudrun-deploy.yml`) on push to `master`:

**Build process:**
1. Install dependencies with `npm ci`
2. Create `.env` file from GitHub secrets
3. Build static export with `npm run build` (outputs to `out/` directory)
4. Deploy to Firebase Hosting using `FirebaseExtended/action-hosting-deploy@v0`

**Configuration files:**
- `.firebaserc` - Firebase project configuration
- `firebase.json` - Hosting configuration (serves from `out/` directory)
- `next.config.mjs` - Next.js configured with `output: 'export'`

**GitHub Secrets needed:**
- `FIREBASE_SERVICE_ACCOUNT` - Service account JSON for Firebase deployment
- `FIREBASE_PROJECT_ID` - Your Firebase project ID
- All `NEXT_PUBLIC_*` Firebase config variables
- `GEMINI_API_KEY` - For Genkit AI features

### Local Deployment

To deploy manually from your local machine:

```bash
# Build the static export
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

## Important Notes

### Security Rules

Current Firestore rules (`firestore.rules`) allow unrestricted read/write. In production, add:
- Authentication checks (`request.auth != null`)
- User-specific access rules
- Data validation

### Build Configuration

- `next.config.mjs` - Configured for static export with `output: 'export'`
- TypeScript/ESLint errors ignored during builds (`ignoreBuildErrors: true`)
- Images unoptimized for static export (`images.unoptimized: true`)
- Trailing slash enabled for proper routing (`trailingSlash: true`)

### Known Quirks

- Development server runs on port 9020 with Turbopack (`next dev --turbopack -p 9020`)
- Date conversion required for all Firestore Timestamp fields
- Data freshness comes from the shared stores (real-time), not React Query polling
- A device's first load after the device cache was introduced (or after clearing site data) reads `bookings` and `bookingRecords` in full once; bumping `DB_VERSION` in `src/lib/sync/localCache.ts` forces that on every device
- All components must use `"use client"` directive for CSR
- Firebase Hosting serves all routes to `/index.html` (SPA mode)
- `TOAST_LIMIT = 1` — only one toast notification visible at a time
- Optional env var `NEXT_PUBLIC_BASE_PATH` for subdirectory deployments
- **Payment tracking**: Use `isEligibleForPaymentTracking()` helper in BookingsView to filter bookings created/updated after feature start date (March 6, 2026)
- **Group bookings**: Multiple bookings can be grouped together using `bookingGroups/` collection; supports bulk status updates and record editing. Ungrouping preserves original `createdAt` and uses deduplication to keep counts stable. `BookingGroupCard` only renders the shared "ID(s) for Booking" / "Booked Details" accordions once IDs / booked details exist (same as `BookingCard`); shared IDs are added via the card-icon `BookingRequirementsSheet` button in the group header.
- **Ungroup Firestore constraint**: `deleteField()` must never appear inside `addDoc()`. The `ungroupBookings()` function separates the creation path (clean data, no `deleteField`) from the update path (uses `deleteField` for `groupId`, `bookingIds`, `trainName`).
- **Account assignment conflict prevention**: When adding accounts via `BookingRequirementsSheet`, the `AccountSelect` dropdown filters out accounts already assigned to other pending bookings. This is powered by `usePendingBookings()` → `excludedUsernames` → `AccountSelect.excludedUsernames` prop. Conflicts update in real-time via Firestore `onSnapshot`. In group mode, all bookings in the group are excluded from the conflict check.

## Design System

- Fonts: Geist / Geist Mono via `next/font/google` (`--font-geist`, `--font-geist-mono`); type scale tokens `text-caption`, `text-body-sm`, `text-body`, `text-heading-3/2/1`.
- Colors: semantic HSL variables in `src/app/globals.css` (`bg-background`, `bg-card`, `bg-secondary`/`bg-muted`, `bg-accent` for neutral hover, `border-border-strong`). Elevation is `shadow-elevation-1..5`; radii are `rounded-sm` (badges), `rounded-md` (controls), `rounded-lg` (cards), `rounded-xl` (dialogs/sheets); control heights are `h-control`, `h-control-lg`, `h-control-sm`, `min-h-touch`. Avoid `rounded-2xl`, `slate-*`, and `bg-white` surfaces.
- Palettes: Amber, Indigo, Emerald, Ocean, Graphite, Pink in that order, **Amber default** (`src/components/theme/palettes.ts`), applied via `data-palette` on `<html>` and stored in `traintrack-palette`. Amber is defined on `:root`/`.dark`; the rest are `html[data-palette='…']` and `html.dark[data-palette='…']` overrides. The pre-hydration allow-list/default in `src/app/layout.tsx` is generated from `PALETTES`/`DEFAULT_PALETTE`. Retired ids (`sunset`/`rose`/`violet`) and unknown values normalize to `amber` before first paint; `PaletteProvider` prefers storage over the DOM attribute on mount and syncs across tabs. Light/dark/system stays independent through `next-themes`.
- Booking semantics: `src/components/bookings/bookingAppearance.ts` owns status and category hues (General amber, Tatkal SL/UR/2S green, Tatkal AC blue) plus `getStatusSummaryTone()` for aggregate counts, and must stay palette-invariant — never use `primary`/`accent`/`chart-*` for booking colors. Whole-card tints are part of the client-facing contract. Route headings, detail icon chips, day-of-week and Created/Updated labels are theme-driven via `--route` (`text-route`, `bg-route/10`) = `--primary` in light, `--primary-bright` in dark; fixed gold `#dfa92a`/`#AB945E` is retired. `--primary-bright` is reserved for always-dark hero surfaces; the General chart series uses `--chart-6` so it stays legible on light cards.

## Testing

Currently no test setup. When adding tests:
- Place test files alongside source: `*.test.ts(x)`
- Focus on form validation (Zod schemas) and Firestore client functions
- Mock Firebase in tests

## Genkit Development

To test AI flows:
1. Run `npm run genkit:dev`
2. Open Genkit Dev UI (typically http://localhost:4000)
3. Test flows interactively with sample inputs
4. Flow outputs are type-safe with Zod schemas
