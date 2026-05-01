import { DataTable } from "./DataTable"
import { AddSpecialToolDialog } from "@/components/Dialogs/AddSpecialToolDialog";
import { DeleteSpecialToolsDialog } from "@/components/Dialogs/DeleteSpecialToolsDialog";
import { EditSpecialToolDialog } from "@/components/Dialogs/EditSpecialToolDialog";
import { getSpecialToolsColumns } from "@/lib/columns";
import { useCallback, useMemo, useState } from "react";


import type { SpecialTool, Tool } from '@blipp/db'

interface SpecialToolsProps {
    loading: boolean
    specialTools: SpecialTool[],
    setSpecialTools: React.Dispatch<React.SetStateAction<SpecialTool[]>>
    setTools: React.Dispatch<React.SetStateAction<Tool[]>>
}

export default function SpecialTools({ specialTools, loading, setSpecialTools, setTools }: SpecialToolsProps) {
    const [selectedSpecialTool, setSelectedSpecialTool] = useState<SpecialTool | null>(null)

    const [isDeleteSpecialToolDialogOpen, setDeleteSpecialToolDialogOpen] = useState(false)
    const [isEditSpecialToolDialogOpen, setEditSpecialToolDialogOpen] = useState(false)

    const onDeleteSpecialTool = useCallback((tool: SpecialTool) => {
        setDeleteSpecialToolDialogOpen(true)
        setSelectedSpecialTool(tool)
    }, [])

    const onEditSpecialTool = useCallback((tool: SpecialTool) => {
        setEditSpecialToolDialogOpen(true)
        setSelectedSpecialTool(tool)
    }, [])

    const specialToolColumns = useMemo(() => getSpecialToolsColumns({ onEdit: onEditSpecialTool, onDelete: onDeleteSpecialTool }), [onDeleteSpecialTool, onEditSpecialTool]);

    const updateToolsAfterDeletion = (deletedSpecialTools: SpecialTool[]) => {
        setSpecialTools(prevSpecialTools => prevSpecialTools.filter(tool => !deletedSpecialTools.map(deletedTool => deletedTool.id).includes(tool.id)));
    }

    const updateSpecialToolsAfterEdit = (updatedTool: SpecialTool) => {
        setSpecialTools(prevSpecialTools => prevSpecialTools.map(tool => tool.id === updatedTool.id ? updatedTool : tool));
    }

    return (
        <div>
            <h2 className="mx-1 md:mx-0">Typer av verktyg</h2>
            <DataTable
                entityName="typer av verktyg"
                columns={specialToolColumns}
                data={specialTools}
                loading={loading}
                onDelete={updateToolsAfterDeletion}
                addDialogComponent={<AddSpecialToolDialog toolData={specialTools} setToolData={setSpecialTools} />}
                deleteDialogComponent={({ data, onDelete, open, onOpenChange, setRowSelection }) => (
                    <DeleteSpecialToolsDialog
                        data={data}
                        onDelete={onDelete}
                        setTools={setTools}
                        open={open}
                        onOpenChange={onOpenChange}
                        setRowSelection={setRowSelection}
                    />
                )}
            />

            {isDeleteSpecialToolDialogOpen && selectedSpecialTool && (
                <DeleteSpecialToolsDialog
                    data={[selectedSpecialTool]}
                    onDelete={updateToolsAfterDeletion}
                    setTools={setTools}
                    open={isDeleteSpecialToolDialogOpen}
                    onOpenChange={setDeleteSpecialToolDialogOpen}
                />
            )}
            {isEditSpecialToolDialogOpen && selectedSpecialTool && (
                <EditSpecialToolDialog
                    tool={selectedSpecialTool}
                    onEdit={updateSpecialToolsAfterEdit}
                    open={isEditSpecialToolDialogOpen}
                    onOpenChange={setEditSpecialToolDialogOpen}
                />
            )}
        </div>
    )
}