import { useMemo, useState } from 'react';
import Pagination from '../Pagination/Pagination';
import CheckBox from '../CheckBox/CheckBox';
import { useLabels } from '../../../lib/labels';

function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

const defaultGetRowId = (item, index) => item?.id ?? item?.key ?? index;

/**
 * Simple data table.
 *
 * Two data modes:
 * - Client (default): pass every row in `items`; the table paginates in the browser.
 *   Only suitable for small, fully loaded data sets.
 * - Server (`serverSide`): pass only the current page in `items` plus `totalItems`;
 *   the table does no slicing and reports page changes through `onPageChange`
 *   so you can fetch the next page. Use with `page` (controlled) and `loading`.
 *
 * Selection is tracked by row id (`getRowId`), so it survives page changes.
 */
const DataTable = ({
    items = [],
    columns = [],
    selectable = false,
    pageSize = 5,
    title,
    description,
    actionColumn = null,
    striped = false,
    serverSide = false,
    totalItems,
    page: controlledPage,
    onPageChange,
    loading = false,
    emptyMessage,
    getRowId = defaultGetRowId,
    selectedRowIds,
    onSelectionChange,
    labels: labelOverrides = {},
}) => {
    const labels = { ...useLabels(), ...labelOverrides };
    const [internalPage, setInternalPage] = useState(1);
    const page = controlledPage ?? internalPage;

    const [internalSelected, setInternalSelected] = useState([]);
    const selected = selectedRowIds ?? internalSelected;
    const setSelected = (next) => {
        if (selectedRowIds === undefined) setInternalSelected(next);
        onSelectionChange?.(next);
    };

    const total = serverSide ? (totalItems ?? items.length) : items.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    const pageItems = useMemo(
        () => (serverSide ? items : items.slice((page - 1) * pageSize, page * pageSize)),
        [serverSide, items, page, pageSize]
    );

    // Ids of the rows on the current page; "select all" acts on these.
    const pageRowIds = pageItems.map((item, i) =>
        getRowId(item, serverSide ? i : (page - 1) * pageSize + i)
    );
    const selectedOnPage = pageRowIds.filter((id) => selected.includes(id));
    const allChecked = pageRowIds.length > 0 && selectedOnPage.length === pageRowIds.length;
    const indeterminate = selectedOnPage.length > 0 && !allChecked;

    const toggleAll = () => {
        if (allChecked || indeterminate) {
            setSelected(selected.filter((id) => !pageRowIds.includes(id)));
        } else {
            setSelected([...new Set([...selected, ...pageRowIds])]);
        }
    };

    const toggleRow = (id, checked) => {
        setSelected(checked ? [...selected, id] : selected.filter((x) => x !== id));
    };

    const changePage = (newPage) => {
        if (controlledPage === undefined) setInternalPage(newPage);
        onPageChange?.(newPage);
    };

    const renderActions = (item) => {
        if (!actionColumn) return null;

        const { variant = 'icon', getActions } = actionColumn;
        const actions = getActions(item); // [{ label, icon, onClick }]

        if (variant === 'menu') {
            return (
                <div className="relative group">
                    <button
                        type="button"
                        aria-label={actionColumn.menuLabel ?? labels.rowActions}
                        aria-haspopup="true"
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <span aria-hidden="true">⋮</span>
                    </button>
                    <div className="absolute hidden group-hover:block group-focus-within:block bg-white shadow-lg border mt-2 p-2 rounded text-sm z-10">
                        {actions.map((action, i) => (
                            <button
                                type="button"
                                key={i}
                                onClick={action.onClick}
                                className="block w-full text-left px-2 py-1 hover:bg-gray-100"
                            >
                                {action.label}
                            </button>
                        ))}
                    </div>
                </div>
            );
        }

        return (
            <div className="flex space-x-2">
                {actions.map((action, i) => (
                    <button
                        type="button"
                        key={i}
                        onClick={action.onClick}
                        aria-label={variant === 'ghost' ? undefined : action.label}
                        title={variant === 'ghost' ? undefined : action.label}
                        className={classNames(
                            'inline-flex items-center px-2 py-1 rounded text-sm',
                            variant === 'ghost'
                                ? 'border border-gray-300 text-gray-700 hover:bg-gray-100'
                                : 'text-gray-500 hover:text-gray-800'
                        )}
                    >
                        {action.icon && <span aria-hidden="true" className="mr-1">{action.icon}</span>}
                        {variant === 'ghost' && action.label}
                    </button>
                ))}
            </div>
        );
    };

    const colSpan = columns.length + (selectable ? 1 : 0) + (actionColumn ? 1 : 0);

    return (
        <div>
            {(title || description) && (
                <div className="sm:flex sm:items-center bg-white px-6 py-5 rounded-t-xl">
                    <div className="sm:flex-auto">
                        {title && (
                            <h1 className="text-xl font-semibold leading-6 text-gray-900">
                                {title}
                            </h1>
                        )}
                        {description && <p className="mt-2 text-sm text-gray-700">{description}</p>}
                    </div>
                </div>
            )}

            <div className="flow-root">
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block w-full py-2 align-middle sm:px-6 lg:px-8">
                        <div className="relative overflow-x-auto max-w-full">
                            <table
                                className="min-w-full table-fixed divide-y divide-gray-300"
                                aria-busy={loading || undefined}
                            >
                                <thead>
                                    <tr>
                                        {selectable && (
                                            <th scope="col" className="relative px-7 sm:w-12 sm:px-6">
                                                <CheckBox
                                                    type="checkbox"
                                                    className="absolute left-4 top-1/2 -mt-2 size-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                                                    checked={allChecked}
                                                    indeterminate={indeterminate}
                                                    onChange={toggleAll}
                                                    aria-label={labels.selectAllRows}
                                                    size="sm"
                                                />
                                            </th>
                                        )}
                                        {columns.map((col) => (
                                            <th
                                                scope="col"
                                                key={col.accessor ?? col.id}
                                                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                                            >
                                                {col.header}
                                            </th>
                                        ))}
                                        {actionColumn && (
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                {actionColumn.header ?? labels.actions}
                                            </th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {loading && (
                                        <tr>
                                            <td colSpan={colSpan} className="px-3 py-6 text-center text-sm text-gray-500" role="status">
                                                {labels.loading}
                                            </td>
                                        </tr>
                                    )}
                                    {!loading && pageItems.length === 0 && (
                                        <tr>
                                            <td colSpan={colSpan} className="px-3 py-6 text-center text-sm text-gray-500">
                                                {emptyMessage ?? labels.noResults}
                                            </td>
                                        </tr>
                                    )}
                                    {!loading && pageItems.map((item, idx) => {
                                        const rowId = pageRowIds[idx];
                                        const isSelected = selected.includes(rowId);
                                        return (
                                            <tr
                                                key={rowId}
                                                aria-selected={selectable ? isSelected : undefined}
                                                className={classNames(
                                                    isSelected ? 'bg-gray-100' : '',
                                                    striped ? (idx % 2 === 1 ? 'bg-gray-50' : 'bg-white') : 'bg-white'
                                                )}
                                            >
                                                {selectable && (
                                                    <td className="relative px-7 sm:w-12 sm:px-6">
                                                        <CheckBox
                                                            className="absolute left-4 top-1/2 -mt-2 size-4 rounded border-gray-300 text-indigo-600"
                                                            checked={isSelected}
                                                            size="sm"
                                                            aria-label={labels.selectRow}
                                                            onChange={(e) => toggleRow(rowId, e.target.checked)}
                                                        />
                                                    </td>
                                                )}
                                                {columns.map((col) => (
                                                    <td
                                                        key={col.accessor ?? col.id}
                                                        className="whitespace-nowrap px-3 py-4 text-sm text-gray-900"
                                                    >
                                                        {col.render ? col.render(item) : item[col.accessor]}
                                                    </td>
                                                ))}
                                                {actionColumn && (
                                                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {renderActions(item)}
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex items-center bg-white justify-between rounded-b-xl border-t border-gray-200 px-4 py-3 sm:px-6">
                            <div className="flex flex-1 justify-between sm:justify-end space-x-2">
                                <Pagination
                                    totalPages={totalPages}
                                    currentPage={page}
                                    onPageChange={changePage}
                                    color="primary"
                                    arrowStyle="outline"
                                    shape="square"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DataTable;
