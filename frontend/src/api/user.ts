import type { Auth, User } from '@blipp/db'
import { z } from 'zod';
import { formSchema } from '@/components/Forms/AddUserForm';
import { formSchema as authFormSchema } from '@/components/Forms/AddAuthUserForm';
import { formSchema as editAuthUserFormSchema } from '@/components/Forms/EditAuthUserForm';
import { DatabaseColumns } from '@/pages/TeamsPage';

const backendURL = import.meta.env.VITE_BACKEND_URL;

interface LoginResponse {
    token: string
    user: Auth
}
export const login = async ({ username, password }: { username: string, password: string }): Promise<LoginResponse> => {

    const response = await fetch(`${backendURL}/api/user/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        console.log(errorResponse);

        const message = errorResponse.message || 'Misslyckades med att logga in.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const fetchUsersFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<User[]> => {

    const response = await fetch(`${backendURL}/api/user`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta användare.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const fetchAuthUsersFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<Auth[]> => {

    const response = await fetch(`${backendURL}/api/user/auth`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta användare.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};

export const getUserById = async ({ jwtToken, id }: { jwtToken: string, id: string }): Promise<User> => {
    const response = await fetch(`${backendURL}/api/user/${id}`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta användare.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};

export const getUserByRole = async ({ jwtToken, role }: { jwtToken: string, role: 'GARDVAR' | 'KLADCHEF' }): Promise<User> => {
    const response = await fetch(`${backendURL}/api/user/role/${role}`, {
        method: 'GET',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att hämta användare.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};


export const addUser = async ({ jwtToken, data }: { jwtToken: string, data: z.infer<typeof formSchema> }): Promise<User> => {

    const response = await fetch(`${backendURL}/api/user`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att skapa användare.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const addAuthUser = async ({ jwtToken, data }: { jwtToken: string, data: Omit<z.infer<typeof authFormSchema>, 'confirmPassword'> }): Promise<{ token: string, user: Auth }> => {
    const { ...user } = data;
    const response = await fetch(`${backendURL}/api/user/signup`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(user),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att skapa användare.';
        throw new Error(message);
    }
    const result = await response.json();
    return result.data;
};


export const deleteUsers = async ({ jwtToken, ids }: { jwtToken: string, ids: string[] }): Promise<{ count: number }> => {
    const response = await fetch(`${backendURL}/api/user`, {
        method: 'DELETE',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att ta bort användare.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
}

export const deleteAuthUsers = async ({ jwtToken, ids }: { jwtToken: string, ids: string[] }): Promise<string[]> => {
    const response = await fetch(`${backendURL}/api/user/auth`, {
        method: 'DELETE',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att ta bort användare.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
}

export const editUser = async ({ jwtToken, data, userId }: { jwtToken: string, userId: string, data: z.infer<typeof formSchema> }): Promise<User> => {
    const body = { ...data, id: userId };

    const response = await fetch(`${backendURL}/api/user`, {
        method: 'PUT',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att redigera användare.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const editAuthUser = async ({ jwtToken, data, userId }: { jwtToken: string, userId: string, data: Omit<z.infer<typeof editAuthUserFormSchema>, 'confirmPassword'> }): Promise<Auth> => {
    const { ...user } = data;
    const body = { ...user, id: userId };

    const response = await fetch(`${backendURL}/api/user/auth`, {
        method: 'PUT',
        headers: {
            'Authorization': `${jwtToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att redigera användare.';
        throw new Error(message);
    }

    const result = await response.json();

    return result.data;
};

export const addSeveralUsers = async ({ jwtToken, data }: { jwtToken: string, data: FormData }): Promise<{ users: User[], count: number }> => {
    const response = await fetch(`${backendURL}/api/user/mass-add`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
        },
        body: data,
    });

    if (!response.ok) {
        const errorResponse = await response.json();
        if (errorResponse.message === 'Valideringsfel i databasen.') {
            throw new Error('Misslyckades med att skapa flera användare. Kontrollera att filen är korrekt för alla användare, bl.a. att rollen är CC eller CCC, namnet är unikt, etc.');
        } else {
            const message = errorResponse.message || 'Misslyckades med att skapa flera användare. Kontrollera att filen är korrekt.';
            throw new Error(message);
        }
    }
    const result = await response.json();
    return result.data;
};

export const fetchUserColumnsFromDB = async ({ jwtToken }: { jwtToken: string }): Promise<DatabaseColumns[]> => {
    const response = await fetch(`${backendURL}/api/user/columns`, {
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
