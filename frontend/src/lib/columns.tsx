import { ColumnDef, FilterFn } from "@tanstack/react-table"
import type { Tool, User, Team, SpecialTool, Auth, Wish } from '@blipp/db'
import { TeamTransaction, WishTransactionWithWishes } from "@/api";

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

import { LuArrowDownUp } from "react-icons/lu";
import DataTableRowActions from "@/components/DataTableRowActions"
import { parseDate } from "./utils";
import { roleToString } from "@/components/UserCard";


interface ToolsColumnsProps {
    onEdit: (tool: Tool) => void;
    onDelete: (tool: Tool) => void;
}

interface SpecialToolsColumnsProps {
    onEdit: (tool: SpecialTool) => void;
    onDelete: (tool: SpecialTool) => void;
}

interface UsersColumnsProps {
    onEdit: (user: User) => void;
    onDelete: (user: User) => void;
}

interface TeamsColumnsProps {
    onEdit: (team: Team) => void;
    onDelete: (team: Team) => void;
}

interface TeamsCommentsColumnsProps {
    onEdit: (team: Team) => void;
    onDelete: (team: Team) => void;
}

interface AuthUsersColumnsProps {
    authenticatedUser: Auth | null;
    onEdit: (user: Auth) => void;
    onDelete: (user: Auth) => void;
}

interface WishesColumnsProps {
    onEdit: (wish: Wish) => void;
    onDelete: (wish: Wish) => void;
}


export const getToolsColumns = ({ onEdit, onDelete }: ToolsColumnsProps): ColumnDef<Tool>[] => [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "name",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    className="bg-inherit focus:none"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Namn
                    <LuArrowDownUp className="ml-2 h-4 w-4" />
                </Button>
            )
        },
    },
    {
        accessorKey: "commonTool",
        header: () => <div className="text-center">Vanligt verktyg</div>,
        cell: ({ cell }) => {
            const value = cell.getValue() ? 'Ja' : 'Nej'
            return <div className="text-center">{value}</div>
        },
    },
    {
        accessorKey: "description",
        header: () => <div className="text-left text-secondary-foreground">Beskrivning</div>,
    },
    {
        accessorKey: "quantity",
        header: ({ column }) => {
            return (
                <div className="flex justify-center">
                    <Button
                        variant="secondary"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                        className="bg-inherit"
                    >
                        Antal
                        <LuArrowDownUp className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as number
            const value = cellValue >= 0 ? cellValue : '\u221E'
            return <div className="text-center">{value}</div>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            return (
                <div className="flex justify-end">
                    <DataTableRowActions row={row} onEdit={onEdit} onDelete={onDelete} />
                </div>
            )
        },
    },
]

export const getSpecialToolsColumns = ({ onEdit, onDelete }: SpecialToolsColumnsProps): ColumnDef<SpecialTool>[] => [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "name",
        header: ({ column }) => {
            return (
                <div className="flex justify-left">
                    <Button
                        variant="secondary"
                        className="bg-inherit focus:none"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Namn
                        <LuArrowDownUp className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string
            return <div className="ml-2 text-left">{cellValue}</div>
        },
    },
    {
        accessorKey: "commonTool",
        header: () => <div className="text-center">Vanligt verktyg</div>,
        cell: ({ cell }) => {
            const value = cell.getValue() ? 'Ja' : 'Nej'
            return <div className="text-center">{value}</div>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            return (
                <div className="flex justify-end">
                    <DataTableRowActions row={row} onEdit={onEdit} onDelete={onDelete} />
                </div>
            )
        },
    },
]


