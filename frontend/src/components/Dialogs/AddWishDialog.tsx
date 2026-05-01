import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { useState } from "react"

import { WishType } from "@blipp/db"
import { AddWishForm } from "../Forms/AddWishesForm"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TeamWithWishes } from "@/api"

interface AddWishDialogProps {
    type: WishType
    team: { id?: string; name?: string } | null,
    defaultRows?: number,
    variant?: 'outline' | 'default'
    setTeam: React.Dispatch<React.SetStateAction<TeamWithWishes>>
}

export function AddWishDialog({ type, team, defaultRows = 5, variant = 'outline', setTeam }: AddWishDialogProps) {
    const [open, setOpen] = useState(false)

    const typeString = type === 'THING' ? 'prylönskningar' : 'klädönskningar';

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild className="">
                <Button className="w-full mb-2 md:mb-0 md:w-auto" variant={variant}>Lägg till {typeString}</Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 md:w-auto sm:max-w-md md:max-w-none rounded-sm">
                <ScrollArea className="max-h-[80vh]">
                    <DialogHeader>
                        <DialogTitle>Lägg till önskningar</DialogTitle>
                        <DialogDescription>
                            Här lägger du till {typeString} för {team?.name}.
                        </DialogDescription>
                    </DialogHeader>
                    <AddWishForm setOpen={setOpen} type={type} defaultRows={defaultRows} teamId={team?.id ?? ''} setTeam={setTeam} />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
