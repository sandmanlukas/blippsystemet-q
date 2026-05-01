import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { AddToolForm } from "@/components/Forms/AddToolForm"
import { useState } from "react"

import { Tool, SpecialTool } from "@blipp/db"
interface AddToolDialogProps {
    toolData: Tool[]
    specialTools: SpecialTool[]
    setToolData: (data: Tool[]) => void
}

export function AddToolDialog({ toolData, specialTools, setToolData }: AddToolDialogProps) {
    const [open, setOpen] = useState(false)

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full">Lägg till verktyg</Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Lägg till verktyg</DialogTitle>
                    <DialogDescription>
                        Här lägger du till verktyg som du vill använda i Blippsystemet
                    </DialogDescription>
                </DialogHeader>
                <AddToolForm setOpen={setOpen} specialTools={specialTools} toolData={toolData} setToolData={setToolData} />
            </DialogContent>
        </Dialog>
    )
}
