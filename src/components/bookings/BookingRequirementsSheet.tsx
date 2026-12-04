"use client";

import { useMemo, useRef, useState } from "react";
import { useFieldArray, useForm, useFormContext } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, ClipboardList, Plus, Search, type LucideIcon } from "lucide-react";
import { z } from "zod";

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
import { compareAccountsByOldestLastBooked, getAccountStats } from "@/lib/accountsClient";
import { updateBookingRequirements } from "@/lib/firestoreClient";
import { cn } from "@/lib/utils";
import type { Booking, PreparedAccount } from "@/types/booking";
import type { Handler } from "@/types/handler";

const FormSchema = z.object({
  accounts: z.array(z.object({
    username: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
    isMasterAdded: z.boolean(),
    isWalletLoaded: z.boolean(),
    walletAmount: z.number().optional(),
    handlingBy: z.string().optional(),
  })),
});

type FormValues = z.infer<typeof FormSchema>;

const preparationChecks = [
  { name: "isMasterAdded", label: "Master Added" },
  { name: "isWalletLoaded", label: "Wallet Loaded" },
] as const;

const usernameKey = (username: unknown) =>
  typeof username === "string" ? username.trim().toLowerCase() : "";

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
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
      <FormField
        control={control}
        name={`accounts.${index}.handlingBy`}
        render={({ field }) => (
          <FormItem className="min-w-0 sm:w-56">
            <FormLabel>Handler</FormLabel>
            <Select
              value={field.value ?? ""}
              onValueChange={field.onChange}
              disabled={disabled || (handlers.length === 0 && !field.value)}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder={handlersLoading ? "Loading handlers…" : "Select handler"} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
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
      <div className="flex flex-wrap gap-x-5 gap-y-3 sm:min-h-control sm:items-center">
        {preparationChecks.map(({ name, label }) => (
          <FormField
            key={name}
            control={control}
            name={`accounts.${index}.${name}`}
            render={({ field }) => (
              <FormItem className="flex items-center gap-2 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={checked => field.onChange(checked === true)}
                    disabled={disabled}
                  />
                </FormControl>
                <FormLabel className="cursor-pointer text-body-sm font-normal">{label}</FormLabel>
              </FormItem>
            )}
          />
        ))}
      </div>
    </div>
  );
}

interface BookingAccountPickerProps {
  booking: Booking;
  groupBookings?: Booking[];
  isSaving: boolean;
  onSave: (accounts: PreparedAccount[]) => void;
}

