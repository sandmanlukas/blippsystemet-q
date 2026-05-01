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

import { Team } from "@blipp/db"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AddTeamCommentForm } from "@/components/Forms/AddTeamCommentForm"

interface AddTeamCommentDialogProps {
    teamData: Team[]
    setTeamData: (data: Team[]) => void
}

export function AddTeamCommentDialog({ teamData, setTeamData }: AddTeamCommentDialogProps) {
    const [open, setOpen] = useState(false)

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="min-w-full" variant="outline">Lägg till kommentar</Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <ScrollArea className="max-h-[75vh]">
                    <DialogHeader className="mb-2">
                        <DialogTitle>Lägg till kommentar för ett bygglag</DialogTitle>
                        <DialogDescription>
                            Här lägger du till kommentarer på ett specifikt bygglag.
                        </DialogDescription>
                    </DialogHeader>
                    <AddTeamCommentForm setOpen={setOpen} teamData={teamData} setTeamData={setTeamData} />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
