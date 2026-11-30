"use client";

import * as React from "react";
import { format, subYears } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { getDobBounds, maskDobInput, parseDobInput, toDobInput } from "@/lib/dob";
import { cn } from "@/lib/utils";

interface DobInputProps extends Omit<React.ComponentProps<"input">, "value" | "onChange"> {
  /** The field text, `DD-MM-YYYY` once complete. */
  value: string;
  onValueChange: (value: string) => void;
}

/**
 * Date of birth field: type or paste the date, or pick it from a calendar with
 * month and year drop-downs.
 */
export const DobInput = React.forwardRef<HTMLInputElement, DobInputProps>(
  ({ value, onValueChange, onBlur, className, ...props }, ref) => {
    const [open, setOpen] = React.useState(false);
    const { minDob, maxDob } = getDobBounds();
    const selected = parseDobInput(value) ?? undefined;

    return (
      <div className="relative">
        <Input
          {...props}
          ref={ref}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="dd-mm-yyyy"
          value={value}
          onChange={(e) => onValueChange(maskDobInput(e.target.value))}
          onBlur={(e) => {
            // Pad a hand-edited date such as 4-3-1991.
            const date = parseDobInput(value);
            if (date && toDobInput(date) !== value) onValueChange(toDobInput(date));
            onBlur?.(e);
          }}
          className={cn("pr-9", className)}
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0.5 top-1/2 h-8 w-8 -translate-y-1/2 text-muted-foreground"
              aria-label="Pick date of birth"
            >
              <CalendarIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="single"
              selected={selected}
              defaultMonth={selected ?? subYears(maxDob, 29)}
              onSelect={(date) => {
                // Clicking the selected day again passes undefined: keep it.
                if (date) onValueChange(toDobInput(date));
                setOpen(false);
              }}
              captionLayout="dropdown-buttons"
              fromDate={minDob}
              toDate={maxDob}
              formatters={{ formatMonthCaption: (month) => format(month, "MMM") }}
              classNames={{
                caption_dropdowns: "flex items-center gap-1.5",
                dropdown:
                  "h-7 cursor-pointer rounded-md border border-input bg-popover px-1 text-sm text-popover-foreground focus:outline-none focus:ring-2 focus:ring-ring",
                // The selects are shown directly, so the overlay labels are not needed.
                caption_label: "hidden",
                vhidden: "sr-only",
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
    );
  }
);
DobInput.displayName = "DobInput";
