import { TeamInventory } from './team';
import { TeamWithWishes } from './wish';

const backendURL = import.meta.env.VITE_BACKEND_URL;

interface TransactionProps {
    teamId: string
    renterId: string
    userId: string
    tools: { id: number | string; count: number }[]
    isRenting: boolean
}

interface WishTransactionProps {
    teamId: string
    wishes: {id: string}[]
    isLoan: boolean
    remark?: string
}

export interface TopTool {
    id: number
    name: string
    quantity: number
}

export interface TransactionsPerInterval {
    interval: string
    transactions: number
}

export interface TopTeam {
    name: string
    transactions: number
}

export const addTransaction = async ({ jwtToken, data }: { jwtToken: string, data: TransactionProps }): Promise<TeamInventory[]> => {
    const response = await fetch(`${backendURL}/api/transaction`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att skapa transaktion.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const addWishTransaction = async ({ jwtToken, data }: { jwtToken: string, data: WishTransactionProps }): Promise<TeamWithWishes> => {
    const response = await fetch(`${backendURL}/api/transaction/wish`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att skapa transaktion.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const fetchTopToolsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<TopTool[]> => {
    const response = await fetch(`${backendURL}/api/transaction/stats/top-tools`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta topplista av verktyg.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};

export const fetchLeastUsedToolsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<TopTool[]> => {
    const response = await fetch(`${backendURL}/api/transaction/stats/least-used-tools`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta de minsta använda verktygen.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};

export const fetchTopTeamsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<TopTeam[]> => {
    const response = await fetch(`${backendURL}/api/transaction/stats/top-teams`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta topplista av lag.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};

export const fetchTransactionTimesFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<TransactionsPerInterval[]> => {
    const response = await fetch(`${backendURL}/api/transaction/stats/transaction-times`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta transaktionstider.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};
