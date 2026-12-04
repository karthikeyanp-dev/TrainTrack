import type { ElementType } from "react";
import type { BookingStatus } from "@/types/booking";
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  UserX,
  Hourglass,
  Info,
} from "lucide-react";

/**
 * Canonical booking appearance. Status and category hues are palette-invariant:
 * they must stay identical in every color theme and in light/dark mode.
 */

export interface StatusAppearance {
  icon: ElementType;
  label: string;
  className: string;
  /** Ring color used by filter chips so chips and card badges read as one system. */
  ring: string;
  /** Background for the count pill inside an active chip. */
  count: string;
  pulse: boolean;
}

export const STATUS_APPEARANCE: Record<BookingStatus, StatusAppearance> = {
  Requested: {
    icon: Clock,
    label: "Requested",
    className: "bg-blue-600 text-white border-blue-700",
    ring: "ring-blue-600/25",
    count: "bg-white/20",
    pulse: true,
  },
  Booked: {
    icon: CheckCircle2,
    label: "Booked (CNF)",
    className: "bg-emerald-600 text-white border-emerald-700",
    ring: "ring-emerald-600/25",
    count: "bg-white/20",
    pulse: false,
  },
  "Booked (WL)": {
    icon: Hourglass,
    label: "Booked (WL)",
    className: "bg-teal-600 text-white border-teal-700",
    ring: "ring-teal-600/25",
    count: "bg-white/20",
    pulse: false,
  },
  Missed: {
    icon: AlertTriangle,
    label: "Missed",
    className: "bg-amber-500 text-black border-amber-600",
    ring: "ring-amber-500/25",
    count: "bg-black/10",
    pulse: false,
  },
  "Booking Failed (Unpaid)": {
    icon: XCircle,
    label: "Failed",
    className: "bg-rose-600 text-white border-rose-700",
    ring: "ring-rose-600/25",
    count: "bg-white/20",
    pulse: false,
  },
  "Booking Failed (Paid)": {
    icon: XCircle,
    label: "Failed (Paid)",
    className: "bg-rose-600 text-white border-rose-700",
    ring: "ring-rose-600/25",
    count: "bg-white/20",
    pulse: false,
  },
  "User Cancelled": {
    icon: UserX,
    label: "Cancelled",
    className: "bg-orange-500 text-white border-orange-600",
    ring: "ring-orange-500/25",
    count: "bg-white/20",
    pulse: false,
  },
  "CNF & Cancelled": {
    icon: UserX,
    label: "CNF & Cancelled",
    className: "bg-purple-600 text-white border-purple-700",
    ring: "ring-purple-600/25",
    count: "bg-white/20",
    pulse: false,
  },
};

const UNKNOWN_STATUS_APPEARANCE: StatusAppearance = {
  icon: Info,
  label: "",
  className: "bg-slate-500 text-white border-slate-600",
  ring: "ring-slate-500/25",
  count: "bg-white/20",
  pulse: false,
};

export function getStatusAppearance(status: BookingStatus): StatusAppearance {
  const appearance = STATUS_APPEARANCE[status];
  if (appearance) return appearance;
  return { ...UNKNOWN_STATUS_APPEARANCE, label: status };
}

export interface StatusSummaryTone {
  /** Status count color on neutral card surfaces. */
  text: string;
  /** Status icon color on always-dark surfaces such as the dashboard hero. */
  onDark: string;
  /** Tinted icon chip background on always-dark surfaces. */
  onDarkChip: string;
}

const STATUS_SUMMARY_TONE: Partial<Record<BookingStatus, StatusSummaryTone>> = {
  Requested: {
    text: "text-blue-600 dark:text-blue-400",
    onDark: "text-blue-400",
    onDarkChip: "bg-blue-500/10",
  },
  Booked: {
    text: "text-emerald-600 dark:text-emerald-400",
    onDark: "text-emerald-400",
    onDarkChip: "bg-emerald-500/10",
  },
  "Booked (WL)": {
    text: "text-teal-600 dark:text-teal-400",
    onDark: "text-teal-400",
    onDarkChip: "bg-teal-500/10",
  },
  Missed: {
    text: "text-amber-600 dark:text-amber-400",
    onDark: "text-amber-400",
    onDarkChip: "bg-amber-500/10",
  },
  "Booking Failed (Unpaid)": {
    text: "text-rose-600 dark:text-rose-400",
    onDark: "text-rose-400",
    onDarkChip: "bg-rose-500/10",
  },
  "Booking Failed (Paid)": {
    text: "text-rose-600 dark:text-rose-400",
    onDark: "text-rose-400",
    onDarkChip: "bg-rose-500/10",
  },
  "User Cancelled": {
    text: "text-orange-600 dark:text-orange-400",
    onDark: "text-orange-400",
    onDarkChip: "bg-orange-500/10",
  },
  "CNF & Cancelled": {
    text: "text-purple-600 dark:text-purple-400",
    onDark: "text-purple-400",
    onDarkChip: "bg-purple-500/10",
  },
};

