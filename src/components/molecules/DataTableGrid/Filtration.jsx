
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger
} from "@/components/ui/sheet";
import { ListFilter, RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import Button from "../../atoms/Button/Button";
import DatePicker from "../../atoms/DatePicker/DatePicker";
import Input from "../../atoms/InputField/Input";
import DropdownSelect from "../Dropdown/SelectDropdown";
import { useLabels } from "../../../lib/labels";

const FilterPanel = ({ onSearch, onReset, labels: labelOverrides = {}, statusOptions }) => {
    const labels = { ...useLabels(), ...labelOverrides };
    const [filters, setFilters] = useState({
        name: "",
        email: "",
        status: "",
    });

    const handleReset = () => {
        setFilters({ name: "", email: "", status: "" });
        if (onReset) onReset();
    };

    const handleSearch = () => {
        if (onSearch) onSearch(filters);
    };

    const status = statusOptions ?? [
        { name: 'Active', statusColor: 'text-green-500' },
        { name: 'Vacation', statusColor: 'text-yellow-400' },
        { name: 'Left', statusColor: 'text-red-500' },
        { name: 'Other Leave', statusColor: 'text-red-500' },
    ];

    const [selectedDate, setSelectedDate] = useState(new Date());

    return (
        <Sheet modal={false}>
            <SheetTrigger asChild>
                <Button
                    variant="outline"
                    className="ml-auto sm:ml-0"
                    leftIcon={<ListFilter aria-hidden="true" size={20} />}
                >
                    {labels.filters}
                </Button>
            </SheetTrigger>

            <SheetContent
                side="right"
                className="p-0 flex flex-col w-xs sm:w-sm bg-white border-l-0"
            >
                {/* Header */}
                <SheetTitle className="text-lg bg-primary text-white px-6 py-4 font-semibold">{labels.filterRecords}</SheetTitle>

                {/* Body */}
                <div className="flex-1 px-6 py-4 overflow-y-auto space-y-4">
                    <Input
                        label={labels.name}
                        type="text"
                        value={filters.name}
                        onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                        placeholder={labels.namePlaceholder}
                        variant="default"
                        size="default"
                    />

                    <Input
                        label={labels.email}
                        type="email"
                        value={filters.email}
                        onChange={(e) => setFilters({ ...filters, email: e.target.value })}
                        placeholder={labels.emailPlaceholder}
                        variant="default"
                        size="default"
                    />

                    <DropdownSelect
                        label={labels.status}
                        items={status}
                        variant="statusIndicator"
                        placeholder={labels.statusPlaceholder}
                        searchable={true}
                        showPlaceholderIcon={true}
                        placeholderIcon={<Search className="size-5 text-gray-400" />}
                        value={filters.status}
                        onChange={(selected) => {
                            setFilters({ ...filters, status: selected.name });
                        }}
                    />

                    <DatePicker label={labels.date} date={selectedDate} onDateChange={setSelectedDate} />
                </div>

                {/* Footer Buttons */}
                <div className="w-full px-6 py-4 border-t border-gray-200 bg-white flex gap-3">
                    <Button
                        size="sm"
                        className="w-1/2"
                        onClick={handleSearch}
                        leftIcon={<Search aria-hidden="true" size={20} />}
                    >
                        {labels.search}
                    </Button>

                    <Button
                        size="sm"
                        variant="outline"
                        className="w-1/2"
                        onClick={handleReset}
                        leftIcon={<RotateCcw aria-hidden="true" size={20} />}
                    >
                        {labels.reset}
                    </Button>
                </div>

            </SheetContent>
        </Sheet>
    );
};

export default FilterPanel;
