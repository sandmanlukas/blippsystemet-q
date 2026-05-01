import { useEffect, useState } from "react";
import type { Tool, Auth, SpecialTool } from '@blipp/db'
import { fetchSpecialToolsFromDB, fetchToolColumnsFromDB, fetchToolsFromDB } from "@/api";
import { useToast } from "@/hooks/use-toast";

import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader'
import useAuthUser from 'react-auth-kit/hooks/useAuthUser';


import { Navigate } from "react-router";
import Tools from "@/components/Tools";
import SpecialTools from "@/components/SpecialTools";
import { DatabaseColumns } from "./TeamsPage";

export default function ToolsPage() {
    const [tools, setTools] = useState<Tool[]>([])
    const [specialTools, setSpecialTools] = useState<SpecialTool[]>([])
    const [toolsDatabaseColumns, setToolsDatabaseColumns] = useState<DatabaseColumns[]>([])

    const [loading, setLoading] = useState<boolean>(true)
    const { toast } = useToast()
    const authHeader = useAuthHeader();
    const user = useAuthUser<Auth>();

    const role = user?.role;

    useEffect(() => {

        const fetchTools = async () => {
            try {
                if (!authHeader) return;
                const tools = await fetchToolsFromDB({ jwtToken: authHeader })
                setTools(tools)
                const toolsDatabaseColumns = await fetchToolColumnsFromDB({ jwtToken: authHeader })
                setToolsDatabaseColumns(toolsDatabaseColumns)
                const specialTools = await fetchSpecialToolsFromDB({ jwtToken: authHeader })
                setSpecialTools(specialTools)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta dina verktyg.",
                    duration: 4000,
                })
                console.error('Error fetching tools:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchTools()
    }, [authHeader, toast])


    if (role !== 'ADMIN') return <Navigate to={'/'} replace />

    //TODO: Add skeleton for loading here.
    return (
        <div className="container mx-auto">
            <SpecialTools specialTools={specialTools} loading={loading} setSpecialTools={setSpecialTools} setTools={setTools} />
            <Tools specialTools={specialTools} loading={loading} tools={tools} setTools={setTools} databaseColumns={toolsDatabaseColumns} />
        </div>
    );
}
