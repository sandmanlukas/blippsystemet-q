import { Wish, WishType } from "@blipp/db";
import { DataTable } from "@/components/DataTable";
import { useCallback, useMemo, useState } from "react";
import { getWishesColumns } from "@/lib/columns";
import { TeamWithWishes } from "@/api";
import { DeleteWishesDialog } from "./Dialogs/DeleteWishesDialog";
import { EditWishDialog } from "./Dialogs/EditWishDialog";


interface WishesTableProps {
    wishes: Wish[]
    type: WishType
    loading: boolean
    addDialogComponent: React.ReactNode
    setTeam: React.Dispatch<React.SetStateAction<TeamWithWishes>>
}

export default function WishesTable({ wishes, type, loading, addDialogComponent, setTeam }: WishesTableProps) {
    const [selectedWish, setSelectedWish] = useState<Wish | null>(null)
    const [isDeleteWishDialogOpen, setDeleteWishDialogOpen] = useState(false)
    const [isEditWishDialogOpen, setEditWishDialogOpen] = useState(false)

    const onDeleteWish = useCallback((tool: Wish) => {
        setDeleteWishDialogOpen(true)
        setSelectedWish(tool)
    }, [])

    const onEditWish = useCallback((tool: Wish) => {
        setEditWishDialogOpen(true)
        setSelectedWish(tool)
    }, [])

    const wishesColumns = useMemo(() => getWishesColumns({ onEdit: onEditWish, onDelete: onDeleteWish }), [onDeleteWish, onEditWish]);

    const updateWishesAfterDeletion = (deletedWishes: Wish[]) => {
        setTeam((prevTeam: TeamWithWishes) => {
            if (type === "CLOTHES") {
                return {
                    ...prevTeam,
                    clothesWishes: prevTeam.clothesWishes.filter((wish: Wish) => !deletedWishes.map(deletedWish => deletedWish.id).includes(wish.id)),
                };
            } else {
                return {
                    ...prevTeam,
                    thingWishes: prevTeam.thingWishes.filter((wish: Wish) => !deletedWishes.map(deletedWish => deletedWish.id).includes(wish.id)),
                };
            }
        });
    }

    const updateWishesAfterEdit = (updatedWish: Wish) => {
        setTeam((prevTeam: TeamWithWishes) => {
            if (type === "CLOTHES") {
                return {
                    ...prevTeam,
                    clothesWishes: prevTeam.clothesWishes.map((wish: Wish) =>
                        wish.id === updatedWish.id ? updatedWish : wish
                    )
                };
            } else {
                return {
                    ...prevTeam,
                    thingWishes: prevTeam.thingWishes.map((wish: Wish) =>
                        wish.id === updatedWish.id ? updatedWish : wish
                    )
                };
            }
        });
    }

    return (
        <div>
            <DataTable
                entityName="önskningar"
                columns={wishesColumns}
                data={wishes}
                loading={loading}
                onDelete={updateWishesAfterDeletion}
                addDialogComponent={addDialogComponent}
                deleteDialogComponent={({ data, onDelete, open, onOpenChange, setRowSelection }) => (
                    <DeleteWishesDialog
                        data={data}
                        open={open}
                        type={type}
                        onDelete={onDelete}
                        onOpenChange={onOpenChange}
                        setRowSelection={setRowSelection}
                        setTeam={setTeam}
                    />
                )}
            />

            {isDeleteWishDialogOpen && selectedWish && (
                <DeleteWishesDialog
                    data={[selectedWish]}
                    open={isDeleteWishDialogOpen}
                    type={type}
                    onOpenChange={setDeleteWishDialogOpen}
                    onDelete={updateWishesAfterDeletion}
                    setTeam={setTeam}
                />
            )}

            {isEditWishDialogOpen && selectedWish && (
                <EditWishDialog
                    wish={selectedWish}
                    open={isEditWishDialogOpen}
                    onEdit={updateWishesAfterEdit}
                    onOpenChange={setEditWishDialogOpen}
                />
            )}
        </div>
    )
}