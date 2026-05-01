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
import { AddSeveralTeamsForm } from "../Forms/AddSeveralTeamsForm"

import { Team } from "@blipp/db"


interface MassAddTeamDialogProps {
    headers: DatabaseColumns[]
    setTeamData: (data: Team[]) => void
}

function columnInfo(columnName: string) {
    switch (columnName) {
        case 'name':
            return 'Namnet på bygglaget. Måste vara unikt.';
        case 'type':
            return 'Typ av lag. WAGON för ekipage, SPECIAL för lösnummer. Måste vara exakt WAGON eller SPECIAL.';
        case 'allowedQuantity':
            return 'Antal tillåtna utlånade verktyg samtidigt. Måste vara minst 1. 8st är standard.';
        case 'allowedRenters':
            return 'Antal uthyrningskort. Måste vara minst 2. 4st är standard.';
        case 'size':
            return 'Antal personer i laget. Måste vara minst 1.';
        default:
            return columnName;
    }
}

export function MassAddTeamsDialog({ headers, setTeamData }: MassAddTeamDialogProps) {
    const [open, setOpen] = useState(false);

    const csvConfig = mkConfig({ useKeysAsHeaders: true, filename: 'bygglag' });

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
                <Button variant="outline" className="w-full">Lägg till flera bygglag</Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <ScrollArea className="max-h-[75vh]">
                    <DialogHeader>
                        <DialogTitle>Lägg till flera bygglag</DialogTitle>
                        <DialogDescription className="text-left">
                            Här kan du lägga till flera bygglag samtidigt. Du laddar ner mallen nedan och fyller i den med data över de bygglagen du vill lägga till, sen laddar du upp den igen och klickar på knappen "Lägg till bygglag".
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
                    <AddSeveralTeamsForm setOpen={setOpen} setTeamData={setTeamData} />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
