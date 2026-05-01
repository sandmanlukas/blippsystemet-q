import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader'
import { fetchAllLoanedThingsAndClothesFromDB, fetchAllRentedToolsFromDB, fetchAllTeamsInventoryFromDB, RentedToolTransaction, TeamInventoryGrouped, TeamInventoryGroupedWithWishes } from "@/api";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import * as XLSX from 'xlsx';
import RentedToolsTable from "./RentedToolsTable";
import { Skeleton } from "./ui/skeleton";
import { LoanedWishes } from "./TeamInventory";
import LoanedWishesTable from "./LoanedWishesTable";
import AllTeamsInventoryTabGroup from "./AllTeamsInventoryTabGroup";

export default function AdminTeamInventoryPage() {
    const [inventory, setInventory] = useState<TeamInventoryGroupedWithWishes>({})
    const [rentedTools, setRentedTools] = useState<RentedToolTransaction[]>([])
    const [loanedThingsAndClothes, setLoanedThingsAndClothes] = useState<LoanedWishes>({ thingWishes: [], clothesWishes: [] })



    // const [transactions, setTransactions] = useState<TeamTransactionGrouped>({})

    const [loading, setLoading] = useState<boolean>(true)
    const { toast } = useToast()
    const authHeader = useAuthHeader();

    useEffect(() => {
        const fetchAllTeamsInventory = async () => {
            setLoading(true);
            try {
                if (!authHeader) return;
                const inventory = await fetchAllTeamsInventoryFromDB({ jwtToken: authHeader });
                setInventory(inventory)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: error instanceof Error ? error.message : 'Misslyckades med att hämta lagets verktyg.',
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

        fetchAllTeamsInventory()
        fetchAllRentedTools()
        fetchAllLoanedThingsAndClothes()

    }, [authHeader, toast])

    const handleExport = (inventory: TeamInventoryGrouped) => {
        const workbook = XLSX.utils.book_new();
        Object.entries(inventory).forEach(([teamName, team]) => {
            const data = team.tools.map((t, i) => {
                if (i === 0) {
                    return {
                        lag: teamName,
                        verktyg: t.tool.name,
                        antal: t.quantity,
                    };
                } else {
                    return {
                        lag: '',
                        verktyg: t.tool.name,
                        antal: t.quantity,
                    };
                }
            });

            if (data.length === 0) {
                data.push({
                    lag: '',
                    verktyg: '',
                    antal: 0,
                });
            };
            const worksheet = XLSX.utils.json_to_sheet(data);
            worksheet['!cols'] = [
                { wch: 20 },
                { wch: 30 },
            ];

            XLSX.utils.book_append_sheet(workbook, worksheet, teamName);
        });
        XLSX.writeFile(workbook, `inventarie-blippsystemet-${new Date().toLocaleDateString('sv-SE')}.xlsx`);
    }

    return (
        <div className="container max-w-screen-lg mx-auto">
            <Tabs defaultValue="inventory" className="mx-1 overflow-x-auto">
                <TabsList>
                    <TabsTrigger value="inventory">Inventarie</TabsTrigger>
                    <TabsTrigger value="rented-tools">Utlånade verktyg</TabsTrigger>
                    <TabsTrigger value="loaned-things">Utlånade prylar</TabsTrigger>
                    <TabsTrigger value="loaned-clothes">Utlånade kläder</TabsTrigger>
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
                            <div className="mx-2 mb-2 md:flex md:justify-between md:items-center">
                                <p className="mb-4">
                                    {Object.keys(inventory).length > 0
                                        ? "Här nedan listas alla lags nuvarande inventarie."
                                        : "Ingen har hyrt något."}
                                </p>
                                {Object.keys(inventory).length > 0 && (
                                    <Button className="w-full md:w-auto" onClick={() => handleExport(inventory)}>
                                        Exportera till Excel
                                    </Button>
                                )}
                            </div>
                            <AllTeamsInventoryTabGroup inventory={inventory} showKladvarStuff={true} />
                        </>
                    )}
                </TabsContent>
                <TabsContent value="rented-tools">
                    {loading ? (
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
            </Tabs>
        </div>
    );
}
