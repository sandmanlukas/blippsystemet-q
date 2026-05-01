import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { authRoleToString } from '@/lib/utils';

export type AuthMode = keyof typeof authRoleToString | null;

type AuthModeContextValue = {
    authMode: AuthMode;
    setAuthMode: (m: string | null) => void;
};

const AuthModeContext = createContext<AuthModeContextValue | undefined>(undefined);

export function AuthModeProvider({ children }: { children: ReactNode }) {
    const [authMode, setAuthMode] = useState<string | null>(null);

    useEffect(() => {
        const storedAuthMode = localStorage.getItem('authMode');
        if (storedAuthMode) {
            setAuthMode(JSON.parse(storedAuthMode));
        }

    }, []);

    return (
        <AuthModeContext.Provider value={{ authMode, setAuthMode }}>
            {children}
        </AuthModeContext.Provider>
    );
}

// Custom hook to consume the context
export function useAuthMode() {
    const context = useContext(AuthModeContext);
    if (!context) {
        throw new Error('useAuthMode must be used within an AuthModeProvider');
    }
    return context;
}
