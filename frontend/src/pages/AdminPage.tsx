import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router";
import type { Auth } from '@blipp/db'
import { useToast } from "@/hooks/use-toast";

import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader'
import useAuthUser from 'react-auth-kit/hooks/useAuthUser';

import { DataTable } from "@/components/DataTable";
import { fetchAuthUsersFromDB } from "@/api";
import { getAuthUsersColumns } from "@/lib/columns";
import { AddAuthUserDialog } from "@/components/Dialogs/AddAuthUserDialog";
import { DeleteAuthUsersDialog } from "@/components/Dialogs/DeleteAuthUsersDialog";
import { EditAuthUserDialog } from "@/components/Dialogs/EditAuthUserDialog";
import { Button } from "@/components/ui/button";
import { ClearDatabaseDialog } from "@/components/Dialogs/ClearDatabaseDialog";

export default function AdminPage() {
    const [users, setUsers] = useState<Auth[]>([]);
    const [selectedUser, setSelectedUser] = useState<Auth | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [isEditDialogOpen, setEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isClearDatabaseDialogOpen, setClearDatabaseDialogOpen] = useState(false);


    const { toast } = useToast()
    const authHeader = useAuthHeader();
    const user = useAuthUser<Auth>();

    const onEdit = useCallback((user: Auth) => {
        setEditDialogOpen(true)
        setSelectedUser(user)
    }, []);

    const onDelete = useCallback((user: Auth) => {
        setDeleteDialogOpen(true)
        setSelectedUser(user)
    }, []);

    const columns = useMemo(() => getAuthUsersColumns({ authenticatedUser: user, onEdit: onEdit, onDelete: onDelete }), [onDelete, onEdit, user]);

    const updateUsersAfterDeletion = (deletedUsers: Auth[]) => {
        setUsers(prevUsers => prevUsers.filter(user => !deletedUsers.map(deletedUser => deletedUser.id).includes(user.id)));
    }

    const updateUsersAfterEdit = (updatedUser: Auth) => {
        setUsers(prevUsers => prevUsers.map(user => user.id === updatedUser.id ? updatedUser : user));
    }

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                if (!authHeader) return;
                const users = await fetchAuthUsersFromDB({ jwtToken: authHeader })
                setUsers(users)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: error instanceof Error ? error.message : 'Misslyckades med att hämta användare.',
                    duration: 4000,
                })
                console.error('Error fetching users:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchUsers()
    }, [authHeader, toast]);

    const role = user?.role;

    if (role !== 'ADMIN') return <Navigate to={'/'} replace />


    //TODO: Add skeleton for loading here.
    return (
        <div className="container mx-auto">
            <DataTable
                entityName="användare"
                searchColumn="username"
                columns={columns}
                data={users}
                loading={loading}
                onDelete={updateUsersAfterDeletion}
                addDialogComponent={<AddAuthUserDialog userData={users} setUserData={setUsers} />}
                deleteDialogComponent={({ data, onDelete, open, onOpenChange, setRowSelection }) => (
                    <DeleteAuthUsersDialog
                        data={data}
                        onDelete={onDelete}
                        open={open}
                        onOpenChange={onOpenChange}
                        setRowSelection={setRowSelection}
                    />
                )}
            />
            {isDeleteDialogOpen && selectedUser && (
                <DeleteAuthUsersDialog
                    data={[selectedUser]}
                    onDelete={updateUsersAfterDeletion}
                    open={isDeleteDialogOpen}
                    onOpenChange={setDeleteDialogOpen}
                />
            )}

            {isEditDialogOpen && selectedUser && (
                <EditAuthUserDialog
                    user={selectedUser}
                    onEdit={updateUsersAfterEdit}
                    open={isEditDialogOpen}
                    onOpenChange={setEditDialogOpen}
                />
            )}
            <div className="border-2 rounded-md">
                <h2 className="m-2 font-bold">Danger Zone</h2>
                <p className="m-2">Följande åtgärder är destruktiva och kan inte ångras.</p>
                <Button variant="destructive" className="m-2" onClick={() => setClearDatabaseDialogOpen(true)}>Rensa databasen</Button>
            </div>
            {isClearDatabaseDialogOpen && (
                <ClearDatabaseDialog
                    open={isClearDatabaseDialogOpen}
                    onOpenChange={setClearDatabaseDialogOpen}
                />
            )}
        </div>
    );
}
