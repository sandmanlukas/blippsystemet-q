import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router";
import type { Team, Auth } from '@blipp/db'
import { fetchColumnsFromDB, fetchTeamsFromDB } from "@/api";
import { getTeamsColumns, getTeamsCommentsColumns } from "@/lib/columns";

import { MdOutlineSimCardDownload } from "react-icons/md";

import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import * as XLSX from 'xlsx';

import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader'
import useAuthTeam from 'react-auth-kit/hooks/useAuthUser';
import { useToast } from "@/hooks/use-toast";

import { DataTable } from "@/components/DataTable";
import { AddTeamDialog } from "@/components/Dialogs/AddTeamDialog";
import { DeleteTeamsDialog } from "@/components/Dialogs/DeleteTeamsDialog";
import { EditTeamDialog } from "@/components/Dialogs/EditTeamDialog";
import { MassAddTeamsDialog } from "@/components/Dialogs/MassAddTeamsDialog";
import { AddTeamCommentDialog } from "@/components/Dialogs/AddTeamCommentDialog";
import { EditTeamCommentDialog } from "@/components/Dialogs/EditTeamCommentDialog";
import { DeleteTeamsCommentsDialog } from "@/components/Dialogs/DeleteTeamsCommentsDialog";

export interface DatabaseColumns {
    column_name: string
}

