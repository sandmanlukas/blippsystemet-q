import { deleteAuthUsers } from "@/api/user"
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

import { Auth } from "@blipp/db"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"

interface DeleteAuthUsersDialogProps {
    data: Auth[]
    onDelete: (users: Auth[]) => void
    setRowSelection?: (rowSelection: Auth[]) => void
    open: boolean
    onOpenChange: (open: boolean) => void
}

export const DeleteAuthUsersDialog = ({ data, onDelete, setRowSelection, open, onOpenChange }: DeleteAuthUsersDialogProps) => {
    const authHeader = useAuthHeader()

    const handleDelete = async () => {

        if (!authHeader) return;

        try {
            const usernames = data.map(user => user.username);
            if (usernames.includes('admin')) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Du kan inte ta bort admin.",
                    duration: 4000,
                })
                return;
            }

            const response = await deleteAuthUsers({ jwtToken: authHeader, ids: data.map(user => user.id) });
            onDelete(data);
            if (setRowSelection) setRowSelection([]);
            onOpenChange(false);

            toast({
                variant: "default",
                title: "Användare borttagna!",
                description: "Du har tagit bort " + response.length + " användare.",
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
                        Vill du verkligen ta bort dessa användare? De kommer inte att kunna logga in igen.
                    </DialogDescription>
                </DialogHeader>
                <ul className="mx-10">
                    {data && data.length > 0 && (
                        data.map((user) => (
                            <li key={user.id} className="list-disc">{user.username}</li>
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
