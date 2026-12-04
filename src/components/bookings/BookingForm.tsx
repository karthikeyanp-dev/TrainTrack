
"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowRightLeft, CalendarIcon, Loader2, UserPlus, Users, X, Train, MapPin, CalendarDays, Ticket, User, MessageSquare, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { addBooking, updateBookingById } from "@/lib/firestoreClient";
import { DobInput } from "./DobInput";
import { generateDobForAge, getAgeFromDob, isValidPassengerAge, parseDobInput, parseStoredDob, toDobInput, toStoredDob } from "@/lib/dob";
import type { BookingFormData, Passenger, PassengerGender, TrainClass, BookingType } from "@/types/booking";
import { ALL_TRAIN_CLASSES, ALL_PASSENGER_GENDERS, ALL_BOOKING_TYPES } from "@/types/booking";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

const passengerSchema = z.object({
  name: z.string().min(2, { message: "Passenger name must be at least 2 characters." }),
  age: z.union([
    z.string().min(1).pipe(z.coerce.number().min(1, "Age must be at least 1.").max(150, { message: "Age must be 150 or less."})),
    z.literal(""),
    z.literal(undefined)
  ]).optional(),
  // Held as the field text (DD-MM-YYYY); saved as YYYY-MM-DD.
  dob: z.string().optional()
    .refine(value => !value || parseDobInput(value) !== null, { message: "Enter a valid date as dd-mm-yyyy." }),
  gender: z.enum(ALL_PASSENGER_GENDERS, { errorMap: () => ({ message: "Gender is required." }) }).optional().or(z.literal(undefined)),
  berthRequired: z.boolean().optional(),
  // Stable passenger id (set once a passenger of the booking has been cancelled).
  // Carried through the form untouched so cancellations keep pointing at the
  // right passenger after an edit.
  pid: z.string().optional(),
});

const bookingFormSchema = z.object({
  bookingType: z.enum(ALL_BOOKING_TYPES, { required_error: "Booking type is required." }),
  source: z.string().min(2, { message: "Source must be at least 2 characters." }),
  destination: z.string().min(2, { message: "Destination must be at least 2 characters." }),
  journeyDate: z.date({ required_error: "Journey date is required." }),
  userName: z.string().min(2, { message: "User name must be at least 2 characters." }),
  passengers: z.array(passengerSchema).min(1, { message: "At least one passenger is required." })
    .refine(passengers => passengers.every(p => p.name && p.age !== undefined && p.age !== "" && p.gender), {
      message: "All passenger details (name, age, gender) must be filled if a passenger entry is added.",
    }),
  bookingDate: z.date({ required_error: "Booking date is required." }),
  classType: z.enum(ALL_TRAIN_CLASSES, { required_error: "Train class is required." }),
  trainPreference: z.string().optional(),
  upgradePreferred: z.boolean().optional(),
  remarks: z.string().optional(),
});

type FormValues = z.infer<typeof bookingFormSchema>;

/**
 * Age and DOB text a saved passenger starts with. A passenger without a DOB gets
 * one generated from the age. On a copy (a new request) the saved DOB wins and
 * the age is brought up to date, as a birthday may have passed since.
 */
function getInitialAgeAndDob(passenger: Partial<Passenger>, isCopy: boolean): { age: any; dob: string } {
  const age = passenger.age !== undefined ? String(passenger.age) : undefined;
  const savedDob = parseStoredDob(passenger.dob);
  if (savedDob) {
    const currentAge = getAgeFromDob(savedDob);
    return {
      age: isCopy && isValidPassengerAge(currentAge) ? String(currentAge) : age,
      dob: toDobInput(savedDob),
    };
  }
  const numericAge = Number(age);
  return { age, dob: isValidPassengerAge(numericAge) ? toDobInput(generateDobForAge(numericAge)) : "" };
}

interface BookingFormProps {
  initialData?: BookingFormData & { journeyDateObj?: Date; bookingDateObj?: Date; passengers?: Partial<Passenger>[] };
  bookingId?: string;
  /** `pid`s of passengers already cancelled on this ticket; their rows cannot be removed. */
  cancelledPassengerPids?: string[];
}

