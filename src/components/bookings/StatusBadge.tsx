"use client";

import { cn } from "@/lib/utils";
import { getStatusAppearance } from "./bookingAppearance";
import type { BookingStatus } from "@/types/booking";

interface StatusBadgeProps {
  status: BookingStatus;
  size?: "sm" | "md" | "lg";
  pulse?: boolean;
}

const sizeClasses = {
  sm: "px-2 py-0.5 text-xs gap-1",
  md: "px-2.5 py-1 text-sm gap-1.5",
  lg: "px-3 py-1.5 text-base gap-2",
};

const iconSizes = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

export function StatusBadge({ status, size = "md", pulse: forcePulse }: StatusBadgeProps) {
  const config = getStatusAppearance(status);
  const Icon = config.icon;
  const shouldPulse = forcePulse ?? config.pulse;

  return (
    <span
      className={cn(
        "inline-flex flex-row flex-nowrap items-center whitespace-nowrap rounded-sm border font-medium shadow-elevation-1 shrink-0",
        sizeClasses[size],
        config.className
      )}
    >
      <span className="relative flex shrink-0">
        <Icon className={iconSizes[size]} />
        {shouldPulse && (
          <span className="absolute inline-flex h-full w-full animate-ping opacity-20">
            <Icon className={iconSizes[size]} />
          </span>
        )}
      </span>
      <span className="whitespace-nowrap">{config.label}</span>
    </span>
  );
}
