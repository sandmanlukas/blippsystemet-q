
import { RenterWithTeam } from '@/api'
import QRCode from 'react-qr-code'

interface RenterCardProps {
    renter: RenterWithTeam
}

export const RenterCard = ({ renter }: RenterCardProps) => {
    const currentYear = new Date().getFullYear();

    return (
        <div className='qr-container border-2 w-[300px] h-[200px] flex flex-col items-center justify-center font-sans p-4'>
            <div className='flex justify-between items-center space-x-4 mb-6 mt-2'>
                <QRCode value={renter.id} size={100} />
                <div>
                    <p className='font-bold'>
                        {renter.team.name}
                    </p>
                    <p>{renter.role} {currentYear}</p>
                </div>
            </div>
        </div>

    );
}
