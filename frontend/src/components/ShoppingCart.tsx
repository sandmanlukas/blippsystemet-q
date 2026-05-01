import { TiMinus } from "react-icons/ti";
import { Button } from '@/components/ui/button'

import { Tool, Wish } from '@blipp/db'
import { RenterWithTeam, TeamInventory, TeamWithWishes } from '@/api';
interface ShoppingCartProps {
    groupedCart: Record<string, { item: Tool | Wish; count: number | string }>
    renter: RenterWithTeam | null
    mode: string
    totalItems: number
    onDelete: (item: Tool | Wish) => void
    onOpenDialog: () => void
    setTools: React.Dispatch<React.SetStateAction<Tool[]>>
    setRentedTools: React.Dispatch<React.SetStateAction<TeamInventory[]>>
    setTeamWishes: React.Dispatch<React.SetStateAction<TeamWithWishes>>
    setLoanedWishes: React.Dispatch<React.SetStateAction<TeamWithWishes>>
}

const ShoppingCart = ({ groupedCart, renter, mode, totalItems, onDelete, setTools, setRentedTools, setTeamWishes, setLoanedWishes, onOpenDialog }: ShoppingCartProps) => {
    const team = renter?.team;

    const groupedItems = Object.values(groupedCart);

    const handleDelete = (item: Tool | Wish) => {
        if (mode === 'rent') {
            if ("type" in item && (item.type === "THING" || item.type === "CLOTHES")) {
                setTeamWishes((prev: TeamWithWishes) =>
                    item.type === "CLOTHES"
                        ? { ...prev, clothesWishes: [...prev.clothesWishes, item].sort((a, b) => a.name.localeCompare(b.name)) }
                        : { ...prev, thingWishes: [...prev.thingWishes, item].sort((a, b) => a.name.localeCompare(b.name)) }
                );
            } else {
                setTools((prevTools) =>
                    prevTools.map((tool) =>
                        tool.name === item.name ? { ...tool, quantity: tool.quantity + 1 } : tool
                    )
                );
            }
        } else {
            if ("type" in item && (item.type === "THING" || item.type === "CLOTHES")) {
                setLoanedWishes((prev: TeamWithWishes) =>
                    item.type === "CLOTHES"
                        ? { ...prev, clothesWishes: [...prev.clothesWishes, item].sort((a, b) => a.name.localeCompare(b.name)) }
                        : { ...prev, thingWishes: [...prev.thingWishes, item].sort((a, b) => a.name.localeCompare(b.name)) }
                );
            } else {
                setRentedTools((prevTools) =>
                    prevTools.map((t) =>
                        t.tool.name === item.name ? { ...t, quantity: t.quantity + 1 } : t
                    )
                );
            }
        }
        onDelete(item);
    }

    const handleTransaction = async () => {
        onOpenDialog();
    }

    return (
        <div className="lg:w-1/4 bg-gray-50 p-4 min-h-screen dark:bg-background">
            <div className='lg:flex lg:justify-between items-center'>
                <h2 className="text-xl font-bold lg:mb-4">Kundvagn</h2>
                <p>{team?.name}</p>
            </div>
            {groupedItems.length === 0 ? (
                <p className="mt-2 md:mt-0">Din kundvagn är tom</p>
            ) : (
                <div>
                    <div className="mb-10 overflow-y-auto max-h-[250px] md:max-h-none">
                        {groupedItems.map((group, index: number) => (
                            <div key={index} className="border-b py-2 grid grid-cols-4">
                                <div className="font-semibold col-span-2">{group.item.name}</div>
                                <div className='text-sm font-medium text-right'>{typeof group.count === 'string' ? group.count : `${group.count} ${'unit' in group.item && group.item.unit ? group.item.unit : 'st'}`}</div>
                                <div className='flex justify-end'>
                                    <TiMinus className="cursor-pointer  h-4 w-4 text-red-500 hover:text-red-600" onClick={() => handleDelete(group.item)} />
                                </div>
                            </div>
                        ))}
                    </div>
                    <span className="flex justify-between items-center">
                        <p className='ml-1 mb-2'>Totalt antal:</p>
                        <p className="mr-1">{totalItems}</p>
                    </span>
                    <Button
                        className='w-full'
                        onClick={handleTransaction}
                    >
                        {mode === 'rent' ? 'Hyr ut' : 'Lämna tillbaka'}
                    </Button>
                </div>
            )}
        </div>
    )
}

export default ShoppingCart