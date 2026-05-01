import { useEffect, useRef, useState } from 'react'
import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader';

import { User } from '@blipp/db'
import { UserCard } from '@/components/UserCard'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast';
import { fetchRentersFromDB, fetchUsersFromDB, RenterWithTeam } from '@/api';
import { useReactToPrint } from 'react-to-print';
import { RenterCard } from '@/components/RenterCard';
import SkeletonQRCodes from '@/components/SkeletonQRCodes';

export default function QRCodesPage() {
    const authHeader = useAuthHeader();

    const [users, setUsers] = useState<User[]>([])
    const [renters, setRenters] = useState<RenterWithTeam[]>([])
    const [loading, setLoading] = useState<boolean>(true)

    const contentRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({ contentRef });

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                if (!authHeader) return;
                const users = await fetchUsersFromDB({ jwtToken: authHeader })
                const sortedUsers = users.sort((a, b) => (a.role === 'CCC' ? -1 : b.role === 'CCC' ? 1 : 0))
                setUsers(sortedUsers)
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

        const fetchRenters = async () => {
            try {
                if (!authHeader) return;
                const renters = await fetchRentersFromDB({ jwtToken: authHeader });

                setRenters(renters)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: "Det var ett problem med att hämta uthyrningskort.",
                    duration: 4000,
                })
                console.error('Error fetching renters:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchUsers()
        fetchRenters()
    }, [authHeader])



    return (
        loading ? <SkeletonQRCodes /> : (
            <div>
                {(users.length > 0 || renters.length > 0) && (
                    <Button
                        onClick={() => {
                            handlePrint();
                        }}
                    >
                        Printa QR-koder
                    </Button>
                )}
                {users.length === 0 && renters.length === 0 && (
                    <p>Inga användare eller hyrare tillgängliga.</p>
                )}
                < div ref={contentRef} className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 mb-2">
                    {users.length > 0 && users.map(user => (
                        <UserCard key={user.id} user={user} />
                    ))}
                    {renters.length > 0 && renters.map(renter => (
                        <RenterCard key={renter.id} renter={renter} />
                    ))}
                </div>
            </div >
        )
    );
}