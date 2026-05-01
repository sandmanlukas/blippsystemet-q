import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { DatabaseColumns } from "@/pages/TeamsPage"
import { useState } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"

import { mkConfig, generateCsv, download } from "export-to-csv";
import { AddSeveralUsersForm } from "@/components/Forms/AddSeveralUsersForm"

import { User } from "@blipp/db"


interface MassAddUserDialogProps {
    headers: DatabaseColumns[]
    setUsers: (data: User[]) => void
}

function columnInfo(columnName: string) {
    switch (columnName) {
        case 'name':
            return 'Namnet på användaren. Måste vara unikt.';
        case 'role':
            return 'Användarens roll. Måste vara en av CC, CCC.';
        default:
            return columnName;
    }
}

export function MassAddUsersDialog({ headers, setUsers }: MassAddUserDialogProps) {
    const [open, setOpen] = useState(false);

    const csvConfig = mkConfig({ useKeysAsHeaders: true, filename: 'användare' });

    const handleTemplateDownload = () => {
        const data = headers.reduce((acc: Record<string, string>, header) => {
            acc[header.column_name] = '';
            return acc;
        }, {} as Record<string, string>);
        const csv = generateCsv(csvConfig)([data]);
        download(csvConfig)(csv);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full">Lägg till flera användare</Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <ScrollArea className="max-h-[75vh]">
                    <DialogHeader>
                        <DialogTitle>Lägg till flera verktyg</DialogTitle>
                        <DialogDescription className="text-left">
                            Här kan du lägga till flera användare samtidigt. Du laddar ner mallen nedan och fyller i den med data över de användare du vill lägga till, sen laddar du upp den igen och klickar på knappen "Lägg till användare".
                            Filen du laddar ner kommer vara en CSV-fil som du kan öppna i Excel eller liknande program för att lägga in data.
                        </DialogDescription>
                        <DialogDescription className="text-left">
                            P.S. Filen måste vara kommaavgränsad, och inte använda t.ex. semikolon som avgränsare. Om man använder Numbers på Mac så kan det vara så att den avgränsar med semikolon istället, då behöver man ändra program. Google Sheets brukar fungera bra.
                        </DialogDescription>
                        <DialogDescription className="text-left">
                            Nedan ser du alla kolumner som finns i databasen och som måste fyllas i med data och hur de ska fyllas i.
                        </DialogDescription>
                    </DialogHeader>
                    {headers.map((header, index) => (
                        <div key={`${header.column_name}-${index}`} className="mb-1">
                            <span className="font-semibold text-lg">{header.column_name}</span>
                            <span className="block ml-2 text-gray-600">{columnInfo(header.column_name)}</span>
                        </div>
                    ))}
                    <Button className="w-full my-2" onClick={handleTemplateDownload}>Ladda ner mall</Button>
                    <AddSeveralUsersForm setOpen={setOpen} setUserData={setUsers} />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
