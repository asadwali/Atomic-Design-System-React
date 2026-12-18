import { cn } from "@/lib/utils";
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";



import Pagination from "../Pagination/Pagination";
import FilterPanel from "./Filtration";
import { useLabels } from "../../../lib/labels";

const defaultGetRowId = (row) => row.id || row.email || JSON.stringify(row);

/**
 * Feature-rich data grid built on TanStack Table.
 *
 * Client mode (default): pass every row in `data`; filtering, sorting and
 * pagination happen in the browser. Only suitable for small, fully loaded sets.
 *
 * Server mode (`serverSide`, or the individual `manual*` flags): pass only the
 * current page in `data` and the total in `rowCount`. The grid does no
 * filtering / sorting / slicing itself and reports every change through
 * `onPaginationChange`, `onGlobalFilterChange`, `onSortingChange` and
 * `onFilterPanelSearch` so you can query the server.
 */
const DataTableGrid = ({
    title,
    description,
    columns,
    data = [],
    filterColumnKey = [],
    showFilterInput = true,
    showFilteration = true,
    stripedRows = false,
    enableRowPinning = false,
    leftpinnedColumnCount = 0,
    rightPinnedColumnCount = 0,
    topPinnedRowCount = 0,
    bottomPinnedRowCount = 0,
    serverSide = false,
    manualPagination = serverSide,
    manualFiltering = serverSide,
    manualSorting = serverSide,
    rowCount,
    pageSize: initialPageSize = 10,
    pageSizeOptions = [5, 10, 25, 50, 75, 100],
    onPaginationChange,
    onGlobalFilterChange,
    onSortingChange,
    onFilterPanelSearch,
    loading = false,
    emptyMessage,
    getRowId: getRowIdProp = defaultGetRowId,
    labels: labelOverrides = {},
}) => {
    const labels = { ...useLabels(), ...labelOverrides };
    // TanStack needs string ids; accept numbers too.
    const getRowId = (row, index) => String(getRowIdProp(row, index));
    const pageSizeLabelId = useId();
    const [sorting, setSorting] = useState([])
    const [columnFilters, setColumnFilters] = useState([])
    const [columnVisibility, setColumnVisibility] = useState({})
    const [rowSelection, setRowSelection] = useState({})
    const [globalFilter, setGlobalFilter] = useState("")
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: initialPageSize })

    // slice(-0) would return the whole array, so guard zero counts explicitly.
    const topPinnedIds = topPinnedRowCount > 0
        ? data.slice(0, topPinnedRowCount).map((r) => getRowId(r))
        : [];
    const bottomPinnedIds = bottomPinnedRowCount > 0
        ? data.slice(-bottomPinnedRowCount).map((r) => getRowId(r))
        : [];
    const rowPinning = { top: topPinnedIds, bottom: bottomPinnedIds };

    const updatePagination = (updater) => {
        setPagination((prev) => {
            const next = typeof updater === "function" ? updater(prev) : updater;
            if (next.pageIndex !== prev.pageIndex || next.pageSize !== prev.pageSize) {
                onPaginationChange?.(next);
            }
            return next;
        });
    };

    const updateGlobalFilter = (value) => {
        setGlobalFilter(value);
        onGlobalFilterChange?.(value);
        updatePagination((prev) => ({ ...prev, pageIndex: 0 }));
    };

    const table = useReactTable({
        data,
        columns,
        enableRowPinning,
        manualPagination,
        manualFiltering,
        manualSorting,
        ...(manualPagination && rowCount != null ? { rowCount } : {}),
        globalFilterFn: (row, columnId, filterValue) => {
            return String(row.getValue(columnId))
                .toLowerCase()
                .includes(String(filterValue).toLowerCase())
        },
        onGlobalFilterChange: updateGlobalFilter,
        onSortingChange: (updater) => {
            setSorting((prev) => {
                const next = typeof updater === "function" ? updater(prev) : updater;
                onSortingChange?.(next);
                return next;
            });
        },
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: updatePagination,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
            rowPinning,
            globalFilter,
            pagination,
        },
        getRowId,
        getCoreRowModel: getCoreRowModel(),
        ...(manualFiltering ? {} : { getFilteredRowModel: getFilteredRowModel() }),
        ...(manualSorting ? {} : { getSortedRowModel: getSortedRowModel() }),
        ...(manualPagination ? {} : { getPaginationRowModel: getPaginationRowModel() }),
        filterFns: {
            multi: (row, _, value) => {
                return filterColumnKey.some(key => {
                    const cellValue = row.getValue(key)
                    return String(cellValue || "")
                        .toLowerCase()
                        .includes(String(value).toLowerCase())
                })
            }
        }
    })

    const page = pagination.pageIndex + 1;
    const handlePageChange = (newPage) => table.setPageIndex(newPage - 1);
    const totalPages = Math.max(1, table.getPageCount());
    const visibleColumnCount = table.getVisibleLeafColumns().length || 1;
    const bodyRows = table
        .getRowModel()
        .rows.filter(
            (row) =>
                !rowPinning.top.includes(row.id) &&
                !rowPinning.bottom.includes(row.id)
        );

    const getPinnedStyle = (colIndex) => {
        let headerGroups = table.getHeaderGroups()[0].headers;
        const totalCols = headerGroups.length;

        // LEFT pinning
        if (colIndex < leftpinnedColumnCount) {
            let leftOffset = 0;
            for (let i = 0; i < colIndex; i++) {
                leftOffset += headerGroups[i].getSize();
            }
            const currentWidth = headerGroups[colIndex].getSize();

            return {
                position: 'sticky',
                left: `${leftOffset}px`,
                width: `${currentWidth}px`,
                minWidth: `${currentWidth}px`,
                maxWidth: `${currentWidth}px`,
                background: 'white',
                zIndex: 3,
            };
        }

        // RIGHT pinning
        if (colIndex >= totalCols - rightPinnedColumnCount) {
            let rightOffset = 0;
            for (let i = totalCols - 1; i > colIndex; i--) {
                rightOffset += headerGroups[i].getSize();
            }
            const currentWidth = headerGroups[colIndex].getSize();

            return {
                position: 'sticky',
                right: `${rightOffset}px`,
                width: `${currentWidth}px`,
                minWidth: `${currentWidth}px`,
                maxWidth: `${currentWidth}px`,
                background: 'white',
                zIndex: 3,
            };
        }

        return {};
    };





    return (
        <div className="w-full bg-white rounded-xl">
            {/* ---------- Header Title + Description ---------- */}
            {(title || description) && (
                <div className="mb-4 px-6 pt-5">
                    {title && <h1 className="h1">{title}</h1>}
                    {description && <p className="text-sm text-muted-foreground">{description}</p>}
                </div>
            )}

            <div className="flex flex-col sm:flex-row items-start sm:items-center px-6 py-4 gap-2">

                {/* Left Side: Search input */}
                <div className="flex items-center gap-2 flex-1">
                    {showFilterInput && filterColumnKey.length > 0 && (
                        <Input
                            type="search"
                            aria-label={labels.filterBy(filterColumnKey)}
                            placeholder={labels.filterBy(filterColumnKey)}
                            value={globalFilter ?? ""}
                            onChange={(event) => updateGlobalFilter(event.target.value)}
                            className="w-full max-w-sm"
                        />
                    )}
                </div>

                {/* Right Side: Rows per page + Filter button */}
                <div className="flex items-center gap-4 ml-auto">
                    <div className="flex items-center gap-2">
                        <span id={pageSizeLabelId} className="text-sm text-gray-600">
                            {labels.rowsPerPage}
                        </span>

                        <Select
                            value={String(pagination.pageSize)}
                            onValueChange={(value) => {
                                updatePagination({ pageIndex: 0, pageSize: Number(value) });
                            }}
                        >
                            <SelectTrigger aria-labelledby={pageSizeLabelId}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white w-[65px] min-w-[65px]">
                                {pageSizeOptions.map(size => (
                                    <SelectItem key={size} value={String(size)}>
                                        {size}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>


                    {showFilteration && (
                        <FilterPanel
                            labels={labels}
                            onSearch={(filters) => {
                                if (onFilterPanelSearch) {
                                    onFilterPanelSearch(filters);
                                    updatePagination((prev) => ({ ...prev, pageIndex: 0 }));
                                } else {
                                    updateGlobalFilter(filters.name || filters.email || filters.status || "");
                                }
                            }}
                            onReset={() => {
                                onFilterPanelSearch?.({});
                                updateGlobalFilter("");
                            }}
                        />
                    )}
                </div>
            </div>

            <div className="rounded-md overflow-x-auto bg-white w-full">
                <Table className="w-full" aria-busy={loading || undefined}>
                    <TableHeader className="bg-white">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="border-b border-gray-200">
                                {headerGroup.headers.map((header, colIndex) => (
                                    <TableHead
                                        scope="col"
                                        key={header.id}
                                        className="px-6 py-3"
                                        style={getPinnedStyle(colIndex)}

                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(header.column.columnDef.header, header.getContext())}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>

                    <TableBody>
                        {/* Top pinned */}
                        {loading && (
                            <TableRow>
                                <TableCell colSpan={visibleColumnCount} role="status" className="px-6 py-6 text-center text-sm text-gray-500">
                                    {labels.loading}
                                </TableCell>
                            </TableRow>
                        )}
                        {!loading && bodyRows.length === 0 && rowPinning.top.length === 0 && rowPinning.bottom.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={visibleColumnCount} className="px-6 py-6 text-center text-sm text-gray-500">
                                    {emptyMessage ?? labels.noResults}
                                </TableCell>
                            </TableRow>
                        )}
                        {!loading && rowPinning.top.map((rowId) => {
                            const row = table.getRow(rowId);
                            if (!row) return null;
                            return (
                                <TableRow key={row.id} className="bg-gray-100">
                                    {row.getVisibleCells().map((cell, colIndex) => (
                                        <TableCell key={cell.id} style={getPinnedStyle(colIndex)} className="px-6 py-3">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            );
                        })}

                        {/* Normal rows excluding pinned */}
                        {!loading && bodyRows.map((row, idx) => (
                                <TableRow
                                    key={row.id}
                                    className={cn(
                                        "border-b border-gray-200",
                                        stripedRows && idx % 2 === 1 ? "bg-gray-50" : ""
                                    )}
                                >
                                    {row.getVisibleCells().map((cell, colIndex) => (
                                        <TableCell key={cell.id} style={getPinnedStyle(colIndex)} className="px-6 py-3">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}

                        {/* Bottom pinned */}
                        {!loading && rowPinning.bottom.map((rowId) => {
                            const row = table.getRow(rowId);
                            if (!row) return null;
                            return (
                                <TableRow key={row.id} className="bg-gray-100">
                                    {row.getVisibleCells().map((cell, colIndex) => (
                                        <TableCell key={cell.id} style={getPinnedStyle(colIndex)} className="px-6 py-3">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            );
                        })}
                    </TableBody>



                </Table>
            </div>

            <div className="flex items-center justify-between py-4 px-6 border-t border-gray-200">
                <Pagination
                    totalPages={totalPages}
                    currentPage={page}
                    onPageChange={handlePageChange}
                    color="primary"
                    arrowStyle="outline"
                    shape="square"
                />
            </div>
        </div>
    )
}

export default DataTableGrid
