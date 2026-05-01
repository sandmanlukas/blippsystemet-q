import { deleteTools } from "@/api/tool"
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

import { Tool } from "@blipp/db"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
interface DeleteToolsDialogProps {
    data: Tool[]
    onDelete: (tools: Tool[]) => void
    setRowSelection?: (rowSelection: Tool[]) => void
    open: boolean
    onOpenChange: (open: boolean) => void
}

export const DeleteToolsDialog = ({ data, onDelete, setRowSelection, open, onOpenChange }: DeleteToolsDialogProps) => {
    const authHeader = useAuthHeader()

    const handleDelete = async () => {

        if (!authHeader) return;

        try {
            const response = await deleteTools({ jwtToken: authHeader, ids: data.map(tool => tool.id) });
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
                        Vill du verkligen ta bort dessa verktyg? Detta kommer ta bort verktyget från alla lag och kommer att ta bort alla transaktioner som verktyget har använts i.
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
