
import { Table, TableCaption, TableHeader, TableRow, TableHead, TableBody, TableCell, TableFooter } from "@/components/ui/table"
import { Wish } from "@blipp/db";


interface WishInventoryTableProps {
  type: 'THING' | 'CLOTHES';
  inventory: Wish[];
}

export function WishInventoryTable({ type, inventory }: WishInventoryTableProps) {

  const wishTypeString = type === 'THING' ? 'prylönskningar' : 'klädönskningar';

  if (inventory.length === 0) {
    return <p className="mx-auto mb-2">Laget har inga {wishTypeString} ute just nu.</p>;
  }

  const totalQuantity = inventory.length;

  return (
    <div className="mb-2">
      <p>Här nedan listas alla {wishTypeString} som laget har ute just nu.</p>
      <Table className="mt-2">
        <TableCaption>Lagets {wishTypeString}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[250px]">Namn</TableHead>
            <TableHead className="min-w-[200px] text-right">Mängd & Enhet </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inventory.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell className="text-right">{item.amount} {item.unit}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Totalt</TableCell>
            <TableCell className="text-right min-w-[125px]">{totalQuantity} {totalQuantity === 1 ? 'önskning' : 'önskningar'}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}