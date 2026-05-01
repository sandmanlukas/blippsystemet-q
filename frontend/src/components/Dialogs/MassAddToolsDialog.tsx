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
import { AddSeveralToolsForm } from "@/components/Forms/AddSeveralToolsForm"

import { Tool } from "@blipp/db"


interface MassAddToolDialogProps {
    headers: DatabaseColumns[]
    setTools: (data: Tool[]) => void
}

function columnInfo(columnName: string) {
    switch (columnName) {
        case 'name':
            return 'Namnet på verktyget. Måste vara unikt.';
        case 'description':
            return 'Beskrivning av verktyget. Kan vara tomt.';
        case 'quantity':
            return 'Antal verktyg som finns. Om det finns väldigt många så sätt det till -1.';
        case 'commonTool':
            return 'Om det är ett vanligt verktyg eller inte. Måste vara true eller false.';
        case 'countTowardsAllowedQuantity':
            return 'Om verktyget räknas mot tillåtet antal verktyg, t.ex. skyddsutrusning borde inte räknas mot det. Måste vara true eller false.';
        case 'specialToolId':
            return 'Om verktyget är ett speciellt verktyg såsom skruvdragare eller cirkelsåg. Måste vara namnet på ett av de alternativen som redan finns i databasen. Lämna tomt om det inte är ett speciellt verktyg.';
        default:
            return columnName;
    }
}

export function MassAddToolsDialog({ headers, setTools }: MassAddToolDialogProps) {
    const [open, setOpen] = useState(false);

    const csvConfig = mkConfig({ useKeysAsHeaders: true, filename: 'verktyg' });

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
                <Button variant="outline" className="w-full">Lägg till flera verktyg</Button>
            </DialogTrigger>
            <DialogContent className="w-11/12 sm:max-w-md rounded-sm">
                <ScrollArea className="max-h-[75vh]">
                    <DialogHeader>
                        <DialogTitle>Lägg till flera verktyg</DialogTitle>
                        <DialogDescription className="text-left">
                            Här kan du lägga till flera verktyg samtidigt. Du laddar ner mallen nedan och fyller i den med data över de verktygen du vill lägga till, sen laddar du upp den igen och klickar på knappen "Lägg till verktyg".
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
                    <AddSeveralToolsForm setOpen={setOpen} setToolData={setTools} />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
