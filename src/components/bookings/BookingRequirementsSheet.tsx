"use client";

import { useMemo, useRef, useState } from "react";
import { useFieldArray, useForm, useFormContext } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ClipboardList,
  Plus,
  Search,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { z } from "zod";

import {
  getBadgeContainerClasses,
  getClassColorClass,
  getCompactClassDisplay,
  getTypeChar,
  getTypeColorClass,
} from "@/components/bookings/bookingAppearance";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { useAccounts } from "@/hooks/useAccounts";
import { usePendingBookings } from "@/hooks/useBookings";
import { useHandlers } from "@/hooks/useHandlers";
import {
  compareAccountsByOldestLastBooked,
  getAccountStats,
  type AccountStats,
} from "@/lib/accountsClient";
import { updateBookingRequirements } from "@/lib/firestoreClient";
import { cn } from "@/lib/utils";
import type { IrctcAccount } from "@/types/account";
import type { Booking, PreparedAccount } from "@/types/booking";
import type { Handler } from "@/types/handler";

const FormSchema = z.object({
  accounts: z.array(
    z.object({
      username: z.string().min(1, "Username is required"),
      password: z.string().min(1, "Password is required"),
      isMasterAdded: z.boolean(),
      isWalletLoaded: z.boolean(),
      walletAmount: z.number().optional(),
      handlingBy: z.string().optional(),
      pinnedOnOpen: z.boolean().optional(),
    })
  ),
});

type FormValues = z.infer<typeof FormSchema>;

const UNASSIGNED_HANDLER = "__unassigned__";

const preparationChecks = [
  { name: "isMasterAdded", label: "Master Added" },
  { name: "isWalletLoaded", label: "Wallet Loaded" },
] as const;

const usernameKey = (username: unknown) =>
  typeof username === "string" ? username.trim().toLowerCase() : "";

interface PickerRow {
  key: string;
  username: string;
  selectionIndex?: number;
}

function BookingContextStrip({
  booking,
  groupBookings,
}: {
  booking: Booking;
  groupBookings?: Booking[];
}) {
  const members = groupBookings && groupBookings.length > 0 ? groupBookings : [booking];
  const uniqueRoutes = Array.from(
    new Set(
      members
        .filter(m => m.source && m.destination)
        .map(m => `${m.source.toUpperCase()}→${m.destination.toUpperCase()}`)
    )
  );
  const totalPassengers = members.reduce((sum, m) => sum + (m.passengers?.length ?? 0), 0);
  const primaryClass = booking.classType;
  const primaryType = booking.bookingType;

  if (!primaryClass && uniqueRoutes.length === 0 && totalPassengers === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
      {primaryClass && (
        <span
          className={`text-caption ${cn(
            "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-semibold",
            getBadgeContainerClasses(primaryType, primaryClass)
          )}`}
        >
          <span className={getTypeColorClass(primaryType, primaryClass)}>
            {getTypeChar(primaryType)}
          </span>
          <span className="text-muted-foreground/60">·</span>
          <span className={getClassColorClass(primaryClass)}>
            {getCompactClassDisplay(primaryClass)}
          </span>
        </span>
      )}

      {uniqueRoutes.length === 1 && booking.source && booking.destination ? (
        <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-secondary/70 px-2 py-0.5 text-caption font-semibold text-foreground">
          <span>{booking.source.toUpperCase()}</span>
          <ArrowRight aria-hidden="true" className="h-3 w-3 text-route" />
          <span>{booking.destination.toUpperCase()}</span>
        </span>
      ) : uniqueRoutes.length > 1 ? (
        <span className="inline-flex items-center rounded-sm border border-border bg-secondary/70 px-2 py-0.5 text-caption font-semibold text-foreground">
          {uniqueRoutes.length} routes
        </span>
      ) : null}

      {totalPassengers > 0 && (
        <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-secondary/70 px-2 py-0.5 text-caption font-medium tabular-nums text-secondary-foreground">
          <Users aria-hidden="true" className="h-3 w-3" />
          {totalPassengers} {totalPassengers === 1 ? "passenger" : "passengers"}
        </span>
      )}

      {!groupBookings && booking.userName && (
        <span className="truncate text-caption text-muted-foreground">
          for <span className="font-medium text-foreground">{booking.userName}</span>
        </span>
      )}
    </div>
  );
}

