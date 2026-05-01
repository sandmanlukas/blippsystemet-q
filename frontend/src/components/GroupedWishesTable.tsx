import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface GroupedWishesTableProps {
    groupedWishes: { [key: string]: { amount: number, unit: string } }
}

const GroupedWishesTable: React.FC<GroupedWishesTableProps> = ({ groupedWishes }) => {

    const sortedWishKeys = Object.keys(groupedWishes).sort();

    return (
        <Table className="mx-auto mb-4 min-w-[300px] max-w-[1000px] mt-2">
            <TableHeader>
                <TableRow>
                    <TableHead className="w-[150px]">Namn</TableHead>
                    <TableHead className="text-right w-[100px]">Mängd & Enhet</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {sortedWishKeys.map((wishName) => {
                    const information = groupedWishes[wishName];
                    return (
                        <TableRow key={wishName}>
                            <TableCell className="font-medium">
                                {wishName.includes('_') ? wishName.substring(0, wishName.lastIndexOf('_')) : wishName}
                            </TableCell>
                            <TableCell className="text-right">{information.amount} {information.unit}</TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
            <TableCaption>Alla önskningar grupperade efter namn</TableCaption>
        </Table>

    );
}

export default GroupedWishesTable;
