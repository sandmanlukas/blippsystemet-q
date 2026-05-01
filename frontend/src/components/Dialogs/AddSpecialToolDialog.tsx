import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { AddSpecialToolForm } from "@/components/Forms/AddSpecialToolForm"
import { useState } from "react"

import { SpecialTool } from "@blipp/db"
interface AddSpecialToolDialogProps {
    toolData: SpecialTool[]
    setToolData: (data: SpecialTool[]) => void
}

export function AddSpecialToolDialog({ toolData, setToolData }: AddSpecialToolDialogProps) {
    const [open, setOpen] = useState(false)

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="min-w-full">Lägg till typ av verktyg</Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Lägg till typ av verktyg</DialogTitle>
                    <DialogDescription>
                        Här lägger du till typer av verktyg som du vill använda i Blippsystemet, såsom Skruvdragare, Cirkelsåg, etc.
                    </DialogDescription>
                </DialogHeader>
                <AddSpecialToolForm setOpen={setOpen} toolData={toolData} setToolData={setToolData} />
            </DialogContent>
        </Dialog>
    )
}
