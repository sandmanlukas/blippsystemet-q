
import { IoClose } from "react-icons/io5";

import { RenterWithTeam } from "@/api";

interface SelectedTeamProps {
    renter: RenterWithTeam
    mode: string
    setCurrentRenter: (renter: RenterWithTeam | null) => void
}

export const SelectedTeam = ({ renter, mode, setCurrentRenter }: SelectedTeamProps) => {

    const team = renter.team;

    const handleClick = () => {
        localStorage.removeItem('currentRenter');
        setCurrentRenter(null);
    }

    return (
        <div className='relative dark:bg-background'>
            <div className="absolute top-0 right-0 pr-2 cursor-pointer" onClick={handleClick}>
                <IoClose size={20} />
            </div>
            <h1 className="mx-2 mb-2 text-xl font-bold border-4 border-red-500 text-center rounded-md">{mode === 'rent' ? 'Du lånar nu ut till' : 'Du lämnar nu tillbaka för'} till {team.name}</h1>
        </div>
    )
}