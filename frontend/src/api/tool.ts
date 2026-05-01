import { formSchema } from '@/components/Forms/AddSpecialToolForm';
import { DatabaseColumns } from '@/pages/TeamsPage';
import type { Tool, SpecialTool, ActiveRental, Transaction, Team, User } from '@blipp/db'
import { z } from 'zod';

const backendURL = import.meta.env.VITE_BACKEND_URL;

export type RentedToolTransaction = ActiveRental & {
    tool: Tool
    transaction: TransactionTeam
}

interface TransactionTeam extends Transaction {
    team: Team
    user: User
}

export const fetchToolsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<Tool[]> => {

    const response = await fetch(`${backendURL}/api/tool`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta verktyg.';
        throw new Error(message);
    }



    const result = await response.json();

    return result.data;
};

export const fetchSpecialToolsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<SpecialTool[]> => {
    const response = await fetch(`${backendURL}/api/specialTool`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta specialverktyg.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};


export const addTool = async ({ jwtToken, data }: { jwtToken: string, data: FormData }): Promise<Tool> => {

    const response = await fetch(`${backendURL}/api/tool`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
        },
        body: data,
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att skapa verktyg.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const addSeveralTools = async ({ jwtToken, data }: { jwtToken: string, data: FormData }): Promise<{ tools: Tool[], count: number }> => {
    const response = await fetch(`${backendURL}/api/tool/mass-add`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
        },
        body: data,
    });

    if (!response.ok) {
        const errorResponse = await response.json();
        if (errorResponse.message === 'Valideringsfel i databasen.') {
            throw new Error('Misslyckades med att skapa flera verktyg. Kontrollera att filen är korrekt för alla verktyg, bl.a. namn, vanligt verktyg bara är true eller false, specialTool bara är ett av de som finns i databasen, etc.');
        } else {
            const message = errorResponse.message || 'Misslyckades med att skapa flera verktyg. Kontrollera att filen är korrekt.';
            throw new Error(message);
        }
    }
    const result = await response.json();
    return result.data;
};

export const addSpecialTool = async ({ jwtToken, data }: { jwtToken: string, data: z.infer<typeof formSchema> }): Promise<SpecialTool> => {

    const response = await fetch(`${backendURL}/api/specialTool`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att skapa specialverktyg.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const deleteTools = async ({ jwtToken, ids }: { jwtToken: string, ids: number[] }): Promise<{ count: number }> => {
    const response = await fetch(`${backendURL}/api/tool`, {
        method: 'DELETE',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att ta bort verktyg.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
}

export const deleteSpecialTools = async ({ jwtToken, ids }: { jwtToken: string, ids: number[] }): Promise<{ count: number, deletedTools: number[] }> => {
    const response = await fetch(`${backendURL}/api/specialTool`, {
        method: 'DELETE',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att ta bort specialverktyg.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
}


export const editTool = async ({ jwtToken, toolId, data, }: { jwtToken: string, toolId: number, data: FormData }): Promise<Tool> => {

    const response = await fetch(`${backendURL}/api/tool/${toolId}`, {
        method: 'PUT',
        headers: {
            'Authorization': `${jwtToken}`,
        },
        body: data,
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att redigera verktyg.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const editSpecialTool = async ({ jwtToken, data, toolId }: { jwtToken: string, toolId: number, data: z.infer<typeof formSchema> }): Promise<SpecialTool> => {
    const body = { ...data, id: toolId };

    const response = await fetch(`${backendURL}/api/specialTool/${toolId}`, {
        method: 'PUT',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att redigera specialverktyg.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const fetchRentedToolsFromDB = async ({ jwtToken, id }: { jwtToken: string, id: string }): Promise<Tool[]> => {
    const response = await fetch(`${backendURL}/api/tool/rented/${id}`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta utlånade verktyg.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};

export const fetchToolColumnsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<DatabaseColumns[]> => {
    const response = await fetch(`${backendURL}/api/tool/columns`, {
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


export const fetchAllRentedToolsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<RentedToolTransaction[]> => {
    const response = await fetch(`${backendURL}/api/tool/rented`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta alla lagens utlånade verktyg.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};