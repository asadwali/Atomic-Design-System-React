import { parseDate } from "chrono-node";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label"

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useEffect, useId, useState } from "react";
import { useLabels } from "@/lib/labels";

function formatDate(date, locale) {
    if (!date) {
        return "";
    }

    return date.toLocaleDateString(locale, {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

/**
 * Single-date picker with natural-language text entry (parsed by chrono-node,
 * which understands English phrases) and a calendar popover.
 * All text comes from props / LabelsProvider; `locale` (BCP 47, e.g. "de-DE")
 * controls how the chosen date is displayed.
 */
const DatePicker = ({
    date,
    onDateChange,
    label,
    placeholder,
    calendarButtonLabel,
    locale = "en-US",
    id,
}) => {
    const labels = useLabels();
    const generatedId = useId();
    const inputId = id || generatedId;
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(date ? formatDate(date, locale) : "");
    const [month, setMonth] = useState(date);

    useEffect(() => {
        if (date) {
            setValue(formatDate(date, locale));
            setMonth(date);
        }
    }, [date, locale]);

    return (
        <div className="flex flex-col gap-2">
            {label && (
                <Label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
                    {label}
                </Label>
            )}
            <div className="relative">

                <Input
                    id={inputId}
                    value={value}
                    placeholder={placeholder ?? labels.datePlaceholder}
                    className="bg-white pr-10"
                    onChange={(e) => {
                        setValue(e.target.value);
                        const parsedDate = parseDate(e.target.value);
                        if (parsedDate) {
                            onDateChange(parsedDate);
                            setMonth(parsedDate);
                        }
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "ArrowDown") {
                            e.preventDefault();
                            setOpen(true);
                        }
                    }}
                />
                <Popover
                    open={open}
                    onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            className="cursor-pointer absolute top-1.5 right-2 size-6"
                        >
                            <CalendarIcon aria-hidden="true" className="size-4 " />
                            <span className="sr-only">{calendarButtonLabel ?? labels.selectDate}</span>
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent
                        aria-label={calendarButtonLabel ?? labels.selectDate}
                        align="end"
                        className="bg-white shadow-lg border border-gray-200 rounded-md p-0 w-full"
                    >
                        <Calendar
                            mode="single"
                            selected={date}
                            captionLayout="dropdown"
                            month={month}
                            fromYear={2000}
                            toYear={2030}
                            onMonthChange={setMonth}
                            onSelect={(selectedDate) => {
                                onDateChange(selectedDate);
                                setValue(formatDate(selectedDate, locale));
                                setOpen(false);
                            }}
                        />
                    </PopoverContent>
                </Popover>
            </div>
        </div>
    );
};

export default DatePicker;