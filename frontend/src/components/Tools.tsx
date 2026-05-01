import { DataTable } from "./DataTable"
import { AddToolDialog } from "@/components/Dialogs/AddToolDialog";
import { DeleteToolsDialog } from "@/components/Dialogs/DeleteToolsDialog";
import { EditToolDialog } from "@/components/Dialogs/EditToolDialog";
import { getToolsColumns } from "@/lib/columns";
import { useCallback, useMemo, useState } from "react";


import type { Tool, SpecialTool } from '@blipp/db'
import { MassAddToolsDialog } from "./Dialogs/MassAddToolsDialog";
import { DatabaseColumns } from "@/pages/TeamsPage";


interface ToolsProps {
    tools: Tool[],
    loading: boolean
    specialTools: SpecialTool[],
    databaseColumns: DatabaseColumns[],
    setTools: React.Dispatch<React.SetStateAction<Tool[]>>
}

export default function Tools({ tools, loading, specialTools, databaseColumns, setTools }: ToolsProps) {
    const [selectedTool, setSelectedTool] = useState<Tool | null>(null)

    const [isDeleteToolDialogOpen, setDeleteToolDialogOpen] = useState(false)
    const [isEditToolDialogOpen, setEditToolDialogOpen] = useState(false)

    const onDeleteTool = useCallback((tool: Tool) => {
        setDeleteToolDialogOpen(true)
        setSelectedTool(tool)
    }, [])

    const onEditTool = useCallback((tool: Tool) => {
        setEditToolDialogOpen(true)
        setSelectedTool(tool)
    }, [])


    const updateToolsAfterDeletion = (deletedTools: Tool[]) => {
        setTools(prevTools => prevTools.filter(tool => !deletedTools.map(deletedTool => deletedTool.id).includes(tool.id)));
    }

    const updateToolsAfterEdit = (updatedTool: Tool) => {
        setTools(prevTools => prevTools.map(tool => tool.id === updatedTool.id ? updatedTool : tool));
    }


    const toolColumns = useMemo(() => getToolsColumns({ onEdit: onEditTool, onDelete: onDeleteTool }), [onDeleteTool, onEditTool]);


    return (
        <div>
            <h2 className="mx-1 md:mx-0">Vanliga verktyg</h2>
            <DataTable
                entityName="verktyg"
                columns={toolColumns}
                data={tools}
                loading={loading}
                onDelete={updateToolsAfterDeletion}
                addDialogComponent={<AddToolDialog specialTools={specialTools} toolData={tools} setToolData={setTools} />}
                massAddDialogComponent={<MassAddToolsDialog headers={databaseColumns} setTools={setTools} />}
                deleteDialogComponent={({ data, onDelete, open, onOpenChange, setRowSelection }) => (
                    <DeleteToolsDialog
                        data={data}
                        onDelete={onDelete}
                        open={open}
                        onOpenChange={onOpenChange}
                        setRowSelection={setRowSelection}
                    />
                )} />
            {
                isDeleteToolDialogOpen && selectedTool && (
                    <DeleteToolsDialog
                        data={[selectedTool]}
                        onDelete={updateToolsAfterDeletion}
                        open={isDeleteToolDialogOpen}
                        onOpenChange={setDeleteToolDialogOpen}
                    />
                )
            }
            {
                isEditToolDialogOpen && selectedTool && (
                    <EditToolDialog
                        tool={selectedTool}
                        specialTools={specialTools}
                        onEdit={updateToolsAfterEdit}
                        open={isEditToolDialogOpen}
                        onOpenChange={setEditToolDialogOpen}
                    />
                )
            }
        </div>
    )
}