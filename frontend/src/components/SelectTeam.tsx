

import { fetchTeamInventoryFromDB, TeamInventory } from '@/api';
import { getRenterById, RenterWithTeam } from '@/api/renter';
import { toast } from '@/hooks/use-toast';
import { handleScan } from '@/lib/utils';
import { useEffect, useState } from 'react';
import ScanQRCode from './ScanQRCode';
import { AuthMode } from '@/contexts/AuthModeContext';

interface SelectTeamProps {
    authHeader: string | null
    authMode: AuthMode
    setRenter: (renter: RenterWithTeam) => void
    setRentedTools?: (rentedTools: TeamInventory[]) => void
}

export default function SelectTeam({ authHeader, authMode, setRenter, setRentedTools }: SelectTeamProps) {
    const [scannedData, setScannedData] = useState<string>("");

    useEffect(() => {
        const handleScanEvent = handleScan(setScannedData);

        document.addEventListener('keydown', handleScanEvent);

        return () => {
            document.removeEventListener('keydown', handleScanEvent);
        }

    }, []);

    useEffect(() => {
        const fetchTeamData = async () => {
            if (scannedData) {

                if (!authHeader) return;

                try {
                    const renterWithTeam = await getRenterById({ jwtToken: authHeader, id: scannedData });
                    localStorage.setItem('currentRenter', JSON.stringify(renterWithTeam));
                    setRenter(renterWithTeam);

                    if (!setRentedTools) return;

                    const rentedTools = await fetchTeamInventoryFromDB({ jwtToken: authHeader, id: renterWithTeam.team.id });

                    setRentedTools(rentedTools);
                } catch (error) {
                    toast({
                        variant: "destructive",
                        title: "Oj! Något gick fel.",
                        description: "Det var ett problem med att hitta personen. Är du säker på att det finns en person med det ID-kortet?",
                        duration: 4000,
                    })
                    console.error('Error fetching team:', error)
                    setScannedData("");
                }
            }
        };

        fetchTeamData();
    }, [scannedData, authHeader, setRentedTools, setRenter]);

    return (
        <div className="flex flex-col items-center justify-center">
            <p className='text-sm md:text-xl mt-[30vh] mx-4'>{authMode === 'CCC' ? 'Skanna en persons ID-kort för att kunna börja hyra ut verktyg.' : 'Skanna en persons ID-kort för att kunna börja låna ut önskningar.'}</p>
            <ScanQRCode scannedData={scannedData} setScannedData={setScannedData} />
        </div>
    )
}
