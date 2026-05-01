import { createContext, useContext, useState, ReactNode, FC, useEffect } from "react";
import { User } from "@blipp/db";
import { RenterWithTeam } from "@/api";

interface UserContextType {
    currentUser: User | null;
    currentRenter: RenterWithTeam | null;
    setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
    setCurrentRenter: React.Dispatch<React.SetStateAction<RenterWithTeam | null>>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [currentRenter, setCurrentRenter] = useState<RenterWithTeam | null>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            setCurrentUser(JSON.parse(storedUser));
        }

        const storedRenter = localStorage.getItem('currentRenter');
        if (storedRenter) {
            setCurrentRenter(JSON.parse(storedRenter));
        }
    }, []);

    return (
        <UserContext.Provider value={{ currentUser, currentRenter, setCurrentUser, setCurrentRenter }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = (): UserContextType => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error("useUser must be used within a UserProvider");
    }
    return context;
};