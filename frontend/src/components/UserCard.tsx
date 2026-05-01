
import { User } from '@blipp/db'
import QRCode from 'react-qr-code'

interface UserCardProps {
    user: User
}

export const roleToString = {
    ADMIN: 'Admin',
    GARDVAR: 'Gårdvar',
    KLADCHEF: 'Klädchef',
}

export const UserCard = ({ user }: UserCardProps) => {
    const currentYear = new Date().getFullYear();

    const prettyRole = roleToString[user.role as keyof typeof roleToString] || user.role;

    const roles = ["CCC", "GARDVAR", "KLADCHEF"];
    return (
        <div className={`qr-container relative border-2 w-[300px] h-[200px] flex flex-col items-center justify-center font-sans overflow-hidden p-4`}>
            {roles.includes(user.role) && (
                <div className="absolute inset-0 bg-ccc-romb bg-cover bg-center opacity-30 pointer-events-none"></div>
            )}
            <div className='relative flex justify-between items-center space-x-4 mb-6 mt-2'>
                <QRCode value={user.id} size={100} />
                <div>
                    <p className='font-bold'>{user.name}</p>
                    <p>{roles.includes(user.role) ? prettyRole : `${user.role} ${currentYear}`}</p>
                </div>
            </div>
        </div>
    );
}
