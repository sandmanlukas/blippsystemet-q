import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { EditTeamForm } from "@/components/Forms/EditTeamForm"

import { Team } from "@blipp/db"

interface EditTeamDialogProps {
    open: boolean
    team: Team
    onEdit: (team: Team) => void
    onOpenChange: (open: boolean) => void
}

export function EditTeamDialog({ open, team, onEdit, onOpenChange }: EditTeamDialogProps) {

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Redigera {team.name}</DialogTitle>
                    <DialogDescription>
                        Här kan du redigera bygglaget
                    </DialogDescription>
                </DialogHeader>
                <EditTeamForm setOpen={onOpenChange} team={team} onEdit={onEdit} />
            </DialogContent>
        </Dialog>
    )
}
