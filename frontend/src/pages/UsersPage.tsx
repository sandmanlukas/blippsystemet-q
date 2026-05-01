import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router";
import type { User, Auth } from '@blipp/db'
import { fetchUserColumnsFromDB, fetchUsersFromDB } from "@/api";
import { useToast } from "@/hooks/use-toast";
import { DataTable } from "@/components/DataTable";
import { getUsersColumns } from "@/lib/columns";

import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader'
import useAuthUser from 'react-auth-kit/hooks/useAuthUser';

import { AddUserDialog } from "@/components/Dialogs/AddUserDialog";
import { DeleteUsersDialog } from "@/components/Dialogs/DeleteUsersDialog";
import { EditUserDialog } from "@/components/Dialogs/EditUserDialog";
import { MassAddUsersDialog } from "@/components/Dialogs/MassAddUsersDialog";
import { DatabaseColumns } from "@/pages/TeamsPage";

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([])
    const [databaseColumns, setDatabaseColumns] = useState<DatabaseColumns[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const { toast } = useToast()
    const authHeader = useAuthHeader();
    const user = useAuthUser<Auth>();
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [isEditDialogOpen, setEditDialogOpen] = useState(false)

    const role = user?.role;

    const onDelete = useCallback((user: User) => {
        setDeleteDialogOpen(true)
        setSelectedUser(user)
    }, [])
    const onEdit = useCallback((user: User) => {
        setEditDialogOpen(true)
        setSelectedUser(user)
    }, [])

    const columns = useMemo(() => getUsersColumns({ onEdit: onEdit, onDelete: onDelete }), [onDelete, onEdit]);

    const updateUsersAfterDeletion = (deletedUsers: User[]) => {
        setUsers(prevUsers => prevUsers.filter(user => !deletedUsers.map(deletedUser => deletedUser.id).includes(user.id)));
    }

    const updateUsersAfterEdit = (updatedUser: User) => {
        setUsers(prevUsers => prevUsers.map(user => user.id === updatedUser.id ? updatedUser : user));
    }


    useEffect(() => {

        const fetchUsers = async () => {
            try {
                if (!authHeader) return;
                const users = await fetchUsersFromDB({ jwtToken: authHeader })
                setUsers(users)
                const databaseColumns = await fetchUserColumnsFromDB({ jwtToken: authHeader })
                setDatabaseColumns(databaseColumns)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta CCs.",
                    duration: 4000,
                })
                console.error('Error fetching users:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchUsers()
    }, [authHeader, toast])


    if (role !== 'ADMIN') return <Navigate to={'/'} replace />

    //TODO: Add skeleton for loading here.
    return (
        <div className="container mx-auto">
            <DataTable
                entityName="användare"
                columns={columns}
                data={users}
                loading={loading}
                onDelete={updateUsersAfterDeletion}
                addDialogComponent={<AddUserDialog userData={users} setUserData={setUsers} />}
                massAddDialogComponent={<MassAddUsersDialog headers={databaseColumns} setUsers={setUsers} />}
                deleteDialogComponent={({ data, onDelete, open, onOpenChange, setRowSelection }) => (
                    <DeleteUsersDialog
                        data={data}
                        onDelete={onDelete}
                        open={open}
                        onOpenChange={onOpenChange}
                        setRowSelection={setRowSelection}
                    />
                )}
            />
            {isDeleteDialogOpen && selectedUser && (
                <DeleteUsersDialog
                    data={[selectedUser]}
                    onDelete={updateUsersAfterDeletion}
                    open={isDeleteDialogOpen}
                    onOpenChange={setDeleteDialogOpen}
                />
            )}
            {isEditDialogOpen && selectedUser && (
                <EditUserDialog
                    user={selectedUser}
                    onEdit={updateUsersAfterEdit}
                    open={isEditDialogOpen}
                    onOpenChange={setEditDialogOpen}
                />
            )}
        </div>
    );
}