export function BookingForm({ initialData, bookingId, cancelledPassengerPids = [] }: BookingFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [journeyDatePopoverOpen, setJourneyDatePopoverOpen] = useState(false);
  const [bookingDatePopoverOpen, setBookingDatePopoverOpen] = useState(false);
  const isEditMode = !!bookingId;

  const form = useForm<FormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: initialData
      ? {
          ...initialData,
          journeyDate: initialData.journeyDateObj,
          bookingDate: initialData.bookingDateObj,
          trainPreference: initialData.trainPreference || "",
          upgradePreferred: initialData.upgradePreferred || false,
          remarks: initialData.remarks || "",
          passengers: initialData.passengers?.map(p => ({
            name: p.name || "",
            ...getInitialAgeAndDob(p, !bookingId),
            gender: p.gender,
            berthRequired: p.berthRequired || false,
            ...(p.pid ? { pid: p.pid } : {}),
          })),
        }
      : {
          bookingType: "Tatkal",
          source: "",
          destination: "",
          userName: "",
          trainPreference: "",
          upgradePreferred: false,
          remarks: "",
          passengers: [{ name: "", age: undefined, dob: "", gender: undefined, berthRequired: false }],
        },
  });


  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "passengers",
  });

  const handleSwap = () => {
    const sourceValue = form.getValues("source");
    const destinationValue = form.getValues("destination");
    form.setValue("source", destinationValue);
    form.setValue("destination", sourceValue);
  };

  // Typing an age gives a matching date of birth. A date that already matches
  // (for example the passenger's real one) is kept.
  const syncDobWithAge = (index: number, ageText: string) => {
    const age = Number(ageText);
    const dobField = `passengers.${index}.dob` as const;
    const currentDob = parseDobInput(form.getValues(dobField) || "");
    if (currentDob && getAgeFromDob(currentDob) === age) return;
    form.setValue(dobField, isValidPassengerAge(age) ? toDobInput(generateDobForAge(age)) : "", {
      shouldDirty: true,
      shouldValidate: form.formState.isSubmitted,
    });
  };

  // Picking or typing a complete date of birth replaces the age.
  const syncAgeWithDob = (index: number, dobText: string) => {
    const dob = parseDobInput(dobText);
    if (!dob) return;
    // The age field holds text while editing; the schema converts it on submit.
    form.setValue(`passengers.${index}.age`, String(getAgeFromDob(dob)) as any, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true);

    const formDataForAction: BookingFormData = {
      bookingType: values.bookingType,
      source: values.source,
      destination: values.destination,
      journeyDate: format(values.journeyDate, "yyyy-MM-dd"),
      bookingDate: format(values.bookingDate, "yyyy-MM-dd"),
      userName: values.userName,
      classType: values.classType as TrainClass,
      passengers: values.passengers
        .filter(p => p.name && p.age !== undefined && p.age !== "" && p.gender)
        .map(p => {
          const dob = p.dob ? parseDobInput(p.dob) : null;
          return {
            name: p.name!,
            age: Number(p.age!),
            gender: p.gender!,
            ...(dob && { dob: toStoredDob(dob) }),
            ...(p.berthRequired && { berthRequired: p.berthRequired }),
            ...(p.pid && { pid: p.pid }),
          };
        }) as Passenger[],
       ...(values.trainPreference && values.trainPreference.trim() !== "" && { trainPreference: values.trainPreference }),
       upgradePreferred: !!values.upgradePreferred,
       ...(values.remarks && values.remarks.trim() !== "" && { remarks: values.remarks }),

    };

    if (formDataForAction.passengers.length === 0) {
        form.setError("passengers", { type: "manual", message: "At least one complete passenger entry is required."});
        setIsSubmitting(false);
        return;
    }
    
    const result = isEditMode && bookingId
      ? await updateBookingById(bookingId, formDataForAction)
      : await addBooking(formDataForAction);

    if (result.success && result.booking) {
      toast({
        title: isEditMode ? "Booking Updated!" : "Booking Request Added!",
        description: `Request for ${result.booking.userName} from ${result.booking.source} to ${result.booking.destination} ${isEditMode ? 'updated' : 'saved'}.`,
      });
      router.push("/");
    } else {
      const errorMessage = result.error || "An unexpected error occurred. Please try again.";
      toast({
        title: `Error ${isEditMode ? 'Updating' : 'Adding'} Booking`,
        description: errorMessage,
        variant: "destructive",
      });
    }
    setIsSubmitting(false);
  }

  return (
    <Form {...form}>
      <motion.form 
        onSubmit={form.handleSubmit(onSubmit)} 
        className="space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {form.formState.errors.root?.serverError && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-lg border border-destructive/20 bg-destructive/10 p-3"
          >
            <FormMessage className="text-destructive" />
          </motion.div>
        )}

        {/* Booking Type Selection */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <FormField
            control={form.control}
            name="bookingType"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="flex items-center gap-2 text-body-sm font-semibold">
                  <Ticket className="h-4 w-4 text-primary" />
                  Booking Type
                </FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-wrap gap-3"
                  >
                    {ALL_BOOKING_TYPES.map((type) => (
                       <FormItem
                          key={type}
                          className="flex items-center space-x-0 space-y-0 rounded-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
                       >
                          <FormControl>
                            <RadioGroupItem value={type} className="sr-only peer" id={`type-${type}`} />
                          </FormControl>
                          <FormLabel 
                            htmlFor={`type-${type}`}
                            className={cn(
                              "flex h-control min-h-touch sm:min-h-0 items-center gap-2 rounded-md border px-4 text-body-sm font-medium cursor-pointer transition-colors",
                              field.value === type
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border-strong bg-background hover:bg-accent"
                            )}
                          >
                            {type === "Tatkal" && <Sparkles className="h-4 w-4" />}
                            {type}
                          </FormLabel>
                        </FormItem>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </motion.div>
        
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
            <FormField
              control={form.control}
              name="source"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Source</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., TEN"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleSwap}
              className="self-center rounded-md border-border-strong hover:border-primary/50 hover:bg-primary/10 md:mt-6"
              aria-label="Swap source and destination"
            >
              <ArrowRightLeft className="h-4 w-4" />
            </Button>
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Destination
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., MS"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>

        {/* Dates Section */}
        <motion.div 
          className="grid gap-4 md:grid-cols-2 md:gap-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <FormField
            control={form.control}
            name="journeyDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  Date of Journey
                </FormLabel>
                <Popover open={journeyDatePopoverOpen} onOpenChange={setJourneyDatePopoverOpen}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                        setJourneyDatePopoverOpen(false);
                      }}
                      disabled={(date) => date < new Date(new Date().setHours(0,0,0,0)) && !isEditMode }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {field.value && (
                  <p className="text-caption text-muted-foreground">{format(field.value, "EEEE")}</p>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="bookingDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 text-primary" />
                  Date to be Booked By
                </FormLabel>
                <Popover open={bookingDatePopoverOpen} onOpenChange={setBookingDatePopoverOpen}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                        setBookingDatePopoverOpen(false);
                      }}
                      disabled={(date) => date < new Date(new Date().setHours(0,0,0,0)) && !isEditMode}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {field.value && (
                  <p className="text-caption text-muted-foreground">{format(field.value, "EEEE")}</p>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
        </motion.div>

        {/* Class & User Section */}
        <motion.div
          className="grid gap-4 md:grid-cols-2 md:gap-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
        <FormField
          control={form.control}
          name="classType"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                <Train className="h-4 w-4 text-primary" />
                Train Class
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a class" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {ALL_TRAIN_CLASSES.map((classOption) => (
                    <SelectItem key={classOption} value={classOption}>
                      {classOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="userName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                Requested by
              </FormLabel>
              <FormControl>
                <Input placeholder="e.g., Rajesh" {...field} value={field.value || ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        </motion.div>

        {/* Passenger Details Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <FormLabel className="flex items-center gap-2 mb-4 text-body font-semibold">
            <Users className="h-5 w-5 text-primary" /> 
            Passenger Details
          </FormLabel>
          {fields.map((item, index) => {
            const isCancelledPassenger = !!item.pid && cancelledPassengerPids.includes(item.pid);
            return (
            <div key={item.id} className="space-y-4 p-4 mb-4 border border-border-strong rounded-lg relative bg-secondary/40">
              {(isCancelledPassenger || (fields.length > 1 && !isCancelledPassenger)) && (
                <div className="flex items-center gap-2">
                  {isCancelledPassenger && (
                    <span
                      className="inline-flex items-center rounded-sm border border-orange-500/30 bg-orange-500/15 px-2 py-0.5 text-caption font-semibold text-orange-700 dark:text-orange-300"
                      title="This passenger was cancelled. Undo the cancellation on the booking to remove them."
                    >
                      Cancelled
                    </span>
                  )}
                  {fields.length > 1 && !isCancelledPassenger && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => remove(index)}
                      className="ml-auto text-destructive hover:bg-destructive/10"
                      aria-label="Remove passenger"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}
              {/* Name, then age beside date of birth; one row on wider screens. */}
              <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_5rem_11rem] gap-x-3 gap-y-4 md:gap-x-4 items-start">
                <FormField
                  control={form.control}
                  name={`passengers.${index}.name`}
                  render={({ field }) => (
                    <FormItem className="col-span-2 md:col-span-1">
                      <FormLabel>Passenger Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Full Name" {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`passengers.${index}.age`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          placeholder="30"
                          {...field}
                          value={field.value ?? ''}
                          onChange={e => {
                            const value = e.target.value;
                            if (value === '' || /^[0-9]*$/.test(value)) {
                                field.onChange(value);
                                syncDobWithAge(index, value);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`passengers.${index}.dob`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Birth</FormLabel>
                      <FormControl>
                        <DobInput
                          name={field.name}
                          ref={field.ref}
                          onBlur={field.onBlur}
                          value={field.value ?? ''}
                          onValueChange={value => {
                            field.onChange(value);
                            syncAgeWithDob(index, value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`passengers.${index}.gender`}
                  render={({ field }) => (
                    <FormItem className="col-span-2 md:col-span-3">
                      <FormLabel>Gender</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value ?? undefined}
                          className="flex flex-wrap items-center gap-2 pt-1"
                        >
                          {ALL_PASSENGER_GENDERS.map((gender) => (
                            <FormItem
                              key={gender}
                              className="flex items-center space-x-0 space-y-0 rounded-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
                            >
                              <FormControl>
                                <RadioGroupItem value={gender} id={`${field.name}-${gender}`} className="sr-only" />
                              </FormControl>
                              <FormLabel
                                htmlFor={`${field.name}-${gender}`}
                                className={cn(
                                  "flex h-control min-h-touch sm:min-h-0 items-center rounded-md border px-3 text-body-sm cursor-pointer transition-colors",
                                  field.value === gender
                                    ? "border-primary bg-primary/10 font-medium text-primary"
                                    : "border-border-strong bg-background font-normal hover:bg-accent"
                                )}
                              >
                                {gender === 'M' ? 'Male' : gender === 'F' ? 'Female' : 'Other'}
                              </FormLabel>
                            </FormItem>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Berth Required Checkbox - Show only for children aged 5-11 */}
              {(() => {
                const ageValue = form.watch(`passengers.${index}.age`);
                const age = ageValue ? Number(ageValue) : 0;
                const showBerthCheckbox = age >= 5 && age <= 11;
                
                return showBerthCheckbox ? (
                  <FormField
                    control={form.control}
                    name={`passengers.${index}.berthRequired`}
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 mt-3 rounded-lg border border-border bg-muted/40 p-3">
                        <FormControl>
                          <input
                            type="checkbox"
                            checked={field.value || false}
                            onChange={(e) => field.onChange(e.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-border-strong accent-primary"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-body-sm font-normal cursor-pointer">
                            Berth Required (Child Passenger)
                          </FormLabel>
                          <p className="text-caption text-muted-foreground">
                            Check if a separate berth is needed for this child
                          </p>
                        </div>
                      </FormItem>
                    )}
                  />
                ) : null;
              })()}
            </div>
            );
          })}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const newIndex = fields.length;
              append({ name: "", age: "", dob: "", gender: undefined, berthRequired: false });
              // Explicitly reset the field to clear any stale state
              setTimeout(() => {
                form.setValue(`passengers.${newIndex}.name`, "", { shouldValidate: false });
                form.setValue(`passengers.${newIndex}.age`, "", { shouldValidate: false });
                form.setValue(`passengers.${newIndex}.dob`, "", { shouldValidate: false });
                form.setValue(`passengers.${newIndex}.gender`, undefined, { shouldValidate: false });
                form.setValue(`passengers.${newIndex}.berthRequired`, false, { shouldValidate: false });
              }, 0);
            }}
            className="mt-2 w-full sm:w-auto"
          >
            <UserPlus className="h-4 w-4" /> Add Passenger
          </Button>
           {form.formState.errors.passengers && typeof form.formState.errors.passengers.message === 'string' && (
            <FormMessage className="mt-2">
              {form.formState.errors.passengers.message}
            </FormMessage>
          )}
           {form.formState.errors.passengers?.root && (
             <FormMessage className="mt-2">
                {form.formState.errors.passengers.root.message}
             </FormMessage>
           )}
        </motion.div>
        <Separator />

        <div className="space-y-4 rounded-lg border border-border-strong bg-secondary/40 p-4">
        <FormField
          control={form.control}
          name="trainPreference"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Train Preference (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Any express, specific train number" {...field} value={field.value || ''} />
              </FormControl>
              {/* <FormDescription>
                Specify any preferred train names or numbers.
              </FormDescription> */}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="upgradePreferred"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between gap-4 rounded-md border border-border bg-card px-4 py-3">
              <div className="space-y-0.5">
                <FormLabel className="cursor-pointer text-body-sm">Upgrade Preferred</FormLabel>
                {/* <FormDescription>
                  Check if an upgrade is preferred if available.
                </FormDescription> */}
              </div>
              <FormControl>
                <input
                  type="checkbox"
                  checked={field.value || false}
                  onChange={(e) => field.onChange(e.target.checked)}
                  className="h-5 w-5 shrink-0 rounded-sm border-border-strong accent-primary"
                />
              </FormControl>
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Remarks (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="e.g., Morning, after 6 PM, around noon" {...field} value={field.value || ''} />
              </FormControl>
              {/* <FormDescription>
                Specify any additional notes or preferences.
              </FormDescription> */}
              <FormMessage />
            </FormItem>
          )}
        />
        </div>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSubmitting ? (isEditMode ? "Updating..." : "Saving Request...") : (isEditMode ? "Update Booking" : "Save Booking Request")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="w-full sm:w-auto"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </motion.form>
    </Form>
  );
}

    