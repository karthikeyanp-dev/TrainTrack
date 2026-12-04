"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Calendar,
  Plus,
  Users,
  Settings,
  Search,
  Home,
  TrendingUp,
  CreditCard,
  Briefcase,
  Moon,
  Sun,
  Keyboard,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Check } from "lucide-react";
import { PALETTES } from "@/components/theme/palettes";
import { usePalette } from "@/components/theme/palette-provider";

interface CommandPaletteProps {
  bookings?: { id: string; source: string; destination: string; userName: string }[];
}

export function CommandPalette({ bookings = [] }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();
  const { palette, setPalette } = usePalette();

  // Toggle command palette with keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, []);

  // Filter bookings for search
  const recentBookings = bookings.slice(0, 5);

  return (
    <>
      {/* Keyboard shortcut hint */}
      <button
        onClick={() => setOpen(true)}
        className="hidden h-control items-center gap-2 rounded-md border bg-muted/50 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="text-xs">Search</span>
        <kbd className="pointer-events-none hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandGroup heading="Navigation">
            <CommandItem
              onSelect={() => runCommand(() => router.push("/"))}
            >
              <Home className="mr-2 h-4 w-4" />
              Go to Bookings
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/dashboard"))}
            >
              <Home className="mr-2 h-4 w-4" />
              Go to Dashboard
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/accounts"))}
            >
              <Users className="mr-2 h-4 w-4" />
              Manage Accounts
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/suggestions"))}
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Smart Suggestions
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Actions">
            <CommandItem
              onSelect={() => runCommand(() => router.push("/bookings/new"))}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create New Booking
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/accounts"))}
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Add IRCTC Account
            </CommandItem>
          </CommandGroup>

          {recentBookings.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Recent Bookings">
                {recentBookings.map((booking) => (
                  <CommandItem
                    key={booking.id}
                    onSelect={() =>
                      runCommand(() => router.push(`/bookings/edit?id=${booking.id}`))
                    }
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {booking.source} → {booking.destination}
                    <span className="ml-2 text-muted-foreground text-xs">
                      ({booking.userName})
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}

          <CommandSeparator />

          <CommandGroup heading="Preferences">
            <CommandItem
              onSelect={() => {
                setTheme(resolvedTheme === "dark" ? "light" : "dark");
                setOpen(false);
              }}
            >
              {resolvedTheme === "dark" ? (
                <Sun className="mr-2 h-4 w-4" />
              ) : (
                <Moon className="mr-2 h-4 w-4" />
              )}
              Toggle Light/Dark
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Color Theme">
            {PALETTES.map((p) => {
              const swatch = resolvedTheme === "dark" ? p.swatch.dark : p.swatch.light;
              return (
                <CommandItem
                  key={p.id}
                  onSelect={() => runCommand(() => setPalette(p.id))}
                >
                  <span
                    aria-hidden
                    className="mr-2 shrink-0 rounded-full border border-border"
                    style={{
                      width: 14,
                      height: 14,
                      background: `linear-gradient(135deg, ${swatch.primary} 50%, ${swatch.accent} 50%)`,
                    }}
                  />
                  {p.name}
                  {palette === p.id && (
                    <Check className="ml-auto h-4 w-4 text-primary" />
                  )}
                </CommandItem>
              );
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Help">
            <CommandItem disabled>
              <Keyboard className="mr-2 h-4 w-4" />
              Press <kbd className="mx-1 px-1 rounded bg-muted text-xs">⌘K</kbd> to open
              Command Palette
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
