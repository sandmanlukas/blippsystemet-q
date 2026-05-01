import { TeamInventory, TeamWithWishes } from "@/api"
import { GroupedCartProps } from "./Dialogs/ConfirmTransactionDialog"
import { Button } from "./ui/button"

import { Tool, Wish } from '@blipp/db'

interface ModeChooserProps {
    mode: string
    returnPossible: boolean
    tools: Tool[]
    rentedTools: TeamInventory[]
    loanedWishes: {thingWishes: Wish[], clothesWishes: Wish[]}
    wishes: {thingWishes: Wish[], clothesWishes: Wish[]}
    groupedCart: Record<string, GroupedCartProps>
    setMode: (mode: string) => void
    setShoppingCart: (cart: (Tool | Wish)[]) => void
    setTools: (tools: Tool[]) => void
    setRentedTools: (rentedTools: TeamInventory[]) => void
    setTeamWishes: (teamWishes: TeamWithWishes) => void
    setLoanedWishes: (teamWishes: TeamWithWishes) => void
}

const ModeChooser = ({ mode, returnPossible, tools, rentedTools, loanedWishes, wishes, groupedCart, setMode, setShoppingCart, setTools, setRentedTools, setTeamWishes, setLoanedWishes }: ModeChooserProps) => {

    const handleModeChange = (mode: string) => {
        const groupedCartValues = Object.values(groupedCart);

        if (mode === 'return') {
            // Reset tools
            const updatedTools = tools.map(tool => {
                const cartItem = groupedCartValues.find(t => t.item.id === tool.id);
                if (cartItem) {
                    return {
                        ...tool,
                        quantity: tool.quantity === -1 ? tool.quantity : tool.quantity + Number(cartItem.count),
                    };
                }
                return tool;
            });
            setTools(updatedTools);

            // Add wishes back to their respective lists
            const thingWishesToAdd = groupedCartValues
                .filter(item => 'type' in item.item && item.item.type === 'THING')
                .map(item => ({
                    ...item.item as Wish,
                    givenOut: false
                }));

            const clothesWishesToAdd = groupedCartValues
                .filter(item => 'type' in item.item && item.item.type === 'CLOTHES')
                .map(item => ({
                    ...item.item as Wish,
                    givenOut: false
                }));

            setTeamWishes({
                thingWishes: [...wishes.thingWishes, ...thingWishesToAdd],
                clothesWishes: [...wishes.clothesWishes, ...clothesWishesToAdd]
            });
        } else {
            // Reset rented tools
            const updatedRentedTools = rentedTools.map(rentedTool => {
                const cartItem = groupedCartValues.find(t => t.item.id === rentedTool.toolId);
                if (cartItem) {
                    return {
                        ...rentedTool,
                        quantity: rentedTool.quantity + Number(cartItem.count),
                    };
                }
                return rentedTool;
            });
            setRentedTools(updatedRentedTools);

            // Add loaned wishes back to their respective lists
            const loanedThingWishesToAdd = groupedCartValues
                .filter(item => 'type' in item.item && item.item.type === 'THING')
                .map(item => ({
                    ...item.item as Wish,
                    givenOut: false
                }));

            const loanedClothesWishesToAdd = groupedCartValues
                .filter(item => 'type' in item.item && item.item.type === 'CLOTHES')
                .map(item => ({
                    ...item.item as Wish,
                    givenOut: false
                }));

            setLoanedWishes({
                thingWishes: [...loanedWishes.thingWishes, ...loanedThingWishesToAdd],
                clothesWishes: [...loanedWishes.clothesWishes, ...loanedClothesWishesToAdd]
            });
        }
        setShoppingCart([]);
        setMode(mode);
    }

    return (
        <div className="w-full flex gap-2 h-12 px-2 mb-2 pb-1 dark:bg-background">
            <Button
                className={`flex-1 h-full text-xl bg-green-600 hover:bg-green-600 hover:opacity-70 text-white ${mode === 'rent' ? 'opacity-50 border-2 border-black' : ''}`}
                onClick={() => handleModeChange('rent')}
                disabled={mode === 'rent'}
            >
                Hyra ut
            </Button>
            <Button
                className={`flex-1 h-full text-xl bg-red-600 hover:bg-red-600 hover:opacity-70 text-white ${mode === 'return' ? 'opacity-50 border-2 border-black' : ''}`}
                disabled={!returnPossible || mode === 'return'}
                onClick={() => handleModeChange('return')}
            >
                Lämna tillbaka
            </Button>
        </div>
    )
}

export default ModeChooser