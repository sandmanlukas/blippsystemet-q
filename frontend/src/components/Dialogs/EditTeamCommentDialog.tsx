import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { EditTeamCommentForm } from "@/components/Forms/EditTeamCommentForm"

import { Team } from "@blipp/db"

interface EditTeamCommentDialogProps {
    open: boolean
    team: Team
    onEdit: (team: Team) => void
    onOpenChange: (open: boolean) => void
}

export function EditTeamCommentDialog({ open, team, onEdit, onOpenChange }: EditTeamCommentDialogProps) {

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Redigera kommentar för {team.name}</DialogTitle>
                    <DialogDescription>
                        Här kan du redigera kommentaren för bygglaget
                    </DialogDescription>
                </DialogHeader>
                <EditTeamCommentForm setOpen={onOpenChange} team={team} onEdit={onEdit} />
            </DialogContent>
        </Dialog>
    )
}