function BookingAccountPicker({ booking, groupBookings, isSaving, onSave }: BookingAccountPickerProps) {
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
  const groupAccountsChanged = !!groupBookings &&
    JSON.stringify(initialAccounts) !== JSON.stringify(preparedAccounts ?? []);
  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: { accounts: initialAccounts },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "accounts" });

  const excludedUsernames = useMemo(() => {
    const currentIds = new Set([booking.id, ...(groupBookings ?? []).map(member => member.id)]);
    const taken = new Set<string>();
    for (const pending of pendingBookings) {
      if (currentIds.has(pending.id) || (groupBookings && pending.groupId === booking.id)) continue;
      for (const account of pending.preparedAccounts ?? []) {
        const key = usernameKey(account?.username);
        if (key) taken.add(key);
      }
    }
    return taken;
  }, [booking.id, groupBookings, pendingBookings]);

  const orderedAccounts = useMemo(() => accounts.filter(account => usernameKey(account.username)).sort((a, b) =>
    Number(Boolean(b.isVerified)) - Number(Boolean(a.isVerified)) || compareAccountsByOldestLastBooked(a, b)
  ), [accounts]);
  const accountsByUsername = useMemo(() => new Map(accounts.map(account => [account.username, account])), [accounts]);
  const statsById = useMemo(() => new Map(stats?.map(account => [account.accountId, account])), [stats]);

  const savedUsernames = new Set(preparedAccounts?.map(account => usernameKey(account.username)));
  const selectedUsernames = new Set(fields.map(account => usernameKey(account.username)));
  const selectedIndices = new Map<string, number>();
  fields.forEach((field, index) => {
    if (!selectedIndices.has(field.username)) selectedIndices.set(field.username, index);
  });

  const isNewConflict = (username: string) => {
    const key = usernameKey(username);
    return excludedUsernames.has(key) && !savedUsernames.has(key);
  };

  const rows = orderedAccounts
    .filter(account => selectedIndices.has(account.username) ||
      (!selectedUsernames.has(usernameKey(account.username)) && !excludedUsernames.has(usernameKey(account.username))))
    .map(account => ({
      key: account.id,
      username: account.username,
      selectionIndex: selectedIndices.get(account.username),
    }));

  // Keep previously saved IDs editable if the account was removed or appears twice in older data.
  fields.forEach((field, index) => {
    if (!accountsByUsername.has(field.username) || selectedIndices.get(field.username) !== index) {
      rows.push({ key: field.id, username: field.username, selectionIndex: index });
    }
  });

  const query = search.trim().toLowerCase();
  const visibleRows = rows.filter(row => usernameKey(row.username).includes(query));
  const hasConflict = fields.some(account => isNewConflict(account.username));

  const submit = form.handleSubmit(({ accounts: selected }) => {
    if (isSaving || groupAccountsChanged || selected.some(account => isNewConflict(account.username))) return;
    onSave(selected.map(account => {
      const latest = accountsByUsername.get(account.username);
      return {
        ...account,
        handlingBy: account.handlingBy ?? "",
        ...(latest && { walletAmount: latest.walletAmount }),
      };
    }));
  }, () => setSearch(""));

  return (
    <Form {...form}>
      <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="relative shrink-0">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search by username"
            placeholder="Search by username"
            value={search}
            onChange={event => setSearch(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter") event.preventDefault();
            }}
            className="pl-9"
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 py-1">
          {accountsError && <p role="status" className="mb-2 text-body-sm text-destructive">Couldn’t refresh IRCTC accounts.</p>}
          {handlersError && <p role="status" className="mb-2 text-body-sm text-destructive">Couldn’t refresh handlers.</p>}
          {visibleRows.length === 0 && (
            <p role="status" className="py-8 text-center text-body-sm text-muted-foreground">
              {accountsLoading ? "Loading accounts…" : query ? "No matching accounts." : "No accounts available to select."}
            </p>
          )}
          <ul className="space-y-2">
            {visibleRows.map(({ key, username, selectionIndex }) => {
              const account = accountsByUsername.get(username);
              const accountStats = account && statsById.get(account.id);
              const selection = selectionIndex === undefined ? undefined : fields[selectionIndex];
              const wallet = account?.walletAmount ?? selection?.walletAmount;
              const detailsId = selection && `booking-account-details-${selection.id}`;
              const errors = selectionIndex === undefined ? undefined : form.formState.errors.accounts?.[selectionIndex];
              const metrics = [
                { label: "Wallet", value: wallet === undefined ? "—" : `₹${wallet.toFixed(2)}`, className: "order-3 md:order-none" },
                { label: "This Month", value: accountStats?.bookingCount ?? "—", className: "order-1 md:order-none" },
                { label: "Last Month", value: accountStats?.previousMonthBookingCount ?? "—", className: "order-2 md:order-none" },
                { label: "Last Booked", value: account?.lastBookedDate || "—", className: "order-4 md:order-none" },
              ];

              return (
                <li key={key} className={cn(
                  "rounded-lg border bg-card",
                  selection ? "border-primary/50" : "border-border"
                )}>
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)_auto] md:gap-y-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="break-all text-body-sm font-semibold">{username || "Saved account"}</span>
                      {account?.isVerified && (
                        <span title="Verified account" className="shrink-0 text-primary">
                          <BadgeCheck aria-hidden="true" className="h-4 w-4" />
                          <span className="sr-only">Verified account</span>
                        </span>
                      )}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={selection ? "ghost" : "outline"}
                      aria-label={`${selection ? "Remove" : "Select"} ${username || "saved account"}`}
                      aria-expanded={!!selection}
                      aria-controls={detailsId}
                      disabled={isSaving}
                      className="!h-control-sm !min-h-0 w-[5.75rem] shrink-0 self-center md:col-start-3 md:row-start-1"
                      onClick={() => {
                        if (selectionIndex !== undefined) {
                          remove(selectionIndex);
                          return;
                        }
                        if (!account || excludedUsernames.has(usernameKey(username))) return;
                        if (!account.password) {
                          toast({ title: "This account is missing a password.", variant: "destructive" });
                          return;
                        }
                        append({
                          username: account.username,
                          password: account.password,
                          walletAmount: account.walletAmount,
                          handlingBy: "",
                          isMasterAdded: false,
                          isWalletLoaded: false,
                        }, { shouldFocus: false });
                      }}
                    >
                      {selection ? "Remove" : <><Plus aria-hidden="true" /> Select</>}
                    </Button>
                    <dl className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-2 md:col-span-1 md:col-start-2 md:row-start-1 md:grid-cols-4 md:gap-x-2 md:gap-y-0">
                      {metrics.map(({ label, value, className }) => (
                        <div key={label} className={cn("min-w-0", className)}>
                          <dt className="text-caption text-muted-foreground">{label}</dt>
                          <dd className="truncate text-body-sm font-medium tabular-nums">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  {selectionIndex !== undefined && (
                    <div id={detailsId} className="space-y-2 rounded-b-lg border-t border-primary/20 bg-primary/5 px-3 py-3">
                      <PreparationFields
                        key={`${selection?.id}-${selectionIndex}`}
                        index={selectionIndex}
                        handlers={handlers}
                        handlersLoading={handlersLoading}
                        disabled={isSaving}
                      />
                      {isNewConflict(username) && (
                        <p role="status" className="text-body-sm text-destructive">This account was assigned to another pending booking.</p>
                      )}
                      {(errors?.username || errors?.password) && (
                        <p role="alert" className="text-body-sm text-destructive">Remove this account with missing credentials before saving.</p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <SheetFooter className="flex-row items-center justify-between gap-3 border-t border-border pt-3 sm:justify-between sm:space-x-0">
          <div>
            <p aria-live="polite" className="text-body-sm font-medium">{fields.length} selected</p>
            {hasConflict && <p className="text-caption text-destructive">Remove accounts taken by another booking.</p>}
            {groupAccountsChanged && <p role="alert" className="text-caption text-destructive">Group accounts changed. Reopen the picker to review them.</p>}
          </div>
          <Button type="submit" disabled={isSaving || hasConflict || groupAccountsChanged} className="!h-control !min-h-0 shrink-0">
            {isSaving ? "Saving…" : groupBookings ? "Apply to All Bookings" : "Save Requirements"}
          </Button>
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
      isGroupMode && onSaveGroup ? onSaveGroup(accounts) : updateBookingRequirements(booking.id, accounts),
    onSuccess: (result) => {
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
    onError: (error) => {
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
        className="flex h-[85dvh] flex-col rounded-t-xl bg-card p-4 sm:p-6 md:inset-6 md:m-auto md:h-[min(85dvh,48rem)] md:max-w-3xl md:rounded-xl md:border"
        onOpenAutoFocus={event => {
          event.preventDefault();
          contentRef.current?.focus();
        }}
      >
        <SheetHeader className="shrink-0 pr-6 text-left">
          <SheetTitle className="text-heading-3">{isGroupMode ? "Group Booking Requirements" : "Booking Requirements"}</SheetTitle>
          <SheetDescription>
            {isGroupMode
              ? `Select IDs to share across all ${groupBookings?.length ?? 0} bookings in this group.`
              : "Select IDs to prepare for this booking. Saved requirements are included when sharing."}
          </SheetDescription>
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
