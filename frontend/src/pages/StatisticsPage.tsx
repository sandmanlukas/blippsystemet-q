import { useEffect, useState } from "react";
import type { Auth } from '@blipp/db'
import { fetchLeastUsedToolsFromDB, fetchTopTeamsFromDB, fetchTopToolsFromDB, fetchTransactionTimesFromDB, TopTeam, TopTool, TransactionsPerInterval } from "@/api";
import { useToast } from "@/hooks/use-toast";

import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader'
import useAuthUser from 'react-auth-kit/hooks/useAuthUser';


import { Navigate } from "react-router";
import TopToolsChart from "@/components/Charts/TopToolsChart";
import TransactionsTimesChart from "@/components/Charts/TransactionTimesChart";
import TopTeamsChart from "@/components/Charts/TopTeamsChart";
import LeastUsedToolsChart from "@/components/Charts/LeastUsedToolsChart";

export default function StatisticsPage() {
    const [topTools, setTopTools] = useState<TopTool[]>([])
    const [leastUsedTools, setLeastUsedTools] = useState<TopTool[]>([])
    const [transactionTimes, setTransactionTimes] = useState<TransactionsPerInterval[]>([])
    const [topTeams, setTopTeams] = useState<TopTeam[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const { toast } = useToast()
    const authHeader = useAuthHeader();
    const user = useAuthUser<Auth>();

    const role = user?.role;

    useEffect(() => {

        const fetchTopTools = async () => {
            try {
                if (!authHeader) return;
                const topTools = await fetchTopToolsFromDB({ jwtToken: authHeader })
                setTopTools(topTools)

                const leastUsedTools = await fetchLeastUsedToolsFromDB({ jwtToken: authHeader })
                setLeastUsedTools(leastUsedTools)

                const transactionTimes = await fetchTransactionTimesFromDB({ jwtToken: authHeader })
                setTransactionTimes(transactionTimes)

                const topTeams = await fetchTopTeamsFromDB({ jwtToken: authHeader })
                setTopTeams(topTeams)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: error instanceof Error ? error.message : 'Misslyckades med att hämta statistik.',
                    duration: 4000,
                })
                console.error('Error fetching tools:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchTopTools()
    }, [authHeader, toast])


    if (role !== 'ADMIN') return <Navigate to={'/'} replace />

    return (
        <div className="container md:mx-auto">
            <h2 className="mx-1 mb-2 text-xl">Statistik</h2>
            {topTools.length > 0 && (
                <TopToolsChart data={topTools} loading={loading} />
            )}
            {leastUsedTools.length > 0 && (
                <LeastUsedToolsChart data={leastUsedTools} loading={loading} />
            )}
            {topTeams.length > 0 && (
                <TopTeamsChart data={topTeams} loading={loading} />
            )}
            {transactionTimes.length > 0 && (
                <TransactionsTimesChart data={transactionTimes} loading={loading} />
            )}
        </div>
    );
}
