import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { AddTeamForm } from "@/components/Forms/AddTeamForm"
import { useState } from "react"

import { Team } from "@blipp/db"
import { ScrollArea } from "@/components/ui/scroll-area"
interface AddTeamDialogProps {
    teamData: Team[]
    setTeamData: (data: Team[]) => void
}

export function AddTeamDialog({ teamData, setTeamData }: AddTeamDialogProps) {
    const [open, setOpen] = useState(false)

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="min-w-full" variant="outline">Lägg till bygglag</Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <ScrollArea className="max-h-[75vh]">
                    <DialogHeader>
                        <DialogTitle>Lägg till bygglag</DialogTitle>
                        <DialogDescription>
                            Här lägger du till bygglag som du vill kunna använda Blippsystemet.
                        </DialogDescription>
                    </DialogHeader>
                    <AddTeamForm setOpen={setOpen} teamData={teamData} setTeamData={setTeamData} />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
