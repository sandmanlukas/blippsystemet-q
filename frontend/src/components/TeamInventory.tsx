import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader'

import { fetchAllLoanedThingsAndClothesFromDB, fetchAllRentedToolsFromDB, fetchAllTeamsInventoryFromDB, fetchAllTeamsWishInventoryFromDB, fetchTeamInventoryFromDB, fetchTeamTransactionsFromDB, fetchTeamWishInventoryFromDB, fetchTeamWishTransactionsFromDB, RentedToolTransaction, TeamInventory, TeamInventoryGroupedWithWishes, TeamTransaction, TeamWishInventoryGrouped, TeamWithWishes, WishTransactionWithWishes } from "@/api";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { DataTable } from "@/components/DataTable";
import RentedToolsTable from "@/components/RentedToolsTable";
import { getTeamTransactionsColumns, getWishTransactionsColumns } from "@/lib/columns";
import { useUser } from "@/contexts/UserContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Auth, LoanedWish, Wish, Team } from "@blipp/db";
import { ToolInventoryTable } from "./ToolInventoryTable";
import { WishInventoryTable } from "./WishInventoryTable";
import LoanedWishesTable from "./LoanedWishesTable";

import * as XLSX from 'xlsx';
import AllTeamsInventoryTabGroup from "./AllTeamsInventoryTabGroup";
import useAuthUser from "react-auth-kit/hooks/useAuthUser";

export type LoanedWishWithRelations = LoanedWish & {
    wish: Wish & { team: Team };
};

export interface LoanedWishes {
    thingWishes: LoanedWishWithRelations[];
    clothesWishes: LoanedWishWithRelations[];
}

