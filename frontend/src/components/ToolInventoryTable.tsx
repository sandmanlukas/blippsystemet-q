
import { TeamInventory } from "@/api";
import { Table, TableCaption, TableHeader, TableRow, TableHead, TableBody, TableCell, TableFooter } from "@/components/ui/table"


interface ToolInventoryTableProps {
  inventory: Omit<TeamInventory, 'renter'>[];
}

export function ToolInventoryTable({ inventory }: ToolInventoryTableProps) {
  if (inventory.length === 0) {
    return <p className="mx-auto mb-2">Laget har inga verktyg ute just nu.</p>;
  }

  const totalQuantity = inventory.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="mb-2 mx-auto">
      <p>Här nedan listas alla verktyg som laget har ute just nu.</p>
      <Table className="mt-2">
        <TableCaption>Lagets verktyg</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[250px]">Namn</TableHead>
            <TableHead colSpan={2} className="w-[100px] text-right">Antal</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inventory.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.tool.name}</TableCell>
              <TableCell colSpan={2} className="text-right">{item.quantity}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Totalt</TableCell>
            <TableCell className="text-right min-w-[100px]">{totalQuantity} verktyg</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}