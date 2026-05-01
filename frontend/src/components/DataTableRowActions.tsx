import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Row } from "@tanstack/react-table";
import { BiDotsHorizontalRounded } from "react-icons/bi";


interface DataTableRowActionsProps<TData> {
    row: Row<TData>;
    onEdit: (row: TData) => void;
    onDelete?: (row: TData) => void;
}

const DataTableRowActions = <TData,>({ row, onEdit, onDelete }: DataTableRowActionsProps<TData>) => {
    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button variant="secondary" className="shadow-none bg-inherit h-8 w-8 p-0">
                    <span className="sr-only">Öppna meny</span>
                    <BiDotsHorizontalRounded className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Åtgärder</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onEdit(row.original)}>Redigera</DropdownMenuItem>
                {onDelete && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onDelete(row.original)}>Ta bort</DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )

}

export default DataTableRowActions;