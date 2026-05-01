import { deleteSpecialTools } from "@/api/tool"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "@/hooks/use-toast"

import { SpecialTool, Tool } from "@blipp/db"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"

interface DeleteSpecialToolsDialogProps {
    data: SpecialTool[]
    onDelete: (specialTools: SpecialTool[]) => void
    setRowSelection?: (rowSelection: SpecialTool[]) => void
    open: boolean
    onOpenChange: (open: boolean) => void
    setTools: React.Dispatch<React.SetStateAction<Tool[]>>
}

export const DeleteSpecialToolsDialog = ({ data, onDelete, setRowSelection, open, onOpenChange, setTools }: DeleteSpecialToolsDialogProps) => {
    const authHeader = useAuthHeader()

    const handleDelete = async () => {

        if (!authHeader) return;

        try {
            const response = await deleteSpecialTools({ jwtToken: authHeader, ids: data.map(tool => tool.id) });
            setTools(prevTools => prevTools.filter(tool => !response.deletedTools.includes(tool.id)));
            onDelete(data);
            if (setRowSelection) setRowSelection([]);
            onOpenChange(false);

            toast({
                variant: "default",
                title: "Verktyg borttagna!",
                description: "Du har tagit bort " + response.count + " verktyg.",
                duration: 4000,
            })

        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: "Det var ett problem med att ta bort verktyg.",
                duration: 4000,
            })
            console.error(error)
        }
    }

    const handleClose = (open: boolean) => {
        onOpenChange(open);
        if (!open && setRowSelection) setRowSelection([]);
    }

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Ta bort verktyg</DialogTitle>
                    <DialogDescription>
                        Vill du verkligen ta bort dessa typer av verktyg?
                    </DialogDescription>
                </DialogHeader>
                <ul className="mx-10">
                    {data && data.length > 0 && (
                        data.map((tool) => (
                            <li key={tool.id} className="list-disc">{tool.name}</li>
                        ))
                    )}
                </ul>
                <DialogFooter className="">
                    <Button variant="destructive" onClick={handleDelete}>
                        Yeeta skiten!
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
