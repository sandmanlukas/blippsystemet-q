import { TeamWithWishes } from "@/api"
import { deleteWishes } from "@/api/wish"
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

import { Wish, WishType } from "@blipp/db"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"

interface DeleteWishesDialogProps {
    data: Wish[]
    open: boolean
    type: WishType
    onDelete: (wishes: Wish[]) => void
    setRowSelection?: (rowSelection: Wish[]) => void
    onOpenChange: (open: boolean) => void
    setTeam: React.Dispatch<React.SetStateAction<TeamWithWishes>>
}

export const DeleteWishesDialog = ({ data, open, type, onDelete, setRowSelection, onOpenChange, setTeam }: DeleteWishesDialogProps) => {
    const authHeader = useAuthHeader()

    const handleDelete = async () => {

        if (!authHeader) return;

        try {
            const response = await deleteWishes({ jwtToken: authHeader, ids: data.map(tool => tool.id) });
            setTeam((prevTeam: TeamWithWishes) => {
                if (type === "CLOTHES") {
                    return {
                        ...prevTeam,
                        clothesWishes: prevTeam.clothesWishes.filter((wish: Wish) => !response.ids.includes(wish.id)),
                    };
                } else {
                    return {
                        ...prevTeam,
                        thingWishes: prevTeam.thingWishes.filter((wish: Wish) => !response.ids.includes(wish.id)),
                    };
                }
            });
            onDelete(data);
            if (setRowSelection) setRowSelection([]);
            onOpenChange(false);

            toast({
                variant: "default",
                title: "Önskningar borttagna!",
                description: "Du har tagit bort " + response.count + " önskningar.",
                duration: 4000,
            })

        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: "Det var ett problem med att ta bort önskningar.",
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
                    <DialogTitle>Ta bort önskningar</DialogTitle>
                    <DialogDescription>
                        Vill du verkligen ta bort dessa önskningar?
                    </DialogDescription>
                </DialogHeader>
                <ul className="mx-10">
                    {data && data.length > 0 && (
                        data.map((wish) => (
                            <li key={wish.id} className="list-disc">{wish.name}</li>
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
