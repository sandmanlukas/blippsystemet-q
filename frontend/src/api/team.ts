import { formSchema } from '@/components/Forms/AddTeamForm';
import { teamCommentFormSchema } from '@/components/Forms/AddTeamCommentForm';
import { DatabaseColumns } from '@/pages/TeamsPage';
import type { Transaction, TransactionTool, Tool, Team, TeamTool, Renter, User, Wish, Prisma } from '@blipp/db'
import { z } from 'zod';

const backendURL = import.meta.env.VITE_BACKEND_URL;

export type TeamInventory = TeamTool & {
    tool: Tool
    renter: Renter
}
export interface TeamInventoryGrouped {
    [teamName: string]: {
        team: Team
        tools: Omit<TeamInventory, 'renter'>[]

    }
}

export type TeamInventoryGroupedWithWishes = TeamInventoryGrouped & {
    [teamName: string]: TeamInventoryGrouped[string] & {
      thingWishes: Wish[];
      clothesWishes: Wish[];
    }
 }

export type WishWithTransactions = Prisma.WishGetPayload<{
    include: { transactions: { include: { remark: true } } }
}>;

export interface TeamWishInventoryGrouped {
    [teamName: string]: {
        clothesWishes: WishWithTransactions[]
        thingWishes: WishWithTransactions[]
    }
}

export type WishTransactionWithWishes = Prisma.WishTransactionGetPayload<{
    include: { wishes: true; team: true; remark: true }
  }>;

export interface TeamWishTransactionsGrouped {
    [teamName: string]: {
        clothesTransactions: WishTransactionWithWishes[]
        thingTransactions: WishTransactionWithWishes[]
    }
}

export interface TeamTransaction extends Transaction {
    renter: Renter
    user: User
    transaction: Transaction
    tools: TeamTransactionTool[]
}

interface TeamTransactionTool extends TransactionTool {
    tool: Tool
}

export const fetchTeamsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<Team[]> => {

    const response = await fetch(`${backendURL}/api/team`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta lag.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};


export const addTeam = async ({ jwtToken, data }: { jwtToken: string, data: z.infer<typeof formSchema> }): Promise<Team> => {

    const response = await fetch(`${backendURL}/api/team`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att skapa lag.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const addTeamComment = async ({ jwtToken, data }: { jwtToken: string, data: z.infer<typeof teamCommentFormSchema> }): Promise<Team> => {

    const response = await fetch(`${backendURL}/api/team/comment`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att skapa kommentar.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const addSeveralTeams = async ({ jwtToken, data }: { jwtToken: string, data: FormData }): Promise<{ teams: Team[], count: number }> => {
    const response = await fetch(`${backendURL}/api/team/mass-add`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
        },
        body: data,
    });

    if (!response.ok) {
        const errorResponse = await response.json();
        if (errorResponse.message === 'Valideringsfel i databasen.') {
            throw new Error('Misslyckades med att skapa flera bygglag. Kontrollera att filen är korrekt för alla lag, bl.a. typen är antingen WAGON eller SPECIAL, alla nummerfält är nummer och inte strängar, etc.');
        } else {
            const message = errorResponse.message || 'Misslyckades med att skapa flera bygglag. Kontrollera att filen är korrekt.';
            throw new Error(message);
        }
    }
    const result = await response.json();
    return result.data;
};

export const deleteTeams = async ({ jwtToken, ids }: { jwtToken: string, ids: string[] }): Promise<{ count: number }> => {
    const response = await fetch(`${backendURL}/api/team`, {
        method: 'DELETE',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att ta bort lag.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
}

export const deleteTeamsComments = async ({ jwtToken, ids }: { jwtToken: string, ids: string[] }): Promise<{ count: number }> => {
    const response = await fetch(`${backendURL}/api/team/comment`, {
        method: 'DELETE',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att ta bort kommentarer.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
}


export const editTeam = async ({ jwtToken, data, teamId }: { jwtToken: string, teamId: string, data: z.infer<typeof formSchema> }): Promise<Team> => {
    const body = { ...data, id: teamId };

    const response = await fetch(`${backendURL}/api/team`, {
        method: 'PUT',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att redigera lag.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const getTeamById = async ({ jwtToken, id }: { jwtToken: string, id: string }): Promise<Team> => {

    const response = await fetch(`${backendURL}/api/team/${id}`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta lag.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};


export const fetchTeamInventoryFromDB = async ({ jwtToken, id }: { jwtToken: string, id: string }): Promise<TeamInventory[]> => {
    const response = await fetch(`${backendURL}/api/team/${id}/inventory`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );

    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta lagets verktyg.';
        throw new Error(message);
    }
    const result = await response.json();

    return result.data;
};

export const fetchTeamWishInventoryFromDB = async ({ jwtToken, id }: { jwtToken: string, id: string }): Promise<{clothesWishes: Wish[], thingWishes: Wish[]}> => {
    const response = await fetch(`${backendURL}/api/team/${id}/wishes`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );

    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta lagets önskningar.';
        throw new Error(message);
    }
    const result = await response.json();

    return result.data;
};

export const fetchTeamWishTransactionsFromDB = async ({ jwtToken, id }: { jwtToken: string, id: string }): Promise<{thingTransactions: WishTransactionWithWishes[], clothesTransactions: WishTransactionWithWishes[]}> => {
    const response = await fetch(`${backendURL}/api/team/${id}/wish-transactions`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );

    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta lagets transaktioner.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const fetchAllTeamsWishTransactionsFromDB = async ({ jwtToken, isLoan }: { jwtToken: string, isLoan?: boolean }): Promise<TeamWishTransactionsGrouped> => {
    let url = `${backendURL}/api/team/wish-transactions`;
    if (typeof isLoan !== "undefined") {
        url += `?isLoan=${isLoan}`;
    }

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    });

    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta all lags transaktioner.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const fetchAllTeamsInventoryFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<TeamInventoryGroupedWithWishes> => {
    const response = await fetch(`${backendURL}/api/team/inventory`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );

    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta lagens verktyg.';
        throw new Error(message);
    }
    const result = await response.json();

    return result.data;
};

export const fetchAllTeamsWishInventoryFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<TeamWishInventoryGrouped> => {
    const response = await fetch(`${backendURL}/api/team/wish-inventory`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );

    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta alla lagens önskningar.';
        throw new Error(message);
    }
    const result = await response.json();

    return result.data;
};

export const fetchTeamTransactionsFromDB = async ({ jwtToken, id }: { jwtToken: string, id: string }): Promise<TeamTransaction[]> => {
    const response = await fetch(`${backendURL}/api/team/${id}/transactions`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );

    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta lagets transaktioner.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const fetchColumnsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<DatabaseColumns[]> => {
    const response = await fetch(`${backendURL}/api/team/columns`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta kolumner för tabellen.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};