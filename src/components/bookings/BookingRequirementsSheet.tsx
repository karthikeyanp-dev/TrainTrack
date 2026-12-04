"use client";

import { useState, useMemo, useRef } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Booking, PreparedAccount } from "@/types/booking";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateBookingRequirements } from "@/lib/firestoreClient";
import { useToast } from "@/hooks/use-toast";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ClipboardList, Plus, Trash2, LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AccountSelect } from "@/components/accounts/AccountSelect";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { getAccounts } from "@/lib/accountsClient";
import type { IrctcAccount } from "@/types/account";
import { getHandlers } from "@/lib/handlersClient";
import type { Handler } from "@/types/handler";
import { usePendingBookings } from "@/hooks/useBookings";

const PreparedAccountSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  isMasterAdded: z.boolean(),
  isWalletLoaded: z.boolean(),
  walletAmount: z.number().optional(),
  handlingBy: z.string().optional(),
});

const FormSchema = z.object({
  accounts: z.array(PreparedAccountSchema),
});

type FormValues = z.infer<typeof FormSchema>;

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
  iconComponent, 
  isGroupMode = false, 
  groupBookings = [],
  onSaveGroup,
  className
}: BookingRequirementsSheetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [availableAccounts, setAvailableAccounts] = useState<IrctcAccount[]>([]);
  const [availableHandlers, setAvailableHandlers] = useState<Handler[]>([]);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const IconComponent = iconComponent || ClipboardList;
  const contentRef = useRef<HTMLDivElement>(null);

  const { data: pendingBookings } = usePendingBookings();

  const excludedUsernames = useMemo(() => {
    const currentBookingIds = new Set<string>(
      isGroupMode
        ? [...groupBookings.map((b) => b.id), booking.id]
        : [booking.id]
    );

    const usernames = new Set<string>();
    pendingBookings?.forEach((pb) => {
      if (currentBookingIds.has(pb.id)) return;
      pb.preparedAccounts?.forEach((acc) => {
        if (acc.username) {
          usernames.add(acc.username);
        }
      });
    });

    return usernames;
  }, [pendingBookings, booking.id, isGroupMode, groupBookings]);

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      accounts: booking.preparedAccounts || [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "accounts",
  });

  const mutation = useMutation({
    mutationFn: async (data: PreparedAccount[]) => {
      if (isGroupMode && onSaveGroup) {
        return onSaveGroup(data);
      } else {
        return updateBookingRequirements(booking.id, data);
      }
    },
    onSuccess: (result) => {
      if (result.success) {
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
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update requirements.",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to update requirements: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    mutation.mutate(data.accounts);
  };

  const handleAddAccount = () => {
    append({
      username: "",
      password: "",
      isMasterAdded: false,
      isWalletLoaded: false,
      handlingBy: "",
    });
  };

  // Reset form when sheet opens to get latest data
  const handleOpenChange = (open: boolean) => {
    if (open) {
      // Initial reset with stored data to show something immediately
      const initialAccounts = (booking.preparedAccounts || []).map(acc => ({
        ...acc,
        handlingBy: acc.handlingBy || "",
      }));
      form.reset({
        accounts: initialAccounts,
      });

      // Fetch available accounts and handlers
      Promise.all([getAccounts(), getHandlers()])
        .then(([accounts, handlers]) => {
          setAvailableAccounts(accounts);
          setAvailableHandlers(handlers);
          
          // Update form values with latest wallet amounts
          const currentFormAccounts = form.getValues("accounts");
          const updatedAccounts = currentFormAccounts.map(acc => {
              const latestAccount = accounts.find(a => a.username === acc.username);
              if (latestAccount) {
                  return { ...acc, walletAmount: latestAccount.walletAmount };
              }
              return acc;
          });
          
          form.reset({
              accounts: updatedAccounts,
          });
        })
        .catch(err => {
          console.error("Failed to load data", err);
          toast({
            title: "Error",
            description: "Failed to load accounts or handlers list.",
            variant: "destructive",
          });
        });
    }
    setIsOpen(open);
  };

  const accountCount = booking.preparedAccounts?.length || 0;

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange} modal={false}>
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
        className="flex h-[85vh] flex-col rounded-t-xl bg-card md:inset-6 md:m-auto md:h-[min(85dvh,48rem)] md:max-w-3xl md:rounded-xl md:border"
        onOpenAutoFocus={(e) => {
          // Land on the dialog itself: focusing the first Select would pop it open.
          e.preventDefault();
          contentRef.current?.focus();
        }}
      >
        <SheetHeader className="shrink-0 md:pr-6">
          <SheetTitle className="text-heading-3">{isGroupMode ? "Group Booking Requirements" : "Booking Requirements"}</SheetTitle>
          <SheetDescription>
            {isGroupMode 
              ? `Add prepared account details for all ${groupBookings.length} bookings in this group. These will be shared across all bookings.`
              : "Add prepared account details for this booking. These will be included when sharing."
            }
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <ScrollArea className="min-h-0 flex-1 pr-4">
              <div className="space-y-4 py-4">
                {fields.length === 0 ? (
                  <div className="py-8 text-center text-body-sm text-muted-foreground">
                    <ClipboardList className="mx-auto mb-2 h-10 w-10 opacity-50" />
                    <p>No accounts added yet.</p>
                    <p className="text-caption">Click the button below to add an account.</p>
                  </div>
                ) : (
                  fields.map((field, index) => (
                    <Card key={field.id} className="relative">
                      <CardContent className="space-y-3 pt-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
                        <div className="mb-2 flex items-center justify-between md:col-span-2 md:mb-0">
                          <span className="text-body-sm font-semibold text-secondary-foreground">
                            Account #{index + 1}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => remove(index)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 />
                          </Button>
                        </div>

                        <FormField
                          control={form.control}
                          name={`accounts.${index}.username`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Account</FormLabel>
                              <AccountSelect
                                accounts={availableAccounts}
                                value={field.value}
                                onChange={(value) => {
                                  field.onChange(value);
                                  const selectedAccount = availableAccounts.find(acc => acc.username === value);
                                  if (selectedAccount) {
                                    form.setValue(`accounts.${index}.password`, selectedAccount.password);
                                    form.setValue(`accounts.${index}.walletAmount`, selectedAccount.walletAmount);
                                  }
                                }}
                                placeholder="Select an account"
                                excludedUsernames={excludedUsernames}
                              />
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`accounts.${index}.password`}
                          render={({ field }) => (
                            <input type="hidden" {...field} />
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`accounts.${index}.handlingBy`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Handling By</FormLabel>
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select handler" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {availableHandlers.map((handler) => (
                                    <SelectItem key={handler.id} value={handler.name}>
                                      {handler.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="flex gap-4 md:col-span-2">
                          <FormField
                            control={form.control}
                            name={`accounts.${index}.isMasterAdded`}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                                <FormLabel className="text-body-sm font-normal cursor-pointer">
                                  Master Added
                                </FormLabel>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`accounts.${index}.isWalletLoaded`}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                                <FormLabel className="text-body-sm font-normal cursor-pointer">
                                  Wallet Loaded
                                </FormLabel>
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>

            <SheetFooter className="shrink-0 flex-col gap-2 border-t border-border pt-4 sm:flex-col sm:space-x-0 md:flex-row md:justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={handleAddAccount}
                className="w-full md:w-auto"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Account
              </Button>
              <Button
                type="submit"
                className="w-full md:w-auto"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? "Saving..." : "Save Requirements"}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
