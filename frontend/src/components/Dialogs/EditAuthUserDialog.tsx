import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { EditAuthUserForm } from "@/components/Forms/EditAuthUserForm"

import { Auth } from "@blipp/db"

interface EditAuthUserDialogProps {
    open: boolean
    user: Auth
    onEdit: (user: Auth) => void
    onOpenChange: (open: boolean) => void
}

export function EditAuthUserDialog({ open, user, onEdit, onOpenChange }: EditAuthUserDialogProps) {

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Redigera {user.username}</DialogTitle>
                    <DialogDescription>
                        Här kan du redigera användaren
                    </DialogDescription>
                </DialogHeader>
                <EditAuthUserForm setOpen={onOpenChange} user={user} onEdit={onEdit} />
            </DialogContent>
        </Dialog>
    )
}
