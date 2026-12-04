"use client";

import React, { useId, useState } from "react";
import type { Handler } from "@/types/handler";
import { getHandlerOutstanding, type HandlerStats } from "@/lib/handlersClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Edit3,
  Trash2,
  Plus,
  History,
  Ticket,
  Calendar,
  ChevronDown,
  Receipt,
  AlertCircle,
  CheckCircle2,
  ArrowDownRight,
  Clock,
  Wallet,
  ListChecks,
} from "lucide-react";

export interface HandlerCardProps {
  handler: Handler;
  stats?: HandlerStats;
  onEdit: (handler: Handler) => void;
  onDelete: (handlerId: string) => void;
  onAddPayment: (handler: Handler) => void;
  onViewHistory: (handler: Handler) => void;
  onViewBookings: (handler: Handler) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "H";
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_SURFACE = "bg-primary text-primary-foreground ring-1 ring-primary/20";

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
    if (isNaN(d.getTime())) return dateStr;
    return format(d, "dd MMM yyyy");
  } catch {
    return dateStr;
  }
}

export function HandlerCard({
  handler,
  stats,
  onEdit,
  onDelete,
  onAddPayment,
  onViewHistory,
  onViewBookings,
}: HandlerCardProps) {
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState(false);
  const cardId = useId();
  const reduceMotion = useReducedMotion();

  const outstanding = getHandlerOutstanding(
    stats?.paymentTotals,
    handler.settledAmount,
    handler.initialPendingAmount,
    handler.naAmount
  );

  const isDue = outstanding > 0.001;
  const isCredit = outstanding < -0.001;
  const isSettled = !isDue && !isCredit;

  const totalBookingsPaid = stats?.paymentTotals.total ?? 0;
  const upiPaid = stats?.paymentTotals.upi ?? 0;
  const walletPaid = stats?.paymentTotals.wallet ?? 0;
  const othersPaid = stats?.paymentTotals.others ?? 0;
  const commissionPaid = stats?.paymentTotals.commission ?? 0;

  const paymentCount = handler.payments?.length ?? 0;
  const initials = getInitials(handler.name);

  return (
    <TooltipProvider delayDuration={200}>
      <Card
        role="article"
        aria-labelledby={`${cardId}-name`}
        className="relative min-w-0 overflow-hidden p-4 transition-shadow duration-200 hover:shadow-elevation-2 focus-within:border-border-strong motion-reduce:transition-none sm:p-5"
      >
        {/* Top Header: Avatar + Identity + Status Pill + Action Buttons */}
        <div className="-mx-4 -mt-4 mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border bg-secondary/60 px-4 py-4 sm:-mx-5 sm:-mt-5 sm:px-5">
          <div className="flex min-w-0 flex-[1_1_150px] items-center gap-3">
            {/* Avatar with initials */}
            <div className="relative shrink-0">
              <div
                className={cn(
                  "flex h-control-lg w-control-lg items-center justify-center rounded-lg text-body-sm font-semibold select-none",
                  AVATAR_SURFACE
                )}
              >
                {initials}
              </div>
              <span
                className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-success ring-2 ring-secondary"
                title="Active Handler"
              />
            </div>

            {/* Name & Role */}
            <div className="min-w-0">
              <h3
                id={`${cardId}-name`}
                className="truncate text-heading-3 text-foreground"
                title={handler.name}
              >
                {handler.name}
              </h3>
              <p className="truncate text-caption text-muted-foreground">Booking Handler</p>
            </div>
          </div>

          {/* Right Header: Status Badge & Edit/Delete Icons */}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {isDue && (
              <Badge
                variant="outline"
                className="flex items-center gap-1 rounded-sm border-rose-500/25 bg-rose-500/10 px-2 py-1 text-caption font-semibold text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="h-3 w-3" />
                <span>Due</span>
              </Badge>
            )}
            {isCredit && (
              <Badge
                variant="outline"
                className="flex items-center gap-1 rounded-sm border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-caption font-semibold text-emerald-700 dark:text-emerald-300"
              >
                <ArrowDownRight className="h-3 w-3" />
                <span>Credit</span>
              </Badge>
            )}
            {isSettled && (
              <Badge
                variant="outline"
                className="flex items-center gap-1 rounded-sm border-border-strong bg-card px-2 py-1 text-caption font-semibold text-secondary-foreground"
              >
                <CheckCircle2 className="h-3 w-3 text-success" />
                <span>Settled</span>
              </Badge>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-0.5 border-l border-border pl-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-control-sm w-control-sm rounded-md text-muted-foreground hover:text-primary motion-reduce:transition-none"
                    onClick={() => onEdit(handler)}
                    aria-label={`Edit ${handler.name}`}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Edit Handler</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-control-sm w-control-sm rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive motion-reduce:transition-none"
                    onClick={() => onDelete(handler.id)}
                    aria-label={`Delete ${handler.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Delete Handler</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Hero Balance Banner */}
        <div
          className={cn(
            "mb-4 rounded-lg border border-border border-l-[3px] p-3.5",
            isDue && "border-l-destructive bg-destructive/5",
            isCredit && "border-l-success bg-success/5",
            isSettled && "border-l-border-strong bg-secondary/60"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-[1_1_180px]">
              <span className="mb-1 block text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                Outstanding Balance
              </span>
              <span
                className={cn(
                  "block break-all font-mono text-heading-2 tracking-tight tabular-nums",
                  isDue && "text-destructive",
                  isCredit && "text-success",
                  isSettled && "text-foreground"
                )}
              >
                {formatCurrency(Math.abs(outstanding))}
              </span>
              <span className="mt-0.5 block text-caption font-medium text-secondary-foreground">
                {isDue ? "payable to handler" : isCredit ? "advance credit" : "all settled"}
              </span>
              {(handler.initialPendingAmount ?? 0) !== 0 && (
                <p className="mt-1 text-caption text-muted-foreground">
                  Includes {formatCurrency(handler.initialPendingAmount ?? 0)} opening balance
                </p>
              )}
              <button
                type="button"
                onClick={() => onViewBookings(handler)}
                className="mt-2 inline-flex items-center gap-1 rounded-sm text-caption font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                title="View the bookings behind this balance"
              >
                <ListChecks className="h-3 w-3" />
                <span>View booking breakdown</span>
              </button>
            </div>

            {/* Quick Action: Settle / Pay */}
            <Button
              size="sm"
              className="ml-auto h-control-sm shrink-0 gap-1.5 rounded-md px-3 text-caption font-semibold motion-reduce:transition-none"
              onClick={() => onAddPayment(handler)}
              title="Record a settlement or NA deduction"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Settle / Pay</span>
            </Button>
          </div>
        </div>

        {/* Key Metrics Grid (2 Columns) */}
        <div className="mb-4 grid grid-cols-2 gap-3">
          {/* Total Bookings */}
          <div className="min-w-0 rounded-lg border border-border bg-secondary/50 p-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-caption text-secondary-foreground">
              <Ticket className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="font-medium">Bookings</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="text-heading-3 tabular-nums text-foreground">
                {stats?.bookingCount ?? 0}
              </span>
              <span className="text-caption text-muted-foreground">since Jan &apos;26</span>
            </div>
          </div>

          {/* Last Activity */}
          <div className="min-w-0 rounded-lg border border-border bg-secondary/50 p-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-caption text-secondary-foreground">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="font-medium">Last Booked on</span>
            </div>
            <div className="text-body-sm font-semibold text-foreground">
              {formatDate(stats?.lastAssignedDate)}
            </div>
          </div>
        </div>

        {/* Expandable Payment Breakdown */}
        <div className="mb-4 overflow-hidden rounded-lg border border-border bg-card">
          <button
            type="button"
            onClick={() => setIsBreakdownExpanded((v) => !v)}
            aria-expanded={isBreakdownExpanded}
            aria-controls={isBreakdownExpanded ? `${cardId}-breakdown` : undefined}
            className="flex min-h-control-lg w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2.5 text-caption text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none"
          >
            <span className="flex items-center gap-1.5">
              <Receipt className="h-4 w-4 shrink-0 text-primary" />
              <span className="font-semibold">Total Bookings Paid</span>
            </span>
            <span className="ml-auto flex min-w-0 items-center gap-2">
              <span className="break-all font-mono font-semibold tabular-nums text-foreground">
                {formatCurrency(totalBookingsPaid)}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                  isBreakdownExpanded && "rotate-180"
                )}
              />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {isBreakdownExpanded && (
              <motion.div
                id={`${cardId}-breakdown`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.2 }}
                className="overflow-hidden border-t border-border"
              >
                <div className="space-y-3 p-3 text-caption">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="min-w-0 rounded-lg border border-border bg-secondary/50 p-2.5">
                      <span className="mb-1 block text-caption text-muted-foreground">UPI</span>
                      <span className="break-all font-mono font-semibold tabular-nums text-foreground">
                        {formatCurrency(upiPaid)}
                      </span>
                    </div>
                    <div className="min-w-0 rounded-lg border border-border bg-secondary/50 p-2.5">
                      <span className="mb-1 flex items-center gap-1 text-caption text-muted-foreground">
                        <Wallet className="h-3 w-3 shrink-0" />
                        Wallet
                      </span>
                      <span className="break-all font-mono font-semibold tabular-nums text-foreground">
                        {formatCurrency(walletPaid)}
                      </span>
                    </div>
                  </div>

                  {othersPaid > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-secondary/50 p-2.5">
                      <span className="text-caption text-muted-foreground">Others</span>
                      <span className="break-all font-mono font-semibold tabular-nums text-foreground">
                        {formatCurrency(othersPaid)}
                      </span>
                    </div>
                  )}

                  {commissionPaid > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-caption text-muted-foreground">
                      <span>Commissions Included</span>
                      <span className="break-all font-mono font-semibold tabular-nums text-success">
                        {formatCurrency(commissionPaid)}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Card Footer: Last Settlement & History Button */}
        <div className="-mx-4 -mb-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-border bg-secondary/60 px-4 py-3 text-caption sm:-mx-5 sm:-mb-5 sm:px-5">
          <div className="flex items-center gap-1.5 text-caption text-secondary-foreground">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>
              Settled:{" "}
              <strong className="font-medium text-foreground">
                {handler.lastSettledDate ? formatDate(handler.lastSettledDate) : "Never"}
              </strong>
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onViewHistory(handler)}
            className="ml-auto h-control-sm shrink-0 gap-1.5 rounded-md px-2 text-caption font-semibold text-primary hover:bg-primary/10 hover:text-primary motion-reduce:transition-none"
            title="View payment & deduction history"
          >
            <History className="h-3.5 w-3.5" />
            <span>
              {paymentCount} Payment{paymentCount === 1 ? "" : "s"}
            </span>
          </Button>
        </div>

      </Card>
    </TooltipProvider>
  );
}
