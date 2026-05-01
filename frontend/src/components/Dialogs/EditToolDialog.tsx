import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { EditToolForm } from "@/components/Forms/EditToolForm"

import { Tool, SpecialTool } from "@blipp/db"
interface EditToolDialogProps {
    open: boolean
    tool: Tool
    specialTools: SpecialTool[]
    onEdit: (tools: Tool) => void
    onOpenChange: (open: boolean) => void
}

export function EditToolDialog({ open, tool, specialTools, onEdit, onOpenChange }: EditToolDialogProps) {

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Redigera {tool.name}</DialogTitle>
                    <DialogDescription>
                        Här kan du redigera verktyget
                    </DialogDescription>
                </DialogHeader>
                <EditToolForm setOpen={onOpenChange} tool={tool} specialTools={specialTools} onEdit={onEdit} />
            </DialogContent>
        </Dialog>
    )
}
