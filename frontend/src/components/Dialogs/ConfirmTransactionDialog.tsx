import { addTransaction, addWishTransaction } from "@/api/transaction"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { Tool, Wish } from '@blipp/db'
import { RenterWithTeam } from "@/api/renter"
import { toast } from "@/hooks/use-toast"
import { TeamInventory } from "@/api"
import React, { useState } from "react"
import { useUser } from "@/contexts/UserContext"
import { ScrollArea } from "@radix-ui/react-scroll-area"
import { useAuthMode } from "@/contexts/AuthModeContext"


export interface GroupedCartProps {
    item: Tool | Wish
    count: number | string
}

interface ToolTransactionProps {
    id: number
    count: number
}

interface WishTransactionProps {
    id: string
}

interface TransformedGroupedCartProps {
    tools: ToolTransactionProps[]
    wishes: WishTransactionProps[]
}

interface ConfirmTransactionDialogProps {
    mode: string
    teamName: string
    open: boolean
    groupedCart: Record<string, GroupedCartProps>
    renter: RenterWithTeam
    onOpenChange: (open: boolean) => void
    setShoppingCart: (cart: Tool[]) => void
    setRentedTools: React.Dispatch<React.SetStateAction<TeamInventory[]>>
    setMode: (mode: string) => void
    setCurrentRenter: (renter: RenterWithTeam | null) => void
}

function transformGroupedCart(groupedCart: Record<string, GroupedCartProps>): TransformedGroupedCartProps {
    let tools: ToolTransactionProps[] = [];
    let wishes: WishTransactionProps[] = [];

    Object.values(groupedCart).forEach(({ item, count }) => {
        if ("amount" in item && "type" in item) {
            wishes.push({ id: item.id as string });
        } else {
            tools.push({ id: item.id as number, count: count as number });
        }
    });
    return { tools, wishes };
}

export function ConfirmTransactionDialog({ mode, teamName, open, groupedCart, renter, onOpenChange, setShoppingCart, setRentedTools, setMode, setCurrentRenter }: ConfirmTransactionDialogProps) {
    const authHeader = useAuthHeader();
    const { authMode } = useAuthMode();
    const { currentUser } = useUser();
    const [remark, setRemark] = useState<string>("");

    const team = renter.team;

    const handleTransaction = async (removeTeam: boolean) => {
        if (!authHeader || authMode === 'CCC' && !currentUser) {
            return;
        }

        try {
            const isRenting = mode === 'rent';
            const { tools, wishes } = transformGroupedCart(groupedCart);

            if (tools.length > 0) {
                const rentedTools = await addTransaction({
                    jwtToken: authHeader,
                    data: {
                        teamId: team.id,
                        renterId: renter.id,
                        userId: currentUser!.id,
                        tools,
                        isRenting: isRenting,
                    }
                });

                if (rentedTools) {
                    setRentedTools(rentedTools);

                    if (rentedTools.length == 0) {
                        setMode('rent');
                    }

                }
            }

            if (wishes.length > 0) {
                const teamWishes = await addWishTransaction({
                    jwtToken: authHeader,
                    data: {
                        teamId: team.id,
                        wishes,
                        isLoan: isRenting,
                        remark: remark ? remark.trim() : undefined,
                    }
                });

                if (teamWishes) {
                    const loanedClothesWishes = teamWishes.clothesWishes.filter((w: Wish) => w.givenOut);
                    const loanedThingWishes = teamWishes.thingWishes.filter((w: Wish) => w.givenOut);
                    const clothesWishesToGiveOut = teamWishes.clothesWishes.filter((w: Wish) => !w.givenOut);
                    const thingWishesToGiveOut = teamWishes.thingWishes.filter((w: Wish) => !w.givenOut);

                    if (authMode === 'GARDVAR' && loanedThingWishes.length == 0 || authMode === 'KLADCHEF' && loanedClothesWishes.length == 0) {
                        setMode('rent');
                    } else if (authMode === 'GARDVAR' && thingWishesToGiveOut.length === 0 || authMode === 'KLADCHEF' && clothesWishesToGiveOut.length === 0) {
                        setMode('return');
                    }
                }
            }

            setShoppingCart([]);
            setRemark("");
            toast({
                variant: "default",
                title: `${isRenting ? 'Uthyrning' : 'Tillbakalämning'} lyckades!`,
                duration: 4000,
            })
            if (removeTeam) {
                localStorage.removeItem('currentRenter');
                setCurrentRenter(null);
            }

        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: `${(error as Error).message}`,
                duration: 4000,
            })
        }
    }

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <ScrollArea className="max-h-[80vh] md:max-h-none">
                <AlertDialogContent className="w-11/12 sm:max-w-md md:max-w-xl rounded-sm">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Vill du verkligen {mode === 'rent' ? 'hyra ut' : 'lämna tillbaka'} till <span className="bg-green-300 dark:bg-rose-600 rounded-md p-1">{teamName}</span> ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Detta kommer att {mode === 'rent' ? 'hyra ut' : 'lämna tillbaka'} sakerna som du valt nedan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="ml-4 overflow-y-auto max-h-[30vh] md:max-h-none">
                        <ul>
                            {Object.entries(groupedCart).map(([, { item, count }]) => (
                                <li key={item.id} className="list-disc">
                                    {item.name} {typeof count === 'string' ? count : `${count} ${'unit' in item && item.unit ? item.unit : 'st'}`}
                                </li>
                            ))}
                        </ul>
                    </div>
                    {(authMode == 'GARDVAR' || authMode == 'KLADCHEF') && (
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="remark">Kommentar</Label>
                            <Textarea
                                name="remark"
                                value={remark}
                                className="w-full"
                                placeholder="Kommentar angående önskningen..."
                                onChange={(e) => {
                                    setRemark(e.target.value);
                                }}
                            />
                        </div>
                    )}
                    <AlertDialogFooter className="md:flex md:justify-between">
                        <div className="md:flex-grow mt-3 md:mt-0 md:max-w-[100px]">
                            <AlertDialogCancel className="w-full" onClick={() => setRemark('')}>Avbryt</AlertDialogCancel>
                        </div>
                        <div className="flex flex-col-reverse md:flex-row md:space-x-2 space-y-1 md:space-y-0">
                            <AlertDialogCancel onClick={() => handleTransaction(false)} className="w-full ">
                                {mode === 'rent' ? 'Hyr ut och fortsätt' : 'Lämna tillbaka och fortsätt'}
                            </AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleTransaction(true)} className="w-full">
                                {mode === 'rent' ? 'Hyr ut och byt lag' : 'Lämna tillbaka och byt lag'}
                            </AlertDialogAction>
                        </div>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </ScrollArea>
        </AlertDialog>
    )
}