export const getUsersColumns = ({ onEdit, onDelete }: UsersColumnsProps): ColumnDef<User>[] => [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "name",
        header: ({ column }) => {
            return (
                <div className="flex justify-left">
                    <Button
                        variant="secondary"
                        className="bg-inherit focus:none"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Namn
                        <LuArrowDownUp className="ml-2" />
                    </Button>
                </div>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string
            return <div className="ml-2 text-left">{cellValue}</div>
        },
    },
    {
        accessorKey: "role",
        header: ({ column }) => {
            return (
                <div className="flex justify-center">
                    <Button
                        variant="secondary"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                        className="bg-inherit"
                    >
                        Roll
                        <LuArrowDownUp className="ml-2" />
                    </Button>
                </div>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string
            const prettyName = roleToString[cellValue as keyof typeof roleToString] || cellValue;
            return <div className="text-center">{prettyName}</div>
        },

    },
    {
        id: "actions",
        cell: ({ row }) => {
            return (
                <div className="flex justify-end">
                    <DataTableRowActions row={row} onEdit={onEdit} onDelete={onDelete} />
                </div>
            )
        },
    },
]

export const getAuthUsersColumns = ({ authenticatedUser, onEdit, onDelete }: AuthUsersColumnsProps): ColumnDef<Auth>[] => [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => {
                    if (value) {
                        table.getRowModel().rows.forEach(row => {
                            if (row.original.role !== 'ADMIN') {
                                row.toggleSelected(true);
                            }
                        });
                    } else {
                        table.getRowModel().rows.forEach(row => {
                            row.toggleSelected(false);
                        });
                    }
                }}
                aria-label="Select all"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        cell: ({ row }) => {
            const role = row.original.role;
            if (role === 'ADMIN') return null;
            return (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                    className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
                />
            )
        },
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "username",
        header: ({ column }) => {
            return (
                <div className="flex justify-left">
                    <Button
                        variant="secondary"
                        className="bg-inherit focus:none"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Användarnamn
                        <LuArrowDownUp className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string
            return <div className="ml-10 text-left">{cellValue}</div>
        },
    },
    {
        accessorKey: "role",
        header: ({ column }) => {
            return (
                <div className="flex justify-center">
                    <Button
                        variant="secondary"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                        className="bg-inherit"
                    >
                        Roll
                        <LuArrowDownUp className="ml-2" />
                    </Button>
                </div>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string
            const prettyName = roleToString[cellValue as keyof typeof roleToString] || cellValue;
            return <div className="text-center">{prettyName}</div>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const isCurrentUser = row.original.id === authenticatedUser?.id;
            return (
                <div className="flex justify-end">
                    <DataTableRowActions
                        row={row}
                        onEdit={onEdit}
                        onDelete={!isCurrentUser ? onDelete : undefined}
                    />
                </div>
            )
        },
    },
]

export const getTeamsColumns = ({ onEdit, onDelete }: TeamsColumnsProps): ColumnDef<Team>[] => [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "name",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    className="bg-inherit focus:none min-w-[150px]"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Namn
                    <LuArrowDownUp className="ml-2" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string
            return <div className="ml-4">{cellValue}</div>
        },
    },
    {
        accessorKey: "type",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    Typ
                    <LuArrowDownUp className="ml-2" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string === 'WAGON' ? 'Ekipage' : 'Lösnummer'
            return <div className="ml-4">{cellValue}</div>
        },

    },
    {
        accessorKey: "allowedQuantity",
        header: ({ column }) => {
            return (
                <div className="flex justify-center">
                    <Button
                        variant="secondary"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                        className="bg-inherit"
                    >
                        Antal tillåtna verktyg
                        <LuArrowDownUp className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as number
            return <div className="text-center">{cellValue}</div>
        },
    },
    {
        accessorKey: "allowedRenters",
        header: ({ column }) => {
            return (
                <div className="flex justify-center">
                    <Button
                        variant="secondary"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                        className="bg-inherit"
                    >
                        Antal uthyrningskort
                        <LuArrowDownUp className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as number
            return <div className="text-center">{cellValue}</div>
        },
    },
    {
        accessorKey: "size",
        header: ({ column }) => {
            return (
                <div className="flex justify-center">
                    <Button
                        variant="secondary"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                        className="bg-inherit"
                    >
                        Antal byggare
                        <LuArrowDownUp className="h-4 w-4" />
                    </Button>
                </div>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as number
            return <div className="text-center">{cellValue}</div>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            return (
                <div className="flex justify-end">
                    <DataTableRowActions row={row} onEdit={onEdit} onDelete={onDelete} />
                </div>
            )
        },
    },
]

export const getTeamsCommentsColumns = ({ onEdit, onDelete }: TeamsCommentsColumnsProps): ColumnDef<Team>[] => [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "name",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    className="bg-inherit focus:none min-w-[150px]"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Namn
                    <LuArrowDownUp className="ml-2" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string
            return <div className="ml-4">{cellValue}</div>
        },
    },
    {
        accessorKey: "comment",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    Kommentar
                    <LuArrowDownUp className="ml-2" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string;
            return <div className="min-w-[250px]">{cellValue}</div>
        },

    },
    {
        id: "actions",
        cell: ({ row }) => {
            return (
                <div className="flex justify-end">
                    <DataTableRowActions row={row} onEdit={onEdit} onDelete={onDelete} />
                </div>
            )
        },
    },
]


const toolsFilterFn: FilterFn<TeamTransaction> = (row, columnId, filterValue) => {
    const tools = row.getValue(columnId) as Array<{ tool: { name: string }; quantity: number }>;
    return tools.some((t) =>
        `${t.tool.name} (${t.quantity} st)`.toLowerCase().includes(filterValue.toLowerCase())
    );
};