const UNKNOWN_SUMMARY_TONE: StatusSummaryTone = {
  text: "text-muted-foreground",
  onDark: "text-white/60",
  onDarkChip: "bg-white/10",
};

/** Canonical status tones for aggregate summaries that render counts instead of badges. */
export function getStatusSummaryTone(status: BookingStatus): StatusSummaryTone {
  return STATUS_SUMMARY_TONE[status] ?? UNKNOWN_SUMMARY_TONE;
}

export type BookingCategory = "general" | "tatkal-sl" | "tatkal-ac";

const GENERAL_BOOKING_TYPES = ["General", "Regular"];
const SLEEPER_CLASSES = ["SL", "UR", "2S"];

export function getBookingCategory(bookingType: string, classType: string): BookingCategory {
  if (GENERAL_BOOKING_TYPES.includes(String(bookingType))) return "general";
  if (SLEEPER_CLASSES.includes(classType)) return "tatkal-sl";
  return "tatkal-ac";
}

/** "G" for General/Regular, "T" for Tatkal. */
export function getTypeChar(bookingType: string): string {
  return GENERAL_BOOKING_TYPES.includes(String(bookingType)) ? "G" : "T";
}

export function getCompactClassDisplay(classType: string): string {
  const classMap: Record<string, string> = {
    "CC (Veg)": "CC-V",
    "CC (Non Veg)": "CC-NV",
    "CC (No Food)": "CC-NF",
    CC: "CC",
  };
  return classMap[classType] || classType;
}

/** Class-code color (3A purple, 2A sky, SL emerald, 2S lime, 1A rose, 3E teal, EC orange, CC cyan, UR slate). */
export function getClassColorClass(classType: string): string {
  if (classType.startsWith("3A")) return "text-purple-600 dark:text-purple-400";
  if (classType.startsWith("2A")) return "text-sky-600 dark:text-sky-400";
  if (classType === "SL") return "text-emerald-600 dark:text-emerald-400";
  if (classType === "2S") return "text-lime-600 dark:text-lime-400";
  if (classType.startsWith("1A")) return "text-rose-600 dark:text-rose-400";
  if (classType.startsWith("3E")) return "text-teal-600 dark:text-teal-400";
  if (classType.startsWith("EC")) return "text-orange-600 dark:text-orange-400";
  if (classType.startsWith("CC")) return "text-cyan-600 dark:text-cyan-400";
  if (classType === "UR") return "text-slate-600 dark:text-slate-400";
  return "text-foreground";
}

/** Type letter color: General amber, Tatkal SL green, Tatkal AC blue. */
export function getTypeColorClass(bookingType: string, classType: string): string {
  switch (getBookingCategory(bookingType, classType)) {
    case "general":
      return "text-amber-700 dark:text-amber-400";
    case "tatkal-sl":
      return "text-emerald-600 dark:text-emerald-400";
    default:
      return "text-blue-600 dark:text-blue-400";
  }
}

/** Border/background for the G/T-class badge container. */
export function getBadgeContainerClasses(bookingType: string, classType: string): string {
  switch (getBookingCategory(bookingType, classType)) {
    case "general":
      return "border-amber-500/30 bg-amber-500/10 dark:bg-amber-950/20";
    case "tatkal-sl":
      return "border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-950/20";
    default:
      return "border-blue-500/30 bg-blue-500/10 dark:bg-blue-950/20";
  }
}

/** Whole-card tint used for quick category recognition. */
export function getCardBackgroundClasses(bookingType: string, classType: string): string {
  switch (getBookingCategory(bookingType, classType)) {
    case "general":
      return "border bg-amber-50/80 border-amber-300 dark:bg-amber-950/30 dark:border-amber-700/50";
    case "tatkal-sl":
      return "border bg-green-50/80 border-green-300 dark:bg-green-950/30 dark:border-green-700/50";
    default:
      return "border bg-blue-50/80 border-blue-300 dark:bg-blue-950/30 dark:border-blue-700/50";
  }
}

/** Section heading accent for the booking-type groups in the bookings view. */
export function getCategoryHeadingClass(category: BookingCategory): string {
  switch (category) {
    case "general":
      return "text-amber-700 dark:text-amber-400";
    case "tatkal-sl":
      return "text-emerald-600 dark:text-emerald-400";
    default:
      return "text-blue-600 dark:text-blue-400";
  }
}
