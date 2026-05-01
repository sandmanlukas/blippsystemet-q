import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RentedToolTransaction } from "@/api";
import { parseDate } from "@/lib/utils";

interface RentedToolsTableProps {
    tools: RentedToolTransaction[];
}

const RentedToolsTable: React.FC<RentedToolsTableProps> = ({ tools }) => {

    return (
        <div className="w-full overflow-x-auto">
            <Table className="my-2 min-w-[600px]">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[250px]">Namn</TableHead>
                        <TableHead className="text-left w-[100px]">Antal</TableHead>
                        <TableHead className="text-left w-[250px]">När</TableHead>
                        <TableHead className="text-left w-[150px]">Lag</TableHead>
                        <TableHead className="text-left w-[150px]">Uthyrare</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {tools.map((t) => (
                        <TableRow key={t.id}>
                            <TableCell className="font-medium">{t.tool.name}</TableCell>
                            <TableCell className="text-left">{t.quantity}</TableCell>
                            <TableCell className="text-left">{parseDate(t.rentedAt)}</TableCell>
                            <TableCell className="text-left">{t.transaction.team.name}</TableCell>
                            <TableCell className="text-left">{t.transaction?.user?.name ? t.transaction.user.name : 'Borttagen användare'}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TableRow>
                        <TableCell colSpan={4}>Totalt</TableCell>
                        <TableCell className="text-right">
                            {tools.reduce((acc, tool) => acc + tool.quantity, 0)}
                        </TableCell>
                    </TableRow>
                </TableFooter>
            </Table>
        </div>
    );
}

export default RentedToolsTable;