export const getTeamTransactionsColumns = (): ColumnDef<TeamTransaction>[] => [
    {
        accessorKey: "tools",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    className="bg-inherit focus:none"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Namn
                    <LuArrowDownUp className="ml-2" />
                </Button>
            )
        },
        cell: ({ row }) => {
            const tools = row.original.tools as Array<{ tool: { name: string }; quantity: number }>;
            const toolsSummary = tools.map(t => `${t.tool.name} (${t.quantity} st)`).join(', ');
            return <div className="min-w-[250px] ml-4">{toolsSummary}</div>;
        },
        filterFn: toolsFilterFn,
    },
    {
        accessorKey: "renter",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    Vem
                    <LuArrowDownUp className="ml-2" />
                </Button>
            )
        },
        cell: ({ row }) => {
            const cellValue = row.original.renter.role;
            return <div className="ml-4">{cellValue}</div>
        },
    },
    {
        accessorKey: "user",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    Uthyrare
                    <LuArrowDownUp className="ml-2" />
                </Button>
            )
        },
        cell: ({ row }) => {
            const cellValue = row.original?.user?.name ? row.original.user.name : 'Borttagen användare';
            return <div className="ml-4">{cellValue}</div>
        },
    },
    {
        accessorKey: "isRenting",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    Uthyrning/Återlämning
                    <LuArrowDownUp className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as boolean ? 'Uthyrning' : 'Återlämning'
            return <div className="text-left ml-10">{cellValue}</div>
        },
    },
    {
        accessorKey: "createdAt",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    När
                    <LuArrowDownUp className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = parseDate(cell.getValue() as Date);
            return <div className="w-[150px]">{cellValue}</div>
        },
    },
]

const wishesFilterFn: FilterFn<WishTransactionWithWishes> = (row, columnId, filterValue) => {
    const wishes = row.getValue(columnId) as Array<{ name: string; amount: number; unit: string }>;
    return wishes.some((w) =>
        `${w.name} (${w.amount} ${w.unit})`.toLowerCase().includes(filterValue.toLowerCase())
    );
};

export const getWishTransactionsColumns = (): ColumnDef<WishTransactionWithWishes>[] => [
    {
        accessorKey: "wishes",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    className="bg-inherit focus:none"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Namn
                    <LuArrowDownUp className="ml-2" />
                </Button>
            )
        },
        cell: ({ row }) => {
            const wishes = row.original.wishes as Array<{ name: string; amount: number; unit: string }>;
            const wishesSummary = wishes.map(w => `${w.name} (${w.amount} ${w.unit})`).join(', ')
            return <div className="min-w-[250px] ml-4">{wishesSummary}</div>;
        },
        filterFn: wishesFilterFn,
    },
    {
        accessorKey: "isLoan",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    Utlämning/Återlämning
                    <LuArrowDownUp className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as boolean ? 'Utlämning' : 'Återlämning'
            return <div className="mx-10">{cellValue}</div>
        },
    },
    {
        accessorKey: "remark",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    Kommentar
                    <LuArrowDownUp className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as any;
            return <div className="ml-4 w-full">{cellValue?.remark}</div>
        },
    },
    {
        accessorKey: "createdAt",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    När
                    <LuArrowDownUp className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = parseDate(cell.getValue() as Date);
            return <div className="w-[150px]">{cellValue}</div>
        },
    },
]

export const getWishesColumns = ({ onEdit, onDelete }: WishesColumnsProps): ColumnDef<Wish>[] => [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "name",
        header: ({ column }) => {
            return (
                <Button
                    variant="secondary"
                    className="bg-inherit focus:none"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Önskning
                    <LuArrowDownUp className="ml-2" />
                </Button>
            )
        },
        cell: ({ cell }) => {
            const cellValue = cell.getValue() as string
            return <div className="ml-4">{cellValue}</div>
        },
    },
    {
        id: "amountAndUnit",
        header: ({ column }) => (
            <div className="flex justify-center">
                <Button
                    variant="secondary"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="bg-inherit"
                >
                    Mängd & Enhet
                    <LuArrowDownUp className="ml-2 h-4 w-4" />
                </Button>
            </div>
        ),
        cell: ({ row }) => {
            // You can use row.getValue() if you defined accessor keys,
            // or access row.original directly
            const amount = row.original.amount
            const unit = row.original.unit
            return <div className="text-center">{amount} {unit}</div>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            return (
                <div className="flex justify-end">
                    <DataTableRowActions row={row} onEdit={onEdit} onDelete={onDelete} />
                </div>
            )
        },
    },
]