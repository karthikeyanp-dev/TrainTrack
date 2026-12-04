import { useMemo, useState } from "react";
import { Booking } from "@/types/booking";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layers, Link2Off, CheckCircle2, CreditCard, Loader2, Share2, Check, X, Edit3, UserX } from "lucide-react";
import { BookingCard } from "./BookingCard";
import { BookingRequirementsSheet } from "./BookingRequirementsSheet";
import { ungroupBookings, updateBookingRequirements, saveBookingRecord } from "@/lib/firestoreClient";
import { useBookingRecordLookup } from "@/hooks/useBookingRecords";
import { useBookings } from "@/hooks/useBookings";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ALL_BOOKING_STATUSES, isBookedStatus, getBookingStatusLabel, type BookingStatus } from "@/types/booking";
import { updateGroupBookingStatus, clearBookingCancellations } from "@/lib/firestoreClient";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusReasonDialog } from "./StatusReasonDialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BookingRecordForm } from "./BookingRecordForm";
import { CancelPassengersDialog } from "./CancelPassengersDialog";
import { countTicketPassengers, getActivePassengers, getCancellations, isPassengerCancelled } from "@/lib/cancellations";

interface BookingGroupCardProps {
  groupId: string;
  bookings: Booking[];
  selectionMode?: boolean;
  selectedBookingIds?: Set<string>;
  onToggleSelection?: (id: string) => void;
  /** Hide the Ungroup action (view-only surfaces such as the Upcoming Journeys tab). */
  allowUngroup?: boolean;
}

