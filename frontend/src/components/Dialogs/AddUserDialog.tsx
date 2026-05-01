import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { AddUserForm } from "@/components/Forms/AddUserForm"
import { useState } from "react"

import { User } from "@blipp/db"
interface AddUserDialogProps {
    userData: User[]
    setUserData: (data: User[]) => void
}

export function AddUserDialog({ userData, setUserData }: AddUserDialogProps) {
    const [open, setOpen] = useState(false)

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full">Lägg till användare</Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>Lägg till användare</DialogTitle>
                    <DialogDescription>
                        Här lägger du till användare som du vill använda i Blippsystemet, CCs och CCCs.
                    </DialogDescription>
                </DialogHeader>
                <AddUserForm setOpen={setOpen} userData={userData} setUserData={setUserData} />
            </DialogContent>
        </Dialog>
    )
}
