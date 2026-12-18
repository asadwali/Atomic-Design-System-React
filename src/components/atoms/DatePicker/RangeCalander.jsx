import { forwardRef, useEffect, useState } from "react"
import {
    endOfDay,
    endOfMonth,
    endOfWeek,
    endOfYear,
    startOfDay,
    startOfMonth,
    startOfWeek,
    startOfYear,
    subDays,
} from "date-fns";
import { formatInTimeZone, toDate } from "date-fns-tz";
import { CalendarIcon } from "lucide-react";
// import { DateRange } from "react-day-picker";
import { cva } from "class-variance-authority";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useLabels } from "@/lib/labels";

const ENGLISH_MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

const multiSelectVariants = cva(
    "flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium text-foreground ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    {
        variants: {
            variant: {
                default: "bg-primary text-primary-foreground hover:bg-primary/90",
                destructive:
                    "bg-destructive text-destructive-foreground hover:bg-destructive/90",
                outline:
                    "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
                secondary:
                    "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                ghost: "hover:bg-accent hover:text-accent-foreground text-background",
                link: "text-primary underline-offset-4 hover:underline text-background",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
);

export const CalendarDatePicker = forwardRef(
    (
        {
            id = "calendar-date-picker",
            className,
            date,
            closeOnSelect = false,
            numberOfMonths = 2,
            yearsRange = 10,
            onDateSelect,
            variant,
            locale,
            labels: labelOverrides,
            ...props
        },
        ref
    ) => {
        const baseLabels = useLabels();
        const labels = { ...baseLabels, ...labelOverrides, presets: { ...baseLabels.presets, ...(labelOverrides?.presets || {}) } };
        // Month names follow the date-fns `locale` when one is given.
        const months = locale?.localize
            ? ENGLISH_MONTHS.map((_, i) => locale.localize.month(i, { width: "wide" }))
            : ENGLISH_MONTHS;
        const [isPopoverOpen, setIsPopoverOpen] = useState(false);
        const [selectedRange, setSelectedRange] = useState(
            numberOfMonths === 2 ? "thisYear" : "today"
        );
        const [monthFrom, setMonthFrom] = useState(date?.from);
        const [yearFrom, setYearFrom] = useState(date?.from?.getFullYear());
        const [monthTo, setMonthTo] = useState(
            numberOfMonths === 2 ? date?.to : date?.from
        );
        const [yearTo, setYearTo] = useState(
            numberOfMonths === 2 ? date?.to?.getFullYear() : date?.from?.getFullYear()
        );
        const [highlightedPart, setHighlightedPart] = useState(null);

        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

        const handleClose = () => setIsPopoverOpen(false);

        const handleTogglePopover = () => setIsPopoverOpen((prev) => !prev);

        const selectDateRange = (from, to, range) => {
            const startDate = startOfDay(toDate(from, { timeZone }));
            const endDate =
                numberOfMonths === 2 ? endOfDay(toDate(to, { timeZone })) : startDate;
            onDateSelect({ from: startDate, to: endDate });
            setSelectedRange(range);
            setMonthFrom(from);
            setYearFrom(from.getFullYear());
            setMonthTo(to);
            setYearTo(to.getFullYear());
            closeOnSelect && setIsPopoverOpen(false);
        };

        const handleDateSelect = (range) => {
            if (range) {
                let from = startOfDay(toDate(range.from, { timeZone }));
                let to = range.to ? endOfDay(toDate(range.to, { timeZone })) : from;
                if (numberOfMonths === 1) {
                    if (range.from !== date.from) {
                        to = from;
                    } else {
                        from = startOfDay(toDate(range.to, { timeZone }));
                    }
                }
                onDateSelect({ from, to });
                setMonthFrom(from);
                setYearFrom(from.getFullYear());
                setMonthTo(to);
                setYearTo(to.getFullYear());
            }
            setSelectedRange(null);
        };

        const handleMonthChange = (newMonthIndex, part) => {
            setSelectedRange(null);
            if (part === "from") {
                if (yearFrom !== undefined) {
                    if (newMonthIndex < 0 || newMonthIndex > yearsRange + 1) return;
                    const newMonth = new Date(yearFrom, newMonthIndex, 1);
                    const from =
                        numberOfMonths === 2
                            ? startOfMonth(toDate(newMonth, { timeZone }))
                            : date?.from
                                ? new Date(
                                    date.from.getFullYear(),
                                    newMonth.getMonth(),
                                    date.from.getDate()
                                )
                                : newMonth;
                    const to =
                        numberOfMonths === 2
                            ? date.to
                                ? endOfDay(toDate(date.to, { timeZone }))
                                : endOfMonth(toDate(newMonth, { timeZone }))
                            : from;
                    if (from <= to) {
                        onDateSelect({ from, to });
                        setMonthFrom(newMonth);
                        setMonthTo(date.to);
                    }
                }
            } else {
                if (yearTo !== undefined) {
                    if (newMonthIndex < 0 || newMonthIndex > yearsRange + 1) return;
                    const newMonth = new Date(yearTo, newMonthIndex, 1);
                    const from = date.from
                        ? startOfDay(toDate(date.from, { timeZone }))
                        : startOfMonth(toDate(newMonth, { timeZone }));
                    const to =
                        numberOfMonths === 2
                            ? endOfMonth(toDate(newMonth, { timeZone }))
                            : from;
                    if (from <= to) {
                        onDateSelect({ from, to });
                        setMonthTo(newMonth);
                        setMonthFrom(date.from);
                    }
                }
            }
        };

        const handleYearChange = (newYear, part) => {
            setSelectedRange(null);
            if (part === "from") {
                if (years.includes(newYear)) {
                    const newMonth = monthFrom
                        ? new Date(newYear, monthFrom ? monthFrom.getMonth() : 0, 1)
                        : new Date(newYear, 0, 1);
                    const from =
                        numberOfMonths === 2
                            ? startOfMonth(toDate(newMonth, { timeZone }))
                            : date.from
                                ? new Date(newYear, newMonth.getMonth(), date.from.getDate())
                                : newMonth;
                    const to =
                        numberOfMonths === 2
                            ? date.to
                                ? endOfDay(toDate(date.to, { timeZone }))
                                : endOfMonth(toDate(newMonth, { timeZone }))
                            : from;
                    if (from <= to) {
                        onDateSelect({ from, to });
                        setYearFrom(newYear);
                        setMonthFrom(newMonth);
                        setYearTo(date.to?.getFullYear());
                        setMonthTo(date.to);
                    }
                }
            } else {
                if (years.includes(newYear)) {
                    const newMonth = monthTo
                        ? new Date(newYear, monthTo.getMonth(), 1)
                        : new Date(newYear, 0, 1);
                    const from = date.from
                        ? startOfDay(toDate(date.from, { timeZone }))
                        : startOfMonth(toDate(newMonth, { timeZone }));
                    const to =
                        numberOfMonths === 2
                            ? endOfMonth(toDate(newMonth, { timeZone }))
                            : from;
                    if (from <= to) {
                        onDateSelect({ from, to });
                        setYearTo(newYear);
                        setMonthTo(newMonth);
                        setYearFrom(date.from?.getFullYear());
                        setMonthFrom(date.from);
                    }
                }
            }
        };

        const today = new Date();

        const years = Array.from(
            { length: yearsRange + 1 },
            (_, i) => today.getFullYear() - yearsRange / 2 + i
        );

        const dateRanges = [
            { key: "today", start: today, end: today },
            { key: "yesterday", start: subDays(today, 1), end: subDays(today, 1) },
            {
                key: "thisWeek",
                start: startOfWeek(today, { weekStartsOn: 1 }),
                end: endOfWeek(today, { weekStartsOn: 1 }),
            },
            {
                key: "lastWeek",
                start: subDays(startOfWeek(today, { weekStartsOn: 1 }), 7),
                end: subDays(endOfWeek(today, { weekStartsOn: 1 }), 7),
            },
            { key: "last7Days", start: subDays(today, 6), end: today },
            {
                key: "thisMonth",
                start: startOfMonth(today),
                end: endOfMonth(today),
            },
            {
                key: "lastMonth",
                start: startOfMonth(subDays(today, today.getDate())),
                end: endOfMonth(subDays(today, today.getDate())),
            },
            { key: "thisYear", start: startOfYear(today), end: endOfYear(today) },
            {
                key: "lastYear",
                start: startOfYear(subDays(today, 365)),
                end: endOfYear(subDays(today, 365)),
            },
        ];

        const handleMouseOver = (part) => {
            setHighlightedPart(part);
        };

        const handleMouseLeave = () => {
            setHighlightedPart(null);
        };

        const handleWheel = (event, part) => {
            event.preventDefault();
            setSelectedRange(null);
            if (highlightedPart === "firstDay") {
                const newDate = new Date(date.from);
                const increment = event.deltaY > 0 ? -1 : 1;
                newDate.setDate(newDate.getDate() + increment);
                if (newDate <= date.to) {
                    numberOfMonths === 2
                        ? onDateSelect({ from: newDate, to: new Date(date.to) })
                        : onDateSelect({ from: newDate, to: newDate });
                    setMonthFrom(newDate);
                } else if (newDate > date.to && numberOfMonths === 1) {
                    onDateSelect({ from: newDate, to: newDate });
                    setMonthFrom(newDate);
                }
            } else if (highlightedPart === "firstMonth") {
                const currentMonth = monthFrom ? monthFrom.getMonth() : 0;
                const newMonthIndex = currentMonth + (event.deltaY > 0 ? -1 : 1);
                handleMonthChange(newMonthIndex, "from");
            } else if (highlightedPart === "firstYear" && yearFrom !== undefined) {
                const newYear = yearFrom + (event.deltaY > 0 ? -1 : 1);
                handleYearChange(newYear, "from");
            } else if (highlightedPart === "secondDay") {
                const newDate = new Date(date.to);
                const increment = event.deltaY > 0 ? -1 : 1;
                newDate.setDate(newDate.getDate() + increment);
                if (newDate >= date.from) {
                    onDateSelect({ from: new Date(date.from), to: newDate });
                    setMonthTo(newDate);
                }
            } else if (highlightedPart === "secondMonth") {
                const currentMonth = monthTo ? monthTo.getMonth() : 0;
                const newMonthIndex = currentMonth + (event.deltaY > 0 ? -1 : 1);
                handleMonthChange(newMonthIndex, "to");
            } else if (highlightedPart === "secondYear" && yearTo !== undefined) {
                const newYear = yearTo + (event.deltaY > 0 ? -1 : 1);
                handleYearChange(newYear, "to");
            }
        };

        useEffect(() => {
            const firstDayElement = document.getElementById(`firstDay-${id}`);
            const firstMonthElement = document.getElementById(`firstMonth-${id}`);
            const firstYearElement = document.getElementById(`firstYear-${id}`);
            const secondDayElement = document.getElementById(`secondDay-${id}`);
            const secondMonthElement = document.getElementById(`secondMonth-${id}`);
            const secondYearElement = document.getElementById(`secondYear-${id}`);

            const elements = [
                firstDayElement,
                firstMonthElement,
                firstYearElement,
                secondDayElement,
                secondMonthElement,
                secondYearElement,
            ];

            const addPassiveEventListener = (element) => {
                if (element) {
                    element.addEventListener(
                        "wheel",
                        handleWheel,
                        {
                            passive: false,
                        }
                    );
                }
            };

            elements.forEach(addPassiveEventListener);

            return () => {
                elements.forEach((element) => {
                    if (element) {
                        element.removeEventListener(
                            "wheel",
                            handleWheel
                        );
                    }
                });
            };
        }, [highlightedPart, date]);

        const formatWithTz = (date, fmt) =>
            formatInTimeZone(date, timeZone, fmt, locale ? { locale } : undefined);
        return (
            <>
                <style>
                    {`
            .date-part {
              touch-action: none;
            }
          `}
                </style>
                <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            id="date"
                            ref={ref}
                            {...props}
                            className={cn(
                                "w-auto",
                                multiSelectVariants({ variant, className })
                            )}
                            onClick={handleTogglePopover}
                            suppressHydrationWarning
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            <span>
                                {date?.from ? (
                                    date.to ? (
                                        <>
                                            <span
                                                id={`firstDay-${id}`}
                                                className={cn(
                                                    "date-part",
                                                    highlightedPart === "firstDay" &&
                                                    "underline font-bold"
                                                )}
                                                onMouseOver={() => handleMouseOver("firstDay")}
                                                onMouseLeave={handleMouseLeave}
                                            >
                                                {formatWithTz(date.from, "dd")}
                                            </span>{" "}
                                            <span
                                                id={`firstMonth-${id}`}
                                                className={cn(
                                                    "date-part",
                                                    highlightedPart === "firstMonth" &&
                                                    "underline font-bold"
                                                )}
                                                onMouseOver={() => handleMouseOver("firstMonth")}
                                                onMouseLeave={handleMouseLeave}
                                            >
                                                {formatWithTz(date.from, "LLL")}
                                            </span>
                                            ,{" "}
                                            <span
                                                id={`firstYear-${id}`}
                                                className={cn(
                                                    "date-part",
                                                    highlightedPart === "firstYear" &&
                                                    "underline font-bold"
                                                )}
                                                onMouseOver={() => handleMouseOver("firstYear")}
                                                onMouseLeave={handleMouseLeave}
                                            >
                                                {formatWithTz(date.from, "y")}
                                            </span>
                                            {numberOfMonths === 2 && (
                                                <>
                                                    {" - "}
                                                    <span
                                                        id={`secondDay-${id}`}
                                                        className={cn(
                                                            "date-part",
                                                            highlightedPart === "secondDay" &&
                                                            "underline font-bold"
                                                        )}
                                                        onMouseOver={() => handleMouseOver("secondDay")}
                                                        onMouseLeave={handleMouseLeave}
                                                    >
                                                        {formatWithTz(date.to, "dd")}
                                                    </span>{" "}
                                                    <span
                                                        id={`secondMonth-${id}`}
                                                        className={cn(
                                                            "date-part",
                                                            highlightedPart === "secondMonth" &&
                                                            "underline font-bold"
                                                        )}
                                                        onMouseOver={() => handleMouseOver("secondMonth")}
                                                        onMouseLeave={handleMouseLeave}
                                                    >
                                                        {formatWithTz(date.to, "LLL")}
                                                    </span>
                                                    ,{" "}
                                                    <span
                                                        id={`secondYear-${id}`}
                                                        className={cn(
                                                            "date-part",
                                                            highlightedPart === "secondYear" &&
                                                            "underline font-bold"
                                                        )}
                                                        onMouseOver={() => handleMouseOver("secondYear")}
                                                        onMouseLeave={handleMouseLeave}
                                                    >
                                                        {formatWithTz(date.to, "y")}
                                                    </span>
                                                </>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <span
                                                id="day"
                                                className={cn(
                                                    "date-part",
                                                    highlightedPart === "day" && "underline font-bold"
                                                )}
                                                onMouseOver={() => handleMouseOver("day")}
                                                onMouseLeave={handleMouseLeave}
                                            >
                                                {formatWithTz(date.from, "dd")}
                                            </span>{" "}
                                            <span
                                                id="month"
                                                className={cn(
                                                    "date-part",
                                                    highlightedPart === "month" && "underline font-bold"
                                                )}
                                                onMouseOver={() => handleMouseOver("month")}
                                                onMouseLeave={handleMouseLeave}
                                            >
                                                {formatWithTz(date.from, "LLL")}
                                            </span>
                                            ,{" "}
                                            <span
                                                id="year"
                                                className={cn(
                                                    "date-part",
                                                    highlightedPart === "year" && "underline font-bold"
                                                )}
                                                onMouseOver={() => handleMouseOver("year")}
                                                onMouseLeave={handleMouseLeave}
                                            >
                                                {formatWithTz(date.from, "y")}
                                            </span>
                                        </>
                                    )
                                ) : (
                                    <span>Pick a date</span>
                                )}
                            </span>
                        </Button>
                    </PopoverTrigger>
                    {isPopoverOpen && (
                        <PopoverContent
                            className={cn(
                                "w-auto bg-white rounded-lg shadow-lg p-2 z-50", // bg + styling
                                "border border-gray-200", // optional border
                                "p-3"
                            )}
                            align="center"
                            avoidCollisions={false}
                            onInteractOutside={handleClose}
                            onEscapeKeyDown={handleClose}
                        // style={{
                        //     maxHeight: "var(--radix-popover-content-available-height)",
                        //     overflowY: "auto",
                        // }}
                        >
                            <div className="flex">
                                {numberOfMonths === 2 && (
                                    <div className="hidden md:flex flex-col gap-1 pr-4 text-left border-r border-foreground/10">
                                        {dateRanges.map(({ key, start, end }) => (
                                            <Button
                                                key={key}
                                                variant="ghost"
                                                size="sm"
                                                className={cn(
                                                    "justify-start hover:bg-primary/90 hover:text-background",
                                                    selectedRange === key &&
                                                    "bg-primary text-background hover:bg-primary/90 hover:text-background"
                                                )}
                                                onClick={() => {
                                                    selectDateRange(start, end, key);
                                                    setMonthFrom(start);
                                                    setYearFrom(start.getFullYear());
                                                    setMonthTo(end);
                                                    setYearTo(end.getFullYear());
                                                }}
                                            >
                                                {labels.presets[key]}
                                            </Button>
                                        ))}
                                    </div>
                                )}
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-4">
                                        <div className="flex gap-2 ml-3">
                                            <Select
                                                onValueChange={(value) => {
                                                    handleMonthChange(Number(value), "from");
                                                    setSelectedRange(null);
                                                }}
                                                value={
                                                    monthFrom ? String(monthFrom.getMonth()) : undefined
                                                }
                                            >
                                                <SelectTrigger className="hidden sm:flex w-[122px] focus:ring-0 focus:ring-offset-0 font-medium hover:bg-accent hover:text-accent-foreground">
                                                    <SelectValue placeholder={labels.month} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {months.map((month, idx) => (
                                                        <SelectItem key={idx} value={String(idx)} className="bg-white">
                                                            {month}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Select
                                                onValueChange={(value) => {
                                                    handleYearChange(Number(value), "from");
                                                    setSelectedRange(null);
                                                }}
                                                value={yearFrom ? yearFrom.toString() : undefined}
                                            >
                                                <SelectTrigger className="hidden sm:flex w-[122px] focus:ring-0 focus:ring-offset-0 font-medium hover:bg-accent hover:text-accent-foreground">
                                                    <SelectValue placeholder={labels.year} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {years.map((year, idx) => (
                                                        <SelectItem key={idx} value={year.toString()} className="bg-white">
                                                            {year}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        {numberOfMonths === 2 && (
                                            <div className="flex gap-2">
                                                <Select
                                                    onValueChange={(value) => {
                                                        handleMonthChange(Number(value), "to");
                                                        setSelectedRange(null);
                                                    }}
                                                    value={
                                                        monthTo ? String(monthTo.getMonth()) : undefined
                                                    }
                                                >
                                                    <SelectTrigger className="hidden sm:flex w-[122px] focus:ring-0 focus:ring-offset-0 font-medium hover:bg-accent hover:text-accent-foreground">
                                                        <SelectValue placeholder={labels.month} />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {months.map((month, idx) => (
                                                            <SelectItem key={idx} value={String(idx)} className="bg-white">
                                                                {month}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <Select
                                                    onValueChange={(value) => {
                                                        handleYearChange(Number(value), "to");
                                                        setSelectedRange(null);
                                                    }}
                                                    value={yearTo ? yearTo.toString() : undefined}
                                                >
                                                    <SelectTrigger className="hidden sm:flex w-[122px] focus:ring-0 focus:ring-offset-0 font-medium hover:bg-accent hover:text-accent-foreground">
                                                        <SelectValue placeholder={labels.year} />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {years.map((year, idx) => (
                                                            <SelectItem key={idx} value={year.toString()} className="bg-white">
                                                                {year}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex">
                                        <Calendar
                                            mode="range"
                                            defaultMonth={monthFrom}
                                            month={monthFrom}
                                            onMonthChange={setMonthFrom}
                                            selected={date}
                                            onSelect={handleDateSelect}
                                            numberOfMonths={numberOfMonths}
                                            showOutsideDays={false}
                                            className={className}
                                        />
                                    </div>
                                </div>
                            </div>
                        </PopoverContent>
                    )}
                </Popover>
            </>
        );
    }
);