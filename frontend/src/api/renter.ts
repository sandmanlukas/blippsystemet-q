import { Team, Renter } from '@blipp/db'

export type RenterWithTeam = Renter & {
    team: Team
}

const backendURL = import.meta.env.VITE_BACKEND_URL;

export const fetchRentersFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<RenterWithTeam[]> => {

    const response = await fetch(`${backendURL}/api/renter`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta uthyrningskort.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const getRenterById = async ({ jwtToken, id }: { jwtToken: string, id: string }): Promise<RenterWithTeam> => {

    const response = await fetch(`${backendURL}/api/renter/${id}`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta uthyrningskort.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};
