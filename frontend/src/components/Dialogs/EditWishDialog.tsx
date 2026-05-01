import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { EditWishForm } from "@/components/Forms/EditWishForm"

import { Wish } from "@blipp/db"

interface EditWishDialogProps {
    open: boolean
    wish: Wish
    onEdit: (wishs: Wish) => void
    onOpenChange: (open: boolean) => void
}

export function EditWishDialog({ open, wish, onEdit, onOpenChange }: EditWishDialogProps) {

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Redigera {wish.name}</DialogTitle>
                    <DialogDescription>
                        Här kan du redigera typen av verktyget
                    </DialogDescription>
                </DialogHeader>
                <EditWishForm setOpen={onOpenChange} wish={wish} onEdit={onEdit} />
            </DialogContent>
        </Dialog>
    )
}
