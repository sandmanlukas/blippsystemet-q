import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { RenterWithTeam } from "@/api/renter"

interface ConfirmTransactionDialogProps {
    open: boolean
    renter: RenterWithTeam
    onOpenChange: (open: boolean) => void
    setCurrentRenter: (renter: RenterWithTeam | null) => void
}

export function RemoveCurrentTeamDialog({ open, renter, onOpenChange, setCurrentRenter }: ConfirmTransactionDialogProps) {

    const handleRemoveTeam = async () => {
        localStorage.removeItem('currentRenter');
        setCurrentRenter(null);
    }

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <AlertDialogHeader>
                    <AlertDialogTitle>Vill du forsätta låna ut/lämna tillbaka verktyg till {renter.team.name}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Om du klickar på Nej, kommer du att bli utloggad från detta lag.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Ja</AlertDialogCancel>
                    <AlertDialogAction onClick={handleRemoveTeam}>
                        Nej, logga ut från detta lag
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
