import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';

import { cn } from '@/lib/utils';

/**
 * Presentational table for admin lists. Pagination, sorting and filtering are done
 * server-side (Laravel paginator) — this component only renders the current page.
 */
export function DataTable<T>({
    columns,
    data,
    empty = 'Nothing here yet.',
    className,
}: {
    columns: ColumnDef<T, unknown>[];
    data: T[];
    empty?: string;
    className?: string;
}) {
    // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table v8 is not React Compiler-safe; this project does not use the compiler.
    const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });

    return (
        <div className={cn('overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface', className)}>
            <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-canvas text-xs uppercase tracking-wide text-ink-400">
                    {table.getHeaderGroups().map((group) => (
                        <tr key={group.id}>
                            {group.headers.map((header) => (
                                <th key={header.id} scope="col" className="px-4 py-3 font-semibold">
                                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>
                <tbody className="divide-y divide-line">
                    {table.getRowModel().rows.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length} className="px-4 py-10 text-center text-ink-400">
                                {empty}
                            </td>
                        </tr>
                    ) : (
                        table.getRowModel().rows.map((row) => (
                            <tr key={row.id} className="hover:bg-canvas/60">
                                {row.getVisibleCells().map((cell) => (
                                    <td key={cell.id} className="px-4 py-3 text-ink-900">
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
