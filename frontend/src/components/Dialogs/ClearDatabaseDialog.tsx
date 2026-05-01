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
import { useState } from "react";
import { Input } from "@/components/ui/input";
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader";
import { toast } from "@/hooks/use-toast";
import { resetDatabase } from "@/api";

interface ClearDatabaseDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function ClearDatabaseDialog({ open, onOpenChange }: ClearDatabaseDialogProps) {
    const [inputValue, setInputValue] = useState("");
    const authHeader = useAuthHeader();


    const confirmDatabaseClear = "Rensa databasen";

    const handleClearDatabase = async () => {
        if (!authHeader) return;

        try {
            await resetDatabase({ jwtToken: authHeader });
            toast({
                variant: "default",
                title: "Databasen har rensats!",
                description: "Du har rensat databasen. Alla lag, uthyrare, CCs, transaktioner, etc har tagits bort.",
                duration: 4000,
            })
            onOpenChange(false);
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Misslyckades med att rensa databasen.',
                duration: 4000,
            })
        }
    }

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="w-11/12 sm:max-w-md rounded-sm">
            <AlertDialogHeader>
                    <AlertDialogTitle>Rensa databasen</AlertDialogTitle>
                    <AlertDialogDescription>
                        Detta kommer att rensa alla uthyrare, lag, transaktioner från databasen. Detta går inte att ångra. Alla verktyg kommer att vara kvar.
                    </AlertDialogDescription>
                    <AlertDialogDescription>
                        Skriv in <span className="font-bold">"{confirmDatabaseClear}"</span> för att kunna rensa databasen.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <Input
                    type="text"
                    placeholder=""
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                />
                <AlertDialogFooter className="flex flex-row items-center justify-between w-full">
                    <AlertDialogCancel className="m-0">Avbryt</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleClearDatabase}
                        disabled={inputValue !== confirmDatabaseClear}
                        className="bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90"
                    >
                        Rensa databasen
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
