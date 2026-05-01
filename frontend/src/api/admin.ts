
const backendURL = import.meta.env.VITE_BACKEND_URL;

export const resetDatabase = async ({ jwtToken }: { jwtToken: string }): Promise<void> => {

    const response = await fetch(`${backendURL}/api/admin/reset`, {
        method: 'POST',
        headers: {
            'Authorization': `${jwtToken}`,
        }
    }
    );
    if (!response.ok) {
        const errorResponse = await response.json();
        const message = errorResponse.message || 'Misslyckades med att rensa databasen.';
        throw new Error(message);
    }
};
