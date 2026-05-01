import { TeamWithWishes } from '@/api'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export interface TeamListProps {
    teams: TeamWithWishes[],
    setSelectedTeam(team: TeamWithWishes): void
}

export default function TeamList({ teams, setSelectedTeam }: TeamListProps) {

    return (
        <Table className="mt-2 mx-auto min-w-[500px] max-w-[1000px]">
        <TableCaption>Önskningar hos lag</TableCaption>
        <TableHeader>
            <TableRow>
                <TableHead className="w-[250px]">Namn</TableHead>
                <TableHead className="w-[100px] text-right">Klädönskningar</TableHead>
                <TableHead className="w-[100px] text-right">Prylönskningar</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
            {teams.map((team) => (
                <TableRow key={team.id} onClick={() => setSelectedTeam(team)} className='cursor-pointer'>
                    <TableCell className="w-[250px] font-medium">{team.name}</TableCell>
                    <TableCell className="w-[100px] text-right">{team.clothesWishes.length}</TableCell>
                    <TableCell className="w-[100px] text-right">{team.thingWishes.length}</TableCell>
                </TableRow>
            ))}
        </TableBody>
    </Table>
    )

}