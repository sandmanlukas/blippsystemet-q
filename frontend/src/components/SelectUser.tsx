

import { getUserById } from '@/api/user';
import { toast } from '@/hooks/use-toast';
import { handleScan } from '@/lib/utils';
import type { Auth, User } from '@blipp/db'
import { useEffect, useState } from 'react';
import ScanQRCode from './ScanQRCode';
import { getUserByRole } from '@/api';
import useAuthUser from 'react-auth-kit/hooks/useAuthUser';



interface SelectUserProps {
    authHeader: string | null
    setUser: (user: User) => void
}

export default function SelectUser({ authHeader, setUser }: SelectUserProps) {
    const authenticatedUser = useAuthUser<Auth>()

    const [scannedData, setScannedData] = useState<string>("");

    useEffect(() => {
        const handleScanEvent = handleScan(setScannedData);

        document.addEventListener('keydown', handleScanEvent);

        return () => {
            document.removeEventListener('keydown', handleScanEvent);
        }

    }, []);

    useEffect(() => {
        if (!authHeader ) return;

        const fetchGardvarOrKladchef = async () => {
            if (!authenticatedUser) return;
            try {
                if (authenticatedUser.role === 'GARDVAR' || authenticatedUser.role === 'KLADCHEF') {
                    const user = await getUserByRole({ jwtToken: authHeader, role: authenticatedUser.role });
                    setUser(user);
                }

            } catch (error) {
                const person = authenticatedUser.role === 'GARDVAR' ? 'Gårdvar' : 'Klädchef';

                toast({
                    variant: "destructive",
                    title: "Oj! Något gick fel.",
                    description: `Det var ett problem med att hitta ${person}. Är du säker på att det finns en ${person} i systemet?`,
                    duration: 4000,
                })
                console.error('Error fetching user:', error)
            }
        };

        fetchGardvarOrKladchef();
    }, [authenticatedUser]);

    useEffect(() => {
        const fetchUserData = async () => {
            if (scannedData) {

                if (!authHeader) return;

                try {
                    const user = await getUserById({ jwtToken: authHeader, id: scannedData });
                    localStorage.setItem('currentUser', JSON.stringify(user));
                    setUser(user);
                    toast({
                        variant: "default",
                        title: "Inloggning lyckad!",
                        description: "Du har loggats in som CC. Du kan nu börja låna ut verktyg.",
                        duration: 4000,
                    })
                } catch (error) {
                    toast({
                        variant: "destructive",
                        title: "Oj! Något gick fel.",
                        description: "Det var ett problem med att hitta CCn. Är du säker på att det finns en CC med det ID-kortet?",
                        duration: 4000,
                    })
                    setScannedData("");
                    console.error('Error fetching user:', error);
                }
            }
        };

        fetchUserData();
    }, [scannedData, authHeader, setUser])

    return (
        <div className="flex flex-col items-center justify-center">
            <p className='text-sm md:text-xl mt-[10vh] md:mt-[30vh] mx-1'>
                Skanna ditt ID-kort för att logga in som CC.
            </p>
            <ScanQRCode scannedData={scannedData} setScannedData={setScannedData} />
        </div>
    );
}