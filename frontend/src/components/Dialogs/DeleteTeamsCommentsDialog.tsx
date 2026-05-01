import { deleteTeamsComments } from "@/api"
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

import { Team } from "@blipp/db"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"

interface DeleteTeamsCommentsDialogProps {
    data: Team[]
    onDelete: (teams: Team[]) => void
    setRowSelection?: (rowSelection: Team[]) => void
    open: boolean
    onOpenChange: (open: boolean) => void
}

export const DeleteTeamsCommentsDialog = ({ data, onDelete, setRowSelection, open, onOpenChange }: DeleteTeamsCommentsDialogProps) => {
    const authHeader = useAuthHeader()

    const handleDelete = async () => {

        if (!authHeader) return;

        try {
            const response = await deleteTeamsComments({ jwtToken: authHeader, ids: data.map(team => team.id) });
            onDelete(data);
            if (setRowSelection) setRowSelection([]);
            onOpenChange(false);

            toast({
                variant: "default",
                title: "Bygglag borttagna!",
                description: "Du har tagit bort " + response.count + " kommentarer.",
                duration: 4000,
            })

        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: "Det var ett problem med att ta bort kommentarer.",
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
                    <DialogTitle>Ta bort kommentarer</DialogTitle>
                    <DialogDescription>
                        Vill du verkligen ta bort kommentarer för dessa bygglag?
                    </DialogDescription>
                </DialogHeader>
                <ul className="mx-10">
                    {data && data.length > 0 && (
                        data.map((team) => (
                            <li key={team.id} className="list-disc">{team.name}</li>
                        ))
                    )}
                </ul>
                <DialogFooter className="">
                    <Button variant="destructive" onClick={handleDelete} className="border-none">
                        Yeeta skiten!
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
