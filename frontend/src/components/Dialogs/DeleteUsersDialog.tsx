import { deleteUsers } from "@/api/user"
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

import { User } from "@blipp/db"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"

interface DeleteUsersDialogProps {
    data: User[]
    onDelete: (users: User[]) => void
    setRowSelection?: (rowSelection: User[]) => void
    open: boolean
    onOpenChange: (open: boolean) => void
}

export const DeleteUsersDialog = ({ data, onDelete, setRowSelection, open, onOpenChange }: DeleteUsersDialogProps) => {
    const authHeader = useAuthHeader()

    const handleDelete = async () => {

        if (!authHeader) return;

        try {
            const response = await deleteUsers({ jwtToken: authHeader, ids: data.map(user => user.id) });
            onDelete(data);
            if (setRowSelection) setRowSelection([]);
            onOpenChange(false);

            toast({
                variant: "default",
                title: "Användare borttagna!",
                description: "Du har tagit bort " + response.count + " användare.",
                duration: 4000,
            })

        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: "Det var ett problem med att ta bort användare.",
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
                    <DialogTitle>Ta bort användare</DialogTitle>
                    <DialogDescription>
                        Vill du verkligen ta bort dessa användare?
                    </DialogDescription>
                </DialogHeader>
                <ul className="mx-10">
                    {data && data.length > 0 && (
                        data.map((user) => (
                            <li key={user.id} className="list-disc">{user.name}</li>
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