function PreparationFields({
  index,
  handlers,
  handlersLoading,
  disabled,
}: {
  index: number;
  handlers: Handler[];
  handlersLoading: boolean;
  disabled: boolean;
}) {
  const { control } = useFormContext<FormValues>();

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:gap-3">
      <FormField
        control={control}
        name={`accounts.${index}.handlingBy`}
        render={({ field }) => (
          <FormItem className="min-w-0 space-y-1 sm:w-56">
            <FormLabel className="text-caption font-semibold uppercase tracking-wide text-foreground/80">
              Handler
            </FormLabel>
            <Select
              value={field.value || ""}
              onValueChange={val => field.onChange(val === UNASSIGNED_HANDLER ? "" : val)}
              disabled={disabled || (handlers.length === 0 && !field.value)}
            >
              <FormControl>
                <SelectTrigger className="border-primary/35 bg-card shadow-elevation-1 hover:border-primary/55">
                  <SelectValue placeholder={handlersLoading ? "Loading handlers…" : "Select handler"} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {field.value && (
                  <SelectItem value={UNASSIGNED_HANDLER} className="text-muted-foreground">
                    No handler
                  </SelectItem>
                )}
                {field.value && !handlers.some(handler => handler.name === field.value) && (
                  <SelectItem value={field.value}>{field.value}</SelectItem>
                )}
                {handlers.map(handler => (
                  <SelectItem key={handler.id} value={handler.name}>
                    {handler.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
        {preparationChecks.map(({ name, label }) => (
          <FormField
            key={name}
            control={control}
            name={`accounts.${index}.${name}`}
            render={({ field }) => (
              <FormItem className="relative flex items-center space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={checked => field.onChange(checked === true)}
                    disabled={disabled}
                    className="absolute left-3 z-10"
                  />
                </FormControl>
                <FormLabel
                  className={`text-body-sm ${cn(
                    "flex h-control min-h-touch sm:min-h-0 w-full cursor-pointer select-none items-center rounded-md border pl-9 pr-3 transition-colors",
                    field.value
                      ? "border-primary bg-card font-medium text-foreground shadow-elevation-1"
                      : "border-primary/25 bg-card/75 font-normal text-foreground/85 hover:border-primary/45 hover:bg-card",
                    disabled && "cursor-not-allowed opacity-50"
                  )}`}
                >
                  {label}
                </FormLabel>
              </FormItem>
            )}
          />
        ))}
      </div>
    </div>
  );
}

interface AccountPickerCardProps {
  row: PickerRow;
  account?: IrctcAccount;
  accountStats?: AccountStats;
  selection?: FormValues["accounts"][number] & { id: string };
  errors?: { username?: unknown; password?: unknown };
  handlers: Handler[];
  handlersLoading: boolean;
  isSaving: boolean;
  hasLiveConflict: boolean;
  onSelect: () => void;
  onRemove: () => void;
}

function AccountPickerCard({
  row,
  account,
  accountStats,
  selection,
  errors,
  handlers,
  handlersLoading,
  isSaving,
  hasLiveConflict,
  onSelect,
  onRemove,
}: AccountPickerCardProps) {
  const isSelected = row.selectionIndex !== undefined && !!selection;
  const wallet = account?.walletAmount ?? selection?.walletAmount;
  const detailsId = isSelected ? `booking-account-details-${selection.id}` : undefined;
  const displayName = row.username || "Saved account";

  const metrics = [
    {
      label: "Wallet",
      value: wallet === undefined ? "—" : `₹${wallet.toFixed(2)}`,
      isMono: true,
    },
    {
      label: "This Month",
      value: accountStats?.bookingCount ?? "—",
      isMono: false,
    },
    {
      label: "Last Month",
      value: accountStats?.previousMonthBookingCount ?? "—",
      isMono: false,
    },
    {
      label: "Last Booked",
      value: account?.lastBookedDate || "—",
      isMono: false,
    },
  ];

  return (
    <li
      className={cn(
        "rounded-lg border transition-colors motion-reduce:transition-none",
        isSelected
          ? "border-primary/60 border-l-[3px] border-l-primary bg-primary/[0.15] shadow-elevation-1 dark:border-primary/65 dark:border-l-primary dark:bg-primary/[0.25]"
          : "border-border bg-secondary/40 hover:border-border-strong hover:bg-secondary/70"
      )}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 p-3 md:grid-cols-[minmax(0,1.1fr)_minmax(0,2.4fr)_auto] md:gap-y-2">
        <div className="flex min-w-0 items-center gap-2">
          {isSelected && (
            <span
              aria-hidden="true"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground shadow-elevation-1"
            >
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>
          )}
          <span
            className="truncate text-body-sm font-semibold text-foreground"
            title={displayName}
          >
            {displayName}
          </span>
          {account?.isVerified && (
            <span
              title="Verified account"
              className={cn(
                "shrink-0",
                isSelected
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-emerald-600 dark:text-emerald-400"
              )}
            >
              <BadgeCheck aria-hidden="true" className="h-4 w-4" />
              <span className="sr-only">Verified account</span>
            </span>
          )}
          {account?.isRailOneRegistered && (
            <span
              title="RailOne registered"
              className={cn(
                "shrink-0",
                isSelected
                  ? "text-sky-700 dark:text-sky-300"
                  : "text-blue-600 dark:text-blue-400"
              )}
            >
              <BadgeCheck aria-hidden="true" className="h-4 w-4" />
              <span className="sr-only">RailOne registered</span>
            </span>
          )}
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-label={`${isSelected ? "Remove" : "Select"} ${displayName}`}
          aria-expanded={isSelected}
          aria-controls={detailsId}
          disabled={isSaving}
          className={cn(
            "!h-control-sm !min-h-0 w-[6.25rem] shrink-0 self-center font-medium md:col-start-3 md:row-start-1",
            isSelected
              ? "border-primary/35 bg-card/90 text-foreground shadow-elevation-1 hover:border-destructive hover:bg-destructive hover:text-destructive-foreground"
              : "border-border-strong bg-card hover:border-primary/50 hover:bg-primary/10 hover:text-primary"
          )}
          onClick={isSelected ? onRemove : onSelect}
        >
          {isSelected ? (
            <>
              <X aria-hidden="true" className="!h-3.5 !w-3.5" />
              Remove
            </>
          ) : (
            <>
              <Plus aria-hidden="true" className="!h-3.5 !w-3.5" />
              Select
            </>
          )}
        </Button>

        <dl className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-2 md:col-span-1 md:col-start-2 md:row-start-1 md:grid-cols-4 md:gap-x-3 md:gap-y-0">
          {metrics.map(({ label, value, isMono }) => (
            <div key={label} className="min-w-0">
              <dt
                className={`text-caption ${cn(
                  isSelected ? "font-medium text-foreground/75" : "text-muted-foreground"
                )}`}
              >
                {label}
              </dt>
              <dd
                className={`text-body-sm ${cn(
                  "truncate tabular-nums text-foreground",
                  isSelected || isMono ? "font-semibold" : "font-medium",
                  isMono && "font-mono"
                )}`}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {isSelected && row.selectionIndex !== undefined && (
        <div
          id={detailsId}
          className="space-y-2 border-t border-primary/25 px-3 py-2.5"
        >
          <PreparationFields
            key={`${selection.id}-${row.selectionIndex}`}
            index={row.selectionIndex}
            handlers={handlers}
            handlersLoading={handlersLoading}
            disabled={isSaving}
          />
          {hasLiveConflict && (
            <p
              role="status"
              className="rounded-md border border-destructive/30 bg-card/90 px-2.5 py-1.5 text-caption font-medium text-destructive"
            >
              This account was just assigned to another pending booking.
            </p>
          )}
          {Boolean(errors?.username || errors?.password) && (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-card/90 px-2.5 py-1.5 text-caption font-medium text-destructive"
            >
              Remove this account with missing credentials before saving.
            </p>
          )}
        </div>
      )}
    </li>
  );
}

interface BookingAccountPickerProps {
  booking: Booking;
  groupBookings?: Booking[];
  isSaving: boolean;
  onSave: (accounts: PreparedAccount[]) => void;
}

function BookingAccountPicker({
  booking,
  groupBookings,
  isSaving,
  onSave,
}: BookingAccountPickerProps) {
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const { data: accounts, isLoading: accountsLoading, error: accountsError } = useAccounts();
  const { data: handlers, isLoading: handlersLoading, error: handlersError } = useHandlers();
  const { data: pendingBookings } = usePendingBookings();
  const { data: stats } = useQuery({
    queryKey: ["account-stats"],
    queryFn: getAccountStats,
    staleTime: 0,
  });

  const preparedAccounts = booking.preparedAccounts;
  const [initialAccounts] = useState(() => preparedAccounts ?? []);
  const [initialFormAccounts] = useState<FormValues["accounts"]>(() =>
    (preparedAccounts ?? []).map(account => ({
      ...account,
      handlingBy: account.handlingBy ?? "",
      pinnedOnOpen: true,
    }))
  );

  const groupAccountsChanged =
    !!groupBookings &&
    JSON.stringify(initialAccounts) !== JSON.stringify(preparedAccounts ?? []);

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: { accounts: initialFormAccounts },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "accounts",
  });

  const excludedUsernames = useMemo(() => {
    const currentIds = new Set([
      booking.id,
      ...(groupBookings ?? []).map(member => member.id),
    ]);
    const taken = new Set<string>();
    for (const pending of pendingBookings) {
      if (currentIds.has(pending.id) || (groupBookings && pending.groupId === booking.id)) {
        continue;
      }
      for (const account of pending.preparedAccounts ?? []) {
        const key = usernameKey(account?.username);
        if (key) taken.add(key);
      }
    }
    return taken;
  }, [booking.id, groupBookings, pendingBookings]);

  const orderedAccounts = useMemo(
    () =>
      accounts
        .filter(account => usernameKey(account.username))
        .sort(
          (a, b) =>
            Number(Boolean(b.isVerified)) - Number(Boolean(a.isVerified)) ||
            compareAccountsByOldestLastBooked(a, b)
        ),
    [accounts]
  );

  const accountsByUsername = useMemo(
    () => new Map(accounts.map(account => [account.username, account])),
    [accounts]
  );
  const accountOrderByUsername = useMemo(
    () => new Map(orderedAccounts.map((account, idx) => [account.username, idx])),
    [orderedAccounts]
  );
  const statsById = useMemo(
    () => new Map(stats?.map(account => [account.accountId, account])),
    [stats]
  );

  const savedUsernames = new Set(
    preparedAccounts?.map(account => usernameKey(account.username))
  );
  const selectedUsernames = new Set(
    fields.map(account => usernameKey(account.username))
  );

  const isNewConflict = (username: string) => {
    const key = usernameKey(username);
    return excludedUsernames.has(key) && !savedUsernames.has(key);
  };

  // Accounts already selected when opening the modal are pinned into the top
  // "Selected Accounts" section. Accounts newly selected during this session
  // stay in place inside "Other Accounts" so the list never jumps while picking.
  const pinnedRows: PickerRow[] = fields
    .map((field, index) => ({ field, index }))
    .filter(({ field }) => field.pinnedOnOpen)
    .sort((a, b) => {
      const orderA = accountOrderByUsername.get(a.field.username) ?? Number.MAX_SAFE_INTEGER;
      const orderB = accountOrderByUsername.get(b.field.username) ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB || a.index - b.index;
    })
    .map(({ field, index }) => ({
      key: field.id,
      username: field.username,
      selectionIndex: index,
    }));

  const pinnedUsernameKeys = new Set(pinnedRows.map(row => usernameKey(row.username)));
  const unpinnedIndicesByUsername = new Map<string, number>();
  fields.forEach((field, index) => {
    if (!field.pinnedOnOpen && !unpinnedIndicesByUsername.has(field.username)) {
      unpinnedIndicesByUsername.set(field.username, index);
    }
  });

  const otherRows: PickerRow[] = orderedAccounts
    .filter(account => {
      const key = usernameKey(account.username);
      if (pinnedUsernameKeys.has(key)) return false;
      if (unpinnedIndicesByUsername.has(account.username)) return true;
      return !selectedUsernames.has(key) && !excludedUsernames.has(key);
    })
    .map(account => ({
      key: account.id,
      username: account.username,
      selectionIndex: unpinnedIndicesByUsername.get(account.username),
    }));

  // Keep any unpinned duplicate/deleted entries editable if they ever occur.
  fields.forEach((field, index) => {
    if (
      !field.pinnedOnOpen &&
      (!accountsByUsername.has(field.username) ||
        unpinnedIndicesByUsername.get(field.username) !== index)
    ) {
      otherRows.push({
        key: field.id,
        username: field.username,
        selectionIndex: index,
      });
    }
  });

  const query = search.trim().toLowerCase();
  const visiblePinnedRows = pinnedRows.filter(row =>
    usernameKey(row.username).includes(query)
  );
  const visibleOtherRows = otherRows.filter(row =>
    usernameKey(row.username).includes(query)
  );
  const hasAnyVisibleRows =
    visiblePinnedRows.length > 0 || visibleOtherRows.length > 0;
  const showSplitSections = pinnedRows.length > 0;

  const hasConflict = fields.some(account => isNewConflict(account.username));

  const selectedWalletTotal = fields.reduce((sum, field) => {
    const wallet =
      accountsByUsername.get(field.username)?.walletAmount ?? field.walletAmount ?? 0;
    return sum + wallet;
  }, 0);

  const handleSelectAccount = (username: string) => {
    const account = accountsByUsername.get(username);
    if (!account || excludedUsernames.has(usernameKey(username))) return;
    if (!account.password) {
      toast({
        title: "This account is missing a password.",
        variant: "destructive",
      });
      return;
    }
    append(
      {
        username: account.username,
        password: account.password,
        walletAmount: account.walletAmount,
        handlingBy: "",
        isMasterAdded: false,
        isWalletLoaded: false,
        pinnedOnOpen: false,
      },
      { shouldFocus: false }
    );
  };

  const renderRow = (row: PickerRow) => {
    const account = accountsByUsername.get(row.username);
    const accountStats = account ? statsById.get(account.id) : undefined;
    const selection =
      row.selectionIndex === undefined ? undefined : fields[row.selectionIndex];
    const errors =
      row.selectionIndex === undefined
        ? undefined
        : form.formState.errors.accounts?.[row.selectionIndex];

    return (
      <AccountPickerCard
        key={row.key}
        row={row}
        account={account}
        accountStats={accountStats}
        selection={selection}
        errors={errors}
        handlers={handlers}
        handlersLoading={handlersLoading}
        isSaving={isSaving}
        hasLiveConflict={selection ? isNewConflict(row.username) : false}
        onSelect={() => handleSelectAccount(row.username)}
        onRemove={() => {
          if (row.selectionIndex !== undefined) {
            remove(row.selectionIndex);
          }
        }}
      />
    );
  };

  const submit = form.handleSubmit(
    ({ accounts: selected }) => {
      if (
        isSaving ||
        groupAccountsChanged ||
        selected.some(account => isNewConflict(account.username))
      ) {
        return;
      }
      onSave(
        selected.map(account => {
          const latest = accountsByUsername.get(account.username);
          const walletAmount = latest ? latest.walletAmount : account.walletAmount;
          const clean: PreparedAccount = {
            username: account.username,
            password: account.password,
            isMasterAdded: account.isMasterAdded,
            isWalletLoaded: account.isWalletLoaded,
            handlingBy: account.handlingBy ?? "",
          };
          if (walletAmount !== undefined) {
            clean.walletAmount = walletAmount;
          }
          return clean;
        })
      );
    },
    () => setSearch("")
  );

  return (
    <Form {...form}>
      <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="relative shrink-0">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search by username"
            placeholder="Search by username…"
            value={search}
            onChange={event => setSearch(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter") event.preventDefault();
            }}
            className={cn("pl-9", search && "pr-9")}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-0.5 py-1 pr-1.5 [scrollbar-width:thin]">
          {accountsError && (
            <p role="status" className="mb-2 text-body-sm text-destructive">
              Couldn’t refresh IRCTC accounts.
            </p>
          )}
          {handlersError && (
            <p role="status" className="mb-2 text-body-sm text-destructive">
              Couldn’t refresh handlers.
            </p>
          )}

          {!hasAnyVisibleRows ? (
            <div
              role="status"
              className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border py-10 text-center"
            >
              <p className="text-body-sm text-muted-foreground">
                {accountsLoading
                  ? "Loading accounts…"
                  : query
                    ? `No accounts match “${search.trim()}”.`
                    : "No accounts available to select."}
              </p>
              {query && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearch("")}
                  className="!h-control-sm !min-h-0 text-primary hover:text-primary"
                >
                  Clear search
                </Button>
              )}
            </div>
          ) : showSplitSections ? (
            <div className="space-y-4">
              {visiblePinnedRows.length > 0 && (
                <section aria-labelledby="selected-accounts-heading" className="space-y-2">
                  <div className="flex items-center gap-2 px-0.5">
                    <h3
                      id="selected-accounts-heading"
                      className="inline-flex items-center gap-1.5 text-caption font-semibold uppercase tracking-wider text-primary"
                    >
                      <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                      Selected Accounts
                    </h3>
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-primary px-1.5 text-caption font-semibold tabular-nums text-primary-foreground">
                      {visiblePinnedRows.length}
                    </span>
                    <span aria-hidden="true" className="h-px flex-1 bg-primary/25" />
                  </div>
                  <ul className="space-y-2.5">{visiblePinnedRows.map(renderRow)}</ul>
                </section>
              )}

              {(visibleOtherRows.length > 0 || !query) && (
                <section aria-labelledby="other-accounts-heading" className="space-y-2">
                  <div className="flex items-center gap-2 px-0.5">
                    <h3
                      id="other-accounts-heading"
                      className="text-caption font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      Other Accounts
                    </h3>
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-border bg-secondary px-1.5 text-caption font-semibold tabular-nums text-secondary-foreground">
                      {visibleOtherRows.length}
                    </span>
                    <span aria-hidden="true" className="h-px flex-1 bg-border" />
                  </div>
                  {visibleOtherRows.length > 0 ? (
                    <ul className="space-y-2">{visibleOtherRows.map(renderRow)}</ul>
                  ) : (
                    <p className="rounded-lg border border-dashed border-border py-6 text-center text-body-sm text-muted-foreground">
                      {accountsLoading
                        ? "Loading other accounts…"
                        : "No other available accounts to select."}
                    </p>
                  )}
                </section>
              )}
            </div>
          ) : (
            <ul className="space-y-2">{visibleOtherRows.map(renderRow)}</ul>
          )}
        </div>

        <SheetFooter className="flex-row items-center justify-between gap-3 border-t border-border pt-3 sm:justify-between sm:space-x-0">
          <div className="min-w-0">
            <div aria-live="polite" className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-body-sm font-semibold tabular-nums text-foreground">
                {fields.length} selected
              </span>
              {fields.length > 0 && (
                <span className="font-mono text-caption tabular-nums text-muted-foreground">
                  · ₹{selectedWalletTotal.toFixed(2)} wallet
                </span>
              )}
            </div>
            {hasConflict && (
              <p className="text-caption text-destructive">
                Remove accounts taken by another booking.
              </p>
            )}
            {groupAccountsChanged && (
              <p role="alert" className="text-caption text-destructive">
                Group accounts changed. Reopen the picker to review them.
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <SheetClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                className="!h-control !min-h-0"
              >
                Cancel
              </Button>
            </SheetClose>
            <Button
              type="submit"
              disabled={isSaving || hasConflict || groupAccountsChanged}
              className="!h-control !min-h-0"
            >
              {isSaving
                ? "Saving…"
                : groupBookings
                  ? "Apply to All Bookings"
                  : "Save Requirements"}
            </Button>
          </div>
        </SheetFooter>
      </form>
    </Form>
  );
}

interface BookingRequirementsSheetProps {
  booking: Booking;
  iconComponent?: LucideIcon;
  isGroupMode?: boolean;
  groupBookings?: Booking[];
  onSaveGroup?: (preparedAccounts: PreparedAccount[]) => Promise<{ success: boolean; error?: string }>;
  className?: string;
}

export function BookingRequirementsSheet({
  booking,
  iconComponent: IconComponent = ClipboardList,
  isGroupMode = false,
  groupBookings,
  onSaveGroup,
  className,
}: BookingRequirementsSheetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: (accounts: PreparedAccount[]) =>
      isGroupMode && onSaveGroup
        ? onSaveGroup(accounts)
        : updateBookingRequirements(booking.id, accounts),
    onSuccess: result => {
      if (!result.success) {
        toast({
          title: "Error",
          description: result.error || "Failed to update requirements.",
          variant: "destructive",
        });
        return;
      }

      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      if (!isGroupMode) {
        queryClient.invalidateQueries({ queryKey: ["booking", booking.id] });
      }
      toast({
        title: "Requirements Updated",
        description: isGroupMode
          ? "Shared requirements saved for all bookings in group."
          : "Booking requirements have been saved successfully.",
      });
      setIsOpen(false);
    },
    onError: error => {
      toast({
        title: "Error",
        description: `Failed to update requirements: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const accountCount = booking.preparedAccounts?.length ?? 0;

  return (
    <Sheet
      open={isOpen}
      onOpenChange={open => {
        if (!mutation.isPending) setIsOpen(open);
      }}
    >
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn("flex-1 aspect-square p-2 relative", className)}
          title="Booking Requirements"
        >
          <IconComponent className="h-4 w-4" />
          {accountCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-sm bg-primary text-caption font-semibold tabular-nums text-primary-foreground">
              {accountCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        ref={contentRef}
        tabIndex={-1}
        side="bottom"
        className="flex h-[88dvh] flex-col gap-3 rounded-t-xl bg-card p-4 sm:p-6 md:inset-6 md:m-auto md:h-[min(86dvh,50rem)] md:max-w-3xl md:rounded-xl md:border"
        onOpenAutoFocus={event => {
          event.preventDefault();
          contentRef.current?.focus();
        }}
      >
        <SheetHeader className="shrink-0 space-y-1.5 pr-6 text-left">
          <SheetTitle className="text-heading-3">
            {isGroupMode ? "Group Booking Requirements" : "Booking Requirements"}
          </SheetTitle>
          <SheetDescription>
            {isGroupMode
              ? `Select IDs to share across all ${groupBookings?.length ?? 0} bookings in this group.`
              : "Select IDs to prepare for this booking. Saved requirements are included when sharing."}
          </SheetDescription>
          <BookingContextStrip
            booking={booking}
            groupBookings={isGroupMode ? groupBookings : undefined}
          />
        </SheetHeader>
        <BookingAccountPicker
          booking={booking}
          groupBookings={isGroupMode ? groupBookings : undefined}
          isSaving={mutation.isPending}
          onSave={mutation.mutate}
        />
      </SheetContent>
    </Sheet>
  );
}