export default function TeamInventoryDashboard() {
    const [inventory, setInventory] = useState<TeamInventory[]>([])
    const [allInventory, setAllInventory] = useState<TeamInventoryGroupedWithWishes>({})
    const [allTeamWishInventory, setAllTeamWishInventory] = useState<TeamWishInventoryGrouped>({})
    const [transactions, setTransactions] = useState<TeamTransaction[]>([])
    const [teamWishes, setTeamWishes] = useState<TeamWithWishes>({ thingWishes: [], clothesWishes: [] })
    const [wishTransactions, setWishTransactions] = useState<{ thingTransactions: WishTransactionWithWishes[], clothesTransactions: WishTransactionWithWishes[] }>({ thingTransactions: [], clothesTransactions: [] })
    const [loanedThingsAndClothes, setLoanedThingsAndClothes] = useState<LoanedWishes>({ thingWishes: [], clothesWishes: [] })
    const [rentedTools, setRentedTools] = useState<RentedToolTransaction[]>([])
    const [showKladvarStuff, setShowKladvarStuff] = useState(false);
    const { currentRenter } = useUser();

    const [loading, setLoading] = useState<boolean>(true)
    const { toast } = useToast()
    const authHeader = useAuthHeader();
    const authenticatedUser = useAuthUser<Auth>()


    const teamTransactionsColumns = useMemo(() => getTeamTransactionsColumns(), []);
    const wishesTransactionsColumns = useMemo(() => getWishTransactionsColumns(), []);


    useEffect(() => {
        const fetchTeamInventory = async (teamId: string) => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const teamInventory = await fetchTeamInventoryFromDB({ jwtToken: authHeader, id: teamId })
                setInventory(teamInventory)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta lagets verktyg.",
                    duration: 4000,
                })
                console.error('Error fetching tools:', error)
            } finally {
                setLoading(false)
            }
        }

        const fetchTeamTransactions = async (teamId: string) => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const teamTransactions = await fetchTeamTransactionsFromDB({ jwtToken: authHeader, id: teamId })
                setTransactions(teamTransactions)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta lagets transaktioner.",
                    duration: 4000,
                })
                console.error('Error fetching transactions:', error)
            } finally {
                setLoading(false)
            }
        }

        const fetchTeamWishInventory = async (teamId: string) => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const teamWishes = await fetchTeamWishInventoryFromDB({ jwtToken: authHeader, id: teamId })
                setTeamWishes(teamWishes)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta lagets önskningar.",
                    duration: 4000,
                })
                console.error('Error fetching tools:', error)
            } finally {
                setLoading(false)
            }
        }

        const fetchTeamWishTransactions = async (teamId: string) => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const wishTransactions = await fetchTeamWishTransactionsFromDB({ jwtToken: authHeader, id: teamId })
                setWishTransactions(wishTransactions)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta lagets transaktioner.",
                    duration: 4000,
                })
                console.error('Error fetching tools:', error)
            } finally {
                setLoading(false)
            }
        }

        const fetchAllTeamsInventory = async () => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const allInventory = await fetchAllTeamsInventoryFromDB({ jwtToken: authHeader })

                if (currentRenter) {
                    delete allInventory[currentRenter.team.name];
                }

                setAllInventory(allInventory)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: error instanceof Error ? error.message : 'Misslyckades med att hämta alla lagens verktyg.',
                    duration: 4000,
                })
                console.error('Error fetching tools:', error)
            } finally {
                setLoading(false)
            }
        }

        const fetchAllRentedTools = async () => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const rentedTools = await fetchAllRentedToolsFromDB({ jwtToken: authHeader })
                setRentedTools(rentedTools)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: error instanceof Error ? error.message : 'Misslyckades med att hämta alla lagens utlånade verktyg.',
                    duration: 4000,
                })
                console.error('Error fetching tools:', error)
            } finally {
                setLoading(false)
            }
        }

        const fetchAllLoanedThingsAndClothes = async () => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const loanedThingsAndClothes = await fetchAllLoanedThingsAndClothesFromDB({ jwtToken: authHeader });
                setLoanedThingsAndClothes(loanedThingsAndClothes)
            } catch (e) {
                console.error('Error fetching tools:', e)
            } finally {
                setLoading(false)
            }
        }

        const fetchAllTeamsWishInventory = async () => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const allWishes = await fetchAllTeamsWishInventoryFromDB({ jwtToken: authHeader })
                setAllTeamWishInventory(allWishes)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: error instanceof Error ? error.message : 'Misslyckades med att hämta alla lagens önskningar.',
                    duration: 4000,
                })
                console.error('Error fetching tools:', error)
            } finally {
                setLoading(false)
            }
        }




        fetchAllTeamsInventory();
        fetchAllRentedTools();

        if (authenticatedUser && ["GARDVAR", "KLADCHEF", "ADMIN"].includes(authenticatedUser.role)) {
            fetchAllTeamsWishInventory();
            fetchAllLoanedThingsAndClothes();
            setShowKladvarStuff(true);
        }


        if (!currentRenter) return;
        fetchTeamInventory(currentRenter.team.id)
        fetchTeamTransactions(currentRenter.team.id)
        fetchTeamWishInventory(currentRenter.team.id)
        fetchTeamWishTransactions(currentRenter.team.id)

    }, [authHeader, authenticatedUser, currentRenter, toast])


    const handleExport = (inventory: TeamWishInventoryGrouped, type: 'THING' | 'CLOTHES') => {
        const workbook = XLSX.utils.book_new();

        const wishesField = type === 'THING' ? 'thingWishes' : 'clothesWishes';
        Object.entries(inventory).forEach(([teamName, wishes]) => {
            const data = wishes[wishesField].map((w, i) => {
                const remarks = w.transactions
                    .map((t) => t.remark?.remark)
                    .filter((r): r is string => r !== undefined && r !== null);


                if (i === 0) {
                    return {
                        lag: teamName,
                        önskning: w.name,
                        "antal och enhet": w.amount + " " + w.unit,
                        utlämnad: w.givenOut ? 'Ja' : 'Nej',
                        kommentar: remarks.join(', '),
                    };
                } else {
                    return {
                        lag: '',
                        önskning: w.name,
                        "antal och enhet": w.amount + " " + w.unit,
                        utlämnad: w.givenOut ? 'Ja' : 'Nej',
                        kommentar: remarks.join(', '),
                    };
                }
            });

            if (data.length === 0) {
                data.push({
                    lag: '',
                    önskning: '',
                    "antal och enhet": '',
                    utlämnad: '',
                    kommentar: '',
                });
            };
            const worksheet = XLSX.utils.json_to_sheet(data);
            worksheet['!cols'] = [
                { wch: 20 },
                { wch: 30 },
                { wch: 20 },
                { wch: 10 },
                { wch: 40 },
            ];

            XLSX.utils.book_append_sheet(workbook, worksheet, teamName);
        });

        const name = type === 'THING' ? 'prylönskningar' : 'klädönskningar';
        XLSX.writeFile(workbook, `${name}-blippsystemet-${new Date().toLocaleDateString('sv-SE')}.xlsx`);
    }

    return (
        <div className="container max-w-screen-lg mx-auto">
            {currentRenter && (
                <div className="mb-4">
                    <div className="container border-b-2 mb-2 mt-10 overflow-x-auto" >
                        <h2 className="ml-2 md:ml-2 mb-2">Nuvarande lag: <span className="font-bold">{currentRenter.team.name}</span></h2>
                        <Tabs defaultValue="tool-inventory" className="mx-1">
                            <TabsList>
                                <TabsTrigger value="tool-inventory">Verktyg</TabsTrigger>
                                {showKladvarStuff && (
                                    <>
                                        <TabsTrigger value="thing-inventory">Prylönskningar</TabsTrigger>
                                        <TabsTrigger value="clothes-inventory">Klädönskningar</TabsTrigger>
                                    </>
                                )}
                            </TabsList>
                            <TabsContent value="tool-inventory">
                                <ToolInventoryTable inventory={inventory} />
                            </TabsContent>
                            {showKladvarStuff && (
                                <>
                                    <TabsContent value="thing-inventory">
                                        <WishInventoryTable type="THING" inventory={teamWishes.thingWishes} />
                                    </TabsContent>
                                    <TabsContent value="clothes-inventory">
                                        <WishInventoryTable type="CLOTHES" inventory={teamWishes.clothesWishes} />
                                    </TabsContent>
                                </>
                            )}
                        </Tabs>
                    </div>
                    <Tabs defaultValue="tool-transactions" className="mx-1 overflow-x-auto">
                        <TabsList>
                            <TabsTrigger value="tool-transactions">Verktygstransaktioner</TabsTrigger>
                            {showKladvarStuff && (
                                <>
                                    <TabsTrigger value="things-transactions">Pryltransaktioner</TabsTrigger>
                                    <TabsTrigger value="clothes-transactions">Klädtransaktioner</TabsTrigger>
                                </>
                            )}
                        </TabsList>
                        <TabsContent value="tool-transactions">
                            <DataTable
                                entityName="transaktion"
                                searchColumn="tools"
                                columns={teamTransactionsColumns}
                                data={transactions}
                                loading={loading}
                            />
                        </TabsContent>
                        {showKladvarStuff && (
                            <>
                                <TabsContent value="things-transactions">
                                    <DataTable
                                        entityName="prylönskningstransaktion"
                                        searchColumn="wishes"
                                        columns={wishesTransactionsColumns}
                                        data={wishTransactions.thingTransactions}
                                        loading={loading}
                                    />
                                </TabsContent>
                                <TabsContent value="clothes-transactions">
                                    <DataTable
                                        entityName="klädönskningstransaktion"
                                        searchColumn="wishes"
                                        columns={wishesTransactionsColumns}
                                        data={wishTransactions.clothesTransactions}
                                        loading={loading}
                                    />
                                </TabsContent>
                            </>
                        )}
                    </Tabs>
                </div>
            )}

            <div className="mx-2 md:flex md:justify-between">
                <h2 className="font-bold mb-2">Alla lag</h2>
                {showKladvarStuff && (
                    <div className="md:space-x-2">
                        <Button className="w-full mb-2 md:mb-0 lg:mx-0 md:w-auto" size="sm" onClick={() => handleExport(allTeamWishInventory, 'THING')}>
                            Exportera prylönskningar till Excel
                        </Button>
                        <Button className="w-full mb-2 md:mb-0 md:mx-0 md:w-auto" size="sm" onClick={() => handleExport(allTeamWishInventory, 'CLOTHES')}>
                            Exportera klädönskningar till Excel
                        </Button>
                    </div>
                )}
            </div>
            <Tabs defaultValue="inventory" className="mx-1 overflow-x-auto">
                <TabsList>
                    <TabsTrigger value="inventory">Inventarie</TabsTrigger>
                    <TabsTrigger value="rented-tools">Utlånade verktyg</TabsTrigger>
                    {showKladvarStuff && (
                        <>
                            <TabsTrigger value="loaned-things">Utlånade prylar</TabsTrigger>
                            <TabsTrigger value="loaned-clothes">Utlånade kläder</TabsTrigger>
                        </>
                    )}
                </TabsList>
                <TabsContent value="inventory">
                    {loading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-5 w-1/4" />
                            <Skeleton className="h-10 w-32" />
                            <Skeleton className="h-72 w-full" />
                        </div>
                    ) : (
                        <>
                            <div className="mx-2 mb-2 flex justify-between items-center">
                                <p className="mb-4">
                                    {Object.keys(allInventory).length > 0
                                        ? "Här nedan listas alla lags nuvarande inventarie."
                                        : "Ingen har hyrt något."}
                                </p>
                            </div>
                            <AllTeamsInventoryTabGroup inventory={allInventory} showKladvarStuff={showKladvarStuff} />
                        </>
                    )}
                </TabsContent>
                <TabsContent value="rented-tools">
                    {
                        loading ? (
                            <div className="space-y-4">
                                <Skeleton className="h-5 w-1/2" />
                                <Skeleton className="h-72 w-full" />
                            </div>
                        ) : rentedTools && rentedTools.length > 0 ? (
                            <>
                                <p className="mb-2">Här nedan listas alla utlånade verktyg sorterade efter senast utlånat.</p>
                                <RentedToolsTable tools={rentedTools} />
                            </>
                        ) : (
                            <p className="mx-auto">Inga utlånade verktyg.</p>
                        )}
                </TabsContent>
                {showKladvarStuff && (
                    <>
                        <TabsContent value="loaned-things">
                            {
                                loading ? (
                                    <div className="space-y-4">
                                        <Skeleton className="h-5 w-1/2" />
                                        <Skeleton className="h-72 w-full" />
                                    </div>
                                ) : loanedThingsAndClothes.thingWishes && loanedThingsAndClothes.thingWishes.length > 0 ? (
                                    <>
                                        <p className="mb-2">Här nedan listas alla utlånade prylar sorterade efter senast utlånat.</p>
                                        <LoanedWishesTable wishes={loanedThingsAndClothes.thingWishes} type="THING" />
                                    </>
                                ) : (
                                    <p className="mx-auto">Inga utlånade prylar.</p>
                                )}
                        </TabsContent>
                        <TabsContent value="loaned-clothes">
                            {
                                loading ? (
                                    <div className="space-y-4">
                                        <Skeleton className="h-5 w-1/2" />
                                        <Skeleton className="h-72 w-full" />
                                    </div>
                                ) : loanedThingsAndClothes.clothesWishes && loanedThingsAndClothes.clothesWishes.length > 0 ? (
                                    <>
                                        <p className="mb-2">Här nedan listas alla utlånade kläder sorterade efter senast utlånat.</p>
                                        <LoanedWishesTable wishes={loanedThingsAndClothes.clothesWishes} type="CLOTHES" />
                                    </>
                                ) : (
                                    <p className="mx-auto">Inga utlånade kläder.</p>
                                )}
                        </TabsContent>
                    </>
                )}
            </Tabs>
        </div>
    );
}
