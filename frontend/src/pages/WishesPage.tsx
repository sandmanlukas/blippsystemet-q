import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { Auth, Wish, } from '@blipp/db'
import { useToast } from "@/hooks/use-toast";
import { useAuthMode } from "@/contexts/AuthModeContext";
import * as XLSX from 'xlsx';

import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader'
import useAuthUser from 'react-auth-kit/hooks/useAuthUser';

import { TiArrowLeftThick } from "react-icons/ti";
import { MdOutlineSimCardDownload } from "react-icons/md";

import { fetchWishesFromDb, TeamWithWishes } from "@/api/wish";
import WishesTable from "@/components/WishesTable";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { AddWishDialog } from "@/components/Dialogs/AddWishDialog";
import TeamList from "@/components/TeamList";
import { Button } from "@/components/ui/button";
import GroupedWishesTable from "@/components/GroupedWishesTable";
import { fetchAllTeamsWishTransactionsFromDB, TeamWishTransactionsGrouped } from "@/api";

export default function WishesPage() {
    const authHeader = useAuthHeader();
    const user = useAuthUser<Auth>();
    const { authMode } = useAuthMode();
    const [teamWishes, setTeamWishes] = useState<TeamWithWishes[]>([])
    const [selectedTeam, setSelectedTeam] = useState<TeamWithWishes | null>(null)
    const [groupedThingWishes, setGroupedThingWishes] = useState<{ [key: string]: { amount: number, unit: string } }>({})
    const [groupedClothesWishes, setGroupedClothesWishes] = useState<{ [key: string]: { amount: number, unit: string } }>({})
    const [allTeamsTransactions, setAllTeamsTransactions] = useState<TeamWishTransactionsGrouped>({})
    // const [allTeamsTransactions, setAllTeamsTransactions] = useState<TeamWishTransactionsGrouped>({})

    const [loading, setLoading] = useState<boolean>(true)
    const { toast } = useToast()

    const role = user?.role;

    useEffect(() => {

        const fetchWishes = async () => {
            try {
                if (!authHeader) return;
                const teamWishes = await fetchWishesFromDb({ jwtToken: authHeader })

                teamWishes.forEach((team) => {
                    team.thingWishes.forEach((wish: Wish) => {
                        const nameUnit = `${wish.name}_${wish.unit}`;
                        if (!groupedThingWishes[nameUnit]) {
                            groupedThingWishes[nameUnit] = { amount: 0, unit: wish.unit };
                        }
                        groupedThingWishes[nameUnit].amount += wish.amount;
                    })
                    team.clothesWishes.forEach((wish: Wish) => {
                        const nameUnit = `${wish.name}_${wish.unit}`;
                        if (!groupedClothesWishes[nameUnit]) {
                            groupedClothesWishes[nameUnit] = { amount: 0, unit: wish.unit };
                        }
                        groupedClothesWishes[nameUnit].amount += wish.amount;
                    })
                });
                setGroupedThingWishes(groupedThingWishes);
                setGroupedClothesWishes(groupedClothesWishes);
                setTeamWishes(teamWishes)

            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta önskningar.",
                    duration: 4000,
                })
                console.error('Error fetching wishes:', error)
            } finally {
                setLoading(false)
            }
        }

        const fetchAllTeamsWishTransactions = async () => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const allTeamsTransactions = await fetchAllTeamsWishTransactionsFromDB({ jwtToken: authHeader, isLoan: false })
                setAllTeamsTransactions(allTeamsTransactions)
                // setWishTransactions(wishTransactions)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta alla lags transaktioner.",
                    duration: 4000,
                })
                console.error('Error fetching tools:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchWishes()
        fetchAllTeamsWishTransactions()
    }, [authHeader, toast])

    useEffect(() => {
        if (selectedTeam) {
            setTeamWishes((prevTeamWishes) =>
                prevTeamWishes.map((team) =>
                    team.id === selectedTeam.id ? selectedTeam : team
                )
            );
        }
    }, [selectedTeam])

    const handleExport = (transactions: TeamWishTransactionsGrouped, type: "THING" | "CLOTHES") => {
        const workbook = XLSX.utils.book_new();
        Object.entries(transactions).forEach(([teamName, info]) => {
            let transactions = type === 'THING' ? info.thingTransactions : info.clothesTransactions;
            transactions = transactions.filter((t) => t.remark);

            if (transactions.length === 0) return;
            const data = transactions.map((t, i) => {

                const wishes = t.wishes.map((w: Wish) => w.name).join(', ');
                if (i === 0) {
                    return {
                        lag: teamName,
                        önskningar: wishes,
                        kommentar: t.remark?.remark ?? '',
                    };
                } else {
                    return {
                        lag: '',
                        önskningar: wishes,
                        kommentar: t.remark?.remark ?? '',
                    };
                }
            });

            if (data.length === 0) {
                data.push({
                    lag: '',
                    önskningar: '',
                    kommentar: '',
                });
            };
            const worksheet = XLSX.utils.json_to_sheet(data);
            worksheet['!cols'] = [
                { wch: 20 },
                { wch: 30 },
                { wch: 40 },
            ];

            XLSX.utils.book_append_sheet(workbook, worksheet, teamName);
        });

        if (workbook.SheetNames.length === 0) {
            toast({
                variant: "destructive",
                title: "Inga kommentarer.",
                description: 'Transaktionerna har inga kommentarer (därmed ingen deppinformation).',
                duration: 4000,
            });
            return;
        }
        XLSX.writeFile(workbook, `återlämningsinfo-${type === 'THING' ? 'prylar' : 'kläder'}-blippsystemet-${new Date().toLocaleDateString('sv-SE')}.xlsx`);
    }

    if (!role || !['GARDVAR', 'KLADCHEF', 'ADMIN'].includes(role)) return <Navigate to={'/'} replace />

    return (
        <div className="container mx-auto max-w-screen-lg">
            {!selectedTeam ? (
                <div className="mt-4 mx-2 overflow-x-auto">
                    <div className="flex gap-2 items-center">
                        <h2 className="text-lg font-bold">Önskningar</h2>
                        {Object.keys(allTeamsTransactions).length > 0 && (
                            <>
                                {authMode === 'GARDVAR' && (
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <MdOutlineSimCardDownload size={20} onClick={() => handleExport(allTeamsTransactions, 'THING')} />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                Exportera återlämningsinfo till Excel (Prylar)
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                )}
                                {authMode === 'KLADCHEF' && (
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <MdOutlineSimCardDownload size={20} onClick={() => handleExport(allTeamsTransactions, 'CLOTHES')} />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                Exportera återlämningsinfo till Excel (Kläder)
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                )}
                            </>
                        )}
                    </div>
                    <p>Här nedan listas alla lag och deras önskningar. Tryck på ett lag i tabellen för att se/lägg till/redigera önskningar.</p>
                    <TeamList teams={teamWishes} setSelectedTeam={setSelectedTeam} />
                    {authMode === 'GARDVAR' && <GroupedWishesTable groupedWishes={groupedThingWishes} />}
                    {authMode === 'KLADCHEF' && <GroupedWishesTable groupedWishes={groupedClothesWishes} />}
                </div>
            ) : (
                <div className="my-4 mx-2" key={selectedTeam.id}>
                    <div className="flex justify-between items-center">
                        <h2 className="ml-2text-xl font-bold">{selectedTeam.name}</h2>
                        <Button size="sm" onClick={() => setSelectedTeam(null)} className="mb-2">
                            <TiArrowLeftThick className="h-4 w-4" />
                            <span className="ml-2">Tillbaka</span>
                        </Button>
                    </div>
                    <Tabs defaultValue={authMode === 'GARDVAR' ? 'thing' : 'clothes'}>
                        <TabsList>
                            <TabsTrigger value="clothes">Klädönskningar</TabsTrigger>
                            <TabsTrigger value="thing">Prylönskningar</TabsTrigger>
                        </TabsList>
                        <TabsContent value="clothes">
                            <WishesTable
                                wishes={selectedTeam.clothesWishes}
                                type="CLOTHES"
                                loading={loading}
                                setTeam={setSelectedTeam as React.Dispatch<React.SetStateAction<TeamWithWishes>>}
                                addDialogComponent={<AddWishDialog type='CLOTHES' team={selectedTeam} setTeam={setSelectedTeam as React.Dispatch<React.SetStateAction<TeamWithWishes>>} />}
                            />
                        </TabsContent>
                        <TabsContent value="thing">
                            <WishesTable
                                wishes={selectedTeam.thingWishes}
                                type="THING"
                                loading={loading}
                                setTeam={setSelectedTeam as React.Dispatch<React.SetStateAction<TeamWithWishes>>}
                                addDialogComponent={<AddWishDialog type='THING' team={selectedTeam} setTeam={setSelectedTeam as React.Dispatch<React.SetStateAction<TeamWithWishes>>} />}
                            />
                        </TabsContent>
                    </Tabs>
                </div>
            )}
        </div>
    );
}
