import {
    ColumnDef,
    ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
} from "@tanstack/react-table"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useEffect, useState } from "react"
import { Skeleton } from "./ui/skeleton"

interface DataTableProps<TData, TValue> {
    entityName: string
    removalName?: string
    searchColumn?: string
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    loading: boolean
    onDelete?: (deletedData: TData[]) => void
    addDialogComponent?: React.ReactNode
    massAddDialogComponent?: React.ReactNode
    deleteDialogComponent?: React.ComponentType<{
        data: TData[]
        onDelete: (data: TData[]) => void
        setRowSelection?: (rowSelection: TData[]) => void
        open: boolean
        onOpenChange: (open: boolean) => void
    }>
}

export function DataTable<TData, TValue>({
    entityName,
    removalName,
    searchColumn,
    columns,
    data,
    loading,
    onDelete,
    addDialogComponent,
    massAddDialogComponent,
    deleteDialogComponent: DeleteDialogComponent,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = useState<SortingState>([])
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(
        []
    )
    const [rowSelection, setRowSelection] = useState({})
    const [selectedRows, setSelectedRows] = useState<TData[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            rowSelection
        },
    })

    const handleDialogTriggerClick = () => {
        setIsDialogOpen(true);
    }

    useEffect(() => {
        const selectedRowData = data.filter((_, index) => rowSelection[index as keyof typeof rowSelection]);
        if (selectedRowData.length > 0) {
            setSelectedRows(selectedRowData);
        } else {
            setSelectedRows([]);
        }
    }, [rowSelection, data])


    return (
        <div className="mx-1">
            {loading ? (
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Skeleton className="h-10 w-72" />
                        <div className="flex gap-2">
                            <Skeleton className="h-10 w-32" />
                            <Skeleton className="h-10 w-32" />
                        </div>
                    </div>

                    <div className="rounded-md border p-4">
                        <Skeleton className="h-8 w-full mb-2" />
                        <Skeleton className="h-8 w-full mb-2" />
                        <Skeleton className="h-8 w-full mb-2" />
                        <Skeleton className="h-8 w-full mb-2" />
                        <Skeleton className="h-8 w-full" />
                    </div>

                    <div className="flex items-center justify-end space-x-2 py-4">
                        <Skeleton className="h-8 w-20" />
                        <Skeleton className="h-8 w-20" />
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex flex-col justify-between md:flex-row items-center space-y-2 md:space-y-0 mb-1">
                        <Input
                            placeholder={`Filtrera ${entityName}...`}
                            value={
                                (table.getColumn(searchColumn || "name")?.getFilterValue() as string) ?? ""
                            }
                            onChange={(event) =>
                                table.getColumn(searchColumn || "name")?.setFilterValue(event.target.value)
                            }
                            className="w-full md:max-w-sm"
                        />
                        <div className="flex flex-col gap-1 md:flex-row w-full md:w-auto">
                            {selectedRows.length > 0 && (
                                <Button
                                    variant="destructive"
                                    className="w-full md:max-w-sm order-last md:order-first"
                                    onClick={handleDialogTriggerClick}
                                >
                                    Ta bort markerade {removalName || entityName}
                                </Button>
                            )}
                            {massAddDialogComponent && (
                                <div>{massAddDialogComponent}</div>
                            )}
                            {addDialogComponent && (
                                <div >{addDialogComponent}</div>
                            )}
                        </div>
                    </div>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => {
                                            return (
                                                <TableHead key={header.id}>
                                                    {header.isPlaceholder
                                                        ? null
                                                        : flexRender(
                                                            header.column.columnDef.header,
                                                            header.getContext()
                                                        )}
                                                </TableHead>
                                            )
                                        })}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {table.getRowModel().rows?.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow
                                            key={row.id}
                                            data-state={row.getIsSelected() && "selected"}
                                        >
                                            {row.getVisibleCells().map((cell) => (
                                                <TableCell key={cell.id}>
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={columns.length} className="h-24 text-center">
                                            Inga resultat.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                        {DeleteDialogComponent && onDelete && (
                            <DeleteDialogComponent
                                data={selectedRows}
                                onDelete={onDelete}
                                setRowSelection={setSelectedRows}
                                open={isDialogOpen}
                                onOpenChange={setIsDialogOpen}
                            />
                        )}
                    </div>
                    <div className="flex items-center justify-end space-x-2 py-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            Föregående
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            Nästa
                        </Button>
                    </div>
                </>
            )}
        </div >
    )
}
