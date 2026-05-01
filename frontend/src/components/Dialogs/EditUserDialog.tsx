import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { EditUserForm } from "@/components/Forms/EditUserForm"

import { User } from "@blipp/db"

interface EditUserDialogProps {
    open: boolean
    user: User
    onEdit: (user: User) => void
    onOpenChange: (open: boolean) => void
}

export function EditUserDialog({ open, user, onEdit, onOpenChange }: EditUserDialogProps) {

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Redigera {user.name}</DialogTitle>
                    <DialogDescription>
                        Här kan du redigera användaren
                    </DialogDescription>
                </DialogHeader>
                <EditUserForm setOpen={onOpenChange} user={user} onEdit={onEdit} />
            </DialogContent>
        </Dialog>
    )
}