export function BookingGroupCard({ groupId, bookings, selectionMode, selectedBookingIds, onToggleSelection, allowUngroup = true }: BookingGroupCardProps) {
  const [showUngroupDialog, setShowUngroupDialog] = useState(false);
  const [isUngrouping, setIsUngrouping] = useState(false);
  const [showEditRecordForm, setShowEditRecordForm] = useState(false);
  // Cancellation dialog: `all` pre-ticks every travelling passenger (full cancel).
  const [cancelDialog, setCancelDialog] = useState<{ open: boolean; all: boolean }>({ open: false, all: false });
  const { toast } = useToast();
  const router = useRouter();

  const totalPassengers = bookings.reduce((sum, b) => sum + b.passengers.length, 0);
  // Passengers of booked tickets who can still be cancelled.
  const cancellablePassengers = bookings.reduce(
    (sum, b) => sum + (isBookedStatus(b.status) ? getActivePassengers(b).length : 0),
    0
  );
  const uniqueSources = Array.from(new Set(bookings.map(b => b.source)));
  const uniqueDestinations = Array.from(new Set(bookings.map(b => b.destination)));
  const classes = Array.from(new Set(bookings.map(b => b.classType)));
  
  // Check if all bookings have the same prepared accounts (shared)
  // Logic: Check if *any* booking has prepared accounts. 
  // Ideally for a group, they should be consistent, but we show if available.
  const hasSharedPreparedAccounts = bookings.some(b => b.preparedAccounts && b.preparedAccounts.length > 0);
  const firstBookingWithAccounts = bookings.find(b => b.preparedAccounts && b.preparedAccounts.length > 0) || bookings[0];
  
  // Booked details come from the shared booking-records store, so they update
  // in real time and cost no Firestore reads (this used to query Firestore for
  // every booking of every group card on each bookings update).
  const { getRecord, isLoading: isLoadingGroupBookingDetails } = useBookingRecordLookup();
  // Every booking, so a group record's fare is shared across all of its
  // members — `bookings` holds only the ones shown on this tab.
  const { data: allBookings } = useBookings();
  // Every member of the group, including any hidden from this tab. `bookings`
  // is filtered from the same store, so it is always a subset of this.
  const allGroupMembers = useMemo(
    () => allBookings.filter(b => b.groupId === groupId),
    [allBookings, groupId]
  );

  const groupBookingDetails = useMemo<{
    bookedBy: string;
    bookedAccountUsername: string;
    totalAmount: number;
    bookedAmount?: number;
    commission?: number;
    methodUsed: string;
    bookedStatus?: string;
    trainName?: string;
    /** Bookings the group record's fare covers (absent for combined individual records). */
    bookingIds?: string[];
    splitByBooking: { bookingId: string; bookingFor: string; passengers: number; amountCharged: number }[];
  } | null>(() => {
    if (bookings.length === 0) return null;

    // Try a single group record first (by checking first booking)
    const firstRecord = getRecord(bookings[0].id);

    if (firstRecord && firstRecord.groupId === groupId) {
      // We have a group record!

      // Calculate ticket fare per passenger for proportional split display.
      // Only the ticket fare (bookedAmount) is shared per passenger — the commission
      // charged to each customer differs, so it is intentionally excluded here.
      // Older records without bookedAmount fall back to amountCharged.
      // The fare covers every member in the record's bookingIds, including ones
      // not shown here (e.g. fully cancelled and moved to the Refunds tab).
      const totalPassengers = countTicketPassengers(bookings, firstRecord, allBookings);
      const splitBaseAmount = typeof firstRecord.bookedAmount === "number" ? firstRecord.bookedAmount : firstRecord.amountCharged;
      const amountPerPassenger = totalPassengers > 0 ? splitBaseAmount / totalPassengers : 0;

      return {
        bookedBy: firstRecord.bookedBy,
        bookedAccountUsername: firstRecord.bookedAccountUsername,
        totalAmount: Number(firstRecord.amountCharged.toFixed(2)),
        bookedAmount: typeof firstRecord.bookedAmount === "number" ? Number(firstRecord.bookedAmount.toFixed(2)) : undefined,
        commission: typeof firstRecord.commission === "number" ? Number(firstRecord.commission.toFixed(2)) : undefined,
        methodUsed: firstRecord.methodUsed,
        bookedStatus: firstRecord.bookedStatus,
        trainName: firstRecord.trainName,
        bookingIds: firstRecord.bookingIds,
        splitByBooking: bookings.map(booking => ({
          bookingId: booking.id,
          bookingFor: booking.userName,
          passengers: booking.passengers.length,
          amountCharged: Number((amountPerPassenger * booking.passengers.length).toFixed(2)),
        })),
      };
    }

    // Legacy individual records - combine them
    const valid = bookings
      .map(booking => ({ record: getRecord(booking.id), booking }))
      .filter((x): x is { record: NonNullable<ReturnType<typeof getRecord>>; booking: Booking } => x.record !== null);

    if (valid.length === 0) return null;

    const totalAmount = valid.reduce((sum, x) => sum + (x.record.amountCharged || 0), 0);
    const legacyFirstRecord = valid[0].record;

    return {
      bookedBy: legacyFirstRecord.bookedBy,
      bookedAccountUsername: legacyFirstRecord.bookedAccountUsername,
      totalAmount: Number(totalAmount.toFixed(2)),
      methodUsed: legacyFirstRecord.methodUsed,
      // Individual records may differ; show the first entered value rather than
      // strictly the first record's (which may predate these optional fields).
      bookedStatus: valid.find(x => x.record.bookedStatus)?.record.bookedStatus,
      trainName: valid.find(x => x.record.trainName)?.record.trainName,
      splitByBooking: valid.map(x => ({
        bookingId: x.booking.id,
        bookingFor: x.booking.userName,
        passengers: x.booking.passengers.length,
        // Show only the ticket fare share (exclude commission) when available
        amountCharged: Number(((typeof x.record.bookedAmount === "number" ? x.record.bookedAmount : x.record.amountCharged) || 0).toFixed(2)),
      })),
    };
  }, [bookings, groupId, getRecord, allBookings]);

  const hasGroupBookedDetails = !!groupBookingDetails;

  // Bookings the group's booked details cover: the ones shown plus any member
  // the group record lists but this tab hides (e.g. one fully cancelled and
  // moved to Refunds). Editing must save the record for all of them — passing
  // only the shown ones would drop the hidden members from the record (leaving
  // them with no booked details), understate its passenger count, and skip
  // their cancellations in the delete guard. Combined individual records (no
  // group record) cover only what is shown, so nothing is added for them.
  const recordMembers = useMemo(() => {
    const coveredIds = new Set(groupBookingDetails?.bookingIds ?? []);
    if (coveredIds.size === 0) return bookings;
    const shownIds = new Set(bookings.map(b => b.id));
    const hidden = allGroupMembers.filter(b => coveredIds.has(b.id) && !shownIds.has(b.id));
    return hidden.length > 0 ? [...bookings, ...hidden] : bookings;
  }, [bookings, allGroupMembers, groupBookingDetails]);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString + "T12:00:00"), "MMM dd, yyyy (EEE)");
    } catch {
      return "N/A";
    }
  };

  const copyToClipboard = async (text: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        toast({ title: "Copied to Clipboard", description: "Group booking details copied." });
      } catch {
        fallbackCopyToClipboard(text);
      }
    } else {
      fallbackCopyToClipboard(text);
    }
  };

  const fallbackCopyToClipboard = (text: string) => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);

      if (successful) {
        toast({ title: "Copied to Clipboard", description: "Group booking details copied." });
      } else {
        toast({ title: "Copy Failed", description: "Could not copy details to clipboard.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Copy Failed", description: "Could not copy details to clipboard.", variant: "destructive" });
    }
  };

  const handleShare = () => {
    const formatBookingDate = (date: string) => {
      const formattedDate = formatDate(date);
      return formattedDate !== "N/A" ? formattedDate : (date || "N/A");
    };

    const combineValues = (values: string[]) =>
      Array.from(new Set(values.filter(Boolean))).join(", ") || "N/A";

    const passengerDetailsText = bookings
      .flatMap(booking =>
        booking.passengers.map(passenger => ({
          passenger,
          cancelled: isBookedStatus(booking.status) && isPassengerCancelled(booking, passenger),
        }))
      )
      .map(({ passenger, cancelled }, index) => {
        const isChild = passenger.age >= 5 && passenger.age <= 11;
        const berthInfo = isChild ? (passenger.berthRequired ? " [Berth Required]" : " [No Berth]") : "";
        return `${index + 1}. ${passenger.name} ${passenger.age} ${passenger.gender.toUpperCase()}${berthInfo}${cancelled ? " [CANCELLED]" : ""}`;
      })
      .join("\n");

    const trainPreference = combineValues(bookings.map(b => b.trainPreference || ""));
    const remarks = combineValues(bookings.map(b => b.remarks || ""));
    const preferencesText = [
      trainPreference !== "N/A" ? `Train Preference: ${trainPreference}` : "",
      bookings.some(b => b.upgradePreferred) ? "Upgrade Preferred: Yes" : "",
    ].filter(Boolean).join("\n");

    let preparedAccountsText = "";
    if (firstBookingWithAccounts.preparedAccounts && firstBookingWithAccounts.preparedAccounts.length > 0) {
      const accountsDetails = firstBookingWithAccounts.preparedAccounts.map((acc, index) => {
        const handlingInfo = acc.handlingBy ? ` | Handler: ${acc.handlingBy}` : "";
        const walletInfo = acc.walletAmount !== undefined ? ` (₹${acc.walletAmount.toFixed(2)})` : "";
        return `${index + 1}. ${acc.username} | ${acc.password} | Master: ${acc.isMasterAdded ? "✅" : "❌"} | Wallet: ${acc.isWalletLoaded ? "✅" : "❌"}${walletInfo}${handlingInfo}`;
      }).join("\n");
      preparedAccountsText = `\n---\nAccounts:\n${accountsDetails}`;
    }

    let bookedDetailsText = "";
    if (groupBookingDetails) {
      const splitLines = groupBookingDetails.splitByBooking
        .map(x => `• ${x.bookingFor} (${x.passengers} pax): ₹${x.amountCharged.toFixed(2)}`)
        .join("\n");

      bookedDetailsText = `\n---\nBooked details:\nBooked by: ${groupBookingDetails.bookedBy}\nAccount: ${groupBookingDetails.bookedAccountUsername}\nPayment: ${groupBookingDetails.methodUsed} | Total: ₹${groupBookingDetails.totalAmount.toFixed(2)}\nSplit:\n${splitLines}`;
    }

    const groupDetailsText = `
*GROUP BOOKING*
From: ${combineValues(bookings.map(b => b.source.toUpperCase()))}
To: ${combineValues(bookings.map(b => b.destination.toUpperCase()))}
---
Journey Date: ${combineValues(bookings.map(b => formatBookingDate(b.journeyDate)))}
Book By: ${combineValues(bookings.map(b => formatBookingDate(b.bookingDate)))}
---
Type: ${combineValues(bookings.map(b => b.bookingType))}
Class: ${combineValues(bookings.map(b => b.classType))}
---
Passengers:
${passengerDetailsText}${preferencesText ? `\n---\n${preferencesText}` : ""}${remarks !== "N/A" ? `\n---\nRemarks: ${remarks}` : ""}${preparedAccountsText}${bookedDetailsText}
    `.trim().replace(/^\n+|\n+$/g, "").replace(/\n\n+/g, "\n");

    if (navigator.share) {
      navigator.share({
        title: `Group Booking: ${uniqueSources.join(", ").toUpperCase()} to ${uniqueDestinations.join(", ").toUpperCase()}`,
        text: groupDetailsText,
      })
        .then(() => {
          toast({ title: "Booking Shared", description: "Details sent successfully." });
        })
        .catch((error: any) => {
          if (error?.name !== "AbortError") {
            copyToClipboard(groupDetailsText);
          }
        });
    } else {
      copyToClipboard(groupDetailsText);
    }
  };

  const handleUngroup = async () => {
    setIsUngrouping(true);
    try {
      // Pass every member (not just those shown on this tab) so the group's
      // amount is split across all of them; ungroupBookings reads any member
      // still missing from the group document itself.
      const result = await ungroupBookings(groupId, allGroupMembers.length > 0 ? allGroupMembers : bookings);
      if (result.success) {
        toast({ title: "Group Dissolved", description: "Bookings have been ungrouped." });
        router.refresh();
      } else {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to ungroup.", variant: "destructive" });
    } finally {
      setIsUngrouping(false);
      setShowUngroupDialog(false);
    }
  };

  // Handle saving prepared accounts for the entire group
  const handleSaveGroupRequirements = async (preparedAccounts: any[]) => {
    try {
      // Update all bookings in the group with the same prepared accounts
      const promises = bookings.map(booking => 
        updateBookingRequirements(booking.id, preparedAccounts)
      );
      await Promise.all(promises);
      toast({ title: "Requirements Updated", description: "Shared requirements saved for all bookings in group." });
      router.refresh();
      return { success: true };
    } catch (error) {
      toast({ title: "Error", description: "Failed to update requirements.", variant: "destructive" });
      return { success: false, error: "Failed to update" };
    }
  };


  return (
    <Card className="w-full min-w-0 overflow-hidden border-border-strong bg-secondary">
      {/* Header Section */}
      <div className="flex flex-col gap-3 border-b border-border px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex justify-between items-start gap-3">
          <div className="flex gap-3 items-center min-w-0">
             <div className="flex h-control w-control shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Layers className="h-5 w-5" />
             </div>
             <div className="min-w-0">
                <CardTitle className="text-heading-3">Group Booking</CardTitle>
                <CardDescription className="text-body-sm">
                  {bookings.length} Bookings • {totalPassengers} Passengers
                </CardDescription>
             </div>
          </div>
          <div className="flex shrink-0 gap-1.5">
            {!selectionMode && (
              <Button
                variant="outline"
                size="icon-sm"
                onClick={handleShare}
                className="text-primary hover:text-primary"
                title="Share"
              >
                <Share2 />
              </Button>
            )}
            {/* Shared ID(s) entry point: the ID(s) accordion below only renders once accounts are added */}
            {!selectionMode && (
              <BookingRequirementsSheet
                booking={{ ...firstBookingWithAccounts, id: groupId }}
                iconComponent={CreditCard}
                isGroupMode={true}
                groupBookings={bookings}
                onSaveGroup={handleSaveGroupRequirements}
                className="flex-none aspect-auto h-control-sm w-control-sm p-0 text-primary hover:text-primary"
              />
            )}
            {!selectionMode && cancellablePassengers > 0 && (
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setCancelDialog({ open: true, all: false })}
                className="text-orange-600 hover:text-orange-700"
                title="Cancel passengers"
              >
                <UserX />
              </Button>
            )}
            {!selectionMode && allowUngroup && (
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setShowUngroupDialog(true)}
                  className="text-destructive hover:text-destructive"
                  title="Ungroup"
              >
                  <Link2Off />
              </Button>
            )}
          </div>
        </div>
        
        {/* Route & Class Summary */}
        <div className="flex flex-wrap gap-1.5 text-body-sm text-secondary-foreground">
             <Badge variant="outline" className="border-border-strong bg-card">
               <span>
                 <span className="font-booking-route">{uniqueSources.join(", ")}</span>
                 {" → "}
                 <span className="font-booking-route">{uniqueDestinations.join(", ")}</span>
               </span>
             </Badge>
             {classes.map(c => <Badge key={c} variant="outline" className="border-border-strong bg-card">{c}</Badge>)}
        </div>
      </div>

      {/* Individual Bookings List */}
      <CardContent className="space-y-3 border-t border-border px-4 py-3.5 sm:px-5">
        <h4 className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">Individual Bookings</h4>
        {bookings.map(booking => (
          <BookingCard 
            key={booking.id} 
            booking={booking}
            selectionMode={selectionMode}
            isSelected={selectedBookingIds?.has(booking.id)}
            onToggleSelection={onToggleSelection}
            hideActions={true} // Hide actions on individual cards when in group
            hideSharedDetails={true} // Hide shared details (IDs, Booked Details) - shown at group level
          />
        ))}
      </CardContent>

      {/* Shared Details Section - each accordion only renders once its details are added */}
      {(hasSharedPreparedAccounts || hasGroupBookedDetails) && (
        <CardContent className="grid grid-cols-1 gap-3 border-t border-border px-4 py-3.5 sm:px-5">
          {/* Shared Prepared Accounts Section */}
          {hasSharedPreparedAccounts && (
            <div className="flex flex-col h-full">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="group-ids" className="overflow-hidden rounded-lg border border-border-strong bg-card px-3.5">
                  <AccordionTrigger className="py-2.5 text-body-sm hover:no-underline">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      <span className="font-semibold text-foreground">ID(s) for Booking</span>
                      <span className="rounded-sm border border-purple-500/20 bg-purple-500/10 px-2 py-0.5 text-caption font-semibold tabular-nums text-purple-700 dark:text-purple-300">
                        {firstBookingWithAccounts.preparedAccounts?.length}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-1 pb-2.5">
                    <div className="space-y-2">
                      {firstBookingWithAccounts.preparedAccounts?.map((account, index) => (
                        <div
                          key={index}
                          className="space-y-2 rounded-md border border-border bg-secondary/40 p-2.5 text-caption"
                        >
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-caption font-semibold text-secondary-foreground">
                              Account #{index + 1}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className={cn(
                                "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-caption font-medium",
                                account.isMasterAdded
                                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                                  : "bg-muted text-muted-foreground border-border"
                              )}>
                                {account.isMasterAdded ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                                Master
                              </span>
                              <span className={cn(
                                "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-caption font-medium",
                                account.isWalletLoaded
                                  ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
                                  : "bg-muted text-muted-foreground border-border"
                              )}>
                                {account.isWalletLoaded ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                                Wallet{account.walletAmount !== undefined ? ` (₹${account.walletAmount.toFixed(2)})` : ''}
                              </span>
                            </div>
                          </div>
                          <div className="space-y-1.5 border-t border-border pt-1.5 text-caption">
                            <div className="flex items-center gap-2">
                              <span className="w-12 shrink-0 text-caption text-muted-foreground">User:</span>
                              <span className="font-mono font-medium text-foreground select-all">{account.username}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-12 shrink-0 text-caption text-muted-foreground">Pass:</span>
                              <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono font-medium text-foreground select-all">{account.password}</span>
                            </div>
                            {account.handlingBy && (
                              <div className="flex items-center gap-2 pt-0.5">
                                <span className="w-12 shrink-0 text-caption text-muted-foreground">Handler:</span>
                                <span className="font-medium text-foreground">{account.handlingBy}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}

          {/* Shared Booked Details Section */}
          {hasGroupBookedDetails && (
            <div className="flex flex-col h-full min-w-0">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="group-booked-details" className="overflow-hidden rounded-lg border border-emerald-500/30 bg-emerald-500/[0.04] px-3.5 dark:border-emerald-500/20 dark:bg-emerald-950/20">
                  <AccordionTrigger className="py-2.5 text-body-sm hover:no-underline">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="font-semibold text-foreground">Booked Details</span>
                      {groupBookingDetails && (
                        <span className="ml-auto mr-1 text-caption font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                          ₹{groupBookingDetails.totalAmount.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-1 pb-2.5">
                    {isLoadingGroupBookingDetails ? (
                      <div className="h-full flex items-center justify-center p-6 text-body-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Loading…
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2">
                          <span className="flex items-center gap-1.5 text-caption font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Status: Booked
                          </span>
                          <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="bg-background text-caption tabular-nums">
                              {bookings.length} Bookings
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-foreground"
                              onClick={() => setShowEditRecordForm(true)}
                              title="Edit Booked Details"
                            >
                              <Edit3 />
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-caption">
                          <div className="min-w-0 space-y-1">
                            <span className="block text-caption font-medium uppercase tracking-wider text-muted-foreground">Booked By</span>
                            <span className="font-medium truncate block" title={groupBookingDetails!.bookedBy}>
                              {groupBookingDetails!.bookedBy}
                            </span>
                          </div>
                          <div className="min-w-0 space-y-1">
                            <span className="block text-caption font-medium uppercase tracking-wider text-muted-foreground">Total Amount</span>
                            <span className="font-medium tabular-nums">
                              {groupBookingDetails!.bookedAmount != null ? `₹${groupBookingDetails!.bookedAmount}` : `₹${groupBookingDetails!.totalAmount.toFixed(2)}`}
                              {typeof groupBookingDetails!.commission === "number" && groupBookingDetails!.commission > 0 && (
                                <span className="ml-1 text-caption text-muted-foreground font-medium">+ ₹{groupBookingDetails!.commission.toFixed(2)} (comm)</span>
                              )}
                            </span>
                          </div>
                          <div className="min-w-0 space-y-1">
                            <span className="block text-caption font-medium uppercase tracking-wider text-muted-foreground">Account Used</span>
                            <span className="font-mono font-medium truncate block" title={groupBookingDetails!.bookedAccountUsername}>
                              {groupBookingDetails!.bookedAccountUsername}
                            </span>
                          </div>
                          <div className="min-w-0 space-y-1">
                            <span className="block text-caption font-medium uppercase tracking-wider text-muted-foreground">Payment Method</span>
                            <span className="font-medium">{groupBookingDetails!.methodUsed}</span>
                          </div>
                          {groupBookingDetails!.trainName && (
                            <div className="min-w-0 space-y-1">
                              <span className="block text-caption font-medium uppercase tracking-wider text-muted-foreground">Train</span>
                              <span className="font-medium break-words block">{groupBookingDetails!.trainName}</span>
                            </div>
                          )}
                          {groupBookingDetails!.bookedStatus && (
                            <div className="min-w-0 space-y-1">
                              <span className="block text-caption font-medium uppercase tracking-wider text-muted-foreground">Booked Status</span>
                              <span className="font-mono font-semibold select-all break-words block">{groupBookingDetails!.bookedStatus}</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="text-caption font-medium text-secondary-foreground">Split per booking</div>
                          <div className="space-y-1.5">
                            {groupBookingDetails!.splitByBooking.map(x => (
                              <div key={x.bookingId} className="flex items-center justify-between gap-2 rounded-md border border-border bg-secondary/40 px-3 py-2 text-caption">
                                <span className="text-muted-foreground">
                                  {x.passengers} pax • {x.bookingFor}
                                </span>
                                <span className="font-medium tabular-nums">₹{x.amountCharged.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-border pt-2 text-center text-caption text-muted-foreground">
                          Details are applied to all bookings in this group.
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}
        </CardContent>
      )}

      {/* Group Status Update Section */}
      <CardContent className="border-t border-border px-4 py-3.5 sm:px-5">
        <GroupStatusUpdate
          bookings={bookings}
          groupId={groupId}
          onCancelAll={() => setCancelDialog({ open: true, all: true })}
        />
      </CardContent>

      {/* Cancel passengers across the group's bookings (one PNR) */}
      <CancelPassengersDialog
        open={cancelDialog.open}
        onOpenChange={(open) => setCancelDialog(prev => ({ ...prev, open }))}
        bookings={bookings}
        record={
          groupBookingDetails
            ? {
                bookedBy: groupBookingDetails.bookedBy,
                bookedAccountUsername: groupBookingDetails.bookedAccountUsername,
                methodUsed: groupBookingDetails.methodUsed as any,
                amountCharged: groupBookingDetails.totalAmount,
                bookedAmount: groupBookingDetails.bookedAmount,
                bookingIds: groupBookingDetails.bookingIds,
              }
            : null
        }
        preselectAll={cancelDialog.all}
      />

      {/* Ungroup Dialog */}
      <AlertDialog open={showUngroupDialog} onOpenChange={setShowUngroupDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ungroup Bookings?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the grouping and return all {Math.max(allGroupMembers.length, bookings.length)} bookings to individual cards. Original booking data is preserved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleUngroup} disabled={isUngrouping}>
              {isUngrouping ? "Ungrouping..." : "Confirm Ungroup"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Booked Details Dialog */}
      <Dialog open={showEditRecordForm} onOpenChange={setShowEditRecordForm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Booked Details</DialogTitle>
          </DialogHeader>
          <BookingRecordForm 
            bookingId={bookings[0].id} 
            onClose={() => setShowEditRecordForm(false)}
            onSave={() => setShowEditRecordForm(false)}
            hideWrapper={true}
            isGroupMode={true}
            groupBookings={recordMembers}
            groupId={groupId}
          />
        </DialogContent>
      </Dialog>
    </Card>
  );
}

// Sub-component for group status update
interface GroupStatusUpdateProps {
  bookings: Booking[];
  groupId: string;
  /** Open the cancellation dialog with every travelling passenger ticked. */
  onCancelAll: () => void;
}

function GroupStatusUpdate({ bookings, groupId, onCancelAll }: GroupStatusUpdateProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showStatusConfirmDialog, setShowStatusConfirmDialog] = useState(false);
  const [showReasonDialog, setShowReasonDialog] = useState(false);
  const [showBookedDetailsDialog, setShowBookedDetailsDialog] = useState(false);
  const [statusToConfirm, setStatusToConfirm] = useState<BookingStatus | null>(null);

  // Get the common status (if all bookings have the same status)
  const uniqueStatuses = Array.from(new Set(bookings.map(b => b.status)));
  const currentStatus = uniqueStatuses.length === 1 ? uniqueStatuses[0] : "Mixed";

  const statusUpdateMutation = useMutation({
    mutationFn: async ({
      status,
      reason,
      handler,
    }: {
      status: BookingStatus;
      reason?: string;
      handler?: string;
    }) => {
      const bookingIds = bookings.map(b => b.id);
      // The live `bookings` prop shrinks as each member leaves this tab, so the
      // count has to be captured here rather than read in onSuccess.
      const count = bookingIds.length;
      if (status === "Requested") {
        // Going back to pending drops cancellation/refund details and takes back
        // any refund that was added to a wallet balance for them.
        for (const booking of bookings) {
          if (getCancellations(booking).length === 0 && !booking.refundDetails) continue;
          const cleared = await clearBookingCancellations(booking.id);
          if (!cleared.success) {
            return { success: false, error: cleared.error, count };
          }
        }
        queryClient.invalidateQueries({ queryKey: ["accounts"] });
      }
      const result = await updateGroupBookingStatus(bookingIds, status, reason, handler);
      return { ...result, count };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });

      if (result.success) {
        toast({
          title: "Status Updated",
          description: `Updated status for ${result.count} booking${result.count === 1 ? "" : "s"} in group.`,
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to update booking status.",
          variant: "destructive",
        });
      }
      setShowStatusConfirmDialog(false);
      setStatusToConfirm(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to update status: ${error.message}`,
        variant: "destructive",
      });
      setShowStatusConfirmDialog(false);
      setStatusToConfirm(null);
    },
  });

  const handleStatusSelect = (newStatus: string) => {
    if (isBookedStatus(newStatus)) {
      // Show the booked details dialog
      setStatusToConfirm(newStatus as BookingStatus);
      setShowBookedDetailsDialog(true);
    } else if (newStatus === "CNF & Cancelled" && isBookedStatus(currentStatus)) {
      // Cancelling confirmed tickets goes through the cancellation dialog so
      // the refund is captured along with it.
      onCancelAll();
    } else if (newStatus === "Missed" || newStatus === "CNF & Cancelled" || newStatus === "User Cancelled") {
      // Show reason dialog for Missed and Cancelled statuses
      setStatusToConfirm(newStatus as BookingStatus);
      setShowReasonDialog(true);
    } else if (newStatus === "Requested" && currentStatus !== "Requested") {
      // Reverting to Requested
      setStatusToConfirm(newStatus as BookingStatus);
      setShowStatusConfirmDialog(true);
    } else {
      // For Booking Failed (Paid) and Booking Failed (Unpaid) - directly update without any dialog
      setStatusToConfirm(newStatus as BookingStatus);
      statusUpdateMutation.mutate({ status: newStatus as BookingStatus, reason: "", handler: "" });
      setStatusToConfirm(null);
    }
  };

  const handleReasonConfirm = (reason: string, handler?: string) => {
    if (statusToConfirm) {
      statusUpdateMutation.mutate({ status: statusToConfirm, reason, handler });
      setShowReasonDialog(false);
      setStatusToConfirm(null);
    }
  };

  const handleBookedDetailsSuccess = (savedHandler?: string) => {
    // Update the status to Booked or Failed (Paid) after record is saved
    if (statusToConfirm) {
      statusUpdateMutation.mutate({ status: statusToConfirm, handler: savedHandler });
    }
    setShowBookedDetailsDialog(false);
    setStatusToConfirm(null);
  };

  const handleConfirmStatusUpdate = () => {
    if (statusToConfirm) {
      statusUpdateMutation.mutate({ status: statusToConfirm, reason: "", handler: "" });
    }
  };

  // Get first booking for reference
  const firstBooking = bookings[0];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-1.5">
        <Label className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
          Update Group Booking Status:
        </Label>
        <Select
          value={currentStatus === "Mixed" ? undefined : currentStatus}
          onValueChange={handleStatusSelect}
          disabled={statusUpdateMutation.isPending}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={currentStatus === "Mixed" ? "Mixed Status" : "Update status"} />
          </SelectTrigger>
          <SelectContent>
            {ALL_BOOKING_STATUSES.filter((statusOption) => {
              // If Requested - show: Requested, Booked (CNF), Booked (WL), Booking Failed (Paid), Booking Failed (Unpaid), Missed, User Cancelled
              if (currentStatus === "Requested") {
                return ["Requested", "Booked", "Booked (WL)", "Booking Failed (Paid)", "Booking Failed (Unpaid)", "Missed", "User Cancelled"].includes(statusOption);
              }

              // If Booked (CNF/WL) - show: Booked (CNF), Booked (WL), Requested, CNF & Cancelled
              if (isBookedStatus(currentStatus)) {
                return ["Booked", "Booked (WL)", "Requested", "CNF & Cancelled"].includes(statusOption);
              }

              // If CNF & Cancelled - show: CNF & Cancelled, Requested
              if (currentStatus === "CNF & Cancelled") {
                return ["CNF & Cancelled", "Requested"].includes(statusOption);
              }

              // If Booking Failed (Unpaid), Missed, User Cancelled - show: current status and Requested
              if (["Booking Failed (Unpaid)", "Missed", "User Cancelled"].includes(currentStatus)) {
                return [currentStatus, "Requested"].includes(statusOption);
              }

              // If Booking Failed (Paid) - show: current status and Requested
              if (currentStatus === "Booking Failed (Paid)") {
                return [currentStatus, "Requested"].includes(statusOption);
              }

              // For Mixed status, show all options
              return true;
            }).map((statusOption) => (
              <SelectItem
                key={statusOption}
                value={statusOption}
                hideIndicator
                className="data-[state=checked]:bg-primary/15 data-[state=checked]:focus:bg-primary/25"
              >
                {getBookingStatusLabel(statusOption)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Status Confirmation Dialog */}
      <AlertDialog open={showStatusConfirmDialog} onOpenChange={setShowStatusConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Status Change</AlertDialogTitle>
            <AlertDialogDescription>
              {statusToConfirm === "Requested" && currentStatus !== "Requested" ? (
                <>
                  Are you sure you want to revert to &quot;Requested&quot; status for all {bookings.length} bookings in this group?
                  <span className="block mt-2 font-medium text-amber-600 dark:text-amber-500">
                    This will clear the status reason, handler, and booked details (if any), returning all bookings to pending state.
                  </span>
                </>
              ) : (
                <>
                  Are you sure you want to change the status to &quot;{statusToConfirm}&quot; for all {bookings.length} bookings in this group?
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setStatusToConfirm(null); setShowStatusConfirmDialog(false); }}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmStatusUpdate}
              disabled={statusUpdateMutation.isPending}
            >
              {statusUpdateMutation.isPending ? "Updating..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Status Reason Dialog */}
      <StatusReasonDialog
        open={showReasonDialog}
        onOpenChange={setShowReasonDialog}
        status={statusToConfirm || "Missed"}
        bookingDetails={`Group of ${bookings.length} bookings`}
        onConfirm={handleReasonConfirm}
        isLoading={statusUpdateMutation.isPending}
      />

      {/* Booked Details Dialog */}
      <Dialog open={showBookedDetailsDialog} onOpenChange={setShowBookedDetailsDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{statusToConfirm === "Booking Failed (Paid)" ? "Add Payment Details" : "Add Booked Details"}</DialogTitle>
          </DialogHeader>
          <BookingRecordForm 
            bookingId={firstBooking.id} 
            onClose={() => setShowBookedDetailsDialog(false)}
            onSave={handleBookedDetailsSuccess}
            hideWrapper={true}
            isGroupMode={true}
            groupBookings={bookings}
            groupId={groupId}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

