import type { Wish, Team, LoanedWish } from '@blipp/db'
import { formSchema } from '@/components/Forms/AddWishesForm';

import { z } from 'zod';

const backendURL = import.meta.env.VITE_BACKEND_URL;

export type TeamWithWishes = Partial<Team> & {
    clothesWishes: Wish[];
    thingWishes: Wish[];
}

export type LoanedWishWithRelations = LoanedWish & {
    wish: Wish & { team: Team };
};

export const fetchWishesFromDb = async ({ jwtToken }: { jwtToken: string }): Promise<TeamWithWishes[]> => {

    const response = await fetch(`${backendURL}/api/wish`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta önskningar.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const fetchAllLoanedThingsAndClothesFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<{ thingWishes: LoanedWishWithRelations[], clothesWishes: LoanedWishWithRelations[] }> => {

    const response = await fetch(`${backendURL}/api/wish/loaned`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta alla önskningar.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const getWishesFromTeam = async ({ jwtToken, id }: { jwtToken: string, id: string }): Promise<{ clothesWishes: Wish[], thingWishes: Wish[] }> => {

    const response = await fetch(`${backendURL}/api/wish/${id}`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta önskningar.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const addWishes = async ({ jwtToken, data }: { jwtToken: string, data: z.infer<typeof formSchema> }): Promise<{data: Wish[], count: number}> => {

    const wishes = data.wishes;

    const response = await fetch(`${backendURL}/api/wish`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ wishes }),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att skapa önskningar.';
        throw new Error(message);
    }

    const result = await response.json();

    return result;
};


export const deleteWishes = async ({ jwtToken, ids }: { jwtToken: string, ids: string[] }): Promise<{ ids: string[], count: number }> => {
    const response = await fetch(`${backendURL}/api/wish`, {
        method: 'DELETE',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att ta bort önskningar.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
}

export const editWish = async ({ jwtToken, wishId, data, }: { jwtToken: string, wishId: string, data: FormData }): Promise<Wish> => {

    const response = await fetch(`${backendURL}/api/wish/${wishId}`, {
        method: 'PUT',
        headers: {
            'Authorization': `${jwtToken}`,
        },
        body: data,
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att redigera önskning.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};
