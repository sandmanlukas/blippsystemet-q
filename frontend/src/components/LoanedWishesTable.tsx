import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { parseDate } from "@/lib/utils";
import { LoanedWish, Wish, Team } from "@blipp/db";

type LoanedWishWithRelations = LoanedWish & {
    wish: Wish & { team: Team };
};

interface LoanedWishesTableProps {
    wishes: LoanedWishWithRelations[];
    type: 'THING' | 'CLOTHES';
}

const LoanedWishesTable: React.FC<LoanedWishesTableProps> = ({ wishes }) => {

    return (
        <div className="w-full overflow-x-auto">
            <Table className="my-2 min-w-[600px]">
                <TableHeader>
                    <TableRow>
                        <TableHead colSpan={2} className="w-[250px]">Namn</TableHead>
                        <TableHead className="text-left w-[200px]">Mängd & Enhet</TableHead>
                        <TableHead className="text-left w-[250px]">När</TableHead>
                        <TableHead className="text-left w-[150px]">Lag</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {wishes.map((w) => (
                        <TableRow key={w.id}>
                            <TableCell colSpan={2} className="font-medium">{w.wish.name}</TableCell>
                            <TableCell className="text-left">{w.wish.amount} {w.wish.unit}</TableCell>
                            <TableCell className="text-left">{parseDate(w.loanedAt)}</TableCell>
                            <TableCell className="text-left">{w.wish.team.name}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TableRow>
                        <TableCell colSpan={4}>Totalt</TableCell>
                        <TableCell className="text-right">
                            {wishes.length}
                        </TableCell>
                    </TableRow>
                </TableFooter>
            </Table>
        </div>
    );
}

export default LoanedWishesTable;