export default function TeamsPage() {
    const [teams, setTeams] = useState<Team[]>([])
    const [teamsWithComments, setTeamsWithComments] = useState<Team[]>([])
    const [databaseColumns, setDatabaseColumns] = useState<DatabaseColumns[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const { toast } = useToast()
    const authHeader = useAuthHeader();
    const team = useAuthTeam<Auth>();
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [isDeleteCommentDialogOpen, setDeleteCommentDialogOpen] = useState(false)
    const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
    const [isEditDialogOpen, setEditDialogOpen] = useState(false)
    const [isEditCommentDialogOpen, setEditCommentDialogOpen] = useState(false)

    const role = team?.role;

    const onDelete = useCallback((team: Team) => {
        setDeleteDialogOpen(true)
        setSelectedTeam(team)
    }, [])
    const onEdit = useCallback((team: Team) => {
        setEditDialogOpen(true)
        setSelectedTeam(team)
    }, [])

    const onDeleteComment = useCallback((team: Team) => {
        setDeleteCommentDialogOpen(true)
        setSelectedTeam(team)
    }, [])
    const onEditComment = useCallback((team: Team) => {
        setEditCommentDialogOpen(true)
        setSelectedTeam(team)
    }, [])

    const columns = useMemo(() => getTeamsColumns({ onEdit: onEdit, onDelete: onDelete }), [onDelete, onEdit]);
    const commentsColumns = useMemo(() => getTeamsCommentsColumns({ onEdit: onEditComment, onDelete: onDeleteComment }), [onEditComment, onDeleteComment]);

    useEffect(() => {
        const filtered = teams.filter(team => team.comment);
        setTeamsWithComments(filtered);
    }, [teams]);

    const updateTeamsAfterDeletion = (deletedTeams: Team[]) => {
        setTeams(prevTeams => prevTeams.filter(team => !deletedTeams.map(deletedTeam => deletedTeam.id).includes(team.id)));
    }

    const updateTeamsAfterCommentDeletion = (teamsWithDeletedComments: Team[]) => {
        setTeams(prevTeams => prevTeams.map(team => {
            if (teamsWithDeletedComments.map(t => t.id).includes(team.id)) {
                return { ...team, comment: null };
            }
            return team;
        }));
    }

    const updateTeamsAfterEdit = (updatedTeam: Team) => {
        setTeams(prevTeams => prevTeams.map(team => team.id === updatedTeam.id ? updatedTeam : team));
    }

    useEffect(() => {

        const fetchTeams = async () => {
            try {
                if (!authHeader) return;
                const teams = await fetchTeamsFromDB({ jwtToken: authHeader })
                setTeams(teams)

                const teamsWithComments = teams.filter(team => team.comment)
                setTeamsWithComments(teamsWithComments)

                const databaseColumns = await fetchColumnsFromDB({ jwtToken: authHeader });
                setDatabaseColumns(databaseColumns)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta bygglag.",
                    duration: 4000,
                })
                console.error('Error fetching teams:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchTeams()
    }, [authHeader, toast])

    const handleExport = (teams: Team[]) => {
        const workbook = XLSX.utils.book_new();
        let data: { lag: string, kommentar: string }[] = [];
        teams.forEach((team) => {
            data.push({
                lag: team.name,
                kommentar: team.comment ?? '',
            });
        });
        const worksheet = XLSX.utils.json_to_sheet(data);
        worksheet['!cols'] = [
            { wch: 20 },
            { wch: 40 },
        ];

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Kommentarer');
        XLSX.writeFile(workbook, `bygglags-kommentarer-blippsystemet-${new Date().toLocaleDateString('sv-SE')}.xlsx`);
    }


    if (role !== 'ADMIN') return <Navigate to={'/'} replace />

    return (
        <div className="container ml-2">
            <h2 className="text-lg font-bold">Information</h2>
            <DataTable
                entityName="bygglag"
                columns={columns}
                data={teams}
                loading={loading}
                onDelete={updateTeamsAfterDeletion}
                addDialogComponent={<AddTeamDialog teamData={teams} setTeamData={setTeams} />}
                massAddDialogComponent={<MassAddTeamsDialog headers={databaseColumns} setTeamData={setTeams} />}
                deleteDialogComponent={({ data, onDelete, open, onOpenChange, setRowSelection }) => (
                    <DeleteTeamsDialog
                        data={data}
                        onDelete={onDelete}
                        open={open}
                        onOpenChange={onOpenChange}
                        setRowSelection={setRowSelection}
                    />
                )}
            />
            {isDeleteDialogOpen && selectedTeam && (
                <DeleteTeamsDialog
                    data={[selectedTeam]}
                    onDelete={updateTeamsAfterDeletion}
                    open={isDeleteDialogOpen}
                    onOpenChange={setDeleteDialogOpen}
                />
            )}
            {isEditDialogOpen && selectedTeam && (
                <EditTeamDialog
                    team={selectedTeam}
                    onEdit={updateTeamsAfterEdit}
                    open={isEditDialogOpen}
                    onOpenChange={setEditDialogOpen}
                />
            )}
            <span className="flex gap-2 items-center">
                <h2 className="text-lg font-bold">Kommentarer</h2>
                {teamsWithComments.length > 0 && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger>
                                <MdOutlineSimCardDownload size={20} onClick={() => handleExport(teamsWithComments)} />
                            </TooltipTrigger>
                            <TooltipContent>
                                Ladda ner kommentarer för bygglagen.
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
            </span>
            <p className="mb-2 text-sm md:text-md">Här nedanför kan du lägga till kommentarer till på lagen, t.ex. om ett lag ska deppa för något eller om det är något specifikt du vill spara.</p>
            <DataTable
                entityName="bygglag"
                removalName="kommentarer"
                columns={commentsColumns}
                data={teamsWithComments}
                addDialogComponent={<AddTeamCommentDialog teamData={teams} setTeamData={setTeams} />}
                loading={loading}
                onDelete={updateTeamsAfterCommentDeletion}
                deleteDialogComponent={({ data, onDelete, open, onOpenChange, setRowSelection }) => (
                    <DeleteTeamsCommentsDialog
                        data={data}
                        onDelete={onDelete}
                        open={open}
                        onOpenChange={onOpenChange}
                        setRowSelection={setRowSelection}
                    />
                )}
            />
            {isDeleteCommentDialogOpen && selectedTeam && (
                <DeleteTeamsCommentsDialog
                    data={[selectedTeam]}
                    onDelete={updateTeamsAfterCommentDeletion}
                    open={isDeleteCommentDialogOpen}
                    onOpenChange={setDeleteCommentDialogOpen}
                />
            )}
            {isEditCommentDialogOpen && selectedTeam && (
                <EditTeamCommentDialog
                    team={selectedTeam}
                    onEdit={updateTeamsAfterEdit}
                    open={isEditCommentDialogOpen}
                    onOpenChange={setEditCommentDialogOpen}
                />
            )}
        </div>
    );
}
