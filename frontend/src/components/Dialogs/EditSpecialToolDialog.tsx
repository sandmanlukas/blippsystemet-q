import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { EditSpecialToolForm } from "@/components/Forms/EditSpecialToolForm"

import { SpecialTool } from "@blipp/db"
interface EditSpecialToolDialogProps {
    open: boolean
    tool: SpecialTool
    onEdit: (tools: SpecialTool) => void
    onOpenChange: (open: boolean) => void
}

export function EditSpecialToolDialog({ open, tool, onEdit, onOpenChange }: EditSpecialToolDialogProps) {

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Redigera {tool.name}</DialogTitle>
                    <DialogDescription>
                        Här kan du redigera typen av verktyget
                    </DialogDescription>
                </DialogHeader>
                <EditSpecialToolForm setOpen={onOpenChange} tool={tool} onEdit={onEdit} />
            </DialogContent>
        </Dialog>
    )
}
