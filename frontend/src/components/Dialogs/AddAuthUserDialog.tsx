import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { AddAuthUserForm } from "@/components/Forms/AddAuthUserForm"
import { useState } from "react"

import { Auth } from "@blipp/db"

interface AddAuthUserDialogProps {
    userData: Auth[]
    setUserData: (data: Auth[]) => void
}

export function AddAuthUserDialog({ userData, setUserData }: AddAuthUserDialogProps) {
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
                        Här lägger du till användare som du vill använda logga in i Blippsystemet med, detta är bara för CCC.
                    </DialogDescription>
                </DialogHeader>
                <AddAuthUserForm setOpen={setOpen} userData={userData} setUserData={setUserData} />
            </DialogContent>
        </Dialog>
    )
}
